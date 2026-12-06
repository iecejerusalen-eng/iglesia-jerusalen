import { z } from "zod";
const optionalText = z.string().max(1000).optional().default("");
const date = z
  .string()
  .optional()
  .default("")
  .refine(
    (v) =>
      !v ||
      (/^\d{4}-\d{2}-\d{2}$/.test(v) &&
        !Number.isNaN(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v &&
        v >= "1900-01-01" &&
        v <= new Date().toISOString().slice(0, 10)),
    "Indica una fecha válida que no sea futura.",
  );
export const registrationSchema = z.object({
  first_name: z.string().trim().min(1, "Indica tus nombres.").max(100),
  last_name: z.string().trim().min(1, "Indica tus apellidos.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{6,25}$/, "Indica un teléfono válido."),
  phone_country_code: z.string().max(8).optional().default("+593"),
  birth_date: date,
  dni: z.string().max(30).optional().default(""),
  gender: z.enum(["", "Masculino", "Femenino", "Otro"]).optional().default(""),
  marital_status: optionalText,
  birth_place: optionalText,
  address: optionalText,
  education_level: optionalText,
  is_studying: z.boolean().optional().default(false),
  conversion_date: date,
  baptism_date: date,
  dedicated_verse: optionalText,
  emergency_contact_name: optionalText,
  emergency_contact_phone: optionalText,
  medical_notes: optionalText,
  consent: z.literal(true, {
    error: "Debes confirmar el uso de tus datos para guardar la ficha.",
  }),
});
export type RegistrationData = z.input<typeof registrationSchema>;
export function googleReturnUrl(
  origin: string,
  intent: "login" | "register",
  redirect: string | null,
) {
  const safe =
    redirect?.startsWith("/") &&
    !redirect.startsWith("//") &&
    !redirect.includes("\\")
      ? redirect
      : null;
  return intent === "register"
    ? `${origin}/mi-ficha?registro=google${safe ? `&redirectTo=${encodeURIComponent(safe)}` : ""}`
    : `${origin}${safe || "/"}`;
}
