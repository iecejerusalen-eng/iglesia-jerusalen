import type { Event } from '../../../types';
import { eventOccursOnDate, getLocalDateKey } from '../utils/eventPresentation';
import { ecuadorDateKey } from '../../../utils/dateInEcuador';
import './miniMonth.css';

export function MiniMonth({
  month,
  events,
  selected,
  onSelect,
}: {
  month: Date;
  events: Event[];
  selected: string;
  onSelect: (day: string) => void;
}) {
  const year = month.getFullYear(),
    m = month.getMonth();
  const first = new Date(year, m, 1).getDay();
  const length = new Date(year, m + 1, 0).getDate();
  const today = ecuadorDateKey();
  return (
    <div className="ij-mini" role="group" aria-label="Días con actividades">
      {['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'].map((label) => (
        <span key={label}>{label}</span>
      ))}
      {Array.from({ length }, (_, i) => {
        const day = new Date(year, m, i + 1),
          key = getLocalDateKey(day);
        const count = events.filter((event) => eventOccursOnDate(event, day)).length;
        const label = day.toLocaleDateString('es-EC', { dateStyle: 'long' });
        return (
          <button
            type="button"
            style={i === 0 ? { gridColumnStart: first + 1 } : undefined}
            key={key}
            disabled={!count}
            aria-current={today === key ? 'date' : undefined}
            aria-pressed={selected === key}
            aria-label={label + ', ' + count + (count === 1 ? ' evento' : ' eventos')}
            onClick={() => onSelect(key === selected ? '' : key)}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );
}
