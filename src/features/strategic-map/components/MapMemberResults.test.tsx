// @vitest-environment jsdom
import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MapMemberResults } from "./MapMemberResults";
import type { StrategicMapMember } from "../types";
afterEach(cleanup);
const missing = {
  id: "missing",
  first_name: "Felicita",
  last_name: "Prueba",
  latitude: null,
  longitude: null,
} as StrategicMapMember;
const located = {
  ...missing,
  id: "located",
  first_name: "Ana",
  latitude: -2,
  longitude: -79,
};
describe("Map member results independent from map rendering", () => {
  it("keeps a contact without coordinates selectable and links its exact CRM record", () => {
    const select = vi.fn();
    render(
      <MemoryRouter>
        <MapMemberResults
          members={[missing, located]}
          onSelect={select}
          canOpenCRM
          layersHidden={false}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("1 con ubicación · 1 sin ubicación")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Felicita Prueba/ }));
    expect(select).toHaveBeenCalledWith(missing);
    expect(
      screen
        .getAllByRole("link", { name: /Abrir ficha CRM/ })[0]
        .getAttribute("href"),
    ).toBe("/admin/miembros?memberId=missing");
  });
  it("reports empty filters and hidden marker layer explicitly", () => {
    render(
      <MemoryRouter>
        <MapMemberResults
          members={[]}
          onSelect={vi.fn()}
          canOpenCRM={false}
          layersHidden
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/No hay contactos para estos filtros/),
    ).toBeTruthy();
    expect(screen.getByText(/capa de personas está oculta/)).toBeTruthy();
  });
});
