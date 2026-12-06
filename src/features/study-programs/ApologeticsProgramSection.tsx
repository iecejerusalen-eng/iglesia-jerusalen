import { ArrowRight, BookOpen, ChevronDown, ExternalLink, Globe, HeartHandshake, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const guides = [
  {
    icon: ShieldCheck,
    slug: 'fundamentos',
    title: 'Fundamentos para dar razón de la fe',
    summary: 'Empieza por el centro del Evangelio y por la esperanza que la iglesia comparte.',
    focus: 'Repasa quién es Jesús y la esperanza que sostiene a Iglesia Jerusalén. Lee pasajes completos, compara sus contextos y escucha antes de responder.',
    question: '¿Qué parte del Evangelio quisieras comprender mejor?',
    passages: ['1 Pedro 3:15–16', 'Colosenses 4:5–6', '1 Corintios 15:1–8'],
    themes: ['Jesús Salvador, Bautizador, Sanador y Rey que viene', 'La Biblia leída en contexto', 'Escucha, humildad y acompañamiento pastoral'],
    sourceType: 'internal',
    sourceLabel: 'Nuestra doctrina',
    sourceUrl: '/nosotros/doctrina',
  },
  {
    icon: Globe,
    slug: 'musulmanes',
    title: 'Diálogo con musulmanes',
    summary: 'Conoce lo que tu interlocutor cree y pregunta qué lugar tiene Jesús en su fe.',
    focus: 'Escucha cómo la persona entiende a Jesús y consulta el Corán en una traducción que pueda reconocer. Después, conversa sobre el testimonio de los Evangelios acerca de Jesús, su muerte y resurrección.',
    question: '¿Qué aprendiste sobre Jesús en tu familia y en tus lecturas?',
    passages: ['Juan 1:1–18', 'Lucas 24:36–49', '1 Corintios 15:3–8'],
    themes: ['Jesús y la revelación de Dios', 'La muerte y resurrección de Jesús', 'Traducciones y fuentes consultadas con honestidad'],
    sourceType: 'external',
    sourceLabel: 'Leer el Corán en español',
    sourceUrl: 'https://quran.com/es',
  },
  {
    icon: BookOpen,
    slug: 'testigos-de-jehova',
    title: 'Diálogo con los Testigos de Jehová',
    summary: 'Estudia con precisión lo que enseñan sobre Jesús, la Biblia y el Reino de Dios.',
    focus: 'Consulta primero una explicación oficial, pregunta qué traducción prefiere la persona y estudien los pasajes en contexto. Expón con claridad cómo la iglesia entiende la identidad de Jesús y la obra del Espíritu Santo.',
    question: '¿Qué significa para ti que Jesús es el Hijo de Dios?',
    passages: ['Juan 1:1–18', 'Colosenses 1:15–20', 'Hebreos 1:1–8'],
    themes: ['La identidad y autoridad de Jesús', 'La obra del Espíritu Santo', 'La traducción y el contexto de los pasajes discutidos'],
    sourceType: 'external',
    sourceLabel: 'Creencias explicadas por jw.org',
    sourceUrl: 'https://www.jw.org/es/testigos-de-jehov%C3%A1/preguntas-frecuentes/creencias-testigos-jehova/',
  },
  {
    icon: Users,
    slug: 'santos-de-los-ultimos-dias',
    title: 'Santos de los Últimos Días (mormones)',
    summary: 'Conversen sobre Jesús, las Escrituras y la revelación desde lo que la persona afirma.',
    focus: 'Pregunta cómo utiliza la persona la Biblia y el Libro de Mormón. Luego estudien juntos los pasajes bíblicos y revisen cómo la iglesia entiende a Jesús, la gracia y la autoridad.',
    question: '¿Qué libro o enseñanza te ha ayudado más a acercarte a Jesucristo?',
    passages: ['Juan 17:20–23', 'Hebreos 1:1–4', 'Efesios 2:8–10'],
    themes: ['Jesús y su relación con el Padre', 'Escrituras y revelación', 'Gracia, fe y vida cristiana'],
    sourceType: 'external',
    sourceLabel: 'Creencias explicadas por la Iglesia SUD',
    sourceUrl: 'https://www.churchofjesuschrist.org/welcome/what-do-latter-day-saints-believe?lang=spa',
  },
  {
    icon: HeartHandshake,
    slug: 'catolicismo',
    title: 'Conversación con amigos católicos',
    summary: 'Explora las diferencias doctrinales con precisión y sin presumir lo que cree cada persona.',
    focus: 'Pregunta qué entiende la persona sobre la Biblia, la tradición, la gracia, los sacramentos y María. Contrasta cada tema con la Escritura en contexto y consulta el Catecismo antes de explicarlo.',
    question: '¿Qué enseñanza de la Biblia o de la Iglesia te gustaría conversar?',
    passages: ['Efesios 2:8–10', '1 Timoteo 2:5–6', 'Hebreos 10:10–14'],
    themes: ['Escritura y tradición', 'Gracia, fe y sacramentos', 'María, los santos y la mediación de Cristo'],
    sourceType: 'external',
    sourceLabel: 'Catecismo de la Iglesia Católica',
    sourceUrl: 'https://www.vatican.va/archive/ccc/index_sp.htm',
  },
] as const;

export default function ApologeticsProgramSection() {
  return (
    <section
      id="programs_apologetics"
      aria-labelledby="apologetics-title"
      className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8"
    >
      <div className="overflow-hidden rounded-[2rem] border border-blue-950/10 bg-gradient-to-br from-[#0b1f52] via-[#172f78] to-[#07122f] p-6 text-white shadow-[0_30px_90px_-50px_rgba(20,45,120,.65)] sm:p-9 lg:p-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-amber-200/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-amber-100">
              <MessageCircle size={15} aria-hidden="true" /> Formación bíblica
            </span>
            <h2 id="apologetics-title" className="mt-4 max-w-3xl font-serif text-3xl font-bold leading-tight sm:text-4xl">
              Apologética y diálogo
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
              Guías para dar razón de la esperanza en Jesús con convicción, mansedumbre y respeto. Escucha a cada persona y contrasta las enseñanzas con la Biblia en contexto y con fuentes de primera mano.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start lg:self-end">
            <Link
              to="/programas/apologetica"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber-200 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Abrir todas las guías <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/nosotros/doctrina"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-amber-200/40 px-5 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-amber-200/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <BookOpen size={17} aria-hidden="true" /> Nuestra doctrina
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {guides.map((guide, index) => {
            const GuideIcon = guide.icon;
            return (
              <details
                key={guide.title}
                className="group min-w-0 rounded-2xl border border-white/15 bg-white/[.06] open:border-amber-200/40 open:bg-white/[.09]"
              >
                <summary className="flex min-h-28 cursor-pointer list-none items-start gap-3 rounded-2xl p-4 text-left marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-200 [&::-webkit-details-marker]:hidden sm:p-5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200/10 text-amber-200">
                    <GuideIcon size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-black uppercase tracking-[.15em] text-amber-200">Guía 0{index + 1}</span>
                    <span className="mt-1 block font-serif text-lg font-bold leading-snug text-white">{guide.title}</span>
                    <span className="mt-2 block text-xs leading-5 text-blue-100/85">{guide.summary}</span>
                  </span>
                  <ChevronDown size={18} aria-hidden="true" className="mt-1 shrink-0 text-amber-200 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                </summary>

                <div className="space-y-5 border-t border-white/10 px-4 pb-5 pt-4 text-sm sm:px-5">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-[.13em] text-amber-200">Enfoque de estudio</h3>
                    <p className="mt-2 leading-6 text-blue-50/90">{guide.focus}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-slate-950/20 p-4">
                    <h3 className="text-xs font-black uppercase tracking-[.13em] text-amber-200">Pregunta para iniciar</h3>
                    <p className="mt-2 font-serif text-base italic leading-6 text-white">«{guide.question}»</p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-[.13em] text-amber-200">Pasajes para estudiar</h3>
                      <ul className="mt-2 space-y-1.5 text-blue-50/90">
                        {guide.passages.map((passage) => <li key={passage}>{passage}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-[.13em] text-amber-200">Temas para revisar</h3>
                      <ul className="mt-2 space-y-1.5 text-blue-50/90">
                        {guide.themes.map((theme) => <li key={theme}>{theme}</li>)}
                      </ul>
                    </div>
                  </div>
                  <div className="border-t border-white/10 pt-4">
                    <h3 className="text-xs font-black uppercase tracking-[.13em] text-amber-200">Fuente de consulta</h3>
                    {guide.sourceType === 'internal' ? (
                      <Link to={guide.sourceUrl} className="mt-2 inline-flex min-h-10 items-center gap-2 font-bold text-white underline decoration-amber-200/70 underline-offset-4 hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200">
                        {guide.sourceLabel}<ChevronDown size={15} aria-hidden="true" className="-rotate-90" />
                      </Link>
                    ) : (
                      <a href={guide.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center gap-2 font-bold text-white underline decoration-amber-200/70 underline-offset-4 hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200">
                        {guide.sourceLabel}<ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> (se abre en una pestaña nueva)</span>
                      </a>
                    )}
                  </div>
                  <Link
                    to={`/programas/apologetica/${guide.slug}`}
                    className="inline-flex min-h-10 items-center gap-2 font-extrabold text-amber-100 underline decoration-amber-200/70 underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  >
                    Leer guía completa <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </details>
            );
          })}
        </div>

        <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-blue-100/75">
          <Users size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
          Estas guías estudian enseñanzas y no resumen lo que piensa cada persona. Para otros temas, aplica el mismo recorrido: escucha, fuente primaria, Biblia en contexto y doctrina de Iglesia Jerusalén. Busca acompañamiento pastoral cuando lo necesites.
        </p>
      </div>
    </section>
  );
}
