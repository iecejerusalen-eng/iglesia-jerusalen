import { supabase } from '../../../config/supabase';
import { googleMapsUrl, parseGoogleMapsCoordinates, type MapCoordinates } from '../../../utils/googleMapsLocation';

export async function resolveGoogleMapsLocation(text: string, signal?: AbortSignal): Promise<MapCoordinates> {
 const local = parseGoogleMapsCoordinates(text);
 if (local) return local;
 if (!googleMapsUrl(text)) throw new Error('Pega un enlace HTTPS de Google Maps o selecciona el punto en el mapa.');
 const controller = new AbortController();
 let timer: ReturnType<typeof setTimeout> | undefined;
 let cancel: (()=>void) | undefined;
 const stopped = new Promise<never>((_,reject)=>{
  cancel=()=>{controller.abort();reject(new Error('Resolución cancelada.'));};
  if (signal?.aborted) {cancel();return;}
  signal?.addEventListener('abort',cancel,{once:true});
  timer=setTimeout(()=>{controller.abort();reject(new Error('Google Maps tardó demasiado. Reintenta o selecciona el punto en el mapa.'));},12000);
 });
 const operation = async () => {
  if (controller.signal.aborted) throw new Error('Resolución cancelada.');
  const {data:{session},error} = await supabase.auth.getSession();
  if (controller.signal.aborted) throw new Error('Resolución cancelada.');
  if (error || !session) throw new Error('Inicia sesión de nuevo para resolver el enlace.');
  const response = await fetch('/api/resolve-map-link', {
   method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`},
   body:JSON.stringify({url:text}), signal:controller.signal,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'No se pudo confirmar el enlace. Selecciona la ubicación en el mapa.');
  const coords = parseGoogleMapsCoordinates(`${result.lat},${result.lng}`);
  if (!coords) throw new Error('El enlace no devolvió coordenadas válidas.');
  return coords;
 };
 try {return await Promise.race([operation(),stopped]);}
 finally {if(timer)clearTimeout(timer);if(cancel)signal?.removeEventListener('abort',cancel);}
}
