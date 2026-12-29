import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { StatsSection } from '../../features/home/components/StatsSection';
import { WelcomeSection } from '../../features/home/components/WelcomeSection';
import { DailyVerseSection } from '../../features/home/components/DailyVerseSection';
import { SchedulesSection } from '../../features/home/components/SchedulesSection';
import { EventsSection } from '../../features/home/components/EventsSection';
import { ChurchAnnouncementsSection } from '../../features/announcements/components/ChurchAnnouncementsSection';
import { SermonsSection } from '../../features/home/components/SermonsSection';
import { BirthdaysSection } from '../../features/home/components/BirthdaysSection';
import { GenericSection } from '../../features/home/components/GenericSection';
import { DonationsSection } from '../../features/home/components/DonationsSection';
import { CtaBanner } from '../../features/home/components/CtaBanner';
import { BentoGridSection } from '../../features/home/components/BentoGridSection';
import { CommunityGallery } from '../../features/home/gallery/CommunityGallery';
import type { Album, Photo, Settings } from '../../features/home/gallery/albums';
import type { GalleryImage } from '../../components/public/ImageGallerySection';
import ChurchPhotoMarquee from '../../components/public/gallery2026/ChurchPhotoMarquee';
import {
  CHURCH_GALLERY_SLIDES_2026,
  CHURCH_PHOTOS_2026,
  TOTAL_PHOTOS_2026,
} from '../../data/churchPhotos2026';
import type { PageSection } from '../../features/home/types';

import type { useHomeData } from '../../features/home/hooks/useHomeData';
type HomeData = ReturnType<typeof useHomeData>;

type GalleryContentBlock = NonNullable<PageSection['content_blocks']>[number] & {
  url?: string;
  caption?: string;
  category?: string;
  alt?: string;
};

function toGalleryImage(block: GalleryContentBlock): GalleryImage | null {
  const url =
    ('url' in block && typeof block.url === 'string' ? block.url : undefined)
    || ('imageUrl' in block && typeof block.imageUrl === 'string' ? block.imageUrl : undefined)
    || (typeof block.image_url === 'string' ? block.image_url : undefined);
  if (!url) return null;
  const caption =
    ('caption' in block && typeof block.caption === 'string' ? block.caption : undefined)
    || ('imageCaption' in block && typeof block.imageCaption === 'string' ? block.imageCaption : undefined);
  const category = 'category' in block && typeof block.category === 'string' ? block.category : undefined;
  const alt =
    ('alt' in block && typeof block.alt === 'string' ? block.alt : undefined)
    || ('imageCaption' in block && typeof block.imageCaption === 'string' ? block.imageCaption : undefined)
    || caption;
  return {
    id: block.id,
    url,
    caption,
    category,
    alt,
  };
}

function mergeGallerySlides(contentBlocks?: PageSection['content_blocks']): GalleryImage[] {
  const merged: GalleryImage[] = [];
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();

  const appendSlide = (slide: GalleryImage) => {
    const normalizedUrl = slide.url.trim();
    if (!normalizedUrl || seenIds.has(slide.id) || seenUrls.has(normalizedUrl)) return;
    seenIds.add(slide.id);
    seenUrls.add(normalizedUrl);
    merged.push(slide);
  };

  CHURCH_GALLERY_SLIDES_2026.forEach(appendSlide);
  (contentBlocks ?? []).forEach((block) => {
    const slide = toGalleryImage(block);
    if (slide) appendSlide(slide);
  });

  return merged;
}

function isCommunityGallerySettings(value: unknown): value is Settings {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { kind?: unknown; tabs?: unknown };
  return candidate.kind === 'community-gallery-v2' && Array.isArray(candidate.tabs);
}

function normalizePhotoUrl(url: string): string {
  return url.trim().replace(/^https?:\/\/(www\.)?iecejerusalen\.com\//, '/');
}

function mergeCommunityGalleryBlocks(contentBlocks?: PageSection['content_blocks']): unknown[] {
  const rawBlocks = contentBlocks as unknown[] | undefined;
  if (rawBlocks && rawBlocks.length > 0 && isCommunityGallerySettings(rawBlocks[0])) {
    const settings = rawBlocks[0];
    const seenIds = new Set<string>();
    const seenUrls = new Set<string>();

    const existingManual = settings.manual.map((album) => ({
      ...album,
      photos: album.photos.map((photo) => {
        seenIds.add(photo.id);
        seenUrls.add(normalizePhotoUrl(photo.url));
        return photo;
      }),
    }));

    const albumsByName = new Map<string, Album>();
    existingManual.forEach((album) => {
      albumsByName.set(album.name.trim().toLocaleLowerCase('es'), album);
    });

    const appendedAlbums: Album[] = [];
    for (const slide of CHURCH_GALLERY_SLIDES_2026) {
      const normalizedUrl = normalizePhotoUrl(slide.url);
      if (!normalizedUrl || seenIds.has(slide.id) || seenUrls.has(normalizedUrl)) continue;
      seenIds.add(slide.id);
      seenUrls.add(normalizedUrl);

      const categoryName = slide.category?.trim() || 'General';
      const key = categoryName.toLocaleLowerCase('es');
      const photo: Photo = {
        id: slide.id,
        url: slide.url,
        caption: slide.caption,
        alt: slide.alt,
      };
      const existing = albumsByName.get(key);
      if (existing) {
        existing.photos = [...existing.photos, photo];
      } else {
        const newAlbum: Album = {
          id: `galeria-2026-${appendedAlbums.length}`,
          tab: 'moments',
          name: categoryName,
          photos: [photo],
        };
        albumsByName.set(key, newAlbum);
        appendedAlbums.push(newAlbum);
      }
    }

    return [{
      ...settings,
      manual: [...existingManual, ...appendedAlbums],
    }];
  }

  return mergeGallerySlides(contentBlocks);
}

export function HomeLowerSection({ section, data }: { section: PageSection; data: HomeData }) {
  const { schedules, sermons, events, birthdayMembers, loadingSchedules, schedulesError,
    loadingSermons, sermonsError, loadingEvents, eventsError, announcements, loadingAnnouncements,
    announcementsError, isBirthdaysLoading, birthdaysError } = data;
        const { id, section_type, title, subtitle, content_blocks } = section;
        const galleryBlocks = useMemo(
          () => (section_type === 'system_gallery' ? mergeCommunityGalleryBlocks(content_blocks) : []),
          [section_type, content_blocks]
        );
        const marqueeHighlights = useMemo(() => {
          if (section_type !== 'system_gallery') return [];
          const picked: typeof CHURCH_PHOTOS_2026 = [];
          const seen = new Set<string>();
          for (const photo of CHURCH_PHOTOS_2026) {
            if (photo.width >= photo.height && !seen.has(photo.categorySlug)) {
              seen.add(photo.categorySlug);
              picked.push(photo);
            }
          }
          if (picked.length < 12) {
            for (const photo of CHURCH_PHOTOS_2026) {
              if (picked.length >= 16) break;
              if (!seen.has(photo.categorySlug)) {
                seen.add(photo.categorySlug);
                picked.push(photo);
              }
            }
          }
          return picked;
        }, [section_type]);

        switch (section_type) {
          case 'custom':
            if (id === 'home_hero') {
              return <BentoGridSection latestSermon={sermons[0]} nextEvent={events[0]} />;
            }
            if (id === 'home_welcome') {
              return (
                <div key={id} id={id} className="flex flex-col">
                  <WelcomeSection sectionData={section} />
                  <DailyVerseSection />
                </div>
              );
            }
            if (id === 'home_donations') {
              return (
                <div key={id} id={id}>
                  <DonationsSection sectionData={section} />
                </div>
              );
            }
            return (
              <div key={id} id={id}>
                <GenericSection sectionData={section} />
              </div>
            );

          case 'system_schedules':
            return (
              <div key={id} id={id}>
                <SchedulesSection
                  sectionData={section}
                  schedules={schedules}
                  loading={loadingSchedules}
                  error={schedulesError}
                />
              </div>
            );

          case 'system_events':
            return (
              <div key={id} id={id}>
                <div id="home_announcements">{announcementsError ? <p role="status" className="mx-auto mb-8 max-w-6xl px-4 text-sm text-slate-500 dark:text-slate-400">Los anuncios no están disponibles temporalmente.</p> : <ChurchAnnouncementsSection announcements={announcements} loading={loadingAnnouncements} />}</div>
                <EventsSection
                  sectionData={section}
                  events={events}
                  loading={loadingEvents}
                  error={eventsError}
                />
              </div>
            );

          case 'system_sermons':
            return (
              <div key={id} id={id}>
                <SermonsSection
                  sectionData={section}
                  sermons={sermons}
                  loading={loadingSermons}
                  error={sermonsError}
                />
              </div>
            );

          case 'system_birthdays':
            return (
              <div key={id} id={id}>
                <BirthdaysSection
                  sectionData={section}
                  birthdayMembers={birthdayMembers}
                  loading={isBirthdaysLoading}
                  error={birthdaysError}
                />
              </div>
            );

          case 'system_gallery':
            return (
              <div key={id} id={id}>
                <CommunityGallery
                  title={title || ''}
                  subtitle={subtitle || ''}
                  blocks={galleryBlocks}
                />
                <ChurchPhotoMarquee
                  photos={marqueeHighlights}
                  title="Un año en movimiento"
                  subtitle={`Explora momentos reales de nuestras 20 celebraciones y accede al archivo completo de ${TOTAL_PHOTOS_2026} fotografías.`}
                  ctaTo="/galeria-2026"
                  ctaLabel={`Ver las ${TOTAL_PHOTOS_2026} fotos 2026`}
                />
              </div>
            );

          default:
            return null;
        }

}
export function HomeLowerFooter({ data }: { data: HomeData }) {
  const { stats, isStatsLoading } = data;
  return <>
      <div id="stats_section">
        <StatsSection stats={stats} isLoading={isStatsLoading} />
      </div>

      <section id="testimonials_section" aria-labelledby="testimonials-title">
        <img src="/images/cuadrangular/palabra-abierta.webp" width="1774" height="887"
          loading="lazy" decoding="async" alt="Biblia abierta" />
        <div className="story-glass">
          <p>Historias de comunidad</p>
          <h2 id="testimonials-title">Cada historia <span>importa</span></h2>
          <p>¿Quieres compartir tu testimonio o conversar con alguien de la iglesia? Queremos escucharte.</p>
          <Link to="/contacto">Habla con nosotros <span aria-hidden="true">↗</span></Link>
          <a href="#inicio" className="ij-return" aria-label="Volver al inicio" title="Volver al inicio">↑</a>
        </div>
      </section>

      <CtaBanner />

  </>;
}
