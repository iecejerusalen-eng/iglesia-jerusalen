import { createClient } from '@supabase/supabase-js';
import { googleMapsUrl } from '../src/utils/googleMapsLocation.js';
import { resolveGoogleMapRedirects } from '../src/server/googleMapResolver.js';
type Request = { method?: string; headers: Record<string,string|string[]|undefined>; body?: unknown };
type Response = { status:(code:number)=>Response; json:(value:unknown)=>void; setHeader:(key:string,value:string)=>void };
export default async function handler(req:Request,res:Response) {
 res.setHeader('Cache-Control','private, no-store');
 if (req.method !== 'POST') {res.setHeader('Allow','POST');return res.status(405).json({error:'Usa POST.'});}
 const authorization=req.headers.authorization;
 if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) return res.status(401).json({error:'Inicia sesión.'});
 const base=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL;
 const key=process.env.SUPABASE_ANON_KEY||process.env.VITE_SUPABASE_ANON_KEY;
 if (!base||!key) return res.status(503).json({error:'El servicio de ubicación no está configurado.'});
 const client=createClient(base,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const auth=await client.auth.getUser(authorization.slice(7));
 if (auth.error||!auth.data.user) return res.status(401).json({error:'Sesión no válida.'});
 const body=req.body;
 const input=body && typeof body==='object' && 'url' in body ? body.url : null;
 if (typeof input!=='string'||!googleMapsUrl(input)) return res.status(400).json({error:'Pega un enlace HTTPS de Google Maps válido.'});
 try {return res.status(200).json(await resolveGoogleMapRedirects(input));}
 catch (error) {return res.status(422).json({error:error instanceof Error && error.name !== 'TimeoutError' ? error.message : 'Google Maps tardó demasiado. Reintenta o usa el selector de mapa.'});}
}
