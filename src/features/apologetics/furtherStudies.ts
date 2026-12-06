import type { ApologeticsSection, ApologeticsSource, ApologeticsTopic } from './content';

const sections: Record<string, ApologeticsSection[]> = {
  musulmanes: [{
    id: 'dilema-escrituras', eyebrow: '08 · Objeción y respuesta',
    title: 'El dilema de las Escrituras: ¿qué Evangelio confirma el Corán?',
    paragraphs: [
      'Corán 5:46–47 atribuye guía y luz al Evangelio y pide a sus seguidores juzgar según lo revelado en él. La objeción cristiana pregunta cómo se relaciona esa afirmación con el rechazo coránico de la crucifixión y de la identidad divina de Jesús. GotQuestions formula este argumento como el dilema islámico; su presentación es apologética evangélica, no una demostración histórica independiente.',
      'La respuesta de IslamQA 85280 distingue el Injil revelado a Jesús de los cuatro Evangelios conservados. Corán 5:48 presenta además al Corán como autoridad sobre revelaciones anteriores. La discusión debe preguntar qué significa confirmar: ¿reconocer una revelación original, avalar los textos disponibles o evaluar lo que conservan? Omitir 5:48 o dar por idénticos esos sentidos haría incompleto el argumento.',
      'Desde la lectura cristiana, la pregunta de fondo sigue abierta para el diálogo: ¿qué evidencia textual e histórica permite aceptar unas afirmaciones de los testimonios cristianos y rechazar otras? Comparen documentos anteriores al siglo VII y expliquen el criterio de selección. No basta con declarar que un texto está corrompido ni con asumir que toda referencia al Evangelio avala incondicionalmente cada edición bíblica actual.'
    ]
  }],
  'testigos-de-jehova': [
    {
      id: 'expectativas-1975', eyebrow: '06 · Historia y responsabilidad',
      title: '1975: expectativas y responsabilidad de quienes enseñan',
      paragraphs: [
        'La Atalaya del 15 de septiembre de 1980, párrafos 5–7, reconoce que declaraciones publicadas contribuyeron a generar expectativas sobre 1975. El mismo artículo recuerda que también hubo advertencias. La crítica precisa no es que toda publicación prometiera categóricamente una fecha, sino cómo se alimentaron esas expectativas y qué responsabilidad correspondía a quienes las promovieron.',
        'Lean Marcos 13:32–33 y Hechos 1:7: ¿qué grado de confianza debe depositarse en cálculos humanos sobre el fin? Examinen las palabras exactas, su fecha y su efecto, distinguiendo explicación doctrinal, especulación y promesa. No afirmes que la institución nunca reconoció responsabilidad: este documento es una admisión que debe formar parte del análisis.'
      ]
    },
    {
      id: 'colosenses-traduccion', eyebrow: '07 · Texto y traducción',
      title: 'Colosenses 1: ¿todas las cosas o todo lo demás?',
      paragraphs: [
        'La Traducción del Nuevo Mundo actual emplea todo lo demás en Colosenses 1:16; la edición de 1987 señalaba otras entre corchetes. La objeción evangélica es que esa precisión introduce una conclusión sobre el Hijo como parte de la creación. La lectura institucional sostiene que esa es la relación que expresa el contexto.',
        'Comparen Colosenses 1:15–20 con Juan 1:3 y Hebreos 1:1–3. ¿El Hijo pertenece a la categoría de lo creado o se distingue de ella como aquel por quien existe todo? Examinen también el sentido de primogénito. Que una traducción explicite una interpretación exige discutir su fundamento; no demuestra por sí solo una intención fraudulenta.'
      ]
    }
  ],
  catolicismo: [{
    id: 'escritura-tradicion', eyebrow: '08 · Autoridad y criterio',
    title: 'Escritura, Tradición y Magisterio: ¿cómo se corrige una enseñanza?',
    paragraphs: [
      'El Catecismo §§80–86 sostiene que la certeza sobre toda la revelación no procede exclusivamente de la Escritura y atribuye al Magisterio su interpretación auténtica. También afirma que ese servicio está sometido a la Palabra de Dios. La objeción evangélica debe tratar ambas afirmaciones, en lugar de atribuirle oficialmente un Papa por encima de la Biblia.',
      'La pregunta es cómo comprobar que una enseñanza presentada como tradición procede de los apóstoles y qué criterio permite corregir a una institución. Lean Hechos 17:11 y 2 Timoteo 3:16–17 sin omitir 2 Tesalonicenses 2:15, que menciona enseñanza apostólica oral. El debate está en cómo identificar y preservar esa enseñanza, y en si doctrinas posteriores tienen respaldo apostólico suficiente.'
    ]
  }]
};

const sources: Record<string, ApologeticsSource[]> = {
  musulmanes: [
    { label: 'Corán 5:46–48 · Evangelio y autoridad', url: 'https://quran.com/5/46-48', description: 'Pasajes completos para discutir qué Escritura se confirma y qué función se atribuye al Corán.', kind: 'texto' },
    { label: 'IslamQA 85280 · La respuesta sobre el Injil', url: 'https://islamqa.info/en/answers/85280', description: 'Respuesta de una corriente suní: distingue la revelación dada a Jesús de los cuatro Evangelios. No representa a todo musulmán.', kind: 'doctrina' },
    { label: 'GotQuestions · El dilema islámico', url: 'https://www.gotquestions.org/Espanol/dilema-islamico.html', description: 'Argumento apologético evangélico. Sus premisas sobre textos conservados y confirmación deben contrastarse, no darse por demostradas.', kind: 'comentario' },
    { label: 'Jeff Barlatier · Diez objeciones al Corán, 2025', url: 'https://medium.com/@jeffreybarlatier/10-quran-contradictions-and-errors-and-why-they-matter-3879a82c46bb', description: 'Opinión crítica. La atribución a 7:54 de un orden Tierra-cielos no corresponde a ese versículo; no se adopta su lista como prueba.', kind: 'comentario' }
  ],
  'testigos-de-jehova': [
    { label: 'La Atalaya · 15 de septiembre de 1980, §§5–7', url: 'https://wol.jw.org/es/wol/d/r4/lp-s/1980207', description: 'Documento institucional que reconoce expectativas alimentadas por publicaciones sobre 1975.', kind: 'historia' },
    { label: 'Colosenses 1 · TNM, revisión 2019', url: 'https://www.jw.org/es/biblioteca/biblia/nwt/libros/colosenses/1/', description: 'Texto de la traducción institucional para comparar todo lo demás y el argumento completo del capítulo.', kind: 'texto' },
    { label: 'Colosenses 1 · TNM, edición 1987', url: 'https://www.jw.org/es/biblioteca/biblia/bi12/libros/colosenses/1/', description: 'Edición previa que identifica otras entre corchetes.', kind: 'texto' },
    { label: 'Protestante Digital · Objeciones teológicas, 2023', url: 'https://protestantedigital.com/pensamientos/67489/los-errores-de-los-testigos-de-jehova', description: 'Crítica evangélica de Andrés Díaz Russell. No se adopta su afirmación de que solo 144.000 reciben salvación ni su cronología sin contraste.', kind: 'comentario' },
    { label: 'Sylviane Nuccio · Testimonio crítico, 2017', url: 'https://medium.com/@SylvianeNuccio/jehovahs-witnesses-a-religion-of-contradictions-and-hypocrisy-7d2aae5c699e', description: 'Experiencia y opinión de una exmiembro. Describe un contexto de 2017; no acredita normas actuales ni todos sus juicios generales.', kind: 'comentario' }
  ],
  catolicismo: [
    { label: 'Catecismo §§74–100 · Transmisión de la revelación', url: 'https://www.vatican.va/archive/catechism_sp/p1s1c2a2_sp.html', description: 'Fuente institucional sobre Escritura, Tradición y Magisterio, especialmente §§80–86.', kind: 'doctrina' },
    { label: 'Art Licursi · Ocho objeciones al catolicismo', url: 'https://artlicursi.com/articles/8-ways-catholicism-contradicts-bible', description: 'Crítica de una corriente dispensacional. Su postura sobre el bautismo no representa la fe cuadrangular; atribuir divinidad a María no describe el Catecismo.', kind: 'comentario' },
    { label: 'Antonio García Ninet · Crítica filosófica, 2008', url: 'https://laicismo.org/contradiciones-fundamentales-de-la-iglesia-catolica/', description: 'Ensayo secular publicado por el Observatorio del Laicismo; permite examinar objeciones filosóficas, no constituye doctrina evangélica.', kind: 'comentario' }
  ]
};

export function addFurtherStudies(topics: ApologeticsTopic[]): ApologeticsTopic[] {
  return topics.map((topic) => ({
    ...topic,
    sections: [...topic.sections, ...(sections[topic.slug] ?? [])],
    sources: [...topic.sources, ...(sources[topic.slug] ?? [])]
  }));
}
