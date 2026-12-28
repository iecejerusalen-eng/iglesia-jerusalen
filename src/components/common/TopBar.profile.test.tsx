import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TopBar from './TopBar';

const mocks = vi.hoisted(() => ({
  upload: vi.fn(), update: vi.fn(), setProfile: vi.fn(), success: vi.fn(), error: vi.fn(),
}));
vi.mock('../../lib/mediaService', () => ({ uploadMediaFile: mocks.upload }));
vi.mock('../../config/supabase', () => ({ supabase: { from: () => ({ update: () => ({ eq: mocks.update }) }) } }));
vi.mock('../../store/useCartStore', () => ({ useCartStore: (select: (state: { getTotalItems: () => number }) => unknown) => select({ getTotalItems: () => 0 }) }));
vi.mock('../../store/useAuthStore', () => {
  const store = Object.assign(() => ({ user: { id: 'test-user', email: 'test@example.com', user_metadata: {} }, role: 'member', firstName: 'Ana', lastName: 'Perez', photoUrl: null, signOut: vi.fn() }), { getState: () => ({ setProfileInfo: mocks.setProfile }) });
  return { useAuthStore: store };
});
vi.mock('../../hooks/usePermissions', () => ({ usePermissions: () => ({ hasPermission: () => false }) }));
vi.mock('../../store/useSiteFeatureVisibilityStore', () => ({ useSiteFeature: () => false }));
vi.mock('sonner', () => ({ toast: { success: mocks.success, error: mocks.error } }));
vi.mock('./NotificationTray', () => ({ default: () => null }));

describe('profile photo upload', () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.upload.mockResolvedValue('https://example.com/profile.webp'); mocks.update.mockResolvedValue({ error: null }); });
  it('uploads a selected image and updates the profile', async () => {
    render(<MemoryRouter><TopBar /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de perfil' }));
    const file = new File(['image'], 'profile.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Cambiar Foto'), { target: { files: [file] } });
    await waitFor(() => expect(mocks.setProfile).toHaveBeenCalledWith('Ana', 'Perez', 'https://example.com/profile.webp'));
    expect(mocks.upload).toHaveBeenCalledWith(file, 'profiles', 'image');
    expect(mocks.update).toHaveBeenCalledWith('id', 'test-user');
  });
  it('shows an error when the upload fails', async () => {
    mocks.upload.mockRejectedValue(new Error('upload failed'));
    render(<MemoryRouter><TopBar /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de perfil' }));
    fireEvent.change(screen.getByLabelText('Cambiar Foto'), { target: { files: [new File(['x'], 'profile.png', { type: 'image/png' })] } });
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith('No se pudo actualizar la foto de perfil.'));
    expect(mocks.setProfile).not.toHaveBeenCalled();
  });
});
