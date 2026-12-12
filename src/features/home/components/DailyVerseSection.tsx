import './dailyVerseExperience.css';
import { BookOpen, RefreshCw, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import BibleVerseLink from '../../../components/ui/BibleVerseLink';
import { useDailyVerse } from '../hooks/useDailyVerse';
import { useAuthStore } from '../../../store/useAuthStore';
import { parseBibleReferences } from '../../../utils/bibleParser';
import { VerseReactBitsShinyText } from './VerseReactBitsShinyText';

export const DailyVerseSection = () => {
  const { verseData, loading, error, fetchRandomVerse } = useDailyVerse();
  const { firstName } = useAuthStore();

  const handleCopy = async () => {
    if (verseData && verseData.text) {
      const textToCopy = `"${verseData.text}" - ${verseData.reference}`;
      try {
        await navigator.clipboard.writeText(textToCopy);
        toast.success('Versículo copiado al portapapeles');
      } catch {
        toast.error('No se pudo copiar el versículo');
      }
    }
  };

  return (
    <section className="daily-verse-experience max-w-6xl mx-auto px-4 md:px-8 mt-16 mb-16 relative">
      {/* Decorative background blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[150%] bg-amber-50/50 dark:bg-amber-900/10 blur-3xl -z-10 rounded-[100%]" />
      
      <div className="daily-verse-panel p-8 md:p-16 rounded-[2rem] relative overflow-hidden">
        {/* Subtle decorative quote mark */}
        <div className="absolute -top-6 -left-6 text-9xl text-amber-100 dark:text-amber-950/30 font-serif opacity-50 select-none pointer-events-none">
          "
        </div>

        <div aria-hidden="true" className="daily-verse-orbit daily-verse-orbit-one" /><div aria-hidden="true" className="daily-verse-orbit daily-verse-orbit-two" />
        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/40 text-church-gold-emphasis dark:text-church-gold-light text-xs font-bold uppercase tracking-wider mb-2">
            <BookOpen size={14} />
            <VerseReactBitsShinyText>Versículo del Día</VerseReactBitsShinyText>
          </div>

          {loading ? (
            <div role="status" aria-label="Cargando versículo" className="space-y-4 w-full max-w-2xl motion-safe:animate-pulse">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-5/6 mx-auto"></div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-4/6 mx-auto"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-32 mx-auto mt-6"></div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-6" aria-live="polite" aria-atomic="true">
              {error || !verseData?.text ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                  {error || 'No hay un versículo disponible en este momento.'}
                </p>
              ) : (
                <div className="space-y-4">
                  <p className="text-church-gold-emphasis dark:text-church-gold-light font-medium italic text-lg mb-2">
                    {firstName ? `${firstName}, este versículo es para ti:` : 'Hola, este versículo es para ti:'}
                  </p>
                  <Link 
                    to={
                      verseData?.reference 
                        ? (() => {
                            const parsed = parseBibleReferences(verseData.reference)[0];
                            if (parsed && parsed.bookId) {
                              const versiculoParam = parsed.verses ? `&versiculo=${parsed.verses.replace(/\s+/g, '')}` : '';
                              return `/recursos/biblia?libro=${parsed.bookId}&capitulo=${parsed.chapter}${versiculoParam}`;
                            }
                            return '/recursos/biblia';
                          })()
                        : '/recursos/biblia'
                    }
                    className="block hover:opacity-80 transition-opacity"
                  >
                    <p key={verseData?.reference} className="daily-verse-quote text-xl md:text-3xl lg:text-4xl font-serif leading-relaxed">
                      "{verseData?.text}"
                    </p>
                  </Link>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
                {!error && verseData?.text && verseData?.reference && <span className="text-base md:text-lg font-bold text-church-gold-emphasis dark:text-church-gold-light font-mono bg-amber-50 dark:bg-amber-950/30 px-4 py-1 rounded-lg border border-amber-200/50 dark:border-amber-900/50">
                  <BibleVerseLink reference={verseData.reference} />
                </span>}
                
                <div className="flex gap-2">
                  {!error && verseData?.text && (
                    <button 
                      onClick={() => void handleCopy()}
                      className="p-3 text-primary hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      title="Copiar versículo"
                      aria-label="Copiar versículo"
                    >
                      <Copy size={16} />
                    </button>
                  )}
                  <button 
                    onClick={fetchRandomVerse}
                    className="p-3 text-primary hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title="Leer otro versículo"
                    aria-label="Leer otro versículo"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
