## [1.14.148] - 2027-01-02

### Corregido
- **Versículo diario en Inicio (`useDailyVerse.ts`)**: se centralizó la carga en `loadVerseText` con respaldo automático vía `lookupBiblePassage` (`bible-api.com?translation=valera`) cuando `bolls.life` responde con `HTTP 429` u otro fallo transitorio, evitando errores en consola y asegurando que el versículo del día siga mostrándose.

## [1.14.147] - 2027-01-02

### Corregido
- **Presupuestos (`budgetsService.ts`) [P0]**: `saveBudget` ahora mapea explícitamente las columnas editables de `church_budget_items` (evitando claves heterogéneas `id` que provocaban error `NOT NULL` tras borrar las partidas previas) y respalda las filas anteriores para restaurarlas si falla la inserción.
- **Rutas y redirecciones (`AdminRoutes.tsx`, `AppRouter.tsx`, `PublicNotFound.tsx`)**: las 5 redirecciones legacy (`/admin/apariencia`, `/admin/componentes`, `/admin/estilos`, `/admin/apariencia/botones`, `/admin/animaciones`) ya no quedan bloqueadas por `ProtectedRoute`; `/admin/notificaciones` usa roles válidos y se agregó página pública `404` (`noindex`) como ruta catch-all `*`.
- **Subida y pegado de imágenes (`SmartImageField.tsx`, `MediaAssetPicker.tsx`, `mediaService.ts`, `cloudinaryService.ts`)**: `stopPropagation()` evita subidas duplicadas al pegar dentro de `MediaAssetPicker`, `SmartImageField` añade error inline con botón **Reintentar** y fase de subida, `uploadMediaAsset` reutiliza activos duplicados por `sha256` y ambos clientes parsean respuestas no-JSON de forma segura.
- **Ideas (`IdeasBoard.tsx`, `IdeaCard.tsx`)**: validación de URL previa a `createIdea`, comprobación de error al insertar enlace, botón para quitar adjuntos seleccionados, bloqueo contra doble envío en comentarios, estado de error con reintento y cierre `Escape` en notificaciones, botón **Fijar** visible en foco/táctil y eliminación de `<main>` anidados.
- **Tema claro/oscuro y cabecera pública (`App.tsx`, `Navigation.tsx`, `TopBar.tsx`, `ThemeToggle.tsx`)**: `SonnerToaster`, `Navigation` y `TopBar` sincronizados con `useThemeStore`, `<MotionConfig reducedMotion="user">`, enlace del carrito corregido (`/tienda` → `/cart`) con `aria-label` y cierre `Escape` en menús desplegables.
- **CSP endurecida (`vercel.json`)**: `media-src` ahora permite `blob:` y `https://*.supabase.co`, y se retiró `data:` de `script-src`/`script-src-elem`.

### Mejorado
- **Modales y Centro Operativo (`BudgetEditorModal.tsx`, `RepairEditorModal.tsx`, `OperationsCenter.tsx`, `BudgetsRepairsManager.tsx`)**: semántica `role="dialog"` / `aria-modal`, cierre con `Escape`, confirmación ante cambios sin guardar (`isDirty`), búsqueda reactiva en Órdenes/Activos/Trabajos, estado de error con reintento, moneda por defecto `USD` (`es-EC`) e `id`/`name`/`htmlFor` en todos los campos.
- **Configuración y accesibilidad DevTools (`SettingsManager.tsx`, `NotificationsTab.tsx`, `AppearanceTab.tsx`, `NavigationTab.tsx`, `GlobalEffectsTab.tsx`, `SearchPalette.tsx`)**: validación `settings:edit` y `useUnsavedChanges`, estado `catalogError` con reintento, enlace corregido a `/admin/finanzas`, `role="switch"`/`aria-checked`/`aria-label`, `useReducedMotion()` y atributos `id`/`name`/`htmlFor`/`width`/`height` para eliminar avisos de DevTools.

## [1.14.146] - 2027-01-02

### Corregido
- **Content-Security-Policy (CSP) para subidas a Cloudinary** (`vercel.json`): se añadieron `https://api.cloudinary.com` y `https://res.cloudinary.com` a `connect-src` y `https://res.cloudinary.com` a `media-src`, desbloqueando el pegado desde portapapeles (**Ctrl+V**), arrastrar y soltar y la subida de archivos en `SmartImageField`, `MediaAssetPicker` y todos los editores unificados.

## [1.14.145] - 2027-01-02

### Añadido
- **Estudio de Diseño unificado (`/admin/diseno`)** (`DesignStudioHub.tsx`): agrupa **Tokens y Estilos**, **Componentes UI**, **Botones & Glass** y **Animaciones** con carga diferida (`React.lazy`), pestañas WAI-ARIA conscientes de permisos y redirecciones desde las rutas anteriores.

### Mejorado
- **Centro de Configuración unificado (`/admin/configuracion`)**: integra la pestaña **Apariencia y Panel** (`AdminSettings embedded`), sincronización `?tab=`, redirección desde `/admin/apariencia`, bloqueo `<AdminErrorState />` sin permisos o ante fallo de carga, `reset(data)` tras guardar y navegación por teclado en `tablist` (auditado por `juez_ux` y `juez_ui_accesibilidad`).
- **Menú lateral más limpio** (`adminModules.ts`): 4 entradas redundantes consolidadas conservando sus IDs de permiso.
- **LMS**: `src/features/lms/components/LMSLandingEditor.tsx` ahora delega al editor real conectado a Supabase (`lms_landing_content`), eliminando el stub con `setTimeout`.

## [1.14.144] - 2027-01-02

### Mejorado
- **Shared Kernel UI** (`src/lib/adminUi.ts`): tokens Glassmorphism y `formatMoney` (insensible a mayúsculas y seguro ante `NaN`) reutilizados por `budgets/styles.ts`.
- **Optimización WebP automática** extendida a `src/utils/cloudinary.ts` (`uploadImage`) y `src/features/certificates/utils/cloudinary.ts` (`uploadCertificateAsset`, 2400 px / calidad `0.9` con opción `optimize: false`).
- **`RichTextRenderer` unificado** (`src/components/common/RichTextRenderer.tsx`): soporta HTML sanitizado con **DOMPurify** y JSON estructurado de TipTap (con `bibleVerse`, `mailto:`/`tel:`/`/` y `horizontalRule`); `src/features/ideas/components/RichTextRenderer.tsx` pasa a ser un wrapper delgado.

## [1.14.143] - 2027-01-02

### Añadido
- **`BlockRegistry`** (`src/features/blocks/registry.ts`) con los **26 tipos de bloque**, presets por módulo (`budget`, `page`, `lesson`) y *Schema Adapter* `normalizeBlockImageUrl`.
- **`UnifiedBlockEditor`** (`src/features/blocks/UnifiedBlockEditor.tsx`) en estilo Glassmorphism con colapsar/expandir (`aria-expanded`), reordenar, duplicar, estado vacío, columnas automáticas en `comparison`, `type="url"` y bloque `image` con `SmartImageField`.

### Mejorado
- Reemplazado el `BlockBuilder` inline de `BudgetEditorModal` por `UnifiedBlockEditor` y el `RichEditor` duplicado de `IdeasBoard` por `RichTextEditor` (con soporte `onJsonChange`).
- Integrado `SmartImageField` en `BlockBuilder.tsx` y `BlockEditor.tsx`, y aplicadas todas las correcciones de `juez_ui_accesibilidad` y `juez_ux`.

## [1.14.142] - 2027-01-02

### Añadido
- **Editor unificado de imágenes (`SmartImageField`)** con optimización automática a **WebP** (`imageOptimizer.ts`, máx. 1600 px, reporte de ahorro de peso), pegado directo desde portapapeles (**Ctrl+V** / Cmd+V), Drag & Drop, URL externa, selector de **Bóveda de Medios** y vista previa inmediata con acciones de abrir/quitar.

### Mejorado
- Integrado `SmartImageField` en `BudgetEditorModal` (portada, bloques de imagen e imágenes de partidas), `RepairEditorModal` (foto de evidencia) y `SettingsManager` (logo/favicon).
- Actualizado `MediaAssetPicker` con optimización automática a WebP, `id`/`name` en campos y dimensiones explícitas en miniaturas.

## [1.14.141] - 2027-01-02

### Mejorado
- Rediseño **Glassmorphism** moderno del shell administrativo (`AdminLayout`, `Sidebar`), **Apariencia** (`/admin/apariencia`) y **Configuración de la Iglesia** (`/admin/configuracion`), auditado por jueces de UX y accesibilidad.
- Tira de estado rápido en vivo, indicador de cambios sin guardar (`isDirty`), pestañas WAI-ARIA compactas en móvil, búsqueda instantánea y atajos `Enter`/`Escape` en Catálogos CRM, contraste corregido en Sidebar oscuro y `focus-visible`.

## [1.14.140] - 2027-01-02

### Añadido
- Rediseño integral de **Presupuestos & Arreglos** (`/admin/presupuestos-arreglos`) con estética Glassmorphism adaptable a modo claro y oscuro, 4 KPIs en vivo, filtros por estado, ordenamiento, vista Lista/Tarjetas para arreglos, vinculación visible entre presupuestos y arreglos y avance rápido de estado.
- `BudgetEditorModal` y `RepairEditorModal` ahora incluyen selector de moneda (`USD`/`COP`/`EUR`), **Vista Presentación** lista para reunión, eliminación con confirmación (`useConfirmStore`), atributos `id`/`name`/`htmlFor` y dimensiones explícitas en imágenes.

### Corregido
- Se eliminaron las clases Tailwind interpoladas dinámicamente (`bg-${tone}/15`) sustituyéndolas por mapas explícitos en `src/features/budgets/styles.ts`.

## [1.14.139] - 2027-01-02

### Añadido
- Rediseño integral del Muro de Ideas (`/admin/ideas`) con estética Glassmorphism, KPIs en vivo, filtros avanzados con ordenamiento y etiquetas clicables, vista Kanban interactiva con cambio rápido de etapa y vista previa en vivo al crear una idea.
- Renderizado seguro de contenido enriquecido (`contenido_rico` TipTap) sin `dangerouslySetInnerHTML`, votos optimistas con estado activo, fijado de ideas, eliminación con confirmación y marcado de comentarios como resolución.

### Corregido
- `LogoGrid.tsx` ahora resuelve correctamente URLs de Cloudinary y Supabase Storage mediante `getStorageUrl`, y se reemplazó el catálogo en Supabase Storage por la identidad vigente.
- Se agregaron dimensiones explícitas (`width`/`height`) a imágenes `loading="lazy"` del panel admin (`Sidebar`, `TopBar`, `LogoGrid`) y atributos `id`/`name`/`htmlFor` en todos los formularios del Muro de Ideas.

## [1.14.138] - 2027-01-02

### Añadido
- La página pública `/apps` ahora detecta y ofrece descarga directa de **Android `.apk`**, además de las insignias **`SHA-256`** y **`SLSA Provenance`** junto a los instaladores `.exe` y `.msi`.

## [1.14.137] - 2027-01-02

### Mejorado
- Se ocultó la lista de versiones anteriores en `/admin/apps` para mostrar únicamente la última versión estable/beta disponible (con detección automática de `.exe`, `.msi` y `.apk`).
- `/api/github-releases` consulta primero de forma anónima el repositorio público oficial para evitar reintentos `401` si `GITHUB_TOKEN` está vencido en Vercel.

## [1.14.136] - 2027-01-02

### Añadido
- Selector de canal (`Estable` / `Beta`), insignia **SLSA Provenance** y botón directo de **Rollback** por versión en `/admin/apps`.
- Soporte de parámetro `?channel=stable|beta|all` en `/api/github-releases`.

## [1.14.135] - 2027-01-02

### Mejorado
- Se corrigió el título duplicado (`Jerusalén Control Jerusalén Control vX.Y.Z`) en `/admin/apps` y se añadió la insignia de verificación `SHA-256` cuando el release incluye `SHA256SUMS.txt`.

## [1.14.134] - 2027-01-01

### Corregido
- Reintento anónimo automático en `/api/github-releases` cuando `GITHUB_TOKEN` responde HTTP 401/403 en repositorios públicos, evitando caché de errores en CDN y ordenando releases por versión semántica descendente.

## [1.14.133] - 2027-01-01

### Corregido
- Se creó el proxy same-origin `/api/github-releases` en Vercel y se migraron `/admin/apps` y `/apps` para eliminar definitivamente cualquier bloqueo de CSP `connect-src` o caché de Service Worker.

## [1.14.132] - 2027-01-01

### Corregido
- Se permitió `api.github.com` y los dominios de descarga de GitHub Releases en la directiva `connect-src` de `Content-Security-Policy` (`vercel.json`) para desbloquear `/admin/apps` y `/apps`.
- Se agregó el botón **Descargar automáticamente** también en la página pública `/apps`.

## [1.14.131] - 2027-01-01

### Mejorado
- Se agregó el botón **Descargar automáticamente** y **Copiar enlace** en /admin/apps para iniciar la descarga directa de la última versión estable de Jerusalén Control desde GitHub Releases.

## [1.14.130] - 2027-01-01

### AÃ±adido
- Se publicÃ³ la pÃ¡gina pÃºblica `/apps` con descarga directa de **JerusalÃ©n Control** (`.exe` y `.msi`) conectada al Ãºltimo release estable de GitHub Releases.
- Se agregÃ³ el mÃ³dulo administrativo **Apps** (`/admin/apps`) en el grupo Sistema para consultar estado, descargas, notas de versiÃ³n e historial de releases desde GitHub.
- Se aÃ±adiÃ³ el enlace **Apps y Descargas** en el pie de pÃ¡gina pÃºblico.

## [1.14.128] - 2027-01-01

### Corregido
- Se restauraron los muros perimetrales, los remates laterales y los ventanales de la nave.
- Se corrigieron desembarcos del mezanine, gÃ¡libos y pasamanos de las escaleras hacia las aulas.
- Se renovaron las superficies de escalones, el acceso al altar y la luminaria de la terraza con recursos de Taller 3D.
- Se verificaron recorridos de subida y bajada en mÃ³vil y escritorio.

## [1.14.127] - 2027-01-01

### Corregido
- Se cerrÃ³ el hueco de la fachada del bloque B3 bajo los ventanales y junto a la escalera, con uniÃ³n a los laterales y al borde de los vanos.
- Se corrigieron superficies que tapaban los ventanales de la nave y del salÃ³n infantil, y se ajustaron los cristales y las cortinas de las aulas segÃºn las fotografÃ­as.
- Se aÃ±adieron pruebas geomÃ©tricas de ventanas y muros, incluida la continuidad del cerramiento B3.

## [1.14.126] - 2026-12-31

### Mejorado
- El recorrido selecciona un modelo ligero en pantallas tÃ¡ctiles y equipos de pocos nÃºcleos, con respaldo al modelo completo.
- Se redujo el consumo grÃ¡fico en mÃ³viles y durante las pausas de la caminata.
- Los dos sillones del altar tienen tapizado, brazos y patas detallados segÃºn las fotografÃ­as de referencia.

## [1.14.125] - 2026-12-31

### Mejorado
- Se renovaron las 100 butacas de la nave, el pÃºlpito de madera, la baterÃ­a y la guitarra elÃ©ctrica con recursos de Taller 3D.
- Se completaron los escalones inferiores y se despejÃ³ el paso hacia el pÃºlpito por ambos lados.

## [1.14.124] - 2026-12-31

### Mejorado
- Se ajustaron las escaleras del recorrido para subir y bajar de pie. Las puertas se abren con movimientos de giro o deslizamiento.
- Se aÃ±adieron un piano digital, un banco, un atril y un soporte de micrÃ³fono de Taller 3D en el altar.

## [1.14.123] - 2026-12-31

### Mejorado
- La bienvenida, el mapa y la caminata comparten el modelo de la iglesia. El menÃº permite ampliar la vista y elegir destinos.
- Se habilitaron pasos virtuales hacia el patio y el pasillo derecho para llegar a las aulas por la escalera lateral. El tramo bajo el descanso requiere agacharse.
- Se incorporaron teclado, banco y maceta de Taller 3D.

## [1.14.122] - 2026-12-31

### AÃ±adido
- Recorrido a pie por la iglesia en 3D, disponible desde la bienvenida y el mapa de Milagro. Incluye controles de escritorio y tÃ¡ctiles, colisiones, postura agachada, guÃ­as y acceso de inspecciÃ³n por zonas.
- Se identifican los pasos y peldaÃ±os virtuales de apoyo. La conexiÃ³n continua hacia las oficinas del bloque B3 permanece pendiente de cotejo con las medidas reales.
## [1.14.121] - 2026-12-29

### Mejorado
- Se alineÃ³ con precisiÃ³n la rotaciÃ³n (`-90Â° - 22Â°`) y el desplazamiento (`+9 m` este, `-4 m` norte) del edificio 3D en el mapa de Milagro (`churchMapModel.ts`) para que la fachada principal quede paralela a **Julio Andrade** y toda la planta se ubique dentro de la esquina con **Avenida CristÃ³bal ColÃ³n**.

## [1.14.120] - 2026-12-29

### Mejorado
- Se ajustÃ³ la cÃ¡mara de llegada del mapa 3D de Milagro (`bearing: 58, pitch: 60`) para encuadrar de frente en 3/4 la fachada principal (*Iglesia JerusalÃ©n*) y la esquina de Julio Andrade con Avenida CristÃ³bal ColÃ³n.
- Se refinÃ³ el posicionamiento del modelo 3D (`+3 m` este, `-2 m` norte) para que quede completamente dentro de la manzana sin tocar los ejes de las calles.

## [1.14.119] - 2026-12-29

### Corregido
- Se rotÃ³ `-90Â°` sobre el eje vertical (`makeRotationY(-Math.PI / 2)`) el modelo 3D de la iglesia en el mapa interactivo de Milagro (`churchMapModel.ts`) para orientar su fachada principal hacia el oeste (calle Julio Andrade) extendiÃ©ndose hacia el interior de la manzana.
- Se ajustÃ³ la posiciÃ³n y el `z-index` de los controles de cÃ¡mara 3D (`.church-camera`) y las acciones del mapa (`.milagro__map-actions`) para evitar que queden ocultos detrÃ¡s de la barra de navegaciÃ³n superior.

## [1.14.118] - 2026-12-29

### Corregido
- Se corrigiÃ³ la causa raÃ­z que dejaba atascada la animaciÃ³n de acercamiento al mapa 3D de Milagro (*"AcercÃ¡ndonos a Milagroâ€¦"*) en la secciÃ³n *"Apoya la Obra de Dios"* del inicio: al cargarse `maplibre-gl.css` dinÃ¡micamente, `.maplibregl-map { position: relative }` sobrescribÃ­a `.milagro-street { position: absolute; inset: 0 }` y colapsaba el contenedor a `0Ã—0`. Se elevÃ³ la especificidad a `.milagro > .milagro-street` con `width: 100%; height: 100%`, restaurando el zoom fluido y la carga de tiles vectoriales `.pbf`.
- Se verificÃ³ en producciÃ³n `/misiones`: el globo 3D interactivo (*"Nuestra iglesia"* y *"PaÃ­ses para orar"*) funciona sin errores de JavaScript ni WebGL.

## [1.14.117] - 2026-12-29

### Mejorado
- Se reforzÃ³ el mapa 3D de Milagro en la secciÃ³n de donaciones del inicio: mayor margen de carga (18 s), reactivaciÃ³n explÃ­cita del renderizado/tamaÃ±o al completar la carga, `z-index` superior en sus controles y botÃ³n *"Reintentar acercamiento"* en caso de fallo de red.
- Se eliminÃ³ la etiqueta `"IlustraciÃ³n conceptual generada con IA"` en `ApologeticsHub.tsx` cumpliendo la regla global de presentaciÃ³n limpia de imÃ¡genes.

## [1.14.116] - 2026-12-29

### Mejorado
- La secciÃ³n *"Nuestra Comunidad en ImÃ¡genes"* (`CommunityGallery`) ahora usa las portadas reales verificadas de Cloudinary CDN y todas las fotografÃ­as 2026 de cada departamento/ministerio, reemplazando las imÃ¡genes antiguas de stock en los Ã¡lbumes de Caballeros, Cuerpo de Apoyo, Damas, Escuela Dominical y Misiones.

## [1.14.115] - 2026-12-29

### Mejorado
- Se eliminÃ³ la etiqueta `"FotografÃ­a real Â· 2026"` sobre las imÃ¡genes de *El Viaje de la Fe* para mantener una presentaciÃ³n limpia y editorial.

## [1.14.114] - 2026-12-28

### Mejorado
- Portadas de `/ministerios` y `/ministerios/:slug` seleccionadas visualmente una por una desde las carpetas reales de Drive (`2025`/`2026`), con revelado fotogrÃ¡fico natural (luz, contraste y nitidez sin alterar rostros ni vestimentas con IA) alojadas en Cloudinary CDN (`iglesia-jerusalen/portadas-ministerios-2026/`).
- Cada departamento ahora muestra exactamente a su equipo real: Caballeros (Hno. Arturo MacÃ­as en el pÃºlpito), Damas (grupo en vino tinto), Cadetes (brigada uniformada), Escuela Dominical (clausura EBV 2026), Evangelismo y Misiones (equipo con banderas en el 8.Âº Aniversario), JÃ³venes, Alabanza, Adulto Mayor y Cuerpo de Apoyo Ministerial (Retiro de LÃ­deres).

## [1.14.113] - 2026-12-28

### Mejorado
- RediseÃ±o editorial *anti-vibecode* (`unslop-anything`) de `/ministerios`: se eliminaron blobs difuminados, el icono girado, la pÃ­ldora naranja repetida y el fallo de franja blanca provocado por `MagicCard` en modo oscuro.
- Hero editorial con mosaico de 3 fotografÃ­as reales 2026 de la iglesia, filtros por tipo (*Todos*, *Departamentos*, *Ministerios*), buscador con `<label>` accesible y tÃ­tulos completos sin recortes (`line-clamp-1` eliminado).
- Nuevo helper `resolveMinistryCoverPhoto` que prioriza las fotografÃ­as reales 2026 de Cloudinary CDN por encima de URLs antiguas de stock en `/ministerios` y `/ministerios/:slug`.

## [1.14.112] - 2026-12-28

### AÃ±adido
- Archivo fotogrÃ¡fico real de 2026 con **400 fotografÃ­as optimizadas servidas desde Cloudinary CDN (`f_auto,q_auto`)** en 20 categorÃ­as de la iglesia (65.Âº Aniversario, Retrospectiva 2026, Aniversarios de Caballeros/Damas/JÃ³venes/Evangelismo y Misiones, Ascenso y GraduaciÃ³n de Cadetes, Misiones Bucay, Noche de Alabanza, Retiro de LÃ­deres, Escuela BÃ­blica Vacacional, Desfile de la Biblia, DÃ­a del Adulto Mayor, Viernes Santo, Vigilia de Febrero, Confraternidad Familiar, Cena NavideÃ±a y Boda Erickson y Roxana).
- Nueva pÃ¡gina interactiva `/galeria-2026` con carga bajo demanda desde `/data/galeria-2026.json` (326 KB), carrusel 3D **CoverflowPhotoShowcase** (arrastre y fÃ­sica de resorte), **ChurchPhotoMarquee** de doble fila infinita, contadores animados **GalleryNumberTicker**, bÃºsqueda en tiempo real sin tildes, filtros por grupo/carpeta, vista Masonry/CuadrÃ­cula y visor modal **PhotoLightbox2026** con zoom interactivo.
- Cobertura fotogrÃ¡fica real 2026 en `/eventos` (*Memoria FotogrÃ¡fica de Eventos 2026*), `/misiones` (*En el Campo Misionero 2026*), `/aniversario-65` (*Recuerdos del 65.Âº Aniversario*), ministerios/departamentos, `/visita`, `/escuela-dominical`, `/contacto`, `/comunidad/culto-en-vivo`, `/recursos/alabanzas`, `/peticiones`, `/donaciones` (*Tu generosidad en acciÃ³n*), y acceso directo **"GalerÃ­a 2026"** en el Ã­ndice de navegaciÃ³n.

### Mejorado
- Se reemplazaron las imÃ¡genes de stock de Unsplash en *El Viaje de la Fe* por fotografÃ­as reales 2026 de la iglesia.
- Portadas de respaldo automÃ¡ticas 2026 en Ministerios, Misiones, Eventos, Publicaciones y Anuncios cuando falta `image_url` o falla su carga.
- Pulido visual *anti-vibecode* con `unslop-anything`: botÃ³n accesible para cerrar el fondo de `PhotoLightbox2026`, eliminaciÃ³n de `transition-all` y sombras coloreadas, y tipografÃ­a mÃ¡s legible en etiquetas.
- `vite.config.ts` excluye `**/images/galeria-2026/**` del precache PWA para mantener la carga inicial ligera.

## [1.14.111] - 2026-12-27

### Mejorado
- Mejoramos el contraste de cumpleaÃ±os, la carga de ministerios y la carga diferida del mapa de contacto.

## [1.14.110] - 2026-12-27

### Mejorado
- El catÃ¡logo pÃºblico de recursos declara su versiÃ³n y tipo de guÃ­a.

## [1.14.109] - 2026-12-27

### Mejorado
- La portada precarga la imagen adaptable para iniciar su descarga antes de cargar la pÃ¡gina.

## [1.14.108] - 2026-12-27

### Mejorado
- La navegaciÃ³n mÃ³vil usa transiciones CSS ligeras y respeta el movimiento reducido.

## [1.14.107] - 2026-12-27

### Mejorado
- Optimizamos las transiciones de navegaciÃ³n y de los menÃºs para reducir el cÃ³digo inicial.

## [1.14.106] - 2026-12-27

### Mejorado
- La subida de fotos de perfil se carga al seleccionarse un archivo, reduciendo la descarga inicial.

## [1.14.105] - 2026-12-27

### Mejorado
- La pÃ¡gina de donaciones reserva el espacio del contenido durante la carga para reducir los saltos visuales.

## [1.14.104] - 2026-12-27

### Mejorado
- La validaciÃ³n de donaciones se carga al interactuar con el formulario para reducir la descarga inicial.

## [1.14.103] - 2026-12-27

### Corregido
- Mejoramos el contraste de los textos en Culto en Vivo, Expositores y Escuela Dominical.

## [1.14.102] - 2026-12-27

### Mejorado
- Las confirmaciones se cargan al solicitarlas para reducir la descarga inicial de las pÃ¡ginas.

## [1.14.101] - 2026-12-27

### Mejorado
- La pÃ¡gina de visita adapta las fotografÃ­as al tamaÃ±o de pantalla y presenta antes la fachada.

## [1.14.100] - 2026-12-27

### Mejorado
- El mapa de rutas se descarga solo cuando se solicita, reduciendo la carga inicial de eventos e Inicio.

## [1.14.99] - 2026-12-27

### Mejorado
- El mapa se descarga al abrirlo y la portada adapta su imagen a cada pantalla para reducir la carga inicial.

## [1.14.98] - 2026-12-27

### Mejorado
- Mejoramos la accesibilidad, los nombres de controles y el contraste en pÃ¡ginas pÃºblicas y del panel.
- Optimizamos la carga inicial y la cachÃ© de la aplicaciÃ³n, y mejoramos la informaciÃ³n para buscadores.

### Corregido
- Reforzamos la sanitizaciÃ³n del contenido y los enlaces de notificaciones, y limitamos la cachÃ© de imÃ¡genes pÃºblicas al mismo sitio.

## [1.14.97] - 2026-12-20

### Nuevo
- Explora seis espacios de Iglesia JerusalÃ©n en 360Â° desde la bienvenida y el mapa. Usa el dedo, el ratÃ³n o el teclado y vuelve a la vista anterior al cerrar.
- La fachada 3D ajusta su nivel de detalle al acercarte. Las panorÃ¡micas se descargan al elegir cada espacio.

## [1.14.96] - 2026-12-20

### Corregido
- Las escenas WebGL gestionan correctamente el tamaÃ±o de renderizado durante las transiciones, los cambios de pantalla y la ocultaciÃ³n.
- El mapa 3D sincroniza el Ã¡rea de renderizado con el modelo de la iglesia.

## [1.14.95] - 2026-12-20

### Mejorado
- Vida de la iglesia presenta tarjetas compactas y un encabezado interactivo de tinta.
- El panel de administraciÃ³n permite personalizar los accesos frecuentes por usuario.

## [1.14.94] - 2026-12-19

### Mejorado
- La iglesia en 3D tiene mÃ¡s detalles en la bienvenida y el mapa. Desde el celular puedes abrir el modelo junto a la informaciÃ³n de visita.

## [1.14.93] - 2026-12-19

### Mejorado
- Los controles del mapa 3D responden con movimientos mÃ¡s suaves y muestran una guÃ­a para explorar la iglesia.

## [1.14.92] - 2026-12-19

### Mejorado
- El mapa de Inicio muestra el modelo 3D de la iglesia y permite girar, inclinar y centrar la vista.

## [1.14.91] - 2026-12-18

### Mejorado
- Apoya la Obra de Dios ocupa todo el ancho de Inicio. El Sol y la Luna se mueven junto al planeta. Al elegir Milagro, la vista se acerca a la iglesia en un mapa 3D con acceso a la ruta.

## [1.14.90] - 2026-12-18

### Mejorado
- Misiones estrena un planeta interactivo con buscador, fichas de proyectos y paÃ­ses para orar. El panel permite aÃ±adir coordenadas pÃºblicas opcionales. Las pruebas cubren proyectos sin ubicaciÃ³n y puntos sobre el ecuador.

## [1.14.89] - 2026-12-18

### Mejorado
- Apoya la Obra de Dios incorpora una Tierra interactiva con acceso a la ubicaciÃ³n de la iglesia en Milagro. Cada vida cuenta recupera el corazÃ³n de cristal.

## [1.14.88] - 2026-12-18

### Mejorado
- Planifica tu visita estrena diseÃ±o adaptable, filtros de horarios, tarjetas de actividades y progreso del formulario.

## [1.14.87] - 2026-12-18

### Mejorado
- Se ajustan el contraste del versÃ­culo, las imÃ¡genes de Inicio, la franja animada y el logo del pie de pÃ¡gina segÃºn el tema.

## [1.14.86] - 2026-12-18

### Mejorado
- Inicio adapta sus secciones al tema claro y renueva imÃ¡genes y degradados.

## [1.14.85] - 2026-12-18

### Mejorado
- PrÃ³ximos Eventos incorpora vistas, filtros, vista previa y exportaciÃ³n a calendarios.

## [1.14.84] - 2026-12-18

### Mejorado
- Ãšltimas PrÃ©dicas incorpora bÃºsqueda, filtros por predicador y formato, guardados locales, navegaciÃ³n tÃ¡ctil y una portada editorial creada con ImageGen.

## [1.14.83] - 2026-12-18

### Mejorado
- GalerÃ­a de Inicio con pestaÃ±as, Ã¡lbumes de departamentos, eventos pÃºblicos, momentos y servicio, bÃºsqueda, visor tÃ¡ctil y ediciÃ³n desde PÃ¡ginas.

## [1.14.82] - 2026-12-17

### Mejorado
- Â«Cada vida cuentaÂ» recibe una escena de comunidad creada con ImageGen, una invitaciÃ³n animada y una presentaciÃ³n adaptada al movimiento reducido.

## [1.14.81] - 2026-12-17

### Mejorado
- Inicio reÃºne la invitaciÃ³n a dar y el acceso a diezmos y ofrendas en un panel compacto con una imagen de cristal creada con ImageGen.

## [1.14.80] - 2026-12-17

### Mejorado
- Â«Cada historia importaÂ» estrena una escena editorial creada con ImageGen y una invitaciÃ³n compacta para conversar con la iglesia.

## [1.14.79] - 2026-12-17

### Mejorado
- Inicio presenta una tarjeta de visita compacta y una recreaciÃ³n con IA de la congregaciÃ³n basada en la foto del auditorio IJ-FOTO-INTERIOR.

## [1.14.78] - 2026-12-17

### Mejorado
- La invitaciÃ³n de Inicio muestra el interior del templo y ofrece accesos para preparar la visita y abrir la ubicaciÃ³n en Google Maps.

## [1.14.77] - 2026-12-17

### Mejorado
- El Viaje de la Fe estrena imÃ¡genes panorÃ¡micas, un panel de lectura translÃºcido y navegaciÃ³n por etapas mÃ¡s sencilla.

## [1.14.76] - 2026-12-17

### Mejorado
- El Viaje de la Fe presenta cuatro etapas ilustradas. Puedes elegirlas, deslizar sobre la imagen o usar las flechas del teclado.

## [1.14.75] - 2026-12-17

### Mejorado
- Inicio renovado con portada editorial, accesos de visita, horarios por dÃ­a en mÃ³vil y navegaciÃ³n mÃ¡s clara entre actividades, prÃ©dicas y comunidad.
- GalerÃ­a con colecciones que contienen fotos, fechas mÃ¡s legibles y movimiento adaptado a las preferencias del dispositivo.

## [1.14.74] - 2026-12-14

### AÃ±adido
- GalerÃ­a de la GraduaciÃ³n de Cadetes de marzo de 2025 en la pÃ¡gina de Cadetes.

## [1.14.73] - 2026-12-13

### Mejorado
- El VersÃ­culo del dÃ­a muestra una tarjeta de vidrio centrada y elige al azar entre seis paisajes al cargar otro pasaje, sin repetir el fondo inmediato. Con movimiento reducido usa una imagen fija.

## [1.14.72] - 2026-12-13

### Mejorado
- El VersÃ­culo del dÃ­a presenta paisajes tranquilos a todo el ancho y cambia de fondo al leer otro pasaje. Incluye una imagen fija de respaldo y respeta el movimiento reducido.

## [1.14.71] - 2026-12-14

### Mejorado
- El cursor circular refinado funciona en todo el sitio, incluida la tienda y el panel administrativo, y anima sus estados sobre enlaces, imÃ¡genes, videos y cargas.
- Se conserva el puntero del sistema en controles de texto, mapas y zonas de arrastre; tambiÃ©n respeta teclado, pantallas tÃ¡ctiles y movimiento reducido.

## [1.14.70] - 2026-12-12

### Mejorado
- Lector bÃ­blico con presentaciÃ³n editorial, controles mÃ³viles y selecciÃ³n de versÃ­culos accesible por teclado.
- La lectura se adapta al tema del sitio y respeta la preferencia de movimiento reducido.

### Corregido
- Si falla una versiÃ³n bÃ­blica, se ofrece reintento sin atribuir el texto de otra traducciÃ³n a la versiÃ³n seleccionada.
- La bÃºsqueda distingue los errores de conexiÃ³n de los resultados vacÃ­os y las citas copiadas identifican la versiÃ³n completa.

## [1.14.69] - 2026-12-12

### Mejorado
- VersÃ­culo del dÃ­a con una composiciÃ³n editorial azul y dorada, texto normal y legible, iluminaciÃ³n de entrada y transiciones al cambiar de lectura.
- CumpleaÃ±os de la semana con fecha protagonista, retratos o iniciales, indicador de celebraciÃ³n de hoy y diseÃ±o destacado para una sola persona.
- Ambos bloques se adaptan a mÃ³vil y escritorio, modo claro/oscuro y movimiento reducido, sin animaciones continuas.

### Nuevo
- Saludos de cumpleaÃ±os editables que se pueden copiar, con confirmaciÃ³n real y alternativa manual si el navegador bloquea el portapapeles.

### Corregido
- La carga del versÃ­culo se recupera de cachÃ© daÃ±ada o almacenamiento bloqueado, valida las respuestas y cancela solicitudes lentas o duplicadas.
- Los cumpleaÃ±os distinguen carga, error y ausencia de datos; la semana pÃºblica usa la fecha de Ecuador.

## [1.14.68] - 2026-12-12

### Mejorado
- Inicio con tÃ­tulos, tarjetas y movimiento compartidos; nueva presentaciÃ³n de doctrina, viaje de la fe, versÃ­culo, reuniones, eventos y prÃ©dicas.
- Smooth Cursor con halo de seguimiento, respuesta al clic y estados sobre enlaces; cursor habitual para ediciÃ³n, teclado, tÃ¡ctil y movimiento reducido.
- El tema del sistema responde a los cambios del dispositivo y la bienvenida 3D conserva el foco al cerrarse, sin mostrarse en celular.

### Corregido
- Horarios, eventos y prÃ©dicas distinguen errores de datos vacÃ­os y muestran los textos completos.
- El asistente incluye eventos en curso y consulta los campos vigentes del calendario.
- El aniversario de octubre se identifica como archivo histÃ³rico con acceso a los prÃ³ximos eventos.

### Contenido
- Las imÃ¡genes ilustrativas del viaje se identifican como tales; los testimonios sin procedencia comprobada quedan pendientes.

## [1.14.67] - 2026-12-12

### Corregido
- El inicio conserva un mensaje legible y una acciÃ³n para recuperarse si el script o una secciÃ³n no termina de cargar.
- Si la bienvenida 3D falla o tarda, muestra la imagen de la iglesia y deja continuar al sitio.

### Mejorado
- Los errores de recursos desactualizados permiten una sola actualizaciÃ³n por secciÃ³n para evitar bucles de recarga.

### Seguridad
- Dependencias actualizadas dentro de los rangos compatibles, con correcciones de seguridad sin cambiar las interfaces del sitio.


## [1.14.66] - 2026-12-11

### Mejorado
- Biblioteca de ApologÃ©tica con portada editorial dividida, tarjetas con espaciado uniforme y acceso destacado a Fundamentos.
- CatÃ¡logo mÃ¡s cercano al inicio en celular, buscador accesible y cierre de estudio mÃ¡s compacto.
- Estilos limitados a la portada; guÃ­as, fuentes y direcciones conservadas, sin dependencias nuevas.

## [1.14.65] - 2026-12-05

### Corregido
- Crear contactos CRM admite coordenadas vacÃ­as y muestra los errores de validaciÃ³n.
- El enlace de Google Maps completa automÃ¡ticamente latitud y longitud, incluidos enlaces cortos mediante un resolutor autenticado con lÃ­mites y validaciÃ³n de redirecciones.
- Cambiar el enlace descarta coordenadas anteriores; si no se puede resolver, permite guardar el contacto como pendiente de ubicaciÃ³n.
- La sincronizaciÃ³n conserva coordenadas cero y actualiza el mapa al guardar el CRM.

### Mejorado
- El mapa territorial muestra un listado permanente con personas ubicadas y pendientes, centra el contacto seleccionado y permite abrir su ficha autorizada.
- Carga paginada de miembros y restablecimiento de filtros para evitar omisiones silenciosas.

## [1.14.64] - 2026-12-05

### Corregido
- Los perfiles de Google conservan nombre, correo y foto en Usuarios; se reparan datos bÃ¡sicos faltantes sin cambiar permisos.
- La sincronizaciÃ³n de perfiles se realiza en el servidor y evita consultas dentro del bloqueo de autenticaciÃ³n.
- El listado de usuarios sigue disponible si falla una consulta auxiliar del CRM.

### AÃ±adido
- Registro con Google y ficha personal en cuatro pasos en /mi-ficha, con datos opcionales y confirmaciÃ³n de uso.
- Guardado transaccional con correo verificado, protecciÃ³n de permisos y reintentos sin duplicar fichas ni borrar informaciÃ³n previa durante la vinculaciÃ³n.

## [1.14.63] - 2026-12-05

### Corregido
- El mapa territorial usa react-map-gl 8.1.3, compatible con MapLibre 6, para evitar el cierre al leer center.
- Los errores de datos se muestran como errores y las consultas tienen cancelaciÃ³n y tiempo mÃ¡ximo.
- BÃºsqueda de direcciones y GPS con lÃ­mites de espera, coordenadas validadas y protecciÃ³n al guardar cÃ©lulas.

### Mejorado
- RecuperaciÃ³n local del mapa, reintento y listado territorial si falla el lienzo o la cartografÃ­a.
- BÃºsqueda disponible en mÃ³vil y atribuciÃ³n cartogrÃ¡fica visible.

## [1.14.61] - 2026-12-05

### Corregido
- La renovaciÃ³n de una pÃ¡gina abierta evita bloquear la activaciÃ³n del worker.
- La PWA activa las actualizaciones sin quedar esperando pestaÃ±as antiguas y renueva las pÃ¡ginas pÃºblicas de Programas abiertas.
- La navegaciÃ³n consulta el HTML vigente con conexiÃ³n y conserva la lectura sin conexiÃ³n mediante el respaldo local.

## [1.14.62] - 2026-12-05

### Mejorado
- La pÃ¡gina pÃºblica reutiliza componentes accesibles de video, filtros, liderazgo, titulares, agendas, programas, estadÃ­sticas y formularios con movimiento reducido y contenido dinÃ¡mico.
- Los catÃ¡logos de programas y ministerios comparten tarjetas, cintas de contenido y estados visuales; la agenda conserva sus filtros, calendario y selecciÃ³n de eventos.
## [1.14.59] - 2026-12-05

### AÃ±adido
- Siete guÃ­as de apologÃ©tica con fuentes primarias y comentarios identificados, incluido hinduismo.
- ImÃ¡genes editoriales, bÃºsqueda de guÃ­as y fuentes, tiempos de lectura e Ã­ndice mÃ³vil.

### Mejorado
- DiseÃ±o adaptable, navegaciÃ³n accesible por teclado y descubrimiento desde el buscador y sitemap.

## [1.14.58] - 2026-12-05

### AÃ±adido
- Seis guÃ­as de apologÃ©tica reÃºnen una ruta de lectura, preguntas de conversaciÃ³n, lÃ­mites de interpretaciÃ³n y fuentes primarias institucionales.
- Los juegos bÃ­blicos incorporan ilustraciones y preguntas de aprendizaje revisadas para el ahorcado, memorama y Biblionario.
- La configuraciÃ³n de retiro, pagos y rol financiero de la tienda cuenta con controles de acceso y registro de cambios.

### Mejorado
- Programas distingue formatos con contenido publicado y guÃ­a a los estudios bÃ­blicos disponibles; el registro Ãºnico de capÃ­tulos facilita aÃ±adir futuras fichas con referencias y fuentes.
- Los accesos y filtros de navegaciÃ³n, agenda, CRM, tienda, donaciones, prÃ©dicas, podcast y visitas presentan estados mÃ¡s claros y usan fechas de Ecuador donde corresponde.
- El acceso mÃ³vil a Admin aparece solo con permiso `dashboard:view` y conserva los seis accesos en pantallas estrechas.

## [1.14.57] - 2026-11-24

### Mejorado
- Las pÃ¡ginas de visita e historia usan una fotografÃ­a documental de la fachada y la pÃ¡gina de visita presenta ademÃ¡s el auditorio.
- Metadatos sociales, datos estructurados y sitemap de imÃ¡genes seÃ±alan archivos que aparecen en pÃ¡ginas pÃºblicas, con texto alternativo descriptivo.

## [1.14.56] - 2026-11-23

### Mejorado
- El botÃ³n flotante de recarga mÃ³vil muestra el atajo Ctrl+Shift+R en una etiqueta compacta y es mÃ¡s pequeÃ±o, con foco visible y nombre accesible.

## [1.14.55] - 2026-11-23

### Mejorado
- Las salas terminadas o vencidas se pueden reactivar sin lÃ­mite de repeticiones; cada sesiÃ³n recibe un PIN y resultados independientes y conserva el historial anterior.
- La reactivaciÃ³n permite ajustar vigencia, equipos, puntaje y reflexiÃ³n, ademÃ¡s de mezclar preguntas y opciones al iniciar. La creaciÃ³n de salas nuevas tambiÃ©n puede aplicar las dos mezclas.
- Se mantienen el mÃ¡ximo de tres salas activas simultÃ¡neas y la vigencia de hasta 365 dÃ­as por PIN.

## [1.14.54] - 2026-11-22

### Mejorado
- El panel Â«Mis salasÂ» conserva y muestra partidas terminadas, permite abrir sus resultados, editar cuestionarios en espera, ampliar la vigencia de PIN activos y eliminar salas manualmente con confirmaciÃ³n.
- La extensiÃ³n queda limitada a 365 dÃ­as desde la creaciÃ³n; el cupo de tres salas cuenta solo las activas.

## [1.14.53] - 2026-11-22

### Mejorado
- Los tÃ­tulos y descripciones de pÃ¡ginas pÃºblicas identifican con mayor precisiÃ³n a la Iglesia JerusalÃ©n en Milagro, Guayas.
- Los datos estructurados de la iglesia incluyen sus nombres alternativos, contacto, direcciÃ³n, coordenadas y perfiles oficiales.
- Se eliminan descripciones duplicadas para que cada ruta publique metadatos coherentes.

## [1.14.52] - 2026-11-22

### AÃ±adido
- Editor de salas con portada, imÃ¡genes, colores, preguntas de opciÃ³n mÃºltiple o verdadero/falso, reordenamiento, temporizador, explicaciÃ³n y citas que abren el popup bÃ­blico. Las claves de respuesta solo se muestran al revelar.
- El reto bÃ­blico en vivo queda preparado con diez preguntas mixtas, ilustraciones y referencias bÃ­blicas interactivas.

## [1.14.51] - 2026-11-22

### Corregido
- La PWA deja que la antigua URL del estatuto siga la redirecciÃ³n a Drive en vez de mostrar la pÃ¡gina de inicio.

## [1.14.50] - 2026-11-22

### Corregido
- La URL anterior del PDF del estatuto redirige a su original en Google Drive, conservando enlaces guardados sin alojar otra copia del archivo.

## [1.14.49] - 2026-11-22

### Corregido
- El lector y el Ã­ndice de documentos abren el PDF original del estatuto desde Google Drive; el reglamento conserva su descarga local.

## [1.14.48] - 2026-11-22

### Mejorado
- El PDF original del estatuto se abre desde Google Drive; la lectura en lÃ­nea del sitio se mantiene disponible.

## [1.14.47] - 2026-11-22

### AÃ±adido
- Partidas bÃ­blicas en vivo con PIN, salas de hasta un aÃ±o, equipos equilibrados, modo de precisiÃ³n, reflexiÃ³n opcional y reporte descargable. Crear salas requiere un rol distinto de visitante o permiso `games.edit`; cada anfitriÃ³n puede mantener hasta tres salas activas.

## [1.14.45] - 2026-11-21

### Mejorado
- El explorador mÃ³vil abre como una hoja inferior compacta, con altura limitada, bordes redondeados y desplazamiento interno para dejar visible la pÃ¡gina detrÃ¡s.

## [1.14.44] - 2026-11-08

### Corregido
- Las pestaÃ±as del estudio bÃ­blico ya reciben clics cuando se superponen con el panel flotante Â«Actividad de hoyÂ» durante el desplazamiento.

## [1.14.43] - 2026-11-07

### Mejorado
- La galerÃ­a de Inicio permite filtrar momentos y Ã¡reas, presenta conteos reales, se adapta como carrusel tÃ¡ctil en mÃ³vil y ofrece un visor accesible con movimiento reducido.

## [1.14.42] - 2026-10-30

### Mejorado
- Inicio y Planifica tu visita comparten los horarios publicados y usan la fecha de Ecuador para mostrar actividades que siguen en curso.
- El formulario de visita guarda el aviso en la bandeja de contacto con los campos existentes, verifica el lÃ­mite de envÃ­os y confirma solo despuÃ©s de recibir respuesta correcta.
- El resumen pÃºblico deja de leer el directorio privado para mostrar cifras sin aprobaciÃ³n.
- La bandeja del Admin conserva las Ã¡reas que sÃ­ respondieron, seÃ±ala las consultas fallidas y abre mensajes en su filtro y registro correspondiente.
- Comunicaciones y Changelog usan las guardas de permisos del mÃ³dulo correspondiente; el editor editorial aÃ±ade recuperaciÃ³n por usuario y confirmaciÃ³n al descartar cambios.
- Las tablas administrativas incorporan bÃºsqueda, orden accesible y paginaciÃ³n; desaparecen las vistas incompletas y los ajustes decorativos sin funciÃ³n.

## [1.14.41] - 2026-10-28

### Mejorado
- El acceso Â«Te AyudamosÂ» aparece como un Ã­cono circular en la esquina inferior izquierda. Al pasar el cursor o enfocarlo con teclado, muestra el texto con una transiciÃ³n breve; en mÃ³vil queda sobre la navegaciÃ³n inferior.

## [1.14.40] - 2026-10-28

### Corregido
- Los errores de conexiÃ³n durante la carga del onboarding ya no dejan el indicador activo ni pasos anteriores visibles; se cierra la carga y se conserva un error para permitir la recuperaciÃ³n.

## [1.14.39] - 2026-10-28

### Mejorado
- El botÃ³n Â«Â¿Te ayudamos?Â» y su panel quedan en la esquina inferior izquierda, conservando espacio sobre la navegaciÃ³n mÃ³vil.
## [1.14.38] - 2026-10-25

### Seguridad
- La eliminaciÃ³n de perfiles queda restringida en la base de datos a administradores activos.
- Se deshabilitan el autorregistro y la autoediciÃ³n amplia de fichas CRM; el personal necesita el permiso efectivo de ediciÃ³n de miembros.
- El editor general puede ajustar solo los permisos operativos del rol Encargado de finanzas; asignaciones y administraciÃ³n de otros roles siguen bajo control del administrador.

### Corregido
- El CRM guarda en una sola operaciÃ³n el perfil y sus correos, telÃ©fonos, Ã¡reas, talentos y dones; los cambios sin conexiÃ³n se mantienen completos y el sincronizador conserva compatibilidad con operaciones antiguas pendientes.
- Los telÃ©fonos del CRM respetan los permisos efectivos de miembros y cada persona solo puede administrar los telÃ©fonos de su ficha vinculada.
- Al mover un evento, las fechas se calculan sin desplazamiento por zona horaria y se conserva su duraciÃ³n.

## [1.14.35] - 2026-10-25

### Corregido
- La tarjeta temporal del aniversario ahora comienza debajo del menÃº fijo en la portada, tambiÃ©n en mÃ³vil.

## [1.14.34] - 2026-10-25

### Seguridad
- Se restringen por defecto los privilegios de tablas, secuencias y funciones nuevas en `public`, incluidos los permisos heredados de `PUBLIC` para funciones.
- Se actualiza MapLibre para corregir una vulnerabilidad XSS reportada en versiones anteriores y se adapta la configuraciÃ³n del mapa.
- La auditorÃ­a de dependencias queda sin vulnerabilidades conocidas en `npm audit` (producciÃ³n y Ã¡rbol completo).

### Mejoras
- Los controles del carrusel de testimonios cumplen un Ã¡rea tÃ¡ctil mÃ­nima de 44 px, incluyen nombres accesibles y respetan movimiento reducido.
- La prueba de cierre del panel Â«HoyÂ» usa un evento aislado para mantener el flujo reproducible sin datos de producciÃ³n.

### Corregido
- Se limpian dos incidencias de lint de la funciÃ³n `church-assistant`.

## [1.14.33] - 2026-10-25

### Corregido
- Se restaura la estructura de la agenda Â«HoyÂ»: vuelve a compilar y se puede cerrar con la X, al tocar fuera o con Escape.

### Rendimiento
- La PWA deja fuera del precache los mÃ³dulos 3D y de estudio bÃ­blico, y descarga y guarda estos recursos cuando se abren. El precache pasa a 4,5 MiB; los archivos grandes, como el PDF de estatutos, siguen disponibles bajo demanda.

## [1.14.32] - 2026-10-25

### Corregido
- El panel de agenda Â«HoyÂ» mantiene visible su botÃ³n de cierre en mÃ³vil, conserva el acceso desde el control lateral y se ajusta al ancho disponible.

## [1.14.31] - 2026-10-25

### Corregido
- El aviso del 65.Âº aniversario vuelve a mostrarse en Inicio hasta las 23:59 del 25 de octubre, hora de Ecuador; despuÃ©s se oculta y la pÃ¡gina especial queda como archivo.
- La agenda Â«HoyÂ» y el asistente de la iglesia se pueden cerrar con su botÃ³n, al tocar fuera o con Escape.
- La agenda Â«HoyÂ» permanece accesible en mÃ³vil; su panel se ajusta al ancho y alto disponibles sin invadir la navegaciÃ³n inferior.

## [1.14.30] - 2026-10-25

### Eliminado
- Se retirÃ³ de Inicio la tarjeta temporal del 65.Âº aniversario para dejar despejada la navegaciÃ³n; la pÃ¡gina `/aniversario-65` permanece disponible como archivo.

## [1.14.29] - 2026-10-24

### Mejorado
- El acceso a Google queda destacado al inicio de la pantalla de ingreso y es mÃ¡s fÃ¡cil de pulsar desde mÃ³viles.
- La barra superior mÃ³vil ofrece un botÃ³n claro para ingresar y muestra la foto de Google cuando la cuenta tiene una sesiÃ³n activa.
- El acceso al panel administrativo se mantiene visible en la navegaciÃ³n mÃ³vil para cuentas autorizadas y conserva sus permisos.

## [1.14.28] - 2026-10-24

### Mejorado
- En mÃ³vil, la barra superior se oculta al desplazarse hacia abajo y vuelve al subir; el botÃ³n de ayuda es mÃ¡s compacto y deja espacio libre sobre la navegaciÃ³n inferior.
- El pie de pÃ¡gina se simplifica al ocultar Â«ExplorarÂ» y reducir sus espacios; la secciÃ³n doctrinal presenta encabezado y tarjetas mÃ¡s compactos.
- Se aÃ±ade una pÃ¡gina de archivo para el 65.Âº aniversario y un aviso en Inicio que se oculta al terminar el 25 de octubre, hora de Ecuador.
- Inicio ofrece accesos directos a horarios, direcciÃ³n y planificaciÃ³n de visita; la bienvenida 3D deja de bloquear la portada.

### Corregido
- Los eventos sin hora de finalizaciÃ³n se agregan a Google Calendar como eventos de dÃ­a completo, con la hora de inicio visible en los detalles.
## [1.14.27] - 2026-10-24

### Seguridad y administraciÃ³n
- El acceso a perfiles, permisos, relaciones del CRM y agenda pÃºblica queda restringido segÃºn permisos efectivos; la proyecciÃ³n pÃºblica omite notas y vÃ­nculos privados.
- Se retiraron polÃ­ticas heredadas del censo que concedÃ­an acceso por rol y se sustituyeron por permisos efectivos de consulta y ediciÃ³n.

### Mejorado
- Tienda, Aula Virtual, onboarding y toolbox pueden habilitarse desde ConfiguraciÃ³n cuando estÃ©n listos para publicarse.
- La navegaciÃ³n y las rutas respetan los permisos del usuario y la visibilidad configurada; el calendario permite mover eventos conservando sus horarios.
## [1.14.26] - 2026-10-24

### Mejorado
- El Atlas de GÃ©nesis 2 incorpora un mapa conceptual 3D con rÃ³tulos para Tigris y Ã‰ufrates, una regiÃ³n posible del EdÃ©n y una nota visible sobre la identificaciÃ³n debatida de PisÃ³n y GuijÃ³n.

Warning: truncated output (original token count: 12408)
Total output lines: 612

## [1.14.25] - 2026-10-24

### Mejorado
- El asistente orienta sobre culto en lÃ­nea, comunidad, participaciÃ³n, donaciones y diezmos con enlaces a las rutas pÃºblicas vigentes; aclara el inicio de sesiÃ³n cuando una acciÃ³n lo requiere.
- Las preguntas institucionales reconocen mÃ¡s variantes sobre ubicaciÃ³n, visiÃ³n, misiÃ³n, sÃ­mbolos, himno y liderazgo, y derivan al contacto cuando no hay informaciÃ³n pÃºblica suficiente.
- Las respuestas de agenda consideran actividades vigentes y futuras, mientras que las solicitudes de apoyo emocional ofrecen una respuesta empÃ¡tica y recursos de ayuda verificados en Ecuador.
- Se amplÃ­an las sugerencias iniciales y los accesos rÃ¡pidos, manteniendo el chat sin historial persistente.
- La biblioteca de alabanzas permite localizar canciones publicadas por tÃ­tulo, artista o letra.

# Changelog

Todas las novedades y cambios notables de este proyecto estÃ¡n documentados en este archivo.
El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).
## [1.14.24] - 2026-10-24

### Mejorado
- GÃ©nesis 2 y 3 comparten una plantilla de estudio con movimientos, observaciones, preguntas, escenas ilustradas y accesos al Atlas, la Enciclopedia y la CronologÃ­a.
- Cada estudio distingue el texto bÃ­blico, las conexiones canÃ³nicas y el contexto complementario, con fuentes y alcance editorial visibles.

## [1.14.23] - 2026-10-24

### Mejorado
- Se elimina el confeti de los saludos de cumpleaÃ±os y del acceso al panel; el onboarding queda oculto temporalmente para rediseÃ±arlo mÃ¡s adelante.
- Tienda, carrito y Aula Virtual quedan ocultos en producciÃ³n mientras continÃºan disponibles para vista previa local y administraciÃ³n.
- El perfil seleccionado del directorio de miembros se muestra en una capa visible sobre el panel.

## [1.14.22] - 2026-10-24

### Mejorado
- GÃ©nesis 2 ahora comparte con GÃ©nesis 3 una estructura de cuatro movimientos con referencias directas por pasaje.
- Se actualiza el rÃ³tulo del estudio de GÃ©nesis 2 y se corrige el aviso obsoleto que aÃºn anunciaba su desarrollo como trabajo futuro.
- El flujo editorial documenta fuentes y alcance afirmaciÃ³n por afirmaciÃ³n para GÃ©nesis 2 y 3, incluida la procedencia verificable de sus imÃ¡genes y recursos externos.
- El asistente contesta preguntas sobre pastores, visiÃ³n, misiÃ³n, identidad Cuadrangular, sÃ­mbolos, himno y ubicaciÃ³n con informaciÃ³n institucional publicada.
- Las expresiones de tristeza reciben una respuesta empÃ¡tica; los mensajes de desesperanza o posible autolesiÃ³n activan una orientaciÃ³n de seguridad y recursos de apoyo en Ecuador.
- Las respuestas de emergencia admiten repreguntas breves para continuar el acompaÃ±amiento inmediato y dirigir a una persona de confianza.

## [1.14.21] - 2026-10-24

### Mejorado
- El asistente responde con el resumen doctrinal publicado de la Iglesia Cuadrangular y enlaza los principios de fe; se aÃ±ade esta consulta a las preguntas sugeridas y al contexto del servidor Gemini.
- La portada del chat prioriza cuatro preguntas frecuentes y despliega las demÃ¡s bajo demanda para reducir el desplazamiento inicial en mÃ³vil.
- Las respuestas de agenda incluyen descripciÃ³n y lugar publicados, enlazan directamente al evento y consideran actividades de varios dÃ­as que siguen vigentes.
- Las repreguntas breves de dÃ­a conservan el contexto de eventos u horarios; Â«Â¿Y maÃ±ana?Â» y Â«Â¿Y el domingo?Â» consultan el tipo de informaciÃ³n que se venÃ­a hablando.
## [1.14.20] - 2026-10-24

### AÃ±adido
- Estudio de GÃ©nesis 3 con cuatro movimientos, observaciones, lecturas relacionadas, Atlas narrativo, Enciclopedia y CronologÃ­a conectados al lector bÃ­blico.
- Dos ilustraciones originales optimizadas y dos enlaces a videos oficiales de Proyecto Biblia.
- GuÃ­a de procedencia y flujo de investigaciÃ³n reutilizable para ampliar el catÃ¡logo por capÃ­tulos.

### Mejorado
- Las fichas de GÃ©nesis amplÃ­an sus referencias a EdÃ©n y la serpiente, separan el texto de interpretaciones canÃ³nicas posteriores y no asignan fechas ni coordenadas no sustentadas.

## [1.14.19] - 2026-10-24

### Mejorado
- El asistente pÃºblico guÃ­a a las personas hacia podcast, alabanzas, programas, cursos y Aula Virtual mediante respuestas y accesos directos.
- Las preguntas frecuentes se muestran en una cuadrÃ­cula mÃ³vil visible; al abrir el chat se conserva el saludo en pantalla y aparecen accesos a Reservas y Tienda.
- Se afinÃ³ la detecciÃ³n de preguntas de ubicaciÃ³n para evitar confundirlas con consultas sobre podcast u otros recursos.
- Gemini recibe rutas oficiales y descripciones pÃºblicas de ministerios depuradas; el modo guiado continÃºa disponible si la IA no estÃ¡ configurada.
- El asistente consulta espacios pÃºblicos para reservas y orienta sobre el catÃ¡logo de la tienda y el muro de la comunidad, sin exponer reservas personales ni prometer disponibilidad.
- Las consultas sobre programas y episodios recientes muestran elementos publicados con su resumen, duraciÃ³n y acceso a la ficha correspondiente.

## [1.14.18] - 2026-10-24

### Mejorado
- La Enciclopedia de GÃ©nesis 1â€“2 agrupa personas, lugares y acontecimientos, con contexto desplegable, referencias y preguntas para conversar.
- La CronologÃ­a de GÃ©nesis 2 presenta la secuencia literaria del capÃ­tulo sin atribuirle fechas de calendario ni confundirla con el cierre de GÃ©nesis 1.

## [1.14.17] - 2026-10-24

### AÃ±adido
- Estudio inicial de GÃ©nesis 2, conectado con las pestaÃ±as del capÃ­tulo y el lector bÃ­blico compartido.
- Mapa esquemÃ¡tico del EdÃ©n y los cuatro rÃ­os, con las identificaciones debatidas seÃ±aladas y sin fijar una ubicaciÃ³n moderna.
- Contexto sobre diversidad de especies con enlaces al estudio de 2011 y su revisiÃ³n posterior.

### Mejorado
- IntroducciÃ³n de GÃ©nesis y guÃ­a de lectura del Pentateuco con un panorama breve de sus cinco libros.

## [1.14.16] - 2026-10-24

### Mejorado
- El Atlas de GÃ©nesis 1 incorpora un mapa geogrÃ¡fico contextual de los relatos patriarcales, separado con claridad de la secuencia narrativa y sin atribuir una ubicaciÃ³n comprobada al EdÃ©n.
- La ruta del mapa contextual abre el Atlas interactivo en el mapa de los patriarcas.
- El estudio de GÃ©nesis 1 presenta cinco videos oficiales de Proyecto Biblia con resumen, tema y duraciÃ³n, enlazados a su sitio de origen.
- La polÃ­tica de seguridad permite reproducir los videos de Mux ya usados por el sitio.

## [1.14.15] - 2026-10-24

### Mejorado
- La pestaÃ±a Biblia queda dedicada al lector compartido; el estudio de GÃ©nesis 1 vive en una pestaÃ±a propia.
- El Atlas narrativo de GÃ©nesis 1 presenta seis ilustraciones digitales especÃ­ficas, escenas seleccionables, secuencia accesible y acceso al pasaje exacto de cada dÃ­a.
- La guÃ­a de GÃ©nesis 1 incluye un enlace adicional a un video oficial de Proyecto Biblia; los medios siguen en su sitio de origen.

## [1.14.14] - 2026-10-24

### AÃ±adido
- Asistente pÃºblico para consultar horarios, ubicaciÃ³n, visitas, contacto, eventos y ministerios desde las pÃ¡ginas del sitio.
- Las preguntas abiertas pueden usar Gemini con horarios y eventos pÃºblicos; las consultas tienen un lÃ­mite de uso y el chat no conserva el historial.

## [1.14.13] - 2026-10-24

### Corregido
- Se amplÃ­a el lÃ­mite de precarga del service worker para incluir la hoja de estilos principal y permitir que la compilaciÃ³n de producciÃ³n termine.

## [1.14.12] - 2026-10-24

### AÃ±adido
- CatÃ¡logo de los 66 libros bÃ­blicos, agrupados en 12 secciones, con bÃºsqueda, contexto de cada secciÃ³n, introducciÃ³n a GÃ©nesis e Ã­ndice de capÃ­tulos.
- GÃ©nesis 1 como estudio piloto con el lector bÃ­blico compartido y pestaÃ±as contextuales de Biblia, Atlas, Enciclopedia y CronologÃ­a.
- Ilustraciones originales del jardÃ­n del EdÃ©n y de AdÃ¡n nombrando animales, con referencias, texto alternativo y notas que las identifican como arte interpretativo.

### Mejorado
- Los capÃ­tulos se pueden abrir mediante enlaces directos y mantener su selecciÃ³n al recargar; las herramientas se adaptan a pantallas mÃ³viles.
- Â«Antes de leerÂ» reÃºne la introducciÃ³n del libro y el contexto de su secciÃ³n.

## [1.14.11] - 2026-10-24

### Corregido
- La bienvenida del CÃ³digo de las ParÃ¡bolas ya no recorta el botÃ³n para entrar en mÃ³viles; la escena se ajusta al ancho disponible.
- La zona tÃ¡ctil de la escoba cubre su figura completa para que se pueda activar al tocar el objeto.

## [1.14.10] - 2026-10-23

### AÃ±adido
- Â«El CÃ³digo de las ParÃ¡bolasÂ», episodio piloto interactivo sobre la moneda perdida, con entrada desde el catÃ¡logo de juegos y ruta pÃºblica directa.

### Mejorado
- Descubrimiento de objetos mediante zonas de toque discretas y clicables, adaptadas a teclado, mÃ³vil y movimiento reducido.
- Barrido de escoba con inclinaciÃ³n, rebote y polvo; la moneda aparece con giro y resorte, y la lÃ¡mpara parpadea suavemente.

## [1.14.9] - 2026-10-23

### AÃ±adido
- Nuevo espacio de estudio bÃ­blico con Atlas, Enciclopedia de lugares y CronologÃ­a conectados con el lector de `/recursos/biblia`.
- Recorrido exploratorio del Ã‰xodo y CanaÃ¡n con 14 escenas, mapa mÃ³vil accesible, referencias y preguntas de observaciÃ³n; el trazado se identifica como tradicional y seÃ±ala lugares discutidos.
- Atlas de los viajes de Pablo con diez escalas enlazadas a Hechos 27â€“28 y fichas de lugares con referencias bÃ­blicas.
- Panel de fuentes y permisos que distingue recursos en uso, referencias doctrinales, candidatas y materiales de uso condicionado.

### Accesibilidad y contenido
- Se conservan las atribuciones y licencias de las fuentes, y se aclara que el acceso gratuito no concede permiso para reutilizar contenido.
- El contenido bÃ­blico enlaza al lector compartido en lugar de duplicar versiones; los mapas se presentan como recursos de estudio, no como reconstrucciones histÃ³ricas definitivas.

### Corregido
- Se elimina del lanzamiento la ruta del juego piloto de parÃ¡bolas que aÃºn no estÃ¡ incluido entre los archivos publicados, evitando que interrumpa la compilaciÃ³n de producciÃ³n.

## [1.14.8] - 2026-10-23

### Mejorado
- La secciÃ³n de cifras del Inicio estrena Â«Cada vida cuentaÂ», con composiciÃ³n editorial, iconos, tonos azul noche y dorado e invitaciÃ³n a conocer la iglesia.
- Los contadores aparecen de forma escalonada y una luz suave sigue el cursor; la secciÃ³n se adapta a mÃ³vil, modo oscuro, teclado y movimiento reducido.

### Corregido- Los totales se muestran sin signo de incremento y las cifras por edad usan las etiquetas Â«NiÃ±os en comunidadÂ» y Â«JÃ³venes en comunidadÂ».

## [1.14.7] - 2026-10-22

### Mejorado
- El giro 3D conserva el Ã¡ngulo elegido, se desacelera con una inercia breve y reanuda suavemente la rotaciÃ³n automÃ¡tica desde esa posiciÃ³n.
- El encuadre permanece estable durante el giro; se elimina el efecto de Â«respiraciÃ³nÂ» de la cÃ¡mara.
- La bienvenida permite acercar y alejar con botones, rueda o pellizco, pausar el giro, volver a la vista frontal y explorar con el teclado; los controles se adaptan al mÃ³vil.

## [1.14.6] - 2026-10-22

### Mejorado
- La retÃ­cula del suelo avanza hacia el fondo en un bucle continuo durante la bienvenida 3D.
- Tres nubes se desplazan lentamente por el cielo a velocidades distintas, sin tapar la fachada; la animaciÃ³n se detiene al entrar y respeta la preferencia de movimiento reducido.

## [1.14.5] - 2026-10-22

### Mejorado
- La bienvenida 3D muestra la fachada de frente durante la apertura y gira despuÃ©s de forma gradual para facilitar su lectura.
- El encuadre se adapta al Ã¡ngulo y al ancho de pantalla, con mayor presencia de la iglesia en mÃ³vil y una sombra suave de apoyo.

## [1.14.4] - 2026-10-22

### Corregido
- El ventanal central y otros paÃ±os de vidrio de la bienvenida 3D recuperan sus acabados visibles; se eliminÃ³ la transparencia total heredada de la importaciÃ³n.
- La luz de la escena conserva el color crema de la fachada y mejora el contraste con los ventanales azules.

## [1.14.3] - 2026-10-22

### Mejorado
- Se actualizÃ³ la identidad visual del sitio con el nuevo emblema de Iglesia JerusalÃ©n en navegaciÃ³n, pie, administraciÃ³n, certificados, presentaciÃ³n y favicon.
- El pie de pÃ¡gina usa el logo horizontal con Â«PosesiÃ³n de PazÂ»; las secciones institucionales usan la variante sin lema.
- Se corrigiÃ³ el tamaÃ±o y el contraste del logo del pie para que el emblema y el lema se vean completos.
- El catÃ¡logo administrativo identifica las tres variantes vigentes y conserva las anteriores como referencia.
- Se incorporaron los recursos SVG y PNG a la biblioteca de medios con su fuente, crÃ©dito y derechos registrados.

## [1.14.2] - 2026-10-21

### Mejorado
- La bienvenida 3D presenta el modelo integral mÃ¡s reciente de la iglesia, exportado desde el archivo maestro de Blender y comprimido para reducir la descarga inicial.
- Se ajustÃ³ la iluminaciÃ³n de la escena para conservar mejor el contraste de fachada, ventanas y molduras.

## [1.14.1] - 2026-10-21

### Corregido
- La verificaciÃ³n de correo en compras y biblioteca usa permisos de servidor limitados a identidad y confirmaciÃ³n. No concede lectura completa de usuarios ni acceso desde el navegador. La regresiÃ³n reproduce los permisos reales de producciÃ³n.

## [1.14.0] - 2026-10-21

### AÃ±adido
- Seguimiento de invitados con clave privada guardable y vinculaciÃ³n a una cuenta con el mismo correo verificado.
- Mis compras reÃºne historial, comprobantes privados y biblioteca digital con acceso comprobado por compra.
- Enlaces compartibles de productos que conservan su ficha al recargar.

### Seguridad y operaciÃ³n
- Entrega digital por lÃ­nea de pedido, fuente e instrucciones conservadas, auditorÃ­a de apertura y bloqueo ante cancelaciÃ³n o reembolso. Enlaces maestros restringidos al personal autorizado.
- Los recursos actuales se abren en Google Drive/Docs con enlaces externos persistentes. Sin correo automÃ¡tico ni verificaciÃ³n bancaria automÃ¡tica; ventas deshabilitadas hasta completar la preparaciÃ³n operativa.

## [1.13.0] - 2026-10-21

### AÃ±adido
- Inventario central integrado en Tienda y comercio: fichas, ubicaciÃ³n, notas, campos adicionales, mÃ­nimos y disponibilidad por variante.
- Conteos fÃ­sicos con borrador, confirmaciÃ³n, control de conflictos y trazabilidad; entradas/salidas con motivo, responsable y recuperaciÃ³n segura de reintentos.

### Seguridad
- Existencias protegidas frente a sobrescrituras del editor; movimientos de checkout y POS auditados en la misma transacciÃ³n. Nuevos productos en cero, variantes conciliadas y stock heredado pendiente de conteo real. MigraciÃ³n y funciÃ³n instaladas; ventas deshabilitadas hasta completar la preparaciÃ³n operativa.

## [1.12.0] - 2026-10-21

### Seguridad y operaciÃ³n
- Checkout transaccional con cÃ¡lculo de importes en servidor, reservas de 24 horas e identidad estable para reintentos.
- Comprobantes privados con lectura temporal autorizada, catÃ¡logo pÃºblico sin costos internos ni enlaces maestros y acciones administrativas verificadas en servidor.
- Carrito, compras y POS adaptados al flujo seguro. MigraciÃ³n y funciÃ³n instaladas; nuevas ventas deshabilitadas hasta confirmar catÃ¡logo y conteo fÃ­sico.

## [1.11.3] - 2026-10-21

### Mejorado
- Identidad dorada adaptable a modo claro y oscuro en encabezados, agenda, horarios, prÃ©dicas y perfiles de Nosotros.
- Tarjetas de eventos y horarios con fechas, etiquetas y acentos dorados coherentes con el logo.
- Referencias y lecturas bÃ­blicas sin subrayado, con foco visible y acceso al pasaje en una pestaÃ±a nueva.
- VersÃ­culo del dÃ­a, navegaciÃ³n de ruta y documentos institucionales con acentos editoriales coordinados.

## [1.11.2] - 2026-10-21

### Mejorado
- Encabezado mÃ³vil alineado al borde superior, sin la franja vacÃ­a antes de la navegaciÃ³n.
- Acceso Â«BuscarÂ» integrado visualmente con los demÃ¡s iconos de la barra inferior.
- Ã�mbitos de la historia con contenido desplegable en una sola vista a la vez.

### Seguridad
- La toolbox requiere una sesiÃ³n iniciada y conserva el filtrado de herramientas segÃºn los roles autorizados; cierra las herramientas activas al cerrar sesiÃ³n.

## [1.11.1] - 2026-10-21

### Seguridad
- La verificaciÃ³n pÃºblica de certificados conserva sus consultas mediante funciones acotadas y ya no permite leer directamente las tablas de certificados con acceso anÃ³nimo.

## [1.11.0] - 2026-10-20

### AÃ±adido- Acceso directo desde Nosotros a la planificaciÃ³n de visitas y a los horarios vigentes; los horarios se obtienen de la agenda.
- Bandeja de trabajo con seguimientos y tareas del dÃ­a, y calendario editorial con borradores, revisiones, programaciÃ³n y publicaciones.

### Mejorado
- PresentaciÃ³n del liderazgo con perfiles, textos alternativos, imÃ¡genes adaptables y acciones de contacto y oraciÃ³n; documentos institucionales con opciones claras para leer o descargar.
- Biblioteca de medios con filtros de procedencia y selector reutilizable en los editores de contenido, juegos y presentaciones.
- Panel de salud del sitio con fecha y fuente de las revisiones, y accesos a la administraciÃ³n de permisos.

## [1.10.1] - 2026-10-19

### Mejorado
- Hero y perfiles de liderazgo de Nosotros con tres retratos editoriales coordinados, adaptables y optimizados para web.

## [1.10.0] - 2026-10-20

### AÃ±adido
- GalerÃ­as de fotos por departamento y ministerio, con administraciÃ³n para lÃ­deres autorizados y visualizaciÃ³n en sus pÃ¡ginas y en la comunidad.
- Ilustraciones editoriales para personajes bÃ­blicos y nuevos recursos visuales volumÃ©tricos para la secciÃ³n de visiÃ³n y misiÃ³n.
- InformaciÃ³n ampliada de los libros bÃ­blicos, con autorÃ­a, contexto histÃ³rico, temas y lÃ­nea temporal aproximada.

### Mejorado
- Biblioteca de la enciclopedia bÃ­blica adaptable a pantallas pequeÃ±as, con imÃ¡genes completas y fichas mÃ¡s informativas de personajes y lugares.
- Portada, pÃ¡ginas de identidad y visita, galerÃ­a, tarjetas de prÃ©dicas y fondo de Alabanzas con ajustes de presentaciÃ³n, imÃ¡genes y navegaciÃ³n.
- Controles de programas pÃºblicos para separar la lectura publicada de las comprobaciones privadas de administraciÃ³n.
- Experiencia de los juegos bÃ­blicos y sus controles de teclado.

## [1.9.0] - 2026-10-19

### AÃ±adido
- Memorama BÃ­blico con 4, 6 u 8 parejas, modo individual o por turnos para 2â€“4 personas, imÃ¡genes dobles, explicaciÃ³n, referencia y pregunta de repaso al encontrar una pareja.
- Nuevas asociaciones ilustradas de objetos y relatos bÃ­blicos, junto con mÃ¡s personajes, preguntas y opciones para renovar las partidas.
- Lectura emergente reutilizable de referencias bÃ­blicas, con acceso directo al pasaje en una nueva pestaÃ±a.
- Teclas Aâ€“D e Intro en Biblionario, MayÃºs + Intro para avanzar en los cuatro juegos y escritura de letras con teclado en Adivina la palabra.
- Retratos de personajes al revelar respuestas, nuevas portadas y herramientas de administraciÃ³n para completar, previsualizar y publicar contenido de Memorama.

### Mejorado
- CatÃ¡logo unificado y responsive de cuatro juegos; el antiguo Ahorcado ahora se presenta como Â«Adivina la palabraÂ» sin romper su direcciÃ³n anterior.
- Respuesta inmediata y accesible al confirmar preguntas de Biblionario, con estados claros de acierto y error.
- Orden aleatorio de preguntas, palabras, personajes y parejas que reduce repeticiones consecutivas.

## [1.8.2] - 2026-10-16

### Corregido
- Modelo 3D del templo reconstruido con geometrÃ­a propia, sin pegar una imagen de fachada ni duplicar el cerramiento. Incluye el cuerpo central proyectado, un solo portÃ³n frontal y corredores laterales; el menÃº y la experiencia de entrada se conservan.

## [1.8.1] - 2026-10-16

### Mejorado
- Bienvenida minimalista con la iglesia completa, giro automÃ¡tico de 360Â°, arrastre libre y un Ãºnico botÃ³n Â«EntrarÂ».
- TransiciÃ³n que contrae la escena a un objeto lateral y revela el Inicio existente; el scroll mueve el modelo segÃºn direcciÃ³n y velocidad.
- Encuadre adaptable y cÃ­rculo lateral mÃ¡s discreto en mÃ³vil, con repeticiÃ³n, Escape y alternativas sin animaciÃ³n o WebGL.

## [1.8.0] - 2026-10-16

### AÃ±adido
- Bienvenida 3D opcional en Inicio: templo visual inspirado en la fachada de JerusalÃ©n, descenso y giro con scroll, acercamiento al entrar y acceso al Inicio existente.
- Atajos para saltar y repetir la bienvenida, con alternativa estÃ¡tica para movimiento reducido o falta de WebGL.

### Mejorado
- Carga diferida del motor 3D para que las visitas posteriores mantengan ligero el Inicio habitual.

## [1.7.0] - 2026-10-13

### AÃ±adido
- Inicio con pendientes por permiso, revisiones y solicitudes propias; seguimiento de visitas con responsable, etapa, recordatorio interno y auditorÃ­a.
- RecuperaciÃ³n automÃ¡tica temporal de pÃ¡ginas/lecturas, comparaciÃ³n e historial de secciones, conflictos y avisos al salir, incluido AtrÃ¡s/Adelante.
- Medios con crÃ©ditos, derechos, fuente, texto alternativo, detecciÃ³n SHA-256 de duplicados y optimizaciÃ³n opcional a WebP.
- Salud manual del sitio en Contenido: HTTPS/referencias internas, anuncios vencidos, errores de renderizado locales y revisiÃ³n de seguridad fechada.

### Seguridad
- Vista store_orders respeta RLS; cinco funciones fijan search_path; triggers sin exposiciÃ³n RPC.
- CRM, registros de automatizaciÃ³n, pÃ¡ginas, catÃ¡logo y almacenamiento respetan permisos; restricciones individuales prevalecen sobre permisos heredados.
- Registro con mÃ­nimo 12 caracteres y comprobaciÃ³n de filtraciones mediante prefijo de huella. ProtecciÃ³n nativa de Auth pendiente de sesiÃ³n del dashboard; no se declara activada.

### Mejorado
- Accesos mÃ³viles a comunicaciones/contenido, etapas sin arrastrar, notas opcionales plegables, controles tÃ¡ctiles y fechas locales de anuncios.
- Guardar/reordenar no sobrescribe versiones ajenas; retirar un recurso del catÃ¡logo conserva su original y sus enlaces.

## [1.6.1] - 2026-10-12

### Corregido
- Retirada la reseÃ±a educativa y su referencia a UTPL de la historia de la iglesia, por correcciÃ³n del usuario sobre su pertinencia.
- Borrador activo y versiÃ³n pÃºblica corregidos sin alterar los demÃ¡s capÃ­tulos; prueba de regresiÃ³n del alcance institucional.

---

## [1.6.0] - 2026-10-12

### AÃ±adido
- Recorrido de cinco lecturas con progreso opcional guardado en el dispositivo, preguntas de comprensiÃ³n y explicaciÃ³n de respuestas.
- Editor de lecturas en Contenido/PÃ¡ginas con bloques compartidos, fuentes, vista previa, notas privadas, borradores, revisiÃ³n pastoral, publicaciÃ³n y recuperaciÃ³n de versiones.
- Snapshots pÃºblicos separados de borradores/historial, permisos en Supabase, publicaciÃ³n atÃ³mica y control de conflictos entre editores.
- InterpretaciÃ³n del Himno Cuadrangular de ICC SUR IbaguÃ© en YouTube, con carga voluntaria del reproductor, crÃ©dito y enlace original.
- ReseÃ±a local del servicio educativo respaldada por la investigaciÃ³n de Isabel M. Ã�vila Burbano en UTPL, sin confundir fechas escolares y fundaciÃ³n de la congregaciÃ³n.

### Mejorado
- Sitemap incluye las cinco lecturas y se elimina el canonical fijo de Inicio; se conserva el canonical dinÃ¡mico existente del layout.
- Lecturas con imÃ¡genes originales optimizadas, estimaciÃ³n de lectura y firma/fecha de revisiÃ³n solo cuando existe una revisiÃ³n registrada.
- Pruebas del recorrido, progreso, metadatos, derechos de ediciÃ³n, conflictos y publicaciÃ³n; notas de autorizaciÃ³n de audio permanecen privadas.
---

## [1.5.1] - 2026-10-12

### Corregido
- Accesos de la presentaciÃ³n principal de Nosotros apuntan al nuevo recorrido de aprendizaje.
- VerificaciÃ³n de todos los enlaces internos de la portada para detectar destinos eliminados.

---

## [1.5.0] - 2026-10-12

### AÃ±adido
- Cinco lecturas pÃºblicas: Origen Cuadrangular, Nuestra doctrina, SÃ­mbolos y bandera, Nuestra historia y Nuestro himno.
- Referencias bÃ­blicaâ€¦408 tokens truncatedâ€¦l elemento de la cola solo se elimina despuÃ©s de que **todas** las operaciones hayan sido exitosas. Antes, si la conexiÃ³n se cortaba entre el DELETE y el INSERT de relaciones, los datos quedaban en estado huÃ©rfano (emails borrados, sin remplazarlos).
- **`useAuthStore.ts` â€” Listeners zombi en logout**: `logout()` ahora llama `subscription.unsubscribe()` y resetea `_authInitialized` antes de ejecutar `supabase.auth.signOut()`. Esto previene que el listener `onAuthStateChange` sea notificado del evento `SIGNED_OUT` durante el cierre de sesiÃ³n intencional del usuario, eliminando el ciclo redundante de limpieza de estado.
- **`useAuthStore.ts` â€” DuplicaciÃ³n de `logout`/`signOut`**: `signOut` ahora es un alias que delega a `logout`, eliminando la duplicaciÃ³n de cÃ³digo. Se centralizÃ³ el estado de limpieza en `SESSION_CLEARED_STATE`.
- **`searchIndexService.ts` â€” Parser de referencias bÃ­blicas incompleto**: El mapa `BIBLE_BOOKS_MAP` fue extendido de 35 a 66 libros (cobertura completa del canon bÃ­blico). Se aÃ±adieron los libros faltantes del Antiguo Testamento (1-2 CrÃ³nicas, Esdras, NehemÃ­as, Ester, Job, Cantares, Lamentaciones, Ezequiel, los 12 profetas menores) y Nuevo Testamento (Tito, FilemÃ³n, 2-3 Juan, Judas). El algoritmo de matching fue refactorizado para usar bÃºsqueda exacta por clave normalizada (sin tildes) en primer lugar y fallback de prefijo solo cuando el alias tiene â‰¥ 3 caracteres, eliminando los falsos positivos del `alias.startsWith(rawBook) || rawBook.startsWith(alias)` bidireccional.

## [1.4.4] - 2026-09-28


### Mejorado (Changed) & Optimizado (Performance)
- **EliminaciÃ³n de Carrera y DuplicaciÃ³n en AutenticaciÃ³n (`authService.ts`)**:
  - **DeduplicaciÃ³n en Vuelo (*In-Flight Deduplication*)**: Implementado mapa de promesas concurrentes en `fetchOrCreateProfile` para evitar que `getSession()` y el listener `onAuthStateChange('INITIAL_SESSION')` disparen consultas paralelas idÃ©nticas a Supabase en el arranque de la app.
  - **Tolerancia a Fallos en Permisos**: Si la consulta a `role_permissions` o `access_roles` experimenta micro-cortes, el sistema aplica `defaultFallbackPermissions` de forma segura en lugar de forzar un cierre de sesiÃ³n abrupto.
- **OptimizaciÃ³n de NavegaciÃ³n PÃºblica y ReducciÃ³n de Consultas (`PublicLayout.tsx`, `Navigation.tsx`, `useMenuStore.ts`, `menuService.ts`)**:
  - **EliminaciÃ³n de Desmontaje Forzado**: Retirada la propiedad destructiva `key={location.pathname}` en `<Navigation />` dentro de `PublicLayout.tsx` y en `<motion.nav>` de `Navigation.tsx`. La barra de navegaciÃ³n se mantiene viva entre rutas sin reinicios visuales bruscos ni descarte de listeners.
  - **CachÃ© Inteligente con TTL**: Incorporado control de frescura de 10 minutos en `useMenuStore` y `menuService`, eliminando el 100% de consultas repetitivas a `public_menu_items` cada vez que el usuario navega entre pÃ¡ginas pÃºblicas.
  - **InvalidaciÃ³n Proactiva**: El catÃ¡logo se refresca automÃ¡ticamente cuando los administradores agregan, editan, reordenan o eliminan enlaces del menÃº.
- **SincronizaciÃ³n Offline First No Destructiva (`syncPull.ts`)**:
  - **PreservaciÃ³n de Mutaciones Locales**: El proceso de pull ahora consulta previamente la cola `sync_queue` para proteger y no sobreescribir modificaciones de miembros, horarios o notas pendientes de sincronizaciÃ³n.
  - **Reemplazo de `.clear()` por Merge Seguro**: Se sustituyÃ³ el vaciado destructivo de las tablas IndexedDB por un guardado incremental no bloqueante, protegiendo los datos locales ante fallos de red durante el ciclo de sincronizaciÃ³n.

---

## [1.4.3] - 2026-09-25

### Corregido (Fixed)
- **CorrecciÃ³n de Recorte TipogrÃ¡fico y Elementos Ocultos en Secciones Hero**:
  - **Recorte de "propÃ³sito." (`PremiumBibleHero.tsx`)**: Se incrementÃ³ la altura de lÃ­nea de `leading-[.88]` a `leading-[0.96]` y se aÃ±adiÃ³ `inline-block` con margen y relleno de seguridad (`pb-2.5 pt-1 pr-2`) para evitar que el gradiente con `bg-clip-text` recorte la tilde de la "Ã³" y los trazos descendentes.
  - **SuperposiciÃ³n de "Palabra viva" (`PremiumBibleHero.tsx`)**: Se reubicÃ³ la insignia flotante "Pasaje actual" de `top-[9%]` a `top-[26%]`, eliminando la colisiÃ³n que tapaba la etiqueta "Palabra viva" en la tarjeta de estudio bÃ­blico.
  - **Truncamiento de Texto en Tarjeta de Estudio**: Se ampliÃ³ el ancho del badge inferior de `15rem` a `17.5rem` / `19rem` y se retirÃ³ el `truncate`, mostrando completo el mensaje *"Busca, guarda y vuelve a encontrar"*.
  - **Elemento Oculto "Descubre nuestra semana" (`PremiumHeroVisual.tsx` & `BentoGridSection.tsx`)**:
    - Se rediseÃ±Ã³ el indicador ancla inferior como una cÃ¡psula de cristal flotante (*glass pill badge*) con microinteracciÃ³n de pulso e icono direccional.
    - Se ajustÃ³ el margen negativo de la secciÃ³n bento grid de `-mt-12` a `-mt-5` y la separaciÃ³n inferior del hero, eliminando la superposiciÃ³n donde la tarjeta de sermÃ³n cubrÃ­a y ocultaba el texto "Descubre nuestra semana".

---
## [1.14.36] - 2026-10-25

### Seguridad
- Las vistas pÃºblicas de la tienda aplican los permisos de quien consulta; el catÃ¡logo muestra Ãºnicamente productos activos y variantes de productos publicados.
- Los intentos de acceso a pÃ¡ginas ministeriales y documentos editoriales protegidos se limitan por direcciÃ³n de origen seudonimizada y recurso. El registro permanece privado.
- Se desactiva el RPC de verificaciÃ³n estudiantil por identificador, que ya no forma parte de las rutas de la aplicaciÃ³n.

### Pruebas
- Playwright usa un proyecto Supabase ficticio y respuestas de prueba para contenido pÃºblico; los escenarios de tienda habilitan la funciÃ³n solo dentro de su fixture.
- La suite E2E predeterminada queda en Chromium, Ãºnico navegador que inicia correctamente en este Windows.

---
## [1.14.37] - 2026-10-25

### Seguridad
- El catÃ¡logo, las opciones de compra y el retiro dejan de ser accesibles para visitantes mientras la tienda pÃºblica estÃ© oculta; las personas autorizadas conservan la gestiÃ³n desde el panel.
## [1.14.129] - 2027-01-01

### Mejorado
- El recorrido en primera persona se integra en la bienvenida y se abre desde el mapa sin un segundo diÃ¡logo.
- Las puertas del salÃ³n infantil y secretarÃ­a cuentan con apertura, cierre y descansos virtuales protegidos.
- Se ajustaron las rejas de fachada y los herrajes de los baÃ±os. Se ampliÃ³ la verificaciÃ³n de cruces y colisiones.
- Los descansos de las dos puertas son reconstrucciones provisionales. Las fotos disponibles no muestran su lado opuesto.
