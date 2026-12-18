import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';
import './visitInvitation.css';

export const CtaBanner = () => (
  <section className="visit-invitation" id="primera-visita" aria-labelledby="visit-invitation-title">
    <img
      src="/images/cuadrangular/domingo-congregacion-ia.webp"
      width="1923" height="818" loading="lazy" decoding="async"
      alt="Congregación de pie durante la alabanza en el auditorio"
    />
    <small>Recreación con IA</small>
    <div className="visit-invitation__glass">
      <div>
        <p className="visit-invitation__place"><MapPin size={15} aria-hidden="true" />{CHURCH_LOCATION.city}</p>
        <h2 id="visit-invitation-title">¿Nos visitas <em>este domingo?</em></h2>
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
