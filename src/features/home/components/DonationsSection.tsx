import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, HandHeart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import BlockRenderer from '../../../components/public/BlockRenderer';
import type { PageSection } from '../types';
import './donationsSection.css';

interface DonationsSectionProps {
  sectionData: PageSection;
}

export const DonationsSection = ({ sectionData }: DonationsSectionProps) => {
  const { title, subtitle, content_blocks } = sectionData;
  const prefersReducedMotion = useReducedMotion();
  const hasConfiguredContent = content_blocks && content_blocks.length > 0;

  return (
    <section className="home-donations" aria-labelledby="home-donations-title">
      <motion.div
        className="home-donations__panel"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.48, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="home-donations__content">
          <div className="home-donations__message">
            <span className="home-donations__eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              Generosidad que transforma
            </span>

            <h2 id="home-donations-title">{title || 'Apoya la Obra de Dios'}</h2>

            {subtitle && <p className="home-donations__description">{subtitle}</p>}

            {hasConfiguredContent && (
              <div className="home-donations__blocks">
                <BlockRenderer blocks={content_blocks} />
              </div>
            )}
          </div>

          <div className="home-donations__action">
            <HandHeart className="home-donations__watermark" strokeWidth={1} aria-hidden="true" />
            <div className="home-donations__action-content">
              <span className="home-donations__action-label">Una forma de amar en acción</span>
              <p>Tu generosidad se convierte en servicio, acompañamiento y esperanza.</p>
              <Link to="/donaciones" className="home-donations__button">
                <HandHeart size={20} strokeWidth={1.8} aria-hidden="true" />
                <span>Diezmos y ofrendas en línea</span>
                <ArrowUpRight className="home-donations__arrow" size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
