import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Compass, Minus, Plus, RotateCcw, X } from 'lucide-react';
import type { createTour } from './tourScene';
import './churchTour.css';

const rooms = [
  ['nave','Nave'], ['balcon','Balcón'], ['altar','Altar'],
  ['infantil','Salón infantil'], ['patio','Patio'], ['terraza','Terraza'],
];

export function ChurchTour() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open,setOpen] = useState(false);
  return <>
    <button ref={trigger} type="button" className="ij-visit" aria-label="Recorrido 360°" aria-haspopup="dialog" onClick={()=>setOpen(true)}>
      <Compass size={18}/> <span>Recorrido </span>360°
    </button>
    {open && createPortal(<Visit close={()=>{ setOpen(false); requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true})); }}/>,document.body)}
  </>;
}

function Visit({close}:{close:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createTour> | null>(null);
  const [room,setRoom] = useState(0);
  const [status,setStatus] = useState<'loading'|'ready'|'error'>('loading');
  const [flat,setFlat] = useState(false);
  const [url,setUrl] = useState('');
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    const d = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow='hidden';
    const surface = canvas.current!;
    const lost = () => setFlat(true);
    surface.addEventListener('webglcontextlost',lost);
    d.showModal();
    document.dispatchEvent(new Event('church-tour'));
    return ()=>{
      scene.current?.dispose();
      scene.current=null;
      surface.removeEventListener('webglcontextlost',lost);
      d.close();
      document.body.style.overflow=previous;
      document.dispatchEvent(new Event('church-tour'));
    };
  },[]);
  useEffect(()=>{
    let live=true;
    setStatus('loading');
    async function load(){
      const image = new Image();
      const path = '/models/tour/'+rooms[room][0];
      const small = window.innerWidth<760;
      const engine = flat ? null : import('./tourScene').catch(()=>null);
      image.src = path+(small?'-2048.webp':'-4096.webp');
      try { await image.decode(); } catch {
        if (!live) throw new Error('Panorama');
        image.src=path+(small?'-4096.webp':'-2048.webp');
        await image.decode();
      }
      const api=await engine;
      if (!live) return;
      setUrl(image.src);
      if (api) {
        try {
          scene.current ??= api.createTour(canvas.current!);
          scene.current.set(image);
        } catch { setFlat(true); }
      } else setFlat(true);
      setStatus('ready');
    }
    void load().catch(()=>{if(live)setStatus('error')});
    return ()=>{ live=false; };
  },[room,retry,flat]);
  return <dialog ref={dialog} aria-label="Visita virtual" className="ij-tour"
    onKeyDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()}
    onCancel={e=>{e.preventDefault();close()}}>
    <canvas ref={canvas} hidden={flat || status==='error'} tabIndex={0} aria-label="Vista panorámica. Usa las flechas para girar."
       />
    {flat && status==='ready' && url && <img src={url} alt={rooms[room][1]} />}
    <header>
      <div><small>JERUSALÉN · 360°</small><h2 aria-live="polite">{rooms[room][1]}</h2></div>
      <button type="button" aria-label="Cerrar recorrido" onClick={close}><X/></button>
    </header>
    {status!=='ready' && <div className="ij-tour-status" role="status">{status==='loading'?'Abriendo panorama…':
      <button type="button" onClick={()=>setRetry(n=>n+1)}>No se pudo cargar · Reintentar</button>}</div>}
    <footer>
      {!flat && <div className="ij-tour-controls">
        <button type="button" aria-label="Alejar" onClick={()=>scene.current?.control(10)}><Minus/></button>
        <button type="button" aria-label="Centrar vista" onClick={()=>scene.current?.control(0)}><RotateCcw/></button>
        <button type="button" aria-label="Acercar" onClick={()=>scene.current?.control(-10)}><Plus/></button>
      </div>}
      <p>{flat?'Panorámica completa':'Arrastra para mirar alrededor'}</p>
      <nav aria-label="Espacios">{rooms.map(([id,name],i)=>
        <button type="button" key={id} aria-pressed={room===i} onClick={()=>{if(i!==room){setStatus('loading');setRoom(i);}}}>{name}</button>)}</nav>
    </footer>
  </dialog>;
}
