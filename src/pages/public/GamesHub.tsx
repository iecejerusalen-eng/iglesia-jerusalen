import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Play, RefreshCw } from 'lucide-react';
import { supabase } from '../../config/supabase';

interface Game {
  id: string;
  slug: string;
}

interface GameMeta {
  title: string;
  activity: string;
  route: string;
  cover: string;
}

const GAME_META: Record<string, GameMeta> = {
  'descubre-el-personaje': { title: 'Descubre el Personaje', activity: 'Pistas progresivas', route: '/recursos/juegos/descubre-el-personaje', cover: '/images/games/covers/personaje.webp' },
  'memorama-biblico': { title: 'Memorama Bíblico', activity: 'Parejas con explicación', route: '/recursos/juegos/memorama-biblico', cover: '/images/games/covers/memorama.webp' },
  'ahorcado-biblico': { title: 'Adivina la palabra', activity: 'Letras por descubrir', route: '/recursos/juegos/reto-de-letras-biblicas', cover: '/images/games/covers/reto-letras.webp' },
  'quien-quiere-ser-biblionario': { title: 'Quién quiere ser Biblionario', activity: 'Preguntas por niveles', route: '/recursos/juegos/quien-quiere-ser-biblionario', cover: '/images/games/covers/biblionario.webp' },
};

const GAME_ORDER = Object.keys(GAME_META);

GAME_META['el-codigo-de-las-parabolas'] = {
  title: 'El Código de las Parábolas', activity: 'Escena interactiva · piloto', route: '/recursos/juegos/el-codigo-de-las-parabolas', cover: '/images/games/parables/lost-coin-room.webp',
};

export const GamesHub = () => {

  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const fetchGames = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const { data, error } = await supabase
        .from('games')
        .select('id,slug,is_active')
        .eq('is_active', true);
      if (error) throw error;
      const supported = (data ?? []).filter((game) => GAME_ORDER.includes(game.slug));
      const uniqueBySlug = new Map<string, Game>();
      supported.forEach((game) => {
        if (!uniqueBySlug.has(game.slug)) uniqueBySlug.set(game.slug, game as Game);
      });
      setGames([...uniqueBySlug.values()].sort((first, second) => GAME_ORDER.indexOf(first.slug) - GAME_ORDER.indexOf(second.slug)));
    } catch (error) {
      console.error('No se pudo cargar el catálogo de juegos:', error);
      setFailed(true);
      setGames([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void fetchGames(); }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchGames]);

  return <>
    <Helmet>
      <title>Juegos Bíblicos | Iglesia Jerusalén</title>
      <meta name="description" content="Aprende la Biblia mediante preguntas, parejas, pistas y desafíos para toda la familia." />
    </Helmet>
    <div className="min-h-[80vh] bg-slate-50 px-4 pb-40 pt-5 dark:bg-slate-950 sm:px-16 lg:pt-8">
      <h1 className="sr-only">Biblioteca de juegos bíblicos</h1>
      <ul className="mx-auto grid max-w-7xl gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
        <GameCard meta={senderos} />
        <GameCard meta={liveQuiz} />
        {games.map(game => <GameCard key={game.id} meta={GAME_META[game.slug]} />)}
        {loading && games.length === 0 && Array.from({ length: 4 }, (_, i) =>
          <li key={i} aria-hidden="true" className="overflow-hidden rounded-3xl bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800">
            <div className="aspect-video" />
            <div className="min-h-[104px]" />
          </li>
        )}
        <GameCard meta={GAME_META['el-codigo-de-las-parabolas']} />
      </ul>
      {loading && <p role="status" className="sr-only">Cargando más juegos…</p>}
      {failed && <div role="alert" className="mx-auto mt-6 max-w-xl text-center text-sm text-slate-800 dark:text-white">
        <p>No pudimos cargar los demás juegos.</p>
        <button onClick={fetchGames} className="inline-flex min-h-12 items-center gap-2 font-bold"><RefreshCw size={16} /> Reintentar</button>
      </div>}
    </div>
  </>;
};

const senderos = {
  title: 'Senderos', activity: 'Exploración 3D',
  route: '/juegos/senderos/index.html', cover: '/images/games/covers/senderos.webp',
};
const liveQuiz = {
  title: 'Reto bíblico en vivo', activity: 'Sala con PIN',
  route: '/recursos/juegos/partida-en-vivo', cover: '/images/games/covers/en-vivo.webp',
};

function GameCard({ meta }: { meta: GameMeta }) {
  return (
    <li className="flex min-w-0">
      <Link to={meta.route} reloadDocument={meta === senderos}
        className="group flex w-full flex-col overflow-hidden rounded-3xl bg-white text-slate-950 shadow-[0_8px_28px_-14px_#10254a44] ring-1 ring-slate-950/5 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-500 motion-safe:transition-shadow hover:shadow-xl dark:bg-slate-900 dark:text-white dark:ring-white/10">
        <div className="w-full aspect-video overflow-hidden bg-blue-950">
          <img src={meta.cover} alt="" className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
        </div>
        <div className="flex min-h-[104px] grow items-center justify-between gap-3 p-5">
          <div>
            <p className="mb-1 text-xs font-bold text-blue-700 dark:text-amber-300">{meta.activity}</p>
            <h2 className="text-balance text-xl font-extrabold leading-tight tracking-tight">{meta.title}</h2>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-amber-300 text-blue-950 group-hover:bg-amber-400">
            <Play aria-hidden="true" className="ml-0.5" size={18} fill="currentColor" />
          </span>
        </div>
      </Link>
    </li>
  );
}
