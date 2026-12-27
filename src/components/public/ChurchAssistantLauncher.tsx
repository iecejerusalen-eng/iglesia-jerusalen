import { lazy, Suspense, useState } from 'react';
import { MessageCircle } from 'lucide-react';

const ChurchAssistantWidget = lazy(() => import('./ChurchAssistantWidget'));

function Launcher({ onOpen, loading = false }: { onOpen?: () => void; loading?: boolean }) {
  return (
    <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-[4.5rem] z-[80] md:left-6 xl:bottom-6 xl:left-6">
      <button
        type="button"
        onClick={onOpen}
        aria-label={loading ? 'Cargando chat de la iglesia' : 'Abrir chat de la iglesia'}
        aria-expanded={false}
        aria-busy={loading}
        className="group relative flex size-12 shrink-0 items-center justify-center rounded-full bg-primary p-0 text-white shadow-xl shadow-primary/25 transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none dark:bg-church-gold-light dark:text-slate-950 dark:hover:bg-amber-200"
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span aria-hidden="true" className="pointer-events-none absolute left-full top-1/2 z-10 ml-2 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-full border border-white/20 bg-primary px-3.5 py-2 text-xs font-bold text-white opacity-0 shadow-lg shadow-primary/20 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none dark:bg-church-gold-light dark:text-slate-950">Te ayudamos</span>
      </button>
    </div>
  );
}

export default function ChurchAssistantLauncher() {
  const [activated, setActivated] = useState(false);
  if (!activated) return <Launcher onOpen={() => setActivated(true)} />;
  return <Suspense fallback={<Launcher loading />}><ChurchAssistantWidget initialOpen /></Suspense>;
}
