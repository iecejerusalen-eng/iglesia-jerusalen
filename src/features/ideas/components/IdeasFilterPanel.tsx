import { Filter, Search, Tag, X } from 'lucide-react';
import {
  IDEA_CATEGORY_LABELS,
  IDEA_DEPARTMENTS,
  IDEA_PRIORITY_LABELS,
  IDEA_STATUS_LABELS,
} from '../types';

export type IdeaSortKey = 'recientes' | 'votos' | 'comentarios' | 'urgencia' | 'presupuesto';

interface IdeasFilterPanelProps {
  search: string;
  setSearch: (value: string) => void;
  sort: IdeaSortKey;
  setSort: (value: IdeaSortKey) => void;
  department: string;
  setDepartment: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  priority: string;
  setPriority: (value: string) => void;
  selectedTag: string;
  setSelectedTag: (value: string) => void;
  popularTags: Array<{ tag: string; count: number }>;
  onClear: () => void;
}

const fieldClass =
  'mt-1.5 h-10 w-full rounded-xl border border-slate-200/80 bg-white/80 px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-900/70 dark:text-white';

export function IdeasFilterPanel({
  search,
  setSearch,
  sort,
  setSort,
  department,
  setDepartment,
  category,
  setCategory,
  status,
  setStatus,
  priority,
  setPriority,
  selectedTag,
  setSelectedTag,
  popularTags,
  onClear,
}: IdeasFilterPanelProps) {
  const activeCount = [search, department, category, status, priority, selectedTag].filter(Boolean).length;

  return (
    <aside className="h-fit space-y-4 rounded-3xl border border-white/70 bg-white/70 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          <Filter size={14} className="text-blue-500" />
          Filtros
          {activeCount > 0 && (
            <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-300">
              {activeCount}
            </span>
          )}
        </h2>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-blue-600 transition hover:bg-blue-500/10 dark:text-blue-400"
          >
            <X size={12} /> Limpiar
          </button>
        )}
      </div>

      <div>
        <label htmlFor="ideas-filter-search" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Buscar
        </label>
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-slate-400" />
          <input
            id="ideas-filter-search"
            name="ideas_search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Título, descripción o etiqueta…"
            className={`${fieldClass} pl-9`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="ideas-filter-sort" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Ordenar por
        </label>
        <select
          id="ideas-filter-sort"
          name="ideas_sort"
          value={sort}
          onChange={(event) => setSort(event.target.value as IdeaSortKey)}
          className={fieldClass}
        >
          <option value="recientes">Más recientes</option>
          <option value="votos">Más apoyadas</option>
          <option value="comentarios">Más comentadas</option>
          <option value="urgencia">Mayor urgencia</option>
          <option value="presupuesto">Mayor presupuesto</option>
        </select>
      </div>

      <div>
        <label htmlFor="ideas-filter-department" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Departamento
        </label>
        <select
          id="ideas-filter-department"
          name="ideas_department"
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          className={fieldClass}
        >
          <option value="">Todos</option>
          {IDEA_DEPARTMENTS.map((item) => (
            <option key={item} value={item} className="capitalize">
              {item.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ideas-filter-category" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Categoría
        </label>
        <select
          id="ideas-filter-category"
          name="ideas_category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={fieldClass}
        >
          <option value="">Todas</option>
          {Object.entries(IDEA_CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ideas-filter-status" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Estado
        </label>
        <select
          id="ideas-filter-status"
          name="ideas_status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={fieldClass}
        >
          <option value="">Todos</option>
          {Object.entries(IDEA_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ideas-filter-priority" className="block text-xs font-bold text-slate-600 dark:text-slate-300">
          Prioridad
        </label>
        <select
          id="ideas-filter-priority"
          name="ideas_priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          className={fieldClass}
        >
          <option value="">Todas</option>
          {Object.entries(IDEA_PRIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {popularTags.length > 0 && (
        <div className="border-t border-slate-200/70 pt-4 dark:border-white/10">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            <Tag size={12} /> Etiquetas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {popularTags.map(({ tag, count }) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? '' : tag)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'border-blue-500/40 bg-blue-500/15 text-blue-700 dark:text-blue-200'
                      : 'border-slate-200/80 bg-white/60 text-slate-600 hover:border-blue-400/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                  }`}
                >
                  #{tag}
                  <span className="opacity-60">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
