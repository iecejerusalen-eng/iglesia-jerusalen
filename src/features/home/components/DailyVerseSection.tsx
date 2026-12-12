import './dailyVerseExperience.css';
import { useState } from 'react';
import { BookOpen, RefreshCw, Copy, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import BibleVerseLink from '../../../components/ui/BibleVerseLink';
import { useDailyVerse } from '../hooks/useDailyVerse';
import { useAuthStore } from '../../../store/useAuthStore';
import { parseBibleReferences } from '../../../utils/bibleParser';
import { homeMotion } from './homeExperience';

export const DailyVerseSection = () => {
  const { verseData, loading, error, fetchRandomVerse } = useDailyVerse();
  const { firstName } = useAuthStore();
  const reducedMotion = useReducedMotion();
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
    <section className="daily-verse-experience" aria-labelledby="daily-verse-heading">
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
              <button onClick={fetchRandomVerse} disabled={loading} className="daily-verse-tool" aria-label="Leer otro versículo" title="Leer otro versículo"><RefreshCw size={16} aria-hidden="true" /><span>{loading ? 'Cargando…' : 'Leer otro'}</span></button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
