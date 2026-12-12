## 2026-10-28 — Chatbot «Te ayudamos» abajo a la izquierda

El widget público del asistente se ancla a la esquina inferior izquierda en móvil y escritorio. Conserva la separación actual respecto de la navegación inferior móvil y mantiene el panel alineado al botón. Publicación prevista en la versión 1.14.39; no cambia el esquema ni las funciones de Supabase.
# Conocimiento del Proyecto: Iglesia Jerusalén

## 2026-10-24 — Respuestas pastorales e institucionales del asistente

Preparación de la versión 1.14.22. El asistente ahora reconoce preguntas sobre quiénes pastorean la iglesia, la visión y misión institucionales, los símbolos y el himno Cuadrangulares, y variantes naturales de la pregunta por ubicación. También ofrece una respuesta empática a expresiones de tristeza y, ante desesperanza o posible autolesión, orienta a buscar compañía, contactar ECU 911 si existe peligro inmediato y acceder a Samaritans by Anima EC. El chat sigue indicando que no es confidencial ni un servicio de emergencia. La evidencia de producción queda registrada en la nota de continuidad de Obsidian.

## 2026-10-24 — Reservas, tienda y comunidad en el asistente

El asistente responde con los espacios activos publicados en `spaces`, leyendo solo los campos que ya muestra `/reservas`; no consulta las reservas de personas ni confirma disponibilidad por fecha. Explica que la solicitud requiere iniciar sesión y queda pendiente de confirmación. También dirige a `/tienda` para el catálogo y a `/comunidad` para testimonios, peticiones y noticias, con una indicación para no publicar datos privados. Reservas y Tienda se añaden a los atajos del chat. Release 1.14.19 publicado en Vercel el 2026-10-24; la lista de episodios puede quedar vacía mientras no existan episodios publicados.

La consulta dinámica también lista programas publicados y episodios recientes del podcast con metadatos públicos y enlaces a las fichas. Validación local: ESLint focalizado, TypeScript/Vite/PWA y `git diff --check` correctos. La cuenta de Iglesia Jerusalén publicó `626be19` en `main`; Vercel quedó `READY` y la página pública respondió HTTP 200. El chatbot se abrió en producción, listó el programa «Chicas Sabias» y mostró que no hay episodios de podcast publicados, coherente con `/podcast`.

## 2026-10-24 — Ampliación del asistente público

El asistente público ofrece rutas y respuestas directas para podcast, biblioteca de alabanzas, programas y Aula Virtual. La portada del chat presenta accesos en una cuadrícula de dos columnas y mantiene visible el saludo al abrirse. La detección de preguntas de ubicación se acotó para no capturar preguntas como «¿Dónde escucho el podcast?». El contexto generativo recibe rutas oficiales y descripciones públicas de ministerios convertidas a texto plano. La función `church-assistant` está desplegada en Supabase como versión 2; falta autorización de Vercel para publicar el sitio. La clave de Gemini no está configurada y se conserva el modo guiado. Preparación de release 1.14.19.

## 2026-10-23 — Personajes del Éxodo conectados con el estudio

La Cronología «Éxodo y Canaán» abre desde cada escena las fichas correspondientes de Moisés, Aarón, Miriam, Josué, Caleb y el faraón del Éxodo. Se añadieron perfiles con síntesis y referencias directas a los pasajes, reutilizando el selector de personas y el lector bíblico existente. La ficha del faraón conserva el anonimato del relato, sin asignarle una identidad histórica no indicada por el texto.

Verificación local: ESLint focalizado y build TypeScript/Vite/PWA pasaron; precache 213 recursos. Sin pruebas adicionales, QA visual, cambios Supabase o publicación.

> Continuidad 21-oct-2026: fase 4 de tienda, versión 1.14.1 (seguimiento privado, vinculación de invitados, biblioteca por compra y enlaces de productos). Contrato, pruebas, límites de Google Drive y publicación coordinada en [store-customer-portal.md](store-customer-portal.md). Ventas cerradas; no confundir este estado con producción.

Este documento centraliza el conocimiento técnico, arquitectónico y funcional del proyecto **Iglesia Jerusalén**.

---

## 1. Descripción y Arquitectura General
El sistema es una **Aplicación Web Progresiva (PWA)** de gran escala que sirve como plataforma integral para la iglesia. 
- **Frontend**: Vite + React + TypeScript + Tailwind CSS v4 + Framer Motion. UI potenciada con componentes Magic UI y Radix.
- **Backend (BaaS)**: Supabase (PostgreSQL, Auth, Storage).
- **Despliegue**: Vercel (`vercel.json`).
- **Estado Global**: Zustand (`useAuthStore.ts`, etc).
- **Navegación**: React Router DOM (Múltiples rutas anidadas para admin, LMS, público).

---

## 2. Módulos Principales (Features)

### 2.1. Aula Virtual (LMS)
El corazón educativo de la iglesia. 
- **Estructura**: `Escuelas` > `Programas/Rutas` > `Módulos` > `Lecciones`.
- **Tipos de Estudio**: "Cursos Certificados" (requieren matrícula y seguimiento) y "Estudios Abiertos" (lectura inmediata sin registro riguroso).
- **Dashboards**: Existen paneles especializados para el *Estudiante* (gamificado con XP, lecciones y certificados) y el *Docente* (gestión de clases, foros, asistencia y calificaciones).
- **Administración Académica**: `DirectorDashboard` y `LMSAcademicAdmin` para la gestión curricular.

### 2.2. Sistema de Roles (RBAC)
Múltiples niveles de acceso (Pastor, Admin, Docente, Estudiante, etc). Controlado por perfiles de usuario y metadatos de Supabase Auth. Los módulos de administración en `/admin` están restringidos según el rol.

### 2.3. Tienda (E-commerce) e Inventario
- Venta de libros, merchandising, y cursos de pago.
- Carrito de compras (`Cart.tsx`, `Checkout.tsx`) y panel de compras del usuario (`MyPurchases.tsx`).
- Gestión de inventario físico y digital. (Actualmente los pagos manuales por transferencia son el estándar, pasarelas de terceros pendientes).

### 2.4. Juegos y Gamificación
- `Biblionario`: Juego interactivo tipo "Quién quiere ser millonario" con preguntas bíblicas y música de tensión dinámica.
- `MemoryMatch`: Juego de memoria visual con motivos bíblicos.
- `Leaderboards` y sistema de experiencia (XP) para estudiantes.

### 2.5. Herramientas Editoriales y Sincronización
- **Page Editor**: Constructor visual de landings.
- **Sync Worker (`syncWorker.ts`)**: Motor de sincronización background para permitir que áreas de la plataforma funcionen offline y sincronicen datos (ej. toma de asistencia) cuando haya red (PWA Offline First approach para features clave).

---

## 3. Pautas de Código, Estilos y Diseño Visual

- **TypeScript Estricto**: Evitar el uso de `any`. Las interfaces de base de datos se generan/mapean desde Supabase.
- **Estética "Premium" (Taste-Skill & UI/UX Pro Max)**: Ver [`docs/DESIGN_AND_AI_TOOLKIT.md`](file:///g:/CODE/Iglesia%20Jerusal%C3%A9n/docs/DESIGN_AND_AI_TOOLKIT.md) y la skill [`.agents/skills/taste-skill/SKILL.md`](file:///g:/CODE/Iglesia%20Jerusal%C3%A9n/.agents/skills/taste-skill/SKILL.md).
  - Uso de bloque `design_plan` previo al código.
  - Paleta oficial: Azul primario `#1E3A8A` y Dorado de la iglesia `#C79D3F` (`--color-church-gold`).
  - Para énfasis adaptado al tema, usar `text-church-gold-emphasis` (texto pequeño, `#9D660E` claro / `#FFD679` oscuro), `text-church-gold-gradient` (titulares), `gold-emphasis-line`, `bg-church-gold-emphasis-soft` o `border-church-gold-emphasis`. Mantener azul para navegación y acciones principales; reservar el oro para jerarquía, hitos y selección. Evitar el degradado en texto pequeño.
  - Tipografías oficiales: Playfair Display (Serif) e Inter (Sans-serif).
  - Prevención de *card-ception* (cajas anidadas excesivas) y layouts con flujo natural sin recortes de texto.
- **UI UX**: Notificaciones con `sonner`, íconos con `lucide-react`, componentes interactivos de Magic UI y Framer Motion.

---

## 4. Base de Datos (Supabase)
Las tablas utilizan el prefijo según su dominio:
- `lms_*`: Tablas del Aula Virtual (cursos, matrículas, progreso, certificados, sesiones).
- `store_*`: E-commerce (productos, variantes, órdenes).
- Tablas core para miembros, ministerios, eventos, peticiones, etc.
*Ver la carpeta `/supabase` para todas las migraciones SQL.*

---

## 5. Comandos Frecuentes
- **Verificación de Tipos**: `npx tsc --noEmit`
- **Levantar Servidor Dev**: `npm run dev`
- **Construir Producción**: `npm run build`

---

## 6. Herramientas de IA y Servidores MCP del Ecosistema
Consultar [`docs/DESIGN_AND_AI_TOOLKIT.md`](file:///g:/CODE/Iglesia%20Jerusal%C3%A9n/docs/DESIGN_AND_AI_TOOLKIT.md) para la configuración de:
- **UI/UX Pro Max GO** (`uipro-cli`): Heurísticas de diseño y estilos.
- **NanoBanana MCP** & **Google Stitch MCP**: Mockups y maquetación UI con Gemini.
- **21st.dev Magic**: Catálogo de componentes React + Tailwind.
- **Bright Data MCP**: Web scraping sin bloqueos para investigación.
- **Graphiti MCP**: Memoria a largo plazo en Neo4j.
- **Meshy AI & WebGL 3D**: Generación e integración de modelos y objetos 3D.

## 2026-10-23 — Cronología de Éxodo y Canaán en el estudio bíblico

Se añadió localmente al hub `/programas/estudio-biblico` el recorrido «Éxodo y Canaán» con 14 escenas, desde la opresión en Egipto hasta la renovación del pacto en Siquem. Cada escena abre referencias en el lector `/recursos/biblia`, presenta una pregunta de observación y enlaza con el mapa existente. El panorama permite entrar al recorrido desde las tarjetas de Éxodo y la entrada en Canaán; el estado de estudio guardado v1 admite restaurar el nuevo alcance y su escena. El mapa de ChurchMaps presenta una ruta tradicional con lugares debatidos marcados «?»; no se afirma una reconstrucción definitiva ni fechas históricas.

Verificación local registrada: ESLint focalizado y build TypeScript/Vite/PWA pasaron, con 213 recursos precargados. QA visual del navegador no disponible en Work. Sin pruebas añadidas/ejecutadas, cambios Supabase o publicación. El inventario LOCAL terminó con cero diferencias tras dos sincronizaciones.

## 23-oct-2026 — Mapa exploratorio del Éxodo conectado con la Cronología

El mapa de ChurchMaps para «Éxodo y Canaán» ahora se acompaña de una lista interactiva de sus 14 escenas. Al elegir una escena, el panel muestra su resumen, referencias bíblicas, número dentro del recorrido y acceso para abrir el hito completo con su pregunta de reflexión. La selección se comparte con la Cronología. La lista se apila bajo el mapa en pantallas estrechas y permite recorrer escenas sin colocar pines con coordenadas no sustentadas. La nota del mapa conserva que la ruta es tradicional y que algunos topónimos son discutidos.

Implementación local en `src/pages/public/BibleStudyHub.tsx`. ESLint focalizado y `npm run build` (TypeScript, Vite y PWA) pasaron; precache de 213 recursos y CSS principal de 899,377 bytes frente al límite de 900,000. `git diff --check` sin errores; solo avisos de normalización LF/CRLF del checkout. No hubo QA visual de navegador en Work, ni pruebas añadidas/ejecutadas, cambios Supabase o publicación.
## 23-oct-2026 — Fuentes, permisos y criterio de lectura en el hub

El hub `/programas/estudio-biblico` incorpora un panel desplegable que muestra once recursos y distingue «En uso», «Referencia doctrinal», «Candidata» y «Uso condicionado». Explica que acceso gratuito no equivale a licencia reutilizable y que el lector `/recursos/biblia` sigue siendo el lugar compartido para consultar pasajes. El catálogo registra Tyndale Open Resources (CC BY-SA 4.0), ChurchMaps (dominio público declarado por su fuente), datos geográficos OpenBible.info (CC BY, con obligaciones ODbL cuando corresponda a datos OSM), declaración Cuadrangular internacional y reglamento ecuatoriano como referencias institucionales, más la declaración de Asambleas de Dios y la Fe y Mensaje de la Convención Bautista del Sur solo como comparaciones. RV1909/eBible.org y Open.Bible quedan como candidatas sin integración; imágenes se revisan por ficha; BibleProject solo se considera para enlace/inserción oficial bajo sus términos, no para copiar o alojar videos.

Fuentes actuales enlazadas en la interfaz: https://tyndaleopenresources.com/ ; https://churchmaps.info/index.html ; https://www.openbible.info/geo/ ; https://www.foursquare.org/about/beliefs/ ; https://ag.org/Beliefs/Statement-of-Fundamental-truths ; https://bfm.sbc.net/bfm2000/ ; https://ebible.org/bible/details.php?id=spaRV1909 ; https://openbibleimages.org/license ; https://open.bible/resources ; https://bibleproject.com/terms/ . Se preserva la atribución visible y no se declara que una fuente comparativa sea doctrina local ni que una fuente gratuita sea de dominio público.

Implementación local: `src/data/bibleStudySources.ts` y `src/pages/public/BibleStudyHub.tsx`. ESLint focalizado y build TypeScript/Vite/PWA pasaron; 213 recursos precargados, CSS principal 899,864/900,000 bytes. `git diff --check` pendiente de cierre. Sin pruebas añadidas/ejecutadas, Supabase ni publicación. Work no tuvo navegador disponible para QA visual.

## 2026-12-12 — Recuperación visible del inicio y de la bienvenida 3D

Se implementó en la rama aislada basada en origin/main (1.14.66). El HTML conserva un estado inicial aunque no ejecute el script; React muestra una carga accesible y una acción manual tras 10 segundos, y la ruta raíz captura errores de módulos. La bienvenida 3D conserva la exclusión móvil existente y usa la fachada como fallback mientras carga o si falla. Los chunks de ruta reciben como máximo una actualización persistente por importación.

Verificación: 94 archivos/367 pruebas unitarias; lint global sin errores y una advertencia existente de React Compiler en AdvancedTable; build TypeScript/Vite/PWA correcto (5.622 módulos, 222 recursos precargados). En Chromium pasan 8 escenarios focalizados y 2 pruebas de preview de producción, incluida la recuperación después de 120 segundos. La batería completa de 35 E2E registra 30 aprobadas y 5 fallidas ajenas a esta entrega: cuatro aserciones de selectores de estadísticas y una expectativa de horario del aniversario. La configuración predeterminada excluye la prueba que requiere preview de producción. npm audit fix cerró los avisos altos y críticos con cambios compatibles; quedan cuatro avisos moderados en la cadena Workbox/glob cuyo arreglo automático exige cambiar Vite PWA a 1.1.0.



## 2026-12-12 — Preparación de publicación 1.14.68

Petición directa: mejorar el mouse y publicar todo. Integración en `.worktrees/release-20261212`, rama `codex/release-20261212`, sobre producción `297972bc36da37f9407e866f9776a05cba8d71a3`; el checkout original se conserva. Se integran las mejoras locales vigentes sin revertir autenticación/CRM, SEO, biblioteca editorial, juegos ni recuperación de carga publicados. Smooth Cursor incorpora halo con muelles, respuesta al clic, muestreo RAF del último movimiento, relectura al desplazar, ocultación con Tab y restauración del cursor nativo en edición/táctil/movimiento reducido. El 3D incluye escena y controles en el diálogo de teclado y se desmonta al cerrar; no se muestra en móvil. Los contadores respetan movimiento reducido sin animar el resorte.

Verificación integrada: 95 archivos / 368 pruebas unitarias, 43 recorridos Chromium y 2 pruebas del build de producción aprobados. Compilación y presupuesto de recursos pasan; lint general sin errores y con una advertencia existente de AdvancedTable. Firefox no forma parte de esta comprobación por el fallo de runtime previamente documentado. Pruebas aisladas usan configuración ficticia sin escribir datos reales. La llamada pública de calendario respondió 200 con 7 eventos. `church-assistant` desplegado como v5; salud 200 y `ai_configured:false`: la clave de IA sigue pendiente de configurar, no se creó ni cambió ningún secreto. Store-checkout ya contiene operation_* y no requiere redespliegue; tienda comprobada cerrada. Las migraciones requeridas ya existen en remoto; no se ejecutan nuevamente. La migración histórica del censo se registra con el timestamp remoto, y la copia duplicada del juego se omite del release conservándose el archivo vigente.

Changelog 1.14.68 preparado en repositorio y Supabase como borrador con cuatro cambios; se marcará publicado tras verificar Vercel. Fuente: petición del usuario, archivos Git, pruebas locales, Vercel y Supabase del proyecto gqtatqekfrswvplemknc. Imágenes finales de eventos y comprobación documental de la galería pendientes.


## 2026-12-12 — Versículo y cumpleaños: revisión 1.14.69

- Pedido: rediseño destacado de los dos bloques del inicio, tipografía sans normal, transiciones y funcionamiento en claro/oscuro y móvil.
- Versículo: composición de página abierta, luz de entrada única, texto completo sin fragmentarlo, Biblia/copia/otra lectura; almacenamiento opcional, respuestas validadas y límite de 12 segundos.
- Cumpleaños: tarjetas con fecha, foto/iniciales, marca de hoy en Ecuador, saludo desplegable editable y copia sin envío automático. Conserva título/subtítulo administrados y datos públicos; no añade miembros ni imágenes ficticias al sitio.
- Catálogos consultados: fuente y ejemplo de Shine Border de Magic UI (MIT), ejemplo Dialog de shadcn, documentación Dialog de Material UI y catálogo de 21st.dev. Origin Kit no respondió en esta sesión. Se eligió composición original con CSS y Framer Motion existentes; sin dependencias nuevas ni copia de código externo.
- Las pruebas de navegador usan fixtures ilustrativas aisladas bajo e2e; no escriben en servicios reales. Los recursos originales y el módulo personal de felicitación se conservan.

Verificación local: 98 archivos/384 pruebas unitarias y 54 pruebas Chromium aprobadas. Se revisaron capturas de textos largos a 320/390/768/1024/1440 px en ambos temas; sin desbordamiento horizontal. Lint: 0 errores, 1 advertencia previa en AdvancedTable. Compilación TypeScript/Vite/PWA aprobada; sin nuevas dependencias ni recursos gráficos descargados. Publicación pendiente de comprobar en el dominio.
