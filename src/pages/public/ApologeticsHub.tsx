import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, BookOpen, Check, Clock3, Compass, MessageCircle, Search, ShieldCheck, X } from 'lucide-react';
import { APOLOGETICS_REVIEW_DATE, apologeticsTopics } from '../../features/apologetics/content';
import { APOLOGETICS_IMAGES, findApologeticsTopics, readingMinutes, topicImage } from '../../features/apologetics/presentation';
import '../../features/apologetics/apologetics.css';

const steps = [
  { title: 'Escucha', text: 'Conoce la pregunta y las convicciones de la persona.' },
  { title: 'Lee', text: 'Abre la Biblia y consulta las fuentes de primera mano.' },
  { title: 'Contrasta', text: 'Examina la objeción y también su mejor respuesta.' },
  { title: 'Comparte', text: 'Explica tu esperanza con claridad, paciencia y respeto.' },
];

export default function ApologeticsHub() {
  const [query, setQuery] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const resetSearch = () => {
    setQuery('');
    searchInput.current?.focus();
  };
  const topics = findApologeticsTopics(apologeticsTopics, query);
  const sourceCount = new Set(apologeticsTopics.flatMap((topic) => topic.sources.map((source) => source.url))).size;
  useEffect(() => { document.title = 'Apologética y diálogo · Iglesia Jerusalén'; }, []);
  return (
    <div className="apologetics apo-hub">
      <Helmet>
        <title>Apologética y diálogo · Iglesia Jerusalén</title>
        <meta name="description" content="Estudia objeciones, contrasta fuentes y explica tu esperanza en Jesús. Guías bíblicas sobre otras tradiciones, ciencia e historia." />
        <link rel="canonical" href="https://www.iecejerusalen.com/programas/apologetica" />
      </Helmet>
      <section id="apologetics_hero" className="apo-hero">
        <div className="apo-wrap apo-editorial-frame">
        <div className="apo-hero-content">
          <nav aria-label="Ruta de navegación" className="apo-breadcrumb"><Link to="/programas">Programas</Link><span aria-hidden="true">/</span><span aria-current="page">Apologética</span></nav>
          <p className="apo-kicker"><span aria-hidden="true" /> Biblioteca de formación</p>
          <h1>Apologética<br /><em>y diálogo.</em></h1>
          <p className="apo-hero-description">Una fe que sabe dar razones.<br />Una conversación que sabe escuchar.</p>
          <div className="apo-actions">
            <a href="#apologetics_guides" className="apo-button apo-button-gold">Explorar las guías <ArrowDown size={17} aria-hidden="true" /></a>
            <Link to="/programas/apologetica/fundamentos" className="apo-hero-link">Empezar por los fundamentos <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <p className="apo-hero-note">Biblia en contexto · Objeciones documentadas · Respeto por las personas</p>
        </div>
        <figure className="apo-editorial-figure">
          <div className="apo-hero-art"><picture>
            <source media="(max-width: 640px)" srcSet="/images/apologetics/estudio-editorial-v01-768.webp" />
            <img src={APOLOGETICS_IMAGES.hero} alt="Libro abierto y lupa sobre manuscritos; ilustración conceptual de estudio bíblico." width="1536" height="1024" fetchPriority="high" />
          </picture></div>
          <figcaption><span>La fe también se estudia.</span><span>Ilustración conceptual generada con IA</span></figcaption>
        </figure>
        </div>
      </section>
      <div className="apo-wrap apo-proof-strip" aria-label="Contenido de la biblioteca">
        <div><strong>{apologeticsTopics.length.toString().padStart(2, '0')}</strong><span>Guías para estudiar</span></div>
        <div><strong>{sourceCount}</strong><span>Fuentes enlazadas</span></div>
        <p><ShieldCheck size={21} aria-hidden="true" /><span>Convicción bíblica.<br /><b>Honestidad al contrastar.</b></span></p>
      </div>
      <section id="apologetics_guides" className="apo-wrap apo-library" aria-label="Biblioteca de apologética">
        <div className="apo-section-heading">
          <div><p className="apo-kicker">01 / La biblioteca</p><h2 id="apo-guides-title">Una pregunta.<br /><em>Un buen lugar para empezar.</em></h2></div>
          <p>Encuentra una guía por tradición o una pregunta concreta: María, 1975, el Corán, la resurrección o la relación entre fe y ciencia.</p>
        </div>
        <div className="apo-search-row">
          <div className="apo-search"><Search size={19} aria-hidden="true" />
            <label htmlFor="apo-guide-search" className="sr-only">Buscar en las guías</label>
            <input ref={searchInput} id="apo-guide-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Busca una tradición, una objeción o una fuente…" autoComplete="off" />
            {query && <button type="button" onClick={resetSearch} aria-label="Limpiar búsqueda"><X size={18} aria-hidden="true" /></button>}
          </div>
          <p role="status" aria-live="polite" aria-atomic="true">{topics.length} de {apologeticsTopics.length} guías</p>
        </div>
        {topics.length > 0 ? <div className="apo-guide-grid">
          {topics.map((topic) => {
            const index = apologeticsTopics.findIndex((item) => item.slug === topic.slug);
            return <article key={topic.slug} className={`apo-guide-card apo-guide-card-${index % 3}`}>
              <div className="apo-card-cover" aria-hidden="true">
                <img src={topicImage(topic.slug)} alt="" width="1536" height="1024" loading="lazy" decoding="async" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" srcSet={`${topicImage(topic.slug).replace('.webp', '-768.webp')} 768w, ${topicImage(topic.slug)} 1536w`} />
                <span className="apo-card-number">{(index + 1).toString().padStart(2, '0')}</span><span className="apo-card-category">{topic.category}</span>
              </div>
              <div className="apo-card-body"><p className="apo-kicker">{topic.slug === 'fundamentos' ? <span className="apo-start-label">Empieza aquí</span> : topic.eyebrow}</p>
                <h3><Link to={`/programas/apologetica/${topic.slug}`}>{topic.title}</Link></h3><p>{topic.summary}</p>
                {query && <span className="apo-search-match">Coincidencia en la guía: {query}</span>}
                <div className="apo-card-meta"><span><Clock3 size={14} aria-hidden="true" /> {readingMinutes(topic)} min</span><span>{topic.sections.length} secciones</span></div>
                <Link to={`/programas/apologetica/${topic.slug}`} className="apo-card-link" aria-label={`Estudiar: ${topic.shortTitle}`}>Abrir guía <ArrowRight size={18} aria-hidden="true" /></Link>
              </div>
            </article>;
          })}
        </div> : <div className="apo-empty"><Search size={30} aria-hidden="true" /><h3>No encontramos una guía con esa búsqueda.</h3><p>Prueba con otra palabra, como Jesús, imágenes o ciencia.</p><button type="button" className="apo-button apo-button-navy" onClick={resetSearch}>Ver todas las guías <ArrowRight size={16} aria-hidden="true" /></button></div>}
      </section>
      <section id="apologetics_method" className="apo-method" aria-labelledby="apo-method-title"><div className="apo-wrap">
        <div className="apo-section-heading"><div><p className="apo-kicker">02 / Una forma de conversar</p><h2 id="apo-method-title">La verdad merece<br /><em>una buena conversación.</em></h2></div><Link to="/programas/apologetica/fundamentos" className="apo-text-link">Conoce el método <ArrowRight size={17} aria-hidden="true" /></Link></div>
        <ol className="apo-method-grid">{steps.map((step, index) => <li key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <div className="apo-method-note"><MessageCircle size={20} aria-hidden="true" /><p>Una contradicción interna, un desacuerdo con la Biblia y una objeción ética son preguntas distintas. Aprende a reconocer qué estás examinando.</p></div>
      </div></section>
      <section id="apologetics_doctrine" className="apo-wrap apo-doctrine" aria-labelledby="apo-doctrine-title">
        <div className="apo-doctrine-mark" aria-hidden="true"><Compass size={48} strokeWidth={1} /></div>
        <div><p className="apo-kicker">03 / Nuestro punto de partida</p><h2 id="apo-doctrine-title">El centro es Jesucristo.</h2><p>Salvador, Bautizador con el Espíritu Santo, Sanador y Rey que viene. Desde la fe cuadrangular, estudiamos con convicción y escuchamos con respeto.</p><Link to="/nosotros/doctrina" className="apo-text-link">Leer nuestra doctrina <ArrowRight size={17} aria-hidden="true" /></Link></div>
      </section>
      <section id="apologetics_sources" className="apo-wrap apo-source-promise" aria-labelledby="apo-sources-title">
        <div><BookOpen size={22} aria-hidden="true" /><h2 id="apo-sources-title">Puedes seguir el argumento hasta su fuente.</h2></div>
        <p>Cada guía distingue textos primarios, doctrina institucional, estudios y comentarios críticos. Un artículo de opinión aporta una pregunta; la evidencia debe sostener la respuesta.</p>
        <ul><li><Check size={15} aria-hidden="true" /> Fuentes enlazadas</li><li><Check size={15} aria-hidden="true" /> Contexto y límites</li><li><Check size={15} aria-hidden="true" /> Preguntas para dialogar</li></ul>
        <p className="apo-review-date">Fuentes consultadas el {APOLOGETICS_REVIEW_DATE} · <Link to="/contacto">Consultar al equipo pastoral</Link></p>
      </section>
    </div>
  );
}
