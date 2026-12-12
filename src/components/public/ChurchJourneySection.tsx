import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, BookOpen, Heart, Users, Globe } from 'lucide-react';
import OptimizedMedia from '../common/OptimizedMedia';
import { JourneyFocusText } from '../../features/home/components/JourneyFocusText';
import { JourneyFadeContent } from '../../features/home/components/JourneyFadeContent';
import { homeEyebrow, homeMotion } from '../../features/home/components/homeExperience';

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
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="church-journey-title" className="relative overflow-hidden bg-[#f6f5f0] py-20 text-slate-900 dark:bg-[#08142c] dark:text-white sm:py-24 lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_5%,rgba(199,157,63,0.14),transparent_36%),radial-gradient(ellipse_at_0%_70%,rgba(30,58,138,0.08),transparent_40%)] dark:bg-[radial-gradient(ellipse_at_85%_5%,rgba(199,157,63,0.1),transparent_36%),radial-gradient(ellipse_at_0%_70%,rgba(59,130,246,0.1),transparent_40%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-12 grid gap-7 border-b border-slate-900/10 pb-10 dark:border-white/15 md:mb-20 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-3xl">
            <p className="mb-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-church-gold-emphasis"><span aria-hidden="true" className="h-px w-9 bg-current" /> Nuestro propósito</p>
            <h2 id="church-journey-title" className="font-serif text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-7xl">El Viaje <span className="text-church-gold-gradient">de la Fe</span></h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-700 dark:text-slate-300 sm:text-lg sm:leading-8">Acompáñanos en nuestro compromiso de glorificar a Dios, edificar Su iglesia y alcanzar al mundo.</p>
          </div>
          <div aria-hidden="true" className="hidden items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 md:flex"><span>Un camino compartido</span><span className="flex size-11 items-center justify-center rounded-full border border-current/25"><ArrowDown size={17} /></span></div>
        </header>

        <div className="relative space-y-10 sm:space-y-14 lg:space-y-20">
          <div aria-hidden="true" className="pointer-events-none absolute bottom-12 left-4 top-12 w-px bg-gradient-to-b from-transparent via-amber-600/35 to-transparent dark:via-amber-300/30 lg:left-1/2" />
          {journeySteps.map((step, index) => (
            <article key={step.id} className="group relative grid items-center gap-5 pl-8 sm:gap-7 lg:grid-cols-2 lg:gap-16 lg:pl-0">
              <span aria-hidden="true" className="absolute left-4 top-8 z-10 size-2.5 -translate-x-1/2 rounded-full border-2 border-[#f6f5f0] bg-amber-600 ring-4 ring-amber-500/15 dark:border-[#08142c] dark:bg-amber-300 lg:left-1/2" />
              <div className={`relative overflow-hidden rounded-[1.5rem] bg-slate-200 shadow-xl shadow-slate-900/10 dark:bg-slate-800 dark:shadow-black/20 sm:rounded-[2rem] ${index % 2 ? 'lg:order-2' : ''}`}>
                <JourneyFadeContent>
                  <OptimizedMedia src={step.image} alt="" sizes="(max-width: 1023px) 100vw, 50vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none" />
                </JourneyFadeContent>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/5 to-transparent" />
                <div aria-hidden="true" className="absolute bottom-5 left-5 flex items-center gap-3 text-white sm:bottom-7 sm:left-7"><span className="flex size-11 items-center justify-center rounded-full border border-white/40 bg-slate-950/30 backdrop-blur-sm">{step.icon}</span><span className="text-xs font-bold uppercase tracking-[0.22em]">{step.year}</span></div>
                <span className="absolute left-5 top-5 rounded-full bg-slate-950/65 px-3 py-1 text-[10px] font-semibold text-white sm:left-7 sm:top-7">Imagen ilustrativa</span>
                <span aria-hidden="true" className="absolute right-5 top-4 font-serif text-5xl text-white/75 sm:right-7 sm:top-5 sm:text-6xl">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <motion.div initial={false} whileInView={reduceMotion ? undefined : { y: [18, 0], opacity: [0.65, 1] }} viewport={homeMotion.viewport} transition={{ duration: homeMotion.reveal, ease: homeMotion.ease }} className={`relative py-2 sm:py-4 ${index % 2 ? 'lg:order-1 lg:pl-8' : 'lg:pr-8'}`}>
                <div className={`mb-5 flex items-center gap-3 ${homeEyebrow}`}><span>{String(index + 1).padStart(2, '0')}</span><span aria-hidden="true" className="h-px w-10 bg-current opacity-60" />{step.year}</div>
                <h3 className="max-w-lg font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl"><JourneyFocusText text={step.title} /></h3>
                <p className="mt-4 max-w-lg text-base leading-7 text-slate-700 dark:text-slate-300 sm:mt-6 sm:text-lg sm:leading-8">{step.description}</p>
                <motion.div aria-hidden="true" initial={false} whileInView={reduceMotion ? undefined : { scaleX: [0.3, 1] }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.15 }} className="mt-7 h-px w-full max-w-[8rem] origin-left bg-gradient-to-r from-amber-600/70 to-transparent" />
              </motion.div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
