import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { DailyVerseSection } from '../../src/features/home/components/DailyVerseSection';
import { BirthdaysSection } from '../../src/features/home/components/BirthdaysSection';
import { getVerseForDay } from '../../src/features/home/data/dailyVerses';
import { ecuadorDateKey, ecuadorDayOfYear } from '../../src/utils/dateInEcuador';
import '../../src/index.css';

// Synthetic QA only: this route is served exclusively by the browser test.
const params = new URLSearchParams(location.search);
const today = ecuadorDateKey();
const ref = getVerseForDay(Number(today.slice(0, 4)), ecuadorDayOfYear());
if (!params.has('verse-error') && !params.has('loading')) {
  localStorage.setItem(`daily-verse-${today}-${ref.reference}`, JSON.stringify({
    text: params.has('long') ? 'Texto ilustrativo de prueba para comprobar la lectura completa de un versículo extenso, sus espacios y su adaptación en pantallas pequeñas. '.repeat(4) : 'El Señor es mi pastor; nada me faltará.',
    reference: ref.reference, bookName: ref.bookId,
  }));
}
if (params.has('dark')) document.documentElement.classList.add('dark');
const member = { id: 'qa-only-1', first_name: 'María Alejandra', last_name: params.has('long') ? 'ApellidoExtremadamenteLargoParaComprobarElDiseño De la Comunidad' : 'Ejemplo', birth_month: Number(today.slice(5, 7)), birth_day: Number(today.slice(8)), photo_url: '/__missing-birthday-image.jpg', ministry_name: 'Ministerio ilustrativo de prueba', dedicated_verse: 'El Señor te bendiga y te guarde. Números 6:24' };
const members = params.has('empty') ? [] : params.has('single') ? [member] : [member, { ...member, id: 'qa-only-2', first_name: 'Daniel', last_name: 'Ejemplo', photo_url: null }, { ...member, id: 'qa-only-3', first_name: 'Ana', last_name: 'Ejemplo', photo_url: null }];
const root = document.getElementById('root');
if (!root) throw new Error('Falta contenedor QA');
ReactDOM.createRoot(root).render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><BrowserRouter><main className="min-h-screen bg-slate-50 py-10 dark:bg-slate-950"><DailyVerseSection /><BirthdaysSection sectionData={{ id: 'qa-birthdays', name: 'Prueba aislada', section_type: 'system_birthdays', title: 'Cumpleaños de la semana', subtitle: 'Datos ilustrativos para revisión visual; no son miembros reales.' }} birthdayMembers={members} loading={params.has('loading')} error={params.has('error') ? new Error('Prueba aislada') : null} /></main><Toaster /></BrowserRouter></QueryClientProvider>);
