/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
const mocks = vi.hoisted(() => ({ resolve: vi.fn() }));
vi.mock("../hooks/useLookups", () => ({ useLookups: () => ({ data: {} }) }));
vi.mock("../hooks/useCareers", () => ({ useCareers: () => ({ data: [] }) }));
vi.mock("../services/resolveGoogleMapsLocation", () => ({
  resolveGoogleMapsLocation: mocks.resolve,
}));
vi.mock("./MapPickerModal", () => ({ MapPickerModal: () => null }));
vi.mock("../../../components/animations/AnimeWrappers", () => ({
  AnimeFadeUp: ({ children }: any) => <div>{children}</div>,
}));
import { MemberForm } from "./MemberForm";
describe("MemberForm location", () => {
  beforeEach(() => {
    mocks.resolve.mockReset();
  });
  it("preserves mounted coordinates, clears stale link coordinates, and permits save when resolution fails", async () => {
    mocks.resolve.mockRejectedValue(
      new Error("No se pudo confirmar el enlace."),
    );
    const save = vi.fn();
    const { container } = render(
      <MemberForm
        editingMember={
          {
            id: "one",
            first_name: "Ana",
            last_name: "Perez",
            latitude: 1,
            longitude: 2,
            member_emails: [{ email: "ana@example.com" }],
          } as any
        }
        onClose={() => {}}
        onSubmitMember={save}
        actionLoading={false}
      />,
    );
    const lat = container.querySelector(
      '[name="latitude"]',
    ) as HTMLInputElement;
    expect(lat.value).toBe("1");
    const link = screen.getByPlaceholderText(
      "Pega link de Google Maps, iframe o coordenadas...",
    );
    fireEvent.change(link, {
      target: { value: "https://maps.app.goo.gl/example" },
    });
    expect(lat.value).toBe("");
    expect(
      screen.getByRole("button", { name: "Actualizar Ficha" }),
    ).toBeDisabled();
    await waitFor(
      () =>
        expect(screen.getByRole("status")).toHaveTextContent(
          "Puedes guardar sin ubicacion",
        ),
      { timeout: 2000 },
    );
    expect(
      screen.getByRole("button", { name: "Actualizar Ficha" }),
    ).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar Ficha" }));
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][0]).toMatchObject({
      latitude: null,
      longitude: null,
    });
  });
  it("autocompletes resolved coordinates and submits them with the CRM record", async () => {
    mocks.resolve.mockResolvedValue({ lat: -2.14, lng: -79.59 });
    const save = vi.fn();
    const { container } = render(
      <MemberForm
        editingMember={
          {
            id: "two",
            first_name: "Ana",
            last_name: "Perez",
            member_emails: [{ email: "ana@example.com" }],
          } as any
        }
        onClose={() => {}}
        onSubmitMember={save}
        actionLoading={false}
      />,
    );
    fireEvent.change(
      screen.getByPlaceholderText(
        "Pega link de Google Maps, iframe o coordenadas...",
      ),
      { target: { value: "https://maps.app.goo.gl/resolved" } },
    );
    await waitFor(
      () =>
        expect(
          (container.querySelector('[name="latitude"]') as HTMLInputElement)
            .value,
        ).toBe("-2.14"),
      { timeout: 2000 },
    );
    expect(
      (container.querySelector('[name="longitude"]') as HTMLInputElement).value,
    ).toBe("-79.59");
    fireEvent.click(screen.getByRole("button", { name: "Actualizar Ficha" }));
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][0]).toMatchObject({
      latitude: -2.14,
      longitude: -79.59,
      maps_link: "https://maps.app.goo.gl/resolved",
    });
  });
  it("does not let a late short-link result overwrite a newer direct location", async () => {
    let resolve!: (coords: { lat: number; lng: number }) => void;
    mocks.resolve.mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const save = vi.fn();
    const { container } = render(
      <MemberForm
        editingMember={
          {
            id: "three",
            first_name: "Ana",
            last_name: "Perez",
            member_emails: [{ email: "ana@example.com" }],
          } as any
        }
        onClose={() => {}}
        onSubmitMember={save}
        actionLoading={false}
      />,
    );
    const link = screen.getByPlaceholderText(
      "Pega link de Google Maps, iframe o coordenadas...",
    );
    fireEvent.change(link, {
      target: { value: "https://maps.app.goo.gl/slow" },
    });
    await waitFor(() => expect(mocks.resolve).toHaveBeenCalled(), {
      timeout: 2000,
    });
    const oldSignal = mocks.resolve.mock.calls[0][1] as AbortSignal;
    fireEvent.change(link, {
      target: { value: "https://www.google.com/maps?q=-2.15,-79.61" },
    });
    expect(oldSignal.aborted).toBe(true);
    await act(async () => {
      resolve({ lat: 20, lng: 30 });
      await Promise.resolve();
    });
    expect(
      (container.querySelector('[name="latitude"]') as HTMLInputElement).value,
    ).toBe("-2.15");
    expect(
      (container.querySelector('[name="longitude"]') as HTMLInputElement).value,
    ).toBe("-79.61");
    fireEvent.click(screen.getByRole("button", { name: "Actualizar Ficha" }));
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][0]).toMatchObject({
      latitude: -2.15,
      longitude: -79.61,
    });
  });
});
