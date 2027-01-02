import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import soloLogoColorido from '../../assets/Jerusalén/nueva-identidad/emblema-iglesia-jerusalen.svg';
import soloLogoBlanco from '../../assets/Jerusalén/nueva-identidad/emblema-iglesia-jerusalen.svg';
import ThemeToggle from './ThemeToggle';
import { useSearchStore } from '../../store/useSearchStore';
import { useMenuStore } from '../../store/useMenuStore';
import { DEFAULT_MENU_ITEMS } from '../../services/menuService';
import type { MenuItem } from '../../services/menuService';
import { useScrollVisibility } from '../../hooks/useScrollVisibility';
import { isPublicPathVisible } from '../../config/publicLaunchVisibility';
import { useSiteFeatureVisibilityStore } from '../../store/useSiteFeatureVisibilityStore';
import { useThemeStore } from '../../store/useThemeStore';

const Navigation = () => {
  const featureVisibility = useSiteFeatureVisibilityStore((state) => state.visibility);
  const theme = useThemeStore((state) => state.theme);
  const location = useLocation();
  const [prefersDark, setPrefersDark] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setPrefersDark(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const isDarkTheme = theme === 'dark' || (theme === 'system' && prefersDark);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches);
  const [mobileNavHidden, setMobileNavHidden] = useState(false);
  const { isScrolled, isHidden: hidden } = useScrollVisibility();

  // Dynamic Menu State
  const { items, fetchMenu } = useMenuStore();

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    let previousY = Math.max(window.scrollY, 0);
    let accumulatedDelta = 0;
    let direction = 0;

    const updateViewport = () => {
      setIsMobileViewport(mobileQuery.matches);
      setMobileNavHidden(false);
      previousY = Math.max(window.scrollY, 0);
      accumulatedDelta = 0;
      direction = 0;
    };

    const updateMobileVisibility = () => {
      const currentY = Math.max(window.scrollY, 0);
      const delta = currentY - previousY;
      previousY = currentY;

      if (currentY <= 24) {
        accumulatedDelta = 0;
        direction = 0;
        setMobileNavHidden(false);
        return;
      }

      if (!mobileQuery.matches || Math.abs(delta) < 1) return;
      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) {
        direction = nextDirection;
        accumulatedDelta = delta;
      } else {
        accumulatedDelta += delta;
      }

      if (accumulatedDelta >= 10) setMobileNavHidden(true);
      if (accumulatedDelta <= -10) setMobileNavHidden(false);
    };

    mobileQuery.addEventListener('change', updateViewport);
    window.addEventListener('scroll', updateMobileVisibility, { passive: true });
    updateViewport();

    return () => {
      mobileQuery.removeEventListener('change', updateViewport);
      window.removeEventListener('scroll', updateMobileVisibility);
    };
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHoveredItemId(null);
        setOpenMenuId(null);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  const isPathActive = (path: string) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const isHome = location.pathname === '/';
  const isHomeAtTop = isHome && !isScrolled;
  const isTransparent = isHomeAtTop && isDarkTheme;

  const menuSource = items.length > 0 ? items : DEFAULT_MENU_ITEMS;

  const topLevelItems = useMemo(() => {
    const calculated = menuSource.filter(i => !i.parent_id && i.is_visible && isPublicPathVisible(i.url, featureVisibility)).sort((a,b) => a.order_index - b.order_index);
    if (calculated.length > 0) return calculated;
    return items.length === 0 ? DEFAULT_MENU_ITEMS.filter(i => !i.parent_id && i.is_visible && isPublicPathVisible(i.url, featureVisibility)) : [];
  }, [featureVisibility, menuSource, items]);

  const getChildren = (parentId: string) => {
    return menuSource.filter(i => i.parent_id === parentId && i.is_visible && isPublicPathVisible(i.url, featureVisibility)).sort((a,b) => a.order_index - b.order_index);
  };

  const isItemActive = (item: MenuItem) => {
    if (item.url !== '#' && item.url !== '' && isPathActive(item.url)) return true;
    const children = getChildren(item.id);
    return children.some(child => isPathActive(child.url));
  };

  return (
    <motion.nav 
      variants={{
        visible: { y: 0 },
        hidden: { y: "-100%" }
      }}
      animate={(isMobileViewport ? mobileNavHidden : hidden) ? "hidden" : "visible"}
      initial={false}
      transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      style={{ willChange: 'transform' }}
      className={`fixed left-0 right-0 w-full z-[70] transition-[top] duration-300 ease-out ${
        isScrolled ? 'top-0' : 'top-[46px]'
      } ${isTransparent ? 'bg-slate-950/95 border-transparent' : 'glass-nav'}`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
        <Link 
          to="/" 
          className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg p-1"
        >
          <img width={54} height={36} loading="eager" fetchPriority="high"
            src={isTransparent ? soloLogoBlanco : soloLogoColorido} 
            alt="Logo Iglesia Jerusalén" 
            className="h-9 w-auto transition-transform duration-300 group-hover:scale-105"
          />
          <span className={`w-32 whitespace-nowrap text-2xl leading-8 font-serif font-bold tracking-tight transition-colors duration-500 ${
            isTransparent 
              ? 'text-white drop-shadow-sm' 
              : 'text-primary dark:text-white group-hover:text-gold'
          }`}>
            Jerusalén
          </span>
        </Link>
        
        {/* Enlaces Escritorio */}
        <ul className={`hidden xl:flex gap-8 font-semibold text-sm items-center transition-colors duration-500 ${
          isTransparent ? 'text-white/95' : 'text-primary dark:text-gray-200'
        }`}>
          {topLevelItems.map((item) => {
            const children = getChildren(item.id);
            const hasChildren = children.length > 0;
            const active = isItemActive(item);

            if (!hasChildren) {
              return (
                <li key={item.id}>
                  <Link 
                    to={item.url} 
                    className={`transition-colors duration-300 ${
                      isTransparent
                        ? (active ? 'text-gold' : 'hover:text-gold text-white/90')
                        : (active ? 'text-accent-red' : 'hover:text-accent-red')
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }

            return (
              <li 
                key={item.id}
                onMouseEnter={() => setHoveredItemId(item.id)}
                onMouseLeave={() => setHoveredItemId(null)}
                className="relative py-2"
              >
                <button 
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={hoveredItemId === item.id || openMenuId === item.id}
                  onClick={() => {
                    if (openMenuId === item.id) {
                      setOpenMenuId(null);
                      setHoveredItemId(null);
                    } else {
                      setOpenMenuId(item.id);
                    }
                  }}
                  className={`transition-colors duration-300 flex items-center gap-1 cursor-pointer font-semibold ${
                    isTransparent
                      ? (active ? 'text-gold' : 'hover:text-gold text-white/90')
                      : (active ? 'text-accent-red' : 'hover:text-accent-red')
                  }`}
                >
                  {item.label}
                  <ChevronDown size={14} className={`transition-transform duration-200 ${hoveredItemId === item.id ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {(hoveredItemId === item.id || openMenuId === item.id) && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.15 }}
                      role="menu"
                      aria-label={`Opciones de ${item.label}`}
                      className={`absolute left-0 mt-2 w-60 rounded-2xl py-3 z-50 transition-all duration-300 shadow-2xl ${
                        isTransparent 
                          ? 'bg-slate-950/95 backdrop-blur-2xl border border-white/15 text-white/90 transform-gpu' 
                          : 'bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/15 text-slate-800 dark:text-slate-200 shadow-slate-900/10'
                      }`}
                    >
                      {children.map(child => (
                        <Link
                          key={child.id}
                          to={child.url}
                          role="menuitem"
                          onClick={() => {
                            setHoveredItemId(null);
                            setOpenMenuId(null);
                          }}
                          className={`block px-4 py-2.5 text-xs font-bold transition-colors ${
                            isTransparent 
                              ? 'hover:bg-white/10 hover:text-gold text-white/90' 
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:text-accent-red dark:hover:text-gold'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={() => useSearchStore.getState().open()}
            className={`p-2 rounded-lg transition-all duration-300 hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1.5 cursor-pointer ${
              isTransparent 
                ? 'text-white hover:text-gold' 
                : 'text-primary dark:text-gray-200 hover:text-accent-red dark:hover:text-gold'
            }`}
            title="Buscar (Ctrl+K)"
            aria-label="Buscar en la web"
          >
            <Search size={20} />
            <kbd className={`hidden lg:inline-flex items-center select-none rounded border px-1.5 font-mono text-[10px] font-medium transition-colors ${
              isTransparent
                ? 'bg-white/10 border-white/20 text-white/80'
                : 'bg-gray-100 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400'
            }`}>
              <span>Ctrl K</span>
            </kbd>
          </button>
          <Link
            to="/visita"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-blue-800 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-md shadow-blue-900/20 transition-[background-color,box-shadow] duration-200 ease-out hover:bg-blue-900 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 dark:bg-blue-400 dark:text-slate-950 dark:hover:bg-blue-300 dark:focus-visible:ring-blue-300"
          >
            Planifica tu Visita
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </motion.nav>
  );
};

export default Navigation;
