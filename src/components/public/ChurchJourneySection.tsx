import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Heart, Users, Globe } from 'lucide-react';
import './churchJourney.css';

interface Step {
  id: string;
  year: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  image: string;
}

const journeySteps: Step[] = [
  {
    id: 'step-1', year: 'Visión', title: 'Nuestra Fe',
    description: 'Creemos en la Biblia como la Palabra infalible de Dios, y en el evangelio transformador de Jesucristo.',
    icon: <BookOpen size={22} />, image: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'step-2', year: 'Misión', title: 'Amar a Dios y al Prójimo',
    description: 'Buscamos adorar a Dios en espíritu y en verdad, mientras demostramos Su amor sirviendo a nuestra comunidad.',
    icon: <Heart size={22} />, image: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'step-3', year: 'Comunidad', title: 'Un Cuerpo en Cristo',
    description: 'Fomentamos relaciones profundas, discipulado mutuo y apoyo genuino entre todos los miembros de la iglesia.',
    icon: <Users size={22} />, image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'step-4', year: 'Alcance', title: 'Ir y Hacer Discípulos',
    description: 'Llevamos el mensaje de esperanza más allá de nuestras paredes, impactando nuestra ciudad y el mundo entero.',
    icon: <Globe size={22} />, image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&q=80&w=800'
  }
];

export default function ChurchJourneySection() {
  const [index, setIndex] = useState(0);
  const start = useRef<{x:number; y:number} | null>(null);
  const step = journeySteps[index];
  const count = journeySteps.length;
  const move = (delta: number) => setIndex(i => (i + delta + count) % count);

  return (
    <section id="viaje" aria-labelledby="church-journey-title" aria-roledescription="carrusel"
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          move(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}>
      <div className="voyage">
        <header>
          <span className="voyage-label">Nuestro propósito</span>
          <h2 id="church-journey-title">El Viaje <em>de la Fe</em></h2>
        </header>
        <div className="voyage-window" aria-hidden="true"
          onTouchStart={e => {
            const t = e.touches[0];
            start.current = e.touches.length === 1 ? { x:t.clientX, y:t.clientY } : null;
          }}
          onTouchCancel={() => { start.current = null; }}
          onTouchEnd={e => {
            if (!start.current) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - start.current.x;
            const dy = t.clientY - start.current.y;
            start.current = null;
            if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) move(dx < 0 ? 1 : -1);
          }}>
          <svg viewBox="0 0 500 500" fill="none" className="voyage-sky">
            {[209,227,245].map(r => <circle key={r} cx="250" cy="250" r={r} stroke="currentColor" opacity=".32" strokeDasharray={r===227 ? '1 6' : undefined} />)}
            {Array.from({length:48},(_,i)=><path key={i} transform={`rotate(${i*7.5} 250 250)`} d={i%6 ? 'M250 12v6':'M250 5v25'} stroke="currentColor" opacity=".6"/>)}
            {[0,60,120,180,240,300].map(a=><path key={a} transform={`rotate(${a} 250 250)`} fill="currentColor" d="M250 7 Q251 23 262 24 Q251 25 250 41 Q249 25 238 24 Q249 23 250 7"/>)}
          </svg>
          <div className="voyage-view">
            <img key={step.id} src={step.image} alt="" loading="lazy" decoding="async"
              onError={e=>{e.currentTarget.hidden=true;}} />
            <small>Imagen ilustrativa</small>
          </div>
        </div>
        <div className="voyage-story">
          <div aria-live="polite" aria-atomic="true">
            <div key={step.id} className="voyage-page">
              <span className="voyage-label"><span aria-hidden="true">{step.icon}</span> 0{index+1} / 0{count} · {step.year}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </div>
          <div className="voyage-controls">
            <button type="button" aria-label="Etapa anterior" onClick={()=>move(-1)}><ArrowLeft /></button>
            <button type="button" onClick={()=>move(1)}>{index===count-1 ? 'Volver al inicio del viaje' : 'Siguiente etapa'} <ArrowRight size={18}/></button>
          </div>
        </div>
        <div className="voyage-path" role="group" aria-label="Elegir etapa">
          {journeySteps.map((item,i)=><button type="button" key={item.id}
            aria-current={index===i ? 'step' : undefined} onClick={()=>setIndex(i)}>
            <span aria-hidden="true">{item.icon}</span>{item.year}
          </button>)}
        </div>
      </div>
    </section>
  );
}
