export interface MapCoordinates { lat: number; lng: number }
const hosts = new Set(['google.com','www.google.com','maps.google.com','google.com.ec','www.google.com.ec','google.es','www.google.es','google.com.co','www.google.com.co','google.com.pe','www.google.com.pe']);
function source(text: string) {
 const iframe = text.match(/<iframe\b[^>]*\bsrc=["']([^"']+)["']/i);
 return (iframe?.[1] || text).trim().replace(/&amp;/g,'&');
}
/** Fixed Google hosts only; also used at every server redirect boundary. */
export function googleMapsUrl(text: string): URL | null {
 if (text.length > 8192) return null;
 try {
  const url = new URL(source(text));
  if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443')) return null;
  if (url.hostname === 'maps.app.goo.gl' && /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) return url;
  if (url.hostname === 'goo.gl' && url.pathname.startsWith('/maps/')) return url;
  return hosts.has(url.hostname) && (url.pathname === '/maps' || url.pathname.startsWith('/maps/') || url.hostname === 'maps.google.com') ? url : null;
 } catch { return null; }
}
const number = '[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
function pair(text: string): MapCoordinates | null {
 const match = text.trim().match(new RegExp(`^(${number})\\s*,\\s*(${number})$`));
 if (!match) return null;
 const lat = Number(match[1]), lng = Number(match[2]);
 return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? {lat,lng} : null;
}
export function parseGoogleMapsCoordinates(text: string): MapCoordinates | null {
 if (!text || text.length > 8192) return null;
 const raw = source(text);
 const direct = pair(raw);
 if (direct) return direct;
 const url = googleMapsUrl(raw);
 if (!url) return null;
 let decoded: string;
 try { decoded = decodeURIComponent(url.href); } catch { return null; }
 // Place destination takes precedence over the camera viewport.
 const place = decoded.match(new RegExp(`!3d(${number})!4d(${number})`));
 if (place) return pair(`${place[1]},${place[2]}`);
 const embed = decoded.match(new RegExp(`!2d(${number})!3d(${number})`));
 if (embed) return pair(`${embed[2]},${embed[1]}`);
 for (const key of ['destination','query','q','ll']) {
  const value = url.searchParams.get(key);
  if (value) { const coords = pair(value); if (coords) return coords; }
 }
 const search = decoded.match(/\/maps\/search\/([^/?#]+)/);
 if (search) return pair(search[1].replace(/\+/g,' '));
 // A place/direction camera is not evidence of the selected location.
 if (/\/maps\/(place|dir)\//.test(url.pathname)) return null;
 const camera = decoded.match(new RegExp(`@(${number}),(${number})(?:,|/|$)`));
 return camera ? pair(`${camera[1]},${camera[2]}`) : null;
}
