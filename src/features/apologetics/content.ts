export type ApologeticsSource = {
  label: string;
  url: string;
  description: string;
  kind: 'doctrina' | 'texto' | 'estudio' | 'historia';
};

export type ApologeticsSection = {
  id: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export type ApologeticsReading = {
  title: string;
  purpose: string;
  references: string[];
};

export type ApologeticsTopic = {
  slug: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  summary: string;
  intro: string;
  category: string;
  sections: ApologeticsSection[];
  readingPath: ApologeticsReading[];
  questions: string[];
  cautions: string[];
  sources: ApologeticsSource[];
};

export const APOLOGETICS_REVIEW_DATE = '5 de diciembre de 2026';

export const apologeticsTopics: ApologeticsTopic[] = [
  {
    slug: 'fundamentos',
    title: 'Fundamentos para dar razón de la fe',
    shortTitle: 'Fundamentos',
    eyebrow: 'Método y convicciones',
    summary: 'Una ruta para explicar la esperanza cristiana con claridad, escuchar de verdad y leer cada afirmación en su contexto.',
    intro: 'La apologética cristiana no es una competencia para humillar a quien piensa distinto. Es aprender a explicar por qué seguimos a Jesús, escuchar las preguntas reales y responder con verdad, paciencia y respeto.',
    category: 'Guía inicial',
    sections: [
      {
        id: 'esperanza',
        eyebrow: '01 · Centro',
        title: 'Empieza por la esperanza que quieres explicar',
        paragraphs: [
          'Antes de discutir una diferencia, expresa el centro de la fe cristiana: Dios reconcilia consigo a las personas por medio de Jesucristo. La fe cuadrangular de Iglesia Jerusalén presenta a Jesús como Salvador, Bautizador con el Espíritu Santo, Sanador y Rey que viene. Es una síntesis de la misión de Jesús, no una lista para etiquetar a otras personas.',
          'La página doctrinal de Foursquare ofrece el marco de la familia denominacional; la declaración de fe desarrolla sus enseñanzas. Para conocer la formulación local, consulta también Nuestra doctrina. Una conversación puede comparar creencias, pero no debe fingir que una frase breve resume toda la fe de alguien.'
        ],
        bullets: ['Salvador: la obra de Jesús y la gracia de Dios.', 'Bautizador con el Espíritu Santo: la presencia y el poder del Espíritu para la vida y el testimonio.', 'Sanador: oración, cuidado y esperanza en Dios, sin prometer resultados que no podemos garantizar.', 'Rey que viene: la esperanza cristiana del regreso de Cristo.']
      },
      {
        id: 'metodo',
        eyebrow: '02 · Conversación',
        title: 'Escucha, aclara y responde una pregunta a la vez',
        paragraphs: [
          'Primera de Pedro 3:15–16 une la disposición a explicar la esperanza con mansedumbre y respeto. Colosenses 4:5–6 pide hablar con gracia. Ese marco ayuda a evitar ataques personales, presión, burlas o frases preparadas que no responden a lo que la otra persona preguntó.',
          'Pregunta qué cree la persona y cómo llegó a esa convicción. Repite con tus palabras lo que escuchaste para comprobar que entendiste. Después, acuerden una pregunta concreta y abran las fuentes que ambos reconocen. La conversación puede terminar con una pregunta pendiente; no hace falta ganar cada intercambio.'
        ],
        bullets: ['Escuchar antes de corregir.', 'Distinguir lo que una institución enseña de lo que una persona cree.', 'Leer el pasaje bíblico completo, mirar quién habla y a quién.', 'Reconocer lo que no sabes y volver con fuentes verificables.', 'Dejar que la otra persona examine el texto y responda libremente.']
      },
      {
        id: 'fuentes',
        eyebrow: '03 · Verificación',
        title: 'Usa fuentes que puedan revisarse',
        paragraphs: [
          'Para describir otra tradición, comienza por su propia Biblia, catecismo, confesión o página doctrinal. Identifica quién publica la fuente, qué autoridad representa y cuándo fue revisada. Una página oficial documenta la posición institucional que declara; no demuestra por sí sola que cada miembro la interprete igual.',
          'Para cuestiones científicas, lee estudios pertinentes y distingue resultados medidos de modelos e inferencias. Para historia, separa el documento conservado de la interpretación que hacemos de él. Las páginas de esta sección incluyen sus fuentes y explican qué respaldan y qué no permiten concluir.'
        ]
      },
      {
        id: 'limites',
        eyebrow: '04 · Cuidado pastoral',
        title: 'La persona importa más que el debate',
        paragraphs: [
          'Estas guías son material de formación, no un diagnóstico de la fe de un vecino ni un sustituto de acompañamiento pastoral. No trates como equivalentes a musulmanes, católicos, Testigos de Jehová y Santos de los Últimos Días: tienen historias, autoridades, prácticas y convicciones distintas.',
          'Si hay una relación familiar, una decisión de salud, presión o sufrimiento, escucha primero y busca el apoyo pastoral apropiado. No uses la información de estas páginas para hostigar, engañar o coaccionar a nadie.'
        ]
      }
    ],
    readingPath: [
      { title: 'Dar razón con respeto', purpose: 'Observa el tono y la intención del testimonio cristiano.', references: ['1 Pedro 3:15–16', 'Colosenses 4:5–6'] },
      { title: 'El anuncio central', purpose: 'Lee la muerte y resurrección de Jesús en el argumento de Pablo.', references: ['1 Corintios 15:1–8'] },
      { title: 'La identidad de Jesús', purpose: 'Lee el comienzo del Evangelio de Juan sin separar los versículos de su contexto.', references: ['Juan 1:1–18'] }
    ],
    questions: ['¿Qué pregunta sobre la fe te gustaría poder responder mejor?', '¿Qué entiendes por escuchar con respeto a alguien que discrepa?', '¿Qué fuente consultarías antes de explicar una creencia ajena?'],
    cautions: ['No llames “secta” a una persona o tradición como atajo para evitar estudiarla.', 'No inventes una postura para poder refutarla más fácilmente.', 'No afirmes que un estudio científico prueba o refuta una doctrina teológica.'],
    sources: [
      { label: 'Creencias de Foursquare', url: 'https://www.foursquare.org/es/sobre-nosotros/creencias/', description: 'Resumen oficial de la identidad cuadrangular: Jesús Salvador, Bautizador, Sanador y Rey que viene.', kind: 'doctrina' },
      { label: 'Declaración de Fe de Foursquare en español', url: 'https://foursquare-leader.s3.amazonaws.com/about_us/what_we_believe/Declaration_of_Faith_Esp.pdf', description: 'Documento denominacional con sus afirmaciones doctrinales.', kind: 'doctrina' },
      { label: 'Nuestra doctrina · Iglesia Jerusalén', url: '/nosotros/doctrina', description: 'Formulación doctrinal local de la iglesia.', kind: 'doctrina' },
      { label: 'Compromiso de Ciudad del Cabo, sección 756–768', url: 'https://storage.googleapis.com/lausanne_docs/docs/CapeTownCommitment.pdf#page=32', description: 'Marco misionero evangélico sobre el amor al prójimo y el diálogo con personas de otras religiones; no es una fuente neutral de estudios religiosos.', kind: 'estudio' }
    ]
  },
  {
    slug: 'musulmanes',
    title: 'Diálogo cristiano con musulmanes',
    shortTitle: 'Musulmanes',
    eyebrow: 'Una conversación sobre Jesús',
    summary: 'Conoce lo que el Corán afirma sobre Jesús, reconoce la diversidad musulmana y conversa con cuidado sobre la cruz y la resurrección.',
    intro: 'El islam reúne comunidades diversas. Una conversación respetuosa no comienza suponiendo qué cree un musulmán en particular: pregunta por su propia práctica, sus fuentes y lo que Jesús significa para él o ella.',
    category: 'Tradiciones religiosas',
    sections: [
      {
        id: 'fuente-islamica',
        eyebrow: '01 · Fuente primaria',
        title: 'Jesús también ocupa un lugar importante en el Corán',
        paragraphs: [
          'En la traducción al español de Sheikh Isa García alojada por Quran.com, Corán 3:45 llama a Jesús Mesías e hijo de María y anuncia su palabra; 3:49 menciona señales y curaciones con permiso de Dios. Corán 4:171 lo llama mensajero y habla de una palabra de Dios y de un espíritu procedente de Él, a la vez que rechaza decir “tres”.',
          'Corán 4:157 dice que no lo mataron ni lo crucificaron, sino que así les pareció. El texto no detalla en ese versículo cómo ocurrió. Las explicaciones e interpretaciones no son idénticas entre musulmanes; por eso, conviene preguntar qué lectura conoce la persona y no presentar una explicación posterior como si fueran palabras explícitas del versículo.'
        ],
        bullets: ['Quran.com identifica a Sheikh Isa García como traductor de esta edición española.', 'La plataforma permite consultar el texto, pero no representa una autoridad islámica universal.', 'Para afirmaciones sobre una persona concreta, pregunta qué fuentes y maestros considera confiables.']
      },
      {
        id: 'punto-central',
        eyebrow: '02 · Pregunta central',
        title: 'La crucifixión y la resurrección marcan una diferencia profunda',
        paragraphs: [
          'El Nuevo Testamento anuncia que Jesús murió, fue sepultado y resucitó. Primera de Corintios 15:3–8 recoge el testimonio que Pablo dice haber recibido y transmitido; Lucas 24 narra la aparición del Jesús resucitado. El Corán 4:157 niega la crucifixión tal como la presenta esa traducción. Es mejor exponer la diferencia con claridad que esconderla bajo coincidencias generales.',
          'Puedes explicar por qué la cruz es central para la fe cristiana y escuchar cómo la persona entiende la justicia, el perdón y la autoridad de Dios. No presentes una teoría sobre quién habría sido crucificado en lugar de Jesús como consenso musulmán ni como dato que Corán 4:157 describa con detalle.'
        ]
      },
      {
        id: 'puntos-compartidos',
        eyebrow: '03 · Afinidades y diferencias',
        title: 'Busca los puntos compartidos sin borrar las diferencias',
        paragraphs: [
          'La tradición islámica honra a Jesús como Mesías y mensajero de Dios. También pueden aparecer temas compartidos de oración, misericordia y responsabilidad ante Dios. Esos puntos ayudan a iniciar una conversación; no significan que las dos tradiciones digan lo mismo sobre la identidad de Jesús, su muerte o el carácter de Dios.',
          'Si conversan sobre la segunda venida, deja claro cuándo estás leyendo el Nuevo Testamento y cuándo una fuente de hadices. Sahih al-Bujari 3448, por ejemplo, presenta a Jesús descendiendo como juez justo; ese hadiz suní tampoco representa automáticamente las creencias de cada musulmán.'
        ]
      },
      {
        id: 'practica',
        eyebrow: '04 · Práctica de diálogo',
        title: 'Comparen textos completos y hagan una pregunta a la vez',
        paragraphs: [
          'Pregunta qué lugar ocupa Jesús en la vida de la persona y qué entiende por Mesías, Palabra de Dios o Espíritu. Si ambos lo desean, lean un pasaje del Corán y uno de los Evangelios completos, identificando traducción y contexto. Después, escucha qué les llama la atención a ambos.',
          'Presenta la convicción de Iglesia Jerusalén desde sus propios documentos: Jesús como Salvador, Bautizador con el Espíritu Santo, Sanador y Rey que viene. No fuerces equivalencias entre frases coránicas y doctrinas cristianas; explica tu lectura bíblica y permite que tu interlocutor la evalúe.'
        ]
      }
    ],
    readingPath: [
      { title: 'Jesús en el Corán', purpose: 'Consulta el texto en su edición árabe y en la traducción identificada.', references: ['Corán 3:45–49', 'Corán 4:157–171', 'Corán 5:110'] },
      { title: 'Muerte y resurrección en el Evangelio', purpose: 'Lee la escena completa antes de comparar interpretaciones.', references: ['Lucas 24:36–49', '1 Corintios 15:1–8'] },
      { title: 'La identidad de Jesús', purpose: 'Explora cómo el Evangelio de Juan presenta a Jesús y su relación con el Padre.', references: ['Juan 1:1–18', 'Juan 20:24–31'] }
    ],
    questions: ['¿Qué significa para ti que Jesús sea el Mesías?', '¿Qué fuentes te ayudan a entender el Corán y la vida de Jesús?', '¿Qué piensas que comunica la muerte y resurrección de Jesús en los Evangelios?'],
    cautions: ['No describas a todo musulmán como si compartiera una sola interpretación de Corán 4:157.', 'No uses “Alá” como si designara a otro dios por definición; pregunta cómo la persona habla de Dios.', 'No equipares sin explicación las expresiones coránicas sobre Jesús con las doctrinas cristianas de la Trinidad o el Espíritu Santo.'],
    sources: [
      { label: 'Corán 3:45 · traducción de Sheikh Isa García', url: 'https://quran.com/ali-imran/45/translations/es', description: 'Texto coránico identificado sobre Jesús, María y el anuncio de su palabra.', kind: 'texto' },
      { label: 'Corán 3:49 · traducción de Sheikh Isa García', url: 'https://quran.com/ali-imran/49/translations/es', description: 'Señales atribuidas a Jesús con permiso de Dios.', kind: 'texto' },
      { label: 'Corán 4:157–158 · traducción de Sheikh Isa García', url: 'https://quran.com/es/an-nisa/157-158?readingMode=translation', description: 'Texto de referencia sobre la crucifixión y la elevación de Jesús.', kind: 'texto' },
      { label: 'Corán 4:171 · traducción de Sheikh Isa García', url: 'https://quran.com/es/an-nisa/171', description: 'Texto sobre Jesús como mensajero, la palabra de Dios y la negación de decir “tres”.', kind: 'texto' },
      { label: 'Corán 5:110 · traducción de Sheikh Isa García', url: 'https://quran.com/es/al-maidah/110', description: 'Relato coránico de las señales atribuidas a Jesús con permiso de Dios.', kind: 'texto' },
      { label: 'Sahih al-Bujari 3448', url: 'https://sunnah.com/bukhari/60/118', description: 'Hadiz suní sobre el descenso futuro de Jesús; una fuente de hadices no representa automáticamente a todos los musulmanes.', kind: 'texto' },
      { label: 'Creencias de Foursquare', url: 'https://www.foursquare.org/es/sobre-nosotros/creencias/', description: 'Referencia doctrinal cuadrangular para el marco cristiano de comparación.', kind: 'doctrina' }
    ]
  },
  {
    slug: 'testigos-de-jehova',
    title: 'Conversaciones con Testigos de Jehová',
    shortTitle: 'Testigos de Jehová',
    eyebrow: 'Jesús, el Espíritu y el Reino',
    summary: 'Consulta la descripción oficial de sus creencias y estudia con calma las diferencias sobre Jesús, la Trinidad y el Reino.',
    intro: 'Los Testigos de Jehová se identifican como cristianos y explican sus creencias desde la Biblia. Esta guía parte de su propia presentación institucional para que el diálogo pueda ser exacto y respetuoso.',
    category: 'Movimientos cristianos',
    sections: [
      {
        id: 'autodescripcion',
        eyebrow: '01 · Fuente primaria',
        title: 'Qué dicen sus fuentes oficiales',
        paragraphs: [
          'El artículo oficial de jw.org dice que los Testigos basan su fe en los 66 libros de la Biblia. Presenta a Jesús como Salvador e Hijo de Dios, pero sostiene que no es el Dios Todopoderoso y rechaza la Trinidad. También describe el Reino de Dios como un gobierno celestial y enseña que Jesús empezó a gobernar en 1914.',
          'La misma fuente afirma que la salvación no se merece, sino que depende de la bondad inmerecida de Dios; señala la fe en Jesús, el cambio de vida y el bautismo como respuestas necesarias. Una publicación oficial define el Espíritu Santo como la fuerza activa de Dios. Presenta estas ideas como enseñanzas institucionales y pregunta a cada interlocutor cómo las entiende.'
        ]
      },
      {
        id: 'jesus',
        eyebrow: '02 · Jesús y la Biblia',
        title: 'Estudien un mismo pasaje y aclaren la traducción',
        paragraphs: [
          'Una conversación sobre Juan 1, Colosenses 1 o Hebreos 1 debe comenzar por la traducción que cada persona está usando. Algunas discusiones dependen de diferencias de traducción y otras de cómo se interpreta el pasaje junto con el resto de la Biblia. Leer el párrafo completo reduce el riesgo de intercambiar versículos aislados.',
          'La fe cuadrangular confiesa a Jesús dentro de la doctrina histórica de la Trinidad. Expón esa convicción y pregunta qué entiende tu interlocutor por “Hijo de Dios”, “primogénito” y “Dios”. No supongas que una respuesta automática sirve para todas las preguntas sobre la naturaleza de Cristo.'
        ]
      },
      {
        id: 'espiritu-reino',
        eyebrow: '03 · Espíritu Santo y Reino',
        title: 'Aclara qué significa cada término',
        paragraphs: [
          'La diferencia sobre el Espíritu Santo es doctrinal: jw.org lo describe como fuerza activa de Dios, mientras que la declaración de fe cuadrangular enseña sobre el Espíritu Santo y su obra. Hechos 1:5, 8; Juan 14:16–17 y Hechos 2 pueden servir para comparar el lenguaje de la Biblia con cuidado.',
          'La enseñanza oficial de que Jesús comenzó a gobernar en 1914 es una afirmación concreta de jw.org. Puedes preguntarle a la persona cómo llega a esa fecha y comparar sus textos con la esperanza cuadrangular del regreso personal de Cristo. Asegúrate de presentar cada conclusión como lectura de una tradición, no como un dato sin interpretación.'
        ]
      },
      {
        id: 'conversacion',
        eyebrow: '04 · Una buena conversación',
        title: 'Aprovecha los acuerdos antes de abordar un desacuerdo',
        paragraphs: [
          'Hay un punto de partida compartido: la persona afirma que Jesús salva y que su sacrificio hace posible la salvación. Puedes empezar por preguntar qué significa eso en su vida y cómo entiende la gracia. Después, elijan una sola diferencia doctrinal y estudien las referencias completas.',
          'La página oficial afirma unidad en las creencias principales, y también señala que cada Testigo toma decisiones según su conciencia educada por la Biblia. Trata la información oficial como un mapa institucional y a la persona como alguien que puede explicar sus convicciones y preguntas propias.'
        ]
      }
    ],
    readingPath: [
      { title: 'Lo que ellos explican', purpose: 'Revisa la fuente oficial antes de resumir sus creencias.', references: ['Juan 14:28', 'Apocalipsis 11:15'] },
      { title: 'La identidad de Jesús', purpose: 'Lee cada pasaje completo y compara traducciones con transparencia.', references: ['Juan 1:1–18', 'Colosenses 1:15–20', 'Hebreos 1:1–8'] },
      { title: 'El Espíritu y el testimonio', purpose: 'Compara el lenguaje bíblico sobre la obra y presencia del Espíritu Santo.', references: ['Juan 14:16–17', 'Hechos 1:5–8', 'Hechos 2:1–18'] },
      { title: 'Gracia y vida', purpose: 'Estudia la salvación por gracia junto con la respuesta de fe y las obras.', references: ['Efesios 2:8–10', 'Santiago 2:14–26'] }
    ],
    questions: ['¿Qué significa para ti que Jesús sea el Hijo de Dios?', '¿Qué traducción de la Biblia te gustaría usar para estudiar este pasaje?', '¿Cómo se relacionan para ti la bondad inmerecida de Dios, la fe y el bautismo?'],
    cautions: ['No digas que los Testigos de Jehová no creen en Jesús: su publicación oficial lo llama Salvador e Hijo de Dios.', 'No los describas como si rechazaran toda gracia; la fuente oficial habla de la bondad inmerecida de Dios.', 'No atribuyas una intención a su uso de una traducción; compara el texto y su razonamiento.'],
    sources: [
      { label: '¿Qué creen los testigos de Jehová?', url: 'https://www.jw.org/es/testigos-de-jehova/preguntas-frecuentes/creencias-testigos-jehova/', description: 'Resumen oficial sobre la Biblia, Jesús, la Trinidad, el Reino, la salvación y la conciencia individual.', kind: 'doctrina' },
      { label: 'El espíritu santo: la fuerza activa de Dios', url: 'https://www.jw.org/es/biblioteca/folletos/Deber%C3%ADa-creer-usted-en-la-Trinidad/El-esp%C3%ADritu-santo-la-fuerza-activa-de-Dios/', description: 'Artículo oficial dedicado a la enseñanza institucional sobre el Espíritu Santo.', kind: 'doctrina' },
      { label: 'Declaración de Fe de Foursquare en español', url: 'https://foursquare-leader.s3.amazonaws.com/about_us/what_we_believe/Declaration_of_Faith_Esp.pdf', description: 'Punto de referencia de Iglesia Jerusalén para la doctrina cristiana cuadrangular.', kind: 'doctrina' }
    ]
  },
  {
    slug: 'santos-de-los-ultimos-dias',
    title: 'Diálogo con Santos de los Últimos Días',
    shortTitle: 'Santos de los Últimos Días',
    eyebrow: 'Jesucristo, Escrituras y restauración',
    summary: 'Conoce la presentación de la Iglesia de Jesucristo de los Santos de los Últimos Días y explora qué significa para sus miembros seguir a Jesús.',
    intro: 'Esta guía se refiere a La Iglesia de Jesucristo de los Santos de los Últimos Días, que tiene enseñanzas y textos propios. No supone que todas las comunidades que alguna vez se llamaron “mormonas” pertenezcan a esa Iglesia ni compartan una misma autoridad.',
    category: 'Movimientos cristianos',
    sections: [
      {
        id: 'autodescripcion',
        eyebrow: '01 · Fuente primaria',
        title: 'Jesucristo ocupa un lugar central en su identidad',
        paragraphs: [
          'Los materiales oficiales de la Iglesia de Jesucristo de los Santos de los Últimos Días describen a Jesús como Salvador y Redentor. Sus miembros creen en la Biblia y también consideran el Libro de Mormón como escritura y testimonio de Jesucristo. La Iglesia enseña que representa una restauración de la Iglesia de Cristo.',
          'Al presentar estas afirmaciones, usa el nombre institucional completo y pregunta qué libros y enseñanzas son importantes para la persona. La guía no interpreta la experiencia individual de cada miembro ni agrupa movimientos que tienen historias y autoridades diferentes.'
        ]
      },
      {
        id: 'naturaleza-de-dios',
        eyebrow: '02 · Una diferencia sobre la Trinidad',
        title: 'La misma palabra puede comunicar doctrinas distintas',
        paragraphs: [
          'La Iglesia SUD enseña que el Padre, Jesucristo y el Espíritu Santo son tres personajes distintos, unidos en propósito y doctrina. En su explicación, el Padre y el Hijo tienen cuerpos glorificados; el Espíritu Santo es un personaje de espíritu. La fe cuadrangular de Iglesia Jerusalén confiesa un solo Dios en tres personas, no tres seres separados.',
          'Por eso, escuchar la palabra “Trinidad” no significa que ambas tradiciones estén afirmando lo mismo. Pide a la persona que describa cómo entiende la relación entre Padre, Hijo y Espíritu Santo y explica después cómo Iglesia Jerusalén comprende esa unidad.'
        ]
      },
      {
        id: 'autoridad-y-gracia',
        eyebrow: '03 · Escrituras, autoridad y gracia',
        title: 'Aclara qué fuentes sustentan cada afirmación',
        paragraphs: [
          'La Iglesia SUD usa la Biblia y escrituras adicionales, entre ellas el Libro de Mormón, Doctrina y Convenios y la Perla de Gran Precio. También sostiene una narrativa de restauración y profetas modernos. El diálogo cristiano puede preguntar qué autoridad tiene cada texto y cómo se prueba una revelación, sin caricaturizar ni presuponer que la persona desconoce la Biblia.',
          'Sobre la gracia, empieza por las palabras de la persona. Los Santos de los Últimos Días confiesan la expiación de Cristo y llaman a responder con fe, arrepentimiento, ordenanzas y obediencia. Iglesia Jerusalén afirma la salvación como obra de la gracia de Dios y estudia cómo la fe produce una vida transformada. Efesios 2:8–10 permite conversar sobre gracia y obras sin reducir ninguna de las dos posiciones a una frase ofensiva.'
        ]
      },
      {
        id: 'encuentro',
        eyebrow: '04 · Encuentro y preguntas',
        title: 'Empieza por lo que ambos afirman de Jesucristo',
        paragraphs: [
          'Puedes reconocer que ambas comunidades hablan de Jesús como Salvador y esperan su regreso, mientras conversan sobre diferencias reales en la naturaleza de Dios, la autoridad de los textos, la restauración y la gracia. El acuerdo en una palabra no elimina las diferencias; las diferencias tampoco justifican desprecio.',
          'Consulta las fuentes oficiales en español que aparecen abajo. Si la persona habla de otra comunidad o de una experiencia personal, no la corrijas usando una página dirigida a otra institución.'
        ]
      }
    ],
    readingPath: [
      { title: 'Padre, Hijo y Espíritu Santo', purpose: 'Lee el pasaje bíblico y la explicación oficial SUD sobre la unidad y distinción.', references: ['Mateo 3:13–17', 'Juan 17:20–23', '2 Corintios 13:14'] },
      { title: 'Escrituras y propósito', purpose: 'Compara afirmaciones sobre inspiración, autoridad y formación cristiana.', references: ['2 Timoteo 3:14–17', 'Judas 1:3'] },
      { title: 'Gracia y vida transformada', purpose: 'No aísles Efesios 2:8–9 de la mención de las buenas obras en 2:10.', references: ['Efesios 2:8–10', 'Tito 3:4–7'] },
      { title: 'Jesús y la esperanza futura', purpose: 'Hablen de la resurrección y del regreso de Cristo.', references: ['Hechos 1:9–11', '1 Corintios 15:20–28'] }
    ],
    questions: ['¿Qué enseñanza o pasaje te ha ayudado a acercarte a Jesucristo?', '¿Cómo describirías la relación entre el Padre, Jesucristo y el Espíritu Santo?', '¿Qué significa para ti que Jesucristo sea suficiente para salvar?'],
    cautions: ['La institución pide usar su nombre completo en la primera referencia y recomienda no usar “mormones” para nombrar a sus miembros; usa el término común solo para explicar la búsqueda de esta guía.', 'No confundas esta Iglesia con otros grupos independientes o fundamentalistas.', 'No digas que sus miembros no creen en Jesús ni en la gracia: sus fuentes oficiales afirman ambos.'],
    sources: [
      { label: 'Preguntas frecuentes · Iglesia de Jesucristo de los Santos de los Últimos Días', url: 'https://www.churchofjesuschrist.org/welcome/common-questions?lang=spa', description: 'Presentación oficial para preguntas habituales y la identidad de la Iglesia.', kind: 'doctrina' },
      { label: 'Guía oficial sobre el nombre de la Iglesia', url: 'https://newsroom.churchofjesuschrist.org/style-guide?simple=True', description: 'La institución recomienda el nombre completo en la primera referencia y desaconseja usar “mormones” como nombre de sus miembros.', kind: 'doctrina' },
      { label: 'Doctrinas básicas · Seminarios e Institutos de Religión', url: 'https://www.churchofjesuschrist.org/bc/content/shared/content/spanish/pdf/language-materials/PD00010275_spa.pdf?lang=spa', description: 'Material oficial en español sobre Jesucristo, la Trinidad, el plan de salvación y otras doctrinas.', kind: 'doctrina' },
      { label: 'Guía de estudio: la Trinidad o Deidad', url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/godhead-study-guide?lang=spa', description: 'Explicación oficial de la enseñanza sobre el Padre, el Hijo y el Espíritu Santo.', kind: 'doctrina' },
      { label: 'Restauración del Evangelio y de la Iglesia · guía de estudio', url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/restoration-of-the-church-study-guide?lang=spa', description: 'Fuente oficial sobre la restauración de la Iglesia de Jesucristo según esta tradición.', kind: 'doctrina' },
      { label: 'Profetas · guía de estudio', url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/prophets-study-guide?lang=spa', description: 'Explicación institucional sobre profetas vivientes y autoridad de la Iglesia.', kind: 'doctrina' },
      { label: 'Gracia · guía de estudio', url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/grace-study-guide?lang=spa', description: 'Describe la gracia de Jesucristo y la respuesta de fe, arrepentimiento y obediencia.', kind: 'doctrina' },
      { label: 'Ordenanzas · estudio doctrinal', url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/ordinances?lang=spa', description: 'Presenta la enseñanza institucional sobre ordenanzas y convenios.', kind: 'doctrina' },
      { label: 'Segunda venida de Jesucristo · estudio doctrinal', url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/second-coming-of-jesus-christ?lang=spa', description: 'Expone la esperanza institucional en el regreso de Jesucristo.', kind: 'doctrina' },
      { label: 'Creencias de Foursquare', url: 'https://www.foursquare.org/es/sobre-nosotros/creencias/', description: 'Referencia del marco doctrinal cuadrangular que profesa Iglesia Jerusalén.', kind: 'doctrina' }
    ]
  },
  {
    slug: 'catolicismo',
    title: 'Conversaciones con personas católicas',
    shortTitle: 'Catolicismo',
    eyebrow: 'Escritura, gracia y vida de fe',
    summary: 'Estudia las enseñanzas oficiales católicas antes de comparar autoridad, gracia y sacramentos con la lectura bíblica cuadrangular.',
    intro: 'El catolicismo tiene una tradición doctrinal extensa y comunidades diversas. El Catecismo de la Iglesia Católica sirve como fuente institucional; no es una autorización para asumir qué piensa cada persona ni cómo vive su fe.',
    category: 'Tradiciones cristianas',
    sections: [
      {
        id: 'fuentes',
        eyebrow: '01 · Fuente institucional',
        title: 'Qué función cumple el Catecismo',
        paragraphs: [
          'El prólogo del Catecismo señala como fuentes principales la Sagrada Escritura, los Padres de la Iglesia, la liturgia y el Magisterio. Organiza su exposición alrededor del Credo, los sacramentos, la vida moral y la oración. Este marco muestra que una comparación honesta debe hablar de autoridad y tradición, además de citar versículos.',
          'El Catecismo enseña que Jesucristo es verdadero Dios y verdadero hombre, y que salva. También enseña que la salvación es iniciativa de gracia. La Iglesia Católica no enseña que una persona compra o merece por sí sola la salvación mediante buenas obras; describe la gracia como don que precede y posibilita la respuesta humana.'
        ]
      },
      {
        id: 'gracia-obras',
        eyebrow: '02 · Gracia y buenas obras',
        title: 'Compara los argumentos completos, no caricaturas',
        paragraphs: [
          'Efesios 2:8–10 reúne tres ideas: salvación por gracia mediante la fe, no como logro propio, y una vida de buenas obras preparada por Dios. Santiago 2:14–26 pregunta por una fe que no se expresa en obras. Lee ambos textos completos y pregunta qué papel asigna cada tradición a la gracia, la fe, la respuesta y la vida cristiana.',
          'No digas “los católicos creen que se salvan por obras” como resumen del Catecismo. Pregunta cómo entiende la persona el pasaje y contrasta esa respuesta con la sección oficial sobre la gracia. Después, presenta la enseñanza cuadrangular y deja visible el desacuerdo concreto.'
        ]
      },
      {
        id: 'sacramentos',
        eyebrow: '03 · Sacramentos y mediación',
        title: 'Entiende los términos antes de objetarlos',
        paragraphs: [
          'El Catecismo presenta siete sacramentos como signos eficaces de la gracia confiados a la Iglesia. También enseña que Cristo es mediador y que la Iglesia participa de su obra. Conversar sobre sacramentos exige distinguir lo que el catolicismo afirma oficialmente de devociones, costumbres locales y opiniones personales.',
          'Para hablar de María, los santos o la mediación, no reduzcas la postura católica a que reemplaza a Jesús. Consulta el Catecismo sobre Cristo, la Iglesia, María y los santos, y formula una pregunta concreta: qué significa esa práctica para la persona y qué texto considera central.'
        ]
      },
      {
        id: 'espiritu-y-sanidad',
        eyebrow: '04 · Espíritu, sanidad y esperanza',
        title: 'Hay diferencias y también temas compartidos',
        paragraphs: [
          'La Iglesia Católica enseña la Trinidad y reconoce carismas del Espíritu Santo, además de sacramentos de iniciación cristiana. Por eso, no supongas que los católicos rechazan toda obra carismática o experiencia del Espíritu. La diferencia está en cómo se definen las personas divinas, la iniciación y la autoridad que interpreta la fe.',
          'El Catecismo habla de Jesús como médico y de la oración por los enfermos, pero afirma que no todos reciben curación física. En esto puede haber un tema compartido para hablar del cuidado, la oración y la esperanza sin prometer que cada enfermedad será sanada ahora. Ambas tradiciones también esperan el regreso de Cristo; pregunten qué significa para cada una.'
        ]
      }
    ],
    readingPath: [
      { title: 'Jesús y su obra', purpose: 'Compara cómo cada fuente presenta a Jesús como Señor y Salvador.', references: ['Juan 1:1–18', 'Hechos 4:12', '1 Timoteo 2:5–6'] },
      { title: 'Gracia y buenas obras', purpose: 'Lee la gracia y la vida transformada juntas.', references: ['Efesios 2:8–10', 'Santiago 2:14–26', 'Tito 3:4–7'] },
      { title: 'Oración por los enfermos', purpose: 'Estudia la oración y el cuidado sin convertirla en una promesa automática.', references: ['Santiago 5:13–16', 'Marcos 1:32–34'] },
      { title: 'La esperanza del regreso', purpose: 'Conversa sobre la esperanza futura de las dos tradiciones.', references: ['Hechos 1:9–11', '1 Tesalonicenses 4:13–18'] }
    ],
    questions: ['¿Qué significa para ti que la salvación sea un don de la gracia de Dios?', '¿Qué fuentes ayudan a interpretar la Biblia y qué autoridad tienen?', '¿Qué esperas cuando oras por una persona enferma?'],
    cautions: ['No presentes el catolicismo como si negara a Jesús o enseñara que el esfuerzo humano compra la salvación.', 'No uses una costumbre parroquial como si fuera por sí sola doctrina universal.', 'No asumas que todos los católicos practican del mismo modo la liturgia, la devoción o los dones carismáticos.'],
    sources: [
      { label: 'Catecismo de la Iglesia Católica · Prólogo', url: 'https://www.vatican.va/archive/catechism_sp/prologue_sp.html', description: 'Explica las fuentes, propósito y estructura del Catecismo.', kind: 'doctrina' },
      { label: 'Jesucristo, verdadero Dios y verdadero hombre · §§ 456–483', url: 'https://www.vatican.va/archive/catechism_sp/p1s2a3p1_sp.html', description: 'Enseñanza oficial sobre la encarnación, la identidad y la misión de Jesús.', kind: 'doctrina' },
      { label: 'La gracia · §§ 1987–2029', url: 'https://www.vatican.va/content/dam/wss/archive/catechism_sp/p3s1c3a2_sp.html', description: 'Presenta la gracia como iniciativa y don de Dios en la vida cristiana.', kind: 'doctrina' },
      { label: 'Los sacramentos · §§ 1113–1134', url: 'https://www.vatican.va/archive/catechism_sp/p2s1c1a2_sp.html', description: 'Expone la doctrina católica sobre los sacramentos.', kind: 'doctrina' },
      { label: 'La última venida de Cristo · §§ 668–682', url: 'https://www.vatican.va/archive/catechism_sp/p1s2c2a7_sp.html', description: 'Enseñanza del Catecismo sobre el regreso de Cristo.', kind: 'doctrina' },
      { label: 'Los carismas · §§ 799–801', url: 'https://www.vatican.va/archive/catechism_sp/p123a9p2_sp.html', description: 'Explica los carismas en la vida y misión de la Iglesia.', kind: 'doctrina' },
      { label: 'La participación de la Iglesia en el sacerdocio de Cristo · §§ 1544–1547', url: 'https://www.vatican.va/archive/catechism_sp/p2s2c3a6_sp.html', description: 'Contexto doctrinal para la afirmación sobre la participación eclesial en la mediación de Cristo.', kind: 'doctrina' },
      { label: 'Unción de los enfermos · §§ 1499–1532', url: 'https://www.vatican.va/archive/catechism_sp/p2s2c2a5_sp.html', description: 'Incluye la enseñanza católica sobre enfermedad, oración y sanidad.', kind: 'doctrina' },
      { label: 'Creencias de Foursquare', url: 'https://www.foursquare.org/es/sobre-nosotros/creencias/', description: 'Referencia denominacional para el marco de Iglesia Jerusalén.', kind: 'doctrina' }
    ]
  },
  {
    slug: 'fe-ciencia-historia',
    title: 'Fe, ciencia e historia: qué muestran las fuentes',
    shortTitle: 'Fe, ciencia e historia',
    eyebrow: 'Estudios, datos y límites',
    summary: 'Una guía para leer datos científicos y documentos históricos sin presentarlos como pruebas automáticas de afirmaciones teológicas.',
    intro: 'La ciencia, la historia y la teología hacen preguntas distintas y usan métodos diferentes. Esta ficha presenta algunos estudios y documentos concretos, explica qué afirman sus autores y marca los límites de cada inferencia.',
    category: 'Ciencia e historia',
    sections: [
      {
        id: 'universo',
        eyebrow: '01 · Cosmología',
        title: 'Edad del universo: estimación dentro de un modelo',
        paragraphs: [
          'El análisis de Planck 2018 estimó una edad del universo de 13,797 ± 0,023 mil millones de años al ajustar las observaciones de la radiación cósmica de fondo al modelo plano ΛCDM de seis parámetros. La incertidumbre citada es estadística dentro de ese marco; el valor es un parámetro derivado del modelo, no un cronómetro que mida directamente una causa última.',
          'La cifra ayuda a describir cómo la cosmología actual modela la evolución del universo. No decide por sí sola la interpretación teológica de la creación. Al comparar una lectura bíblica con cosmología, especifica qué modelo científico y qué interpretación de los textos estás comparando.'
        ],
        bullets: ['Resultado reportado: 13,797 ± 0,023 Gyr.', 'Modelo de referencia: ΛCDM plano de seis parámetros.', 'Tipo de dato: inferencia cosmológica ajustada a observaciones, no medición directa del inicio metafísico.']
      },
      {
        id: 'genomas',
        eyebrow: '02 · Genómica comparativa',
        title: 'Los genomas de grandes simios se estudian con más detalle',
        paragraphs: [
          'Un artículo abierto de Nature publicado en 2025 presentó genomas de seis especies de grandes simios y reportó 215 cromosomas completos, sin brechas, de los 290 cromosomas considerados en sus genomas diploides. Los autores indican que la investigación previa había dejado fuera algunas regiones repetitivas y difíciles de comparar; el trabajo busca ampliar esa cobertura.',
          'Este resultado describe un avance de secuenciación y comparación genética. Las conclusiones sobre parentesco y tiempos de divergencia son inferencias evolutivas construidas a partir de los datos y métodos del estudio. Evita reducir el genoma completo a un único porcentaje de identidad: las regiones no alineables y el método de comparación importan.'
        ],
        bullets: ['Estudio: seis especies de grandes simios.', '215 de 290 cromosomas alcanzaron ensamblaje completo de extremo a extremo en los genomas diploides analizados.', 'El artículo explica límites de comparación por regiones repetitivas y por referencia genética.']
      },
      {
        id: 'pilato',
        eyebrow: '03 · Arqueología',
        title: 'Una inscripción confirma el nombre y cargo de Pilato',
        paragraphs: [
          'El Museo de Israel cataloga una inscripción latina fragmentaria hallada reutilizada en la escalera del teatro romano de Cesarea. Está fechada entre 26 y 36 d. C. y conserva referencias a Tiberio, Poncio Pilato y el prefecto de Judea. El museo la identifica como el único objeto de su época que lleva su nombre.',
          'La inscripción aporta evidencia material del nombre y del cargo romano en Judea. No habla de Jesús y no demuestra por sí sola el juicio, la crucifixión o la resurrección. Para esas preguntas se estudian fuentes literarias, fechas, contexto y argumentos históricos por separado.'
        ]
      },
      {
        id: 'resurreccion',
        eyebrow: '04 · Fuentes históricas y fe',
        title: 'Un texto antiguo documenta una proclamación; la interpretación requiere cuidado',
        paragraphs: [
          'En 1 Corintios 15:3–8, Pablo escribe que transmitió lo que había recibido sobre la muerte, sepultura, resurrección y apariciones de Jesús. El pasaje permite estudiar qué proclamaba una comunidad cristiana temprana y cómo Pablo presenta ese testimonio. El alcance preciso de la tradición anterior que Pablo cita es tema de análisis académico.',
          'Un texto que afirma un milagro es evidencia de que ese testimonio existía; no equivale a observación científica independiente del milagro. La historia puede examinar documentos y contextos; la confesión de que Dios resucitó a Jesús incluye una interpretación teológica. Presenta claramente qué parte es texto, qué parte es inferencia histórica y qué parte es convicción de fe.'
        ]
      }
    ],
    readingPath: [
      { title: 'Observar el dato', purpose: 'Anota qué observaron, secuenciaron o conservaron las fuentes.', references: ['Salmo 19:1–4'] },
      { title: 'Identificar la inferencia', purpose: 'Distingue los datos de los modelos y de las explicaciones construidas a partir de ellos.', references: ['Proverbios 18:13', '1 Tesalonicenses 5:21'] },
      { title: 'Leer la proclamación', purpose: 'Lee el pasaje y su contexto antes de resumir el testimonio cristiano.', references: ['1 Corintios 15:1–11', 'Lucas 24:36–49'] },
      { title: 'Hablar con honestidad', purpose: 'Explica por separado evidencia textual, interpretación y fe.', references: ['1 Pedro 3:15–16', 'Colosenses 4:5–6'] }
    ],
    questions: ['¿Qué dato observaron directamente los investigadores?', '¿Qué supuestos y modelo hacen falta para pasar del dato a la conclusión?', '¿Qué puede establecer un documento antiguo y qué excede lo que dice?', '¿Estamos usando “prueba” para hablar de una medición, una inferencia o una convicción?'],
    cautions: ['No digas que un dato científico prueba o refuta por sí solo a Dios.', 'No presentes una inferencia de modelo como observación directa.', 'No conviertas una inscripción de Pilato en evidencia directa sobre la resurrección.', 'No uses “la ciencia dice” sin identificar el estudio, método y límites.'],
    sources: [
      { label: 'Planck Collaboration: parámetros cosmológicos · 2020', url: 'https://doi.org/10.1051/0004-6361/201833910', description: 'Artículo revisado por pares que presenta restricciones cosmológicas a partir de Planck 2018; incluye la edad derivada bajo ΛCDM plano.', kind: 'estudio' },
      { label: 'Planck 2018: texto completo', url: 'https://arxiv.org/abs/1807.06209', description: 'Versión abierta del estudio cosmológico y de sus métodos.', kind: 'estudio' },
      { label: 'Complete sequencing of ape genomes · Nature, 2025', url: 'https://doi.org/10.1038/s41586-025-08816-3', description: 'Estudio de genomas de seis especies de grandes simios, secuenciación de cromosomas y comparación de regiones previamente poco caracterizadas.', kind: 'estudio' },
      { label: 'Inscripción de Poncio Pilato · Museo de Israel', url: 'https://www.imj.org.il/en/node/6580989', description: 'Ficha de colección sobre la inscripción latina fragmentaria encontrada en Cesarea y fechada entre 26 y 36 d. C.', kind: 'historia' },
      { label: 'Traditions in 1 Corinthians · New Testament Studies', url: 'https://doi.org/10.1017/S0028688514000150', description: 'Artículo académico que discute qué tradiciones cita Pablo en 1 Corintios; el alcance de la fórmula no se presenta como asunto cerrado.', kind: 'estudio' }
    ]
  }
];

export const getApologeticsTopic = (slug: string | undefined) =>
  apologeticsTopics.find((topic) => topic.slug === slug);
