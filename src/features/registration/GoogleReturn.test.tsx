// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import CRMRegistrationPrompt from "../../components/common/CRMRegistrationPrompt";
import { rememberGoogleRegistration } from "./googleIntent";
vi.mock("../../store/useAuthStore", () => ({
  useAuthStore: () => ({
    user: { id: "user-1" },
    memberId: null,
    isLoading: false,
  }),
}));
function Path() {
  const location = useLocation();
  return (
    <p data-testid="path">
      {location.pathname}
      {location.search}
    </p>
  );
}
beforeEach(() => sessionStorage.clear());
afterEach(cleanup);
it("opens the wizard when Google returns to the fallback homepage", async () => {
  rememberGoogleRegistration("/tienda");
  render(
    <MemoryRouter initialEntries={["/"]}>
      <CRMRegistrationPrompt />
      <Path />
    </MemoryRouter>,
  );
  expect((await screen.findByTestId("path")).textContent).toBe(
    "/mi-ficha?registro=google&redirectTo=%2Ftienda",
  );
});
