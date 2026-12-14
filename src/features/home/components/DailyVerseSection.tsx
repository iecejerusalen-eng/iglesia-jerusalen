import './dailyVerseExperience.css';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, RefreshCw, Copy, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import BibleVerseLink from '../../../components/ui/BibleVerseLink';
import { useDailyVerse } from '../hooks/useDailyVerse';
import { useAuthStore } from '../../../store/useAuthStore';
import { parseBibleReferences } from '../../../utils/bibleParser';
import { homeMotion } from './homeExperience';

const backgroundVideos = [
  { src: '/images/verse-misty-valley.mp4', poster: '/images/verse-misty-valley.jpg', credit: 'Magnific', url: 'https://www.magnific.com/free-video/misty-valley_5195' },
  { src: '/images/verse-misty-hills.mp4', poster: '/images/verse-misty-hills.jpg', credit: 'Magnific', url: 'https://www.magnific.com/free-video/misty-hills-thailand_33278' },
  { src: '/images/verse-pine-grove.mp4', poster: '/images/verse-pine-grove.jpg', credit: 'pablopixel en Magnific', url: 'https://www.magnific.com/free-video/row-pine-trees-against-overcast-sky_3535559' },
];

export const DailyVerseSection = () => {
  const { verseData, loading, error, fetchRandomVerse } = useDailyVerse();
  const { firstName } = useAuthStore();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [backgroundIndex, setBackgroundIndex] = useState(0);
  const background = backgroundVideos[backgroundIndex];

  const fetchNextVerse = () => {
    void fetchRandomVerse()?.then(() => {
      setBackgroundIndex((current) => (current + 1) % backgroundVideos.length);
      setVideoUnavailable(false);
    });
  };

  useEffect(() => {
    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!motionPreference) return;
    const onMotionPreference = () => {
      setReducedMotion(motionPreference.matches);
      if (motionPreference.matches) videoRef.current?.pause();
    };
    motionPreference.addEventListener('change', onMotionPreference);
    return () => motionPreference.removeEventListener('change', onMotionPreference);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (reducedMotion) {
      videoRef.current?.pause();
      section.style.setProperty('--verse-parallax-x', '0px');
      section.style.setProperty('--verse-parallax-y', '0px');
      return;
    }

    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) {
      section.style.setProperty('--verse-parallax-x', '0px');
      section.style.setProperty('--verse-parallax-y', '0px');
      return;
    }

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollTarget = 0;
    let scrollCurrent = 0;
    const paint = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.08;
      section.style.setProperty('--verse-parallax-x', `${currentX.toFixed(2)}px`);
      section.style.setProperty('--verse-parallax-y', `${(currentY + scrollCurrent).toFixed(2)}px`);
      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1 || Math.abs(scrollTarget - scrollCurrent) > 0.1) {
        frame = requestAnimationFrame(paint);
      } else {
        frame = 0;
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const onPointerMove = (event: PointerEvent) => {
      if (!canHover || event.pointerType !== 'mouse') return;
      const rect = section.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
      schedule();
    };
    const onPointerLeave = () => { targetX = 0; targetY = 0; schedule(); };
    const onScroll = () => {
      if (!canHover) return;
      const rect = section.getBoundingClientRect();
      scrollTarget = Math.max(-18, Math.min(18, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * -0.025));
      schedule();
    };
    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  const [illuminated, setIlluminated] = useState(false);
  const parsed = verseData?.reference ? parseBibleReferences(verseData.reference)[0] : null;
  const bibleHref = parsed?.bookId
    ? `/recursos/biblia?libro=${parsed.bookId}&capitulo=${parsed.chapter}${parsed.verses ? `&versiculo=${parsed.verses.replace(/\s+/g, '')}` : ''}`
    : '/recursos/biblia';

  const handleCopy = async () => {
    if (!verseData?.text) return;
    try {
      await navigator.clipboard.writeText(`"${verseData.text}" - ${verseData.reference}`);
      toast.success('Versículo copiado al portapapeles');
    } catch {
      toast.error('No se pudo copiar el versículo');
    }
  };

  return (
    <section ref={sectionRef} className="daily-verse-experience" aria-labelledby="daily-verse-heading">
      <img className="daily-verse-landscape" src={background.poster} alt="" loading="lazy" decoding="async" />
      {!reducedMotion && !videoUnavailable && (
        <video
          key={background.src}
          ref={videoRef}
          className="daily-verse-landscape"
          src={background.src}
          poster={background.poster}
          aria-hidden="true"
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoUnavailable(true)}
        />
      )}
      <div className="daily-verse-scrim" aria-hidden="true" />
      <motion.div
        className="daily-verse-panel"
        data-illuminated={illuminated}
        onViewportEnter={() => setIlluminated(true)}
        viewport={homeMotion.viewport}
      >
        <aside className="daily-verse-spine">
          <span className="daily-verse-chapter"><span aria-hidden="true" /> Una pausa para tu alma</span>
          <h2 id="daily-verse-heading">Versículo<br className="hidden md:block" /> del día</h2>
          <div className="daily-verse-book" aria-hidden="true">
            <span className="daily-verse-book-ray" />
            <BookOpen strokeWidth={1} />
            <Sparkles className="daily-verse-book-spark" strokeWidth={1.4} />
          </div>
          <span className="daily-verse-spine-caption">La Palabra nos inspira.<br />La fe nos mueve.</span>
        </aside>

        <div className="daily-verse-page">
          <span className="daily-verse-page-rule" aria-hidden="true" />
          <p className="daily-verse-personal">{firstName ? `${firstName}, este versículo es para ti` : 'Una palabra para acompañar tu día'}</p>
          <div className="daily-verse-reading" aria-live="polite" aria-atomic="true" aria-busy={loading}>
            {loading ? (
              <div role="status" aria-label="Cargando versículo" className="daily-verse-skeleton">
                <span /><span /><span /><span className="sr-only">Cargando versículo…</span>
              </div>
            ) : verseData?.text ? (
              <motion.blockquote
                key={`${verseData.reference}-${verseData.text}`}
                initial={reducedMotion ? false : { opacity: 0.5, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: homeMotion.reveal, ease: homeMotion.ease }}
                className="daily-verse-quote"
              >
                <Link to={bibleHref}>{verseData.text}</Link>
              </motion.blockquote>
            ) : (
              <p className="daily-verse-message">{error || 'No hay un versículo disponible en este momento.'}</p>
            )}
            {!loading && error && verseData?.text && <p className="daily-verse-message">{error}</p>}
            {!loading && verseData?.reference && (
              <div className="daily-verse-reference"><span aria-hidden="true" /> <BibleVerseLink reference={verseData.reference} /></div>
            )}
          </div>
          <div className="daily-verse-actions">
            <Link to={bibleHref} className="daily-verse-read-link">Abrir en la Biblia <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <div className="daily-verse-tools">
              <button onClick={() => void handleCopy()} disabled={loading || !verseData?.text} className="daily-verse-tool" aria-label="Copiar versículo" title="Copiar versículo"><Copy size={16} aria-hidden="true" /><span>Copiar</span></button>
              <button onClick={fetchNextVerse} disabled={loading} className="daily-verse-tool" aria-label="Leer otro versículo" title="Leer otro versículo"><RefreshCw size={16} aria-hidden="true" /><span>{loading ? 'Cargando…' : 'Leer otro'}</span></button>
            </div>
          </div>
        </div>
      </motion.div>
      <a className="daily-verse-credit" href={background.url} target="_blank" rel="noreferrer">
        Video de {background.credit}
      </a>
    </section>
  );
};
