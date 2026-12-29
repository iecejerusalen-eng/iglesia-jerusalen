import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Heart, Users, Globe } from 'lucide-react';
import { getPhotosByCategory } from '../../data/churchPhotos2026';
import './churchJourney.css';

interface Step {
  id: string;
  year: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  image: string;
  alt: string;
}

function getJourneyLandscapePhoto(slug: string, fallbackAlt: string): { url: string; alt: string } {
  const photos = getPhotosByCategory(slug);
  const photo = photos.find((item) => item.width > item.height) ?? photos[0];
  if (!photo) {
    return { url: '/images/cuadrangular/jerusalen.webp', alt: fallbackAlt };
  }
  return { url: photo.url, alt: photo.alt };
}

const visionPhoto = getJourneyLandscapePhoto('desfile-biblia', 'Participación congregacional en el Desfile de la Biblia por Milagro');
const missionPhoto = getJourneyLandscapePhoto('noche-alabanza', 'Noche especial de adoración y alabanza en Iglesia Jerusalén');
const communityPhoto = getJourneyLandscapePhoto('confraternidad-familiar', 'Día de confraternidad familiar en Iglesia Jerusalén');
const outreachPhoto = getJourneyLandscapePhoto('misiones-bucay', 'Jornada misionera y servicio comunitario en Bucay');

const journeySteps: Step[] = [
  {
    id: 'step-1', year: 'Visión', title: 'Nuestra Fe',
    description: 'Creemos en la Biblia como la Palabra infalible de Dios, y en el evangelio transformador de Jesucristo.',
    icon: <BookOpen size={22} />, image: visionPhoto.url, alt: visionPhoto.alt,
  },
  {
    id: 'step-2', year: 'Misión', title: 'Amar a Dios y al Prójimo',
    description: 'Buscamos adorar a Dios en espíritu y en verdad, mientras demostramos Su amor sirviendo a nuestra comunidad.',
    icon: <Heart size={22} />, image: missionPhoto.url, alt: missionPhoto.alt,
  },
  {
    id: 'step-3', year: 'Comunidad', title: 'Un Cuerpo en Cristo',
    description: 'Fomentamos relaciones profundas, discipulado mutuo y apoyo genuino entre todos los miembros de la iglesia.',
    icon: <Users size={22} />, image: communityPhoto.url, alt: communityPhoto.alt,
  },
  {
    id: 'step-4', year: 'Alcance', title: 'Ir y Hacer Discípulos',
    description: 'Llevamos el mensaje de esperanza más allá de nuestras paredes, impactando nuestra ciudad y el mundo entero.',
    icon: <Globe size={22} />, image: outreachPhoto.url, alt: outreachPhoto.alt,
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
          <div className="voyage-view">
            <img key={step.id} src={step.image}
              sizes="(max-width: 760px) 100vw, (max-width: 1440px) 90vw, 1240px" alt={step.alt} loading="lazy" decoding="async"
              style={{ objectPosition: '50% 25%' }}
              onError={e=>{e.currentTarget.hidden=true;}} />
            <small>Fotografía real · 2026</small>
          </div>
        </div>
        <div className="voyage-story">
          <div aria-live="polite" aria-atomic="true">
            <div key={step.id} className="voyage-page">
              <span className="voyage-label"><span aria-hidden="true">{step.icon}</span> {step.year} · 0{index+1} / 0{count}</span>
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
