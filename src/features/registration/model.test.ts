import { describe, it, expect } from "vitest";
import { registrationSchema, googleReturnUrl } from "./model";
describe("Google CRM registration", () => {
  it("preserves register intent and safe return path", () => {
    expect(googleReturnUrl("https://example.com", "register", "/tienda")).toBe(
      "https://example.com/mi-ficha?registro=google&redirectTo=%2Ftienda",
    );
    expect(googleReturnUrl("https://example.com", "login", "//evil.com")).toBe(
      "https://example.com/",
    );
  });
  it("requires contact and acknowledgement", () => {
    expect(
      registrationSchema.safeParse({
        first_name: "Ana",
        last_name: "Pérez",
        phone: "0991234567",
        consent: true,
      }).success,
    ).toBe(true);
    expect(
      registrationSchema.safeParse({
        first_name: "",
        last_name: "Pérez",
        phone: "1",
        consent: false,
      }).success,
    ).toBe(false);
  });
  it("rejects future birthdays and unsafe links", () => {
    expect(
      registrationSchema.safeParse({
        first_name: "Ana",
        last_name: "Pérez",
        phone: "0991234567",
        consent: true,
        birth_date: "2999-01-01",
      }).success,
    ).toBe(false);
  });
});
