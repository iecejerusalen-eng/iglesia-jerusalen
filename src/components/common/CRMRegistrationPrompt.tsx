import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { consumeGoogleRegistration } from "../../features/registration/googleIntent";
import { useAuthStore } from "../../store/useAuthStore";
export default function CRMRegistrationPrompt() {
  const { user, memberId, isLoading } = useAuthStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (isLoading || !user) return;
    const destination = consumeGoogleRegistration();
    if (destination && pathname !== "/mi-ficha")
      navigate(destination, { replace: true });
  }, [isLoading, user, pathname, navigate]);
  if (
    isLoading ||
    !user ||
    memberId ||
    pathname === "/mi-ficha" ||
    pathname.startsWith("/admin") ||
    pathname === "/login"
  )
    return null;
  return (
    <aside
      aria-label="Completar registro"
      className="fixed bottom-24 right-3 z-40 max-w-[calc(100%-1.5rem)] rounded-2xl border border-blue-200 bg-white p-3 text-sm text-blue-950 shadow-xl dark:bg-slate-900 dark:text-white"
    >
      <Link
        to="/mi-ficha"
        className="inline-flex min-h-11 items-center gap-2 font-bold"
      >
        Completa tu ficha de comunidad →
      </Link>
    </aside>
  );
}
