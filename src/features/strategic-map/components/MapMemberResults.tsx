import { Link } from "react-router-dom";
import { hasValidCoordinates } from "../utils/geoAnalysis";
import type { StrategicMapMember } from "../types";
export function MapMemberResults({
  members,
  onSelect,
  canOpenCRM,
  layersHidden,
}: {
  members: StrategicMapMember[];
  onSelect: (member: StrategicMapMember) => void;
  canOpenCRM: boolean;
  layersHidden: boolean;
}) {
  const located = members.filter((member) =>
    hasValidCoordinates(member.latitude, member.longitude),
  ).length;
  return (
    <aside
      aria-label="Contactos del mapa"
      className="flex max-h-56 min-h-28 shrink-0 flex-col border-t border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900 lg:max-h-none lg:w-72 lg:border-l lg:border-t-0"
    >
      <header className="shrink-0 border-b border-slate-100 px-4 py-3 dark:border-white/10">
        <h2 className="font-bold">Contactos ({members.length})</h2>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {located} con ubicación · {members.length - located} sin ubicación
        </p>
        {layersHidden && (
          <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
            La capa de personas está oculta; el listado sigue disponible.
          </p>
        )}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {members.length === 0 ? (
          <p role="status" className="p-3 text-sm text-slate-500">
            No hay contactos para estos filtros. Restablece la búsqueda o el
            modo.
          </p>
        ) : (
          <ul className="space-y-2">
            {members.map((member) => (
              <li
                key={member.id}
                className="rounded-xl border border-slate-200 p-2 dark:border-white/10"
              >
                <button
                  type="button"
                  className="min-h-11 w-full rounded-lg px-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  onClick={() => onSelect(member)}
                >
                  <strong className="block">
                    {member.first_name} {member.last_name}
                  </strong>
                  <span className="text-xs text-slate-500 dark:text-slate-300">
                    {hasValidCoordinates(member.latitude, member.longitude)
                      ? "Ver ubicación en el mapa"
                      : "Sin ubicación: completa la ficha CRM"}
                  </span>
                </button>
                {canOpenCRM && (
                  <Link
                    to={`/admin/miembros?memberId=${encodeURIComponent(member.id)}`}
                    className="mt-1 inline-flex min-h-10 items-center px-2 text-xs font-bold text-blue-800 underline dark:text-blue-300"
                  >
                    Abrir ficha CRM de {member.first_name}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
