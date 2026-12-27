import React, { lazy, Suspense, useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuPopup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuGroupLabel,
} from '@/components/ui/context-menu';
import {
  Home,
  MapPin,
  Calendar,
  Globe2,
  GraduationCap,
  ShoppingBag,
  RotateCw,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Copy,
  FileText,
  Megaphone,
  Music2,
  Moon,
  Sun,
  Search,
  UsersRound,
  MessageSquareHeart,
  LayoutDashboard,
} from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { usePermissions } from '@/hooks/usePermissions';
const RouteModal = lazy(() => import('@/components/map/RouteModal').then((module) => ({ default: module.RouteModal })));
const MobileContextDrawer = lazy(() => import('@/components/common/MobileContextDrawer').then((module) => ({ default: module.MobileContextDrawer })));
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/useIsMobile';
import { getVisibleContextMenuGroups } from '@/components/common/contextMenuItems';
import type { ContextMenuNavItem, ContextMenuActionItem } from '@/components/common/contextMenuItems';
import { useSiteFeatureVisibilityStore } from '@/store/useSiteFeatureVisibilityStore';

// Icon lookup table for desktop menu
const DESKTOP_ICONS: Record<string, React.ReactNode> = {
  Home: <Home className="w-4 h-4 mr-2 text-rose-500" />,
  Calendar: <Calendar className="w-4 h-4 mr-2 text-blue-500" />,
  Globe2: <Globe2 className="w-4 h-4 mr-2 text-amber-500" />,
  GraduationCap: <GraduationCap className="w-4 h-4 mr-2 text-emerald-500" />,
  ShoppingBag: <ShoppingBag className="w-4 h-4 mr-2 text-purple-500" />,
  MessageSquareHeart: <MessageSquareHeart className="w-4 h-4 mr-2 text-rose-500" />,
  Megaphone: <Megaphone className="w-4 h-4 mr-2 text-amber-500" />,
  FileText: <FileText className="w-4 h-4 mr-2 text-indigo-500" />,
  UsersRound: <UsersRound className="w-4 h-4 mr-2 text-cyan-500" />,
  Music2: <Music2 className="w-4 h-4 mr-2 text-fuchsia-500" />,
  MapPin: <MapPin className="w-4 h-4 mr-2 text-rose-600 animate-bounce" />,
  ArrowLeft: <ArrowLeft className="w-4 h-4 mr-2 text-gray-500" />,
  ArrowRight: <ArrowRight className="w-4 h-4 mr-2 text-gray-500" />,
  ArrowUp: <ArrowUp className="w-4 h-4 mr-2 text-gray-500" />,
  RotateCw: <RotateCw className="w-4 h-4 mr-2 text-gray-500" />,
  Copy: <Copy className="w-4 h-4 mr-2 text-gray-500" />,
  Search: <Search className="w-4 h-4 mr-2 text-blue-500" />,
  LayoutDashboard: <LayoutDashboard className="w-4 h-4 mr-2 text-blue-700 dark:text-blue-300" />,
};

interface GlobalContextMenuProps {
  children: React.ReactNode;
}

export function GlobalContextMenu({ children }: GlobalContextMenuProps) {
  const featureVisibility = useSiteFeatureVisibilityStore((state) => state.visibility);
  const navigate = useNavigate();
  const { setTheme, getEffectiveTheme } = useThemeStore();
  const { hasPermission } = usePermissions();
  const [isRouteOpen, setIsRouteOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [hasOpenedMobileDrawer, setHasOpenedMobileDrawer] = useState(false);
  const isMobile = useIsMobile();
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    };
  }, []);

  const isDarkMode = getEffectiveTheme() === 'dark';
  const contextMenuGroups = getVisibleContextMenuGroups((moduleName) => hasPermission(moduleName, 'view'), featureVisibility);

  const toggleTheme = () => {
    setTheme(isDarkMode ? 'light' : 'dark');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Enlace copiado al portapapeles');
    } catch (error) {
      console.error('No se pudo copiar el enlace.', error);
      toast.error('El navegador no permitió copiar el enlace.');
    }
  };

  const handleCopyTitle = async () => {
    const title = document.title.trim() || document.querySelector('h1')?.textContent?.trim();
    if (!title) {
      toast.error('Esta página no tiene un título para copiar.');
      return;
    }
    try {
      await navigator.clipboard.writeText(title);
      toast.success('Título de página copiado');
    } catch (error) {
      console.error('No se pudo copiar el título de la página.', error);
      toast.error('El navegador no permitió copiar el título.');
    }
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearch = () => {
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  /** Resolve an action item's onClick handler */
  const resolveAction = (actionKey: string) => {
    switch (actionKey) {
      case 'openRoute':     return () => setIsRouteOpen(true);
      case 'historyBack':   return () => window.history.back();
      case 'historyForward':return () => window.history.forward();
      case 'reload':        return () => window.location.reload();
      case 'copyLink':      return () => { void handleCopyLink(); };
      case 'copyTitle':     return () => { void handleCopyTitle(); };
      case 'scrollTop':     return handleScrollTop;
      case 'toggleTheme':   return toggleTheme;
      case 'openSearch':    return handleOpenSearch;
      default:              return () => toast.error('Esta acción no está disponible en esta página.');
    }
  };

  /** Resolve a theme-dynamic icon for the desktop menu */
  const resolveDesktopIcon = (iconKey: string) => {
    if (iconKey === 'ThemeToggle') {
      return isDarkMode
        ? <Sun className="w-4 h-4 mr-2 text-amber-400" />
        : <Moon className="w-4 h-4 mr-2 text-slate-700" />;
    }
    return DESKTOP_ICONS[iconKey] ?? null;
  };

  const resolveDesktopLabel = (item: ContextMenuActionItem) => {
    if (item.actionKey === 'toggleTheme') {
      return isDarkMode ? 'Modo Claro' : 'Modo Oscuro';
    }
    return item.label;
  };

  // ── Touch: long-press opens the mobile drawer ──────────────────────────────
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1 || isMobileDrawerOpen) return;

    const target = e.target;
    if (target instanceof HTMLElement && target.closest('input, textarea, select, button, a, [data-no-context-menu]')) {
      return;
    }

    touchTimerRef.current = setTimeout(() => {
      touchTimerRef.current = null;
      if (window.getSelection()?.toString().trim()) return;
      setHasOpenedMobileDrawer(true);
      setIsMobileDrawerOpen(true);
      navigator.vibrate?.(50);
    }, 550);
  };

  const handleTouchEndOrMove = () => {
    if (touchTimerRef.current) {
      clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  };

  // ── Shared route modal ─────────────────────────────────────────────────────
  const routeModal = isRouteOpen ? (
    <Suspense fallback={null}>
    <RouteModal
      isOpen
      onClose={() => setIsRouteOpen(false)}
      destination={{
        name: 'Iglesia Jerusalén Central (Milagro)',
        lat: -2.139188,
        lng: -79.5949891,
      }}
    />
    </Suspense>
  ) : null;

  // ── MOBILE: plain wrapper + Bottom Sheet (no Radix ContextMenu) ───────────
  if (isMobile) {
    return (
      <>
        <div
          className="min-h-screen flex w-full flex-col touch-pan-y outline-none"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchEndOrMove}
          onTouchEnd={handleTouchEndOrMove}
          onTouchCancel={handleTouchEndOrMove}
          onContextMenu={(event) => {
            const target = event.target instanceof HTMLElement ? event.target : null;
            const hasSelection = Boolean(window.getSelection()?.toString().trim());
            const preservesNativeMenu = hasSelection || Boolean(target?.closest('input, textarea, select, button, a, img, [data-no-context-menu]'));
            handleTouchEndOrMove();
            if (preservesNativeMenu) return;
            event.preventDefault();
            setHasOpenedMobileDrawer(true);
            setIsMobileDrawerOpen(true);
            navigator.vibrate?.(50);
          }}
        >
          {children}
        </div>

        <Suspense fallback={null}>
          {hasOpenedMobileDrawer && <MobileContextDrawer
            isOpen={isMobileDrawerOpen}
            onClose={() => setIsMobileDrawerOpen(false)}
            onOpenRoute={() => setIsRouteOpen(true)}
            onOpenSearch={handleOpenSearch}
          />}
        </Suspense>

        {routeModal}
      </>
    );
  }

  // ── DESKTOP: Radix ContextMenu (right-click) ───────────────────────────────
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger className="min-h-screen flex flex-col w-full select-text outline-none">
          {children}
        </ContextMenuTrigger>

        <ContextMenuPopup className="w-72 max-h-[min(80dvh,36rem)] overflow-y-auto overscroll-contain">
          {contextMenuGroups.map((group, gi) => (
            <React.Fragment key={gi}>
              {gi > 0 && <ContextMenuSeparator />}
              <ContextMenuGroup>
                {group.groupLabel && (
                  <ContextMenuGroupLabel>{group.groupLabel}</ContextMenuGroupLabel>
                )}
                {group.items.map((item, ii) => {
                  if (item.type === 'separator') {
                    return <ContextMenuSeparator key={ii} />;
                  }

                  if (item.type === 'nav') {
                    const navItem = item as ContextMenuNavItem;
                    return (
                      <ContextMenuItem key={ii} onClick={() => navigate(navItem.path)}>
                        {resolveDesktopIcon(navItem.iconKey)}
                        <span>{navItem.label}</span>
                        {navItem.shortcut && (
                          <ContextMenuShortcut>{navItem.shortcut}</ContextMenuShortcut>
                        )}
                      </ContextMenuItem>
                    );
                  }

                  if (item.type === 'action') {
                    const actionItem = item as ContextMenuActionItem;
                    // Special styling for the route item
                    const isRoute = actionItem.actionKey === 'openRoute';
                    return (
                      <ContextMenuItem key={ii} onClick={resolveAction(actionItem.actionKey)}>
                        {resolveDesktopIcon(actionItem.iconKey)}
                        <span className={isRoute ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}>
                          {resolveDesktopLabel(actionItem)}
                        </span>
                        {actionItem.shortcut && (
                          <ContextMenuShortcut>{actionItem.shortcut}</ContextMenuShortcut>
                        )}
                      </ContextMenuItem>
                    );
                  }

                  return null;
                })}
              </ContextMenuGroup>
            </React.Fragment>
          ))}
        </ContextMenuPopup>
      </ContextMenu>

      {routeModal}
    </>
  );
}

export default GlobalContextMenu;
