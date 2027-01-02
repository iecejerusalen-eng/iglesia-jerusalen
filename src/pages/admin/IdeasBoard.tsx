import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Highlight from '@tiptap/extension-highlight';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { useDropzone } from 'react-dropzone';
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  ImagePlus,
  LayoutGrid,
  Lightbulb,
  List,
  MessageCircle,
  Paperclip,
  Pin,
  Plus,
  Send,
  ThumbsUp,
  Trash2,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import AdminHeader from '../../components/admin/AdminHeader';
import { AdminErrorState } from '../../components/admin/AdminState';
import { useAuthStore } from '../../store/useAuthStore';
import { useConfirmStore } from '../../store/useConfirmStore';
import { usePermissions } from '../../hooks/usePermissions';
import { supabase } from '../../config/supabase';
import {
  addIdeaComment,
  createIdea,
  deleteIdea,
  fetchIdeaDetails,
  fetchNotifications,
  fetchUserVotes,
  markNotificationsRead,
  setIdeaStatus,
  toggleCommentResolution,
  toggleIdeaPin,
  toggleIdeaVote,
  uploadIdeaFile,
} from '../../features/ideas/service';
import {
  IDEA_CATEGORY_LABELS,
  IDEA_DEPARTMENTS,
  IDEA_PRIORITY_LABELS,
  IDEA_STATUS_LABELS,
  type Idea,
  type IdeaCategory,
  type IdeaComment,
  type IdeaHistory,
  type IdeaNotification,
  type IdeaPriority,
  type IdeaStatus,
} from '../../features/ideas/types';
import { useIdeas } from '../../features/ideas/hooks/useIdeas';
import { IdeasKpiStrip } from '../../features/ideas/components/IdeasKpiStrip';
import { IdeasFilterPanel, type IdeaSortKey } from '../../features/ideas/components/IdeasFilterPanel';
import { IdeaCard } from '../../features/ideas/components/IdeaCard';
import { priorityBadge, statusBadge } from '../../features/ideas/styles';
import { IdeasKanban } from '../../features/ideas/components/IdeasKanban';
import { RichTextRenderer } from '../../features/ideas/components/RichTextRenderer';

const inputClass =
  'mt-1.5 h-11 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-white';

const glassPanelClass =
  'rounded-3xl border border-white/70 bg-white/70 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60';

const PRIORITY_WEIGHT: Record<IdeaPriority, number> = {
  urgente: 4,
  alta: 3,
  normal: 2,
  baja: 1,
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

function initials(value: string) {
  return value.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'IJ';
}

function RadialBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]"
      aria-hidden="true"
    />
  );
}

function ColumnsIcon() {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      <span className="h-4 w-1 rounded-sm bg-current" />
      <span className="h-4 w-1 rounded-sm bg-current" />
      <span className="h-4 w-1 rounded-sm bg-current" />
    </span>
  );
}

function RichEditor({ onChange }: { onChange: (value: { json: Record<string, unknown>; text: string }) => void }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' } }),
      Placeholder.configure({ placeholder: 'Describe tu idea en detalle…' }),
      CharacterCount.configure({ limit: 5000 }),
      Highlight,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: '',
    editorProps: { attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Descripción ampliada de la idea' } },
    onUpdate: ({ editor: current }) =>
      onChange({ json: current.getJSON() as unknown as Record<string, unknown>, text: current.getText() }),
  });

  if (!editor) return <div className="h-40 animate-pulse rounded-xl bg-slate-200/70 dark:bg-white/5" />;

  const toolbar: Array<[string, () => boolean, boolean]> = [
    ['B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold')],
    ['I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic')],
    ['U', () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline')],
    ['H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 })],
    ['H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 })],
    ['•', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList')],
    ['1.', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList')],
    ['“', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote')],
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-slate-950/60">
      <div className="flex flex-wrap gap-1 border-b border-slate-200/70 bg-slate-50/80 p-2 dark:border-white/10 dark:bg-white/[0.03]">
        {toolbar.map(([label, action, active]) => (
          <button
            key={label}
            type="button"
            onClick={() => { action(); }}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-black transition ${
              active
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} className="prose prose-sm min-h-40 max-w-none p-4 dark:prose-invert" />
      <p className="border-t border-slate-200/70 px-3 py-1.5 text-right text-[10px] text-slate-400 dark:border-white/10">
        {editor.storage.characterCount.characters()}/5000
      </p>
    </div>
  );
}

function NotificationsButton({ userId }: { userId: string | null }) {
  const [items, setItems] = useState<IdeaNotification[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      setItems(await fetchNotifications(userId));
    } catch (error) {
      console.error('No se pudieron cargar las notificaciones de ideas:', error);
    }
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const unread = items.filter((item) => !item.leida).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && userId && unread > 0) {
            void markNotificationsRead(userId).then(() => {
              setItems((current) => current.map((n) => ({ ...n, leida: true })));
            });
          }
        }}
        className="relative inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/70 bg-white/70 px-3 text-xs font-black text-slate-700 shadow-sm backdrop-blur-xl transition hover:bg-white dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200"
        aria-label="Notificaciones"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-rose-500 text-[9px] text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95">
          <p className="px-2 pb-2 text-xs font-black text-slate-900 dark:text-white">
            Notificaciones ({items.length})
          </p>
          {items.length ? (
            items.slice(0, 6).map((item) => (
              <div key={item.id} className="border-t border-slate-100 px-2 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
                <p>{item.mensaje}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">{formatDate(item.created_at)}</p>
              </div>
            ))
          ) : (
            <p className="border-t border-slate-100 px-2 py-4 text-xs text-slate-500 dark:border-white/10">
              No hay notificaciones todavía.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

const STATUS_TABS: Array<{ value: string; label: string }> = [
  { value: '', label: 'Todas' },
  { value: 'nueva', label: 'Nuevas' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'aprobada', label: 'Aprobadas' },
  { value: 'implementada', label: 'Implementadas' },
];

export function IdeasBoard() {
  const { ideas, votedIds, loading, error, reload, toggleVote, pinIdea, changeStatus } = useIdeas();
  const { user, role } = useAuthStore();
  const { isAdmin } = usePermissions();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<'grid' | 'list' | 'kanban'>('grid');

  const search = searchParams.get('q') ?? '';
  const status = searchParams.get('estado') ?? '';
  const priority = searchParams.get('prioridad') ?? '';
  const department = searchParams.get('dept') ?? '';
  const category = searchParams.get('cat') ?? '';
  const selectedTag = searchParams.get('tag') ?? '';
  const sort = (searchParams.get('orden') as IdeaSortKey | null) ?? 'recientes';

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const popularTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const idea of ideas) {
      for (const tag of idea.etiquetas) {
        const clean = tag.etiqueta.trim().toLowerCase();
        if (clean) counts.set(clean, (counts.get(clean) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [ideas]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = ideas.filter((idea) => {
      if (q) {
        const tagsText = idea.etiquetas.map((t) => t.etiqueta).join(' ').toLowerCase();
        const hay = `${idea.titulo} ${idea.descripcion ?? ''} ${tagsText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (status && idea.estado !== status) return false;
      if (priority && idea.prioridad !== priority) return false;
      if (department && idea.departamento !== department) return false;
      if (category && idea.categoria !== category) return false;
      if (selectedTag && !idea.etiquetas.some((t) => t.etiqueta.toLowerCase() === selectedTag)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (a.es_fijada !== b.es_fijada) return Number(b.es_fijada) - Number(a.es_fijada);
      switch (sort) {
        case 'votos':
          return b.votos_count - a.votos_count;
        case 'comentarios':
          return b.comentarios_count - a.comentarios_count;
        case 'urgencia':
          return PRIORITY_WEIGHT[b.prioridad] - PRIORITY_WEIGHT[a.prioridad];
        case 'presupuesto':
          return (b.monto_estimado ?? 0) - (a.monto_estimado ?? 0);
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });
  }, [category, department, ideas, priority, search, selectedTag, sort, status]);

  const canManage = isAdmin || role === 'pastor' || role === 'admin';
  const hasFilters = Boolean(search || status || priority || department || category || selectedTag);

  return (
    <div className="relative space-y-6">
      <RadialBackdrop />

      <AdminHeader
        eyebrow="Colaboración interna"
        title="Muro de ideas"
        description="Convierte necesidades, propuestas y recursos en decisiones visibles para toda la iglesia."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <RouterLink
              to="/admin/ideas/nueva"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-black text-white shadow-lg shadow-blue-950/25 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              <Plus size={16} /> Nueva idea
            </RouterLink>
            <NotificationsButton userId={user?.id ?? null} />
          </div>
        }
      />

      {error && <AdminErrorState description={error} onAction={() => { void reload(); }} />}

      <IdeasKpiStrip ideas={ideas} />

      <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
        <IdeasFilterPanel
          search={search}
          setSearch={(value) => setParam('q', value)}
          sort={sort}
          setSort={(value) => setParam('orden', value === 'recientes' ? '' : value)}
          department={department}
          setDepartment={(value) => setParam('dept', value)}
          category={category}
          setCategory={(value) => setParam('cat', value)}
          status={status}
          setStatus={(value) => setParam('estado', value)}
          priority={priority}
          setPriority={(value) => setParam('prioridad', value)}
          selectedTag={selectedTag}
          setSelectedTag={(value) => setParam('tag', value)}
          popularTags={popularTags}
          onClear={clearFilters}
        />

        <main className="min-w-0 space-y-4">
          <div className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${glassPanelClass}`}>
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filtrar por estado">
              {STATUS_TABS.map((tab) => {
                const active = status === tab.value;
                const count = tab.value
                  ? ideas.filter((idea) => idea.estado === tab.value).length
                  : ideas.length;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setParam('estado', tab.value)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-500/10 dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-slate-500/10 text-slate-500 dark:text-slate-400'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
              </span>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/70 p-1 dark:border-white/10 dark:bg-slate-900/70">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  className={`rounded-lg p-2 transition ${view === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                  aria-label="Vista de tarjetas"
                  aria-pressed={view === 'grid'}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className={`rounded-lg p-2 transition ${view === 'list' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                  aria-label="Vista de lista"
                  aria-pressed={view === 'list'}
                >
                  <List size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setView('kanban')}
                  className={`rounded-lg p-2 transition ${view === 'kanban' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                  aria-label="Vista kanban"
                  aria-pressed={view === 'kanban'}
                >
                  <ColumnsIcon />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className={`h-64 animate-pulse ${glassPanelClass}`} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <section className={`flex flex-col items-center justify-center px-6 py-16 text-center ${glassPanelClass}`}>
              <div className="grid size-14 place-items-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Lightbulb size={26} />
              </div>
              <h2 className="mt-4 text-lg font-black text-slate-950 dark:text-white">
                {hasFilters ? 'No hay ideas con esos filtros' : 'Aún no hay ideas en el muro'}
              </h2>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {hasFilters
                  ? 'Prueba limpiando los filtros o cambiando el texto de búsqueda.'
                  : 'Comparte la primera necesidad, propuesta o proyecto para el equipo.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                  >
                    Limpiar filtros
                  </button>
                )}
                <RouterLink
                  to="/admin/ideas/nueva"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-blue-700"
                >
                  <Plus size={15} /> Nueva idea
                </RouterLink>
              </div>
            </section>
          ) : view === 'kanban' ? (
            <IdeasKanban
              ideas={filtered}
              votedIds={votedIds}
              canManage={canManage}
              onOpen={(id) => navigate(`/admin/ideas/${id}`)}
              onVote={(id) => { void toggleVote(id); }}
              onPin={(idea) => { void pinIdea(idea); }}
              onMoveStatus={(ideaId, nextStatus) => { void changeStatus(ideaId, nextStatus); }}
            />
          ) : (
            <div className={view === 'grid' ? 'grid gap-4 md:grid-cols-2 2xl:grid-cols-3' : 'space-y-3'}>
              {filtered.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  layout={view}
                  isVoted={votedIds.has(idea.id)}
                  canManage={canManage}
                  onOpen={() => navigate(`/admin/ideas/${idea.id}`)}
                  onVote={() => { void toggleVote(idea.id); }}
                  onPin={() => { void pinIdea(idea); }}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export function NewIdeaPage() {
  const { user, firstName, lastName, photoUrl } = useAuthStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({
    titulo: '',
    departamento: 'general',
    categoria: 'propuesta' as IdeaCategory,
    prioridad: 'normal' as IdeaPriority,
    monto: '',
    moneda: 'USD',
    fecha: '',
    anonima: false,
    color: '#ffffff',
    descripcion: '',
    contenido: null as Record<string, unknown> | null,
    tags: '',
    link: '',
  });
  const [files, setFiles] = useState<File[]>([]);

  const drop = useDropzone({
    onDrop: (accepted) => setFiles((current) => [...current, ...accepted].slice(0, 10)),
    maxSize: 20 * 1024 * 1024,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !draft.titulo.trim() || !draft.descripcion.trim()) {
      toast.error('Completa el título y la descripción.');
      return;
    }
    setSaving(true);
    try {
      const id = await createIdea(
        {
          titulo: draft.titulo.trim(),
          descripcion: draft.descripcion.trim(),
          contenido_rico: draft.contenido,
          autor_id: user.id,
          autor_nombre: `${firstName ?? ''} ${lastName ?? ''}`.trim() || user.email || 'Usuario',
          autor_avatar: photoUrl,
          departamento: draft.departamento,
          categoria: draft.categoria,
          prioridad: draft.prioridad,
          monto_estimado: draft.monto ? Number(draft.monto) : null,
          moneda: draft.moneda,
          fecha_limite: draft.fecha || null,
          es_anonima: draft.anonima,
          color_card: draft.color,
        },
        draft.tags.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean).slice(0, 8),
        [],
      );
      if (draft.link.trim()) {
        const url = new URL(draft.link.trim());
        await supabase.from('idea_adjuntos').insert({
          idea_id: id,
          tipo: url.hostname.includes('youtube') || url.hostname.includes('vimeo') ? 'video_url' : 'link',
          url: url.toString(),
          link_dominio: url.hostname,
          link_titulo: url.hostname,
        });
      }
      for (const file of files) {
        const uploaded = await uploadIdeaFile(file, user.id);
        const { error } = await supabase.from('idea_adjuntos').insert({
          idea_id: id,
          tipo: file.type.startsWith('image/') ? 'imagen' : 'archivo',
          url: uploaded.url,
          nombre_archivo: file.name,
          tamano_bytes: file.size,
          mime_type: file.type,
        });
        if (error) throw error;
      }
      toast.success('Idea publicada en el muro.');
      navigate(`/admin/ideas/${id}`);
    } catch (saveError) {
      console.error('No se pudo crear la idea:', saveError);
      toast.error(saveError instanceof Error ? saveError.message : 'No se pudo publicar la idea.');
    } finally {
      setSaving(false);
    }
  };

  const previewTags = draft.tags
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div className="relative space-y-6">
      <RadialBackdrop />
      <AdminHeader
        eyebrow="Muro de ideas"
        title="Nueva idea"
        description="Comparte una necesidad o propuesta con la información necesaria para tomar una decisión."
        action={
          <RouterLink
            to="/admin/ideas"
            className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/70 px-4 py-2 text-xs font-black backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
          >
            <ArrowLeft size={16} /> Volver al muro
          </RouterLink>
        }
      />

      <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className={`space-y-5 p-5 sm:p-7 ${glassPanelClass}`}>
          <div>
            <label htmlFor="idea-title" className="block text-xs font-black text-slate-700 dark:text-slate-200">
              Título *
            </label>
            <input
              id="idea-title"
              name="titulo"
              required
              maxLength={120}
              value={draft.titulo}
              onChange={(event) => setDraft({ ...draft, titulo: event.target.value })}
              className={inputClass}
              placeholder="Ej. Necesitamos un micrófono inalámbrico"
            />
            <span className="mt-1 block text-right text-[10px] text-slate-400">{draft.titulo.length}/120</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="idea-category" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Categoría
              </label>
              <select
                id="idea-category"
                name="categoria"
                value={draft.categoria}
                onChange={(event) => setDraft({ ...draft, categoria: event.target.value as IdeaCategory })}
                className={inputClass}
              >
                {Object.entries(IDEA_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="idea-priority" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Prioridad
              </label>
              <select
                id="idea-priority"
                name="prioridad"
                value={draft.prioridad}
                onChange={(event) => setDraft({ ...draft, prioridad: event.target.value as IdeaPriority })}
                className={inputClass}
              >
                {Object.entries(IDEA_PRIORITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="idea-description" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              Resumen breve *
            </label>
            <textarea
              id="idea-description"
              name="descripcion"
              required
              rows={4}
              maxLength={3000}
              value={draft.descripcion}
              onChange={(event) => setDraft({ ...draft, descripcion: event.target.value })}
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-200/80 bg-white/80 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-white"
              placeholder="Resume el problema, la oportunidad o la propuesta…"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">Contenido ampliado (opcional)</p>
            <RichEditor
              onChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  contenido: value.json,
                  descripcion: current.descripcion || value.text.slice(0, 3000),
                }))
              }
            />
          </div>

          <div>
            <label htmlFor="idea-link" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              Link de referencia (opcional)
            </label>
            <span className="mt-1.5 flex items-center gap-2">
              <Paperclip size={15} className="text-slate-400" />
              <input
                id="idea-link"
                name="link"
                type="url"
                value={draft.link}
                onChange={(event) => setDraft({ ...draft, link: event.target.value })}
                className={`mt-0 ${inputClass}`}
                placeholder="https://youtube.com/... o https://..."
              />
            </span>
          </div>

          <div
            {...drop.getRootProps()}
            className="cursor-pointer rounded-2xl border border-dashed border-slate-300/90 bg-slate-50/70 p-6 text-center transition hover:border-blue-500 hover:bg-blue-500/5 dark:border-white/15 dark:bg-white/[0.03]"
          >
            <input {...drop.getInputProps({ id: 'idea-attachments', name: 'attachments', 'aria-label': 'Adjuntar archivos a la idea' })} />
            <ImagePlus className="mx-auto text-blue-500" size={26} />
            <p className="mt-2 text-xs font-black text-slate-800 dark:text-slate-200">Arrastra archivos o haz clic para adjuntar</p>
            <p className="mt-1 text-[10px] text-slate-500">Imágenes y documentos hasta 20 MB · máximo 10 archivos</p>
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {files.map((file) => (
                  <span
                    key={`${file.name}-${file.size}`}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 shadow-xs dark:border-white/10 dark:bg-white/10 dark:text-slate-300"
                  >
                    {file.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className={`space-y-4 p-5 ${glassPanelClass}`}>
            <div>
              <label htmlFor="idea-department" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Departamento
              </label>
              <select
                id="idea-department"
                name="departamento"
                value={draft.departamento}
                onChange={(event) => setDraft({ ...draft, departamento: event.target.value })}
                className={inputClass}
              >
                {IDEA_DEPARTMENTS.map((item) => (
                  <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="idea-amount" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Monto
                </label>
                <input
                  id="idea-amount"
                  name="monto"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.monto}
                  onChange={(event) => setDraft({ ...draft, monto: event.target.value })}
                  className={inputClass}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label htmlFor="idea-currency" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                  Moneda
                </label>
                <select
                  id="idea-currency"
                  name="moneda"
                  value={draft.moneda}
                  onChange={(event) => setDraft({ ...draft, moneda: event.target.value })}
                  className={inputClass}
                >
                  <option>USD</option>
                  <option>EUR</option>
                  <option>MXN</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="idea-deadline" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Fecha límite
              </label>
              <input
                id="idea-deadline"
                name="fecha"
                type="date"
                value={draft.fecha}
                onChange={(event) => setDraft({ ...draft, fecha: event.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="idea-tags" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Etiquetas
              </label>
              <input
                id="idea-tags"
                name="tags"
                value={draft.tags}
                onChange={(event) => setDraft({ ...draft, tags: event.target.value })}
                className={inputClass}
                placeholder="audio, equipos, culto"
              />
              <span className="mt-1 block text-[10px] text-slate-500">Separa hasta 8 etiquetas con comas.</span>
            </div>

            <label htmlFor="idea-anonymous" className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/60 p-3 text-xs font-bold dark:border-white/10 dark:bg-white/5">
              <input
                id="idea-anonymous"
                name="anonima"
                type="checkbox"
                checked={draft.anonima}
                onChange={(event) => setDraft({ ...draft, anonima: event.target.checked })}
                className="size-4 accent-blue-600"
              />
              Publicar como anónimo
            </label>

            <div>
              <label htmlFor="idea-color" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                Color de acento
              </label>
              <input
                id="idea-color"
                name="color"
                type="color"
                value={draft.color}
                onChange={(event) => setDraft({ ...draft, color: event.target.value })}
                className="mt-1.5 h-11 w-full cursor-pointer rounded-xl border border-slate-200/80 bg-white p-1 dark:border-white/10 dark:bg-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-black text-white shadow-lg shadow-blue-950/20 transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? <Clock3 className="animate-spin" size={17} /> : <Send size={17} />}
              {saving ? 'Publicando…' : 'Publicar idea'}
            </button>
          </div>

          <div className={`p-5 ${glassPanelClass}`}>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Vista previa
            </p>
            <div
              className="mt-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-900/60"
              style={draft.color !== '#ffffff' ? { backgroundImage: `linear-gradient(135deg, ${draft.color}22, transparent 60%)` } : undefined}
            >
              <div className="flex flex-wrap gap-1.5">
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${priorityBadge[draft.prioridad]}`}>
                  {IDEA_PRIORITY_LABELS[draft.prioridad]}
                </span>
                <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                  {draft.departamento.replaceAll('_', ' ')}
                </span>
              </div>
              <p className="mt-2.5 line-clamp-2 text-sm font-black text-slate-950 dark:text-white">
                {draft.titulo || 'Título de tu idea'}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                {draft.descripcion || 'Aquí aparecerá el resumen en el muro.'}
              </p>
              {previewTags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {previewTags.map((tag) => (
                    <span key={tag} className="rounded bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              {draft.monto && (
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                  <Wallet size={12} /> {draft.moneda} {Number(draft.monto).toFixed(2)}
                </p>
              )}
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

function CommentThread({
  comments,
  ideaId,
  canManage,
  onAdded,
}: {
  comments: IdeaComment[];
  ideaId: string;
  canManage: boolean;
  onAdded: () => void;
}) {
  const { user, firstName, lastName, photoUrl } = useAuthStore();
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const submit = async () => {
    if (!user || !text.trim()) return;
    try {
      await addIdeaComment({
        idea_id: ideaId,
        padre_id: replyTo,
        autor_id: user.id,
        autor_nombre: `${firstName ?? ''} ${lastName ?? ''}`.trim() || user.email || 'Usuario',
        autor_avatar: photoUrl,
        contenido: text.trim(),
      });
      setText('');
      setReplyTo(null);
      onAdded();
    } catch (error) {
      console.error('No se pudo agregar el comentario:', error);
      toast.error('No se pudo agregar el comentario.');
    }
  };

  const handleToggleResolution = async (comment: IdeaComment) => {
    try {
      await toggleCommentResolution(comment.id, !comment.es_resolucion);
      toast.success(!comment.es_resolucion ? 'Marcado como resolución.' : 'Resolución removida.');
      onAdded();
    } catch (error) {
      console.error('No se pudo actualizar la resolución:', error);
      toast.error('No se pudo actualizar el comentario.');
    }
  };

  return (
    <section className={`p-5 sm:p-6 ${glassPanelClass}`}>
      <h2 className="flex items-center gap-2 text-lg font-black text-slate-950 dark:text-white">
        <span className="grid size-9 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <MessageCircle size={18} />
        </span>
        Conversación ({comments.length})
      </h2>

      <div className="mt-5 space-y-3">
        {comments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200/80 p-5 text-center text-xs text-slate-500 dark:border-white/10">
            Inicia la conversación con tu opinión o propuesta.
          </p>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className={`rounded-2xl border p-4 transition ${
                comment.es_resolucion
                  ? 'border-emerald-400/40 bg-emerald-500/10'
                  : 'border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/[0.03]'
              } ${comment.padre_id ? 'ml-6 sm:ml-8' : ''}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-blue-500/15 text-[10px] font-black text-blue-700 dark:text-blue-300">
                  {initials(comment.autor_nombre)}
                </span>
                <span className="text-xs font-black text-slate-900 dark:text-white">{comment.autor_nombre}</span>
                <span className="text-[10px] text-slate-400">{formatDate(comment.created_at)}</span>
                {comment.es_resolucion && (
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                    <Check size={12} /> Resolución
                  </span>
                )}
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-300">
                {comment.contenido}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setReplyTo(comment.id)}
                  className="text-[11px] font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Responder
                </button>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => { void handleToggleResolution(comment); }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    <CheckCircle2 size={12} />
                    {comment.es_resolucion ? 'Quitar resolución' : 'Marcar resolución'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-5 flex gap-2">
        <textarea
          id="idea-comment-input"
          name="comment"
          aria-label="Comentario"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={2}
          placeholder={replyTo ? 'Escribe una respuesta…' : 'Añade un comentario…'}
          className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200/80 bg-white/80 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-950/70 dark:text-white"
        />
        <button
          type="button"
          onClick={() => { void submit(); }}
          className="self-end rounded-xl bg-blue-600 p-3 text-white shadow-sm transition hover:bg-blue-700"
          aria-label="Enviar comentario"
        >
          <Send size={17} />
        </button>
      </div>
      {replyTo && (
        <button type="button" onClick={() => setReplyTo(null)} className="mt-2 text-[10px] font-bold text-slate-500 hover:underline">
          Cancelar respuesta
        </button>
      )}
    </section>
  );
}

export function IdeaDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuthStore();
  const { isAdmin } = usePermissions();
  const confirm = useConfirmStore((state) => state.confirm);
  const [data, setData] = useState<{ idea: Idea; comments: IdeaComment[]; history: IdeaHistory[] } | null>(null);
  const [isVoted, setIsVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [decision, setDecision] = useState('');

  const canManage = isAdmin || role === 'pastor' || role === 'admin';
  const userId = user?.id ?? null;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [details, votes] = await Promise.all([
        fetchIdeaDetails(id),
        userId ? fetchUserVotes(userId) : Promise.resolve([]),
      ]);
      setData(details);
      setIsVoted(votes.includes(id));
    } catch (error) {
      console.error('No se pudo cargar el detalle de la idea:', error);
      toast.error('No se pudo cargar el detalle.');
    } finally {
      setLoading(false);
    }
  }, [id, userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  if (loading) return <div className={`h-96 animate-pulse ${glassPanelClass}`} />;
  if (!data) return <AdminErrorState description="La idea no está disponible o fue eliminada." onAction={() => { void load(); }} />;

  const { idea, comments, history } = data;
  const canDelete = canManage || (Boolean(user?.id) && idea.autor_id === user?.id);

  const updateStatus = async (estado: IdeaStatus) => {
    try {
      await setIdeaStatus(idea.id, estado, decision);
      setDecision('');
      await load();
      toast.success('Estado actualizado.');
    } catch (error) {
      console.error('No se pudo actualizar el estado:', error);
      toast.error('No se pudo actualizar el estado.');
    }
  };

  const handleVote = async () => {
    if (!user) return;
    try {
      const nowVoted = await toggleIdeaVote(idea.id, user.id);
      setIsVoted(nowVoted);
      setData((current) =>
        current
          ? {
              ...current,
              idea: {
                ...current.idea,
                votos_count: Math.max(0, current.idea.votos_count + (nowVoted ? 1 : -1)),
              },
            }
          : current,
      );
    } catch (error) {
      console.error('No se pudo votar la idea:', error);
      toast.error('No se pudo registrar el voto.');
    }
  };

  const handlePin = async () => {
    try {
      await toggleIdeaPin(idea.id, !idea.es_fijada);
      toast.success(!idea.es_fijada ? 'Idea fijada arriba del muro.' : 'Idea desfijada.');
      await load();
    } catch (error) {
      console.error('No se pudo fijar la idea:', error);
      toast.error('No se pudo actualizar el fijado.');
    }
  };

  const handleDelete = async () => {
    const ok = await confirm({
      title: 'Eliminar idea',
      message: '¿Estás seguro de eliminar esta idea?\n\nEsta acción no se puede deshacer.',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger',
    });
    if (!ok) return;
    try {
      await deleteIdea(idea.id);
      toast.success('Idea eliminada.');
      navigate('/admin/ideas');
    } catch (error) {
      console.error('No se pudo eliminar la idea:', error);
      toast.error('No se pudo eliminar la idea.');
    }
  };

  return (
    <div className="relative space-y-5">
      <RadialBackdrop />
      <AdminHeader
        eyebrow="Detalle de idea"
        title={idea.titulo}
        description={`${idea.es_anonima ? 'Anónimo' : idea.autor_nombre} · ${formatDate(idea.created_at)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <button
                type="button"
                onClick={() => { void handlePin(); }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-black transition ${
                  idea.es_fijada
                    ? 'border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                    : 'border-white/70 bg-white/70 text-slate-700 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200'
                }`}
              >
                <Pin size={15} /> {idea.es_fijada ? 'Fijada' : 'Fijar'}
              </button>
            )}
            <RouterLink
              to="/admin/ideas"
              className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/70 px-4 py-2 text-xs font-black backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
            >
              <ArrowLeft size={16} /> Muro
            </RouterLink>
          </div>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <main className="space-y-5">
          <article className={`p-5 sm:p-7 ${glassPanelClass}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusBadge[idea.estado]}`}>
                {IDEA_STATUS_LABELS[idea.estado]}
              </span>
              <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${priorityBadge[idea.prioridad]}`}>
                {IDEA_PRIORITY_LABELS[idea.prioridad]}
              </span>
              <span className="rounded-full border border-slate-200/80 bg-slate-500/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-300">
                {idea.departamento.replaceAll('_', ' ')}
              </span>
              <span className="rounded-full border border-slate-200/80 bg-slate-500/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:text-slate-300">
                {IDEA_CATEGORY_LABELS[idea.categoria]}
              </span>
            </div>

            <div className="mt-6">
              <RichTextRenderer content={idea.contenido_rico} fallbackText={idea.descripcion} />
            </div>

            {idea.etiquetas.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-1.5">
                {idea.etiquetas.map((tag) => (
                  <span key={tag.id} className="rounded-full bg-slate-500/10 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    #{tag.etiqueta}
                  </span>
                ))}
              </div>
            )}

            {(idea.monto_estimado !== null || idea.fecha_limite) && (
              <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-200/70 pt-4 text-xs font-bold dark:border-white/10">
                {idea.monto_estimado !== null && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/10 px-3 py-1.5 text-amber-700 dark:text-amber-300">
                    <Wallet size={14} /> Presupuesto: {idea.moneda} {idea.monto_estimado.toFixed(2)}
                  </span>
                )}
                {idea.fecha_limite && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-500/10 px-3 py-1.5 text-slate-600 dark:text-slate-300">
                    <CalendarDays size={14} /> Fecha límite: {formatDate(idea.fecha_limite)}
                  </span>
                )}
              </div>
            )}

            {idea.adjuntos.length > 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {idea.adjuntos.map((attachment) =>
                  attachment.tipo === 'imagen' ? (
                    <img
                      key={attachment.id}
                      src={attachment.url}
                      alt={attachment.nombre_archivo || idea.titulo}
                      width={600}
                      height={320}
                      loading="lazy"
                      className="max-h-80 w-full rounded-2xl border border-slate-200/70 object-cover dark:border-white/10"
                    />
                  ) : (
                    <a
                      key={attachment.id}
                      href={attachment.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/60 p-4 text-sm font-bold text-blue-700 transition hover:border-blue-400 dark:border-white/10 dark:bg-white/5 dark:text-blue-300"
                    >
                      <FileText size={18} />
                      <span className="truncate">{attachment.link_titulo || attachment.nombre_archivo || attachment.link_dominio || 'Abrir adjunto'}</span>
                    </a>
                  ),
                )}
              </div>
            )}
          </article>

          <CommentThread comments={comments} ideaId={idea.id} canManage={canManage} onAdded={() => { void load(); }} />
        </main>

        <aside className="h-fit space-y-4">
          <section className={`p-5 ${glassPanelClass}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Acciones
            </h2>
            <button
              type="button"
              onClick={() => { void handleVote(); }}
              aria-pressed={isVoted}
              className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-black transition ${
                isVoted
                  ? 'border-blue-500/40 bg-blue-600 text-white shadow-lg shadow-blue-950/20'
                  : 'border-blue-500/20 bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 dark:text-blue-300'
              }`}
            >
              <ThumbsUp size={17} /> {isVoted ? 'Apoyada' : 'Apoyar'} · {idea.votos_count}
            </button>

            {canManage && (
              <>
                <div className="mt-5">
                  <label htmlFor="idea-decision-note" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Nota de decisión
                  </label>
                  <textarea
                    id="idea-decision-note"
                    name="decision"
                    value={decision}
                    onChange={(event) => setDecision(event.target.value)}
                    rows={3}
                    className="mt-1.5 w-full rounded-xl border border-slate-200/80 bg-white/80 p-3 text-sm outline-none focus:border-blue-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-white"
                    placeholder="Razón o siguiente paso…"
                  />
                </div>
                <div className="mt-3 grid gap-2">
                  {(['nueva', 'en_revision', 'aprobada', 'rechazada', 'implementada'] as IdeaStatus[]).map((statusValue) => (
                    <button
                      key={statusValue}
                      type="button"
                      onClick={() => { void updateStatus(statusValue); }}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-black transition ${
                        idea.estado === statusValue
                          ? statusBadge[statusValue]
                          : 'border-slate-200/80 bg-white/50 text-slate-700 hover:border-blue-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200'
                      }`}
                    >
                      <span>{IDEA_STATUS_LABELS[statusValue]}</span>
                      {idea.estado === statusValue && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={() => { void handleDelete(); }}
                className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
              >
                <Trash2 size={14} /> Eliminar idea
              </button>
            )}
          </section>

          <section className={`p-5 ${glassPanelClass}`}>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Historial
            </h2>
            <div className="mt-4 space-y-3">
              {history.length ? (
                history.map((item) => (
                  <div key={item.id} className="border-l-2 border-blue-500/30 pl-3">
                    <p className="text-xs font-black text-slate-900 dark:text-white">
                      {item.estado_nuevo ? IDEA_STATUS_LABELS[item.estado_nuevo] : 'Actualización'}
                    </p>
                    {item.nota && <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{item.nota}</p>}
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {item.usuario_nombre} · {formatDate(item.created_at)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">Todavía no hay cambios registrados.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default IdeasBoard;
