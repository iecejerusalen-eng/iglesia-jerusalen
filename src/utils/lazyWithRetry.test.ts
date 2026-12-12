import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAssetRefreshAttempt, reserveAssetRefreshAttempt } from './lazyWithRetry';

describe('presupuesto de recuperación de chunks', () => {
  afterEach(() => {
    window.sessionStorage.clear();
    vi.useRealTimers();
  });

  it('no vuelve a habilitar la recarga automática después de 60 segundos', () => {
    const homeImport = () => import('../pages/public/Home');
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-11T12:00:00Z'));

    expect(reserveAssetRefreshAttempt(homeImport)).toBe(true);

    vi.advanceTimersByTime(60_001);

    expect(reserveAssetRefreshAttempt(homeImport)).toBe(false);
  });

  it('mantiene el presupuesto separado por import y solo lo libera al recuperarse el mismo', () => {
    const homeImport = () => import('../pages/public/Home');
    const stageImport = () => import('../features/home/components/ChurchStage3D');

    expect(reserveAssetRefreshAttempt(homeImport)).toBe(true);
    expect(reserveAssetRefreshAttempt(stageImport)).toBe(true);

    clearAssetRefreshAttempt(homeImport);

    expect(reserveAssetRefreshAttempt(homeImport)).toBe(true);
    expect(reserveAssetRefreshAttempt(stageImport)).toBe(false);
  });
});
