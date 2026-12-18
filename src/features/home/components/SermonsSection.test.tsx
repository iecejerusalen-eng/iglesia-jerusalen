import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SermonsSection } from './SermonsSection';
const section = { id: 'demo', name: 'demo', section_type: 'system_sermons', title: 'Prédicas', subtitle: '' };
const messages = ['Esperanza', 'Familia'].map((title, index) => ({
  id: String(index),
  title,
  created_at: '2026-07-11',
  pastor_name: index ? 'Pastor David Nicola' : 'David Nicola',
  content: JSON.stringify([{ type: 'text', text: index ? '<p>Oración y fe</p>' : '<p>La vida</p>' }]),
  youtube_url: index ? 'https://youtu.be/abcdefghijk' : null,
}));
const show = () =>
  render(
    <MemoryRouter>
      <SermonsSection sectionData={section} sermons={messages} loading={false} />
    </MemoryRouter>,
  );
afterEach(() => {
  cleanup();
  localStorage.clear();
});
describe('Explorador de prédicas', () => {
  it('busca en los bloques de texto y combina los filtros', () => {
    show();
    expect(screen.getAllByRole('option', { name: 'David Nicola' })).toHaveLength(1);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'oracion' } });
    expect(screen.getByRole('link', { name: 'Ver prédica' })).toHaveAttribute('href', '/predicas/1');
    fireEvent.change(screen.getByLabelText('Formato'), { target: { value: 'video' } });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'vida' } });
    expect(screen.getByText(/No hay mensajes con esos filtros/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Mostrar todos'));
    expect(screen.getByText('1 de 2')).toBeInTheDocument();
  });
  it('recuerda los marcadores al volver', () => {
    const view = show();
    fireEvent.click(screen.getByLabelText('Prédica siguiente'));
    fireEvent.click(screen.getByLabelText('Guardar mensaje'));
    view.unmount();
    show();
    fireEvent.click(screen.getByLabelText('Guardados en este navegador'));
    expect(screen.getByText('1 de 1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Familia' })).toBeInTheDocument();
  });
});
