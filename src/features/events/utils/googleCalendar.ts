import type { Event } from '../../../types';
import { formatEventTime } from './eventPresentation';
import { eventInfo, eventLink } from './eventInfo';

type CalendarEntry = Pick<
  Event,
  'title' | 'start_date' | 'end_date' | 'start_time' | 'end_time' | 'description' | 'location_name'
>;
function nextDay(date: string) {
  const day = new Date(date + 'T00:00:00Z');
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}
function range(event: CalendarEntry) {
  const endDate = event.end_date || event.start_date;
  const timed = Boolean(event.start_time && event.end_time);
  const end =
    timed && endDate === event.start_date && event.end_time! < event.start_time! ? nextDay(endDate) : endDate;
  const { tags, description } = eventInfo(event);
  const details = [
    tags.join(' · '),
    description,
    !timed &&
      (event.start_time
        ? 'Hora de inicio: ' + formatEventTime(event.start_time) + ' (Ecuador).'
        : 'Horario por confirmar.'),
  ]
    .filter(Boolean)
    .join('\n');
  return { timed, end, details };
}
function compact(value: string) {
  return value.replace(/[-:]/g, '');
}
function clock(time: string) {
  return time.slice(0, 5) + ':00';
}
export function buildGoogleCalendarUrl(event: CalendarEntry) {
  const { timed, end, details } = range(event);
  const dates = timed
    ? event.start_date + 'T' + clock(event.start_time!) + '/' + end + 'T' + clock(event.end_time!)
    : event.start_date + '/' + nextDay(end);
  return (
    'https://calendar.google.com/calendar/render?' +
    new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: compact(dates),
      ctz: 'America/Guayaquil',
      details,
      location: event.location_name || '',
    })
  );
}
const escapeText = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/[,;]/g, '\\$&');
function fold(line: string) {
  const encoder = new TextEncoder();
  let output = '',
    size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      output += '\r\n ';
      size = 1;
    }
    output += char;
    size += bytes;
  }
  return output;
}
const utc = (date: Date) => compact(date.toISOString().slice(0, 19)) + 'Z';
// Milagro, Ecuador continental (UTC−05:00). Exportar un solo intervalo publicado.
export function calendarFile(event: CalendarEntry & { id: string }, now = new Date()) {
  const { timed, end, details } = range(event);
  const timestamp = (date: string, time: string) => utc(new Date(date + 'T' + clock(time) + '-05:00'));
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Iglesia Jerusalen//Eventos//ES',
      'BEGIN:VEVENT',
      'UID:' + encodeURIComponent(event.id) + '@iecejerusalen.com',
      'DTSTAMP:' + utc(now),
      timed
        ? 'DTSTART:' + timestamp(event.start_date, event.start_time!)
        : 'DTSTART;VALUE=DATE:' + compact(event.start_date),
      timed ? 'DTEND:' + timestamp(end, event.end_time!) : 'DTEND;VALUE=DATE:' + compact(nextDay(end)),
      'SUMMARY:' + escapeText(event.title),
      'DESCRIPTION:' + escapeText(details),
      event.location_name ? 'LOCATION:' + escapeText(event.location_name) : '',
      'URL:' + eventLink(event.id),
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .filter(Boolean)
      .map(fold)
      .join('\r\n') + '\r\n'
  );
}
