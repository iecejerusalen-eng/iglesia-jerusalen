import { googleMapsUrl, parseGoogleMapsCoordinates, type MapCoordinates } from '../utils/googleMapsLocation.js';

/** Never follows a redirect until its target has passed the fixed-host policy. */
export async function resolveGoogleMapRedirects(input: string, transport: typeof fetch = fetch): Promise<MapCoordinates> {
 let url = googleMapsUrl(input);
 if (!url) throw new Error('Enlace de Google Maps no válido.');
 const signal = AbortSignal.timeout(8000);
 for (let hop=0; hop<5; hop++) {
  const coords = parseGoogleMapsCoordinates(url.href);
  if (coords) return coords;
  const response = await transport(url.href,{method:'GET',redirect:'manual',signal,headers:{Accept:'text/html'}});
  void response.body?.cancel().catch(()=>{});
  if (response.status < 300 || response.status > 399) throw new Error('El enlace no contiene un punto exacto. Usa Compartir ubicación o el selector de mapa.');
  const location = response.headers.get('location');
  if (!location) throw new Error('Google Maps no devolvió la ubicación.');
  const target = new URL(location,url).href;
  url = googleMapsUrl(target);
  if (!url) throw new Error('La redirección no corresponde a Google Maps.');
 }
 throw new Error('Demasiadas redirecciones. Usa un enlace directo de ubicación.');
}
