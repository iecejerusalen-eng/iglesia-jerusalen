import { describe, expect, it } from 'vitest';
import type { Mission } from '../../types';
import { countries, missionDestination } from './atlas';

const example: Mission = {
  id: 'local', title: 'Prueba', status: 'active', description: null, location: null,
  goal_amount: null, current_amount: null, image_url: null, start_date: null,
  end_date: null, created_at: '', updated_at: '',
};

describe('Atlas de Misiones', () => {
  it('conserva el proyecto sin inventar un punto cuando faltan coordenadas públicas', () => {
    const cases: Mission['metadata'][] = [{}, { latitude: '', longitude: 1 }, { latitude: 91, longitude: 2 },
      { latitude: 0, longitude: -181 }, { latitude: true, longitude: 12 }];
    for (const metadata of cases) {
      const item = missionDestination({ ...example, metadata });
      expect(item.title).toBe('Prueba');
      expect(item.coords).toBeUndefined();
    }
  });
  it('incluye coordenadas válidas sobre el ecuador o el meridiano cero', () => {
    expect(missionDestination({ ...example, metadata: { latitude: 0, longitude: '-79.6' } }).coords)
      .toEqual({ lat: 0, lng: -79.6 });
  });
  it('separa los países de oración de los proyectos de la iglesia', () => {
    expect(new Set(countries.map(item => item.country)).size).toBe(countries.length);
    expect(countries.every(item => item.coords && item.prayer && !item.mission)).toBe(true);
  });
});
