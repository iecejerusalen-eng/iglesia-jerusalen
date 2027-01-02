import '../admin-utilities.css';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Globe, LogOut, Menu, Search, Settings, ShieldCheck } from 'lucide-react';
import Sidebar from '../components/admin/Sidebar';
import CommandMenu from '../components/admin/CommandMenu';
import soloLogoBlanco from '../assets/Jerusalén/nueva-identidad/emblema-iglesia-jerusalen.svg';
import ThemeToggle from '../components/common/ThemeToggle';
import { GlobalErrorBoundary } from '../components/common/ErrorBoundary';
import { toast } from 'sonner';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { usePermissions } from '../hooks/usePermissions';
import { useSearchStore } from '../store/useSearchStore';
import { ADMIN_MODULES, getAdminModulePermission } from '../config/adminModules';
import { useOnboarding } from '../admin/onboarding/useOnboarding';
import { OnboardingChecklist } from '../admin/onboarding/OnboardingChecklist';
import { OnboardingModal } from '../admin/onboarding/OnboardingModal';
import { useSiteFeature } from '../store/useSiteFeatureVisibilityStore';

interface AccentStyle extends CSSProperties {
  '--color-gold'?: string;
}

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { sidebarViewMode, accentColor } = useThemeStore();
  const { logout, firstName, photoUrl, userRole } = useAuthStore();
  const adminOnboardingEnabled = useSiteFeature('adminOnboarding');
  const onboarding = useOnboarding(adminOnboardingEnabled);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const { hasPermission } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (adminOnboardingEnabled && !onboarding.isLoading && onboarding.pasos.length > 0 && !onboarding.config.onboarding_completado && !onboarding.config.onboarding_omitido) {
      const snoozedUntil = localStorage.getItem('admin_onboarding_snoozed_until');
      if (snoozedUntil && Date.now() < Number(snoozedUntil)) return undefined;
      const timer = window.setTimeout(() => setShowOnboarding(true), 1200);
      return () => window.clearTimeout(timer);
    }
  }, [adminOnboardingEnabled, onboarding.config.onboarding_completado, onboarding.config.onboarding_omitido, onboarding.isLoading, onboarding.pasos.length]);

  useEffect(() => {
    if (onboarding.error) console.warn('Onboarding check:', onboarding.error);
  }, [onboarding.error]);

  const closeOnboarding = () => {
    setShowOnboarding(false);
    void onboarding.actualizarConfig({ onboarding_omitido: true });
    localStorage.setItem('admin_onboarding_snoozed_until', String(Date.now() + 7 * 24 * 60 * 60 * 1000));
  };
  const postponeOnboarding = () => {
    setShowOnboarding(false);
    void onboarding.actualizarConfig({ onboarding_omitido: true });
    localStorage.setItem('admin_onboarding_snoozed_until', String(Date.now() + 7 * 24 * 60 * 60 * 1000));
  };
  const reopenOnboarding = () => {
    setShowOnboarding(true);
    void onboarding.actualizarConfig({ onboarding_omitido: false });
    localStorage.removeItem('admin_onboarding_snoozed_until');
  };

  const isCollapsed = sidebarViewMode === 'compact';
  const isFloating = sidebarViewMode === 'floating';
  const isDrawer = sidebarViewMode === 'drawer';

  let desktopPadding = 'md:pl-64';
  if (sidebarViewMode === 'full') desktopPadding = 'md:pl-0';
  if (isCollapsed) desktopPadding = 'md:pl-20';
  if (isFloating) desktopPadding = 'md:pl-[18rem]';
  if (isDrawer) desktopPadding = 'md:pl-0';

  const activeModule = useMemo(() => {
    const candidates = ADMIN_MODULES.filter((module) =>
      module.path === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(module.path)
    );
    return candidates.sort((a, b) => b.path.length - a.path.length)[0];
  }, [location.pathname]);

  const accentStyle: AccentStyle | undefined = accentColor
    ? { '--color-gold': accentColor }
    : undefined;

  const openNavigation = (withSearch = false) => {
    if (withSearch) setSearchQuery('');
    setIsSidebarOpen(true);
  };

  const openCommandMenu = () => {
    useSearchStore.getState().open();
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('No se pudo cerrar la sesión:', error);
      toast.error('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    }
  };

  const preferredMobileIds = ['dashboard', 'contact_inbox', 'content_hub', 'members', 'events'];
  const mobileLinks = ADMIN_MODULES
    .filter((module) => module.available !== false && hasPermission(getAdminModulePermission(module), 'view'))
    .sort((a, b) => {
      const aIndex = preferredMobileIds.indexOf(a.id);
      const bIndex = preferredMobileIds.indexOf(b.id);
      return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
    })
    .slice(0, 3);

  return (
    <div
      className="admin-surface relative min-h-[100dvh] overflow-x-hidden bg-[#eef2f8] font-sans text-slate-800 transition-colors duration-300 dark:bg-[#050b1a] dark:text-slate-100"
      style={accentStyle}
    >
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.12),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.09),transparent_45%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(37,99,235,0.16),transparent_42%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.12),transparent_42%)]"
        aria-hidden="true"
      />
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950 focus:shadow-xl"
      >
        Saltar al contenido principal
      </a>
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className={`flex min-h-[100dvh] flex-col transition-[padding] duration-300 ${desktopPadding}`}>
        {/* ─── Header Premium Glassmorphism ─── */}
        <header className="sticky top-0 z-30 border-b border-white/60 bg-white/70 px-3 pb-2.5 pt-[calc(0.625rem+env(safe-area-inset-top))] shadow-[0_8px_32px_-12px_rgba(15,23,42,0.12)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#060e22]/75 sm:px-5 md:px-6">
          <div className="mx-auto flex min-h-11 max-w-[1600px] items-center gap-3">
            <button
              type="button"
              onClick={() => openNavigation()}
              className={`${isDrawer ? 'md:flex' : 'md:hidden'} flex size-10 shrink-0 items-center justify-center rounded-2xl border border-white/70 bg-white/75 text-slate-600 shadow-sm backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10`}
              aria-label="Abrir navegación"
              aria-expanded={isSidebarOpen}
            >
              <Menu size={20} />
            </button>

            {/* Mobile: logo + page title */}
            <div className="flex min-w-0 items-center gap-2.5 md:hidden">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-md shadow-blue-700/25">
                <img src={soloLogoBlanco} alt="Iglesia Jerusalén" width={20} height={20} className="h-5 w-auto" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">Panel administrativo</p>
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{activeModule?.name ?? 'Resumen'}</p>
              </div>
            </div>

            {/* Desktop: Search button (semantic, avoids form-field warnings) */}
            <button
              type="button"
              aria-label="Abrir búsqueda global"
              onClick={openCommandMenu}
              className="group relative hidden h-10 max-w-xl flex-1 cursor-pointer items-center gap-2.5 rounded-2xl border border-white/70 bg-white/60 pl-3.5 pr-16 text-left text-sm font-medium text-slate-500 shadow-inner backdrop-blur-xl transition-all duration-200 hover:border-blue-500/30 hover:bg-white/90 hover:text-slate-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-400 dark:hover:border-blue-400/30 dark:hover:bg-white/[0.09] dark:hover:text-white md:flex"
            >
              <Search size={15} className="shrink-0 text-slate-400 transition group-hover:text-blue-500" />
              <span className="truncate">Buscar herramientas o miembros…</span>
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg border border-slate-200/80 bg-white/90 px-2 py-0.5 text-[10px] font-bold text-slate-500 shadow-2xs dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>

            {/* Right actions */}
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              {/* Role badge */}
              <div className="hidden items-center gap-1.5 rounded-2xl border border-white/70 bg-white/70 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-600 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 xl:flex">
                <ShieldCheck size={13} className="text-amber-500" />
                {userRole ?? 'Sin rol'}
              </div>
              {/* Onboarding points */}
              {adminOnboardingEnabled && <button
                type="button"
                onClick={reopenOnboarding}
                className="hidden items-center gap-1 rounded-2xl border border-amber-300/60 bg-amber-50/75 px-3 py-1.5 text-[10px] font-extrabold text-amber-700 backdrop-blur-xl transition-all hover:bg-amber-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300 dark:hover:bg-amber-400/20 cursor-pointer xl:flex"
                title="Ver progreso de onboarding / activación"
              >
                <span aria-hidden="true">⚡</span> {onboarding.puntos} pts
              </button>}
              {/* Mobile search */}
              <button
                type="button"
                onClick={openCommandMenu}
                className="flex size-10 items-center justify-center rounded-2xl border border-white/60 bg-white/60 text-slate-600 backdrop-blur-xl transition-colors hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10 md:hidden"
                aria-label="Buscar herramientas"
              >
                <Search size={18} />
              </button>
              <ThemeToggle />

              {hasPermission('appearance', 'view') && (
                <button
                  type="button"
                  onClick={() => navigate('/admin/apariencia')}
                  className="hidden size-10 items-center justify-center rounded-2xl border border-white/60 bg-white/60 text-slate-600 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-blue-600 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white lg:flex"
                  title="Personalizar panel"
                  aria-label="Personalizar panel"
                >
                  <Settings size={17} aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('/')}
                className="hidden size-10 items-center justify-center rounded-2xl border border-white/60 bg-white/60 text-slate-600 backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-blue-600 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white lg:flex"
                title="Ir al sitio web"
                aria-label="Ir al sitio web"
              >
                <Globe size={17} aria-hidden="true" />
              </button>

              <div className="hidden h-7 w-px bg-slate-300/60 dark:bg-white/10 md:block" />
              {/* User avatar + logout */}
              <div className="hidden items-center gap-2 md:flex">
                <div className="flex size-9 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-xs font-extrabold text-white shadow-md shadow-blue-700/25 ring-2 ring-white/80 dark:ring-white/15">
                  {photoUrl ? <img src={photoUrl} alt="Perfil" width={36} height={36} className="h-full w-full object-cover" /> : (firstName?.[0] ?? 'A').toUpperCase()}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex size-9 items-center justify-center rounded-2xl border border-transparent text-slate-500 transition-all duration-200 hover:border-rose-500/20 hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-300"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut size={17} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* ─── Main Content with Radial Gradient Ambient ─── */}
        <main id="admin-main-content" tabIndex={-1} className={`relative mx-auto w-full max-w-[1600px] flex-1 px-3 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-4 sm:px-5 sm:pt-5 md:px-6 md:pb-8 md:pt-6 xl:px-8 ${isFloating ? 'md:pt-8' : ''}`}>
          <div
            className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-[32rem] bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.08),transparent_42%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.07),transparent_38%)]"
            aria-hidden="true"
          />
          <GlobalErrorBoundary key={location.pathname}>
            <Outlet />
          </GlobalErrorBoundary>
        </main>
      </div>

      {/* ─── Mobile Bottom Nav (Premium Glass) ─── */}
      <nav
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md rounded-2xl border border-white/80 bg-white/90 p-1.5 shadow-[0_20px_60px_-12px_rgba(15,23,42,0.22)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-slate-950/90 md:hidden"
        style={{ gridTemplateColumns: `repeat(${mobileLinks.slice(0, 3).length + 1}, minmax(0, 1fr))` }}
        aria-label="Navegación rápida"
      >
        {mobileLinks.slice(0, 3).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) => `flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold transition-all duration-200 ${isActive ? 'bg-primary text-white shadow-md shadow-primary/25' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}
          >
            <item.icon size={18} />
            <span className="max-w-full truncate px-1">{item.id === 'dashboard' ? 'Inicio' : item.name}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => openNavigation()}
          className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-bold text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Más herramientas"
        >
          <Menu size={18} />
          <span>Más</span>
        </button>
      </nav>

      <CommandMenu />
      {adminOnboardingEnabled && !onboarding.isLoading && onboarding.pasos.length > 0 && (
        <OnboardingChecklist
          pasos={onboarding.pasos}
          porcentaje={onboarding.porcentaje}
          completados={onboarding.completados}
          puntos={onboarding.puntos}
          onReopen={reopenOnboarding}
          onDismiss={() => {
            if (onboarding.porcentaje === 100) {
              void onboarding.actualizarConfig({ onboarding_completado: true });
            }
          }}
        />
      )}
      {adminOnboardingEnabled && showOnboarding && onboarding.pasos.length > 0 && <OnboardingModal nombre={firstName || 'equipo'} pasos={onboarding.pasos} porcentaje={onboarding.porcentaje} onStart={(paso) => { setShowOnboarding(false); navigate(paso.accion_ruta); }} onLater={postponeOnboarding} onClose={closeOnboarding} />}
    </div>
  );
};

export default AdminLayout;
