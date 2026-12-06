import { it, expect } from "vitest";
import { registrationSchema } from "./model";
it("rejects normalized impossible dates and dates before 1900", () => {
  for (const birth_date of ["2024-02-31", "2023-02-29", "1899-12-31"])
    expect(
      registrationSchema.safeParse({
        first_name: "Ana",
        last_name: "Pérez",
        phone: "0991234567",
        consent: true,
        birth_date,
      }).success,
    ).toBe(false);
  expect(
    registrationSchema.safeParse({
      first_name: "Ana",
      last_name: "Pérez",
      phone: "0991234567",
      consent: true,
      birth_date: "2024-02-29",
    }).success,
  ).toBe(true);
});
