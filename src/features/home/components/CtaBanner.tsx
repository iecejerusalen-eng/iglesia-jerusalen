import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';
import './visitInvitation.css';

export const CtaBanner = () => (
  <section className="visit-invitation" id="primera-visita" aria-labelledby="visit-invitation-title">
    <img
      src="/images/cuadrangular/interior-auditorio-iglesia-jerusalen-milagro.webp"
      width="1280" height="720" loading="lazy" decoding="async"
      alt="Interior de Iglesia Jerusalén en Milagro, con el pasillo central frente al púlpito"
    />
    <div className="visit-invitation__glass">
      <div>
        <p className="visit-invitation__place"><MapPin size={15} aria-hidden="true" />{CHURCH_LOCATION.city}</p>
        <h2 id="visit-invitation-title" className="font-serif">¿Nos visitas <em>este domingo?</em></h2>
        <p>Ven solo o en familia. Nos encantará conocerte y adorar juntos al Señor.</p>
      </div>
      <div className="visit-invitation__actions">
        <Link to="/visita">Planifica tu visita <ArrowUpRight size={19} aria-hidden="true" /></Link>
        <a href={CHURCH_LOCATION.googleMapsUrl} target="_blank" rel="noopener noreferrer">
          Cómo llegar <span className="sr-only">en Google Maps, abre en otra pestaña</span>
        </a>
      </div>
    </div>
  </section>
);
