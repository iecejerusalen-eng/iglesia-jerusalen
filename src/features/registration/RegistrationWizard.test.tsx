// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import RegistrationWizard from "./RegistrationWizard";
const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  single: vi.fn(),
  setMemberId: vi.fn(),
  checkSession: vi.fn(),
  state: {
    user: {
      id: "user-1",
      email: "person@example.com",
      user_metadata: { given_name: "Ana", family_name: "Pérez" },
    },
    memberId: null,
    isLoading: false,
  },
}));
vi.mock("../../config/supabase", () => ({
  supabase: {
    rpc: (...args: unknown[]) => ({ abortSignal: () => mocks.rpc(...args) }),
    from: () => ({
      select: () => ({
        eq: () => ({
          abortSignal: () => ({ single: mocks.single }),
          is: () => ({ abortSignal: () => ({ single: mocks.single }) }),
        }),
      }),
    }),
  },
}));
vi.mock("../../store/useAuthStore", () => ({
  useAuthStore: Object.assign(
    () => ({ ...mocks.state, checkSession: mocks.checkSession }),
    {
      getState: () => ({
        setMemberId: mocks.setMemberId,
        user: mocks.state.user,
      }),
    },
  ),
}));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.state.user = {
    id: "user-1",
    email: "person@example.com",
    user_metadata: { given_name: "Ana", family_name: "Pérez" },
  };
  mocks.rpc.mockResolvedValue({ data: null, error: null });
  mocks.single.mockResolvedValue({ data: { member_id: null }, error: null });
  mocks.checkSession.mockResolvedValue(undefined);
});
function open() {
  return render(
    <MemoryRouter>
      <RegistrationWizard />
    </MemoryRouter>,
  );
}
async function review() {
  await screen.findByLabelText("Nombres");
  fireEvent.change(screen.getByLabelText("Teléfono"), {
    target: { value: "0991234567" },
  });
  for (let i = 0; i < 3; i++)
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  fireEvent.click(
    screen.getByRole("checkbox", { name: /Confirmo que los datos/ }),
  );
}
describe("CRM registration wizard", () => {
  it("discards the previous account draft and ignores its pending save after switching accounts", async () => {
    const view = open();
    await review();
    let resolve!: (value: unknown) => void;
    mocks.rpc.mockImplementationOnce(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar mi ficha" }));
    await waitFor(() =>
      expect(
        mocks.rpc.mock.calls.some(
          ([name]) => name === "complete_my_crm_registration",
        ),
      ).toBe(true),
    );
    mocks.state.user = {
      id: "user-2",
      email: "other@example.com",
      user_metadata: { given_name: "Beto", family_name: "Segundo" },
    };
    view.rerender(
      <MemoryRouter>
        <RegistrationWizard />
      </MemoryRouter>,
    );
    await screen.findByDisplayValue("Beto");
    expect((screen.getByLabelText("Teléfono") as HTMLInputElement).value).toBe(
      "",
    );
    await act(async () => resolve({ data: "member-A", error: null }));
    expect(mocks.setMemberId).not.toHaveBeenCalled();
    expect(screen.queryByText("Tu ficha quedó guardada")).toBeNull();
  });
  it("blocks invalid contact before moving to personal data", async () => {
    open();
    await screen.findByLabelText("Nombres");
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByRole("alert").textContent).toContain("teléfono válido");
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });
  it("shows load failure and retries without offering an empty editable form", async () => {
    mocks.rpc.mockResolvedValueOnce({ error: new Error("Sin conexión") });
    open();
    await screen.findByRole("heading", { name: "No pudimos cargar tu ficha" });
    expect(screen.queryByLabelText("Nombres")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    await screen.findByLabelText("Nombres");
  });
  it("retains entered values after save error and allows retry", async () => {
    open();
    await review();
    mocks.rpc.mockResolvedValueOnce({ error: { message: "No se guardó" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar mi ficha" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain("No se guardó"),
    );
    expect(screen.queryByText("Tu ficha quedó guardada")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect((screen.getByLabelText("Teléfono") as HTMLInputElement).value).toBe(
      "0991234567",
    );
  });
  it("sends only once while saving and confirms success only after server response", async () => {
    open();
    await review();
    let resolve!: (value: unknown) => void;
    mocks.rpc.mockImplementationOnce(
      () =>
        new Promise((r) => {
          resolve = r;
        }),
    );
    const button = screen.getByRole("button", { name: "Guardar mi ficha" });
    fireEvent.click(button);
    fireEvent.submit(button.closest("form")!);
    await waitFor(() =>
      expect(
        mocks.rpc.mock.calls.filter(
          ([name]) => name === "complete_my_crm_registration",
        ),
      ).toHaveLength(1),
    );
    expect(screen.queryByText("Tu ficha quedó guardada")).toBeNull();
    await act(async () => resolve({ data: "member-1", error: null }));
    await screen.findByText("Tu ficha quedó guardada");
    expect(mocks.setMemberId).toHaveBeenCalledWith("member-1");
  });
  it("releases a stalled save after twenty seconds without losing entered data", async () => {
    open();
    await review();
    mocks.rpc.mockImplementationOnce(() => new Promise(() => {}));
    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole("button", { name: "Guardar mi ficha" }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(20000);
      });
      expect(screen.getByRole("alert").textContent).toContain("20 segundos");
      expect(
        screen
          .getByRole("button", { name: "Guardar mi ficha" })
          .hasAttribute("disabled"),
      ).toBe(false);
      fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
      fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
      fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
      expect(
        (screen.getByLabelText("Teléfono") as HTMLInputElement).value,
      ).toBe("0991234567");
    } finally {
      vi.useRealTimers();
    }
  });
});
