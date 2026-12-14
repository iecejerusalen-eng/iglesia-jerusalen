import { useState, useEffect, useRef, useCallback } from 'react';
import { getVerseForDay, getYearlyShuffledVerses } from '../data/dailyVerses';
import type { DailyVerseReference } from '../data/dailyVerses';
import { parseVerseRange } from '../../../utils/bibleParser';
import { ecuadorDateKey, ecuadorDayOfYear } from '../../../utils/dateInEcuador';

interface VerseData {
  text: string;
  reference: string;
  bookName: string;
}

const BOLLS_BOOK_MAP: Record<string, number> = {
  'genesis': 1, 'exodo': 2, 'levitico': 3, 'numeros': 4, 'deuteronomio': 5,
  'josue': 6, 'jueces': 7, 'rut': 8, '1-samuel': 9, '2-samuel': 10,
  '1-reyes': 11, '2-reyes': 12, '1-cronicas': 13, '2-cronicas': 14, 'esdras': 15,
  'nehemias': 16, 'ester': 17, 'job': 18, 'salmos': 19, 'proverbios': 20,
  'eclesiastes': 21, 'cantares': 22, 'isaias': 23, 'jeremias': 24, 'lamentaciones': 25,
  'ezequiel': 26, 'daniel': 27, 'oseas': 28, 'joel': 29, 'amos': 30,
  'abdias': 31, 'jonas': 32, 'miqueas': 33, 'nahum': 34, 'habacuc': 35,
  'sofonias': 36, 'hageo': 37, 'zacarias': 38, 'malaquias': 39,
  'mateo': 40, 'marcos': 41, 'lucas': 42, 'juan': 43, 'hechos': 44,
  'romanos': 45, '1-corintios': 46, '2-corintios': 47, 'galatas': 48, 'efesios': 49,
  'filipenses': 50, 'colosenses': 51, '1-tesalonicenses': 52, '2-tesalonicenses': 53,
  '1-timoteo': 54, '2-timoteo': 55, 'tito': 56, 'filemon': 57, 'hebreos': 58,
  'santiago': 59, '1-pedro': 60, '2-pedro': 61, '1-juan': 62, '2-juan': 63,
  '3-juan': 64, 'judas': 65, 'apocalipsis': 66
};

const REQUEST_TIMEOUT_MS = 12_000;

function readCachedVerse(key: string, reference: string): VerseData | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const cached = value as Partial<VerseData>;
    return typeof cached.text === 'string' && cached.text.trim().length > 0
      && cached.reference === reference && typeof cached.bookName === 'string'
      && cached.bookName.trim().length > 0 ? cached as VerseData : null;
  } catch {
    // Storage is optional: private browsing and damaged cache must not block reading.
    return null;
  }
}

export function useDailyVerse() {
  const [verseData, setVerseData] = useState<VerseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);
  const currentReference = useRef<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  const fetchVerseData = useCallback(async (verseRef: DailyVerseReference, forceRefresh = false) => {
    if (!mounted.current || activeRequest.current) return;
    currentReference.current = verseRef.reference;
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    setError(null);
    const cacheKey = `daily-verse-${ecuadorDateKey()}-${verseRef.reference}`;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const isCurrent = () => mounted.current && activeRequest.current === controller;

    try {
      const cached = !forceRefresh && readCachedVerse(cacheKey, verseRef.reference);
      if (cached) {
        if (isCurrent()) setVerseData(cached);
        return;
      }
      const bookIdInt = BOLLS_BOOK_MAP[verseRef.bookId];
      if (!bookIdInt) throw new Error('Invalid book ID');
      const response = await fetch(
        `https://bolls.life/get-chapter/RV1960/${bookIdInt}/${verseRef.chapter}/`,
        { signal: controller.signal },
      );
      if (!response.ok) throw new Error('API failed');
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error('Invalid chapter response');
      const requestedVerses = parseVerseRange(verseRef.verses);
      const chapterVerses = data.filter((value): value is { verse: number; text: string } =>
        value !== null && typeof value === 'object' && Number.isInteger(value.verse)
        && typeof value.text === 'string');
      const selected = requestedVerses.map(number => chapterVerses.find(value => value.verse === number));
      if (!selected.length || selected.some(value => !value)) throw new Error('Verses not found in chapter');
      const text = selected.map(value => value!.text.replace(/<[^>]+>/g, '').trim()).join(' ').trim();
      if (!text) throw new Error('Empty verse text');
      const nextVerse = { text, reference: verseRef.reference, bookName: verseRef.reference.split(/\s+\d/)[0] };
      if (!isCurrent()) return;
      setVerseData(nextVerse);
      try { localStorage.setItem(cacheKey, JSON.stringify(nextVerse)); } catch { /* Optional cache. */ }
      return true;
    } catch (cause) {
      if (!isCurrent()) return;
      console.error('Failed to load verse of the day:', cause);
      setError('No se pudo cargar el texto del versículo, pero puedes leerlo aquí:');
      setVerseData({ text: '', reference: verseRef.reference, bookName: verseRef.bookId });
    } finally {
      clearTimeout(timeout);
      if (isCurrent()) {
        activeRequest.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    // Defer initial state updates and allow StrictMode cleanup to cancel the first setup.
    queueMicrotask(() => {
      if (cancelled) return;
      const now = new Date();
      const year = Number(ecuadorDateKey(now).slice(0, 4));
      void fetchVerseData(getVerseForDay(year, ecuadorDayOfYear(now)));
    });
    return () => {
      cancelled = true;
      mounted.current = false;
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [fetchVerseData]);

  const fetchRandomVerse = useCallback(() => {
    if (activeRequest.current) return;
    const year = Number(ecuadorDateKey().slice(0, 4));
    const shuffled = getYearlyShuffledVerses(year).filter(verse => verse.reference !== currentReference.current);
    if (!shuffled.length) return;
    return fetchVerseData(shuffled[Math.floor(Math.random() * shuffled.length)], true);
  }, [fetchVerseData]);

  return { verseData, loading, error, fetchRandomVerse };
}
