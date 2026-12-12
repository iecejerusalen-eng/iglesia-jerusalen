import type { ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GlobalErrorBoundary } from './ErrorBoundary';

function BrokenChild(): ReactElement {
  throw new Error('stage failed');
}

afterEach(() => vi.restoreAllMocks());

it('renders the fallback and reports a child render error', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const onError = vi.fn();

  render(
    <GlobalErrorBoundary onError={onError} fallback={<p>Escena alternativa</p>}>
      <BrokenChild />
    </GlobalErrorBoundary>,
  );

  expect(screen.getByText('Escena alternativa')).toBeInTheDocument();
  expect(onError).toHaveBeenCalledTimes(1);
});