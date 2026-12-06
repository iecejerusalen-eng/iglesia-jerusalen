// This stores navigation intent only, never credentials or CRM form data.
const key = "google-registration-return";
const maxAge = 10 * 60 * 1000;
export function clearGoogleRegistration() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* Storage may be disabled. */
  }
}
export function rememberGoogleRegistration(
  redirect: string | null,
  now = Date.now(),
) {
  const safe =
    redirect?.startsWith("/") &&
    !redirect.startsWith("//") &&
    !redirect.includes("\\")
      ? redirect
      : null;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({ createdAt: now, redirect: safe }),
    );
  } catch {
    /* OAuth redirect remains the primary route. */
  }
}
export function consumeGoogleRegistration(now = Date.now()): string | null {
  try {
    const raw = sessionStorage.getItem(key);
    clearGoogleRegistration();
    if (!raw) return null;
    const record = JSON.parse(raw);
    if (
      typeof record.createdAt !== "number" ||
      now < record.createdAt ||
      now - record.createdAt > maxAge
    )
      return null;
    const safe =
      typeof record.redirect === "string" &&
      record.redirect.startsWith("/") &&
      !record.redirect.startsWith("//") &&
      !record.redirect.includes("\\")
        ? record.redirect
        : null;
    return `/mi-ficha?registro=google${safe ? `&redirectTo=${encodeURIComponent(safe)}` : ""}`;
  } catch {
    clearGoogleRegistration();
    return null;
  }
}
