import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AppLoadingFallback } from './AppLoadingFallback';

afterEach(() => vi.useRealTimers());

it('shows an accessible loading message immediately', () => {
  render(<AppLoadingFallback />);
  expect(screen.getByRole('status')).toHaveTextContent('Cargando Iglesia Jerusalén');
  expect(screen.getByTestId('app-loading-fallback')).not.toHaveAttribute('aria-busy', 'true');
  expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
});

it('offers a manual retry after ten seconds', () => {
  vi.useFakeTimers();
  render(<AppLoadingFallback />);
  act(() => vi.advanceTimersByTime(10_000));
  expect(screen.getByRole('status')).toHaveTextContent('La página está tardando más de lo esperado.');
  expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
});
