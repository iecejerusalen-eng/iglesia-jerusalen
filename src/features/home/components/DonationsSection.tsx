import { ArrowUpRight, HandHeart } from 'lucide-react';
import { Link } from 'react-router-dom';
import BlockRenderer from '../../../components/public/BlockRenderer';
import type { PageSection } from '../types';
import './donationsSection.css';

interface DonationsSectionProps {
  sectionData: PageSection;
}

export const DonationsSection = ({ sectionData }: DonationsSectionProps) => {
  const { title, subtitle, content_blocks } = sectionData;

  return (
    <section className="home-donations" aria-labelledby="home-donations-title">
      <div className="home-donations__panel">
        <img src="/images/cuadrangular/generosidad-cristal.webp" width="1921" height="819"
          loading="lazy" decoding="async" alt="Un corazón de cristal entre dos manos" />
        <div className="home-donations__content">
          <div className="home-donations__eyebrow">
            <HandHeart size={19} aria-hidden="true" />
            Generosidad que transforma
          </div>
          <h2 id="home-donations-title">{title || 'Apoya la Obra de Dios'}</h2>
          {subtitle && <p>{subtitle}</p>}
          {!!content_blocks?.length && (
            <div className="home-donations__blocks">
              <BlockRenderer blocks={content_blocks} />
            </div>
          )}
          <Link to="/donaciones" className="home-donations__button">
            Diezmos y ofrendas en línea
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
