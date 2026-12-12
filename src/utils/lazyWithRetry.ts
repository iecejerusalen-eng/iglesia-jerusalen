import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const CHUNK_RELOAD_KEY = 'chunk-failed-reload';
const CHUNK_ERROR_MARKERS = [
  'Failed to fetch dynamically imported module',
  'Importing a module script failed',
  'error loading dynamically imported module',
  'Expected a JavaScript module script but the server responded with a MIME type',
] as const;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isChunkLoadError(error: unknown): boolean {
  const message = errorMessage(error).toLowerCase();
  return CHUNK_ERROR_MARKERS.some((marker) => message.includes(marker.toLowerCase()));
}

function getAssetRefreshStorageKey(componentImport: () => unknown): string {
  const source = componentImport.toString();
  let firstHash = 2166136261;
  let secondHash = 5381;

  for (let index = 0; index < source.length; index += 1) {
    const character = source.charCodeAt(index);
    firstHash = Math.imul(firstHash ^ character, 16777619);
    secondHash = Math.imul(secondHash, 33) ^ character;
  }

  return CHUNK_RELOAD_KEY + ':' + source.length + ':' + (firstHash >>> 0).toString(36) + ':' + (secondHash >>> 0).toString(36);
}

export function reserveAssetRefreshAttempt(componentImport: () => unknown): boolean {
  const storageKey = getAssetRefreshStorageKey(componentImport);

  try {
    if (window.sessionStorage.getItem(storageKey) === '1') return false;

    window.sessionStorage.setItem(storageKey, '1');
    return window.sessionStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

export function clearAssetRefreshAttempt(componentImport: () => unknown): void {
  try {
    window.sessionStorage.removeItem(getAssetRefreshStorageKey(componentImport));
  } catch {
    // Storage can be disabled on some browsers; in that case, recovery stays manual.
  }
}

async function refreshApplicationAssets(): Promise<void> {
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.update()));
  }

  const refreshedUrl = new URL(window.location.href);
  refreshedUrl.searchParams.set('_asset_refresh', String(Date.now()));
  window.location.replace(refreshedUrl.toString());
}

function removeAssetRefreshParam(): void {
  const currentUrl = new URL(window.location.href);
  if (!currentUrl.searchParams.has('_asset_refresh')) return;

  currentUrl.searchParams.delete('_asset_refresh');
  window.history.replaceState(
    window.history.state,
    document.title,
    `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
  );
}

export function lazyWithRetry<T extends ComponentType<unknown>>(
  componentImport: () => Promise<{ default: T }>,
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      const component = await componentImport();
      clearAssetRefreshAttempt(componentImport);
      removeAssetRefreshParam();
      return component;
    } catch (error: unknown) {
      if (!isChunkLoadError(error)) throw error;

      if (reserveAssetRefreshAttempt(componentImport)) {
        try {
          await refreshApplicationAssets();
        } catch (refreshError: unknown) {
          console.error('No se pudo actualizar los recursos de la aplicación.', {
            chunkError: error,
            refreshError,
          });
        }
      }

      throw new Error(
        'No se pudo cargar esta sección porque la versión de la aplicación quedó desactualizada. Recarga la página.',
        { cause: error },
      );
    }
  }) as unknown as LazyExoticComponent<T>;
}
