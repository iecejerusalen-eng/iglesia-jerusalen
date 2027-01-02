import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';
import { X, ChevronRight, Settings, Globe, LogOut, MonitorPlay, Search } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';
import { MODULE_GROUPS, ADMIN_MODULES, getAdminModulePermission } from '../../config/adminModules';
import { useFinanceAccess } from '../../features/finance/api';
import soloLogoColorido from '../../assets/Jerusalén/nueva-identidad/emblema-iglesia-jerusalen.svg';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

const Sidebar = ({ isOpen, onClose, searchQuery = '', onSearchChange }: SidebarProps) => {
  const { user, userRole, firstName, lastName, logout } = useAuthStore();
  const { sidebarViewMode, sidebarAccordionMode, sidebarMenuMode, sidebarDefaultClosed, sidebarGridColumns, sidebarGridSort, sidebarCustomOrder } = useThemeStore();
  const { hasPermission } = usePermissions();
  const financeAccess = useFinanceAccess();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const [isPeeked, setIsPeeked] = useState(false);
  const peekHideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!isOpen || (!isMobile && sidebarViewMode !== 'drawer')) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMobile, isOpen, onClose, sidebarViewMode]);



  // Filter items visible to the current user's permissions
  const visibleNavItems = useMemo(() => {
    return ADMIN_MODULES.filter(item => item.available !== false && (item.id === 'finances' ? financeAccess.data?.view === true : hasPermission(getAdminModulePermission(item), 'view')));
  }, [hasPermission, financeAccess.data?.view]);

  // Group definitions matching keys
  const groupLabelMap = useMemo(() => {
    return MODULE_GROUPS.reduce((acc, g) => {
      acc[g.key] = g.label;
      return acc;
    }, {} as Record<string, string>);
  }, []);

  // Filter items based on search query
  const filteredNavItems = useMemo(() => {
    if (!searchQuery.trim()) return visibleNavItems;
    const q = searchQuery.toLowerCase();
    return visibleNavItems.filter(
      item =>
        item.name.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        (groupLabelMap[item.group] || '').toLowerCase().includes(q)
    );
  }, [searchQuery, visibleNavItems, groupLabelMap]);

  // Grouped menu items structure (used when not searching)
  const groupedItems = useMemo(() => {
    return MODULE_GROUPS.map(group => {
      const items = visibleNavItems.filter(item => item.group === group.key);
      return {
        ...group,
        items
      };
    }).filter(group => group.items.length > 0);
  }, [visibleNavItems]);

  // Sorted items for Grid mode
  const gridItems = useMemo(() => {
    if (sidebarMenuMode !== 'grid') return [];
    const items = [...visibleNavItems];
    
    if (sidebarGridSort === 'name') {
      return items.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sidebarGridSort === 'category') {
      return items.sort((a, b) => {
        const groupComparison = a.group.localeCompare(b.group);
        if (groupComparison !== 0) return groupComparison;
        return a.name.localeCompare(b.name);
      });
    } else if (sidebarGridSort === 'custom' && sidebarCustomOrder && sidebarCustomOrder.length > 0) {
      return items.sort((a, b) => {
        const indexA = sidebarCustomOrder.indexOf(a.id);
        const indexB = sidebarCustomOrder.indexOf(b.id);
        if (indexA === -1 && indexB === -1) return 0;
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });
    }
    
    return items;
  }, [visibleNavItems, sidebarMenuMode, sidebarGridSort, sidebarCustomOrder]);

  const navigate = useNavigate();

  // Expanded groups state (persisted in localStorage)
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('admin_sidebar_expanded');
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && Object.values(parsed).every((value) => typeof value === 'boolean')) {
          return parsed as Record<string, boolean>;
        }
      }
    } catch (error) {
      console.error('No se pudo restaurar el estado del menú administrativo:', error);
    }
    return {};
  });

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const activeGroupKey = useMemo(() => {
    const activeItem = [...ADMIN_MODULES].sort((a, b) => b.path.length - a.path.length).find(item => {
      if (item.path === '/admin') {
        return location.pathname === '/admin';
      }
      return location.pathname.startsWith(item.path);
    });
    return activeItem?.group;
  }, [location.pathname]);

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups(prev => {
      let next;
      if (sidebarAccordionMode === 'single') {
        // Si ya está abierto, lo cerramos; si está cerrado, lo abrimos y cerramos los demás.
        next = prev[groupKey] ? {} : { [groupKey]: true };
      } else {
        next = { ...prev, [groupKey]: !prev[groupKey] };
      }
      localStorage.setItem('admin_sidebar_expanded', JSON.stringify(next));
      return next;
    });
  };

  const isCollapsed = !isMobile && sidebarViewMode === 'compact';
  const isFloating = !isMobile && sidebarViewMode === 'floating';
  const isDrawer = !isMobile && sidebarViewMode === 'drawer';
  const isAutoHide = !isMobile && !isDrawer && !isCollapsed && !isFloating;

  const clearPeekHideTimer = useCallback(() => {
    if (peekHideTimerRef.current !== null) {
      window.clearTimeout(peekHideTimerRef.current);
      peekHideTimerRef.current = null;
    }
  }, []);

  const revealSidebar = useCallback(() => {
    clearPeekHideTimer();
    setIsPeeked(true);
  }, [clearPeekHideTimer]);

  const scheduleSidebarHide = useCallback(() => {
    clearPeekHideTimer();
    if (!isAutoHide) return;
    peekHideTimerRef.current = window.setTimeout(() => {
      setIsPeeked(false);
      peekHideTimerRef.current = null;
    }, 650) as unknown as number;
  }, [clearPeekHideTimer, isAutoHide]);

  useEffect(() => () => clearPeekHideTimer(), [clearPeekHideTimer]);

  useEffect(() => {
    if (!isAutoHide) {
      return;
    }
    const resetHandle = window.setTimeout(() => setIsPeeked(false), 0);
    const revealFromEdge = (event: PointerEvent) => {
      if (event.clientX <= 48) revealSidebar();
    };
    window.addEventListener('pointermove', revealFromEdge, { passive: true });
    return () => {
      window.clearTimeout(resetHandle);
      window.removeEventListener('pointermove', revealFromEdge);
    };
  }, [isAutoHide, location.pathname, revealSidebar]);
  
  const sidebarWidthClass = isCollapsed ? 'w-20' : 'w-64';
  const responsiveWidthClass = isMobile ? 'w-[min(88vw,20rem)]' : sidebarWidthClass;

  const sidebarContent = (
    <div className={`${responsiveWidthClass} border-r border-white/10 bg-gradient-to-b from-[#0b1838]/95 via-[#081229]/95 to-[#050b1a]/95 text-white backdrop-blur-2xl ${isFloating ? 'm-3 h-[calc(100dvh-1.5rem)] rounded-3xl border border-white/15' : 'h-[100dvh]'} flex flex-col shadow-[0_24px_60px_-20px_rgba(2,6,23,0.65)] transition-all duration-300`}>
      {/* Sidebar Header */}
      <div className={`relative m-3 mb-1 flex shrink-0 items-center rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-xl transition-all duration-500 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <img loading="lazy" src={soloLogoColorido} alt="Logo" width={36} height={36} className="h-9 w-auto flex-shrink-0 drop-shadow-lg" />
          {!isCollapsed && (
            <div className="min-w-0 animate-fade-in">
            <h2 className="font-serif text-base font-bold tracking-wide text-white">Panel Admin</h2>
            <div className="mt-0.5 text-sm text-gray-300">
              <p 
                className="max-w-[130px] truncate text-xs font-semibold text-white/90" 
                title={firstName && lastName ? `${firstName} ${lastName}` : user?.email || ''}
              >
                {firstName && lastName ? `${firstName} ${lastName}` : user?.email}
              </p>
              <p className="mt-1.5 inline-flex items-center rounded-full border border-amber-400/30 bg-amber-400/15 px-2 py-0.5 text-[9px] font-extrabold capitalize tracking-[0.12em] text-amber-300">
                {userRole || 'Cargando...'}
              </p>
            </div>
            </div>
          )}
        </div>
        {!isCollapsed && isMobile && (
          <button 
            onClick={onClose}
            className="cursor-pointer rounded-xl p-2 transition-colors hover:bg-white/10"
            aria-label="Cerrar menú"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {!isCollapsed && isMobile && onSearchChange && (
        <div className="shrink-0 border-b border-white/10 px-3 py-3 md:hidden">
          <label htmlFor="sidebar-mobile-search" className="relative block">
            <span className="sr-only">Buscar herramienta</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="sidebar-mobile-search"
              name="sidebar_mobile_search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar herramienta..."
              className="h-11 w-full rounded-xl border border-white/10 bg-white/10 pl-10 pr-10 text-sm font-semibold text-white outline-none placeholder:text-slate-400 focus:border-amber-400/50 focus:bg-white/15 focus:ring-4 focus:ring-amber-400/10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
                aria-label="Limpiar búsqueda"
              >
                <X size={14} />
              </button>
            )}
          </label>
        </div>
      )}
      
      {/* Navigation Links */}
      <nav aria-label="Navegación principal del panel" className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-4 custom-scrollbar-dark">
        {searchQuery.trim() !== '' ? (
          /* Search Results view: Flat list of matching items */
          <div className="space-y-1">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider px-3 mb-2">
              Resultados ({filteredNavItems.length})
            </p>
            {filteredNavItems.length > 0 ? (
              filteredNavItems.map((item) => (
                <NavLink 
                  key={item.path}
                  to={item.path} 
                  end={item.path === '/admin'}
                  onClick={() => {
                    if (isMobile) onClose();
                  }}
                  className={({ isActive }) => 
                    `flex flex-col gap-0.5 rounded-xl border-l-2 px-3.5 py-2.5 transition-all duration-200 ${
                      isActive 
                        ? 'border-amber-400 bg-gradient-to-r from-blue-600/25 via-indigo-500/15 to-transparent font-bold text-white shadow-sm' 
                        : 'border-transparent text-gray-300 hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                >
                  <div className="flex items-center gap-2">
                    <item.icon size={16} className="shrink-0 text-gold/80" />
                    <span className="text-xs font-semibold">{item.name}</span>
                  </div>
                  <span className="text-[9px] text-gray-400 font-bold pl-6 uppercase tracking-wider block">
                    {groupLabelMap[item.group]}
                  </span>
                </NavLink>
              ))
            ) : (
              <div className="mx-2 rounded-xl border border-dashed border-white/15 bg-white/5 py-8 text-center text-xs font-semibold text-slate-300">
                Sin coincidencias
              </div>
            )}
          </div>
        ) : isCollapsed ? (
          /* Collapsed View Mode (Icons Only) */
          <div className="space-y-4 pb-4 animate-fade-in pt-2">
            {groupedItems.map(group => (
              <div key={group.key} className="space-y-2">
                <div className="flex justify-center border-b border-white/10 pb-2">
                   <span className="text-xs text-slate-400" title={group.label}>
                     <group.icon size={16} aria-hidden="true" />
                   </span>
                </div>
                <div className="space-y-1">
                  {group.items.map(item => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/admin'}
                      title={item.name}
                      aria-label={item.name}
                      onClick={() => { if (isMobile) onClose(); }}
                      className={({ isActive }) => 
                        `mx-2 flex justify-center rounded-xl border-l-2 p-3 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                          isActive 
                            ? 'border-amber-400 bg-gradient-to-r from-blue-600/30 to-indigo-500/15 font-bold text-white shadow-sm' 
                            : 'border-transparent text-slate-300 hover:bg-white/[0.08] hover:text-white'
                        }`
                      }
                    >
                      <item.icon size={20} className={location.pathname === item.path || location.pathname.startsWith(item.path + '/') ? 'text-gold' : 'text-gray-400'} />
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : sidebarMenuMode === 'cards_ungrouped' ? (
          /* Ungrouped Cards View */
          <div className="space-y-2">
            {filteredNavItems.map((item) => (
              <NavLink 
                key={item.path}
                to={item.path} 
                end={item.path === '/admin'}
                onClick={() => {
                  if (isMobile) onClose();
                }}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 border border-transparent ${
                    isActive 
                      ? 'bg-white/10 dark:bg-slate-900 border-gold/30 text-white font-bold shadow-inner' 
                      : 'bg-white/5 dark:bg-slate-900/30 hover:bg-white/10 dark:hover:bg-slate-900/60 hover:border-gold/20 text-gray-300 hover:text-white'
                  }`
                }
              >
                <div className={`p-1.5 rounded-lg ${location.pathname === item.path ? 'bg-gold text-white' : 'bg-transparent text-gold'}`}>
                  <item.icon size={18} className="shrink-0" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold">{item.name}</span>
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block truncate">
                    {groupLabelMap[item.group]}
                  </span>
                </div>
              </NavLink>
            ))}
          </div>
        ) : sidebarMenuMode === 'grid' ? (
          /* Grid View */
          <div 
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${sidebarGridColumns || 3}, minmax(0, 1fr))` }}
          >
            {gridItems.map((item) => (
              <NavLink 
                key={item.path}
                to={item.path} 
                end={item.path === '/admin'}
                onClick={() => {
                  if (isMobile) onClose();
                }}
                className={({ isActive }) => 
                  `flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl transition-all duration-200 border border-transparent text-center aspect-square ${
                    isActive 
                      ? 'bg-white/10 dark:bg-slate-900 border-gold/30 text-white font-bold shadow-inner' 
                      : 'bg-white/5 dark:bg-slate-900/30 hover:bg-white/10 dark:hover:bg-slate-900/60 hover:border-gold/20 text-gray-300 hover:text-white'
                  }`
                }
              >
                <item.icon size={20} className={`shrink-0 ${location.pathname === item.path ? 'text-gold' : 'text-gray-400'}`} />
                <span className="text-[10px] font-semibold leading-tight line-clamp-2">{item.name}</span>
              </NavLink>
            ))}
          </div>
        ) : (
          /* Standard Grouped Collapsible Accordions or Grouped Cards view */
          groupedItems.map((group) => {
            const isExpanded = sidebarAccordionMode === 'all_open'
              || !!expandedGroups[group.key]
              || (!sidebarDefaultClosed && activeGroupKey === group.key);
            
            // Check if any sub-item in this group is active
            const hasActiveChild = group.items.some(item => {
              if (item.path === '/admin') return location.pathname === '/admin';
              return location.pathname.startsWith(item.path);
            });

            return (
              <div key={group.key} className={`space-y-0.5 overflow-hidden ${sidebarMenuMode === 'cards_grouped' ? 'mb-4 bg-white/5 p-2' : 'bg-white/2 dark:bg-slate-950/20'} rounded-xl`}>
                {/* Group Accordion Header */}
                <button
                  type="button"
                  onClick={() => sidebarAccordionMode !== 'all_open' && toggleGroup(group.key)}
                  aria-expanded={isExpanded}
                  aria-controls={`admin-group-${group.key}`}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-300 text-left ${sidebarAccordionMode !== 'all_open' ? 'cursor-pointer' : 'cursor-default'} border ${
                    hasActiveChild 
                      ? 'bg-white/5 border-white/10 dark:border-white/5 text-white font-bold' 
                      : sidebarAccordionMode !== 'all_open' ? 'hover:bg-white/5 border-transparent text-gray-300 hover:text-white' : 'border-transparent text-gray-300'
                  }`}
                  style={{ minHeight: '44px' }} // mobile friendly tap size
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <group.icon size={18} className={`shrink-0 ${hasActiveChild ? 'text-gold' : 'text-gray-400'}`} />
                    <span className="text-xs font-bold truncate tracking-wide">{group.label}</span>
                  </div>
                  {sidebarAccordionMode !== 'all_open' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[9px] bg-white/10 text-gray-300 font-extrabold px-1.5 py-0.5 rounded-full select-none">
                        {group.items.length}
                      </span>
                      <ChevronRight 
                        size={14} 
                        className={`text-gray-400 shrink-0 transition-transform duration-300 ${
                          isExpanded ? 'rotate-90 text-gold' : 'rotate-0'
                        }`} 
                      />
                    </div>
                  )}
                </button>

                {/* Collapsible Sub-items Container */}
                <div 
                  id={`admin-group-${group.key}`}
                  hidden={!isExpanded}
                  className={`overflow-hidden transition-all duration-300 ease-in-out pl-4 ${
                    isExpanded 
                      ? 'max-h-[2000px] opacity-100 py-1 space-y-1' 
                      : 'max-h-0 opacity-0 pointer-events-none'
                  }`}
                >
                  {group.items.map((item) => (
                    <NavLink 
                      key={item.path}
                      to={item.path} 
                      end={item.path === '/admin'}
                      onClick={() => {
                        if (isMobile) onClose();
                      }}
                      className={({ isActive }) => 
                        sidebarMenuMode === 'cards_grouped'
                        ? `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 font-medium text-[11px] sm:text-xs group ${
                            isActive 
                              ? 'bg-white/10 dark:bg-slate-900 text-white font-bold shadow-sm' 
                              : 'bg-white/5 dark:bg-slate-900/30 hover:bg-white/10 text-gray-300 hover:text-white mt-1'
                          }`
                        : `flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all duration-200 border-l-2 font-medium text-[11px] sm:text-xs group ${
                            isActive 
                              ? 'bg-white/10 dark:bg-slate-900 border-gold text-white font-bold shadow-inner' 
                              : 'hover:bg-white/5 dark:hover:bg-slate-900/50 border-transparent text-gray-300 hover:text-white'
                          }`
                      }
                      style={{ minHeight: '44px' }}
                    >
                      <item.icon size={15} className={`shrink-0 transition-colors duration-200 ${sidebarMenuMode === 'cards_grouped' ? 'text-gold opacity-100' : 'opacity-70 group-hover:opacity-100 group-hover:text-gold'}`} />
                      <span className={`${sidebarMenuMode === 'cards_grouped' ? '' : 'group-hover:translate-x-1.5 transition-transform duration-200'}`}>{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </nav>

      {/* Mobile Footer Actions */}
      {(isMobile || isDrawer) && (
        <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-white/10 bg-black/20 p-3">
          {hasPermission('appearance', 'view') && (
            <button 
              onClick={() => { navigate('/admin/apariencia'); if (isMobile) onClose(); }}
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
            >
              <Settings size={17} className="shrink-0 text-gold/80" />
              <span>Configuración</span>
            </button>
          )}
          {hasPermission('presentation_editor', 'view') && <button 
            onClick={() => { window.open('/presentacion', '_blank'); if (isMobile) onClose(); }}
            className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
          >
            <MonitorPlay size={17} className="shrink-0 text-blue-400" />
            <span>Ver Presentación</span>
          </button>}
          <button 
            onClick={() => { navigate('/'); if (isMobile) onClose(); }}
            className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
          >
            <Globe size={17} className="shrink-0 text-green-400" />
            <span>Ir a la web</span>
          </button>
          <button 
            onClick={handleLogout}
            className="col-span-2 flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-red-400 transition-all duration-200 hover:bg-red-500/10"
          >
            <LogOut size={17} className="shrink-0" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      )}
    </div>
  );

  if (isMobile || isDrawer) {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Navegación administrativa">
        <button
          type="button"
          className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity duration-300"
          onClick={onClose}
          aria-label="Cerrar navegación"
        />
        <div className="relative z-10 h-[100dvh] animate-[admin-drawer-in_240ms_cubic-bezier(0.22,1,0.36,1)]">
          {sidebarContent}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed top-0 bottom-0 left-0 z-20 ${isFloating ? 'w-auto' : sidebarWidthClass} hidden md:block ${isAutoHide ? 'transition-transform duration-300 ease-out motion-reduce:transition-none' : 'transition-all duration-500'} ${isAutoHide && !isPeeked ? '-translate-x-[calc(100%-1.25rem)]' : 'translate-x-0'}`}
      onMouseEnter={revealSidebar}
      onMouseLeave={scheduleSidebarHide}
      onPointerMove={(event) => { if (event.clientX <= 48) revealSidebar(); }}
      onFocusCapture={revealSidebar}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleSidebarHide();
      }}
    >
      {sidebarContent}
      {isAutoHide && !isPeeked && (
        <button
          type="button"
          onClick={revealSidebar}
          onMouseEnter={revealSidebar}
          onFocus={revealSidebar}
          className="absolute left-full top-1/2 flex h-16 w-8 -translate-y-1/2 items-center justify-center rounded-r-xl border border-l-0 border-white/15 bg-[#0b1938]/95 text-white/80 shadow-xl backdrop-blur-xl transition-[width,color] hover:w-10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold motion-reduce:transition-none"
          aria-label="Mostrar menú lateral"
          title="Mostrar menú lateral"
        >
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default React.memo(Sidebar);
