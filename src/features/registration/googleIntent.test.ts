// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  rememberGoogleRegistration,
  consumeGoogleRegistration,
  clearGoogleRegistration,
} from "./googleIntent";
beforeEach(() => sessionStorage.clear());
describe("Google registration return fallback", () => {
  it("preserves only a safe path, once, for ten minutes", () => {
    rememberGoogleRegistration("/tienda", 1000);
    expect(consumeGoogleRegistration(1001)).toBe(
      "/mi-ficha?registro=google&redirectTo=%2Ftienda",
    );
    expect(consumeGoogleRegistration(1002)).toBeNull();
    rememberGoogleRegistration("//evil.com", 1000);
    expect(consumeGoogleRegistration(1001)).toBe("/mi-ficha?registro=google");
    rememberGoogleRegistration("/", 1000);
    expect(consumeGoogleRegistration(601001)).toBeNull();
  });
  it("clears canceled attempts and ignores corrupted records", () => {
    rememberGoogleRegistration("/", 1000);
    clearGoogleRegistration();
    expect(consumeGoogleRegistration(1001)).toBeNull();
    sessionStorage.setItem("google-registration-return", "{broken");
    expect(consumeGoogleRegistration()).toBeNull();
  });
});
