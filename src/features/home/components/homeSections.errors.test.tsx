import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { PageSection } from '../types';
import { EventsSection } from './EventsSection';
import { SchedulesSection } from './SchedulesSection';
import { SermonsSection } from './SermonsSection';

vi.mock('../../../components/animations/AnimeWrappers', () => ({
  AnimeFadeUp: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  AnimeStaggerGrid: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  AnimeHoverCard: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
const section: PageSection = { id: 'sample', name: 'sample', section_type: 'system_events', title: 'Prueba', subtitle: '' };
afterEach(cleanup);
describe('errores en secciones públicas', () => {
  it('distingue fallo de consulta de una lista vacía', () => {
    render(<MemoryRouter>
      <SchedulesSection sectionData={section} schedules={[]} loading={false} error={new Error('offline')} />
      <EventsSection sectionData={section} events={[]} loading={false} error={new Error('offline')} />
      <SermonsSection sectionData={section} sermons={[]} loading={false} error={new Error('offline')} />
    </MemoryRouter>);
    expect(screen.getByText(/No se pudieron cargar los horarios/)).toBeInTheDocument();
    expect(screen.getByText(/No se pudieron cargar los eventos/)).toBeInTheDocument();
    expect(screen.getByText(/No se pudieron cargar los mensajes/)).toBeInTheDocument();
    expect(screen.queryByText(/No hay horarios disponibles/)).not.toBeInTheDocument();
    expect(screen.queryByText(/No hay eventos especiales/)).not.toBeInTheDocument();
    expect(screen.queryByText(/No hay mensajes disponibles/)).not.toBeInTheDocument();
  });
});
