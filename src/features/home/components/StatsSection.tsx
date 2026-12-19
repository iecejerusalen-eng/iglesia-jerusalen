import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, UsersRound, Droplets, House, Sprout, Sunrise } from 'lucide-react';
import { useInView } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';
import './communityStats.css';

interface StatsProps {
  stats: { members: number; baptized: number; cells: number; kids: number; youth: number };
  isLoading?: boolean;
}

const metrics = [
  { key: 'members', label: 'Miembros en la familia', caption: 'Pertenecer', icon: UsersRound },
  { key: 'baptized', label: 'Creyentes bautizados', caption: 'Creer', icon: Droplets },
  { key: 'cells', label: 'Grupos familiares', caption: 'Compartir', icon: House },
  { key: 'kids', label: 'Niños en comunidad', caption: 'Acompañar', icon: Sprout },
  { key: 'youth', label: 'Jóvenes en comunidad', caption: 'Crecer', icon: Sunrise },
] as const;

export const StatsSection = ({ stats, isLoading = false }: StatsProps) => {
  const panel = useRef<HTMLDivElement>(null);
  const visible = useInView(panel, { once: true, amount: 0.15 });
  const hasPublishedStats = Object.values(stats).some(value => value > 0);
  return (
    <section aria-labelledby="community-stats-heading" className="community-stats">
      <div ref={panel} className="community-stats__panel" data-visible={visible}>
        <header className="community-stats__header">
          <img src="/images/cuadrangular/manos-acompanamiento.webp" alt="Dos personas se toman de las manos en señal de apoyo"
            width="1122" height="555" loading="lazy" decoding="async" />
          <div className="community-stats__intro">
            <p><Heart size={16} aria-hidden="true" /> Una familia en la fe</p>
            <h2 id="community-stats-heading">Cada vida <span>cuenta.</span></h2>
            <p>En nuestra familia también hay un lugar para ti.</p>
            <Link to="/visita" className="community-stats__link">Ven a conocernos <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </header>

        {isLoading ? <div className="community-stats__loading" role="status" aria-label="Cargando cifras de la comunidad">
          {metrics.map(metric => <div key={metric.key} className="community-stats__skeleton"><span /><span /></div>)}
        </div> : hasPublishedStats ? <dl className="community-stats__metrics" aria-label="Nuestra comunidad en cifras">
          {metrics.map((metric, index) => <AnimatedCounter key={metric.key} value={stats[metric.key]} text={metric.label} caption={metric.caption} icon={metric.icon} index={index} />)}
        </dl> : null}
      </div>
    </section>
  );
};
