import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { NumberTicker } from '../../../components/ui/magicui/number-ticker';

const formatter = new Intl.NumberFormat('es-EC');

export const AnimatedCounter = ({ value, suffix = '', text, caption, icon: Icon, index = 0 }: {
  value: number; suffix?: string; text: string; caption?: string; icon?: LucideIcon; index?: number;
}) => {
  const reducedMotion = useReducedMotion();
  const formatted = formatter.format(value);

  const style: CSSProperties & { '--stat-max-size': string } = { '--stat-max-size': Math.min(88, 220 / (formatted.length + suffix.length)) + 'px' };

  return <motion.div className="community-metric" style={style}
    initial={reducedMotion ? false : { opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: reducedMotion ? 0 : 0.65, delay: reducedMotion ? 0 : index * 0.075, ease: [0.16, 1, 0.3, 1] }}>
    <div className="community-metric__meta" aria-hidden="true">
      {Icon && <Icon size={21} strokeWidth={1.5} />}
      <span>{caption}</span><span className="community-metric__index">{String(index + 1).padStart(2, '0')}</span>
    </div>
    <dt className="community-metric__label">{text}</dt>
    <dd className="community-metric__value">
      <span aria-hidden="true"><NumberTicker value={value} delay={reducedMotion ? 0 : index * 0.09} />{suffix}</span>
      <span className="sr-only">{formatted}{suffix}</span>
    </dd>
    <span className="community-metric__line" aria-hidden="true" />
  </motion.div>;
};
