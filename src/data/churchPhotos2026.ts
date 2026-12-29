// Catálogo central tipado de fotografías reales 2026 de Iglesia Jerusalén.
// Total verificado: 400 fotografías WebP en 20 categorías.
// Originales preservados en LOCAL/08_Imagenes/Fotos_2026/<slug>/ (excluidos de Git).
// Alojamiento optimizado en Cloudinary CDN (cloud: degrlmvsq, transformación f_auto,q_auto).
// El catálogo completo de 400 fotos se sirve bajo demanda desde /data/galeria-2026.json.

import type { GalleryImage } from '../components/public/ImageGallerySection';

export type EventPhotoGroup =
  | 'all'
  | 'aniversarios'
  | 'retiros-vigilias'
  | 'familia'
  | 'cadetes-ninez'
  | 'adoracion-misiones';

export interface ChurchPhoto2026 {
  id: string;
  url: string;
  category: string;
  categorySlug: string;
  eventGroup: Exclude<EventPhotoGroup, 'all'>;
  title: string;
  caption: string;
  alt: string;
  dateLabel: string;
  ministryKeys: string[];
  tags: string[];
  width: number;
  height: number;
  featured: boolean;
}

export interface ChurchPhotoCategory2026 {
  slug: string;
  label: string;
  shortLabel: string;
  eventGroup: Exclude<EventPhotoGroup, 'all'>;
  dateLabel: string;
  count: number;
  coverUrl: string;
}

export interface FullGalleryPayload2026 {
  generatedAt: string;
  totalPhotos: number;
  totalCategories: number;
  categories: ChurchPhotoCategory2026[];
  photos: ChurchPhoto2026[];
}

export const TOTAL_PHOTOS_2026 = 400;

export const EVENT_PHOTO_GROUPS: Array<{ id: EventPhotoGroup; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'aniversarios', label: 'Aniversarios' },
  { id: 'retiros-vigilias', label: 'Retiros y Vigilias' },
  { id: 'familia', label: 'Familia y Comunidad' },
  { id: 'cadetes-ninez', label: 'Cadetes y Niñez' },
  { id: 'adoracion-misiones', label: 'Adoración y Misiones' },
];

export const CHURCH_PHOTO_CATEGORIES_2026: ChurchPhotoCategory2026[] = [
  {
    "slug": "aniversario",
    "label": "65.º Aniversario",
    "shortLabel": "Aniversario 65",
    "eventGroup": "aniversarios",
    "dateLabel": "Octubre 2026",
    "count": 30,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-01.webp"
  },
  {
    "slug": "fin-de-ano",
    "label": "Retrospectiva 2026",
    "shortLabel": "Resumen 2026",
    "eventGroup": "familia",
    "dateLabel": "2026",
    "count": 24,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-04.webp"
  },
  {
    "slug": "aniversario-caballeros",
    "label": "Aniversario de Caballeros",
    "shortLabel": "Caballeros",
    "eventGroup": "aniversarios",
    "dateLabel": "2026",
    "count": 16,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-02.webp"
  },
  {
    "slug": "aniversario-damas",
    "label": "Aniversario de Damas",
    "shortLabel": "Damas",
    "eventGroup": "aniversarios",
    "dateLabel": "2026",
    "count": 18,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517682/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-05.webp"
  },
  {
    "slug": "aniversario-evangelismo-misiones",
    "label": "Aniversario de Evangelismo y Misiones",
    "shortLabel": "Evangelismo y Misiones",
    "eventGroup": "adoracion-misiones",
    "dateLabel": "2026",
    "count": 22,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-03.webp"
  },
  {
    "slug": "aniversario-jovenes",
    "label": "Aniversario de Jóvenes",
    "shortLabel": "Aniv. Jóvenes",
    "eventGroup": "aniversarios",
    "dateLabel": "2026",
    "count": 22,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-01.webp"
  },
  {
    "slug": "ascenso-cadetes",
    "label": "Ascenso de Cadetes",
    "shortLabel": "Ascenso Cadetes",
    "eventGroup": "cadetes-ninez",
    "dateLabel": "2026",
    "count": 22,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-06.webp"
  },
  {
    "slug": "boda-erickson-roxana",
    "label": "Boda Erickson y Roxana",
    "shortLabel": "Boda E & R",
    "eventGroup": "familia",
    "dateLabel": "2026",
    "count": 14,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-03.webp"
  },
  {
    "slug": "cena-navidena",
    "label": "Cena Navideña",
    "shortLabel": "Cena Navideña",
    "eventGroup": "familia",
    "dateLabel": "Diciembre 2026",
    "count": 20,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-05.webp"
  },
  {
    "slug": "confraternidad-familiar",
    "label": "Confraternidad Familiar",
    "shortLabel": "Confraternidad",
    "eventGroup": "familia",
    "dateLabel": "2026",
    "count": 22,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517691/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-01.webp"
  },
  {
    "slug": "desfile-biblia",
    "label": "Desfile de la Biblia",
    "shortLabel": "Desfile de la Biblia",
    "eventGroup": "familia",
    "dateLabel": "Septiembre 2026",
    "count": 22,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517693/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-01.webp"
  },
  {
    "slug": "adulto-mayor",
    "label": "Día del Adulto Mayor",
    "shortLabel": "Adulto Mayor",
    "eventGroup": "familia",
    "dateLabel": "2026",
    "count": 10,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-01.webp"
  },
  {
    "slug": "escuela-biblica-vacacional",
    "label": "Escuela Bíblica Vacacional",
    "shortLabel": "EBV 2026",
    "eventGroup": "cadetes-ninez",
    "dateLabel": "2026",
    "count": 22,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517696/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-04.webp"
  },
  {
    "slug": "graduacion-cadetes",
    "label": "Graduación de Cadetes",
    "shortLabel": "Graduación Cadetes",
    "eventGroup": "cadetes-ninez",
    "dateLabel": "2026",
    "count": 20,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-04.webp"
  },
  {
    "slug": "jovenes",
    "label": "Ministerio de Jóvenes",
    "shortLabel": "Jóvenes",
    "eventGroup": "aniversarios",
    "dateLabel": "2026",
    "count": 20,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517700/iglesia-jerusalen/galeria-2026/jovenes/jovenes-07.webp"
  },
  {
    "slug": "misiones-bucay",
    "label": "Misiones Bucay",
    "shortLabel": "Misiones Bucay",
    "eventGroup": "adoracion-misiones",
    "dateLabel": "2026",
    "count": 20,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-01.webp"
  },
  {
    "slug": "noche-alabanza",
    "label": "Noche de Alabanza",
    "shortLabel": "Noche de Alabanza",
    "eventGroup": "adoracion-misiones",
    "dateLabel": "2026",
    "count": 20,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517702/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-01.webp"
  },
  {
    "slug": "retiro-lideres",
    "label": "Retiro de Líderes",
    "shortLabel": "Retiro de Líderes",
    "eventGroup": "retiros-vigilias",
    "dateLabel": "2026",
    "count": 20,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-01.webp"
  },
  {
    "slug": "viernes-santo",
    "label": "Viernes Santo",
    "shortLabel": "Viernes Santo",
    "eventGroup": "retiros-vigilias",
    "dateLabel": "Abril 2026",
    "count": 18,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517706/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-06.webp"
  },
  {
    "slug": "vigilia-febrero",
    "label": "Vigilia de Febrero",
    "shortLabel": "Vigilia Febrero",
    "eventGroup": "retiros-vigilias",
    "dateLabel": "Febrero 2026",
    "count": 18,
    "coverUrl": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-11.webp"
  }
];

// Selección base síncrona (126 fotos) para portadas, fallbacks instantáneos y vistas iniciales ligeras.
export const CHURCH_PHOTOS_2026: ChurchPhoto2026[] = [
  {
    "id": "foto-2026-aniversario-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-01.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 1",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 1)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-02.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 2",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 2)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-03.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 3",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 3)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-04.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 4",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 4)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 516,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-05.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 5",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 5)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 944,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-06.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 6",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 6)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-07",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517676/iglesia-jerusalen/galeria-2026/aniversario/aniversario-07.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 7",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 7)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 7",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-08",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517675/iglesia-jerusalen/galeria-2026/aniversario/aniversario-08.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 8",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 8)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 8",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-09",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517676/iglesia-jerusalen/galeria-2026/aniversario/aniversario-09.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 9",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 9)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 9",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-10",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517676/iglesia-jerusalen/galeria-2026/aniversario/aniversario-10.webp",
    "category": "65.º Aniversario",
    "categorySlug": "aniversario",
    "eventGroup": "aniversarios",
    "title": "65.º Aniversario · 10",
    "caption": "Celebración del 65.º aniversario de Iglesia Jerusalén en Milagro. (Foto 10)",
    "alt": "65.º Aniversario en Iglesia Jerusalén, 2026 — fotografía 10",
    "dateLabel": "Octubre 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "aniversario"
    ],
    "tags": [
      "aniversario",
      "65",
      "iglesia",
      "celebracion",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-fin-de-ano-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-01.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 1",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 1)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-fin-de-ano-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-02.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 2",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 2)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-fin-de-ano-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-03.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 3",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 3)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-fin-de-ano-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-04.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 4",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 4)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-fin-de-ano-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-05.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 5",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 5)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-fin-de-ano-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-06.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 6",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 6)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-fin-de-ano-07",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517678/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-07.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 7",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 7)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 7",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-fin-de-ano-08",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517679/iglesia-jerusalen/galeria-2026/fin-de-ano/fin-de-ano-08.webp",
    "category": "Retrospectiva 2026",
    "categorySlug": "fin-de-ano",
    "eventGroup": "familia",
    "title": "Retrospectiva 2026 · 8",
    "caption": "Momentos inolvidables vividos en comunidad durante el año 2026. (Foto 8)",
    "alt": "Retrospectiva 2026 en Iglesia Jerusalén, 2026 — fotografía 8",
    "dateLabel": "2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "familia",
      "comunidad"
    ],
    "tags": [
      "2026",
      "resumen",
      "fin de ano",
      "comunidad",
      "iglesia"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-caballeros-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-01.webp",
    "category": "Aniversario de Caballeros",
    "categorySlug": "aniversario-caballeros",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Caballeros · 1",
    "caption": "Celebración del aniversario del ministerio de Caballeros. (Foto 1)",
    "alt": "Aniversario de Caballeros en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "caballeros",
      "varones",
      "hombres"
    ],
    "tags": [
      "caballeros",
      "varones",
      "aniversario",
      "comunion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-caballeros-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-02.webp",
    "category": "Aniversario de Caballeros",
    "categorySlug": "aniversario-caballeros",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Caballeros · 2",
    "caption": "Celebración del aniversario del ministerio de Caballeros. (Foto 2)",
    "alt": "Aniversario de Caballeros en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "caballeros",
      "varones",
      "hombres"
    ],
    "tags": [
      "caballeros",
      "varones",
      "aniversario",
      "comunion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-caballeros-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-03.webp",
    "category": "Aniversario de Caballeros",
    "categorySlug": "aniversario-caballeros",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Caballeros · 3",
    "caption": "Celebración del aniversario del ministerio de Caballeros. (Foto 3)",
    "alt": "Aniversario de Caballeros en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "caballeros",
      "varones",
      "hombres"
    ],
    "tags": [
      "caballeros",
      "varones",
      "aniversario",
      "comunion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-caballeros-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-04.webp",
    "category": "Aniversario de Caballeros",
    "categorySlug": "aniversario-caballeros",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Caballeros · 4",
    "caption": "Celebración del aniversario del ministerio de Caballeros. (Foto 4)",
    "alt": "Aniversario de Caballeros en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "caballeros",
      "varones",
      "hombres"
    ],
    "tags": [
      "caballeros",
      "varones",
      "aniversario",
      "comunion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-caballeros-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-05.webp",
    "category": "Aniversario de Caballeros",
    "categorySlug": "aniversario-caballeros",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Caballeros · 5",
    "caption": "Celebración del aniversario del ministerio de Caballeros. (Foto 5)",
    "alt": "Aniversario de Caballeros en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "caballeros",
      "varones",
      "hombres"
    ],
    "tags": [
      "caballeros",
      "varones",
      "aniversario",
      "comunion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-caballeros-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517680/iglesia-jerusalen/galeria-2026/aniversario-caballeros/aniversario-caballeros-06.webp",
    "category": "Aniversario de Caballeros",
    "categorySlug": "aniversario-caballeros",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Caballeros · 6",
    "caption": "Celebración del aniversario del ministerio de Caballeros. (Foto 6)",
    "alt": "Aniversario de Caballeros en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "caballeros",
      "varones",
      "hombres"
    ],
    "tags": [
      "caballeros",
      "varones",
      "aniversario",
      "comunion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-damas-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517681/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-01.webp",
    "category": "Aniversario de Damas",
    "categorySlug": "aniversario-damas",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Damas · 1",
    "caption": "Encuentro especial por el aniversario del ministerio de Damas. (Foto 1)",
    "alt": "Aniversario de Damas en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "damas",
      "mujeres",
      "senoras"
    ],
    "tags": [
      "damas",
      "mujeres",
      "aniversario",
      "fe"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-damas-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517681/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-02.webp",
    "category": "Aniversario de Damas",
    "categorySlug": "aniversario-damas",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Damas · 2",
    "caption": "Encuentro especial por el aniversario del ministerio de Damas. (Foto 2)",
    "alt": "Aniversario de Damas en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "damas",
      "mujeres",
      "senoras"
    ],
    "tags": [
      "damas",
      "mujeres",
      "aniversario",
      "fe"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-damas-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517681/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-03.webp",
    "category": "Aniversario de Damas",
    "categorySlug": "aniversario-damas",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Damas · 3",
    "caption": "Encuentro especial por el aniversario del ministerio de Damas. (Foto 3)",
    "alt": "Aniversario de Damas en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "damas",
      "mujeres",
      "senoras"
    ],
    "tags": [
      "damas",
      "mujeres",
      "aniversario",
      "fe"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-damas-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517681/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-04.webp",
    "category": "Aniversario de Damas",
    "categorySlug": "aniversario-damas",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Damas · 4",
    "caption": "Encuentro especial por el aniversario del ministerio de Damas. (Foto 4)",
    "alt": "Aniversario de Damas en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "damas",
      "mujeres",
      "senoras"
    ],
    "tags": [
      "damas",
      "mujeres",
      "aniversario",
      "fe"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-damas-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517682/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-05.webp",
    "category": "Aniversario de Damas",
    "categorySlug": "aniversario-damas",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Damas · 5",
    "caption": "Encuentro especial por el aniversario del ministerio de Damas. (Foto 5)",
    "alt": "Aniversario de Damas en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "damas",
      "mujeres",
      "senoras"
    ],
    "tags": [
      "damas",
      "mujeres",
      "aniversario",
      "fe"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-damas-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517682/iglesia-jerusalen/galeria-2026/aniversario-damas/aniversario-damas-06.webp",
    "category": "Aniversario de Damas",
    "categorySlug": "aniversario-damas",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Damas · 6",
    "caption": "Encuentro especial por el aniversario del ministerio de Damas. (Foto 6)",
    "alt": "Aniversario de Damas en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "damas",
      "mujeres",
      "senoras"
    ],
    "tags": [
      "damas",
      "mujeres",
      "aniversario",
      "fe"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-evangelismo-misiones-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-01.webp",
    "category": "Aniversario de Evangelismo y Misiones",
    "categorySlug": "aniversario-evangelismo-misiones",
    "eventGroup": "adoracion-misiones",
    "title": "Aniversario de Evangelismo y Misiones · 1",
    "caption": "Aniversario del departamento de Evangelismo y Misiones. (Foto 1)",
    "alt": "Aniversario de Evangelismo y Misiones en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "evangelismo",
      "misiones",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "evangelismo",
      "misiones",
      "aniversario",
      "alcance"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-evangelismo-misiones-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-02.webp",
    "category": "Aniversario de Evangelismo y Misiones",
    "categorySlug": "aniversario-evangelismo-misiones",
    "eventGroup": "adoracion-misiones",
    "title": "Aniversario de Evangelismo y Misiones · 2",
    "caption": "Aniversario del departamento de Evangelismo y Misiones. (Foto 2)",
    "alt": "Aniversario de Evangelismo y Misiones en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "evangelismo",
      "misiones",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "evangelismo",
      "misiones",
      "aniversario",
      "alcance"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-evangelismo-misiones-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-03.webp",
    "category": "Aniversario de Evangelismo y Misiones",
    "categorySlug": "aniversario-evangelismo-misiones",
    "eventGroup": "adoracion-misiones",
    "title": "Aniversario de Evangelismo y Misiones · 3",
    "caption": "Aniversario del departamento de Evangelismo y Misiones. (Foto 3)",
    "alt": "Aniversario de Evangelismo y Misiones en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "evangelismo",
      "misiones",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "evangelismo",
      "misiones",
      "aniversario",
      "alcance"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-evangelismo-misiones-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-04.webp",
    "category": "Aniversario de Evangelismo y Misiones",
    "categorySlug": "aniversario-evangelismo-misiones",
    "eventGroup": "adoracion-misiones",
    "title": "Aniversario de Evangelismo y Misiones · 4",
    "caption": "Aniversario del departamento de Evangelismo y Misiones. (Foto 4)",
    "alt": "Aniversario de Evangelismo y Misiones en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "evangelismo",
      "misiones",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "evangelismo",
      "misiones",
      "aniversario",
      "alcance"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-evangelismo-misiones-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-05.webp",
    "category": "Aniversario de Evangelismo y Misiones",
    "categorySlug": "aniversario-evangelismo-misiones",
    "eventGroup": "adoracion-misiones",
    "title": "Aniversario de Evangelismo y Misiones · 5",
    "caption": "Aniversario del departamento de Evangelismo y Misiones. (Foto 5)",
    "alt": "Aniversario de Evangelismo y Misiones en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "evangelismo",
      "misiones",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "evangelismo",
      "misiones",
      "aniversario",
      "alcance"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-evangelismo-misiones-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517683/iglesia-jerusalen/galeria-2026/aniversario-evangelismo-misiones/aniversario-evangelismo-misiones-06.webp",
    "category": "Aniversario de Evangelismo y Misiones",
    "categorySlug": "aniversario-evangelismo-misiones",
    "eventGroup": "adoracion-misiones",
    "title": "Aniversario de Evangelismo y Misiones · 6",
    "caption": "Aniversario del departamento de Evangelismo y Misiones. (Foto 6)",
    "alt": "Aniversario de Evangelismo y Misiones en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "evangelismo",
      "misiones",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "evangelismo",
      "misiones",
      "aniversario",
      "alcance"
    ],
    "width": 1400,
    "height": 909,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-jovenes-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-01.webp",
    "category": "Aniversario de Jóvenes",
    "categorySlug": "aniversario-jovenes",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Jóvenes · 1",
    "caption": "Celebración del aniversario del ministerio de Jóvenes. (Foto 1)",
    "alt": "Aniversario de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "juventud",
      "aniversario",
      "alabanza"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-jovenes-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-02.webp",
    "category": "Aniversario de Jóvenes",
    "categorySlug": "aniversario-jovenes",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Jóvenes · 2",
    "caption": "Celebración del aniversario del ministerio de Jóvenes. (Foto 2)",
    "alt": "Aniversario de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "juventud",
      "aniversario",
      "alabanza"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-jovenes-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-03.webp",
    "category": "Aniversario de Jóvenes",
    "categorySlug": "aniversario-jovenes",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Jóvenes · 3",
    "caption": "Celebración del aniversario del ministerio de Jóvenes. (Foto 3)",
    "alt": "Aniversario de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "juventud",
      "aniversario",
      "alabanza"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-aniversario-jovenes-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-04.webp",
    "category": "Aniversario de Jóvenes",
    "categorySlug": "aniversario-jovenes",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Jóvenes · 4",
    "caption": "Celebración del aniversario del ministerio de Jóvenes. (Foto 4)",
    "alt": "Aniversario de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "juventud",
      "aniversario",
      "alabanza"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-jovenes-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-05.webp",
    "category": "Aniversario de Jóvenes",
    "categorySlug": "aniversario-jovenes",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Jóvenes · 5",
    "caption": "Celebración del aniversario del ministerio de Jóvenes. (Foto 5)",
    "alt": "Aniversario de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "juventud",
      "aniversario",
      "alabanza"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-aniversario-jovenes-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517685/iglesia-jerusalen/galeria-2026/aniversario-jovenes/aniversario-jovenes-06.webp",
    "category": "Aniversario de Jóvenes",
    "categorySlug": "aniversario-jovenes",
    "eventGroup": "aniversarios",
    "title": "Aniversario de Jóvenes · 6",
    "caption": "Celebración del aniversario del ministerio de Jóvenes. (Foto 6)",
    "alt": "Aniversario de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "juventud",
      "aniversario",
      "alabanza"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-ascenso-cadetes-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-01.webp",
    "category": "Ascenso de Cadetes",
    "categorySlug": "ascenso-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Ascenso de Cadetes · 1",
    "caption": "Ceremonia de ascenso y formación de nuestros Cadetes. (Foto 1)",
    "alt": "Ascenso de Cadetes en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "ascenso",
      "formacion",
      "ninez",
      "ceremonia"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-ascenso-cadetes-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-02.webp",
    "category": "Ascenso de Cadetes",
    "categorySlug": "ascenso-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Ascenso de Cadetes · 2",
    "caption": "Ceremonia de ascenso y formación de nuestros Cadetes. (Foto 2)",
    "alt": "Ascenso de Cadetes en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "ascenso",
      "formacion",
      "ninez",
      "ceremonia"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-ascenso-cadetes-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-03.webp",
    "category": "Ascenso de Cadetes",
    "categorySlug": "ascenso-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Ascenso de Cadetes · 3",
    "caption": "Ceremonia de ascenso y formación de nuestros Cadetes. (Foto 3)",
    "alt": "Ascenso de Cadetes en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "ascenso",
      "formacion",
      "ninez",
      "ceremonia"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-ascenso-cadetes-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-04.webp",
    "category": "Ascenso de Cadetes",
    "categorySlug": "ascenso-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Ascenso de Cadetes · 4",
    "caption": "Ceremonia de ascenso y formación de nuestros Cadetes. (Foto 4)",
    "alt": "Ascenso de Cadetes en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "ascenso",
      "formacion",
      "ninez",
      "ceremonia"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-ascenso-cadetes-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-05.webp",
    "category": "Ascenso de Cadetes",
    "categorySlug": "ascenso-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Ascenso de Cadetes · 5",
    "caption": "Ceremonia de ascenso y formación de nuestros Cadetes. (Foto 5)",
    "alt": "Ascenso de Cadetes en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "ascenso",
      "formacion",
      "ninez",
      "ceremonia"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-ascenso-cadetes-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517687/iglesia-jerusalen/galeria-2026/ascenso-cadetes/ascenso-cadetes-06.webp",
    "category": "Ascenso de Cadetes",
    "categorySlug": "ascenso-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Ascenso de Cadetes · 6",
    "caption": "Ceremonia de ascenso y formación de nuestros Cadetes. (Foto 6)",
    "alt": "Ascenso de Cadetes en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "ascenso",
      "formacion",
      "ninez",
      "ceremonia"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-boda-erickson-roxana-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-01.webp",
    "category": "Boda Erickson y Roxana",
    "categorySlug": "boda-erickson-roxana",
    "eventGroup": "familia",
    "title": "Boda Erickson y Roxana · 1",
    "caption": "Celebración matrimonial de Erickson y Roxana en nuestra iglesia. (Foto 1)",
    "alt": "Boda Erickson y Roxana en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "matrimonios",
      "parejas",
      "familias",
      "familia"
    ],
    "tags": [
      "boda",
      "matrimonio",
      "parejas",
      "familia",
      "celebracion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-boda-erickson-roxana-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-02.webp",
    "category": "Boda Erickson y Roxana",
    "categorySlug": "boda-erickson-roxana",
    "eventGroup": "familia",
    "title": "Boda Erickson y Roxana · 2",
    "caption": "Celebración matrimonial de Erickson y Roxana en nuestra iglesia. (Foto 2)",
    "alt": "Boda Erickson y Roxana en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "matrimonios",
      "parejas",
      "familias",
      "familia"
    ],
    "tags": [
      "boda",
      "matrimonio",
      "parejas",
      "familia",
      "celebracion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-boda-erickson-roxana-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-03.webp",
    "category": "Boda Erickson y Roxana",
    "categorySlug": "boda-erickson-roxana",
    "eventGroup": "familia",
    "title": "Boda Erickson y Roxana · 3",
    "caption": "Celebración matrimonial de Erickson y Roxana en nuestra iglesia. (Foto 3)",
    "alt": "Boda Erickson y Roxana en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "matrimonios",
      "parejas",
      "familias",
      "familia"
    ],
    "tags": [
      "boda",
      "matrimonio",
      "parejas",
      "familia",
      "celebracion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-boda-erickson-roxana-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-04.webp",
    "category": "Boda Erickson y Roxana",
    "categorySlug": "boda-erickson-roxana",
    "eventGroup": "familia",
    "title": "Boda Erickson y Roxana · 4",
    "caption": "Celebración matrimonial de Erickson y Roxana en nuestra iglesia. (Foto 4)",
    "alt": "Boda Erickson y Roxana en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "matrimonios",
      "parejas",
      "familias",
      "familia"
    ],
    "tags": [
      "boda",
      "matrimonio",
      "parejas",
      "familia",
      "celebracion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-boda-erickson-roxana-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-05.webp",
    "category": "Boda Erickson y Roxana",
    "categorySlug": "boda-erickson-roxana",
    "eventGroup": "familia",
    "title": "Boda Erickson y Roxana · 5",
    "caption": "Celebración matrimonial de Erickson y Roxana en nuestra iglesia. (Foto 5)",
    "alt": "Boda Erickson y Roxana en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "matrimonios",
      "parejas",
      "familias",
      "familia"
    ],
    "tags": [
      "boda",
      "matrimonio",
      "parejas",
      "familia",
      "celebracion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-boda-erickson-roxana-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517689/iglesia-jerusalen/galeria-2026/boda-erickson-roxana/boda-erickson-roxana-06.webp",
    "category": "Boda Erickson y Roxana",
    "categorySlug": "boda-erickson-roxana",
    "eventGroup": "familia",
    "title": "Boda Erickson y Roxana · 6",
    "caption": "Celebración matrimonial de Erickson y Roxana en nuestra iglesia. (Foto 6)",
    "alt": "Boda Erickson y Roxana en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "matrimonios",
      "parejas",
      "familias",
      "familia"
    ],
    "tags": [
      "boda",
      "matrimonio",
      "parejas",
      "familia",
      "celebracion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-cena-navidena-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-01.webp",
    "category": "Cena Navideña",
    "categorySlug": "cena-navidena",
    "eventGroup": "familia",
    "title": "Cena Navideña · 1",
    "caption": "Cena navideña y tiempo de gratitud en familia congregacional. (Foto 1)",
    "alt": "Cena Navideña en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "Diciembre 2026",
    "ministryKeys": [
      "familia",
      "comunidad",
      "general",
      "iglesia"
    ],
    "tags": [
      "navidad",
      "cena",
      "navidena",
      "familia",
      "diciembre"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-cena-navidena-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-02.webp",
    "category": "Cena Navideña",
    "categorySlug": "cena-navidena",
    "eventGroup": "familia",
    "title": "Cena Navideña · 2",
    "caption": "Cena navideña y tiempo de gratitud en familia congregacional. (Foto 2)",
    "alt": "Cena Navideña en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "Diciembre 2026",
    "ministryKeys": [
      "familia",
      "comunidad",
      "general",
      "iglesia"
    ],
    "tags": [
      "navidad",
      "cena",
      "navidena",
      "familia",
      "diciembre"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-cena-navidena-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-03.webp",
    "category": "Cena Navideña",
    "categorySlug": "cena-navidena",
    "eventGroup": "familia",
    "title": "Cena Navideña · 3",
    "caption": "Cena navideña y tiempo de gratitud en familia congregacional. (Foto 3)",
    "alt": "Cena Navideña en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "Diciembre 2026",
    "ministryKeys": [
      "familia",
      "comunidad",
      "general",
      "iglesia"
    ],
    "tags": [
      "navidad",
      "cena",
      "navidena",
      "familia",
      "diciembre"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-cena-navidena-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-04.webp",
    "category": "Cena Navideña",
    "categorySlug": "cena-navidena",
    "eventGroup": "familia",
    "title": "Cena Navideña · 4",
    "caption": "Cena navideña y tiempo de gratitud en familia congregacional. (Foto 4)",
    "alt": "Cena Navideña en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "Diciembre 2026",
    "ministryKeys": [
      "familia",
      "comunidad",
      "general",
      "iglesia"
    ],
    "tags": [
      "navidad",
      "cena",
      "navidena",
      "familia",
      "diciembre"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-cena-navidena-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-05.webp",
    "category": "Cena Navideña",
    "categorySlug": "cena-navidena",
    "eventGroup": "familia",
    "title": "Cena Navideña · 5",
    "caption": "Cena navideña y tiempo de gratitud en familia congregacional. (Foto 5)",
    "alt": "Cena Navideña en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "Diciembre 2026",
    "ministryKeys": [
      "familia",
      "comunidad",
      "general",
      "iglesia"
    ],
    "tags": [
      "navidad",
      "cena",
      "navidena",
      "familia",
      "diciembre"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-cena-navidena-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517690/iglesia-jerusalen/galeria-2026/cena-navidena/cena-navidena-06.webp",
    "category": "Cena Navideña",
    "categorySlug": "cena-navidena",
    "eventGroup": "familia",
    "title": "Cena Navideña · 6",
    "caption": "Cena navideña y tiempo de gratitud en familia congregacional. (Foto 6)",
    "alt": "Cena Navideña en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "Diciembre 2026",
    "ministryKeys": [
      "familia",
      "comunidad",
      "general",
      "iglesia"
    ],
    "tags": [
      "navidad",
      "cena",
      "navidena",
      "familia",
      "diciembre"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-confraternidad-familiar-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517691/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-01.webp",
    "category": "Confraternidad Familiar",
    "categorySlug": "confraternidad-familiar",
    "eventGroup": "familia",
    "title": "Confraternidad Familiar · 1",
    "caption": "Día de confraternidad, juegos y comunión entre familias. (Foto 1)",
    "alt": "Confraternidad Familiar en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "familias",
      "familia",
      "comunidad",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "confraternidad",
      "familia",
      "comunion",
      "recreacion"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-confraternidad-familiar-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517692/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-02.webp",
    "category": "Confraternidad Familiar",
    "categorySlug": "confraternidad-familiar",
    "eventGroup": "familia",
    "title": "Confraternidad Familiar · 2",
    "caption": "Día de confraternidad, juegos y comunión entre familias. (Foto 2)",
    "alt": "Confraternidad Familiar en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "familias",
      "familia",
      "comunidad",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "confraternidad",
      "familia",
      "comunion",
      "recreacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-confraternidad-familiar-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517692/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-03.webp",
    "category": "Confraternidad Familiar",
    "categorySlug": "confraternidad-familiar",
    "eventGroup": "familia",
    "title": "Confraternidad Familiar · 3",
    "caption": "Día de confraternidad, juegos y comunión entre familias. (Foto 3)",
    "alt": "Confraternidad Familiar en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "familias",
      "familia",
      "comunidad",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "confraternidad",
      "familia",
      "comunion",
      "recreacion"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-confraternidad-familiar-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517692/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-04.webp",
    "category": "Confraternidad Familiar",
    "categorySlug": "confraternidad-familiar",
    "eventGroup": "familia",
    "title": "Confraternidad Familiar · 4",
    "caption": "Día de confraternidad, juegos y comunión entre familias. (Foto 4)",
    "alt": "Confraternidad Familiar en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "familias",
      "familia",
      "comunidad",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "confraternidad",
      "familia",
      "comunion",
      "recreacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-confraternidad-familiar-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517692/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-05.webp",
    "category": "Confraternidad Familiar",
    "categorySlug": "confraternidad-familiar",
    "eventGroup": "familia",
    "title": "Confraternidad Familiar · 5",
    "caption": "Día de confraternidad, juegos y comunión entre familias. (Foto 5)",
    "alt": "Confraternidad Familiar en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "familias",
      "familia",
      "comunidad",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "confraternidad",
      "familia",
      "comunion",
      "recreacion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-confraternidad-familiar-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517692/iglesia-jerusalen/galeria-2026/confraternidad-familiar/confraternidad-familiar-06.webp",
    "category": "Confraternidad Familiar",
    "categorySlug": "confraternidad-familiar",
    "eventGroup": "familia",
    "title": "Confraternidad Familiar · 6",
    "caption": "Día de confraternidad, juegos y comunión entre familias. (Foto 6)",
    "alt": "Confraternidad Familiar en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "familias",
      "familia",
      "comunidad",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "confraternidad",
      "familia",
      "comunion",
      "recreacion"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-desfile-biblia-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517693/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-01.webp",
    "category": "Desfile de la Biblia",
    "categorySlug": "desfile-biblia",
    "eventGroup": "familia",
    "title": "Desfile de la Biblia · 1",
    "caption": "Participación congregacional en el Desfile de la Biblia por Milagro. (Foto 1)",
    "alt": "Desfile de la Biblia en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "Septiembre 2026",
    "ministryKeys": [
      "evangelismo",
      "iglesia",
      "general",
      "ninos",
      "escuela-dominical"
    ],
    "tags": [
      "biblia",
      "desfile",
      "marcha",
      "septiembre",
      "milagro"
    ],
    "width": 1400,
    "height": 994,
    "featured": true
  },
  {
    "id": "foto-2026-desfile-biblia-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517693/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-02.webp",
    "category": "Desfile de la Biblia",
    "categorySlug": "desfile-biblia",
    "eventGroup": "familia",
    "title": "Desfile de la Biblia · 2",
    "caption": "Participación congregacional en el Desfile de la Biblia por Milagro. (Foto 2)",
    "alt": "Desfile de la Biblia en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "Septiembre 2026",
    "ministryKeys": [
      "evangelismo",
      "iglesia",
      "general",
      "ninos",
      "escuela-dominical"
    ],
    "tags": [
      "biblia",
      "desfile",
      "marcha",
      "septiembre",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-desfile-biblia-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517693/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-03.webp",
    "category": "Desfile de la Biblia",
    "categorySlug": "desfile-biblia",
    "eventGroup": "familia",
    "title": "Desfile de la Biblia · 3",
    "caption": "Participación congregacional en el Desfile de la Biblia por Milagro. (Foto 3)",
    "alt": "Desfile de la Biblia en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "Septiembre 2026",
    "ministryKeys": [
      "evangelismo",
      "iglesia",
      "general",
      "ninos",
      "escuela-dominical"
    ],
    "tags": [
      "biblia",
      "desfile",
      "marcha",
      "septiembre",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-desfile-biblia-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517694/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-04.webp",
    "category": "Desfile de la Biblia",
    "categorySlug": "desfile-biblia",
    "eventGroup": "familia",
    "title": "Desfile de la Biblia · 4",
    "caption": "Participación congregacional en el Desfile de la Biblia por Milagro. (Foto 4)",
    "alt": "Desfile de la Biblia en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "Septiembre 2026",
    "ministryKeys": [
      "evangelismo",
      "iglesia",
      "general",
      "ninos",
      "escuela-dominical"
    ],
    "tags": [
      "biblia",
      "desfile",
      "marcha",
      "septiembre",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-desfile-biblia-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517694/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-05.webp",
    "category": "Desfile de la Biblia",
    "categorySlug": "desfile-biblia",
    "eventGroup": "familia",
    "title": "Desfile de la Biblia · 5",
    "caption": "Participación congregacional en el Desfile de la Biblia por Milagro. (Foto 5)",
    "alt": "Desfile de la Biblia en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "Septiembre 2026",
    "ministryKeys": [
      "evangelismo",
      "iglesia",
      "general",
      "ninos",
      "escuela-dominical"
    ],
    "tags": [
      "biblia",
      "desfile",
      "marcha",
      "septiembre",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-desfile-biblia-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517694/iglesia-jerusalen/galeria-2026/desfile-biblia/desfile-biblia-06.webp",
    "category": "Desfile de la Biblia",
    "categorySlug": "desfile-biblia",
    "eventGroup": "familia",
    "title": "Desfile de la Biblia · 6",
    "caption": "Participación congregacional en el Desfile de la Biblia por Milagro. (Foto 6)",
    "alt": "Desfile de la Biblia en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "Septiembre 2026",
    "ministryKeys": [
      "evangelismo",
      "iglesia",
      "general",
      "ninos",
      "escuela-dominical"
    ],
    "tags": [
      "biblia",
      "desfile",
      "marcha",
      "septiembre",
      "milagro"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-adulto-mayor-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-01.webp",
    "category": "Día del Adulto Mayor",
    "categorySlug": "adulto-mayor",
    "eventGroup": "familia",
    "title": "Día del Adulto Mayor · 1",
    "caption": "Homenaje y celebración del Día del Adulto Mayor en nuestra iglesia. (Foto 1)",
    "alt": "Día del Adulto Mayor en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "adulto-mayor",
      "adultos-mayores",
      "tercera-edad",
      "diaconado",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "adulto mayor",
      "homenaje",
      "familia",
      "honra"
    ],
    "width": 1400,
    "height": 935,
    "featured": false
  },
  {
    "id": "foto-2026-adulto-mayor-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-02.webp",
    "category": "Día del Adulto Mayor",
    "categorySlug": "adulto-mayor",
    "eventGroup": "familia",
    "title": "Día del Adulto Mayor · 2",
    "caption": "Homenaje y celebración del Día del Adulto Mayor en nuestra iglesia. (Foto 2)",
    "alt": "Día del Adulto Mayor en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "adulto-mayor",
      "adultos-mayores",
      "tercera-edad",
      "diaconado",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "adulto mayor",
      "homenaje",
      "familia",
      "honra"
    ],
    "width": 1400,
    "height": 935,
    "featured": false
  },
  {
    "id": "foto-2026-adulto-mayor-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-03.webp",
    "category": "Día del Adulto Mayor",
    "categorySlug": "adulto-mayor",
    "eventGroup": "familia",
    "title": "Día del Adulto Mayor · 3",
    "caption": "Homenaje y celebración del Día del Adulto Mayor en nuestra iglesia. (Foto 3)",
    "alt": "Día del Adulto Mayor en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "adulto-mayor",
      "adultos-mayores",
      "tercera-edad",
      "diaconado",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "adulto mayor",
      "homenaje",
      "familia",
      "honra"
    ],
    "width": 1400,
    "height": 935,
    "featured": false
  },
  {
    "id": "foto-2026-adulto-mayor-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-04.webp",
    "category": "Día del Adulto Mayor",
    "categorySlug": "adulto-mayor",
    "eventGroup": "familia",
    "title": "Día del Adulto Mayor · 4",
    "caption": "Homenaje y celebración del Día del Adulto Mayor en nuestra iglesia. (Foto 4)",
    "alt": "Día del Adulto Mayor en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "adulto-mayor",
      "adultos-mayores",
      "tercera-edad",
      "diaconado",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "adulto mayor",
      "homenaje",
      "familia",
      "honra"
    ],
    "width": 1400,
    "height": 935,
    "featured": false
  },
  {
    "id": "foto-2026-adulto-mayor-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-05.webp",
    "category": "Día del Adulto Mayor",
    "categorySlug": "adulto-mayor",
    "eventGroup": "familia",
    "title": "Día del Adulto Mayor · 5",
    "caption": "Homenaje y celebración del Día del Adulto Mayor en nuestra iglesia. (Foto 5)",
    "alt": "Día del Adulto Mayor en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "adulto-mayor",
      "adultos-mayores",
      "tercera-edad",
      "diaconado",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "adulto mayor",
      "homenaje",
      "familia",
      "honra"
    ],
    "width": 1400,
    "height": 935,
    "featured": false
  },
  {
    "id": "foto-2026-adulto-mayor-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517695/iglesia-jerusalen/galeria-2026/adulto-mayor/adulto-mayor-06.webp",
    "category": "Día del Adulto Mayor",
    "categorySlug": "adulto-mayor",
    "eventGroup": "familia",
    "title": "Día del Adulto Mayor · 6",
    "caption": "Homenaje y celebración del Día del Adulto Mayor en nuestra iglesia. (Foto 6)",
    "alt": "Día del Adulto Mayor en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "adulto-mayor",
      "adultos-mayores",
      "tercera-edad",
      "diaconado",
      "cuerpo-de-apoyo"
    ],
    "tags": [
      "adulto mayor",
      "homenaje",
      "familia",
      "honra"
    ],
    "width": 1400,
    "height": 935,
    "featured": false
  },
  {
    "id": "foto-2026-escuela-biblica-vacacional-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517696/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-01.webp",
    "category": "Escuela Bíblica Vacacional",
    "categorySlug": "escuela-biblica-vacacional",
    "eventGroup": "cadetes-ninez",
    "title": "Escuela Bíblica Vacacional · 1",
    "caption": "Actividades, enseñanza y clausura de la Escuela Bíblica Vacacional 2026. (Foto 1)",
    "alt": "Escuela Bíblica Vacacional en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "escuela-dominical",
      "escuela-biblica",
      "ninos",
      "ninez",
      "infantil",
      "ebv",
      "educacion"
    ],
    "tags": [
      "ebv",
      "vacacional",
      "ninos",
      "escuela biblica",
      "educacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-escuela-biblica-vacacional-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517696/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-02.webp",
    "category": "Escuela Bíblica Vacacional",
    "categorySlug": "escuela-biblica-vacacional",
    "eventGroup": "cadetes-ninez",
    "title": "Escuela Bíblica Vacacional · 2",
    "caption": "Actividades, enseñanza y clausura de la Escuela Bíblica Vacacional 2026. (Foto 2)",
    "alt": "Escuela Bíblica Vacacional en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "escuela-dominical",
      "escuela-biblica",
      "ninos",
      "ninez",
      "infantil",
      "ebv",
      "educacion"
    ],
    "tags": [
      "ebv",
      "vacacional",
      "ninos",
      "escuela biblica",
      "educacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-escuela-biblica-vacacional-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517696/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-03.webp",
    "category": "Escuela Bíblica Vacacional",
    "categorySlug": "escuela-biblica-vacacional",
    "eventGroup": "cadetes-ninez",
    "title": "Escuela Bíblica Vacacional · 3",
    "caption": "Actividades, enseñanza y clausura de la Escuela Bíblica Vacacional 2026. (Foto 3)",
    "alt": "Escuela Bíblica Vacacional en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "escuela-dominical",
      "escuela-biblica",
      "ninos",
      "ninez",
      "infantil",
      "ebv",
      "educacion"
    ],
    "tags": [
      "ebv",
      "vacacional",
      "ninos",
      "escuela biblica",
      "educacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-escuela-biblica-vacacional-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517696/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-04.webp",
    "category": "Escuela Bíblica Vacacional",
    "categorySlug": "escuela-biblica-vacacional",
    "eventGroup": "cadetes-ninez",
    "title": "Escuela Bíblica Vacacional · 4",
    "caption": "Actividades, enseñanza y clausura de la Escuela Bíblica Vacacional 2026. (Foto 4)",
    "alt": "Escuela Bíblica Vacacional en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "escuela-dominical",
      "escuela-biblica",
      "ninos",
      "ninez",
      "infantil",
      "ebv",
      "educacion"
    ],
    "tags": [
      "ebv",
      "vacacional",
      "ninos",
      "escuela biblica",
      "educacion"
    ],
    "width": 1400,
    "height": 888,
    "featured": false
  },
  {
    "id": "foto-2026-escuela-biblica-vacacional-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517696/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-05.webp",
    "category": "Escuela Bíblica Vacacional",
    "categorySlug": "escuela-biblica-vacacional",
    "eventGroup": "cadetes-ninez",
    "title": "Escuela Bíblica Vacacional · 5",
    "caption": "Actividades, enseñanza y clausura de la Escuela Bíblica Vacacional 2026. (Foto 5)",
    "alt": "Escuela Bíblica Vacacional en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "escuela-dominical",
      "escuela-biblica",
      "ninos",
      "ninez",
      "infantil",
      "ebv",
      "educacion"
    ],
    "tags": [
      "ebv",
      "vacacional",
      "ninos",
      "escuela biblica",
      "educacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-escuela-biblica-vacacional-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517697/iglesia-jerusalen/galeria-2026/escuela-biblica-vacacional/escuela-biblica-vacacional-06.webp",
    "category": "Escuela Bíblica Vacacional",
    "categorySlug": "escuela-biblica-vacacional",
    "eventGroup": "cadetes-ninez",
    "title": "Escuela Bíblica Vacacional · 6",
    "caption": "Actividades, enseñanza y clausura de la Escuela Bíblica Vacacional 2026. (Foto 6)",
    "alt": "Escuela Bíblica Vacacional en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "escuela-dominical",
      "escuela-biblica",
      "ninos",
      "ninez",
      "infantil",
      "ebv",
      "educacion"
    ],
    "tags": [
      "ebv",
      "vacacional",
      "ninos",
      "escuela biblica",
      "educacion"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-graduacion-cadetes-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-01.webp",
    "category": "Graduación de Cadetes",
    "categorySlug": "graduacion-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Graduación de Cadetes · 1",
    "caption": "Graduación y reconocimiento al esfuerzo de los Cadetes 2026. (Foto 1)",
    "alt": "Graduación de Cadetes en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "graduacion",
      "ceremonia",
      "ninez"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-graduacion-cadetes-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-02.webp",
    "category": "Graduación de Cadetes",
    "categorySlug": "graduacion-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Graduación de Cadetes · 2",
    "caption": "Graduación y reconocimiento al esfuerzo de los Cadetes 2026. (Foto 2)",
    "alt": "Graduación de Cadetes en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "graduacion",
      "ceremonia",
      "ninez"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-graduacion-cadetes-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-03.webp",
    "category": "Graduación de Cadetes",
    "categorySlug": "graduacion-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Graduación de Cadetes · 3",
    "caption": "Graduación y reconocimiento al esfuerzo de los Cadetes 2026. (Foto 3)",
    "alt": "Graduación de Cadetes en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "graduacion",
      "ceremonia",
      "ninez"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-graduacion-cadetes-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-04.webp",
    "category": "Graduación de Cadetes",
    "categorySlug": "graduacion-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Graduación de Cadetes · 4",
    "caption": "Graduación y reconocimiento al esfuerzo de los Cadetes 2026. (Foto 4)",
    "alt": "Graduación de Cadetes en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "graduacion",
      "ceremonia",
      "ninez"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-graduacion-cadetes-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-05.webp",
    "category": "Graduación de Cadetes",
    "categorySlug": "graduacion-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Graduación de Cadetes · 5",
    "caption": "Graduación y reconocimiento al esfuerzo de los Cadetes 2026. (Foto 5)",
    "alt": "Graduación de Cadetes en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "graduacion",
      "ceremonia",
      "ninez"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-graduacion-cadetes-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517698/iglesia-jerusalen/galeria-2026/graduacion-cadetes/graduacion-cadetes-06.webp",
    "category": "Graduación de Cadetes",
    "categorySlug": "graduacion-cadetes",
    "eventGroup": "cadetes-ninez",
    "title": "Graduación de Cadetes · 6",
    "caption": "Graduación y reconocimiento al esfuerzo de los Cadetes 2026. (Foto 6)",
    "alt": "Graduación de Cadetes en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "cadetes",
      "exploradores",
      "ninos",
      "ninez",
      "infantil"
    ],
    "tags": [
      "cadetes",
      "graduacion",
      "ceremonia",
      "ninez"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-jovenes-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517699/iglesia-jerusalen/galeria-2026/jovenes/jovenes-01.webp",
    "category": "Ministerio de Jóvenes",
    "categorySlug": "jovenes",
    "eventGroup": "aniversarios",
    "title": "Ministerio de Jóvenes · 1",
    "caption": "Cultos, adoración y compañerismo del ministerio de Jóvenes. (Foto 1)",
    "alt": "Ministerio de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "culto",
      "juventud",
      "sabado"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-jovenes-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517699/iglesia-jerusalen/galeria-2026/jovenes/jovenes-02.webp",
    "category": "Ministerio de Jóvenes",
    "categorySlug": "jovenes",
    "eventGroup": "aniversarios",
    "title": "Ministerio de Jóvenes · 2",
    "caption": "Cultos, adoración y compañerismo del ministerio de Jóvenes. (Foto 2)",
    "alt": "Ministerio de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "culto",
      "juventud",
      "sabado"
    ],
    "width": 925,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-jovenes-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517699/iglesia-jerusalen/galeria-2026/jovenes/jovenes-03.webp",
    "category": "Ministerio de Jóvenes",
    "categorySlug": "jovenes",
    "eventGroup": "aniversarios",
    "title": "Ministerio de Jóvenes · 3",
    "caption": "Cultos, adoración y compañerismo del ministerio de Jóvenes. (Foto 3)",
    "alt": "Ministerio de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "culto",
      "juventud",
      "sabado"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-jovenes-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517699/iglesia-jerusalen/galeria-2026/jovenes/jovenes-04.webp",
    "category": "Ministerio de Jóvenes",
    "categorySlug": "jovenes",
    "eventGroup": "aniversarios",
    "title": "Ministerio de Jóvenes · 4",
    "caption": "Cultos, adoración y compañerismo del ministerio de Jóvenes. (Foto 4)",
    "alt": "Ministerio de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "culto",
      "juventud",
      "sabado"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-jovenes-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517699/iglesia-jerusalen/galeria-2026/jovenes/jovenes-05.webp",
    "category": "Ministerio de Jóvenes",
    "categorySlug": "jovenes",
    "eventGroup": "aniversarios",
    "title": "Ministerio de Jóvenes · 5",
    "caption": "Cultos, adoración y compañerismo del ministerio de Jóvenes. (Foto 5)",
    "alt": "Ministerio de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "culto",
      "juventud",
      "sabado"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-jovenes-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517700/iglesia-jerusalen/galeria-2026/jovenes/jovenes-06.webp",
    "category": "Ministerio de Jóvenes",
    "categorySlug": "jovenes",
    "eventGroup": "aniversarios",
    "title": "Ministerio de Jóvenes · 6",
    "caption": "Cultos, adoración y compañerismo del ministerio de Jóvenes. (Foto 6)",
    "alt": "Ministerio de Jóvenes en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "jovenes",
      "juventud",
      "adolescentes"
    ],
    "tags": [
      "jovenes",
      "culto",
      "juventud",
      "sabado"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-misiones-bucay-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-01.webp",
    "category": "Misiones Bucay",
    "categorySlug": "misiones-bucay",
    "eventGroup": "adoracion-misiones",
    "title": "Misiones Bucay · 1",
    "caption": "Jornada misionera y servicio comunitario en Bucay. (Foto 1)",
    "alt": "Misiones Bucay en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "misiones",
      "evangelismo",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "misiones",
      "bucay",
      "servicio",
      "evangelismo",
      "campo"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-misiones-bucay-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-02.webp",
    "category": "Misiones Bucay",
    "categorySlug": "misiones-bucay",
    "eventGroup": "adoracion-misiones",
    "title": "Misiones Bucay · 2",
    "caption": "Jornada misionera y servicio comunitario en Bucay. (Foto 2)",
    "alt": "Misiones Bucay en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "misiones",
      "evangelismo",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "misiones",
      "bucay",
      "servicio",
      "evangelismo",
      "campo"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-misiones-bucay-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-03.webp",
    "category": "Misiones Bucay",
    "categorySlug": "misiones-bucay",
    "eventGroup": "adoracion-misiones",
    "title": "Misiones Bucay · 3",
    "caption": "Jornada misionera y servicio comunitario en Bucay. (Foto 3)",
    "alt": "Misiones Bucay en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "misiones",
      "evangelismo",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "misiones",
      "bucay",
      "servicio",
      "evangelismo",
      "campo"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-misiones-bucay-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-04.webp",
    "category": "Misiones Bucay",
    "categorySlug": "misiones-bucay",
    "eventGroup": "adoracion-misiones",
    "title": "Misiones Bucay · 4",
    "caption": "Jornada misionera y servicio comunitario en Bucay. (Foto 4)",
    "alt": "Misiones Bucay en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "misiones",
      "evangelismo",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "misiones",
      "bucay",
      "servicio",
      "evangelismo",
      "campo"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-misiones-bucay-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-05.webp",
    "category": "Misiones Bucay",
    "categorySlug": "misiones-bucay",
    "eventGroup": "adoracion-misiones",
    "title": "Misiones Bucay · 5",
    "caption": "Jornada misionera y servicio comunitario en Bucay. (Foto 5)",
    "alt": "Misiones Bucay en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "misiones",
      "evangelismo",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "misiones",
      "bucay",
      "servicio",
      "evangelismo",
      "campo"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-misiones-bucay-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517701/iglesia-jerusalen/galeria-2026/misiones-bucay/misiones-bucay-06.webp",
    "category": "Misiones Bucay",
    "categorySlug": "misiones-bucay",
    "eventGroup": "adoracion-misiones",
    "title": "Misiones Bucay · 6",
    "caption": "Jornada misionera y servicio comunitario en Bucay. (Foto 6)",
    "alt": "Misiones Bucay en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "misiones",
      "evangelismo",
      "evangelismo-y-misiones",
      "obra-misionera"
    ],
    "tags": [
      "misiones",
      "bucay",
      "servicio",
      "evangelismo",
      "campo"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-noche-alabanza-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517702/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-01.webp",
    "category": "Noche de Alabanza",
    "categorySlug": "noche-alabanza",
    "eventGroup": "adoracion-misiones",
    "title": "Noche de Alabanza · 1",
    "caption": "Noche especial de adoración y alabanza congregacional. (Foto 1)",
    "alt": "Noche de Alabanza en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "alabanza",
      "musica",
      "adoracion",
      "ministerio-de-alabanza",
      "artes",
      "danza",
      "multimedia",
      "comunicaciones",
      "sonido"
    ],
    "tags": [
      "alabanza",
      "adoracion",
      "musica",
      "culto",
      "noche"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-noche-alabanza-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517702/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-02.webp",
    "category": "Noche de Alabanza",
    "categorySlug": "noche-alabanza",
    "eventGroup": "adoracion-misiones",
    "title": "Noche de Alabanza · 2",
    "caption": "Noche especial de adoración y alabanza congregacional. (Foto 2)",
    "alt": "Noche de Alabanza en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "alabanza",
      "musica",
      "adoracion",
      "ministerio-de-alabanza",
      "artes",
      "danza",
      "multimedia",
      "comunicaciones",
      "sonido"
    ],
    "tags": [
      "alabanza",
      "adoracion",
      "musica",
      "culto",
      "noche"
    ],
    "width": 1400,
    "height": 904,
    "featured": true
  },
  {
    "id": "foto-2026-noche-alabanza-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517702/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-03.webp",
    "category": "Noche de Alabanza",
    "categorySlug": "noche-alabanza",
    "eventGroup": "adoracion-misiones",
    "title": "Noche de Alabanza · 3",
    "caption": "Noche especial de adoración y alabanza congregacional. (Foto 3)",
    "alt": "Noche de Alabanza en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "alabanza",
      "musica",
      "adoracion",
      "ministerio-de-alabanza",
      "artes",
      "danza",
      "multimedia",
      "comunicaciones",
      "sonido"
    ],
    "tags": [
      "alabanza",
      "adoracion",
      "musica",
      "culto",
      "noche"
    ],
    "width": 1400,
    "height": 933,
    "featured": true
  },
  {
    "id": "foto-2026-noche-alabanza-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517702/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-04.webp",
    "category": "Noche de Alabanza",
    "categorySlug": "noche-alabanza",
    "eventGroup": "adoracion-misiones",
    "title": "Noche de Alabanza · 4",
    "caption": "Noche especial de adoración y alabanza congregacional. (Foto 4)",
    "alt": "Noche de Alabanza en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "alabanza",
      "musica",
      "adoracion",
      "ministerio-de-alabanza",
      "artes",
      "danza",
      "multimedia",
      "comunicaciones",
      "sonido"
    ],
    "tags": [
      "alabanza",
      "adoracion",
      "musica",
      "culto",
      "noche"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-noche-alabanza-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517703/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-05.webp",
    "category": "Noche de Alabanza",
    "categorySlug": "noche-alabanza",
    "eventGroup": "adoracion-misiones",
    "title": "Noche de Alabanza · 5",
    "caption": "Noche especial de adoración y alabanza congregacional. (Foto 5)",
    "alt": "Noche de Alabanza en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "alabanza",
      "musica",
      "adoracion",
      "ministerio-de-alabanza",
      "artes",
      "danza",
      "multimedia",
      "comunicaciones",
      "sonido"
    ],
    "tags": [
      "alabanza",
      "adoracion",
      "musica",
      "culto",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-noche-alabanza-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517703/iglesia-jerusalen/galeria-2026/noche-alabanza/noche-alabanza-06.webp",
    "category": "Noche de Alabanza",
    "categorySlug": "noche-alabanza",
    "eventGroup": "adoracion-misiones",
    "title": "Noche de Alabanza · 6",
    "caption": "Noche especial de adoración y alabanza congregacional. (Foto 6)",
    "alt": "Noche de Alabanza en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "alabanza",
      "musica",
      "adoracion",
      "ministerio-de-alabanza",
      "artes",
      "danza",
      "multimedia",
      "comunicaciones",
      "sonido"
    ],
    "tags": [
      "alabanza",
      "adoracion",
      "musica",
      "culto",
      "noche"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-retiro-lideres-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-01.webp",
    "category": "Retiro de Líderes",
    "categorySlug": "retiro-lideres",
    "eventGroup": "retiros-vigilias",
    "title": "Retiro de Líderes · 1",
    "caption": "Tiempo de capacitación, oración y unidad en el Retiro de Líderes 2026. (Foto 1)",
    "alt": "Retiro de Líderes en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "2026",
    "ministryKeys": [
      "liderazgo",
      "lideres",
      "pastoral",
      "directiva",
      "discipulado",
      "celulas",
      "grupos"
    ],
    "tags": [
      "retiro",
      "lideres",
      "liderazgo",
      "capacitacion",
      "unidad"
    ],
    "width": 1400,
    "height": 878,
    "featured": true
  },
  {
    "id": "foto-2026-retiro-lideres-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-02.webp",
    "category": "Retiro de Líderes",
    "categorySlug": "retiro-lideres",
    "eventGroup": "retiros-vigilias",
    "title": "Retiro de Líderes · 2",
    "caption": "Tiempo de capacitación, oración y unidad en el Retiro de Líderes 2026. (Foto 2)",
    "alt": "Retiro de Líderes en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "2026",
    "ministryKeys": [
      "liderazgo",
      "lideres",
      "pastoral",
      "directiva",
      "discipulado",
      "celulas",
      "grupos"
    ],
    "tags": [
      "retiro",
      "lideres",
      "liderazgo",
      "capacitacion",
      "unidad"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-retiro-lideres-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-03.webp",
    "category": "Retiro de Líderes",
    "categorySlug": "retiro-lideres",
    "eventGroup": "retiros-vigilias",
    "title": "Retiro de Líderes · 3",
    "caption": "Tiempo de capacitación, oración y unidad en el Retiro de Líderes 2026. (Foto 3)",
    "alt": "Retiro de Líderes en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "2026",
    "ministryKeys": [
      "liderazgo",
      "lideres",
      "pastoral",
      "directiva",
      "discipulado",
      "celulas",
      "grupos"
    ],
    "tags": [
      "retiro",
      "lideres",
      "liderazgo",
      "capacitacion",
      "unidad"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-retiro-lideres-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-04.webp",
    "category": "Retiro de Líderes",
    "categorySlug": "retiro-lideres",
    "eventGroup": "retiros-vigilias",
    "title": "Retiro de Líderes · 4",
    "caption": "Tiempo de capacitación, oración y unidad en el Retiro de Líderes 2026. (Foto 4)",
    "alt": "Retiro de Líderes en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "2026",
    "ministryKeys": [
      "liderazgo",
      "lideres",
      "pastoral",
      "directiva",
      "discipulado",
      "celulas",
      "grupos"
    ],
    "tags": [
      "retiro",
      "lideres",
      "liderazgo",
      "capacitacion",
      "unidad"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-retiro-lideres-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-05.webp",
    "category": "Retiro de Líderes",
    "categorySlug": "retiro-lideres",
    "eventGroup": "retiros-vigilias",
    "title": "Retiro de Líderes · 5",
    "caption": "Tiempo de capacitación, oración y unidad en el Retiro de Líderes 2026. (Foto 5)",
    "alt": "Retiro de Líderes en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "2026",
    "ministryKeys": [
      "liderazgo",
      "lideres",
      "pastoral",
      "directiva",
      "discipulado",
      "celulas",
      "grupos"
    ],
    "tags": [
      "retiro",
      "lideres",
      "liderazgo",
      "capacitacion",
      "unidad"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-retiro-lideres-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517704/iglesia-jerusalen/galeria-2026/retiro-lideres/retiro-lideres-06.webp",
    "category": "Retiro de Líderes",
    "categorySlug": "retiro-lideres",
    "eventGroup": "retiros-vigilias",
    "title": "Retiro de Líderes · 6",
    "caption": "Tiempo de capacitación, oración y unidad en el Retiro de Líderes 2026. (Foto 6)",
    "alt": "Retiro de Líderes en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "2026",
    "ministryKeys": [
      "liderazgo",
      "lideres",
      "pastoral",
      "directiva",
      "discipulado",
      "celulas",
      "grupos"
    ],
    "tags": [
      "retiro",
      "lideres",
      "liderazgo",
      "capacitacion",
      "unidad"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-viernes-santo-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517705/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-01.webp",
    "category": "Viernes Santo",
    "categorySlug": "viernes-santo",
    "eventGroup": "retiros-vigilias",
    "title": "Viernes Santo · 1",
    "caption": "Servicio conmemorativo de Viernes Santo en Iglesia Jerusalén. (Foto 1)",
    "alt": "Viernes Santo en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "Abril 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "adoracion"
    ],
    "tags": [
      "viernes santo",
      "semana santa",
      "abril",
      "cruz",
      "culto"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-viernes-santo-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517705/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-02.webp",
    "category": "Viernes Santo",
    "categorySlug": "viernes-santo",
    "eventGroup": "retiros-vigilias",
    "title": "Viernes Santo · 2",
    "caption": "Servicio conmemorativo de Viernes Santo en Iglesia Jerusalén. (Foto 2)",
    "alt": "Viernes Santo en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "Abril 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "adoracion"
    ],
    "tags": [
      "viernes santo",
      "semana santa",
      "abril",
      "cruz",
      "culto"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-viernes-santo-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517706/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-03.webp",
    "category": "Viernes Santo",
    "categorySlug": "viernes-santo",
    "eventGroup": "retiros-vigilias",
    "title": "Viernes Santo · 3",
    "caption": "Servicio conmemorativo de Viernes Santo en Iglesia Jerusalén. (Foto 3)",
    "alt": "Viernes Santo en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "Abril 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "adoracion"
    ],
    "tags": [
      "viernes santo",
      "semana santa",
      "abril",
      "cruz",
      "culto"
    ],
    "width": 933,
    "height": 1400,
    "featured": true
  },
  {
    "id": "foto-2026-viernes-santo-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517706/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-04.webp",
    "category": "Viernes Santo",
    "categorySlug": "viernes-santo",
    "eventGroup": "retiros-vigilias",
    "title": "Viernes Santo · 4",
    "caption": "Servicio conmemorativo de Viernes Santo en Iglesia Jerusalén. (Foto 4)",
    "alt": "Viernes Santo en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "Abril 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "adoracion"
    ],
    "tags": [
      "viernes santo",
      "semana santa",
      "abril",
      "cruz",
      "culto"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-viernes-santo-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517706/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-05.webp",
    "category": "Viernes Santo",
    "categorySlug": "viernes-santo",
    "eventGroup": "retiros-vigilias",
    "title": "Viernes Santo · 5",
    "caption": "Servicio conmemorativo de Viernes Santo en Iglesia Jerusalén. (Foto 5)",
    "alt": "Viernes Santo en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "Abril 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "adoracion"
    ],
    "tags": [
      "viernes santo",
      "semana santa",
      "abril",
      "cruz",
      "culto"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-viernes-santo-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517706/iglesia-jerusalen/galeria-2026/viernes-santo/viernes-santo-06.webp",
    "category": "Viernes Santo",
    "categorySlug": "viernes-santo",
    "eventGroup": "retiros-vigilias",
    "title": "Viernes Santo · 6",
    "caption": "Servicio conmemorativo de Viernes Santo en Iglesia Jerusalén. (Foto 6)",
    "alt": "Viernes Santo en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "Abril 2026",
    "ministryKeys": [
      "iglesia",
      "general",
      "pastoral",
      "adoracion"
    ],
    "tags": [
      "viernes santo",
      "semana santa",
      "abril",
      "cruz",
      "culto"
    ],
    "width": 1400,
    "height": 933,
    "featured": false
  },
  {
    "id": "foto-2026-vigilia-febrero-01",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-01.webp",
    "category": "Vigilia de Febrero",
    "categorySlug": "vigilia-febrero",
    "eventGroup": "retiros-vigilias",
    "title": "Vigilia de Febrero · 1",
    "caption": "Noche de oración, intercesión y alabanza en la vigilia de febrero. (Foto 1)",
    "alt": "Vigilia de Febrero en Iglesia Jerusalén, 2026 — fotografía 1",
    "dateLabel": "Febrero 2026",
    "ministryKeys": [
      "intercesion",
      "oracion",
      "iglesia",
      "general"
    ],
    "tags": [
      "vigilia",
      "oracion",
      "intercesion",
      "febrero",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-vigilia-febrero-02",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-02.webp",
    "category": "Vigilia de Febrero",
    "categorySlug": "vigilia-febrero",
    "eventGroup": "retiros-vigilias",
    "title": "Vigilia de Febrero · 2",
    "caption": "Noche de oración, intercesión y alabanza en la vigilia de febrero. (Foto 2)",
    "alt": "Vigilia de Febrero en Iglesia Jerusalén, 2026 — fotografía 2",
    "dateLabel": "Febrero 2026",
    "ministryKeys": [
      "intercesion",
      "oracion",
      "iglesia",
      "general"
    ],
    "tags": [
      "vigilia",
      "oracion",
      "intercesion",
      "febrero",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-vigilia-febrero-03",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-03.webp",
    "category": "Vigilia de Febrero",
    "categorySlug": "vigilia-febrero",
    "eventGroup": "retiros-vigilias",
    "title": "Vigilia de Febrero · 3",
    "caption": "Noche de oración, intercesión y alabanza en la vigilia de febrero. (Foto 3)",
    "alt": "Vigilia de Febrero en Iglesia Jerusalén, 2026 — fotografía 3",
    "dateLabel": "Febrero 2026",
    "ministryKeys": [
      "intercesion",
      "oracion",
      "iglesia",
      "general"
    ],
    "tags": [
      "vigilia",
      "oracion",
      "intercesion",
      "febrero",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-vigilia-febrero-04",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-04.webp",
    "category": "Vigilia de Febrero",
    "categorySlug": "vigilia-febrero",
    "eventGroup": "retiros-vigilias",
    "title": "Vigilia de Febrero · 4",
    "caption": "Noche de oración, intercesión y alabanza en la vigilia de febrero. (Foto 4)",
    "alt": "Vigilia de Febrero en Iglesia Jerusalén, 2026 — fotografía 4",
    "dateLabel": "Febrero 2026",
    "ministryKeys": [
      "intercesion",
      "oracion",
      "iglesia",
      "general"
    ],
    "tags": [
      "vigilia",
      "oracion",
      "intercesion",
      "febrero",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-vigilia-febrero-05",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-05.webp",
    "category": "Vigilia de Febrero",
    "categorySlug": "vigilia-febrero",
    "eventGroup": "retiros-vigilias",
    "title": "Vigilia de Febrero · 5",
    "caption": "Noche de oración, intercesión y alabanza en la vigilia de febrero. (Foto 5)",
    "alt": "Vigilia de Febrero en Iglesia Jerusalén, 2026 — fotografía 5",
    "dateLabel": "Febrero 2026",
    "ministryKeys": [
      "intercesion",
      "oracion",
      "iglesia",
      "general"
    ],
    "tags": [
      "vigilia",
      "oracion",
      "intercesion",
      "febrero",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  },
  {
    "id": "foto-2026-vigilia-febrero-06",
    "url": "https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798517707/iglesia-jerusalen/galeria-2026/vigilia-febrero/vigilia-febrero-06.webp",
    "category": "Vigilia de Febrero",
    "categorySlug": "vigilia-febrero",
    "eventGroup": "retiros-vigilias",
    "title": "Vigilia de Febrero · 6",
    "caption": "Noche de oración, intercesión y alabanza en la vigilia de febrero. (Foto 6)",
    "alt": "Vigilia de Febrero en Iglesia Jerusalén, 2026 — fotografía 6",
    "dateLabel": "Febrero 2026",
    "ministryKeys": [
      "intercesion",
      "oracion",
      "iglesia",
      "general"
    ],
    "tags": [
      "vigilia",
      "oracion",
      "intercesion",
      "febrero",
      "noche"
    ],
    "width": 933,
    "height": 1400,
    "featured": false
  }
];

export const CHURCH_GALLERY_SLIDES_2026: GalleryImage[] = CHURCH_PHOTOS_2026.map((photo) => ({
  id: photo.id,
  url: photo.url,
  caption: photo.caption,
  category: photo.category,
  alt: photo.alt,
}));

let cachedFullGallery: Promise<ChurchPhoto2026[]> | null = null;

export function loadFullGallery2026(): Promise<ChurchPhoto2026[]> {
  if (!cachedFullGallery) {
    cachedFullGallery = fetch('/data/galeria-2026.json')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`No se pudo cargar galeria-2026.json (${response.status})`);
        }
        const payload = (await response.json()) as FullGalleryPayload2026;
        return Array.isArray(payload.photos) ? payload.photos : CHURCH_PHOTOS_2026;
      })
      .catch((error: unknown) => {
        cachedFullGallery = null;
        console.error('Error loading full 2026 gallery JSON:', error);
        return CHURCH_PHOTOS_2026;
      });
  }
  return cachedFullGallery;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getPhotosByCategory(slug: string, source: ChurchPhoto2026[] = CHURCH_PHOTOS_2026): ChurchPhoto2026[] {
  return source.filter((photo) => photo.categorySlug === slug);
}

export function getPhotosByEventGroup(group: EventPhotoGroup, source: ChurchPhoto2026[] = CHURCH_PHOTOS_2026): ChurchPhoto2026[] {
  if (group === 'all') return source;
  return source.filter((photo) => photo.eventGroup === group);
}

const MINISTRY_SLUG_RULES: Array<{ terms: string[]; categories: string[] }> = [
  { terms: ['caballero', 'varon', 'hombre'], categories: ['aniversario-caballeros'] },
  { terms: ['dama', 'mujer', 'senora'], categories: ['aniversario-damas'] },
  { terms: ['joven', 'juventud', 'adolescent'], categories: ['aniversario-jovenes', 'jovenes'] },
  { terms: ['evangelism', 'mision'], categories: ['misiones-bucay', 'aniversario-evangelismo-misiones'] },
  { terms: ['cadete', 'explorador'], categories: ['ascenso-cadetes', 'graduacion-cadetes'] },
  { terms: ['adulto mayor', 'adultos mayores', 'tercera edad'], categories: ['adulto-mayor'] },
  { terms: ['alabanza', 'music', 'adoracion', 'coro', 'danza', 'arte', 'multimedia', 'comunicacion', 'sonido', 'produccion'], categories: ['noche-alabanza'] },
  { terms: ['escuela', 'nino', 'ninez', 'infantil', 'ebv', 'vacacional', 'dominical'], categories: ['escuela-biblica-vacacional'] },
  { terms: ['lider', 'pastor', 'directiva', 'discipul', 'celula', 'grupo'], categories: ['retiro-lideres'] },
  { terms: ['matrimon', 'pareja', 'familia'], categories: ['confraternidad-familiar', 'boda-erickson-roxana'] },
  { terms: ['intercesion', 'oracion', 'vigilia'], categories: ['vigilia-febrero'] },
  { terms: ['apoyo', 'diacon', 'ujier', 'servicio', 'protocolo'], categories: ['aniversario', 'confraternidad-familiar'] },
];

export function getPhotosForMinistry(
  nameOrSlug: string | null | undefined,
  source: ChurchPhoto2026[] = CHURCH_PHOTOS_2026
): ChurchPhoto2026[] {
  const target = normalize(nameOrSlug);
  if (!target) return [];

  const matchedCategories = new Set<string>();
  for (const rule of MINISTRY_SLUG_RULES) {
    if (rule.terms.some((term) => target.includes(term))) {
      rule.categories.forEach((cat) => matchedCategories.add(cat));
    }
  }

  if (matchedCategories.size === 0) {
    return source.filter((photo) =>
      photo.ministryKeys.some((key) => target.includes(normalize(key)) || normalize(key).includes(target))
    );
  }

  return source.filter((photo) => matchedCategories.has(photo.categorySlug));
}

export function getPrimaryPhotoForMinistry(nameOrSlug: string | null | undefined): ChurchPhoto2026 | null {
  const matches = getPhotosForMinistry(nameOrSlug);
  if (matches.length === 0) return null;
  return matches.find((photo) => photo.width >= photo.height) ?? matches[0];
}

// Portadas reales 100% verificadas visualmente (revelado natural sin IA, alojadas en Cloudinary CDN).
export const MINISTRY_VERIFIED_COVERS_2026: ReadonlyArray<{ terms: string[]; url: string }> = [
  { terms: ['caballero', 'varon', 'hombre'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520393/iglesia-jerusalen/portadas-ministerios-2026/caballeros.webp' },
  { terms: ['dama', 'mujer', 'senora'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520395/iglesia-jerusalen/portadas-ministerios-2026/damas.webp' },
  { terms: ['cadete', 'explorador'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520394/iglesia-jerusalen/portadas-ministerios-2026/cadetes.webp' },
  { terms: ['escuela', 'nino', 'ninez', 'infantil', 'ebv', 'vacacional', 'dominical'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520396/iglesia-jerusalen/portadas-ministerios-2026/escuela-dominical.webp' },
  { terms: ['evangelism', 'mision'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520397/iglesia-jerusalen/portadas-ministerios-2026/evangelismo-misiones.webp' },
  { terms: ['joven', 'juventud', 'adolescent'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520397/iglesia-jerusalen/portadas-ministerios-2026/jovenes.webp' },
  { terms: ['alabanza', 'music', 'adoracion', 'coro', 'danza', 'arte', 'multimedia', 'comunicacion', 'sonido', 'produccion'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520398/iglesia-jerusalen/portadas-ministerios-2026/alabanza.webp' },
  { terms: ['adulto mayor', 'adultos mayores', 'tercera edad'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520399/iglesia-jerusalen/portadas-ministerios-2026/adulto-mayor.webp' },
  { terms: ['apoyo', 'lider', 'pastor', 'directiva', 'diacon', 'ujier', 'servicio', 'protocolo'], url: 'https://res.cloudinary.com/degrlmvsq/image/upload/f_auto,q_auto/v1798520391/iglesia-jerusalen/portadas-ministerios-2026/cuerpo-de-apoyo.webp' },
];

export function resolveMinistryCoverPhoto(
  name: string | null | undefined,
  slug: string | null | undefined,
  dbImageUrl?: string | null | undefined
): string | undefined {
  const target = normalize(`${name ?? ''} ${slug ?? ''}`);
  for (const rule of MINISTRY_VERIFIED_COVERS_2026) {
    if (rule.terms.some((term) => target.includes(term))) {
      return rule.url;
    }
  }
  const realPhoto =
    getPrimaryPhotoForMinistry(name || slug) ??
    (slug ? getPrimaryPhotoForMinistry(slug) : null);
  return realPhoto?.url ?? dbImageUrl ?? undefined;
}

const EVENT_FALLBACK_RULES: Array<{ terms: string[]; slug: string }> = [
  { terms: ['aniversario 65', '65 aniversario', '65.o', 'aniversario de la iglesia'], slug: 'aniversario' },
  { terms: ['caballero', 'varon', 'hombre'], slug: 'aniversario-caballeros' },
  { terms: ['dama', 'mujer', 'senora'], slug: 'aniversario-damas' },
  { terms: ['joven', 'juventud', 'adolescent'], slug: 'aniversario-jovenes' },
  { terms: ['bucay', 'mision', 'evangelism'], slug: 'misiones-bucay' },
  { terms: ['ascenso', 'cadete'], slug: 'ascenso-cadetes' },
  { terms: ['graduacion'], slug: 'graduacion-cadetes' },
  { terms: ['boda', 'matrimon', 'pareja'], slug: 'boda-erickson-roxana' },
  { terms: ['navidad', 'naviden', 'cena', 'fin de ano'], slug: 'cena-navidena' },
  { terms: ['biblia', 'desfile', 'marcha'], slug: 'desfile-biblia' },
  { terms: ['adulto mayor', 'tercera edad', 'abuelo'], slug: 'adulto-mayor' },
  { terms: ['vacacional', 'ebv', 'nino', 'infantil', 'escuela biblica', 'escuela dominical'], slug: 'escuela-biblica-vacacional' },
  { terms: ['alabanza', 'adoracion', 'musica', 'concierto', 'noche de alabanza'], slug: 'noche-alabanza' },
  { terms: ['retiro', 'lider', 'capacitacion', 'campamento'], slug: 'retiro-lideres' },
  { terms: ['viernes santo', 'semana santa', 'resurreccion', 'pascua'], slug: 'viernes-santo' },
  { terms: ['vigilia', 'oracion', 'ayuno', 'intercesion'], slug: 'vigilia-febrero' },
  { terms: ['confraternidad', 'familia', 'kermesse', 'integracion'], slug: 'confraternidad-familiar' },
];

const LANDSCAPE_FALLBACKS = CHURCH_PHOTOS_2026.filter(
  (photo) => photo.featured && photo.width >= photo.height
);

function pickStableIndex(seed: string, length: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

export function getFallbackEventImage(
  title: string | null | undefined,
  category?: string | null | undefined
): string {
  const combined = normalize(`${title ?? ''} ${category ?? ''}`);
  for (const rule of EVENT_FALLBACK_RULES) {
    if (rule.terms.some((term) => combined.includes(term))) {
      const matched = getPhotosByCategory(rule.slug);
      if (matched.length > 0) {
        const landscape = matched.filter((photo) => photo.width >= photo.height);
        const pool = landscape.length > 0 ? landscape : matched;
        return pool[pickStableIndex(combined, pool.length)].url;
      }
    }
  }
  const pool = LANDSCAPE_FALLBACKS.length > 0 ? LANDSCAPE_FALLBACKS : CHURCH_PHOTOS_2026;
  return pool[pickStableIndex(combined || 'iglesia', pool.length)].url;
}

export const ANNIVERSARY_65_PHOTOS: ChurchPhoto2026[] = getPhotosByCategory('aniversario');

export const MISSIONS_2026_PHOTOS: ChurchPhoto2026[] = [
  ...getPhotosByCategory('misiones-bucay'),
  ...getPhotosByCategory('aniversario-evangelismo-misiones'),
];
