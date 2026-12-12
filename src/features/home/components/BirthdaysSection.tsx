import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Gift, Heart, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { ecuadorDateKey } from '../../../utils/dateInEcuador';
import type { BirthdayMember, PageSection } from '../types';
import { homeMotion } from './homeExperience';
import './birthdayCelebration.css';

interface BirthdaysSectionProps {
  sectionData: PageSection;
  birthdayMembers: BirthdayMember[];
  loading?: boolean;
  error?: unknown;
}

function BirthdayPass({ member, index, today }: { member: BirthdayMember; index: number; today: string }) {
  const reducedMotion = useReducedMotion();
  const greetingId = useId();
  const name = `${member.first_name} ${member.last_name}`.trim() || 'Miembro de nuestra familia';
  const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join('');
  const [photoFailed, setPhotoFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [greeting, setGreeting] = useState(`¡Feliz cumpleaños, ${member.first_name.trim() || name}! Que Dios llene este nuevo año de vida de paz, esperanza y bendiciones. Con cariño, tu familia Jerusalén.`);
  const [copied, setCopied] = useState(false);
  const month = new Intl.DateTimeFormat('es-EC', { month: 'long' }).format(new Date(2024, member.birth_month - 1, member.birth_day));
  const isToday = today.slice(5) === `${String(member.birth_month).padStart(2, '0')}-${String(member.birth_day).padStart(2, '0')}`;

  const copyGreeting = async () => {
    try {
      await navigator.clipboard.writeText(greeting);
      setCopied(true);
      toast.success('Saludo copiado. Ya puedes compartirlo.');
    } catch {
      setCopied(false);
      toast.error('No se pudo copiar. Selecciona el saludo para copiarlo manualmente.');
    }
  };

  return (
    <motion.article className={`birthday-pass ${isToday ? 'birthday-pass--today' : ''}`}
      initial={false} whileInView={reducedMotion ? undefined : { opacity: [0.55, 1], y: [20, 0] }}
      viewport={homeMotion.viewport} transition={{ duration: homeMotion.reveal, delay: Math.min(index, 5) * homeMotion.stagger, ease: homeMotion.ease }}>
      <div className="birthday-pass__color-strip" aria-hidden="true" />
      <div className="birthday-pass__sheen" aria-hidden="true" />
      <div className="birthday-pass__topline">
        <span className="birthday-pass__occasion"><Gift size={15} aria-hidden="true" /> Un año más de vida</span>
        {isToday && <span className="birthday-pass__today"><Sparkles size={13} aria-hidden="true" /> ¡Es hoy!</span>}
      </div>
      <div className="birthday-pass__main">
        <div className="birthday-pass__date">
          <span>{String(member.birth_day).padStart(2, '0')}</span>
          <span>{month}</span>
        </div>
        <div className="birthday-pass__person">
          <div className="birthday-pass__portrait">
            {member.photo_url && !photoFailed ? <img src={member.photo_url} loading="lazy" width={88} height={88} alt="" onError={() => setPhotoFailed(true)} /> : <span aria-hidden="true">{initials}</span>}
            <Heart size={15} aria-hidden="true" className="birthday-pass__heart" />
          </div>
          <div className="birthday-pass__identity">
            <h3>{name}</h3>
            <p>{member.ministry_name || 'Familia Jerusalén'}</p>
          </div>
        </div>
      </div>
      {member.dedicated_verse && <p className="birthday-pass__verse">{member.dedicated_verse}</p>}
      <div className="birthday-pass__footer">
        <span>Celebramos tu vida</span>
        <button type="button" className="birthday-pass__prepare" aria-expanded={expanded} aria-controls={greetingId} onClick={() => setExpanded(value => !value)}>
          {expanded ? 'Cerrar saludo' : 'Preparar saludo'} <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {expanded && <motion.div id={greetingId} className="birthday-pass__greeting" initial={reducedMotion ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reducedMotion ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="birthday-pass__greeting-inner">
            <label htmlFor={`${greetingId}-text`}>Tu saludo para {member.first_name || name}</label>
            <textarea id={`${greetingId}-text`} rows={4} value={greeting} onChange={event => { setGreeting(event.target.value); setCopied(false); }} />
            <div className="birthday-pass__copy-row"><span>Edítalo y compártelo a tu manera.</span><button type="button" onClick={copyGreeting} disabled={!greeting.trim()}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}{copied ? 'Copiado' : 'Copiar saludo'}</button></div>
          </div>
        </motion.div>}
      </AnimatePresence>
    </motion.article>
  );
}

export const BirthdaysSection = ({ sectionData, birthdayMembers, loading = false, error }: BirthdaysSectionProps) => {
  const today = ecuadorDateKey();
  return (
    <section className="birthday-celebration" aria-labelledby="weekly-birthdays-title" aria-busy={loading}>
      <div className="birthday-celebration__glow" aria-hidden="true" />
      <div className="birthday-celebration__container">
        <header className="birthday-celebration__header">
          <div><span className="birthday-celebration__eyebrow"><Sparkles size={15} aria-hidden="true" /> Celebración congregacional</span><h2 id="weekly-birthdays-title">{sectionData.title || 'Cumpleaños de la semana'}</h2><p>{sectionData.subtitle || 'Hay vidas que hacen nuestra familia más especial. Esta semana celebramos las suyas.'}</p></div>
          <div className="birthday-celebration__seal" aria-hidden="true"><div><Gift size={30} strokeWidth={1.4} /><span>Celebramos<br />juntos</span></div></div>
        </header>
        {loading ? <div className="birthday-celebration__state" role="status"><Gift size={25} aria-hidden="true" /><p>Cargando los cumpleaños de esta semana…</p></div>
          : error ? <div className="birthday-celebration__state" role="status"><p>No se pudieron cargar los cumpleaños. Vuelve a intentarlo más tarde.</p></div>
          : birthdayMembers.length === 0 ? <div className="birthday-celebration__state"><Heart size={25} aria-hidden="true" /><p>No hay cumpleaños publicados para esta semana.</p></div>
          : <div className={`birthday-celebration__grid ${birthdayMembers.length === 1 ? 'birthday-celebration__grid--single' : ''}`}>{birthdayMembers.map((member, index) => <BirthdayPass key={member.id} member={member} index={index} today={today} />)}</div>}
      </div>
    </section>
  );
};
