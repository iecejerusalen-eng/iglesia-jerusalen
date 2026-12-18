import { it, expect } from 'vitest';
import { calendarFile } from './googleCalendar';
import { eventInfo } from './eventInfo';
const event = {
  id: '1',
  title: 'Fe, vida; paz',
  start_date: '2026-12-31',
  end_date: '2026-12-31',
  start_time: null,
  end_time: null,
  description: 'Texto\nOtra línea',
  location_name: 'Milagro',
};
it('exporta un día con fin exclusivo y texto escapado', () => {
  const file = calendarFile(event);
  expect(file).toContain('DTEND;VALUE=DATE:20270101\r\n');
  expect(file).toContain('SUMMARY:Fe\\, vida\\; paz');
  expect(file).toContain('Texto\\nOtra línea');
});
it('convierte a UTC una reunión nocturna en Ecuador', () => {
  const file = calendarFile({ ...event, start_time: '23:30', end_time: '01:00' });
  expect(file).toContain('DTSTART:20270101T043000Z');
  expect(file).toContain('DTEND:20270101T060000Z');
});
it('conserva la invitación y separa etiquetas importadas', () => {
  expect(
    eventInfo({ description: 'Tipo: Cena, Culto. Departamento: Familias. Estado: Sin empezar. ¡Ven!' }),
  ).toMatchObject({ tags: ['Cena', 'Culto', 'Familias'], description: '¡Ven!' });
});
