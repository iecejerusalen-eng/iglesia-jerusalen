import { useState, useEffect, useRef } from 'react';
import { getVerseForDay, getYearlyShuffledVerses } from '../data/dailyVerses';
import type { DailyVerseReference } from '../data/dailyVerses';
import { parseVerseRange } from '../../../utils/bibleParser';
import { ecuadorDateKey, ecuadorDayOfYear } from '../../../utils/dateInEcuador';
import { lookupBiblePassage } from '../../../components/common/toolbox/content/bibleLookup';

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

async function loadVerseText(verseRef: DailyVerseReference): Promise<string> {
  const bookIdInt = BOLLS_BOOK_MAP[verseRef.bookId];
  if (bookIdInt) {
    try {
      const url = `https://bolls.life/get-chapter/RV1960/${bookIdInt}/${verseRef.chapter}/`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const requestedVerses = parseVerseRange(verseRef.verses);
        const filteredVerses = data.filter((v: { verse: number; text: string }) => requestedVerses.includes(v.verse));
        if (filteredVerses.length > 0) {
          return filteredVerses.map((v: { text: string }) => v.text.replace(/<[^>]+>/g, '')).join(' ');
        }
      }
    } catch {
      // Fallback below handles rate limits (HTTP 429) or transient failures silently.
    }
  }

  const fallback = await lookupBiblePassage(verseRef.reference);
  return fallback.text.replace(/\b\d+\.\s*/g, '').trim();
}

export function useDailyVerse() {
  const [verseData, setVerseData] = useState<VerseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentVerseReference = useRef<string | null>(null);

  const fetchVerseData = async (verseRef: DailyVerseReference, forceRefresh = false) => {
    currentVerseReference.current = verseRef.reference;
    if (forceRefresh) {
      setLoading(true);
      setError(null);
    }

    const todayStr = ecuadorDateKey();
    const cacheKey = `daily-verse-${todayStr}-${verseRef.reference}`;

    if (!forceRefresh) {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setVerseData(JSON.parse(cached));
        setLoading(false);
        return;
      }
    }

    try {
      const combinedText = await loadVerseText(verseRef);
      const newVerseData = {
        text: combinedText,
        reference: verseRef.reference,
        bookName: verseRef.reference.split(' ')[0]
      };

      localStorage.setItem(cacheKey, JSON.stringify(newVerseData));
      setVerseData(newVerseData);
    } catch (err) {
      console.error('Failed to load verse of the day:', err);
      setError('No se pudo cargar el texto del versículo, pero puedes leerlo aquí:');
      setVerseData({
        text: '',
        reference: verseRef.reference,
        bookName: verseRef.bookId
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const todayStr = ecuadorDateKey();
    const year = Number(todayStr.slice(0, 4));
    const day = ecuadorDayOfYear();
    const verseRef = getVerseForDay(year, day);

    const initFetch = async () => {
      const cacheKey = `daily-verse-${todayStr}-${verseRef.reference}`;
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setVerseData(JSON.parse(cached));
        setLoading(false);
        return;
      }

      try {
        const combinedText = await loadVerseText(verseRef);
        const newVerseData = {
          text: combinedText,
          reference: verseRef.reference,
          bookName: verseRef.reference.split(' ')[0]
        };

        localStorage.setItem(cacheKey, JSON.stringify(newVerseData));
        setVerseData(newVerseData);
      } catch (err) {
        console.error('Failed to load verse of the day:', err);
        setError('No se pudo cargar el texto del versículo, pero puedes leerlo aquí:');
        setVerseData({
          text: '',
          reference: verseRef.reference,
          bookName: verseRef.bookId
        });
      } finally {
        setLoading(false);
      }
    };

    void initFetch();
  }, []);

  const fetchRandomVerse = () => {
    const now = new Date();
    const year = now.getFullYear();
    const shuffled = getYearlyShuffledVerses(year);
    const candidates = shuffled.filter((verse) => verse.reference !== currentVerseReference.current);
    const randomIndex = Math.floor(Math.random() * candidates.length);
    fetchVerseData(candidates[randomIndex], true);
  };

  return { verseData, loading, error, fetchRandomVerse };
}
