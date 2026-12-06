import { describe, expect, it } from 'vitest';
import { getVisibleContextMenuGroups } from './contextMenuItems';

describe('menú contextual por permisos', () => {
  it('oculta Administración a cuentas sin permiso dashboard.view', () => {
    const groups = getVisibleContextMenuGroups(() => false);

    expect(groups.some((group) => group.groupLabel === 'Administración')).toBe(false);
    expect(groups.every((group) => group.items.length > 0)).toBe(true);
  });

  it('muestra el acceso directo a Admin solo si el permiso está autorizado', () => {
    const groups = getVisibleContextMenuGroups((moduleName) => moduleName === 'dashboard');
    const adminGroup = groups.find((group) => group.groupLabel === 'Administración');

    expect(adminGroup?.items).toContainEqual(expect.objectContaining({
      type: 'nav',
      label: 'Abrir panel de administración',
      path: '/admin',
      requiresPermission: 'dashboard',
    }));
  });
});
