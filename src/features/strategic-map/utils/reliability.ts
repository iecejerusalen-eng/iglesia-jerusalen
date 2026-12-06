export function mapDataError(value: unknown): Error | null {
  if (!value) return null;
  if (value instanceof Error) return value;
  if (typeof value === 'object' && 'message' in value && typeof value.message === 'string') {
    return new Error(value.message);
  }
  return new Error('No se pudieron consultar los datos. Revisa la conexión o tus permisos.');
}

export async function withMapDeadline<T>(signal: AbortSignal, operation: (signal: AbortSignal) => PromiseLike<T>): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  signal.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, 15_000);
  try { return await operation(controller.signal); }
  finally { clearTimeout(timeout); signal.removeEventListener('abort', abort); }
}

export async function searchMapAddress(query: string, signal: AbortSignal) {
  const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query.trim())}`, { signal });
  if (!response.ok) throw new Error(response.status === 429 ? 'El buscador está ocupado. Espera unos segundos y reintenta.' : 'El servicio de direcciones no está disponible.');
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error('El buscador devolvió una respuesta inválida.');
  if (!data.length) return null;
  const result = data[0];
  if (result?.lat == null || result?.lon == null || result.lat === '' || result.lon === '') throw new Error('La dirección no tiene coordenadas válidas.');
  const lat = Number(result?.lat);
  const lon = Number(result?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new Error('La dirección no tiene coordenadas válidas.');
  return { lat, lon, display_name: typeof result.display_name === 'string' ? result.display_name : query };
}
