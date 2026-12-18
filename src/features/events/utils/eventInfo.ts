import type { Event } from '../../../types';

export function eventInfo(event: Pick<Event, 'description' | 'ministries'>) {
  const raw = event.description?.trim() || '';
  const parsed = /^Tipo:\s*(.+?)\.\s*Departamento:\s*(.+?)\.\s*Estado:\s*([^.\n]+)\.?\s*/i.exec(raw);
  const department = event.ministries?.name || parsed?.[2]?.trim() || '';
  const tags = [
    ...new Set([...(parsed?.[1]?.split(',') || []), department].map((s) => s.trim()).filter(Boolean)),
  ];
  return { department, tags, description: parsed ? raw.slice(parsed[0].length).trim() : raw };
}
export const normalizeEventText = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
export function matchesEvent(event: Event, query: string) {
  const { description, tags } = eventInfo(event);
  const text = normalizeEventText(
    [event.title, description, event.location_name, event.start_date, ...tags].join(' '),
  );
  return normalizeEventText(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}
export const eventLink = (id: string) =>
  'https://www.iecejerusalen.com/eventos?event=' + encodeURIComponent(id);
