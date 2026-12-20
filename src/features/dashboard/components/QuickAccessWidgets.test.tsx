import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QuickAccessWidgets } from './QuickAccessWidgets';

vi.mock('../../../hooks/usePermissions', () => ({
  usePermissions: () => ({ hasPermission: () => true }),
}));
vi.mock('./KokonutWidgetGrid', () => ({
  default: ({ items, onLayoutChange }: {
    items: { id: string; render: () => React.ReactNode }[];
    onLayoutChange: (layout: { id: string; span: number }[]) => void;
  }) => <div>
    {items.map((item) => <div key={item.id}>{item.render()}</div>)}
    <button onClick={() => onLayoutChange([{ id: items[0].id, span: 4 }])}>Guardar prueba</button>
  </div>,
}));

describe('QuickAccessWidgets', () => {
  beforeEach(() => localStorage.clear());
  it('abre accesos reales y guarda y restablece la distribución por usuario', () => {
    render(<MemoryRouter><QuickAccessWidgets userId="test-user" /></MemoryRouter>);
    expect(screen.getAllByRole('link', { name: /^abrir /i }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText('Guardar prueba'));
    expect(localStorage.getItem('dashboard-quick-widgets:v1:test-user')).toContain('"span":4');
    fireEvent.click(screen.getByRole('button', { name: /restablecer/i }));
    expect(localStorage.getItem('dashboard-quick-widgets:v1:test-user')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /accesos personalizables/i }));
    expect(screen.queryByRole('link', { name: /^abrir /i })).toBeNull();
  });
});
