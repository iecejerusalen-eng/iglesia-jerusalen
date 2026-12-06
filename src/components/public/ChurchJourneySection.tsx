import React, { useRef, useEffect, useState } from 'react';
import { BookOpen, Heart, Users, Globe } from 'lucide-react';
import OptimizedMedia from '../common/OptimizedMedia';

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
    id: 'step-1',
    year: 'Visión',
    title: 'Nuestra Fe',
    description: 'Creemos en la Biblia como la Palabra infalible de Dios, y en el evangelio transformador de Jesucristo.',
    icon: <BookOpen size={22} className="text-church-gold-emphasis dark:text-amber-300" />,
    image: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'step-2',
    year: 'Misión',
    title: 'Amar a Dios y al Prójimo',
    description: 'Buscamos adorar a Dios en espíritu y en verdad, mientras demostramos Su amor sirviendo a nuestra comunidad.',
    icon: <Heart size={22} className="text-church-gold-emphasis dark:text-amber-300" />,
    image: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'step-3',
    year: 'Comunidad',
    title: 'Un Cuerpo en Cristo',
    description: 'Fomentamos relaciones profundas, discipulado mutuo y apoyo genuino entre todos los miembros de la iglesia.',
    icon: <Users size={22} className="text-church-gold-emphasis dark:text-amber-300" />,
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'step-4',
    year: 'Alcance',
    title: 'Ir y Hacer Discípulos',
    description: 'Llevamos el mensaje de esperanza más allá de nuestras paredes, impactando nuestra ciudad y el mundo entero.',
    icon: <Globe size={22} className="text-church-gold-emphasis dark:text-amber-300" />,
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&q=80&w=800'
  }
];

export default function ChurchJourneySection() {
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const syncViewport = () => setIsCompactViewport(media.matches);
    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (isCompactViewport) return;

    const handleScroll = () => {
      if (!containerRef.current || !lineRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewHeight = window.innerHeight;
      
      // Calculate how much of the section has been scrolled
      const start = viewHeight / 2;
      const end = rect.height;
      
      let progress = 0;
      if (rect.top <= start) {
        progress = (start - rect.top) / end;
        progress = Math.max(0, Math.min(1, progress));
      }
      
      lineRef.current.style.height = `${progress * 100}%`;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // init
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isCompactViewport]);

  return (
    <section aria-labelledby="church-journey-title" className="relative overflow-hidden bg-slate-50 py-16 transition-colors duration-300 dark:bg-[#071330] sm:py-20 lg:py-24" ref={containerRef}>
      {/* Decorative blurred backgrounds */}
      <div aria-hidden="true" className="pointer-events-none absolute left-[-10%] top-1/3 h-[45%] w-[45%] rounded-full bg-amber-500/5 blur-[130px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-1/4 right-[-10%] h-[40%] w-[40%] rounded-full bg-blue-500/5 blur-[120px]" />

      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        <div className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center sm:mb-16 lg:mb-20">
          <span className="mb-4 inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-church-gold-emphasis dark:border-amber-900/30 dark:bg-amber-950/45 sm:mb-5">
            Nuestro Propósito
          </span>
          <h2 id="church-journey-title" className="mb-3 font-serif text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
            El Viaje de la Fe
          </h2>
          <p className="max-w-xl text-sm leading-6 text-slate-700 dark:text-slate-300 sm:text-base sm:leading-7">
            Acompáñanos en nuestro compromiso de glorificar a Dios, edificar Su iglesia y alcanzar al mundo.
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl">
          <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-0.5 -translate-x-1/2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 sm:left-7 lg:left-1/2 lg:w-1">
            <div 
              ref={lineRef}
              className={`gold-emphasis-line absolute top-0 w-full transition-[height] duration-100 ease-linear motion-reduce:transition-none ${isCompactViewport ? 'h-full' : ''}`}
              style={{ height: isCompactViewport ? '100%' : '0%', transformOrigin: 'top' }}
            />
          </div>

          <div className="space-y-10 sm:space-y-14 lg:space-y-20">
            {journeySteps.map((step, index) => {
              const isEven = index % 2 === 0;
              return <TimelineRow key={step.id} step={step} index={index} isEven={isEven} />;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// Separate subcomponent for clean in-view scroll animation
interface TimelineRowProps {
  step: Step;
  index: number;
  isEven: boolean;
}

const TimelineRow = ({ step, index, isEven }: TimelineRowProps) => {
  return (
    <article className="relative flex w-full flex-col items-center lg:flex-row">
      
      <div aria-hidden="true" className="absolute left-5 top-7 z-10 flex size-10 -translate-x-1/2 items-center justify-center rounded-full border-[3px] border-white bg-amber-50 shadow-md shadow-slate-900/10 dark:border-[#071330] dark:bg-slate-900 sm:left-7 sm:size-12 lg:left-1/2 lg:top-1/2 lg:size-14 lg:border-4">
        <div className="flex size-full items-center justify-center rounded-full bg-amber-100/70 dark:bg-amber-950/40">
          {step.icon}
        </div>
      </div>

      <div className={`w-full pl-14 sm:pl-20 lg:w-1/2 lg:pl-0 ${isEven ? 'lg:pr-24 lg:text-right' : 'lg:order-last lg:pl-24'}`}>
        <div className="rounded-[1.5rem] border border-slate-200/90 bg-white/90 p-5 shadow-lg shadow-slate-200/50 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-amber-600/30 hover:shadow-xl dark:border-white/10 dark:bg-slate-900/75 dark:shadow-blue-950/10 motion-reduce:transform-none motion-reduce:transition-none sm:rounded-3xl sm:p-7 lg:p-8">
          <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-church-gold-emphasis dark:text-amber-300 sm:mb-4 sm:text-[11px]">
            <span className="tabular-nums opacity-70">{String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true" className="h-px w-5 bg-current opacity-50" />
            {step.year}
          </span>
          <h3 className="mb-2 font-serif text-xl font-bold text-slate-900 dark:text-slate-100 sm:mb-3 sm:text-2xl lg:text-3xl">
            {step.title}
          </h3>
          <p className="text-sm font-medium leading-6 text-slate-700 dark:text-slate-300 sm:text-base sm:leading-7">
            {step.description}
          </p>
        </div>
      </div>

      <div className={`mt-3 w-full pl-14 sm:mt-4 sm:pl-20 lg:mt-0 lg:w-1/2 lg:pl-0 ${isEven ? 'lg:order-last lg:pl-24' : 'lg:pr-24'}`}>
        <div className="group relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 dark:border-white/10 dark:shadow-slate-950/25 sm:rounded-3xl lg:aspect-[4/3] motion-reduce:transition-none">
          <OptimizedMedia 
            src={step.image} 
            alt={`${step.year}: ${step.title}`}
            sizes="(max-width: 767px) calc(100vw - 5rem), (max-width: 1280px) 40vw, 560px"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none" />
        </div>
      </div>

    </article>
  );
};
