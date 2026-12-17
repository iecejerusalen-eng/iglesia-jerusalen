import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useHomeData } from '../../features/home/hooks/useHomeData';
import '../../features/home/components/homeEditorial.css';
import { HeroSection } from '../../features/home/components/HeroSection';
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
import { HomeAtmosphere } from '../../features/home/components/HomeAtmosphere';
import { ChurchWelcome3D } from '../../features/home/components/ChurchWelcome3D';
import { HomeVisitQuickAccess } from '../../features/home/components/HomeVisitQuickAccess';
import AnniversaryHomeBanner from '../../features/anniversary/components/AnniversaryHomeBanner';
import { ImageGallerySection, type GalleryImage } from '../../components/public/ImageGallerySection';
import { DEFAULT_SECTIONS } from '../../features/home/constants';
import type { PageSection } from '../../features/home/types';

const Home = () => {
  const {
    sections,
    schedules,
    sermons,
    events,
    stats,
    isStatsLoading,
    birthdayMembers,
    isBirthdaysLoading,
    birthdaysError,
    loadingSchedules,
    schedulesError,
    loadingSermons,
    sermonsError,
    loadingEvents,
    eventsError,
    announcements,
    loadingAnnouncements,
    announcementsError
  } = useHomeData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <ChurchWelcome3D />
      <div id="inicio" className="ij-home relative isolate min-h-screen space-y-20 overflow-hidden bg-slate-50 pb-24 transition-colors dark:bg-slate-950 md:space-y-24">
        <HomeAtmosphere />
        <AnniversaryHomeBanner />
        {sections.map((section: PageSection) => {
        const { id, section_type, title, subtitle, content_blocks } = section;

        switch (section_type) {
          case 'custom':
            if (id === 'home_hero') {
              return (
                <div key={id} id={id} className="flex flex-col">
                  <HeroSection sectionData={section} />
                  <HomeVisitQuickAccess schedules={schedules} loading={loadingSchedules} error={schedulesError} />
                  <BentoGridSection latestSermon={sermons[0]} nextEvent={events[0]} />
                </div>
              );
            }
            if (id === 'home_welcome') {
              return (
                <div key={id} id={id} className="flex flex-col">
                  <WelcomeSection sectionData={section} schedules={schedules} />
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
                <ImageGallerySection
                  title={title || ''}
                  subtitle={subtitle || ''}
                  slides={((content_blocks && content_blocks.length > 0) ? content_blocks : (DEFAULT_SECTIONS.find(s => s.id === 'home_gallery')?.content_blocks || [])) as GalleryImage[]}
                />
              </div>
            );

          default:
            return null;
        }
      })}

      <div id="stats_section">
        <StatsSection stats={stats} isLoading={isStatsLoading} />
      </div>
      
      <div id="testimonials_section">
        <section aria-labelledby="testimonials-title" className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-8 sm:py-20">
          <div className="rounded-[2rem] border border-amber-700/15 bg-white/75 px-6 py-10 shadow-sm dark:border-amber-200/15 dark:bg-slate-900/70 sm:px-12 sm:py-14">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-church-gold-emphasis">Historias de comunidad</p>
            <h2 id="testimonials-title" className="mt-4 font-serif text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">Cada historia importa</h2>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600 dark:text-slate-300">¿Quieres compartir tu testimonio o conversar con alguien de la iglesia? Escríbenos para que podamos escucharte.</p>
            <Link to="/contacto" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 px-5 font-semibold text-slate-800 transition-colors hover:border-amber-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:border-white/20 dark:text-white">Habla con nosotros</Link>
            <a href="#inicio" className="ij-return">Volver al inicio ↑</a>
          </div>
        </section>
      </div>

      <CtaBanner />
      </div>
    </>
  );
};

export default Home;
