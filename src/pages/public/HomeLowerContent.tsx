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
import type { PageSection } from '../../features/home/types';

import type { useHomeData } from '../../features/home/hooks/useHomeData';
type HomeData = ReturnType<typeof useHomeData>;

export function HomeLowerSection({ section, data }: { section: PageSection; data: HomeData }) {
  const { schedules, sermons, events, birthdayMembers, loadingSchedules, schedulesError,
    loadingSermons, sermonsError, loadingEvents, eventsError, announcements, loadingAnnouncements,
    announcementsError, isBirthdaysLoading, birthdaysError } = data;
        const { id, section_type, title, subtitle, content_blocks } = section;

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
                  blocks={content_blocks || []}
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
