import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../config/supabase';
import {
  getPhotosForMinistry,
  resolveMinistryCoverPhoto,
} from '../../../data/churchPhotos2026';

export type Photo = { id: string; url: string; caption?: string; alt?: string; hidden?: boolean };
export type Album = {
  id: string;
  tab: string;
  name: string;
  description?: string;
  photos: Photo[];
  hidden?: boolean;
  cover?: string;
  slug?: string;
};
export type Tab = { id: string; name: string; hidden?: boolean; custom?: boolean };
export type Settings = {
  kind: 'community-gallery-v2';
  tabs: Tab[];
  initial: string;
  manual: Album[];
  overrides: Record<
    string,
    Partial<Omit<Album, 'id' | 'slug'>> & {
      excluded?: string[];
      metadata?: Record<string, Pick<Photo, 'caption' | 'alt'>>;
    }
  >;
  order: string[];
  badge: string;
  motion: boolean;
};

export function readGallery(blocks: unknown[]): Settings {
  const first = blocks[0] as Settings | undefined;
  if (first?.kind === 'community-gallery-v2' && Array.isArray(first.tabs)) return first;
  const groups = new Map<string, Album>();
  for (const row of blocks as (Photo & { category?: string })[]) {
    if (!row?.url) continue;
    const name = row.category?.trim() || 'General';
    if (!groups.has(name))
      groups.set(name, { id: 'legacy-' + groups.size, name, tab: 'moments', photos: [] });
    const album = groups.get(name)!;
    album.photos.push({ ...row, id: row.id || album.id + '-' + album.photos.length });
  }
  return {
    kind: 'community-gallery-v2',
    initial: 'departments',
    motion: true,
    badge: 'Comunidad · Galería',
    tabs: [
      { id: 'departments', name: 'Departamentos' },
      { id: 'events', name: 'Eventos' },
      { id: 'moments', name: 'Momentos' },
      { id: 'service', name: 'Servicio' },
    ],
    manual: [...groups.values()],
    overrides: {},
    order: [],
  };
}

function unique(photos: Photo[]) {
  const seen = new Set<string>();
  return photos.filter((p) => {
    if (!p.url) return false;
    const url = p.url.replace(/^https?:\/\/(www\.)?iecejerusalen\.com\//, '/');
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}

export function assemble(config: Settings, sources: Album[]) {
  const result = [...config.manual, ...sources].map((source) => {
    const patch = config.overrides[source.id];
    const album = { ...source, ...patch };
    const photos = unique([
      ...(patch?.photos || []),
      ...source.photos
        .filter((p) => !patch?.excluded?.includes(p.id))
        .map((p) => ({ ...p, ...patch?.metadata?.[p.id] })),
    ]);
    if (album.cover) photos.sort((a, b) => Number(b.id === album.cover) - Number(a.id === album.cover));
    return { ...album, photos };
  });
  const ranks = new Map(config.order.map((id, i) => [id, i]));
  return result.sort((a, b) => (ranks.get(a.id) ?? Infinity) - (ranks.get(b.id) ?? Infinity));
}

export function useGallerySources() {
  const departments = useQuery({
    queryKey: ['community-gallery', 'departments'],
    staleTime: 120000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ministries')
        .select('id,name,slug,category,image_url')
        .order('name');
      if (error) throw error;
      return data;
    },
  });
  const photos = useQuery({
    queryKey: ['community-gallery', 'photos'],
    staleTime: 120000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ministry_gallery_items')
        .select('id,ministry_id,image_url,alt_text,caption')
        .order('sort_order')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const events = useQuery({
    queryKey: ['community-gallery', 'events'],
    staleTime: 120000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('id,title,cover_image_url,start_date')
        .eq('is_public', true)
        .not('cover_image_url', 'is', null)
        .order('start_date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const sources: Album[] = (departments.data || []).map((m) => {
    const items: Photo[] = [];
    const verifiedCover = resolveMinistryCoverPhoto(m.name, m.slug);
    if (verifiedCover) {
      items.push({ id: `verified-cover-${m.slug}`, url: verifiedCover, alt: m.name });
    }
    const direct2026 = getPhotosForMinistry(m.name || m.slug);
    const photos2026 =
      direct2026.length > 0 ? direct2026 : m.slug ? getPhotosForMinistry(m.slug) : [];
    for (const p of photos2026) {
      items.push({ id: p.id, url: p.url, alt: p.alt, caption: p.caption });
    }
    for (const p of (photos.data || []).filter((row) => row.ministry_id === m.id)) {
      items.push({ id: p.id, url: p.image_url, alt: p.alt_text, caption: p.caption });
    }
    if (m.slug === 'dep-cadetes')
      for (let i = 1; i <= 7; i++)
        items.push({
          id: 'cadetes-' + i,
          url: '/images/cadetes/graduacion-2025-03/graduacion-0' + i + '.jpg',
          caption: 'Graduación de Cadetes · Marzo 2025',
        });
    if (items.length === 0 && m.image_url) {
      items.push({ id: 'cover', url: m.image_url, alt: m.name });
    }
    return {
      id: 'ministry-' + m.id,
      name: m.name,
      slug: m.slug,
      tab: m.category === 'servicio' ? 'service' : 'departments',
      photos: unique(items),
    };
  });
  sources.sort((a, b) => b.photos.length - a.photos.length);
  for (const e of events.data || [])
    if (e.cover_image_url)
      sources.push({
        id: 'event-' + e.id,
        name: e.title,
        tab: 'events',
        description: e.start_date?.split('-').reverse().join('/'),
        photos: [{ id: 'cover', url: e.cover_image_url, alt: e.title }],
      });
  const queries = [departments, photos, events];
  return {
    sources,
    loading: queries.some((q) => q.isLoading),
    failed: queries.some((q) => q.isError),
    retry: () =>
      queries.forEach((q) => {
        if (q.isError) void q.refetch();
      }),
  };
}
