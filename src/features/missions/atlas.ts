import type { Mission } from '../../types';
import type { EarthPoint } from '../home/components/earthScene';
import { CHURCH_LOCATION } from '../../components/map/churchLocation';

export type Destination = {
  id: string;
  title: string;
  region: string;
  coords?: EarthPoint;
  mission?: Mission;
  country?: string;
  page?: number;
  prayer?: string;
};
export const origin: Destination = {
  id: 'home',
  title: 'Iglesia Jerusalén',
  region: CHURCH_LOCATION.city,
  coords: CHURCH_LOCATION.coords,
};

// Natural Earth 1:110m, Admin 0 countries, LABEL_Y/X. Geographic labels only.
// https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson
// Page hints for the existing Joshua Project endpoint, verified by ISO2 before display.
function country(
  code: string,
  title: string,
  region: string,
  lat: number,
  lng: number,
  page: number,
  prayer: string,
): Destination {
  return { id: code, title, region, coords: { lat, lng }, country: code, page, prayer };
}
export const countries = [
  country(
    'EC',
    'Ecuador',
    'América del Sur',
    -1.259,
    -78.188,
    3,
    'Ora por las familias de tu comunidad y por quienes las acompañan cada semana.',
  ),
  country(
    'BR',
    'Brasil',
    'América del Sur',
    -12.099,
    -49.559,
    2,
    'Ora por las comunidades ribereñas y por quienes viajan para servirlas.',
  ),
  country(
    'CL',
    'Chile',
    'América del Sur',
    -38.152,
    -72.319,
    2,
    'Ora por quienes llevan compañía a las personas que viven lejos de sus familias.',
  ),
  country(
    'US',
    'Estados Unidos',
    'América del Norte',
    39.538,
    -97.483,
    10,
    'Ora por las iglesias que reciben a familias migrantes.',
  ),
  country(
    'CA',
    'Canadá',
    'América del Norte',
    60.324,
    -101.911,
    2,
    'Ora por los jóvenes que buscan una comunidad donde crecer en la fe.',
  ),
  country(
    'ES',
    'España',
    'Europa',
    40.091,
    -3.465,
    9,
    'Ora por los grupos que abren sus hogares para compartir la Palabra.',
  ),
  country(
    'EG',
    'Egipto',
    'África',
    26.186,
    29.446,
    3,
    'Ora por la convivencia pacífica entre vecinos de distintas creencias.',
  ),
  country(
    'KE',
    'Kenia',
    'África',
    0.549,
    37.908,
    5,
    'Ora por los docentes y por quienes acompañan a la niñez.',
  ),
  country(
    'ZA',
    'Sudáfrica',
    'África',
    -29.709,
    23.666,
    9,
    'Ora por quienes trabajan por la reconciliación en sus barrios.',
  ),
  country(
    'IN',
    'India',
    'Asia',
    22.687,
    79.358,
    5,
    'Ora por los equipos que traducen las Escrituras a las lenguas locales.',
  ),
  country(
    'JP',
    'Japón',
    'Asia',
    36.143,
    138.442,
    5,
    'Ora por las personas que viven solas y por quienes se acercan a escucharlas.',
  ),
  country(
    'AU',
    'Australia',
    'Oceanía',
    -24.13,
    134.05,
    1,
    'Ora por quienes sirven en zonas remotas y por sus familias.',
  ),
];
export function missionDestination(mission: Mission): Destination {
  const coordinate = (v: unknown) =>
    typeof v === 'number' || (typeof v === 'string' && v.trim()) ? Number(v) : NaN;
  const lat = coordinate(mission.metadata?.latitude),
    lng = coordinate(mission.metadata?.longitude);
  const coords = Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : undefined;
  return {
    id: mission.id,
    title: mission.title,
    region:
      mission.location ||
      [mission.city, mission.region, mission.country_code].filter(Boolean).join(', ') ||
      'Ubicación por confirmar',
    coords,
    mission,
  };
}
