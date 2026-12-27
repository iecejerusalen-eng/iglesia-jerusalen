import { useState } from 'react';
import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import './welcomeEditorial.css';
import { Link } from 'react-router-dom';
import fachadaImage from '../../../assets/Jerusalén/Fachada Iglesia Jerusalén v03.webp';
import fachadaSmall from '../../../assets/Jerusalén/Fachada Iglesia Jerusalén v03-480.webp';
import fachadaMedium from '../../../assets/Jerusalén/Fachada Iglesia Jerusalén v03-800.webp';
import BlockRenderer from '../../../components/public/DeferredBlockRenderer';
import type { PageSection } from '../types';
interface PremiumHeroVisualProps {
  title?: PageSection['title'];
  subtitle?: PageSection['subtitle'];
  contentBlocks?: PageSection['content_blocks'];
  coverImage?: PageSection['cover_image_url'];
}

const DEFAULT_DESCRIPTION = 'Un lugar para encontrarte con Dios, crecer en comunidad y servir con propósito.';
const HERO_TITLE = 'Jerusalén, Posesión de Paz';

export const PremiumHeroVisual = ({ subtitle, contentBlocks, coverImage }: PremiumHeroVisualProps) => {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const requestedImage = coverImage || fachadaImage;
  const imageSource = failedImage === requestedImage ? fachadaImage : requestedImage;

  return (
    <section id="hero" aria-labelledby="hero-title" className="ij-welcome">
      <img className="ij-cover" src={imageSource} srcSet={imageSource === fachadaImage ? `${fachadaSmall} 480w, ${fachadaMedium} 800w, ${fachadaImage} 1448w` : undefined} sizes={imageSource === fachadaImage ? "100vw" : undefined} fetchPriority="high" decoding="async"
        alt={imageSource === fachadaImage ? 'Visualización de la fachada de Iglesia Jerusalén' : 'Imagen de portada de Iglesia Jerusalén'}
        onError={() => setFailedImage(requestedImage)} />
      <div className="ij-intro">
        <div className="ij-place"><MapPin size={15} aria-hidden="true" /> Milagro, Ecuador</div>
        <h1 id="hero-title" aria-label={HERO_TITLE} className="font-serif">
          Jerusalén,<br /><em>Posesión de Paz</em>
        </h1>
        <div className="ij-description">
          {contentBlocks?.length ? <BlockRenderer blocks={contentBlocks} /> : <p>{subtitle || DEFAULT_DESCRIPTION}</p>}
        </div>
        <div className="ij-actions">
          <Link to="/visita">Planifica tu visita <ArrowUpRight size={19} aria-hidden="true" /></Link>
          <a href="#schedules"><Clock3 size={17} aria-hidden="true" /> Ver horarios</a>
        </div>
      </div>
    </section>
  );
};
