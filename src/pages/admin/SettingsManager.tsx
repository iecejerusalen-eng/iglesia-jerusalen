import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '../../config/supabase';
import { toast } from 'sonner';
import { useConfirmStore } from '../../store/useConfirmStore';
import { usePermissions } from '../../hooks/usePermissions';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import VisibilityTab from './Settings/tabs/VisibilityTab';

import { AdminErrorState } from '../../components/admin/AdminState';
import { AnimeFadeUp } from '../../components/animations/AnimeWrappers';
import AdminHeader from '../../components/admin/AdminHeader';
import SmartImageField from '../../components/common/SmartImageField';
import {
  Phone,
  Landmark,
  Share2,
  Save,
  Loader2,
  ExternalLink,
  Settings,
  Tags,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Eye,
  Mail,
  ShieldCheck,
  Clock3,
  Search,
  Palette,
} from 'lucide-react';
import type { CatalogRole } from '../../types';

const AdminSettings = lazy(() => import('./Settings/AdminSettings'));
type SettingsTabId = 'settings' | 'apariencia' | 'catalogs' | 'visibility';

const settingsSchema = z.object({
  phone: z.string().min(1, 'El teléfono es obligatorio'),
  email: z.string().email('Ingresa un correo electrónico válido'),
  address: z.string().min(1, 'La dirección es obligatoria'),
  google_maps_url: z.string().url('Ingresa una URL válida de Google Maps'),
  bank_name: z.string().min(1, 'El nombre del banco es obligatorio'),
  bank_account: z.string().min(1, 'El número de cuenta es obligatorio'),
  ruc: z.string().min(1, 'El RUC es obligatorio'),
  facebook_url: z.string().url('Ingresa una URL de Facebook válida').or(z.literal('')),
  instagram_url: z.string().url('Ingresa una URL de Instagram válida').or(z.literal('')),
  youtube_url: z.string().url('Ingresa una URL de YouTube válida').or(z.literal('')),
  logo_url: z.string().url('Ingresa una URL válida del logo o favicon').or(z.literal('')).optional(),
  chat_retention_days: z.number().min(1, 'La retención mínima es 1 día').max(365, 'La retención máxima es 365 días'),
  payphone_fee_percent: z.number().min(0, 'El porcentaje mínimo es 0').max(100, 'El porcentaje máximo es 100'),
  de_una_fee_percent: z.number().min(0, 'El porcentaje mínimo es 0').max(100, 'El porcentaje máximo es 100'),
  maintenance_mode: z.boolean().default(false),
  enable_email_notifications: z.boolean().default(true),
  global_announcement: z.string().nullable().optional(),
});

type SettingsForm = z.infer<typeof settingsSchema>;
type SettingsInput = z.input<typeof settingsSchema>;

const getErrorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const CATEGORIES = [
  { id: 'Roles', label: 'Roles de Liderazgo' },
  { id: 'Talentos', label: 'Habilidades y Talentos' },
  { id: 'Dones', label: 'Dones Espirituales' },
  { id: 'Área de Servicios', label: 'Áreas de Servicio' },
] as const;

type CatalogCategory = typeof CATEGORIES[number]['id'];

const glassPanelClass =
  'rounded-3xl border border-white/70 bg-white/70 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60';

const inputClass =
  'w-full rounded-xl border border-slate-200/80 bg-white/85 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-900/75 dark:text-white dark:placeholder:text-slate-500';

const labelClass =
  'mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400';

const SettingsManager = () => {
  const confirm = useConfirmStore((state) => state.confirm);
  const { hasPermission } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();

  const canSettings = hasPermission('settings', 'view');
  const canEdit = hasPermission('settings', 'edit');
  const canAppearance = hasPermission('appearance', 'view');

  const availableTabs = useMemo(() => {
    const list: Array<{ id: SettingsTabId; label: string; icon: typeof Settings }> = [];
    if (canSettings) list.push({ id: 'settings', label: 'Datos de la Iglesia', icon: Settings });
    if (canAppearance) list.push({ id: 'apariencia', label: 'Apariencia y Panel', icon: Palette });
    if (canSettings) {
      list.push({ id: 'catalogs', label: 'Catálogos CRM', icon: Tags });
      list.push({ id: 'visibility', label: 'Visibilidad', icon: Eye });
    }
    return list;
  }, [canAppearance, canSettings]);

  const requestedTab = searchParams.get('tab') as SettingsTabId | null;
  const activeTab: SettingsTabId | null = useMemo(() => {
    if (availableTabs.length === 0) return null;
    if (requestedTab && availableTabs.some((t) => t.id === requestedTab)) return requestedTab;
    return availableTabs[0].id;
  }, [availableTabs, requestedTab]);

  const setActiveTab = (tabId: SettingsTabId) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (availableTabs.length === 0) return;
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % availableTabs.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + availableTabs.length) % availableTabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = availableTabs.length - 1;
    if (nextIdx !== null) {
      event.preventDefault();
      const target = availableTabs[nextIdx];
      setActiveTab(target.id);
      document.getElementById(`settings-tab-${target.id}`)?.focus();
    }
  };

  const [loading, setLoading] = useState(canSettings);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Catalog States
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory>('Roles');
  const [catalogItems, setCatalogItems] = useState<CatalogRole[]>([]);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogSaving, setCatalogSaving] = useState(false);
  const [newCatalogName, setNewCatalogName] = useState('');
  const [editingCatalogItem, setEditingCatalogItem] = useState<CatalogRole | null>(null);
  const [editingCatalogName, setEditingCatalogName] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SettingsInput, unknown, SettingsForm>({
    resolver: zodResolver(settingsSchema),
  });

  const watchedMaintenance = useWatch({ control, name: 'maintenance_mode' });
  const watchedEmails = useWatch({ control, name: 'enable_email_notifications' });
  const watchedRetention = useWatch({ control, name: 'chat_retention_days' });
  const watchedLogoUrl = useWatch({ control, name: 'logo_url' });

  useUnsavedChanges(canSettings && canEdit && isDirty);

  const fetchSettings = useCallback(async () => {
    if (!canSettings) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const { data, error } = await supabase
        .from('church_settings')
        .select('*')
        .eq('id', 1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        reset({
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          google_maps_url: data.google_maps_url || '',
          bank_name: data.bank_name || '',
          bank_account: data.bank_account || '',
          ruc: data.ruc || '',
          facebook_url: data.facebook_url || '',
          instagram_url: data.instagram_url || '',
          youtube_url: data.youtube_url || '',
          logo_url: data.logo_url || '',
          chat_retention_days: data.chat_retention_days !== undefined ? data.chat_retention_days : 7,
          payphone_fee_percent: data.payphone_fee_percent !== undefined ? data.payphone_fee_percent : 6.0,
          de_una_fee_percent: data.de_una_fee_percent !== undefined ? data.de_una_fee_percent : 2.0,
          maintenance_mode: data.maintenance_mode || false,
          enable_email_notifications: data.enable_email_notifications !== false,
          global_announcement: data.global_announcement || '',
        });
      }
    } catch (err: unknown) {
      console.error('Error fetching settings:', err);
      const msg = getErrorMessage(err);
      setLoadError(msg);
      toast.error('Error al cargar la configuración: ' + msg);
    } finally {
      setLoading(false);
    }
  }, [canSettings, reset]);

  const onSubmit = async (data: SettingsForm) => {
    if (!canEdit) {
      toast.error('No tienes permiso para modificar la configuración.');
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase
        .from('church_settings')
        .upsert({
          id: 1,
          ...data,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      reset(data);
      toast.success('Configuración guardada correctamente.');
    } catch (err: unknown) {
      console.error('Error saving settings:', err);
      toast.error('No se pudo guardar la configuración: ' + getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const fetchCatalogItems = async (category: CatalogCategory) => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const { data, error } = await supabase
        .from('catalog_roles')
        .select('*')
        .eq('category', category)
        .order('name');

      if (error) throw error;
      setCatalogItems(data || []);
    } catch (err: unknown) {
      console.error('Error loading catalog:', err);
      const msg = getErrorMessage(err);
      setCatalogError(msg);
      toast.error('Error al cargar catálogo: ' + msg);
    } finally {
      setCatalogLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => { void fetchSettings(); }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchSettings]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (activeTab === 'catalogs') void fetchCatalogItems(selectedCategory);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeTab, selectedCategory]);

  const filteredCatalogItems = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return catalogItems;
    return catalogItems.filter((item) => item.name.toLowerCase().includes(q));
  }, [catalogItems, catalogSearch]);

  const handleAddCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) {
      toast.error('No tienes permiso para modificar catálogos.');
      return;
    }
    if (!newCatalogName.trim() || catalogSaving) return;

    setCatalogSaving(true);
    try {
      const { error } = await supabase
        .from('catalog_roles')
        .insert({
          name: newCatalogName.trim(),
          category: selectedCategory,
        });

      if (error) throw error;
      toast.success('Elemento agregado con éxito.');
      setNewCatalogName('');
      await fetchCatalogItems(selectedCategory);
    } catch (err: unknown) {
      console.error('Error adding catalog item:', err);
      toast.error('No se pudo agregar el elemento: ' + getErrorMessage(err));
    } finally {
      setCatalogSaving(false);
    }
  };

  const handleStartEdit = (item: CatalogRole) => {
    setEditingCatalogItem(item);
    setEditingCatalogName(item.name);
  };

  const handleUpdateCatalog = async (item: CatalogRole) => {
    if (!canEdit) {
      toast.error('No tienes permiso para modificar catálogos.');
      return;
    }
    if (!editingCatalogName.trim()) return;

    try {
      const { error } = await supabase
        .from('catalog_roles')
        .update({ name: editingCatalogName.trim() })
        .eq('id', item.id);

      if (error) throw error;
      toast.success('Elemento actualizado.');
      setEditingCatalogItem(null);
      await fetchCatalogItems(selectedCategory);
    } catch (err: unknown) {
      console.error('Error updating catalog item:', err);
      toast.error('No se pudo actualizar: ' + getErrorMessage(err));
    }
  };

  const handleDeleteCatalog = async (id: string) => {
    if (!canEdit) {
      toast.error('No tienes permiso para modificar catálogos.');
      return;
    }
    const confirmed = await confirm({
      title: 'Eliminar elemento de catálogo',
      message: '¿Estás seguro de eliminar este elemento?\n\nSi está siendo usado por algún miembro en el CRM, esto podría afectar su visualización.',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('catalog_roles')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Elemento eliminado.');
      await fetchCatalogItems(selectedCategory);
    } catch (err: unknown) {
      console.error('Error deleting catalog item:', err);
      toast.error('No se pudo eliminar: ' + getErrorMessage(err));
    }
  };

  if (!activeTab) {
    return (
      <div className="relative max-w-6xl space-y-6 font-sans">
        <div
          className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]"
          aria-hidden="true"
        />
        <AdminHeader
          eyebrow="Sistema"
          title="Configuración de la Iglesia"
          description="Gestiona la información global, cuentas bancarias, apariencia y listas dinámicas del CRM."
        />
        <AdminErrorState description="No tienes permisos para acceder a ninguna pestaña de configuración." />
      </div>
    );
  }

  if (canSettings && loading) {
    return (
      <div role="status" aria-busy="true" aria-live="polite" className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className={`${glassPanelClass} h-28 animate-pulse`} />
        ))}
        <div className={`${glassPanelClass} h-96 animate-pulse md:col-span-3`} />
      </div>
    );
  }

  if (canSettings && loadError && activeTab === 'settings') {
    return (
      <div className="relative max-w-6xl space-y-6 font-sans">
        <AdminHeader
          eyebrow="Sistema"
          title="Configuración de la Iglesia"
          description="Gestiona la información global, cuentas bancarias, apariencia y listas dinámicas del CRM."
        />
        <AdminErrorState
          description={`No se pudieron cargar los datos guardados: ${loadError}`}
          onAction={() => { void fetchSettings(); }}
        />
      </div>
    );
  }

  return (
    <AnimeFadeUp className="relative max-w-6xl space-y-6 font-sans">
      <div
        className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]"
        aria-hidden="true"
      />

      <AdminHeader
        eyebrow="Sistema"
        title="Configuración de la Iglesia"
        description="Gestiona la información global, cuentas bancarias, redes sociales, parámetros del sistema y listas dinámicas del CRM."
      />

      {/* Live Status Strip (only for users with settings permission) */}
      {canSettings && <section aria-label="Estado rápido del sistema" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className={`${glassPanelClass} flex items-center gap-3.5 p-4`}>
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl border ${
              watchedMaintenance
                ? 'border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <ShieldCheck size={20} />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Sitio público
            </p>
            <p className="text-sm font-black text-slate-950 dark:text-white">
              {watchedMaintenance ? 'En mantenimiento' : 'Activo y visible'}
            </p>
          </div>
        </div>

        <div className={`${glassPanelClass} flex items-center gap-3.5 p-4`}>
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl border ${
              watchedEmails !== false
                ? 'border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                : 'border-slate-500/20 bg-slate-500/10 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Mail size={20} />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Correos automáticos
            </p>
            <p className="text-sm font-black text-slate-950 dark:text-white">
              {watchedEmails !== false ? 'Activados' : 'Pausados'}
            </p>
          </div>
        </div>

        <div className={`${glassPanelClass} flex items-center gap-3.5 p-4`}>
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <Clock3 size={20} />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              Retención de chat
            </p>
            <p className="text-sm font-black text-slate-950 dark:text-white">
              {watchedRetention || 7} día{Number(watchedRetention || 7) === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </section>}

      {/* Glass Pill Tabs */}
      <div className={`${glassPanelClass} flex flex-wrap items-center justify-between gap-2 p-2`}>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Secciones de configuración">
          {availableTabs.map((item, idx) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`settings-tab-${item.id}`}
                type="button"
                role="tab"
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls={`settings-panel-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                onKeyDown={(event) => handleTabKeyDown(event, idx)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-950/20'
                    : 'text-slate-600 hover:bg-slate-500/10 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
        {canSettings && isDirty && (
          <span className="mr-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
            Datos de la Iglesia sin guardar
          </span>
        )}
      </div>

      <section
        id={`settings-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`settings-tab-${activeTab}`}
        className="relative"
      >
        {activeTab === 'settings' ? (
          <AnimeFadeUp key="settings-tab">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Card 1: Contact Information */}
                <section className={`${glassPanelClass} space-y-4 p-6`}>
                  <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
                    <span className="grid size-10 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Phone size={18} aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-black text-slate-950 dark:text-white">Información de Contacto</h2>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="phone" className={labelClass}>Teléfono Secretaría</label>
                      <input id="phone" type="tel" autoComplete="tel" {...register('phone')} className={inputClass} placeholder="+593 98 526 3122" />
                      {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="email" className={labelClass}>Correo Electrónico</label>
                      <input id="email" type="email" autoComplete="email" {...register('email')} className={inputClass} placeholder="iece_jerusalen@hotmail.com" />
                      {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="address" className={labelClass}>Dirección Física</label>
                      <input id="address" type="text" autoComplete="street-address" {...register('address')} className={inputClass} placeholder="Baquerizo Moreno entre Av. Colón y Tulcán" />
                      {errors.address && <p className="mt-1 text-xs text-rose-500">{errors.address.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="google_maps_url" className={labelClass}>URL Google Maps (Embed)</label>
                      <input id="google_maps_url" type="text" autoComplete="url" {...register('google_maps_url')} className={`${inputClass} font-mono text-xs`} placeholder="https://www.google.com/maps/embed?pb=..." />
                      {errors.google_maps_url && <p className="mt-1 text-xs text-rose-500">{errors.google_maps_url.message}</p>}
                    </div>
                    <div>
                      <SmartImageField
                        id="logo_url"
                        name="logo_url"
                        label="Favicon / Logo"
                        value={watchedLogoUrl || ''}
                        onChange={(url) => setValue('logo_url', url, { shouldDirty: true, shouldValidate: true })}
                        folder="branding"
                        compact
                      />
                      {errors.logo_url && <p className="mt-1 text-xs text-rose-500">{errors.logo_url.message}</p>}
                    </div>
                  </div>
                </section>

                {/* Card 2: Financial Details */}
                <section className={`${glassPanelClass} space-y-4 p-6`}>
                  <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
                    <span className="grid size-10 place-items-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      <Landmark size={18} aria-hidden="true" />
                    </span>
                    <h2 className="text-lg font-black text-slate-950 dark:text-white">Cuentas y Finanzas</h2>
                  </div>

                  <div className="flex items-start justify-between gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3.5 text-xs">
                    <p className="leading-5 text-blue-900 dark:text-blue-200">
                      Las cuentas, destinos y verificaciones de donaciones también se administran en el módulo especializado.
                    </p>
                    <Link
                      to="/admin/finanzas"
                      className="inline-flex shrink-0 items-center gap-1 font-black text-blue-700 hover:underline dark:text-blue-300"
                    >
                      Abrir <ExternalLink size={12} aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="bank_name" className={labelClass}>Nombre del Banco</label>
                      <input id="bank_name" type="text" autoComplete="off" {...register('bank_name')} className={inputClass} placeholder="Banco Guayaquil" />
                      {errors.bank_name && <p className="mt-1 text-xs text-rose-500">{errors.bank_name.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="bank_account" className={labelClass}>Número de Cuenta</label>
                      <input id="bank_account" type="text" autoComplete="off" {...register('bank_account')} className={inputClass} placeholder="15830697" />
                      {errors.bank_account && <p className="mt-1 text-xs text-rose-500">{errors.bank_account.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="ruc" className={labelClass}>RUC de la Iglesia</label>
                      <input id="ruc" type="text" autoComplete="off" {...register('ruc')} className={inputClass} placeholder="0991437045001" />
                      {errors.ruc && <p className="mt-1 text-xs text-rose-500">{errors.ruc.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="chat_retention_days" className={labelClass}>Días de Retención del Chat (pg_cron)</label>
                      <input
                        id="chat_retention_days"
                        type="number"
                        autoComplete="off"
                        {...register('chat_retention_days', { valueAsNumber: true })}
                        className={`${inputClass} font-bold`}
                        placeholder="7"
                        min="1"
                        max="365"
                      />
                      {errors.chat_retention_days && <p className="mt-1 text-xs text-rose-500">{errors.chat_retention_days.message}</p>}
                    </div>
                  </div>
                </section>
              </div>

              {/* Card 3: Social Media */}
              <section className={`${glassPanelClass} space-y-4 p-6`}>
                <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
                  <span className="grid size-10 place-items-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                    <Share2 size={18} />
                  </span>
                  <h2 className="text-lg font-black text-slate-950 dark:text-white">Redes Sociales</h2>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="facebook_url" className={labelClass}>Facebook URL</label>
                    <input id="facebook_url" type="url" autoComplete="url" {...register('facebook_url')} className={inputClass} placeholder="https://facebook.com/..." />
                    {errors.facebook_url && <p className="mt-1 text-xs text-rose-500">{errors.facebook_url.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="instagram_url" className={labelClass}>Instagram URL</label>
                    <input id="instagram_url" type="url" autoComplete="url" {...register('instagram_url')} className={inputClass} placeholder="https://instagram.com/..." />
                    {errors.instagram_url && <p className="mt-1 text-xs text-rose-500">{errors.instagram_url.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="youtube_url" className={labelClass}>YouTube URL</label>
                    <input id="youtube_url" type="url" autoComplete="url" {...register('youtube_url')} className={inputClass} placeholder="https://youtube.com/..." />
                    {errors.youtube_url && <p className="mt-1 text-xs text-rose-500">{errors.youtube_url.message}</p>}
                  </div>
                </div>
              </section>

              {/* Card 4: Payment Gateways */}
              <section className={`${glassPanelClass} space-y-4 p-6`}>
                <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
                  <span className="grid size-10 place-items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Landmark size={18} />
                  </span>
                  <h2 className="text-lg font-black text-slate-950 dark:text-white">Pasarelas de Pago e Impuestos</h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configura los recargos adicionales de cada pasarela. El cálculo se aplica automáticamente solo sobre el costo de los productos.
                </p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="payphone_fee_percent" className={labelClass}>Comisión PayPhone (%)</label>
                    <input
                      id="payphone_fee_percent"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      autoComplete="off"
                      {...register('payphone_fee_percent', { valueAsNumber: true })}
                      className={`${inputClass} font-bold`}
                      placeholder="6.00"
                    />
                    {errors.payphone_fee_percent && <p className="mt-1 text-xs text-rose-500">{errors.payphone_fee_percent.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="de_una_fee_percent" className={labelClass}>Comisión De Una (%)</label>
                    <input
                      id="de_una_fee_percent"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      autoComplete="off"
                      {...register('de_una_fee_percent', { valueAsNumber: true })}
                      className={`${inputClass} font-bold`}
                      placeholder="2.00"
                    />
                    {errors.de_una_fee_percent && <p className="mt-1 text-xs text-rose-500">{errors.de_una_fee_percent.message}</p>}
                  </div>
                </div>
              </section>

              {/* Card 5: System Preferences */}
              <section className={`${glassPanelClass} space-y-4 p-6`}>
                <div className="flex items-center gap-3 border-b border-slate-200/70 pb-3 dark:border-white/10">
                  <span className="grid size-10 place-items-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Settings size={18} />
                  </span>
                  <h2 className="text-lg font-black text-slate-950 dark:text-white">Preferencias del Sistema</h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                      <div>
                        <span id="maintenance_mode_label" className="block text-sm font-bold text-slate-900 dark:text-white">
                          Modo de Mantenimiento
                        </span>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Deshabilita temporalmente el sitio público.
                        </p>
                      </div>
                      <label htmlFor="maintenance_mode" className="relative inline-flex shrink-0 cursor-pointer items-center">
                        <input type="checkbox" id="maintenance_mode" aria-labelledby="maintenance_mode_label" className="peer sr-only" {...register('maintenance_mode')} />
                        <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-amber-500 peer-focus-visible:ring-2 peer-focus-visible:ring-amber-400/60 peer-focus-visible:ring-offset-2 dark:bg-slate-700 after:absolute after:left-[2px] after:top-[2px] after:size-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full" />
                      </label>
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                      <div>
                        <span id="enable_email_notifications_label" className="block text-sm font-bold text-slate-900 dark:text-white">
                          Notificaciones por Correo
                        </span>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Envío automático de correos del sistema.
                        </p>
                      </div>
                      <label htmlFor="enable_email_notifications" className="relative inline-flex shrink-0 cursor-pointer items-center">
                        <input type="checkbox" id="enable_email_notifications" aria-labelledby="enable_email_notifications_label" className="peer sr-only" {...register('enable_email_notifications')} />
                        <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400/60 peer-focus-visible:ring-offset-2 dark:bg-slate-700 after:absolute after:left-[2px] after:top-[2px] after:size-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full" />
                      </label>
                    </div>
                </div>

                <div>
                  <label htmlFor="global_announcement" className={labelClass}>Anuncio Global del Dashboard</label>
                  <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
                    Este mensaje se mostrará a todos los administradores en el inicio del panel.
                  </p>
                  <textarea
                    id="global_announcement"
                    rows={3}
                    {...register('global_announcement')}
                    className={`${inputClass} resize-y`}
                    placeholder="Ej. El domingo tendremos mantenimiento programado…"
                  />
                  {errors.global_announcement && <p className="mt-1 text-xs text-rose-500">{errors.global_announcement.message}</p>}
                </div>
              </section>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                  {saving ? 'Guardando…' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </AnimeFadeUp>
        ) : activeTab === 'catalogs' ? (
          <AnimeFadeUp key="catalogs-tab">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
              <aside className={`${glassPanelClass} h-fit space-y-1.5 p-4 md:col-span-1`}>
                <span className="mb-2 block px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                  Categorías
                </span>
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setEditingCatalogItem(null);
                        setCatalogSearch('');
                      }}
                      className={`w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-950/20'
                          : 'text-slate-600 hover:bg-slate-500/10 dark:text-slate-300 dark:hover:bg-white/10'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </aside>

              <section className={`${glassPanelClass} space-y-5 p-6 md:col-span-3`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-950 dark:text-white">
                      {CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Agrega, busca y edita los valores predeterminados para la ficha de miembros en el CRM.
                    </p>
                  </div>
                  <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                    {catalogItems.length} elemento{catalogItems.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
                  <form onSubmit={handleAddCatalog} className="flex gap-2">
                    <label htmlFor="new_catalog_name" className="sr-only">Nombre del catálogo</label>
                    <input
                      id="new_catalog_name"
                      name="new_catalog_name"
                      type="text"
                      autoComplete="off"
                      value={newCatalogName}
                      onChange={(e) => setNewCatalogName(e.target.value)}
                      className={inputClass}
                      placeholder={`Agregar nuevo a ${CATEGORIES.find((c) => c.id === selectedCategory)?.label.toLowerCase()}…`}
                    />
                    <button
                      type="submit"
                      disabled={!newCatalogName.trim() || catalogSaving}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {catalogSaving ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
                      Agregar
                    </button>
                  </form>

                  <div className="relative">
                    <label htmlFor="catalog_search" className="sr-only">Buscar en catálogo</label>
                    <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="catalog_search"
                      name="catalog_search"
                      type="search"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Filtrar lista…"
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/50 dark:border-white/10 dark:bg-white/[0.02]">
                  {catalogLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="animate-spin text-blue-600" size={24} />
                    </div>
                  ) : filteredCatalogItems.length > 0 ? (
                    <div className="max-h-[420px] divide-y divide-slate-200/60 overflow-y-auto dark:divide-white/10">
                      {filteredCatalogItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between gap-2 p-3.5 transition hover:bg-slate-500/5">
                          {editingCatalogItem?.id === item.id ? (
                            <div className="flex w-full items-center gap-2">
                              <label htmlFor={`edit_catalog_${item.id}`} className="sr-only">Editar catálogo</label>
                              <input
                                id={`edit_catalog_${item.id}`}
                                name={`edit_catalog_${item.id}`}
                                type="text"
                                autoComplete="off"
                                value={editingCatalogName}
                                onChange={(e) => setEditingCatalogName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    void handleUpdateCatalog(item);
                                  } else if (e.key === 'Escape') {
                                    setEditingCatalogItem(null);
                                  }
                                }}
                                className={`${inputClass} py-1.5 text-xs font-semibold`}
                              />
                              <button
                                type="button"
                                onClick={() => { void handleUpdateCatalog(item); }}
                                className="cursor-pointer rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-500/10"
                                title="Guardar"
                                aria-label="Guardar"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCatalogItem(null)}
                                className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-500/10"
                                title="Cancelar"
                                aria-label="Cancelar"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.name}</span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={!canEdit}
                                  onClick={() => handleStartEdit(item)}
                                  className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-blue-500/10 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                                  title="Editar"
                                  aria-label={`Editar ${item.name}`}
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  type="button"
                                  disabled={!canEdit}
                                  onClick={() => { void handleDeleteCatalog(item.id); }}
                                  className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                                  title="Eliminar"
                                  aria-label={`Eliminar ${item.name}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : catalogError ? (
                    <div role="alert" className="py-10 text-center">
                      <p className="text-xs font-bold text-rose-600 dark:text-rose-300">
                        No se pudo cargar el catálogo: {catalogError}
                      </p>
                      <button
                        type="button"
                        onClick={() => { void fetchCatalogItems(selectedCategory); }}
                        className="mt-3 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
                      >
                        Reintentar
                      </button>
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {catalogSearch ? 'No hay coincidencias con ese filtro.' : 'No hay elementos en esta categoría.'}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </AnimeFadeUp>
        ) : activeTab === 'apariencia' ? (
          <AnimeFadeUp key="apariencia-tab">
            <Suspense
              fallback={
                <div className={`${glassPanelClass} flex min-h-[280px] items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300`}>
                  <Loader2 className="animate-spin text-blue-600" size={20} aria-hidden="true" />
                  Cargando Apariencia…
                </div>
              }
            >
              <AdminSettings embedded />
            </Suspense>
          </AnimeFadeUp>
        ) : (
          <AnimeFadeUp key="visibility-tab">
            <VisibilityTab />
          </AnimeFadeUp>
        )}
      </section>
    </AnimeFadeUp>
  );
};

export default SettingsManager;
