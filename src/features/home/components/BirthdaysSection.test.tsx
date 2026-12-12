import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { BirthdaysSection } from './BirthdaysSection';
import type { BirthdayMember, PageSection } from '../types';

vi.stubGlobal('IntersectionObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
});

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('../../../utils/dateInEcuador', () => ({ ecuadorDateKey: () => '2026-12-12' }));
const section: PageSection = { id: 'birthdays', name: 'birthdays', section_type: 'system_birthdays', title: 'Cumpleaños de la semana', subtitle: 'Una familia que celebra contigo.' };
const member: BirthdayMember = { id: 'one', first_name: 'María', last_name: 'Fernanda del Carmen Apellido muy largo', birth_month: 12, birth_day: 12, photo_url: '/missing.webp', dedicated_verse: 'El Señor te bendiga y te guarde.' };
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('celebración de cumpleaños', () => {
  it('conserva contenido real y marca hoy según la fecha de Ecuador', () => {
    render(<BirthdaysSection sectionData={section} birthdayMembers={[member]} />);
    expect(screen.getByRole('heading', { name: /María Fernanda/ })).toBeInTheDocument();
    expect(screen.getByText('¡Es hoy!')).toBeInTheDocument();
    expect(screen.getByText(member.dedicated_verse!)).toBeInTheDocument();
    expect(screen.getByText('12')).not.toHaveAttribute('aria-hidden');
    expect(screen.getByText('diciembre')).not.toHaveAttribute('aria-hidden');
    fireEvent.error(document.querySelector('.birthday-pass__portrait img')!);
    expect(document.querySelector('.birthday-pass__portrait img')).not.toBeInTheDocument();
    expect(screen.getByText('MF')).toBeInTheDocument();
  });

  it('permite editar y copiar un saludo sin enviar mensajes', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<BirthdaysSection sectionData={section} birthdayMembers={[member]} />);
    const prepare = screen.getByRole('button', { name: 'Preparar saludo' });
    fireEvent.click(prepare);
    expect(prepare).toHaveAttribute('aria-expanded', 'true');
    fireEvent.change(screen.getByRole('textbox', { name: 'Tu saludo para María' }), { target: { value: '¡Feliz cumpleaños, María!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copiar saludo' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('¡Feliz cumpleaños, María!'));
    expect(await screen.findByRole('button', { name: 'Copiado' })).toBeInTheDocument();
  });

  it('informa un fallo de portapapeles y permite copiar manualmente', async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    render(<BirthdaysSection sectionData={section} birthdayMembers={[member]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Preparar saludo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Copiar saludo' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('distingue carga, error y semana sin cumpleaños', () => {
    const { rerender } = render(<BirthdaysSection sectionData={section} birthdayMembers={[]} loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    rerender(<BirthdaysSection sectionData={section} birthdayMembers={[]} error={new Error('offline')} />);
    expect(screen.getByRole('status')).toHaveTextContent('No se pudieron cargar');
    rerender(<BirthdaysSection sectionData={section} birthdayMembers={[]} />);
    expect(screen.getByText('No hay cumpleaños publicados para esta semana.')).toBeInTheDocument();
  });
});
