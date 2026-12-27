import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, BookOpen, ChevronLeft, ChevronRight, Copy, X, 
  RefreshCw, ZoomIn, ZoomOut, CornerDownRight, 
  Info, HelpCircle, Play, Square, Settings, Maximize, Minimize, PenTool, Palette, Trash2, Share2
} from 'lucide-react';
import { toast } from 'sonner';
import { BIBLE_BOOKS } from '../../config/bibleBooks';
import type { BibleBook } from '../../config/bibleBooks';
import { parseVerseRange, parseBibleReferences } from '../../utils/bibleParser';
import BibleIndexes from '../../components/public/bible/BibleIndexes';
import { useBibleStudy } from '../../hooks/useBibleStudy';
import VerseImageShareModal from '../../components/public/bible/VerseImageShareModal';
import './bibleReader.css';

interface Verse {
  verse: string;
  number: number;
  study: string | null;
  id: number;
}

interface ChapterData {
  testament: string;
  name: string;
  num_chapters: number;
  chapter: number;
  vers: Verse[];
}

interface SearchResult {
  verse: string;
  study: string | null;
  number: number;
  id: number;
  book: string;
  chapter: number;
}

interface SearchMeta {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
}

export interface BollsVerse {
  pk?: number;
  verse: number;
  text?: string;
}

interface BollsSearchResult {
  pk?: number;
  verse: number;
  text?: string;
  book: number;
  chapter: number;
}

const BIBLE_VERSIONS = [
  { id: 'rv1960', name: 'Reina Valera 1960 (RVR1960)' },
  { id: 'nvi', name: 'Nueva Versión Internacional (NVI)' },
  { id: 'dhh', name: 'Dios Habla Hoy (DHH)' },
  { id: 'pdt', name: 'Palabra de Dios para Todos (PDT)' },
  { id: 'kjv', name: 'King James Version (KJV)' },
  { id: 'rv1995', name: 'Reina Valera 1995 (RV1995)' },
];

/**
 * Helper robusto para peticiones HTTP con reintentos y tiempo límite.
 */
const fetchWithRetry = async (url: string, retries = 3, baseDelay = 1000, timeout = 8000): Promise<Response> => {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(id);
      
      if (res.ok) return res;
      // No reintentar en errores de cliente 4xx (excepto 429 Too Many Requests)
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        return res;
      }
      if (i === retries - 1) return res;
    } catch (error) {
      if (i === retries - 1) throw error;
    }
    // Exponential backoff
    await new Promise(resolve => setTimeout(resolve, baseDelay * Math.pow(2, i)));
  }
  throw new Error("Unreachable");
};

type BibleReaderProps = { embedded?: boolean; onChapterNavigate?: (bookId: string, chapter: number) => void };

function BibleReaderContent({ embedded = false, onChapterNavigate }: BibleReaderProps = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Route/Query State
  const version = searchParams.get('version') || 'rv1960';
  const bookId = searchParams.get('libro') || 'genesis';
  const chapterNum = parseInt(searchParams.get('capitulo') || '1', 10);
  const searchQuery = searchParams.get('q') || '';
  const searchPage = parseInt(searchParams.get('page') || '1', 10);

  // UI / Logic States
  const [chapterData, setChapterData] = useState<ChapterData | null>(null);
  const [loading, setLoading] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(18); // Default 18px
  const [fontFamily, setFontFamily] = useState<'sans' | 'serif'>('serif');
  const [theme, setTheme] = useState<'light' | 'dark' | 'sepia'>('light');
  const [focusMode, setFocusMode] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Study Features
  const { highlights, notes, addHighlight, removeHighlight, saveNote, deleteNote } = useBibleStudy(bookId, chapterNum);
  const [noteOpenForVerse, setNoteOpenForVerse] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Search Results
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchMeta, setSearchMeta] = useState<SearchMeta | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  // Verses Selection Mode
  const [selectedVerses, setSelectedVerses] = useState<number[]>([]);
  const [activeSearchInput, setActiveSearchInput] = useState(searchQuery);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Modal selector State
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const indexDialogRef = useRef<HTMLDivElement>(null);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [indexSearch, setIndexSearch] = useState('');
  const [selectedBookForChapters, setSelectedBookForChapters] = useState<BibleBook | null>(null);
  const [indexTab, setIndexTab] = useState<'Antiguo' | 'Nuevo'>('Antiguo');

  // Highlighted Verses (from search redirect or query param)
  const [highlightedVerses, setHighlightedVerses] = useState<number[]>([]);
  const highlightedVerseRef = useRef<HTMLDivElement>(null);

  // Sync 'versiculo' query param with highlightedVerse state
  const searchParamsVerse = searchParams.get('versiculo');
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchParamsVerse) {
        const vNums = parseVerseRange(searchParamsVerse);
        if (vNums.length > 0) {
          setHighlightedVerses(vNums);
        } else {
          setHighlightedVerses([]);
        }
      } else {
        setHighlightedVerses([]);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParamsVerse]);

  // Scroll dismiss scroll listener
  useEffect(() => {
    if (highlightedVerses.length === 0) return;
    
    const initialScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = Math.abs(currentScrollY - initialScrollY);
      if (diff > 80) {
        setHighlightedVerses([]);
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('versiculo');
        setSearchParams(newParams, { replace: true });
      }
    };

    const timer = setTimeout(() => {
      window.addEventListener('scroll', handleScroll);
    }, 800);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [highlightedVerses, searchParams, setSearchParams]);

  // Simple client caching of chapter requests
  const chapterCache = useRef<Record<string, ChapterData>>({});

  // Active Bible Book Meta
  const currentBook = useMemo(() => {
    return BIBLE_BOOKS.find(b => b.id === bookId) || BIBLE_BOOKS[0];
  }, [bookId]);

  // Normalize book names from API
  const findBookByIdOrName = (nameOrId: string): BibleBook | undefined => {
    const normalized = nameOrId.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, '-');
    
    return BIBLE_BOOKS.find(b => 
      b.id === normalized || 
      b.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === normalized ||
      b.abbrev.toLowerCase() === normalized
    );
  };

  // Clear search metadata helper (declared as hoisted function to avoid temporal dead zone)
  function setIndexMetaNull() {
    setSearchResults([]);
    setSearchMeta(null);
  }

  // Fetch Chapter Text
  useEffect(() => {
    if (searchQuery) return; // Don't fetch chapters if search query is active
    
    const cacheKey = `${version}-${bookId}-${chapterNum}`;
    if (chapterCache.current[cacheKey]) {
      setChapterData(chapterCache.current[cacheKey]);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    const fetchChapter = async () => {
      setLoading(true);
      setError(null);
      try {
        const bookIndex = BIBLE_BOOKS.findIndex(b => b.id === bookId);
        if (bookIndex === -1) throw new Error('Libro no encontrado');
        const currentBookObj = BIBLE_BOOKS[bookIndex];
        const bollsBookId = bookIndex + 1;
        const bollsVersion = version.toUpperCase();
        
        let data: ChapterData | null = null;

        try {
          const url = `https://bolls.life/get-chapter/${bollsVersion}/${bollsBookId}/${chapterNum}/`;
          const res = await fetchWithRetry(url, 2, 1000, 5000);
          if (!res.ok) throw new Error('Bolls API Error');
          const rawVerses = await res.json();
          if (!Array.isArray(rawVerses) || rawVerses.length === 0) throw new Error('Capítulo vacío');
          data = {
            testament: currentBookObj.testament,
            name: currentBookObj.name,
            num_chapters: currentBookObj.chapters,
            chapter: chapterNum,
            vers: rawVerses.map((v: BollsVerse) => ({
              id: v.pk || v.verse,
              number: v.verse,
              verse: v.text ? v.text.replace(/<[^>]*>?/gm, '') : '',
              study: null
            }))
          };
        } catch (err) {
          throw new Error('No se pudo cargar esta versión. Comprueba tu conexión y vuelve a intentarlo.', { cause: err });
        }

        if (!data) throw new Error('Data empty');

        // Cache the result
        chapterCache.current[cacheKey] = data;
        if (!cancelled) setChapterData(data);

        // PREFETCH NEXT CHAPTER (only via bolls.life for speed, silent fail)
        setTimeout(() => {
          try {
            const nextChapter = chapterNum + 1;
            if (nextChapter <= currentBookObj.chapters) {
              const nextCacheKey = `${version}-${bookId}-${nextChapter}`;
              if (!chapterCache.current[nextCacheKey]) {
                const nextUrl = `https://bolls.life/get-chapter/${bollsVersion}/${bollsBookId}/${nextChapter}/`;
                fetchWithRetry(nextUrl, 1, 1000, 3000).then(r => r.json()).then(rawNext => {
                  chapterCache.current[nextCacheKey] = {
                    testament: currentBookObj.testament,
                    name: currentBookObj.name,
                    num_chapters: currentBookObj.chapters,
                    chapter: nextChapter,
                    vers: rawNext.map((v: BollsVerse) => ({
                      id: v.pk || v.verse,
                      number: v.verse,
                      verse: v.text ? v.text.replace(/<[^>]*>?/gm, '') : '',
                      study: null
                    }))
                  };
                }).catch(() => {});
              }
            }
          } catch { /* ignore prefetch errors */ }
        }, 1000);
      } catch (err) {
        console.error(err);
        const errorMsg = err instanceof Error ? err.message : 'Error de conexión con la API de la Biblia.';
        if (!cancelled) setError(errorMsg);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchChapter();
    return () => { cancelled = true; };
  }, [version, bookId, chapterNum, searchQuery, retryCount]);

  // Fetch Search Results
  useEffect(() => {
    if (!searchQuery) {
      // Avoid calling setState synchronously to prevent cascading renders
      const timer = setTimeout(() => {
        setIndexMetaNull();
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;
    const fetchSearch = async () => {
      setSearchLoading(true);
      setSearchError(null);
      setSearchResults([]);
      setSearchMeta(null);
      try {
        const bollsVersion = version.toUpperCase();
        const url = `https://bolls.life/search/${bollsVersion}/?search=${encodeURIComponent(searchQuery)}&match_case=false`;
        const res = await fetchWithRetry(url, 3, 1000, 10000); // 10s timeout para búsquedas pesadas
        if (!res.ok) throw new Error('Error al buscar pasajes bíblicos. La conexión falló o el servidor tardó demasiado.');
        const rawData = await res.json();
        
        const pageSize = 20;
        const total = rawData.length;
        const pageCount = Math.ceil(total / pageSize);
        const paginatedData = rawData.slice((searchPage - 1) * pageSize, searchPage * pageSize);
        
        const mappedResults: SearchResult[] = paginatedData.map((res: BollsSearchResult) => {
           const bookObj = BIBLE_BOOKS[res.book - 1];
           return {
             id: res.pk || Math.random(),
             number: res.verse,
             verse: res.text ? res.text.replace(/<[^>]*>?/gm, '') : '',
             study: null,
             book: bookObj ? bookObj.name : String(res.book),
             chapter: res.chapter
           };
        });

        if (cancelled) return;
        setSearchResults(mappedResults);
        setSearchMeta({
          page: searchPage,
          pageSize,
          total,
          pageCount
        });
      } catch (err) {
        console.error(err);
        if (!cancelled) setSearchError('No se pudo completar la búsqueda. Comprueba tu conexión y vuelve a intentarlo.');
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    };

    const timer = setTimeout(fetchSearch, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [version, searchQuery, searchPage, retryCount]);

  useEffect(() => {
    if (!isIndexOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = indexDialogRef.current;
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])') ?? []);
    focusable()[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setIsIndexOpen(false); return; }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.removeEventListener('keydown', handleKey); previousFocus?.focus(); };
  }, [isIndexOpen]);

  // Scroll to Highlighted Verse
  useEffect(() => {
    if (chapterData && highlightedVerses.length > 0 && !loading) {
      const timer = setTimeout(() => {
        if (highlightedVerseRef.current) {
          highlightedVerseRef.current.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
          // Highlight flash effect is handled by Tailwind animation classes
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [chapterData, highlightedVerses, loading]);

  // Route updates helper
  const updateRoute = (params: Record<string, string | number | null>) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(params).forEach(([key, val]) => {
      if (val === null) {
        newParams.delete(key);
      } else {
        newParams.set(key, String(val));
      }
    });
    setSearchParams(newParams);
    if (embedded && (Object.hasOwn(params, 'libro') || Object.hasOwn(params, 'capitulo'))) {
      const nextBookId = params.libro === null ? bookId : String(params.libro ?? bookId);
      const nextChapter = params.capitulo === null ? chapterNum : Number(params.capitulo ?? chapterNum);
      if (Number.isInteger(nextChapter)) onChapterNavigate?.(nextBookId, nextChapter);
    }
  };

  // Selection/Copy Mechanics
  const toggleVerseSelection = (verseNum: number) => {
    if (selectedVerses.includes(verseNum)) {
      setSelectedVerses(selectedVerses.filter(v => v !== verseNum));
    } else {
      setSelectedVerses([...selectedVerses, verseNum].sort((a, b) => a - b));
    }
  };

  // Format and build passage reference
  const getReferenceString = (verses: number[]) => {
    if (verses.length === 0) return '';
    const sorted = [...verses].sort((a, b) => a - b);
    const groups: string[] = [];
    let start = sorted[0];
    let prev = sorted[0];

    for (let i = 1; i <= sorted.length; i++) {
      const curr = sorted[i];
      if (curr === prev + 1) {
        prev = curr;
      } else {
        if (start === prev) {
          groups.push(`${start}`);
        } else {
          groups.push(`${start}-${prev}`);
        }
        start = curr;
        prev = curr;
      }
    }

    const versionMeta = BIBLE_VERSIONS.find(v => v.id === version);
    const verName = versionMeta ? versionMeta.name : version.toUpperCase();
    return `${currentBook.name} ${chapterNum}:${groups.join(', ')} (${verName})`;
  };

  // Copy Action
  const handleCopySelection = (onlyText: boolean) => {
    if (!chapterData || selectedVerses.length === 0) return;

    const selectedVersesData = chapterData.vers.filter(v => selectedVerses.includes(v.number));
    
    // Concatenate text
    let text = selectedVersesData.map(v => `[${v.number}] ${v.verse}`).join(' ');

    if (!onlyText) {
      const ref = getReferenceString(selectedVerses);
      text = `"${text}" - ${ref}`;
    }

    navigator.clipboard.writeText(text);
    toast.success(onlyText ? 'Texto copiado al portapapeles 📋' : 'Pasaje copiado con cita bíblica 📖');
    setSelectedVerses([]); // Clear selection after copy
  };

  // Quick Copy single verse
  const handleCopySingle = (
    verse: { verse: string; number: number }, 
    withRef: boolean, 
    customBook?: string, 
    customChapter?: number
  ) => {
    let text = verse.verse;
    if (withRef) {
      const versionMeta = BIBLE_VERSIONS.find(v => v.id === version);
      const verName = versionMeta ? versionMeta.name : version.toUpperCase();
      const bName = customBook || currentBook.name;
      const cNum = customChapter || chapterNum;
      text = `"${text}" (${bName} ${cNum}:${verse.number} ${verName})`;
    }
    navigator.clipboard.writeText(text);
    toast.success('Versículo copiado al portapapeles');
  };

  // Chapter navigation (Prev/Next)
  const navigateChapter = (dir: 'prev' | 'next') => {
    setSelectedVerses([]);
    setHighlightedVerses([]);

    const bookIdx = BIBLE_BOOKS.findIndex(b => b.id === bookId);
    if (bookIdx === -1) return;

    if (dir === 'next') {
      if (chapterNum < currentBook.chapters) {
        updateRoute({ capitulo: chapterNum + 1 });
      } else if (bookIdx < BIBLE_BOOKS.length - 1) {
        const nextBook = BIBLE_BOOKS[bookIdx + 1];
        updateRoute({ libro: nextBook.id, capitulo: 1 });
      } else {
        toast.info('Estás en el último capítulo de la Biblia.');
      }
    } else {
      if (chapterNum > 1) {
        updateRoute({ capitulo: chapterNum - 1 });
      } else if (bookIdx > 0) {
        const prevBook = BIBLE_BOOKS[bookIdx - 1];
        updateRoute({ libro: prevBook.id, capitulo: prevBook.chapters });
      } else {
        toast.info('Estás en el primer capítulo de la Biblia.');
      }
    }
  };

  // TTS
  const toggleAudio = () => {
    if (!chapterData) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }
    const text = chapterData.vers.map(v => v.verse).join('. ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.onend = () => setIsPlayingAudio(false);
    window.speechSynthesis.speak(utterance);
    setIsPlayingAudio(true);
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Swipe Gestures
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.targetTouches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (diff > 50) navigateChapter('next');
    if (diff < -50) navigateChapter('prev');
    setTouchStart(null);
  };
  // Search logic handler
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = activeSearchInput.trim();
    if (query === '') {
      updateRoute({ q: null, page: null });
    } else {
      // Intento parsear como referencia bíblica (ej. "Sa 23 7")
      const parsed = parseBibleReferences(query);
      if (parsed.length > 0 && parsed[0].bookId) {
        const p = parsed[0];
        updateRoute({ 
          libro: p.bookId, 
          capitulo: p.chapter || 1, 
          versiculo: p.verses ? p.verses.replace(/\s+/g, '') : null,
          q: null,
          page: null
        });
        if (p.verses) {
          setHighlightedVerses(parseVerseRange(p.verses));
        }
        setSelectedVerses([]);
        setActiveSearchInput('');
      } else {
        updateRoute({ q: query, page: 1 });
      }
    }
  };

  const clearSearch = () => {
    setActiveSearchInput('');
    updateRoute({ q: null, page: null });
  };

  // Jump from search result to reading passage
  const jumpToPassage = (res: SearchResult) => {
    const book = findBookByIdOrName(res.book);
    if (!book) {
      toast.error('No se pudo encontrar el libro especificado.');
      return;
    }
    
    setHighlightedVerses([res.number]);
    setSelectedVerses([]);
    
    // Clear search and load passage
    updateRoute({
      libro: book.id,
      capitulo: res.chapter,
      q: null,
      page: null
    });
    setActiveSearchInput('');
  };

  // Index Picker Helpers
  const filteredBooks = useMemo(() => {
    const searchLower = indexSearch.toLowerCase();
    return BIBLE_BOOKS.filter(b => 
      b.name.toLowerCase().includes(searchLower) || 
      b.abbrev.toLowerCase().includes(searchLower)
    );
  }, [indexSearch]);

  const otBooks = useMemo(() => filteredBooks.filter(b => b.testament === 'Antiguo'), [filteredBooks]);
  const ntBooks = useMemo(() => filteredBooks.filter(b => b.testament === 'Nuevo'), [filteredBooks]);

  const selectBookForIndex = (book: BibleBook) => {
    if (book.chapters === 1) {
      // Direct load if book has only 1 chapter (e.g. Abdías, Filemón, Judas, etc.)
      setSelectedVerses([]);
      updateRoute({ libro: book.id, capitulo: 1 });
      setIsIndexOpen(false);
      setIndexSearch('');
      setSelectedBookForChapters(null);
    } else {
      setSelectedBookForChapters(book);
    }
  };

  const selectChapterFromIndex = (chap: number) => {
    if (selectedBookForChapters) {
      setSelectedVerses([]);
      updateRoute({ libro: selectedBookForChapters.id, capitulo: chap });
      setIsIndexOpen(false);
      setIndexSearch('');
      setSelectedBookForChapters(null);
    }
  };

  const getThemeClasses = () => {
    if (theme === 'sepia') return 'bg-[#f4ecd8] text-[#5b4636] [&_*]:border-amber-900/10';
    if (theme === 'dark') return 'dark bg-[#070b14] text-white';
    return 'bg-white dark:bg-[#070b14] text-slate-900 dark:text-white';
  };
  const getFontClass = () => fontFamily === 'sans' ? 'font-sans' : 'font-serif';
  return (
    <div className={`bible-reader ${embedded ? 'w-full' : 'min-h-screen'} transition-colors duration-200 ${getThemeClasses()}`}>
      <div id="bible_reader" className={`${embedded ? 'mx-auto max-w-6xl px-0 py-2' : 'mx-auto max-w-6xl px-4 py-8'} space-y-6 scroll-mt-28 ${focusMode ? 'pt-24' : ''}`}>
        
        {/* Main Controls Panel - Glassmorphism & Sticky */}
        {!focusMode && (
        <div id="bible_selector" className="sticky top-4 z-40 bg-white/70 dark:bg-[#070b14]/70 backdrop-blur-xl border border-white/40 dark:border-white/10 p-4 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] flex flex-col md:flex-row gap-4 items-center justify-between transition-all duration-300 scroll-mt-28">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Version Select */}
            <div className="flex flex-col gap-1 w-full sm:w-auto">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider pl-1">Versión</span>
              <select
                aria-label="Versión de la Biblia"
                value={version}
                onChange={(e) => { setSelectedVerses([]); updateRoute({ version: e.target.value }); }}
                className="text-xs bg-slate-50 dark:bg-black border border-gray-200 dark:border-white/5 rounded-2xl px-4 py-2.5 outline-none dark:text-white font-semibold cursor-pointer min-w-[200px]"
              >
                {BIBLE_VERSIONS.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            {/* Index Trigger (Book & Chapter) */}
            {!searchQuery && (
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider pl-1">Pasaje</span>
                <button
                  onClick={() => {
                    setIsIndexOpen(true);
                    setSelectedBookForChapters(null);
                    setIndexTab(currentBook.testament);
                  }}
                  className="flex items-center justify-between gap-3 text-xs bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-900 border border-gray-200 dark:border-white/5 rounded-2xl px-4 py-2.5 outline-none text-primary dark:text-gold font-bold cursor-pointer transition w-full sm:min-w-[180px]"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen size={14} className="text-amber-600 dark:text-gold" />
                    {currentBook.name} {chapterNum}
                  </span>
                  <ChevronRight size={14} className="text-gray-400 rotate-90" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* Enciclopedia Button */}
            <button
              onClick={() => setIsEncyclopediaOpen(true)}
              aria-label="Abrir enciclopedia bíblica"
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 px-4 rounded-2xl shadow-lg shadow-amber-500/20 transition-all motion-reduce:transition-none"
            >
              <BookOpen size={16} />
              <span className="hidden sm:inline">Enciclopedia</span>
            </button>

            {/* Search bar */}
            <form onSubmit={handleSearchSubmit} className="relative flex-1 md:w-64 lg:w-80">
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={activeSearchInput}
                onChange={(e) => setActiveSearchInput(e.target.value)}
                aria-label="Buscar palabras o referencia bíblica"
                placeholder="Buscar palabras o versículos en la Biblia..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-black border border-gray-200 dark:border-white/5 rounded-2xl text-xs focus:ring-2 focus:ring-amber-500/20 focus:outline-none dark:text-white font-medium"
              />
              {activeSearchInput && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </form>
        </div>
        </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 1: SEARCH RESULTS VIEW */}
        {/* ======================================================== */}
        {searchQuery ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white dark:bg-[#070b14] border border-gray-150 dark:border-white/10 p-4 rounded-2xl">
              <div>
                <h2 className="text-sm font-serif font-bold text-gray-800 dark:text-white">
                  Resultados de búsqueda para: <span className="text-amber-700 dark:text-gold">"{searchQuery}"</span>
                </h2>
                <p className="text-xxs text-gray-400 mt-0.5">
                  {searchMeta ? `${searchMeta.total} concordancias encontradas` : 'Buscando...'}
                </p>
              </div>
              <button
                onClick={clearSearch}
                className="flex items-center gap-1 text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition cursor-pointer"
              >
                <X size={12} />
                <span>Cerrar búsqueda</span>
              </button>
            </div>

            {searchLoading ? (
              <div className="bg-white dark:bg-[#070b14] border border-gray-150 dark:border-white/10 rounded-3xl p-20 flex flex-col justify-center items-center gap-3 animate-pulse">
                <RefreshCw className="animate-spin text-amber-700 dark:text-gold" size={28} />
                <span className="text-xs text-gray-400 font-semibold">Buscando concordancias bíblicas...</span>
              </div>
            ) : searchError ? (
              <div role="alert" className="bible-state"><p>{searchError}</p><button onClick={() => setRetryCount(n => n + 1)}>Reintentar búsqueda</button></div>
            ) : searchResults.length === 0 ? (
              <div className="bg-white dark:bg-[#070b14] border border-gray-150 dark:border-white/10 rounded-3xl p-16 text-center space-y-4">
                <HelpCircle className="mx-auto text-gray-300 dark:text-slate-800 animate-pulse" size={48} />
                <h4 className="font-bold text-xs text-gray-800 dark:text-white uppercase tracking-wider">
                  Sin resultados
                </h4>
                <p className="text-xxs text-gray-400 leading-relaxed max-w-[320px] mx-auto">
                  No pudimos encontrar la palabra o frase en esta versión. Intenta buscar términos más cortos o cambia de versión.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Search Cards list */}
                <div className="grid grid-cols-1 gap-4">
                  {searchResults.map((res, index) => (
                    <div
                      key={`${res.book}-${res.chapter}-${res.number}-${index}`}
                      className="bg-white dark:bg-[#070b14] border border-gray-150 dark:border-white/10 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-gold/50 transition-all duration-200"
                    >
                      <div className="space-y-1.5 flex-1 pr-4">
                        <span className="text-xxs font-bold text-amber-700 dark:text-gold bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-lg border border-amber-250/20">
                          {res.book} {res.chapter}:{res.number}
                        </span>
                        {res.study && (
                          <p className="text-[10px] italic font-semibold text-slate-400 dark:text-slate-500 mt-1">
                            ({res.study})
                          </p>
                        )}
                        <p className="text-xs md:text-sm text-gray-700 dark:text-gray-350 leading-relaxed font-serif italic pt-1">
                          "{res.verse}"
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto border-t sm:border-t-0 pt-3 sm:pt-0 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => handleCopySingle(res, true, res.book, res.chapter)}
                          className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-800 border border-gray-250/20 text-gray-500 dark:text-gray-400 cursor-pointer"
                          title="Copiar versículo con referencia"
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          onClick={() => jumpToPassage(res)}
                          className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-gold border border-amber-200/20 dark:border-gold/30 rounded-xl text-xxs font-bold uppercase transition cursor-pointer"
                        >
                          <span>Ir al pasaje</span>
                          <CornerDownRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {searchMeta && searchMeta.pageCount > 1 && (
                  <div className="flex items-center justify-between bg-white dark:bg-black border border-gray-150 dark:border-white/10 px-5 py-3 rounded-2xl shadow-2xs">
                    <button
                      disabled={searchPage <= 1}
                      onClick={() => updateRoute({ page: searchPage - 1 })}
                      className="flex items-center gap-1 text-xxs font-bold text-gray-600 dark:text-gray-300 disabled:opacity-30 disabled:pointer-events-none hover:text-primary transition cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                      <span>Anterior</span>
                    </button>
                    <span className="text-[10px] font-semibold text-gray-400">
                      Página {searchMeta.page} de {searchMeta.pageCount}
                    </span>
                    <button
                      disabled={searchPage >= searchMeta.pageCount}
                      onClick={() => updateRoute({ page: searchPage + 1 })}
                      className="flex items-center gap-1 text-xxs font-bold text-gray-600 dark:text-gray-300 disabled:opacity-30 disabled:pointer-events-none hover:text-primary transition cursor-pointer"
                    >
                      <span>Siguiente</span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          // ========================================================
          // VIEW 2: CHAPTER READING VIEW
          // ========================================================
          <div className="space-y-6">
            {/* Header controls for chapter navigation */}
            <div className={`flex flex-wrap items-center justify-between px-4 py-3 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] z-30 transition-all ${focusMode ? 'fixed top-4 left-4 right-4 max-w-6xl mx-auto bg-white/90 backdrop-blur-xl dark:bg-[#070b14]/90 border border-gray-200/50 dark:border-white/10' : 'bg-white/70 dark:bg-black/50 backdrop-blur-md border border-white/40 dark:border-white/10 relative'}`}>
              <button
                onClick={() => navigateChapter('prev')}
                className="p-2 border border-gray-200 dark:border-white/5 bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-900 rounded-full text-slate-600 dark:text-gold transition cursor-pointer shrink-0"
                title="Capítulo Anterior"
              >
                <ChevronLeft size={18} />
              </button>

              <h2 className={`text-base md:text-lg font-bold text-center flex-1 mx-2 flex items-center justify-center gap-2 ${getFontClass()}`}>
                {currentBook.name} {chapterNum}
                <button aria-label={isPlayingAudio ? "Detener lectura en voz alta" : "Leer capítulo en voz alta"} onClick={toggleAudio} className={`p-1.5 rounded-full ${isPlayingAudio ? 'bg-amber-100 text-amber-700 animate-pulse' : 'hover:bg-slate-100 text-slate-400'}`}>
                   {isPlayingAudio ? <Square size={14} /> : <Play size={14} />}
                </button>
              </h2>

              <div className="flex items-center gap-2">
                {/* Font adjustments */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-black rounded-2xl border border-slate-200 dark:border-white/5 mr-2">
                  <button
                    onClick={() => setFontSize(Math.max(14, fontSize - 2))}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white cursor-pointer"
                    title="Reducir fuente"
                  >
                    <ZoomOut size={13} />
                  </button>
                  <span className="text-[10px] font-bold px-1 text-slate-600 dark:text-gray-300">
                    A
                  </span>
                  <button
                    onClick={() => setFontSize(Math.min(26, fontSize + 2))}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white cursor-pointer"
                    title="Aumentar fuente"
                  >
                    <ZoomIn size={13} />
                  </button>
                </div>

                {/* Settings Menu */}
                <div className="flex items-center gap-1 mr-2">
                   <button onClick={() => setFontFamily(f => f === 'sans' ? 'serif' : 'sans')} className="p-2 border border-gray-200 dark:border-white/5 rounded-full hover:bg-slate-100 text-slate-400" title="Cambiar tipografía" aria-label="Cambiar tipografía">
                     <Settings size={14} />
                   </button>
                   <button onClick={() => setTheme(t => t === 'light' ? 'sepia' : t === 'sepia' ? 'dark' : 'light')} className="p-2 border border-gray-200 dark:border-white/5 rounded-full hover:bg-slate-100 text-slate-400" title="Cambiar tema de lectura" aria-label={`Cambiar tema de lectura: ${theme}`}>
                     <Palette size={14} />
                   </button>
                   <button onClick={() => setFocusMode(!focusMode)} className="p-2 border border-gray-200 dark:border-white/5 rounded-full hover:bg-slate-100 text-slate-400" title="Modo Enfoque" aria-label={focusMode ? "Salir del modo enfoque" : "Activar modo enfoque"}>
                     {focusMode ? <Minimize size={14} /> : <Maximize size={14} />}
                   </button>
                </div>

                <button
                  onClick={() => navigateChapter('next')}
                  className="p-2 border border-gray-200 dark:border-white/5 bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-900 rounded-full text-slate-600 dark:text-gold transition cursor-pointer shrink-0"
                  title="Siguiente Capítulo"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Reading Content */}
            {loading ? (
              <div className="bg-white dark:bg-[#070b14] border border-gray-150 dark:border-white/10 rounded-3xl p-28 flex flex-col justify-center items-center gap-3 animate-pulse">
                <RefreshCw className="animate-spin text-amber-700 dark:text-gold" size={32} />
                <span className="text-xs text-gray-400 font-semibold">Cargando capítulo de las Escrituras...</span>
              </div>
            ) : error ? (
              <div className="bg-white dark:bg-[#070b14] border border-red-200/50 dark:border-red-950/20 rounded-3xl p-16 text-center space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 flex items-center justify-center">
                  <X size={24} />
                </div>
                <h4 className="font-bold text-xs text-gray-800 dark:text-white uppercase tracking-wider">
                  Error de carga
                </h4>
                <p className="text-xxs text-gray-400 leading-relaxed max-w-[280px] mx-auto">
                  {error}
                </p>
                <button
                  onClick={() => setRetryCount(n => n + 1)}
                  className="flex items-center gap-1 mx-auto px-4 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-gold border border-amber-200/20 dark:border-gold/30 rounded-xl text-xxs font-bold uppercase transition cursor-pointer"
                >
                  <RefreshCw size={12} />
                  <span>Reintentar</span>
                </button>
              </div>
            ) : chapterData ? (
              <div 
                className={`bible-paper backdrop-blur-md border rounded-3xl p-6 md:p-12 shadow-[0_8px_40px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_40px_rgb(0,0,0,0.2)] space-y-8 relative transition-colors duration-300 ${
                  theme === 'sepia'
                    ? 'bg-[#FBF0D9] text-[#2C221E] border-amber-900/10'
                    : 'bg-white/80 dark:bg-[#070b14]/80 border-gray-100 dark:border-white/5'
                }`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                
                {/* Guide banner for copying instruction */}
                <div className="bible-reading-intro"><div><span>LECTURA BÍBLICA</span><h3>{currentBook.name} <em>{chapterNum}</em></h3><p>{BIBLE_VERSIONS.find(v => v.id === version)?.name}</p></div><BookOpen aria-hidden="true" size={30} /></div>
                <div className="bible-guide text-[10px] text-gray-400 flex items-center gap-2 border-b border-gray-100 dark:border-white/5 pb-4">
                  <Info size={13} className="text-amber-600 dark:text-gold" />
                  <span>Consejo: Haz clic en los versículos para seleccionarlos. Desliza para cambiar de capítulo.</span>
                </div>

                <div 
                  className={`bible-verses ${getFontClass()} leading-relaxed text-gray-800 dark:text-gray-200 selection:bg-amber-500/30 dark:selection:bg-gold/30`}
                  style={{ fontSize: `${fontSize}px`, lineHeight: '1.75' }}
                >
                  {chapterData.vers.map((v) => {
                    const isSelected = selectedVerses.includes(v.number);
                    const isSearchHighlighted = highlightedVerses.includes(v.number);
                    const isFirstHighlighted = highlightedVerses.length > 0 && highlightedVerses[0] === v.number;
                    const isDimmed = highlightedVerses.length > 0 && !isSearchHighlighted;
                    
                    const userHighlight = highlights.find(h => h.verse === v.number);
                    const userNote = notes.find(n => n.verse === v.number);

                    return (
                      <div 
                        key={v.id} 
                        ref={isFirstHighlighted ? highlightedVerseRef : undefined}
                        className={`bible-verse group relative py-2.5 rounded-2xl px-3.5 transition-all duration-300 ease-out ${
                          isSelected 
                            ? 'bg-amber-500/15 dark:bg-gold/10 border-l-4 border-amber-600 dark:border-gold pl-4 shadow-[inset_0_1px_4px_rgba(0,0,0,0.02)]' 
                            : isSearchHighlighted 
                            ? 'bg-gradient-to-r from-amber-500/20 to-gold/10 border-l-4 border-amber-500 dark:border-gold pl-4 shadow-xs ring-1 ring-gold/15'
                            : isDimmed 
                            ? ''
                            : 'hover:bg-slate-50/80 dark:hover:bg-white/5'
                        }`}
                        style={userHighlight ? { borderLeft: `4px solid ${userHighlight.color}` } : {}}
                      >
                        {/* Heading study subtitle */}
                        {v.study && (
                          <h3 className="text-xs md:text-sm font-bold text-gray-500 dark:text-slate-400 font-sans tracking-wide uppercase italic pt-4 pb-2">
                            {v.study}
                          </h3>
                        )}

                        <div className="flex items-start gap-1">
                          {/* clickable verse number/trigger selection */}
                          <button type="button" aria-label={`Seleccionar versículo ${v.number}`} aria-pressed={isSelected}
                            onClick={() => toggleVerseSelection(v.number)}
                            className={`min-h-8 min-w-6 text-xs md:text-sm font-bold select-none cursor-pointer pr-1 shrink-0 ${
                              isSelected ? 'text-amber-800 dark:text-gold' : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {v.number}
                          </button>

                          {/* Verse Text */}
                          <div className="flex-1 flex flex-col gap-2">
                            <p 
                              onClick={() => toggleVerseSelection(v.number)}
                              className="cursor-pointer py-0.5"
                            >
                              {v.verse}
                            </p>
                            
                            {/* Notes Display */}
                            {userNote && noteOpenForVerse !== v.number && (
                              <div className="text-xs bg-amber-50 dark:bg-slate-800 p-3 rounded-xl border border-amber-200/30 flex justify-between items-start mt-2">
                                <p className="italic text-slate-700 dark:text-slate-300 font-sans break-words whitespace-pre-wrap">{userNote.content}</p>
                                <button aria-label={`Editar nota del versículo ${v.number}`} onClick={() => { setNoteDraft(userNote.content); setNoteOpenForVerse(v.number); }} className="text-amber-600 hover:text-amber-800 px-2 cursor-pointer shrink-0"><PenTool size={14} /></button>
                              </div>
                            )}

                            {/* Note Editor */}
                            {noteOpenForVerse === v.number && (
                              <div className="mt-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 font-sans shadow-inner">
                                <textarea
                                  autoFocus
                                  className="w-full bg-white dark:bg-[#070b14] border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm outline-none resize-none focus:ring-2 focus:ring-amber-500/50 transition-shadow"
                                  rows={3}
                                  placeholder="Escribe tu nota aquí..."
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                />
                                <div className="flex justify-end gap-2 mt-2">
                                  {userNote && (
                                    <button onClick={() => { deleteNote(v.number); setNoteOpenForVerse(null); }} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1">
                                      <Trash2 size={12}/> Borrar
                                    </button>
                                  )}
                                  <button onClick={() => { setNoteOpenForVerse(null); setNoteDraft(''); }} className="text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer">
                                    Cancelar
                                  </button>
                                  <button onClick={() => { saveNote(v.number, noteDraft); setNoteOpenForVerse(null); setNoteDraft(''); }} className="bg-amber-600 text-white hover:bg-amber-700 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer">
                                    Guardar
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Individual quick copy actions overlay (on hover for desktops) */}
                          <div className="bible-verse-actions opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 absolute right-2 top-1.5 flex flex-col sm:flex-row items-center gap-1 bg-white/95 dark:bg-[#070b14]/95 border border-gray-150 dark:border-white/10 rounded-xl px-1.5 py-1 shadow-md scale-90">
                            <button
                              aria-label={`Copiar texto del versículo ${v.number}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopySingle(v, false);
                              }}
                              className="min-h-8 min-w-8 p-1 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                              title="Copiar texto del versículo"
                            >
                              <Copy size={11} />
                            </button>
                            <button
                              aria-label={`Copiar versículo ${v.number} con cita bíblica`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopySingle(v, true);
                              }}
                              className="min-h-8 min-w-8 p-1 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-600 dark:text-slate-300 hover:text-amber-800 dark:hover:text-gold transition cursor-pointer flex items-center gap-0.5"
                              title="Copiar con cita bíblica"
                            >
                              <Copy size={11} />
                              <span className="text-[8px] font-bold">CITA</span>
                            </button>
                            {/* Quick Add Note Button */}
                            <button
                              aria-label={`Añadir nota al versículo ${v.number}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setNoteDraft(userNote?.content || '');
                                setNoteOpenForVerse(v.number);
                              }}
                              className="min-h-8 min-w-8 p-1 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-600 dark:text-slate-300 hover:text-amber-800 dark:hover:text-gold transition cursor-pointer"
                              title="Añadir Nota"
                            >
                              <PenTool size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Next / Prev buttons at the very bottom of the text */}
                <div className="flex justify-between items-center border-t border-gray-100 dark:border-white/5 pt-6 mt-8">
                  <button
                    onClick={() => navigateChapter('prev')}
                    className="flex items-center gap-1 px-4 py-2 border border-gray-250/20 bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-900 rounded-xl text-xxs font-bold uppercase transition cursor-pointer text-gray-500 dark:text-gray-300"
                  >
                    <ChevronLeft size={14} />
                    <span>Anterior</span>
                  </button>
                  <span className="text-[10px] font-bold text-gray-400">
                    {currentBook.name} {chapterNum}
                  </span>
                  <button
                    onClick={() => navigateChapter('next')}
                    className="flex items-center gap-1 px-4 py-2 border border-gray-250/20 bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-900 rounded-xl text-xxs font-bold uppercase transition cursor-pointer text-gray-500 dark:text-gray-300"
                  >
                    <span>Siguiente</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* FLOATING ACTION BAR FOR MULTI-VERSE COPY */}
      {/* ======================================================== */}
      {selectedVerses.length > 0 && (
        <div className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white/95 dark:bg-[#070b14]/95 border border-amber-600/30 dark:border-gold/30 rounded-2xl shadow-xl px-5 py-3.5 flex items-center justify-between gap-4 max-w-lg w-[90%] backdrop-blur-md">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold text-slate-800 dark:text-white">
              {selectedVerses.length} {selectedVerses.length === 1 ? 'versículo seleccionado' : 'versículos seleccionados'}
            </p>
            <p className="text-[9px] text-amber-700 dark:text-gold font-semibold max-w-[200px] truncate">
              {getReferenceString(selectedVerses)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 justify-end mt-2 md:mt-0">
            {/* Color Palette for highlights (only shows if 1 verse selected for simplicity, or loops for multi-verse) */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mr-2">
               {['#fef08a', '#fbcfe8', '#bfdbfe', '#bbf7d0', 'transparent'].map(color => (
                 <button
                   key={color}
                   onClick={() => {
                     selectedVerses.forEach(v => color === 'transparent' ? removeHighlight(v) : addHighlight(v, color));
                     setSelectedVerses([]);
                   }}
                   className="w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 shadow-sm cursor-pointer transition-transform hover:scale-110 flex items-center justify-center"
                   style={{ backgroundColor: color === 'transparent' ? '#ffffff' : color }}
                   aria-label={color === 'transparent' ? 'Quitar resaltado' : `Resaltar con color ${color}`} title="Resaltar"
                 >
                   {color === 'transparent' && <X size={10} className="text-gray-400" />}
                 </button>
               ))}
            </div>

            <button
              onClick={() => handleCopySelection(true)}
              aria-label="Copiar selección como texto"
              className="flex items-center gap-1 px-3 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-black dark:hover:bg-slate-850 border border-gray-200 dark:border-white/5 rounded-xl text-[9px] font-bold uppercase transition cursor-pointer text-slate-650 dark:text-gray-300"
            >
              <Copy size={11} />
              <span className="hidden sm:inline">Solo texto</span>
            </button>
            <button
              onClick={() => handleCopySelection(false)}
              aria-label="Copiar selección con cita"
              className="flex items-center gap-1 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white dark:bg-gold dark:hover:bg-yellow-600 dark:text-slate-900 rounded-xl text-[9px] font-bold uppercase transition cursor-pointer"
            >
              <Copy size={11} />
              <span className="hidden sm:inline">Con cita</span>
            </button>
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center gap-1 px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 rounded-xl text-[9px] font-bold uppercase transition cursor-pointer shadow-sm hover:scale-102"
            >
              <Share2 size={11} />
              <span>Tarjeta Imagen</span>
            </button>
            <button
              onClick={() => setSelectedVerses([])}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-gray-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
              title="Cancelar selección" aria-label="Cancelar selección"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* INDEX SELECTOR MODAL (BOOK & CHAPTER PICKER) */}
      {/* ======================================================== */}
      {isIndexOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsIndexOpen(false)}></div>
          
          <div ref={indexDialogRef} role="dialog" aria-modal="true" aria-label="Índice de la Biblia" className="relative bg-white dark:bg-[#070b14] rounded-3xl shadow-2xl w-full max-w-2xl border border-gray-150 dark:border-white/10 overflow-hidden z-10 flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-150 dark:border-white/5 bg-slate-50/50 dark:bg-black/20 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="text-amber-700 dark:text-gold" size={20} />
                <h3 className="text-base font-serif font-bold text-gray-800 dark:text-white">
                  {selectedBookForChapters ? `Selecciona Capítulo: ${selectedBookForChapters.name}` : 'Índice de la Biblia'}
                </h3>
              </div>
              <button
                onClick={() => setIsIndexOpen(false)}
                aria-label="Cerrar índice"
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            {selectedBookForChapters ? (
              // SUB-VIEW: CHAPTERS PICKER FOR SELECTED BOOK
              <div className="p-6 overflow-y-auto space-y-5">
                <button
                  onClick={() => setSelectedBookForChapters(null)}
                  className="flex items-center gap-1.5 text-xxs font-bold text-amber-700 dark:text-gold uppercase tracking-wider hover:underline"
                >
                  <ChevronLeft size={14} />
                  <span>Volver a la lista de libros</span>
                </button>

                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2.5">
                  {Array.from({ length: selectedBookForChapters.chapters }, (_, i) => i + 1).map((chap) => {
                    const isCurrent = selectedBookForChapters.id === bookId && chap === chapterNum;
                    return (
                      <button
                        key={chap}
                        onClick={() => selectChapterFromIndex(chap)}
                        className={`aspect-square flex items-center justify-center rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-amber-600 border-amber-600 text-white shadow-md'
                            : 'border-gray-200 dark:border-white/10 text-gray-650 dark:text-gray-300 bg-white dark:bg-black hover:border-amber-400 dark:hover:border-gold'
                        }`}
                      >
                        {chap}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              // MAIN VIEW: BOOK LIST WITH FILTER AND TESTAMENT TABS
              <div className="flex-1 flex flex-col min-h-0">
                {/* Search & Tabs bar */}
                <div className="p-4 border-b border-gray-100 dark:border-white/5 space-y-3 shrink-0">
                  {/* Local index search input */}
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={indexSearch}
                      onChange={(e) => setIndexSearch(e.target.value)}
                      aria-label="Filtrar libros de la Biblia"
                      placeholder="Filtrar libro (p. ej. Mateo, Juan, 1 Samuel)..."
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-black border border-gray-250/20 rounded-xl text-xxs outline-none dark:text-white font-medium"
                    />
                  </div>

                  {/* Testament Tabs */}
                  <div className="flex gap-2 p-1 bg-slate-100 dark:bg-black rounded-xl border border-slate-200 dark:border-white/5 w-fit">
                    <button
                      onClick={() => setIndexTab('Antiguo')}
                      className={`px-4 py-1.5 rounded-lg text-xxs font-bold transition-all cursor-pointer ${
                        indexTab === 'Antiguo'
                          ? 'bg-white dark:bg-slate-800 text-amber-700 dark:text-gold shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white'
                      }`}
                    >
                      Antiguo Testamento
                    </button>
                    <button
                      onClick={() => setIndexTab('Nuevo')}
                      className={`px-4 py-1.5 rounded-lg text-xxs font-bold transition-all cursor-pointer ${
                        indexTab === 'Nuevo'
                          ? 'bg-white dark:bg-slate-800 text-amber-700 dark:text-gold shadow-sm'
                          : 'text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white'
                      }`}
                    >
                      Nuevo Testamento
                    </button>
                  </div>
                </div>

                {/* Books Grid */}
                <div className="p-5 overflow-y-auto flex-1 min-h-0">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {(indexTab === 'Antiguo' ? otBooks : ntBooks).map((book) => {
                      const isCurrent = book.id === bookId;
                      return (
                        <button
                          key={book.id}
                          onClick={() => selectBookForIndex(book)}
                          className={`flex flex-col items-start justify-center p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            isCurrent
                              ? 'border-amber-500 bg-amber-500/10 text-amber-900 dark:text-gold dark:bg-amber-950/20'
                              : 'border-gray-200 dark:border-white/10 hover:border-amber-300 dark:hover:border-gold hover:bg-slate-50 dark:hover:bg-slate-850/50'
                          }`}
                        >
                          <span className="text-xs font-serif font-bold text-gray-800 dark:text-white">{book.name}</span>
                          <span className="text-[9px] text-gray-400 font-semibold uppercase mt-0.5">{book.abbrev} • {book.chapters} cap.</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Empty state inside modal */}
                  {(indexTab === 'Antiguo' ? otBooks : ntBooks).length === 0 && (
                    <p className="text-center text-xxs text-gray-450 dark:text-gray-500 py-10 font-semibold">
                      Ningún libro coincide con la búsqueda.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Encyclopedia Modal */}
      {isEncyclopediaOpen && (
        <BibleIndexes 
          onClose={() => setIsEncyclopediaOpen(false)} 
          onNavigateToBible={(bookId, chapter) => {
            updateRoute({ libro: bookId, capitulo: chapter, q: null, page: null });
          }} 
        />
      )}
      {/* Verse Image Share Modal */}
      {isShareModalOpen && (
        <VerseImageShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          verseText={selectedVerses.map(vNum => chapterData?.vers.find(v => v.number === vNum)?.verse).filter(Boolean).join(' ')}
          citation={`${currentBook.name} ${chapterNum}:${selectedVerses.join(',')}`}
          translationName={BIBLE_VERSIONS.find(v => v.id === version)?.name || 'RVR1960'}
        />
      )}
    </div>
  );
}

export function EmbeddedBibleReader(props: Omit<BibleReaderProps, 'embedded'>) {
  return <BibleReaderContent embedded {...props} />;
}

export default function Bible() {
  return <BibleReaderContent />;
}
