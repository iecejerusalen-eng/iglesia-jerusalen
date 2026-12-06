import type { ApologeticsSection, ApologeticsSource, ApologeticsTopic } from './content';

type CriticalStudy = {
  sections: ApologeticsSection[];
  sources: ApologeticsSource[];
  readings?: ApologeticsTopic['readingPath'];
};

const studies: Record<string, CriticalStudy> = {
  fundamentos: {
    sections: [{
      id: 'evaluar-contradicciones', eyebrow: '05 · Argumentación',
      title: 'Cómo distinguir contradicción, desacuerdo y objeción ética',
      paragraphs: [
        'Una contradicción interna exige mostrar que una misma fuente afirma y niega lo mismo, en el mismo sentido y bajo las mismas condiciones. Una diferencia entre una religión y la Biblia es un desacuerdo doctrinal; una práctica que consideramos injusta plantea una objeción ética. Los tres merecen examen, pero requieren argumentos distintos.',
        'Para cada objeción, identifica la afirmación exacta, su fuente, la respuesta que da esa tradición y el pasaje bíblico con que la contrastas. Pregunta si tu argumento sigue funcionando después de escuchar la mejor respuesta de tu interlocutor. Una acusación falsa debilita el testimonio aunque se use para defender una convicción verdadera.',
        'La conducta de un dirigente puede cuestionar su autoridad moral; no demuestra por sí sola que toda afirmación de su religión sea falsa. Del mismo modo, pobreza, comida, nacionalidad o saneamiento de una población no establecen la verdad o falsedad de sus creencias. La crítica cristiana debe examinar también nuestras propias prácticas con el mismo criterio.'
      ],
      bullets: ['Contradicción interna: dos afirmaciones incompatibles de la misma enseñanza.', 'Contraste bíblico: dos interpretaciones o autoridades que discrepan.', 'Objeción ética: una conducta o norma confrontada con un criterio moral explícito.', 'Hecho histórico: una afirmación contrastada con fuentes y cronología.']
    }], sources: []
  },
  catolicismo: {
    sections: [
      {
        id: 'imagenes-adoracion', eyebrow: '05 · Contraste bíblico',
        title: 'Imágenes: ¿veneración legítima o culto prohibido?',
        paragraphs: [
          'El Catecismo §§2129–2132 distingue venerar imágenes de adorar a Dios. Desde una lectura evangélica, objetamos rendir culto religioso a imágenes y preguntamos si los actos concretos de devoción respetan Éxodo 20:3–5 y Deuteronomio 4:15–19. No es preciso describir la enseñanza oficial como un mandato de adorar dioses falsos.',
          'La Biblia también manda elaborar querubines en Éxodo 25:18–22 y una serpiente de bronce en Números 21:8–9. En 2 Reyes 18:4 esa serpiente es destruida porque recibía incienso. La existencia de representaciones no autoriza cualquier culto; tampoco permite afirmar que toda imagen artística viola necesariamente el mandamiento. El punto que debe discutirse es su función religiosa.',
          'Pregunta: ¿qué actos dirigidos a una imagen serían idolatría, aun si quien los realiza los llama veneración? Examinen la práctica y su justificación, sin atribuir automáticamente a cada católico la misma intención.'
        ]
      },
      {
        id: 'maria-mediador', eyebrow: '06 · Contraste bíblico',
        title: 'María: intercesión y mediación única de Jesucristo',
        paragraphs: [
          'Primera de Timoteo 2:5–6 presenta a Cristo como único mediador; Hebreos 7:25 habla de su intercesión y Juan 14:6 del acceso al Padre por Él. En la lectura evangélica, esos textos sostienen nuestra confianza directa en Jesús. El contexto de 1 Timoteo 2:1 también pide intercesiones: orar unos por otros no equivale a competir con su obra redentora.',
          'El Catecismo §§969–971 describe la intercesión de María como subordinada a Cristo. La nota vaticana Mater Populi fidelis, de 2025, considera inoportuno el título Corredentora y reafirma la mediación exclusiva de Jesús. Esa precisión permite centrar la objeción: los pasajes que ordenan orar unos por otros no establecen expresamente que debamos dirigir peticiones a María en el cielo.',
          'El desacuerdo evangélico examina si existe fundamento bíblico suficiente para invocarla y qué autoridad tiene la tradición para establecer esa práctica. Honrar su fe y reconocer su lugar en Lucas 1:46–55 no exige aceptar todas las doctrinas marianas posteriores.'
        ]
      },
      {
        id: 'purgatorio', eyebrow: '07 · Contraste bíblico',
        title: 'Purgatorio: ¿qué enseñan los textos citados?',
        paragraphs: [
          'El Catecismo §§1030–1032 presenta una purificación después de la muerte para personas ya salvadas, distinta de la condenación; apela a la tradición y a pasajes como 1 Corintios 3:15 y 2 Macabeos 12:46. No lo define como una segunda oportunidad de salvación.',
          'La lectura evangélica aquí expuesta no encuentra fundamento suficiente para esa doctrina. En 1 Corintios 3:10–15, pregunta qué se prueba con fuego: ¿la obra del constructor o un proceso de purificación de su alma después de morir? Contrasta la interpretación con la suficiencia del sacrificio de Cristo en Hebreos 10:10–14.',
          'También hay un desacuerdo sobre el canon: 2 Macabeos pertenece a la Biblia católica, pero no al canon protestante. La discusión exige explicar por qué se reconoce una autoridad textual, además de interpretar el pasaje. Que la palabra purgatorio no aparezca en la Biblia no basta por sí solo para resolver la cuestión.'
        ]
      }
    ],
    readings: [
      { title: 'Imágenes y culto', purpose: 'Distingue representación, objeto de culto y obediencia a Dios.', references: ['Éxodo 20:3–5', 'Éxodo 25:18–22', '2 Reyes 18:4'] },
      { title: 'Cristo y la intercesión', purpose: 'Lee el mediador único junto con el llamado a orar unos por otros.', references: ['1 Timoteo 2:1–6', 'Hebreos 7:25', 'Juan 14:6'] },
      { title: 'Sacrificio y juicio', purpose: 'Examina qué significa el fuego en el argumento completo de Pablo.', references: ['1 Corintios 3:10–15', 'Hebreos 10:10–14'] }
    ],
    sources: [
      { label: 'Catecismo §§2129–2132 · Imágenes', url: 'https://www.vatican.va/archive/catechism_sp/p3s2c1a1_sp.html', description: 'Distinción católica entre adoración y veneración; fuente de la posición que se contrasta.', kind: 'doctrina' },
      { label: 'Catecismo §§963–975 · María', url: 'https://www.vatican.va/archive/catechism_sp/p123a9p6_sp.html', description: 'Doctrina institucional sobre María y su relación con la mediación de Cristo.', kind: 'doctrina' },
      { label: 'Mater Populi fidelis · 2025', url: 'https://www.vatican.va/roman_curia/congregations/cfaith/documents/rc_ddf_doc_20251104_mater-populi-fidelis_sp.html', description: 'Nota doctrinal vaticana; especialmente §§22–27 sobre Corredentora y Mediadora.', kind: 'doctrina' },
      { label: 'Catecismo §§1030–1032 · Purgatorio', url: 'https://www.vatican.va/archive/catechism_sp/p123a12_sp.html', description: 'Definición de purificación final y referencias utilizadas por el catolicismo.', kind: 'doctrina' }
    ]
  },
  'testigos-de-jehova': {
    sections: [{
      id: 'abel-primer-testigo', eyebrow: '05 · Afirmación histórica y bíblica',
      title: 'Abel: un ejemplo de fe no demuestra continuidad institucional',
      paragraphs: [
        'El libro oficial Los testigos de Jehová, proclamadores del Reino de Dios, capítulo 1, presenta a Abel como primer testigo de Jehová. Vincula su interpretación con Hebreos 11:4 y la nube de testigos de Hebreos 12:1. Es una aplicación doctrinal de la organización a una figura bíblica.',
        'La objeción de que Abel murió y nadie continuó su legado no funciona: Hebreos 11:4 presenta su testimonio como perdurable, y el capítulo sigue con Enoc, Noé, Abraham y otros ejemplos de fe. Su muerte no rompe el argumento del autor de Hebreos.',
        'La pregunta evangélica más precisa es: ¿en qué sentido testigo significa una persona fiel a Dios y en qué sentido probaría pertenencia a una organización moderna? Hebreos 11–12 no establece por sí solo una genealogía institucional del movimiento actual. Compartir una descripción de fidelidad no demuestra identidad organizativa ni valida todas sus doctrinas.'
      ]
    }],
    readings: [{ title: 'Abel y la nube de testigos', purpose: 'Distingue ejemplo de fe de una afirmación de continuidad organizativa.', references: ['Hebreos 11:4–7', 'Hebreos 12:1–2', 'Génesis 4:1–10'] }],
    sources: [{ label: 'JW.org · ¿Por qué debería Jehová tener testigos?', url: 'https://www.jw.org/es/biblioteca/libros/Los-testigos-de-Jehov%C3%A1-proclamadores-del-Reino-de-Dios/Ustedes-son-mis-testigos-dice-Jehov%C3%A1/Por-qu%C3%A9-deber%C3%ADa-Jehov%C3%A1-tener-testigos/', description: 'Capítulo institucional que aplica la identificación de testigo a Abel y otros personajes bíblicos.', kind: 'doctrina' }]
  },
  musulmanes: {
    sections: [
      {
        id: 'aisha-fuentes-etica', eyebrow: '05 · Fuente y objeción ética',
        title: 'Aisha: qué dice el hadiz y qué pregunta moral plantea',
        paragraphs: [
          'Sahih al-Bukhari 5134 atribuye a Aisha el relato de un matrimonio acordado a los seis años y consumado a los nueve. Sahih Muslim 1422a conserva un relato paralelo. La edad procede de estas colecciones de hadices, no de un versículo del Corán. Son fuentes de gran autoridad en el islam suní, sin que eso equivalga automáticamente a verificación histórica independiente.',
          'La objeción ética puede formularse con claridad: ¿cómo se protege la infancia y cómo se evalúa moralmente una tradición que presenta la consumación de un matrimonio a los nueve años? Explicar el contexto histórico no equivale a justificar esa práctica. Una niña necesita protección; ese relato no debe convertirse en una autorización contemporánea para el abuso.',
          'La reconstrucción histórica y la transmisión del relato son objeto de investigación crítica. No afirmamos aquí una edad alternativa demostrada ni atribuimos consenso historiográfico a una sola investigación. La responsabilidad moral atribuida a un dirigente tampoco autoriza acusar de abuso a los musulmanes actuales.'
        ]
      },
      {
        id: 'guerra-libertad', eyebrow: '06 · Tensión textual y ética',
        title: 'Guerra, tributo y libertad religiosa: confrontar los pasajes difíciles',
        paragraphs: [
          'Corán 9:29 ordena combatir a personas de la Gente del Libro hasta el pago de la yizia y el sometimiento. Permite plantear una crítica sobre coerción y desigualdad por religión. No dice aniquilar a todo judío o cristiano. La traducción española de Isa García añade una condición de agresión entre corchetes: identifica esa explicación como interpretación del traductor y compara el árabe y otras traducciones.',
          'Corán 2:256 rechaza la coacción religiosa; 60:8–9 permite bondad y justicia hacia quienes no combaten ni expulsan. Corán 9:4–6 incluye respeto de pactos y protección para quien pide refugio. Estos textos deben examinarse juntos, preguntando por destinatarios, circunstancias y alcance. Una tensión entre mandatos requiere discutir cómo se relacionan antes de declararla una contradicción lógica resuelta.',
          'Desde el Evangelio, Mateo 5:43–48 y Juan 18:36 orientan la crítica a la imposición de la fe mediante fuerza. Pregunta cómo interpreta la persona esos mandatos hoy y si defiende iguales derechos para quien cambia de religión. La etiqueta religión de paz no resuelve el examen; tampoco describe a toda comunidad la violencia de algunos actores. Aplica el mismo escrutinio a la violencia cometida en nombre del cristianismo.'
        ]
      },
      {
        id: 'jesus-judio-cronologia', eyebrow: '07 · Historia y significado',
        title: 'Jesús judío del siglo I y el islam del siglo VII',
        paragraphs: [
          'Jesús vivió como judío del siglo I; Lucas 2:21–24 describe su circuncisión y presentación, y Juan 4:9 identifica su condición judía. La comunidad histórica de Muhammad surgió en Arabia en el siglo VII: la Hégira se sitúa en 622. Presentar a Jesús como miembro de aquella comunidad posterior sería un anacronismo.',
          'El Corán usa además la idea de someterse a Dios como categoría teológica para figuras anteriores: 3:52 presenta así a los discípulos de Jesús. Por eso es necesario preguntar qué significa musulmán en la afirmación que se discute. Una aplicación teológica retrospectiva y la pertenencia histórica al movimiento del siglo VII son afirmaciones distintas.',
          'El desacuerdo cristiano de fondo es si el retrato coránico de Jesús concuerda con los testimonios cristianos tempranos sobre su identidad, cruz y resurrección. Que una tradición posterior reconozca la antigüedad de Jerusalén tampoco constituye por sí solo una contradicción; para demostrarla se necesitan dos afirmaciones realmente incompatibles.'
        ]
      }
    ],
    readings: [{ title: 'Reino y trato al adversario', purpose: 'Expón el criterio evangélico al evaluar coerción y violencia.', references: ['Mateo 5:43–48', 'Juan 18:36', 'Romanos 12:17–21'] }],
    sources: [
      { label: 'Sahih al-Bukhari 5134 · Edad atribuida a Aisha', url: 'https://sunnah.com/bukhari:5134', description: 'Relato tradicional atribuido a Aisha; distinguir su autoridad suní de la reconstrucción histórica.', kind: 'texto' },
      { label: 'Sahih Muslim 1422a · Relato paralelo', url: 'https://sunnah.com/muslim:1422a', description: 'Otra colección suní que transmite el relato sobre las edades.', kind: 'texto' },
      { label: 'Joshua Little · Transmisión del relato de Aisha, 2022', url: 'https://ora.ox.ac.uk/objects/uuid%3A1bdb0eea-3610-498b-9dfd-cffdb54b8b9b', description: 'Registro académico de una tesis sobre la evolución y transmisión del relato; una investigación no representa por sí sola consenso historiográfico.', kind: 'estudio' },
      { label: 'Corán 9:29 · Combate y tributo', url: 'https://quran.com/9/29', description: 'Texto árabe y traducción; comparar con la edición española e identificar añadidos explicativos.', kind: 'texto' },
      { label: 'Corán 9:29 · Traducción española de Isa García', url: 'https://quran.com/es/at-tauba/29', description: 'Permite identificar entre corchetes la interpretación del traductor sobre agresión previa.', kind: 'texto' },
      { label: 'Corán 9:4–6 · Pactos y refugio', url: 'https://quran.com/9/4-6', description: 'Contexto próximo de los mandatos de combate.', kind: 'texto' },
      { label: 'Corán 2:256 · Coacción religiosa', url: 'https://quran.com/2/256', description: 'Pasaje a contrastar con los mandatos sobre guerra y su interpretación.', kind: 'texto' },
      { label: 'Corán 60:8–9 · Bondad y justicia', url: 'https://quran.com/60/8-9', description: 'Distingue personas que combaten y expulsan de quienes no lo hacen.', kind: 'texto' },
      { label: 'Corán 3:52 · Discípulos y sumisión a Dios', url: 'https://quran.com/3/52', description: 'Uso teológico de la categoría de sometimiento a Dios para figuras anteriores.', kind: 'texto' },
      { label: 'The Birth of Islam · Metropolitan Museum', url: 'https://www.metmuseum.org/essays/the-birth-of-islam', description: 'Cronología institucional de la aparición del islam, Hégira y vida de Muhammad.', kind: 'historia' },
      { label: 'Barbara Meyer · Jesus the Jew, 2020', url: 'https://bibleinterp.arizona.edu/articles/jesus-jew-and-christianitys-indebtedness-judaism', description: 'Ensayo académico sobre el contexto judío de Jesús, alojado en The Bible and Interpretation, University of Arizona.', kind: 'historia' }
    ]
  }
};

const hinduism: ApologeticsTopic = {
  slug: 'hinduismo', title: 'Hinduismo: Dios, adoración y dignidad humana', shortTitle: 'Hinduismo',
  eyebrow: 'Contrastes bíblicos y vida humana', category: 'Tradiciones religiosas',
  summary: 'Examina deidades, imágenes, reencarnación y discriminación de casta desde la fe cristiana, distinguiendo doctrina y condiciones sociales.',
  intro: 'El hinduismo reúne tradiciones diversas, con diferentes concepciones de lo divino y de la liberación. Esta guía presenta objeciones evangélicas a enseñanzas y prácticas concretas y escucha cómo las entiende cada persona.',
  sections: [
    {
      id: 'dios-deidades', eyebrow: '01 · Contraste doctrinal', title: '¿Un Dios, muchas manifestaciones o varias deidades?',
      paragraphs: [
        'El manual de D. C. Rao publicado por Hindu American Foundation presenta una realidad suprema con diversas manifestaciones. Es una autodescripción de esa fuente, no una autoridad universal para todas las escuelas. La encuesta de Pew publicada en 2021 encontró que el 61 % de hindúes encuestados en India eligió un Dios con muchas manifestaciones y el 7 % muchos dioses; son respuestas de una población encuestada, no una definición de toda la religión.',
        'La fe cristiana proclama al Dios creador como único y llama a adorarlo exclusivamente: Deuteronomio 6:4–5, Isaías 45:5 y Hechos 17:24–31. La objeción debe examinar qué se entiende por Dios y si el Creador se distingue de la creación. Reconocer una realidad suprema no vuelve equivalentes todas las concepciones religiosas.'
      ]
    },
    {
      id: 'murti-imagenes', eyebrow: '02 · Contraste bíblico', title: 'Imágenes y adoración: examinar la práctica real',
      paragraphs: [
        'Hinduism Today explica la murti como un medio de devoción relacionado con la presencia divina, no como una simple piedra. Esa explicación ayuda a entender la práctica; no obliga a aceptarla. La objeción evangélica confronta el culto mediante imágenes con Éxodo 20:3–5, Deuteronomio 4:15–19 y la distinción entre Creador y creación en Romanos 1:22–25.',
        'Pregunta qué significa para la persona la imagen y qué actos realiza ante ella. La discrepancia sobre adoración puede expresarse con firmeza sin ridiculizar a quien la practica.'
      ]
    },
    {
      id: 'reencarnacion-resurreccion', eyebrow: '03 · Contraste doctrinal', title: 'Reencarnación y resurrección no anuncian lo mismo',
      paragraphs: [
        'Las doctrinas hindúes sobre renacimiento, karma y liberación difieren entre escuelas. La proclamación cristiana presenta la muerte y el juicio en Hebreos 9:27–28 y la resurrección fundada en Cristo en 1 Corintios 15:20–26. No es la misma esperanza que una sucesión de renacimientos.',
        'Expón la salvación por gracia en Efesios 2:8–10 y pregunta cómo entiende la persona la liberación. No presentes relatos de vidas anteriores como confirmación científica establecida ni supongas que todo hindú explica el karma de la misma manera.'
      ]
    },
    {
      id: 'casta-dignidad', eyebrow: '04 · Objeción ética', title: 'El nacimiento no determina la dignidad de una persona',
      paragraphs: [
        'La investigación de Pew de 2021 documenta segregación y actitudes sobre casta en India, también en comunidades no hindúes. Permite discutir discriminación hereditaria, pero no demuestra que cada hindú la apoye ni que exista una causa religiosa única.',
        'Desde Génesis 1:27 y Santiago 2:1–9, rechazamos atribuir menor dignidad o derechos a alguien por nacimiento. Cuando una interpretación religiosa justifique exclusión hereditaria, hay una objeción ética concreta que argumentar. Reconoce las respuestas y reformas de quienes se oponen a esa discriminación, y examina también el favoritismo de nuestras comunidades.'
      ]
    },
    {
      id: 'vacas-saneamiento', eyebrow: '05 · Evaluar afirmaciones', title: 'Vacas, alimentación y saneamiento: qué se puede concluir',
      paragraphs: [
        'Hinduism Today relaciona la reverencia a la vaca con vida, generosidad y no violencia; no la describe como una deidad en sí misma. Preguntar por una restricción alimentaria es legítimo, pero una escena de pobreza junto a una vaca no demuestra que esa creencia cause el hambre de una población.',
        'Contaminación de ríos, gestión de residuos y acceso a saneamiento deben estudiarse con datos sobre infraestructura, ingresos, políticas y prácticas específicas. Ni ser de India equivale a ser hindú ni una observación local describe a una población entera. Comer con la mano tampoco demuestra inferioridad moral ni falsedad doctrinal.',
        'La crítica cristiana puede examinar daños concretos y responsabilidades comprobadas sin degradar a personas por su religión o nacionalidad. Para la comparación doctrinal, el centro es quién es Dios, qué significa adorar y qué esperanza ofrece Jesucristo.'
      ]
    }
  ],
  readingPath: [
    { title: 'Dios y la creación', purpose: 'Define la adoración exclusiva y la distinción entre Creador y creación.', references: ['Deuteronomio 6:4–5', 'Hechos 17:24–31', 'Romanos 1:22–25'] },
    { title: 'Muerte y esperanza', purpose: 'Compara renacimiento con la esperanza cristiana en la resurrección.', references: ['Hebreos 9:27–28', '1 Corintios 15:20–26', 'Efesios 2:8–10'] },
    { title: 'Dignidad y justicia', purpose: 'Confronta la discriminación y el favoritismo con el texto bíblico.', references: ['Génesis 1:27', 'Santiago 2:1–9'] }
  ],
  questions: ['¿Qué entiendes por Dios y por sus manifestaciones?', '¿Qué significa para ti esa imagen?', '¿Cómo entiendes el karma y la liberación?', '¿Qué fundamento tiene la dignidad de una persona?', '¿Cómo respondes a la discriminación por nacimiento?'],
  cautions: ['No atribuyas una doctrina idéntica a todas las escuelas hindúes.', 'No uses pobreza, hábitos de alimentación o saneamiento como prueba de inferioridad religiosa.', 'No confundas India, nacionalidad y adhesión al hinduismo.', 'Una encuesta de 2021 describe a sus participantes en ese periodo; no acredita el estado actual de todas las comunidades.'],
  sources: [
    { label: 'Understanding Hinduism · D. C. Rao, 2024', url: 'https://www.hinduamerican.org/wp-content/uploads/2024/05/Understanding_Hinduism_BasicQuestionsAnswered_May_2024.pdf', description: 'Autodescripción publicada por Hindu American Foundation; una voz institucional, no autoridad de todas las escuelas.', kind: 'doctrina' },
    { label: 'Hinduism Today · 14 preguntas frecuentes, 2022', url: 'https://www.hinduismtoday.com/magazine/jan-feb-mar-2022/14-faq/', description: 'Autodescripción sobre imágenes, renacimiento, vacas y prácticas; no validación independiente de sus afirmaciones históricas o científicas.', kind: 'doctrina' },
    { label: 'Pew · Creencias sobre Dios en India, 2021', url: 'https://www.pewresearch.org/religion/2021/06/29/beliefs-about-god-in-india/', description: 'Encuesta sobre creencias autodeclaradas; el capítulo y su metodología permiten valorar alcance y límites.', kind: 'estudio' },
    { label: 'Pew · Actitudes sobre casta, 2021', url: 'https://www.pewresearch.org/religious-landscape-study/2021/06/29/attitudes-about-caste/', description: 'Datos sobre casta y relaciones sociales entre distintas comunidades religiosas de India.', kind: 'estudio' }
  ]
};

export function addCriticalStudies(topics: ApologeticsTopic[]): ApologeticsTopic[] {
  return [...topics.map((topic) => {
    const study = studies[topic.slug];
    if (!study) return topic;
    return {
      ...topic,
      sections: [...topic.sections, ...study.sections],
      readingPath: [...topic.readingPath, ...(study.readings ?? [])],
      sources: [...topic.sources, ...study.sources]
    };
  }), hinduism];
}
