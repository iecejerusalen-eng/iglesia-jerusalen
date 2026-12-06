import { describe, expect, it, vi } from "vitest";
import { registrationRequest } from "./request";
describe("registration request deadline", () => {
  it("rejects stalled requests after twenty seconds and aborts transport", async () => {
    vi.useFakeTimers();
    let signal!: AbortSignal;
    const pending = registrationRequest((s) => {
      signal = s;
      return new Promise(() => {});
    });
    const result = expect(pending).rejects.toThrow("20 segundos");
    await vi.advanceTimersByTimeAsync(20000);
    await result;
    expect(signal.aborted).toBe(true);
    vi.useRealTimers();
  });
  it("cancels on unmount even when transport never resolves", async () => {
    const controller = new AbortController();
    const pending = registrationRequest(
      () => new Promise(() => {}),
      controller.signal,
    );
    controller.abort();
    await expect(pending).rejects.toThrow("cancelada");
  });
});
