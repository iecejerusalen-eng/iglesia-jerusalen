import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useMenuStore } from '../../store/useMenuStore';
import { DEFAULT_MENU_ITEMS, menuService } from '../../services/menuService';
import { useSiteFeatureVisibilityStore } from '../../store/useSiteFeatureVisibilityStore';
import { useThemeStore } from '../../store/useThemeStore';
import MobileBottomNav from './MobileBottomNav';
import { MobileContextDrawer } from './MobileContextDrawer';

const mocks = vi.hoisted(() => ({ from: vi.fn() }));

vi.mock('../../config/supabase', () => ({
  supabase: { from: mocks.from },
}));

function createBadgeQuery() {
  const query = {
    select: vi.fn(() => query),
    gte: vi.fn(() => query),
    limit: vi.fn(() => Promise.resolve({ count: 0, error: null })),
  };
  return query;
}

describe('MobileBottomNav: acceso administrativo', () => {
  beforeEach(() => {
    mocks.from.mockImplementation(() => createBadgeQuery());
    useThemeStore.setState({ theme: 'light' });
    useMenuStore.setState({ items: menuService.ensureRequiredPublicItems(DEFAULT_MENU_ITEMS) });
    useSiteFeatureVisibilityStore.setState({
      visibility: { store: false, classroom: false, adminOnboarding: false, toolbox: false },
      isLoaded: true,
    });
    useAuthStore.setState({
      user: { id: 'mobile-nav-test-user' } as never,
      role: 'member',
      roles: ['member'],
      permissions: { dashboard: { view: true, edit: false } },
      isLoading: false,
    });
  });

  afterEach(() => {
    cleanup();
    useAuthStore.setState({ user: null, role: null, roles: null, permissions: null, isLoading: false });
  });

  it('muestra un enlace rotulado a Admin a una cuenta con dashboard.view', () => {
    render(<MemoryRouter><MobileBottomNav /></MemoryRouter>);

    expect(screen.getByRole('link', { name: 'Abrir panel de administración' })).toHaveAttribute('href', '/admin');
  });

  it('no muestra Admin cuando la cuenta carece de dashboard.view', () => {
    useAuthStore.setState({ permissions: { dashboard: { view: false, edit: false } } });
    render(<MemoryRouter><MobileBottomNav /></MemoryRouter>);

    expect(screen.queryByRole('link', { name: 'Abrir panel de administración' })).not.toBeInTheDocument();
  });

  it('destaca el panel administrativo en el menú contextual móvil autorizado', () => {
    render(<MemoryRouter><MobileContextDrawer isOpen onClose={() => undefined} onOpenRoute={() => undefined} onOpenSearch={() => undefined} /></MemoryRouter>);

    expect(screen.getByRole('button', { name: 'Abrir panel de administración' })).toBeInTheDocument();
  });

  it('oculta el acceso a Admin del menú contextual móvil sin permiso', () => {
    useAuthStore.setState({ permissions: { dashboard: { view: false, edit: false } } });
    render(<MemoryRouter><MobileContextDrawer isOpen onClose={() => undefined} onOpenRoute={() => undefined} onOpenSearch={() => undefined} /></MemoryRouter>);

    expect(screen.queryByRole('button', { name: 'Abrir panel de administración' })).not.toBeInTheDocument();
  });

  it('abre Explorar con destinos del menú compartido y omite herramientas ocultas', async () => {
    render(<MemoryRouter><MobileBottomNav /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Explorar todas las páginas públicas' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('¿A dónde te gustaría ir?');
    expect(screen.getByRole('link', { name: /Nosotros/ })).toHaveAttribute('href', '/nosotros');
    expect(screen.getByRole('link', { name: /Publicaciones/ })).toHaveAttribute('href', '/publicaciones');
    expect(screen.getByRole('link', { name: /Estudio bíblico/ })).toHaveAttribute('href', '/programas/estudio-biblico');
    expect(screen.queryByRole('link', { name: /Tienda/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Aula Virtual/ })).not.toBeInTheDocument();
  });

  it('Comunidad abre el mismo explorador enfocado en esa sección y Escape lo cierra', async () => {
    render(<MemoryRouter><MobileBottomNav /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Abrir comunidad, ministerios y peticiones' }));

    expect(await screen.findByRole('dialog')).toHaveTextContent('Vida en comunidad');
    expect(screen.getByRole('link', { name: /Ministerios/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /La Santa Biblia/ })).not.toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
