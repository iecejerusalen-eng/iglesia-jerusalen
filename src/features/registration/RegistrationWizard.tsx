import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../config/supabase";
import { useAuthStore } from "../../store/useAuthStore";
import { registrationSchema } from "./model";
import { registrationRequest } from "./request";

const steps = [
  "Contacto",
  "Datos personales",
  "Información adicional",
  "Revisar y guardar",
];
const fields = [
  [
    ["first_name", "Nombres", "text"],
    ["last_name", "Apellidos", "text"],
    ["phone", "Teléfono", "tel"],
    ["phone_country_code", "Código de país", "text"],
  ],
  [
    ["birth_date", "Fecha de nacimiento (opcional)", "date"],
    ["dni", "Documento (opcional)", "text"],
    ["gender", "Género (opcional)", "gender"],
    ["marital_status", "Estado civil (opcional)", "text"],
    ["birth_place", "Lugar de nacimiento (opcional)", "text"],
    ["address", "Domicilio (opcional)", "text"],
  ],
  [
    ["education_level", "Formación (opcional)", "text"],
    ["conversion_date", "Fecha de conversión (opcional)", "date"],
    ["baptism_date", "Fecha de bautismo (opcional)", "date"],
    ["dedicated_verse", "Versículo (opcional)", "text"],
    ["emergency_contact_name", "Contacto de emergencia (opcional)", "text"],
    ["emergency_contact_phone", "Teléfono de emergencia (opcional)", "tel"],
    [
      "medical_notes",
      "Información de salud que deseas compartir (opcional)",
      "text",
    ],
  ],
] as const;
const initial: Record<string, string> = {
  first_name: "",
  last_name: "",
  phone: "",
  phone_country_code: "+593",
  birth_date: "",
  dni: "",
  gender: "",
  marital_status: "",
  birth_place: "",
  address: "",
  education_level: "",
  conversion_date: "",
  baptism_date: "",
  dedicated_verse: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  medical_notes: "",
};
export default function RegistrationWizard() {
  const { user } = useAuthStore();
  return <RegistrationForm key={user?.id || "anonymous"} />;
}
function RegistrationForm() {
  const { user, memberId, isLoading, checkSession } = useAuthStore();
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);
  const [studying, setStudying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const lock = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const lifetime = useRef(new AbortController());
  const identity = useRef(user);
  useEffect(() => {
    identity.current = user;
  }, [user]);
  const userId = user?.id;
  useEffect(() => {
    lifetime.current = new AbortController();
    return () => lifetime.current.abort();
  }, []);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    if (isLoading) return;
    const account = identity.current;
    if (!account || success) return;
    void (async () => {
      await Promise.resolve();
      if (!active) return;
      setLoading(true);
      setLoadFailed(false);
      setError("");
      try {
        const { error: syncError } = await registrationRequest(
          (signal) => supabase.rpc("ensure_my_profile").abortSignal(signal),
          controller.signal,
        );
        if (syncError) throw syncError;
        const { data: profile, error: profileError } =
          await registrationRequest(
            (signal) =>
              supabase
                .from("profiles")
                .select("member_id")
                .eq("id", account.id)
                .abortSignal(signal)
                .single(),
            controller.signal,
          );
        if (profileError) throw profileError;
        let next = {
          ...initial,
          first_name:
            account.user_metadata?.given_name ||
            account.user_metadata?.first_name ||
            account.user_metadata?.full_name?.split(" ")[0] ||
            "",
          last_name:
            account.user_metadata?.family_name ||
            account.user_metadata?.last_name ||
            account.user_metadata?.full_name?.split(" ").slice(1).join(" ") ||
            "",
        };
        if (profile.member_id) {
          const { data, error } = await registrationRequest(
            (signal) =>
              supabase
                .from("members")
                .select(Object.keys(initial).join(",") + ",is_studying")
                .eq("id", profile.member_id)
                .is("deleted_at", null)
                .abortSignal(signal)
                .single(),
            controller.signal,
          );
          if (error) throw error;
          const row = data as unknown as Record<string, unknown>;
          next = {
            ...next,
            ...Object.fromEntries(
              Object.keys(initial).map((k) => [
                k,
                row[k] == null ? "" : String(row[k]),
              ]),
            ),
          };
          if (active) setStudying(row.is_studying === true);
        }
        if (active) setValues(next);
      } catch (err) {
        if (active) {
          setLoadFailed(true);
          setError(
            err instanceof Error
              ? err.message
              : "No pudimos cargar tu ficha. Reintenta antes de continuar.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [userId, isLoading, retry, success]);
  useEffect(() => {
    heading.current?.focus();
  }, [step, success]);
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  useEffect(() => {
    if (success || !dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, success]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (lock.current || loadFailed) return;
    setError("");
    if (step < 3) {
      if (
        step === 0 &&
        (!values.first_name.trim() ||
          !values.last_name.trim() ||
          !/^\+?[\d\s()-]{6,25}$/.test(values.phone))
      ) {
        setError("Completa tus nombres, apellidos y un teléfono válido.");
        return;
      }
      setStep(step + 1);
      return;
    }
    const parsed = registrationSchema.safeParse({
      ...values,
      is_studying: studying,
      consent,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    lock.current = true;
    const submittingAccount = user?.id;
    setSaving(true);
    try {
      const { data, error } = await registrationRequest(
        (signal) =>
          supabase
            .rpc("complete_my_crm_registration", { payload: parsed.data })
            .abortSignal(signal),
        lifetime.current.signal,
      );
      if (
        lifetime.current.signal.aborted ||
        useAuthStore.getState().user?.id !== submittingAccount
      )
        return;
      if (error) throw error;
      if (typeof data !== "string")
        throw new Error(
          "El servidor no confirmó la ficha. Puedes reintentar sin duplicarla.",
        );
      useAuthStore.getState().setMemberId(data);
      setSuccess(true);
      await checkSession();
    } catch (err) {
      if (lifetime.current.signal.aborted) return;
      setError(
        err && typeof err === "object" && "message" in err
          ? String(err.message)
          : "No pudimos guardar. Conservamos lo que escribiste; reintenta.",
      );
    } finally {
      lock.current = false;
      if (!lifetime.current.signal.aborted) setSaving(false);
    }
  };
  if (isLoading || (user && loading))
    return (
      <section className="mx-auto max-w-2xl p-8" role="status">
        Cargando tu ficha…
      </section>
    );
  if (!user)
    return (
      <section className="mx-auto max-w-xl p-8">
        <h1 className="text-2xl font-bold">Completa tu ficha</h1>
        <p className="my-4">
          Inicia sesión para completar tus datos de forma segura.
        </p>
        <Link
          to="/login?redirectTo=%2Fmi-ficha"
          className="text-blue-700 underline"
        >
          Ingresar o registrarse
        </Link>
      </section>
    );
  if (loadFailed)
    return (
      <section className="mx-auto max-w-xl p-8" role="alert">
        <h1 className="text-2xl font-bold">No pudimos cargar tu ficha</h1>
        <p className="my-4">{error}</p>
        <button
          type="button"
          onClick={() => setRetry((v) => v + 1)}
          className="min-h-12 rounded-xl bg-blue-900 px-5 text-white"
        >
          Reintentar
        </button>
      </section>
    );
  if (success)
    return (
      <section className="mx-auto max-w-xl p-8">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold">
          Tu ficha quedó guardada
        </h1>
        <p className="my-4">
          Tu cuenta y tu ficha están vinculadas. La información ya está
          disponible para el equipo autorizado del CRM.
        </p>
        <button
          type="button"
          className="min-h-12 rounded-xl bg-blue-900 px-5 text-white"
          onClick={() => {
            const to = new URLSearchParams(location.search).get("redirectTo");
            navigate(
              to?.startsWith("/") && !to.startsWith("//") && !to.includes("\\")
                ? to
                : "/",
            );
          }}
        >
          Continuar
        </button>
      </section>
    );
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 text-slate-900 dark:text-white">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-slate-900 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-300">
          Mi ficha · Comunidad Jerusalén
        </p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-bold">
          {memberId ? "Actualiza tu ficha" : "Completa tu registro"}
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Los campos opcionales pueden quedar vacíos. Esta información se guarda
          en tu ficha del CRM y solo la consulta el equipo autorizado. No
          publiques datos de otras personas sin su autorización.
        </p>
        <ol
          aria-label="Pasos del registro"
          className="my-6 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {steps.map((name, i) => (
            <li
              key={name}
              aria-current={i === step ? "step" : undefined}
              className={`rounded-xl p-3 text-xs ${i === step ? "bg-blue-900 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
            >
              {i + 1}. {name}
            </li>
          ))}
        </ol>
        <form onSubmit={submit}>
          <h2 className="mb-4 text-xl font-bold">{steps[step]}</h2>
          {step < 3 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {fields[step].map(([key, label, type]) => (
                <label key={key} className="grid gap-2 text-sm font-medium">
                  {label}
                  {type === "gender" ? (
                    <select
                      aria-label={label}
                      value={values[key]}
                      onChange={(e) =>
                        setValues({ ...values, [key]: e.target.value })
                      }
                      className="min-h-12 rounded-xl border border-slate-300 bg-transparent px-3"
                    >
                      <option value="">Prefiero no indicar</option>
                      {["Masculino", "Femenino", "Otro"].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      aria-label={label}
                      type={type}
                      min={type === "date" ? "1900-01-01" : undefined}
                      max={
                        type === "date"
                          ? new Date().toISOString().slice(0, 10)
                          : undefined
                      }
                      maxLength={1000}
                      value={values[key]}
                      onChange={(e) =>
                        setValues({ ...values, [key]: e.target.value })
                      }
                      className="min-h-12 rounded-xl border border-slate-300 bg-transparent px-3"
                    />
                  )}
                </label>
              ))}
              {step === 0 && (
                <p className="break-all text-sm sm:col-span-2">
                  Correo verificado: <strong>{user.email}</strong>
                </p>
              )}
              {step === 2 && (
                <label className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={studying}
                    onChange={(e) => setStudying(e.target.checked)}
                  />
                  Actualmente estudio (opcional)
                </label>
              )}
            </div>
          ) : (
            <>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {Object.entries(values)
                  .filter(([, v]) => v)
                  .map(([key, value]) => (
                    <div
                      key={key}
                      className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
                    >
                      <dt className="text-slate-500">
                        {fields.flat().find(([k]) => k === key)?.[1] || key}
                      </dt>
                      <dd className="mt-1 break-words">{value}</dd>
                    </div>
                  ))}
              </dl>
              <label className="mt-5 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1"
                />
                Confirmo que los datos son correctos y autorizo su uso para mi
                registro y atención por el equipo autorizado de Iglesia
                Jerusalén.
              </label>
              <Link
                className="mt-3 inline-block text-sm text-blue-700 underline"
                to="/privacidad"
                target="_blank"
              >
                Consultar privacidad
              </Link>
            </>
          )}
          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => (step ? setStep(step - 1) : navigate("/"))}
              className="min-h-12 rounded-xl border border-slate-300 px-4"
            >
              {step ? "Anterior" : "Completar después"}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-12 rounded-xl bg-blue-900 px-5 font-bold text-white disabled:opacity-50"
            >
              {saving
                ? "Guardando…"
                : step === 3
                  ? "Guardar mi ficha"
                  : "Siguiente"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
