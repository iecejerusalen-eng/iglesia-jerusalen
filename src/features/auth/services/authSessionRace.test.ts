/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  getSession: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChange: vi.fn(),
}));
vi.mock("../../../config/supabase", () => ({
  supabase: { rpc: mock.rpc, from: mock.from, auth: mock },
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), warning: vi.fn() } }));
import {
  checkSessionLogic,
  initializeAuthLogic,
  invalidateAuthRequests,
} from "./authService";
import { useAuthStore } from "../../../store/useAuthStore";
const flush = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};
describe("auth stale responses", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateAuthRequests();
    useAuthStore.setState({
      _authInitialized: false,
      _authSubscription: null,
      user: null,
    });
    mock.signOut.mockResolvedValue({ error: null });
    mock.rpc.mockResolvedValue({ error: null });
  });
  it("does not restore a profile after logout while profile loading", async () => {
    const user = { id: "late-user", user_metadata: {} };
    mock.getSession.mockResolvedValue({ data: { session: { user } } });
    let resolve!: (value: any) => void;
    const pending = new Promise((r) => {
      resolve = r;
    });
    mock.from.mockImplementation((table: string) =>
      table === "profiles"
        ? { select: () => ({ eq: () => ({ maybeSingle: () => pending }) }) }
        : {
            select: () => ({
              in: () => Promise.resolve({ data: [], error: null }),
            }),
          },
    );
    const set = vi.fn();
    const operation = checkSessionLogic(set);
    await flush();
    await useAuthStore.getState().logout();
    resolve({ data: { role: "guest", roles: ["guest"] }, error: null });
    await operation;
    expect(set.mock.calls.some(([state]) => state.user?.id === user.id)).toBe(
      false,
    );
  });
  it("does not apply account A after account B has signed in", async () => {
    vi.useFakeTimers();
    try {
      let callback!: (event: string, session: any) => void;
      mock.getSession.mockResolvedValue({ data: { session: null } });
      mock.onAuthStateChange.mockImplementation((cb: any) => {
        callback = cb;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      });
      let resolveA!: (value: any) => void;
      const pendingA = new Promise((r) => {
        resolveA = r;
      });
      mock.from.mockImplementation((table: string) =>
        table === "profiles"
          ? {
              select: () => ({
                eq: (_field: string, id: string) => ({
                  maybeSingle: () =>
                    id === "account-a"
                      ? pendingA
                      : Promise.resolve({
                          data: { role: "guest", roles: ["guest"] },
                          error: null,
                        }),
                }),
              }),
            }
          : {
              select: () => ({
                in: () => Promise.resolve({ data: [], error: null }),
              }),
            },
      );
      const state: any = { _authInitialized: false, user: null };
      const update = vi.fn((next: any) => Object.assign(state, next));
      initializeAuthLogic(update, () => state);
      await flush();
      callback("SIGNED_IN", { user: { id: "account-a", user_metadata: {} } });
      await vi.advanceTimersByTimeAsync(0);
      callback("SIGNED_IN", { user: { id: "account-b", user_metadata: {} } });
      await vi.advanceTimersByTimeAsync(0);
      expect(state.user.id).toBe("account-b");
      resolveA({ data: { role: "admin", roles: ["admin"] }, error: null });
      await flush();
      expect(state.user.id).toBe("account-b");
      expect(state.role).toBe("guest");
    } finally {
      vi.useRealTimers();
    }
  });
  it("keeps the auth listener when checkSession overlaps initialization", async () => {
    let resolve!: (value: any) => void;
    mock.getSession
      .mockReturnValueOnce(
        new Promise((r) => {
          resolve = r;
        }),
      )
      .mockResolvedValue({ data: { session: null } });
    mock.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
    const state: any = { _authInitialized: false, user: null };
    const update = (next: any) => Object.assign(state, next);
    initializeAuthLogic(update, () => state);
    await checkSessionLogic(update);
    resolve({ data: { session: null } });
    await flush();
    expect(mock.onAuthStateChange).toHaveBeenCalledTimes(1);
    expect(state._authSubscription).toBeTruthy();
  });
  it("finishes loading when a same-account event supersedes a session check", async () => {
    vi.useFakeTimers();
    try {
      let callback!: (event: string, session: any) => void;
      const user = { id: "same-account", user_metadata: {} };
      mock.getSession.mockResolvedValue({ data: { session: null } });
      mock.onAuthStateChange.mockImplementation((cb: any) => {
        callback = cb;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      });
      const state: any = { _authInitialized: false, user };
      const update = (next: any) => Object.assign(state, next);
      initializeAuthLogic(update, () => state);
      await flush();
      state.isLoading = true;
      callback("SIGNED_IN", { user });
      await vi.advanceTimersByTimeAsync(0);
      expect(state.isLoading).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
