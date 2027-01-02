## [1.14.133] - 2027-01-01

### Corregido
- Se cre� el proxy same-origin `/api/github-releases` en Vercel y se migraron `/admin/apps` y `/apps` para eliminar definitivamente cualquier bloqueo de CSP `connect-src` o cach� de Service Worker.

## [1.14.132] - 2027-01-01

### Corregido
- Se permiti� `api.github.com` y los dominios de descarga de GitHub Releases en la directiva `connect-src` de `Content-Security-Policy` (`vercel.json`) para desbloquear `/admin/apps` y `/apps`.
- Se agreg� el bot�n **Descargar autom�ticamente** tambi�n en la p�gina p�blica `/apps`.

## [1.14.131] - 2027-01-01

### Mejorado
- Se agreg� el bot�n **Descargar autom�ticamente** y **Copiar enlace** en /admin/apps para iniciar la descarga directa de la �ltima versi�n estable de Jerusal�n Control desde GitHub Releases.

## [1.14.130] - 2027-01-01

### Añadido
- Se publicó la página pública `/apps` con descarga directa de **Jerusalén Control** (`.exe` y `.msi`) conectada al último release estable de GitHub Releases.
- Se agregó el módulo administrativo **Apps** (`/admin/apps`) en el grupo Sistema para consultar estado, descargas, notas de versión e historial de releases desde GitHub.
- Se añadió el enlace **Apps y Descargas** en el pie de página público.

## [1.14.128] - 2027-01-01

### Corregido
- Se restauraron los muros perimetrales, los remates laterales y los ventanales de la nave.
- Se corrigieron desembarcos del mezanine, gálibos y pasamanos de las escaleras hacia las aulas.
- Se renovaron las superficies de escalones, el acceso al altar y la luminaria de la terraza con recursos de Taller 3D.
- Se verificaron recorridos de subida y bajada en móvil y escritorio.

## [1.14.127] - 2027-01-01

### Corregido
- Se cerró el hueco de la fachada del bloque B3 bajo los ventanales y junto a la escalera, con unión a los laterales y al borde de los vanos.
- Se corrigieron superficies que tapaban los ventanales de la nave y del salón infantil, y se ajustaron los cristales y las cortinas de las aulas según las fotografías.
- Se añadieron pruebas geométricas de ventanas y muros, incluida la continuidad del cerramiento B3.

## [1.14.126] - 2026-12-31

### Mejorado
- El recorrido selecciona un modelo ligero en pantallas táctiles y equipos de pocos núcleos, con respaldo al modelo completo.
- Se redujo el consumo gráfico en móviles y durante las pausas de la caminata.
- Los dos sillones del altar tienen tapizado, brazos y patas detallados según las fotografías de referencia.

## [1.14.125] - 2026-12-31

### Mejorado
- Se renovaron las 100 butacas de la nave, el púlpito de madera, la batería y la guitarra eléctrica con recursos de Taller 3D.
- Se completaron los escalones inferiores y se despejó el paso hacia el púlpito por ambos lados.

## [1.14.124] - 2026-12-31

### Mejorado
- Se ajustaron las escaleras del recorrido para subir y bajar de pie. Las puertas se abren con movimientos de giro o deslizamiento.
- Se añadieron un piano digital, un banco, un atril y un soporte de micrófono de Taller 3D en el altar.

## [1.14.123] - 2026-12-31

### Mejorado
- La bienvenida, el mapa y la caminata comparten el modelo de la iglesia. El menú permite ampliar la vista y elegir destinos.
- Se habilitaron pasos virtuales hacia el patio y el pasillo derecho para llegar a las aulas por la escalera lateral. El tramo bajo el descanso requiere agacharse.
- Se incorporaron teclado, banco y maceta de Taller 3D.

## [1.14.122] - 2026-12-31

### Añadido
- Recorrido a pie por la iglesia en 3D, disponible desde la bienvenida y el mapa de Milagro. Incluye controles de escritorio y táctiles, colisiones, postura agachada, guías y acceso de inspección por zonas.
- Se identifican los pasos y peldaños virtuales de apoyo. La conexión continua hacia las oficinas del bloque B3 permanece pendiente de cotejo con las medidas reales.
## [1.14.121] - 2026-12-29

### Mejorado
- Se alineó con precisión la rotación (`-90° - 22°`) y el desplazamiento (`+9 m` este, `-4 m` norte) del edificio 3D en el mapa de Milagro (`churchMapModel.ts`) para que la fachada principal quede paralela a **Julio Andrade** y toda la planta se ubique dentro de la esquina con **Avenida Cristóbal Colón**.

## [1.14.120] - 2026-12-29

### Mejorado
- Se ajustó la cámara de llegada del mapa 3D de Milagro (`bearing: 58, pitch: 60`) para encuadrar de frente en 3/4 la fachada principal (*Iglesia Jerusalén*) y la esquina de Julio Andrade con Avenida Cristóbal Colón.
- Se refinó el posicionamiento del modelo 3D (`+3 m` este, `-2 m` norte) para que quede completamente dentro de la manzana sin tocar los ejes de las calles.

## [1.14.119] - 2026-12-29

### Corregido
- Se rotó `-90°` sobre el eje vertical (`makeRotationY(-Math.PI / 2)`) el modelo 3D de la iglesia en el mapa interactivo de Milagro (`churchMapModel.ts`) para orientar su fachada principal hacia el oeste (calle Julio Andrade) extendiéndose hacia el interior de la manzana.
- Se ajustó la posición y el `z-index` de los controles de cámara 3D (`.church-camera`) y las acciones del mapa (`.milagro__map-actions`) para evitar que queden ocultos detrás de la barra de navegación superior.

## [1.14.118] - 2026-12-29

### Corregido
- Se corrigió la causa raíz que dejaba atascada la animación de acercamiento al mapa 3D de Milagro (*"Acercándonos a Milagro…"*) en la sección *"Apoya la Obra de Dios"* del inicio: al cargarse `maplibre-gl.css` dinámicamente, `.maplibregl-map { position: relative }` sobrescribía `.milagro-street { position: absolute; inset: 0 }` y colapsaba el contenedor a `0×0`. Se elevó la especificidad a `.milagro > .milagro-street` con `width: 100%; height: 100%`, restaurando el zoom fluido y la carga de tiles vectoriales `.pbf`.
- Se verificó en producción `/misiones`: el globo 3D interactivo (*"Nuestra iglesia"* y *"Países para orar"*) funciona sin errores de JavaScript ni WebGL.

## [1.14.117] - 2026-12-29

### Mejorado
- Se reforzó el mapa 3D de Milagro en la sección de donaciones del inicio: mayor margen de carga (18 s), reactivación explícita del renderizado/tamaño al completar la carga, `z-index` superior en sus controles y botón *"Reintentar acercamiento"* en caso de fallo de red.
- Se eliminó la etiqueta `"Ilustración conceptual generada con IA"` en `ApologeticsHub.tsx` cumpliendo la regla global de presentación limpia de imágenes.

## [1.14.116] - 2026-12-29

### Mejorado
- La sección *"Nuestra Comunidad en Imágenes"* (`CommunityGallery`) ahora usa las portadas reales verificadas de Cloudinary CDN y todas las fotografías 2026 de cada departamento/ministerio, reemplazando las imágenes antiguas de stock en los álbumes de Caballeros, Cuerpo de Apoyo, Damas, Escuela Dominical y Misiones.

## [1.14.115] - 2026-12-29

### Mejorado
- Se eliminó la etiqueta `"Fotografía real · 2026"` sobre las imágenes de *El Viaje de la Fe* para mantener una presentación limpia y editorial.

## [1.14.114] - 2026-12-28

### Mejorado
- Portadas de `/ministerios` y `/ministerios/:slug` seleccionadas visualmente una por una desde las carpetas reales de Drive (`2025`/`2026`), con revelado fotográfico natural (luz, contraste y nitidez sin alterar rostros ni vestimentas con IA) alojadas en Cloudinary CDN (`iglesia-jerusalen/portadas-ministerios-2026/`).
- Cada departamento ahora muestra exactamente a su equipo real: Caballeros (Hno. Arturo Macías en el púlpito), Damas (grupo en vino tinto), Cadetes (brigada uniformada), Escuela Dominical (clausura EBV 2026), Evangelismo y Misiones (equipo con banderas en el 8.º Aniversario), Jóvenes, Alabanza, Adulto Mayor y Cuerpo de Apoyo Ministerial (Retiro de Líderes).

## [1.14.113] - 2026-12-28

### Mejorado
- Rediseño editorial *anti-vibecode* (`unslop-anything`) de `/ministerios`: se eliminaron blobs difuminados, el icono girado, la píldora naranja repetida y el fallo de franja blanca provocado por `MagicCard` en modo oscuro.
- Hero editorial con mosaico de 3 fotografías reales 2026 de la iglesia, filtros por tipo (*Todos*, *Departamentos*, *Ministerios*), buscador con `<label>` accesible y títulos completos sin recortes (`line-clamp-1` eliminado).
- Nuevo helper `resolveMinistryCoverPhoto` que prioriza las fotografías reales 2026 de Cloudinary CDN por encima de URLs antiguas de stock en `/ministerios` y `/ministerios/:slug`.

## [1.14.112] - 2026-12-28

### Añadido
- Archivo fotográfico real de 2026 con **400 fotografías optimizadas servidas desde Cloudinary CDN (`f_auto,q_auto`)** en 20 categorías de la iglesia (65.º Aniversario, Retrospectiva 2026, Aniversarios de Caballeros/Damas/Jóvenes/Evangelismo y Misiones, Ascenso y Graduación de Cadetes, Misiones Bucay, Noche de Alabanza, Retiro de Líderes, Escuela Bíblica Vacacional, Desfile de la Biblia, Día del Adulto Mayor, Viernes Santo, Vigilia de Febrero, Confraternidad Familiar, Cena Navideña y Boda Erickson y Roxana).
- Nueva página interactiva `/galeria-2026` con carga bajo demanda desde `/data/galeria-2026.json` (326 KB), carrusel 3D **CoverflowPhotoShowcase** (arrastre y física de resorte), **ChurchPhotoMarquee** de doble fila infinita, contadores animados **GalleryNumberTicker**, búsqueda en tiempo real sin tildes, filtros por grupo/carpeta, vista Masonry/Cuadrícula y visor modal **PhotoLightbox2026** con zoom interactivo.
- Cobertura fotográfica real 2026 en `/eventos` (*Memoria Fotográfica de Eventos 2026*), `/misiones` (*En el Campo Misionero 2026*), `/aniversario-65` (*Recuerdos del 65.º Aniversario*), ministerios/departamentos, `/visita`, `/escuela-dominical`, `/contacto`, `/comunidad/culto-en-vivo`, `/recursos/alabanzas`, `/peticiones`, `/donaciones` (*Tu generosidad en acción*), y acceso directo **"Galería 2026"** en el índice de navegación.

### Mejorado
- Se reemplazaron las imágenes de stock de Unsplash en *El Viaje de la Fe* por fotografías reales 2026 de la iglesia.
- Portadas de respaldo automáticas 2026 en Ministerios, Misiones, Eventos, Publicaciones y Anuncios cuando falta `image_url` o falla su carga.
- Pulido visual *anti-vibecode* con `unslop-anything`: botón accesible para cerrar el fondo de `PhotoLightbox2026`, eliminación de `transition-all` y sombras coloreadas, y tipografía más legible en etiquetas.
- `vite.config.ts` excluye `**/images/galeria-2026/**` del precache PWA para mantener la carga inicial ligera.

## [1.14.111] - 2026-12-27

### Mejorado
- Mejoramos el contraste de cumpleaños, la carga de ministerios y la carga diferida del mapa de contacto.

## [1.14.110] - 2026-12-27

### Mejorado
- El catálogo público de recursos declara su versión y tipo de guía.

## [1.14.109] - 2026-12-27

### Mejorado
- La portada precarga la imagen adaptable para iniciar su descarga antes de cargar la página.

## [1.14.108] - 2026-12-27

### Mejorado
- La navegación móvil usa transiciones CSS ligeras y respeta el movimiento reducido.

## [1.14.107] - 2026-12-27

### Mejorado
- Optimizamos las transiciones de navegación y de los menús para reducir el código inicial.

## [1.14.106] - 2026-12-27

### Mejorado
- La subida de fotos de perfil se carga al seleccionarse un archivo, reduciendo la descarga inicial.

## [1.14.105] - 2026-12-27

### Mejorado
- La página de donaciones reserva el espacio del contenido durante la carga para reducir los saltos visuales.

## [1.14.104] - 2026-12-27

### Mejorado
- La validación de donaciones se carga al interactuar con el formulario para reducir la descarga inicial.

## [1.14.103] - 2026-12-27

### Corregido
- Mejoramos el contraste de los textos en Culto en Vivo, Expositores y Escuela Dominical.

## [1.14.102] - 2026-12-27

### Mejorado
- Las confirmaciones se cargan al solicitarlas para reducir la descarga inicial de las páginas.

## [1.14.101] - 2026-12-27

### Mejorado
- La página de visita adapta las fotografías al tamaño de pantalla y presenta antes la fachada.

## [1.14.100] - 2026-12-27

### Mejorado
- El mapa de rutas se descarga solo cuando se solicita, reduciendo la carga inicial de eventos e Inicio.

## [1.14.99] - 2026-12-27

### Mejorado
- El mapa se descarga al abrirlo y la portada adapta su imagen a cada pantalla para reducir la carga inicial.

## [1.14.98] - 2026-12-27

### Mejorado
- Mejoramos la accesibilidad, los nombres de controles y el contraste en páginas públicas y del panel.
- Optimizamos la carga inicial y la caché de la aplicación, y mejoramos la información para buscadores.

### Corregido
- Reforzamos la sanitización del contenido y los enlaces de notificaciones, y limitamos la caché de imágenes públicas al mismo sitio.

## [1.14.97] - 2026-12-20

### Nuevo
- Explora seis espacios de Iglesia Jerusalén en 360° desde la bienvenida y el mapa. Usa el dedo, el ratón o el teclado y vuelve a la vista anterior al cerrar.
- La fachada 3D ajusta su nivel de detalle al acercarte. Las panorámicas se descargan al elegir cada espacio.

## [1.14.96] - 2026-12-20

### Corregido
- Las escenas WebGL gestionan correctamente el tamaño de renderizado durante las transiciones, los cambios de pantalla y la ocultación.
- El mapa 3D sincroniza el área de renderizado con el modelo de la iglesia.

## [1.14.95] - 2026-12-20

### Mejorado
- Vida de la iglesia presenta tarjetas compactas y un encabezado interactivo de tinta.
- El panel de administración permite personalizar los accesos frecuentes por usuario.

## [1.14.94] - 2026-12-19

### Mejorado
- La iglesia en 3D tiene más detalles en la bienvenida y el mapa. Desde el celular puedes abrir el modelo junto a la información de visita.

## [1.14.93] - 2026-12-19

### Mejorado
- Los controles del mapa 3D responden con movimientos más suaves y muestran una guía para explorar la iglesia.

## [1.14.92] - 2026-12-19

### Mejorado
- El mapa de Inicio muestra el modelo 3D de la iglesia y permite girar, inclinar y centrar la vista.

## [1.14.91] - 2026-12-18

### Mejorado
- Apoya la Obra de Dios ocupa todo el ancho de Inicio. El Sol y la Luna se mueven junto al planeta. Al elegir Milagro, la vista se acerca a la iglesia en un mapa 3D con acceso a la ruta.

## [1.14.90] - 2026-12-18

### Mejorado
- Misiones estrena un planeta interactivo con buscador, fichas de proyectos y países para orar. El panel permite añadir coordenadas públicas opcionales. Las pruebas cubren proyectos sin ubicación y puntos sobre el ecuador.

## [1.14.89] - 2026-12-18

### Mejorado
- Apoya la Obra de Dios incorpora una Tierra interactiva con acceso a la ubicación de la iglesia en Milagro. Cada vida cuenta recupera el corazón de cristal.

## [1.14.88] - 2026-12-18

### Mejorado
- Planifica tu visita estrena diseño adaptable, filtros de horarios, tarjetas de actividades y progreso del formulario.

## [1.14.87] - 2026-12-18

### Mejorado
- Se ajustan el contraste del versículo, las imágenes de Inicio, la franja animada y el logo del pie de página según el tema.

## [1.14.86] - 2026-12-18

### Mejorado
- Inicio adapta sus secciones al tema claro y renueva imágenes y degradados.

## [1.14.85] - 2026-12-18

### Mejorado
- Próximos Eventos incorpora vistas, filtros, vista previa y exportación a calendarios.

## [1.14.84] - 2026-12-18

### Mejorado
- Últimas Prédicas incorpora búsqueda, filtros por predicador y formato, guardados locales, navegación táctil y una portada editorial creada con ImageGen.

## [1.14.83] - 2026-12-18

### Mejorado
- Galería de Inicio con pestañas, álbumes de departamentos, eventos públicos, momentos y servicio, búsqueda, visor táctil y edición desde Páginas.

## [1.14.82] - 2026-12-17

### Mejorado
- «Cada vida cuenta» recibe una escena de comunidad creada con ImageGen, una invitación animada y una presentación adaptada al movimiento reducido.

## [1.14.81] - 2026-12-17

### Mejorado
- Inicio reúne la invitación a dar y el acceso a diezmos y ofrendas en un panel compacto con una imagen de cristal creada con ImageGen.

## [1.14.80] - 2026-12-17

### Mejorado
- «Cada historia importa» estrena una escena editorial creada con ImageGen y una invitación compacta para conversar con la iglesia.

## [1.14.79] - 2026-12-17

### Mejorado
- Inicio presenta una tarjeta de visita compacta y una recreación con IA de la congregación basada en la foto del auditorio IJ-FOTO-INTERIOR.

## [1.14.78] - 2026-12-17

### Mejorado
- La invitación de Inicio muestra el interior del templo y ofrece accesos para preparar la visita y abrir la ubicación en Google Maps.

## [1.14.77] - 2026-12-17

### Mejorado
- El Viaje de la Fe estrena imágenes panorámicas, un panel de lectura translúcido y navegación por etapas más sencilla.

## [1.14.76] - 2026-12-17

### Mejorado
- El Viaje de la Fe presenta cuatro etapas ilustradas. Puedes elegirlas, deslizar sobre la imagen o usar las flechas del teclado.

## [1.14.75] - 2026-12-17

### Mejorado
- Inicio renovado con portada editorial, accesos de visita, horarios por día en móvil y navegación más clara entre actividades, prédicas y comunidad.
- Galería con colecciones que contienen fotos, fechas más legibles y movimiento adaptado a las preferencias del dispositivo.

## [1.14.74] - 2026-12-14

### Añadido
- Galería de la Graduación de Cadetes de marzo de 2025 en la página de Cadetes.

## [1.14.73] - 2026-12-13

### Mejorado
- El Versículo del día muestra una tarjeta de vidrio centrada y elige al azar entre seis paisajes al cargar otro pasaje, sin repetir el fondo inmediato. Con movimiento reducido usa una imagen fija.

## [1.14.72] - 2026-12-13

### Mejorado
- El Versículo del día presenta paisajes tranquilos a todo el ancho y cambia de fondo al leer otro pasaje. Incluye una imagen fija de respaldo y respeta el movimiento reducido.

## [1.14.71] - 2026-12-14

### Mejorado
- El cursor circular refinado funciona en todo el sitio, incluida la tienda y el panel administrativo, y anima sus estados sobre enlaces, imágenes, videos y cargas.
- Se conserva el puntero del sistema en controles de texto, mapas y zonas de arrastre; también respeta teclado, pantallas táctiles y movimiento reducido.

## [1.14.70] - 2026-12-12

### Mejorado
- Lector bíblico con presentación editorial, controles móviles y selección de versículos accesible por teclado.
- La lectura se adapta al tema del sitio y respeta la preferencia de movimiento reducido.

### Corregido
- Si falla una versión bíblica, se ofrece reintento sin atribuir el texto de otra traducción a la versión seleccionada.
- La búsqueda distingue los errores de conexión de los resultados vacíos y las citas copiadas identifican la versión completa.

## [1.14.69] - 2026-12-12

### Mejorado
- Versículo del día con una composición editorial azul y dorada, texto normal y legible, iluminación de entrada y transiciones al cambiar de lectura.
- Cumpleaños de la semana con fecha protagonista, retratos o iniciales, indicador de celebración de hoy y diseño destacado para una sola persona.
- Ambos bloques se adaptan a móvil y escritorio, modo claro/oscuro y movimiento reducido, sin animaciones continuas.

### Nuevo
- Saludos de cumpleaños editables que se pueden copiar, con confirmación real y alternativa manual si el navegador bloquea el portapapeles.

### Corregido
- La carga del versículo se recupera de caché dañada o almacenamiento bloqueado, valida las respuestas y cancela solicitudes lentas o duplicadas.
- Los cumpleaños distinguen carga, error y ausencia de datos; la semana pública usa la fecha de Ecuador.

## [1.14.68] - 2026-12-12

### Mejorado
- Inicio con títulos, tarjetas y movimiento compartidos; nueva presentación de doctrina, viaje de la fe, versículo, reuniones, eventos y prédicas.
- Smooth Cursor con halo de seguimiento, respuesta al clic y estados sobre enlaces; cursor habitual para edición, teclado, táctil y movimiento reducido.
- El tema del sistema responde a los cambios del dispositivo y la bienvenida 3D conserva el foco al cerrarse, sin mostrarse en celular.

### Corregido
- Horarios, eventos y prédicas distinguen errores de datos vacíos y muestran los textos completos.
- El asistente incluye eventos en curso y consulta los campos vigentes del calendario.
- El aniversario de octubre se identifica como archivo histórico con acceso a los próximos eventos.

### Contenido
- Las imágenes ilustrativas del viaje se identifican como tales; los testimonios sin procedencia comprobada quedan pendientes.

## [1.14.67] - 2026-12-12

### Corregido
- El inicio conserva un mensaje legible y una acción para recuperarse si el script o una sección no termina de cargar.
- Si la bienvenida 3D falla o tarda, muestra la imagen de la iglesia y deja continuar al sitio.

### Mejorado
- Los errores de recursos desactualizados permiten una sola actualización por sección para evitar bucles de recarga.

### Seguridad
- Dependencias actualizadas dentro de los rangos compatibles, con correcciones de seguridad sin cambiar las interfaces del sitio.


## [1.14.66] - 2026-12-11

### Mejorado
- Biblioteca de Apologética con portada editorial dividida, tarjetas con espaciado uniforme y acceso destacado a Fundamentos.
- Catálogo más cercano al inicio en celular, buscador accesible y cierre de estudio más compacto.
- Estilos limitados a la portada; guías, fuentes y direcciones conservadas, sin dependencias nuevas.

## [1.14.65] - 2026-12-05

### Corregido
- Crear contactos CRM admite coordenadas vacías y muestra los errores de validación.
- El enlace de Google Maps completa automáticamente latitud y longitud, incluidos enlaces cortos mediante un resolutor autenticado con límites y validación de redirecciones.
- Cambiar el enlace descarta coordenadas anteriores; si no se puede resolver, permite guardar el contacto como pendiente de ubicación.
- La sincronización conserva coordenadas cero y actualiza el mapa al guardar el CRM.

### Mejorado
- El mapa territorial muestra un listado permanente con personas ubicadas y pendientes, centra el contacto seleccionado y permite abrir su ficha autorizada.
- Carga paginada de miembros y restablecimiento de filtros para evitar omisiones silenciosas.

## [1.14.64] - 2026-12-05

### Corregido
- Los perfiles de Google conservan nombre, correo y foto en Usuarios; se reparan datos básicos faltantes sin cambiar permisos.
- La sincronización de perfiles se realiza en el servidor y evita consultas dentro del bloqueo de autenticación.
- El listado de usuarios sigue disponible si falla una consulta auxiliar del CRM.

### Añadido
- Registro con Google y ficha personal en cuatro pasos en /mi-ficha, con datos opcionales y confirmación de uso.
- Guardado transaccional con correo verificado, protección de permisos y reintentos sin duplicar fichas ni borrar información previa durante la vinculación.

## [1.14.63] - 2026-12-05

### Corregido
- El mapa territorial usa react-map-gl 8.1.3, compatible con MapLibre 6, para evitar el cierre al leer center.
- Los errores de datos se muestran como errores y las consultas tienen cancelación y tiempo máximo.
- Búsqueda de direcciones y GPS con límites de espera, coordenadas validadas y protección al guardar células.

### Mejorado
- Recuperación local del mapa, reintento y listado territorial si falla el lienzo o la cartografía.
- Búsqueda disponible en móvil y atribución cartográfica visible.

## [1.14.61] - 2026-12-05

### Corregido
- La renovación de una página abierta evita bloquear la activación del worker.
- La PWA activa las actualizaciones sin quedar esperando pestañas antiguas y renueva las páginas públicas de Programas abiertas.
- La navegación consulta el HTML vigente con conexión y conserva la lectura sin conexión mediante el respaldo local.

## [1.14.62] - 2026-12-05

### Mejorado
- La página pública reutiliza componentes accesibles de video, filtros, liderazgo, titulares, agendas, programas, estadísticas y formularios con movimiento reducido y contenido dinámico.
- Los catálogos de programas y ministerios comparten tarjetas, cintas de contenido y estados visuales; la agenda conserva sus filtros, calendario y selección de eventos.
## [1.14.59] - 2026-12-05

### Añadido
- Siete guías de apologética con fuentes primarias y comentarios identificados, incluido hinduismo.
- Imágenes editoriales, búsqueda de guías y fuentes, tiempos de lectura e índice móvil.

### Mejorado
- Diseño adaptable, navegación accesible por teclado y descubrimiento desde el buscador y sitemap.

## [1.14.58] - 2026-12-05

### Añadido
- Seis guías de apologética reúnen una ruta de lectura, preguntas de conversación, límites de interpretación y fuentes primarias institucionales.
- Los juegos bíblicos incorporan ilustraciones y preguntas de aprendizaje revisadas para el ahorcado, memorama y Biblionario.
- La configuración de retiro, pagos y rol financiero de la tienda cuenta con controles de acceso y registro de cambios.

### Mejorado
- Programas distingue formatos con contenido publicado y guía a los estudios bíblicos disponibles; el registro único de capítulos facilita añadir futuras fichas con referencias y fuentes.
- Los accesos y filtros de navegación, agenda, CRM, tienda, donaciones, prédicas, podcast y visitas presentan estados más claros y usan fechas de Ecuador donde corresponde.
- El acceso móvil a Admin aparece solo con permiso `dashboard:view` y conserva los seis accesos en pantallas estrechas.

## [1.14.57] - 2026-11-24

### Mejorado
- Las páginas de visita e historia usan una fotografía documental de la fachada y la página de visita presenta además el auditorio.
- Metadatos sociales, datos estructurados y sitemap de imágenes señalan archivos que aparecen en páginas públicas, con texto alternativo descriptivo.

## [1.14.56] - 2026-11-23

### Mejorado
- El botón flotante de recarga móvil muestra el atajo Ctrl+Shift+R en una etiqueta compacta y es más pequeño, con foco visible y nombre accesible.

## [1.14.55] - 2026-11-23

### Mejorado
- Las salas terminadas o vencidas se pueden reactivar sin límite de repeticiones; cada sesión recibe un PIN y resultados independientes y conserva el historial anterior.
- La reactivación permite ajustar vigencia, equipos, puntaje y reflexión, además de mezclar preguntas y opciones al iniciar. La creación de salas nuevas también puede aplicar las dos mezclas.
- Se mantienen el máximo de tres salas activas simultáneas y la vigencia de hasta 365 días por PIN.

## [1.14.54] - 2026-11-22

### Mejorado
- El panel «Mis salas» conserva y muestra partidas terminadas, permite abrir sus resultados, editar cuestionarios en espera, ampliar la vigencia de PIN activos y eliminar salas manualmente con confirmación.
- La extensión queda limitada a 365 días desde la creación; el cupo de tres salas cuenta solo las activas.

## [1.14.53] - 2026-11-22

### Mejorado
- Los títulos y descripciones de páginas públicas identifican con mayor precisión a la Iglesia Jerusalén en Milagro, Guayas.
- Los datos estructurados de la iglesia incluyen sus nombres alternativos, contacto, dirección, coordenadas y perfiles oficiales.
- Se eliminan descripciones duplicadas para que cada ruta publique metadatos coherentes.

## [1.14.52] - 2026-11-22

### Añadido
- Editor de salas con portada, imágenes, colores, preguntas de opción múltiple o verdadero/falso, reordenamiento, temporizador, explicación y citas que abren el popup bíblico. Las claves de respuesta solo se muestran al revelar.
- El reto bíblico en vivo queda preparado con diez preguntas mixtas, ilustraciones y referencias bíblicas interactivas.

## [1.14.51] - 2026-11-22

### Corregido
- La PWA deja que la antigua URL del estatuto siga la redirección a Drive en vez de mostrar la página de inicio.

## [1.14.50] - 2026-11-22

### Corregido
- La URL anterior del PDF del estatuto redirige a su original en Google Drive, conservando enlaces guardados sin alojar otra copia del archivo.

## [1.14.49] - 2026-11-22

### Corregido
- El lector y el índice de documentos abren el PDF original del estatuto desde Google Drive; el reglamento conserva su descarga local.

## [1.14.48] - 2026-11-22

### Mejorado
- El PDF original del estatuto se abre desde Google Drive; la lectura en línea del sitio se mantiene disponible.

## [1.14.47] - 2026-11-22

### Añadido
- Partidas bíblicas en vivo con PIN, salas de hasta un año, equipos equilibrados, modo de precisión, reflexión opcional y reporte descargable. Crear salas requiere un rol distinto de visitante o permiso `games.edit`; cada anfitrión puede mantener hasta tres salas activas.

## [1.14.45] - 2026-11-21

### Mejorado
- El explorador móvil abre como una hoja inferior compacta, con altura limitada, bordes redondeados y desplazamiento interno para dejar visible la página detrás.

## [1.14.44] - 2026-11-08

### Corregido
- Las pestañas del estudio bíblico ya reciben clics cuando se superponen con el panel flotante «Actividad de hoy» durante el desplazamiento.

## [1.14.43] - 2026-11-07

### Mejorado
- La galería de Inicio permite filtrar momentos y áreas, presenta conteos reales, se adapta como carrusel táctil en móvil y ofrece un visor accesible con movimiento reducido.

## [1.14.42] - 2026-10-30

### Mejorado
- Inicio y Planifica tu visita comparten los horarios publicados y usan la fecha de Ecuador para mostrar actividades que siguen en curso.
- El formulario de visita guarda el aviso en la bandeja de contacto con los campos existentes, verifica el límite de envíos y confirma solo después de recibir respuesta correcta.
- El resumen público deja de leer el directorio privado para mostrar cifras sin aprobación.
- La bandeja del Admin conserva las áreas que sí respondieron, señala las consultas fallidas y abre mensajes en su filtro y registro correspondiente.
- Comunicaciones y Changelog usan las guardas de permisos del módulo correspondiente; el editor editorial añade recuperación por usuario y confirmación al descartar cambios.
- Las tablas administrativas incorporan búsqueda, orden accesible y paginación; desaparecen las vistas incompletas y los ajustes decorativos sin función.

## [1.14.41] - 2026-10-28

### Mejorado
- El acceso «Te Ayudamos» aparece como un ícono circular en la esquina inferior izquierda. Al pasar el cursor o enfocarlo con teclado, muestra el texto con una transición breve; en móvil queda sobre la navegación inferior.

## [1.14.40] - 2026-10-28

### Corregido
- Los errores de conexión durante la carga del onboarding ya no dejan el indicador activo ni pasos anteriores visibles; se cierra la carga y se conserva un error para permitir la recuperación.

## [1.14.39] - 2026-10-28

### Mejorado
- El botón «¿Te ayudamos?» y su panel quedan en la esquina inferior izquierda, conservando espacio sobre la navegación móvil.
## [1.14.38] - 2026-10-25

### Seguridad
- La eliminación de perfiles queda restringida en la base de datos a administradores activos.
- Se deshabilitan el autorregistro y la autoedición amplia de fichas CRM; el personal necesita el permiso efectivo de edición de miembros.
- El editor general puede ajustar solo los permisos operativos del rol Encargado de finanzas; asignaciones y administración de otros roles siguen bajo control del administrador.

### Corregido
- El CRM guarda en una sola operación el perfil y sus correos, teléfonos, áreas, talentos y dones; los cambios sin conexión se mantienen completos y el sincronizador conserva compatibilidad con operaciones antiguas pendientes.
- Los teléfonos del CRM respetan los permisos efectivos de miembros y cada persona solo puede administrar los teléfonos de su ficha vinculada.
- Al mover un evento, las fechas se calculan sin desplazamiento por zona horaria y se conserva su duración.

## [1.14.35] - 2026-10-25

### Corregido
- La tarjeta temporal del aniversario ahora comienza debajo del menú fijo en la portada, también en móvil.

## [1.14.34] - 2026-10-25

### Seguridad
- Se restringen por defecto los privilegios de tablas, secuencias y funciones nuevas en `public`, incluidos los permisos heredados de `PUBLIC` para funciones.
- Se actualiza MapLibre para corregir una vulnerabilidad XSS reportada en versiones anteriores y se adapta la configuración del mapa.
- La auditoría de dependencias queda sin vulnerabilidades conocidas en `npm audit` (producción y árbol completo).

### Mejoras
- Los controles del carrusel de testimonios cumplen un área táctil mínima de 44 px, incluyen nombres accesibles y respetan movimiento reducido.
- La prueba de cierre del panel «Hoy» usa un evento aislado para mantener el flujo reproducible sin datos de producción.

### Corregido
- Se limpian dos incidencias de lint de la función `church-assistant`.

## [1.14.33] - 2026-10-25

### Corregido
- Se restaura la estructura de la agenda «Hoy»: vuelve a compilar y se puede cerrar con la X, al tocar fuera o con Escape.

### Rendimiento
- La PWA deja fuera del precache los módulos 3D y de estudio bíblico, y descarga y guarda estos recursos cuando se abren. El precache pasa a 4,5 MiB; los archivos grandes, como el PDF de estatutos, siguen disponibles bajo demanda.

## [1.14.32] - 2026-10-25

### Corregido
- El panel de agenda «Hoy» mantiene visible su botón de cierre en móvil, conserva el acceso desde el control lateral y se ajusta al ancho disponible.

## [1.14.31] - 2026-10-25

### Corregido
- El aviso del 65.º aniversario vuelve a mostrarse en Inicio hasta las 23:59 del 25 de octubre, hora de Ecuador; después se oculta y la página especial queda como archivo.
- La agenda «Hoy» y el asistente de la iglesia se pueden cerrar con su botón, al tocar fuera o con Escape.
- La agenda «Hoy» permanece accesible en móvil; su panel se ajusta al ancho y alto disponibles sin invadir la navegación inferior.

## [1.14.30] - 2026-10-25

### Eliminado
- Se retiró de Inicio la tarjeta temporal del 65.º aniversario para dejar despejada la navegación; la página `/aniversario-65` permanece disponible como archivo.

## [1.14.29] - 2026-10-24

### Mejorado
- El acceso a Google queda destacado al inicio de la pantalla de ingreso y es más fácil de pulsar desde móviles.
- La barra superior móvil ofrece un botón claro para ingresar y muestra la foto de Google cuando la cuenta tiene una sesión activa.
- El acceso al panel administrativo se mantiene visible en la navegación móvil para cuentas autorizadas y conserva sus permisos.

## [1.14.28] - 2026-10-24

### Mejorado
- En móvil, la barra superior se oculta al desplazarse hacia abajo y vuelve al subir; el botón de ayuda es más compacto y deja espacio libre sobre la navegación inferior.
- El pie de página se simplifica al ocultar «Explorar» y reducir sus espacios; la sección doctrinal presenta encabezado y tarjetas más compactos.
- Se añade una página de archivo para el 65.º aniversario y un aviso en Inicio que se oculta al terminar el 25 de octubre, hora de Ecuador.
- Inicio ofrece accesos directos a horarios, dirección y planificación de visita; la bienvenida 3D deja de bloquear la portada.

### Corregido
- Los eventos sin hora de finalización se agregan a Google Calendar como eventos de día completo, con la hora de inicio visible en los detalles.
## [1.14.27] - 2026-10-24

### Seguridad y administración
- El acceso a perfiles, permisos, relaciones del CRM y agenda pública queda restringido según permisos efectivos; la proyección pública omite notas y vínculos privados.
- Se retiraron políticas heredadas del censo que concedían acceso por rol y se sustituyeron por permisos efectivos de consulta y edición.

### Mejorado
- Tienda, Aula Virtual, onboarding y toolbox pueden habilitarse desde Configuración cuando estén listos para publicarse.
- La navegación y las rutas respetan los permisos del usuario y la visibilidad configurada; el calendario permite mover eventos conservando sus horarios.
## [1.14.26] - 2026-10-24

### Mejorado
- El Atlas de Génesis 2 incorpora un mapa conceptual 3D con rótulos para Tigris y Éufrates, una región posible del Edén y una nota visible sobre la identificación debatida de Pisón y Guijón.

Warning: truncated output (original token count: 12408)
Total output lines: 612

## [1.14.25] - 2026-10-24

### Mejorado
- El asistente orienta sobre culto en línea, comunidad, participación, donaciones y diezmos con enlaces a las rutas públicas vigentes; aclara el inicio de sesión cuando una acción lo requiere.
- Las preguntas institucionales reconocen más variantes sobre ubicación, visión, misión, símbolos, himno y liderazgo, y derivan al contacto cuando no hay información pública suficiente.
- Las respuestas de agenda consideran actividades vigentes y futuras, mientras que las solicitudes de apoyo emocional ofrecen una respuesta empática y recursos de ayuda verificados en Ecuador.
- Se amplían las sugerencias iniciales y los accesos rápidos, manteniendo el chat sin historial persistente.
- La biblioteca de alabanzas permite localizar canciones publicadas por título, artista o letra.

# Changelog

Todas las novedades y cambios notables de este proyecto están documentados en este archivo.
El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).
## [1.14.24] - 2026-10-24

### Mejorado
- Génesis 2 y 3 comparten una plantilla de estudio con movimientos, observaciones, preguntas, escenas ilustradas y accesos al Atlas, la Enciclopedia y la Cronología.
- Cada estudio distingue el texto bíblico, las conexiones canónicas y el contexto complementario, con fuentes y alcance editorial visibles.

## [1.14.23] - 2026-10-24

### Mejorado
- Se elimina el confeti de los saludos de cumpleaños y del acceso al panel; el onboarding queda oculto temporalmente para rediseñarlo más adelante.
- Tienda, carrito y Aula Virtual quedan ocultos en producción mientras continúan disponibles para vista previa local y administración.
- El perfil seleccionado del directorio de miembros se muestra en una capa visible sobre el panel.

## [1.14.22] - 2026-10-24

### Mejorado
- Génesis 2 ahora comparte con Génesis 3 una estructura de cuatro movimientos con referencias directas por pasaje.
- Se actualiza el rótulo del estudio de Génesis 2 y se corrige el aviso obsoleto que aún anunciaba su desarrollo como trabajo futuro.
- El flujo editorial documenta fuentes y alcance afirmación por afirmación para Génesis 2 y 3, incluida la procedencia verificable de sus imágenes y recursos externos.
- El asistente contesta preguntas sobre pastores, visión, misión, identidad Cuadrangular, símbolos, himno y ubicación con información institucional publicada.
- Las expresiones de tristeza reciben una respuesta empática; los mensajes de desesperanza o posible autolesión activan una orientación de seguridad y recursos de apoyo en Ecuador.
- Las respuestas de emergencia admiten repreguntas breves para continuar el acompañamiento inmediato y dirigir a una persona de confianza.

## [1.14.21] - 2026-10-24

### Mejorado
- El asistente responde con el resumen doctrinal publicado de la Iglesia Cuadrangular y enlaza los principios de fe; se añade esta consulta a las preguntas sugeridas y al contexto del servidor Gemini.
- La portada del chat prioriza cuatro preguntas frecuentes y despliega las demás bajo demanda para reducir el desplazamiento inicial en móvil.
- Las respuestas de agenda incluyen descripción y lugar publicados, enlazan directamente al evento y consideran actividades de varios días que siguen vigentes.
- Las repreguntas breves de día conservan el contexto de eventos u horarios; «¿Y mañana?» y «¿Y el domingo?» consultan el tipo de información que se venía hablando.
## [1.14.20] - 2026-10-24

### Añadido
- Estudio de Génesis 3 con cuatro movimientos, observaciones, lecturas relacionadas, Atlas narrativo, Enciclopedia y Cronología conectados al lector bíblico.
- Dos ilustraciones originales optimizadas y dos enlaces a videos oficiales de Proyecto Biblia.
- Guía de procedencia y flujo de investigación reutilizable para ampliar el catálogo por capítulos.

### Mejorado
- Las fichas de Génesis amplían sus referencias a Edén y la serpiente, separan el texto de interpretaciones canónicas posteriores y no asignan fechas ni coordenadas no sustentadas.

## [1.14.19] - 2026-10-24

### Mejorado
- El asistente público guía a las personas hacia podcast, alabanzas, programas, cursos y Aula Virtual mediante respuestas y accesos directos.
- Las preguntas frecuentes se muestran en una cuadrícula móvil visible; al abrir el chat se conserva el saludo en pantalla y aparecen accesos a Reservas y Tienda.
- Se afinó la detección de preguntas de ubicación para evitar confundirlas con consultas sobre podcast u otros recursos.
- Gemini recibe rutas oficiales y descripciones públicas de ministerios depuradas; el modo guiado continúa disponible si la IA no está configurada.
- El asistente consulta espacios públicos para reservas y orienta sobre el catálogo de la tienda y el muro de la comunidad, sin exponer reservas personales ni prometer disponibilidad.
- Las consultas sobre programas y episodios recientes muestran elementos publicados con su resumen, duración y acceso a la ficha correspondiente.

## [1.14.18] - 2026-10-24

### Mejorado
- La Enciclopedia de Génesis 1–2 agrupa personas, lugares y acontecimientos, con contexto desplegable, referencias y preguntas para conversar.
- La Cronología de Génesis 2 presenta la secuencia literaria del capítulo sin atribuirle fechas de calendario ni confundirla con el cierre de Génesis 1.

## [1.14.17] - 2026-10-24

### Añadido
- Estudio inicial de Génesis 2, conectado con las pestañas del capítulo y el lector bíblico compartido.
- Mapa esquemático del Edén y los cuatro ríos, con las identificaciones debatidas señaladas y sin fijar una ubicación moderna.
- Contexto sobre diversidad de especies con enlaces al estudio de 2011 y su revisión posterior.

### Mejorado
- Introducción de Génesis y guía de lectura del Pentateuco con un panorama breve de sus cinco libros.

## [1.14.16] - 2026-10-24

### Mejorado
- El Atlas de Génesis 1 incorpora un mapa geográfico contextual de los relatos patriarcales, separado con claridad de la secuencia narrativa y sin atribuir una ubicación comprobada al Edén.
- La ruta del mapa contextual abre el Atlas interactivo en el mapa de los patriarcas.
- El estudio de Génesis 1 presenta cinco videos oficiales de Proyecto Biblia con resumen, tema y duración, enlazados a su sitio de origen.
- La política de seguridad permite reproducir los videos de Mux ya usados por el sitio.

## [1.14.15] - 2026-10-24

### Mejorado
- La pestaña Biblia queda dedicada al lector compartido; el estudio de Génesis 1 vive en una pestaña propia.
- El Atlas narrativo de Génesis 1 presenta seis ilustraciones digitales específicas, escenas seleccionables, secuencia accesible y acceso al pasaje exacto de cada día.
- La guía de Génesis 1 incluye un enlace adicional a un video oficial de Proyecto Biblia; los medios siguen en su sitio de origen.

## [1.14.14] - 2026-10-24

### Añadido
- Asistente público para consultar horarios, ubicación, visitas, contacto, eventos y ministerios desde las páginas del sitio.
- Las preguntas abiertas pueden usar Gemini con horarios y eventos públicos; las consultas tienen un límite de uso y el chat no conserva el historial.

## [1.14.13] - 2026-10-24

### Corregido
- Se amplía el límite de precarga del service worker para incluir la hoja de estilos principal y permitir que la compilación de producción termine.

## [1.14.12] - 2026-10-24

### Añadido
- Catálogo de los 66 libros bíblicos, agrupados en 12 secciones, con búsqueda, contexto de cada sección, introducción a Génesis e índice de capítulos.
- Génesis 1 como estudio piloto con el lector bíblico compartido y pestañas contextuales de Biblia, Atlas, Enciclopedia y Cronología.
- Ilustraciones originales del jardín del Edén y de Adán nombrando animales, con referencias, texto alternativo y notas que las identifican como arte interpretativo.

### Mejorado
- Los capítulos se pueden abrir mediante enlaces directos y mantener su selección al recargar; las herramientas se adaptan a pantallas móviles.
- «Antes de leer» reúne la introducción del libro y el contexto de su sección.

## [1.14.11] - 2026-10-24

### Corregido
- La bienvenida del Código de las Parábolas ya no recorta el botón para entrar en móviles; la escena se ajusta al ancho disponible.
- La zona táctil de la escoba cubre su figura completa para que se pueda activar al tocar el objeto.

## [1.14.10] - 2026-10-23

### Añadido
- «El Código de las Parábolas», episodio piloto interactivo sobre la moneda perdida, con entrada desde el catálogo de juegos y ruta pública directa.

### Mejorado
- Descubrimiento de objetos mediante zonas de toque discretas y clicables, adaptadas a teclado, móvil y movimiento reducido.
- Barrido de escoba con inclinación, rebote y polvo; la moneda aparece con giro y resorte, y la lámpara parpadea suavemente.

## [1.14.9] - 2026-10-23

### Añadido
- Nuevo espacio de estudio bíblico con Atlas, Enciclopedia de lugares y Cronología conectados con el lector de `/recursos/biblia`.
- Recorrido exploratorio del Éxodo y Canaán con 14 escenas, mapa móvil accesible, referencias y preguntas de observación; el trazado se identifica como tradicional y señala lugares discutidos.
- Atlas de los viajes de Pablo con diez escalas enlazadas a Hechos 27–28 y fichas de lugares con referencias bíblicas.
- Panel de fuentes y permisos que distingue recursos en uso, referencias doctrinales, candidatas y materiales de uso condicionado.

### Accesibilidad y contenido
- Se conservan las atribuciones y licencias de las fuentes, y se aclara que el acceso gratuito no concede permiso para reutilizar contenido.
- El contenido bíblico enlaza al lector compartido en lugar de duplicar versiones; los mapas se presentan como recursos de estudio, no como reconstrucciones históricas definitivas.

### Corregido
- Se elimina del lanzamiento la ruta del juego piloto de parábolas que aún no está incluido entre los archivos publicados, evitando que interrumpa la compilación de producción.

## [1.14.8] - 2026-10-23

### Mejorado
- La sección de cifras del Inicio estrena «Cada vida cuenta», con composición editorial, iconos, tonos azul noche y dorado e invitación a conocer la iglesia.
- Los contadores aparecen de forma escalonada y una luz suave sigue el cursor; la sección se adapta a móvil, modo oscuro, teclado y movimiento reducido.

### Corregido- Los totales se muestran sin signo de incremento y las cifras por edad usan las etiquetas «Niños en comunidad» y «Jóvenes en comunidad».

## [1.14.7] - 2026-10-22

### Mejorado
- El giro 3D conserva el ángulo elegido, se desacelera con una inercia breve y reanuda suavemente la rotación automática desde esa posición.
- El encuadre permanece estable durante el giro; se elimina el efecto de «respiración» de la cámara.
- La bienvenida permite acercar y alejar con botones, rueda o pellizco, pausar el giro, volver a la vista frontal y explorar con el teclado; los controles se adaptan al móvil.

## [1.14.6] - 2026-10-22

### Mejorado
- La retícula del suelo avanza hacia el fondo en un bucle continuo durante la bienvenida 3D.
- Tres nubes se desplazan lentamente por el cielo a velocidades distintas, sin tapar la fachada; la animación se detiene al entrar y respeta la preferencia de movimiento reducido.

## [1.14.5] - 2026-10-22

### Mejorado
- La bienvenida 3D muestra la fachada de frente durante la apertura y gira después de forma gradual para facilitar su lectura.
- El encuadre se adapta al ángulo y al ancho de pantalla, con mayor presencia de la iglesia en móvil y una sombra suave de apoyo.

## [1.14.4] - 2026-10-22

### Corregido
- El ventanal central y otros paños de vidrio de la bienvenida 3D recuperan sus acabados visibles; se eliminó la transparencia total heredada de la importación.
- La luz de la escena conserva el color crema de la fachada y mejora el contraste con los ventanales azules.

## [1.14.3] - 2026-10-22

### Mejorado
- Se actualizó la identidad visual del sitio con el nuevo emblema de Iglesia Jerusalén en navegación, pie, administración, certificados, presentación y favicon.
- El pie de página usa el logo horizontal con «Posesión de Paz»; las secciones institucionales usan la variante sin lema.
- Se corrigió el tamaño y el contraste del logo del pie para que el emblema y el lema se vean completos.
- El catálogo administrativo identifica las tres variantes vigentes y conserva las anteriores como referencia.
- Se incorporaron los recursos SVG y PNG a la biblioteca de medios con su fuente, crédito y derechos registrados.

## [1.14.2] - 2026-10-21

### Mejorado
- La bienvenida 3D presenta el modelo integral más reciente de la iglesia, exportado desde el archivo maestro de Blender y comprimido para reducir la descarga inicial.
- Se ajustó la iluminación de la escena para conservar mejor el contraste de fachada, ventanas y molduras.

## [1.14.1] - 2026-10-21

### Corregido
- La verificación de correo en compras y biblioteca usa permisos de servidor limitados a identidad y confirmación. No concede lectura completa de usuarios ni acceso desde el navegador. La regresión reproduce los permisos reales de producción.

## [1.14.0] - 2026-10-21

### Añadido
- Seguimiento de invitados con clave privada guardable y vinculación a una cuenta con el mismo correo verificado.
- Mis compras reúne historial, comprobantes privados y biblioteca digital con acceso comprobado por compra.
- Enlaces compartibles de productos que conservan su ficha al recargar.

### Seguridad y operación
- Entrega digital por línea de pedido, fuente e instrucciones conservadas, auditoría de apertura y bloqueo ante cancelación o reembolso. Enlaces maestros restringidos al personal autorizado.
- Los recursos actuales se abren en Google Drive/Docs con enlaces externos persistentes. Sin correo automático ni verificación bancaria automática; ventas deshabilitadas hasta completar la preparación operativa.

## [1.13.0] - 2026-10-21

### Añadido
- Inventario central integrado en Tienda y comercio: fichas, ubicación, notas, campos adicionales, mínimos y disponibilidad por variante.
- Conteos físicos con borrador, confirmación, control de conflictos y trazabilidad; entradas/salidas con motivo, responsable y recuperación segura de reintentos.

### Seguridad
- Existencias protegidas frente a sobrescrituras del editor; movimientos de checkout y POS auditados en la misma transacción. Nuevos productos en cero, variantes conciliadas y stock heredado pendiente de conteo real. Migración y función instaladas; ventas deshabilitadas hasta completar la preparación operativa.

## [1.12.0] - 2026-10-21

### Seguridad y operación
- Checkout transaccional con cálculo de importes en servidor, reservas de 24 horas e identidad estable para reintentos.
- Comprobantes privados con lectura temporal autorizada, catálogo público sin costos internos ni enlaces maestros y acciones administrativas verificadas en servidor.
- Carrito, compras y POS adaptados al flujo seguro. Migración y función instaladas; nuevas ventas deshabilitadas hasta confirmar catálogo y conteo físico.

## [1.11.3] - 2026-10-21

### Mejorado
- Identidad dorada adaptable a modo claro y oscuro en encabezados, agenda, horarios, prédicas y perfiles de Nosotros.
- Tarjetas de eventos y horarios con fechas, etiquetas y acentos dorados coherentes con el logo.
- Referencias y lecturas bíblicas sin subrayado, con foco visible y acceso al pasaje en una pestaña nueva.
- Versículo del día, navegación de ruta y documentos institucionales con acentos editoriales coordinados.

## [1.11.2] - 2026-10-21

### Mejorado
- Encabezado móvil alineado al borde superior, sin la franja vacía antes de la navegación.
- Acceso «Buscar» integrado visualmente con los demás iconos de la barra inferior.
- Ámbitos de la historia con contenido desplegable en una sola vista a la vez.

### Seguridad
- La toolbox requiere una sesión iniciada y conserva el filtrado de herramientas según los roles autorizados; cierra las herramientas activas al cerrar sesión.

## [1.11.1] - 2026-10-21

### Seguridad
- La verificación pública de certificados conserva sus consultas mediante funciones acotadas y ya no permite leer directamente las tablas de certificados con acceso anónimo.

## [1.11.0] - 2026-10-20

### Añadido- Acceso directo desde Nosotros a la planificación de visitas y a los horarios vigentes; los horarios se obtienen de la agenda.
- Bandeja de trabajo con seguimientos y tareas del día, y calendario editorial con borradores, revisiones, programación y publicaciones.

### Mejorado
- Presentación del liderazgo con perfiles, textos alternativos, imágenes adaptables y acciones de contacto y oración; documentos institucionales con opciones claras para leer o descargar.
- Biblioteca de medios con filtros de procedencia y selector reutilizable en los editores de contenido, juegos y presentaciones.
- Panel de salud del sitio con fecha y fuente de las revisiones, y accesos a la administración de permisos.

## [1.10.1] - 2026-10-19

### Mejorado
- Hero y perfiles de liderazgo de Nosotros con tres retratos editoriales coordinados, adaptables y optimizados para web.

## [1.10.0] - 2026-10-20

### Añadido
- Galerías de fotos por departamento y ministerio, con administración para líderes autorizados y visualización en sus páginas y en la comunidad.
- Ilustraciones editoriales para personajes bíblicos y nuevos recursos visuales volumétricos para la sección de visión y misión.
- Información ampliada de los libros bíblicos, con autoría, contexto histórico, temas y línea temporal aproximada.

### Mejorado
- Biblioteca de la enciclopedia bíblica adaptable a pantallas pequeñas, con imágenes completas y fichas más informativas de personajes y lugares.
- Portada, páginas de identidad y visita, galería, tarjetas de prédicas y fondo de Alabanzas con ajustes de presentación, imágenes y navegación.
- Controles de programas públicos para separar la lectura publicada de las comprobaciones privadas de administración.
- Experiencia de los juegos bíblicos y sus controles de teclado.

## [1.9.0] - 2026-10-19

### Añadido
- Memorama Bíblico con 4, 6 u 8 parejas, modo individual o por turnos para 2–4 personas, imágenes dobles, explicación, referencia y pregunta de repaso al encontrar una pareja.
- Nuevas asociaciones ilustradas de objetos y relatos bíblicos, junto con más personajes, preguntas y opciones para renovar las partidas.
- Lectura emergente reutilizable de referencias bíblicas, con acceso directo al pasaje en una nueva pestaña.
- Teclas A–D e Intro en Biblionario, Mayús + Intro para avanzar en los cuatro juegos y escritura de letras con teclado en Adivina la palabra.
- Retratos de personajes al revelar respuestas, nuevas portadas y herramientas de administración para completar, previsualizar y publicar contenido de Memorama.

### Mejorado
- Catálogo unificado y responsive de cuatro juegos; el antiguo Ahorcado ahora se presenta como «Adivina la palabra» sin romper su dirección anterior.
- Respuesta inmediata y accesible al confirmar preguntas de Biblionario, con estados claros de acierto y error.
- Orden aleatorio de preguntas, palabras, personajes y parejas que reduce repeticiones consecutivas.

## [1.8.2] - 2026-10-16

### Corregido
- Modelo 3D del templo reconstruido con geometría propia, sin pegar una imagen de fachada ni duplicar el cerramiento. Incluye el cuerpo central proyectado, un solo portón frontal y corredores laterales; el menú y la experiencia de entrada se conservan.

## [1.8.1] - 2026-10-16

### Mejorado
- Bienvenida minimalista con la iglesia completa, giro automático de 360°, arrastre libre y un único botón «Entrar».
- Transición que contrae la escena a un objeto lateral y revela el Inicio existente; el scroll mueve el modelo según dirección y velocidad.
- Encuadre adaptable y círculo lateral más discreto en móvil, con repetición, Escape y alternativas sin animación o WebGL.

## [1.8.0] - 2026-10-16

### Añadido
- Bienvenida 3D opcional en Inicio: templo visual inspirado en la fachada de Jerusalén, descenso y giro con scroll, acercamiento al entrar y acceso al Inicio existente.
- Atajos para saltar y repetir la bienvenida, con alternativa estática para movimiento reducido o falta de WebGL.

### Mejorado
- Carga diferida del motor 3D para que las visitas posteriores mantengan ligero el Inicio habitual.

## [1.7.0] - 2026-10-13

### Añadido
- Inicio con pendientes por permiso, revisiones y solicitudes propias; seguimiento de visitas con responsable, etapa, recordatorio interno y auditoría.
- Recuperación automática temporal de páginas/lecturas, comparación e historial de secciones, conflictos y avisos al salir, incluido Atrás/Adelante.
- Medios con créditos, derechos, fuente, texto alternativo, detección SHA-256 de duplicados y optimización opcional a WebP.
- Salud manual del sitio en Contenido: HTTPS/referencias internas, anuncios vencidos, errores de renderizado locales y revisión de seguridad fechada.

### Seguridad
- Vista store_orders respeta RLS; cinco funciones fijan search_path; triggers sin exposición RPC.
- CRM, registros de automatización, páginas, catálogo y almacenamiento respetan permisos; restricciones individuales prevalecen sobre permisos heredados.
- Registro con mínimo 12 caracteres y comprobación de filtraciones mediante prefijo de huella. Protección nativa de Auth pendiente de sesión del dashboard; no se declara activada.

### Mejorado
- Accesos móviles a comunicaciones/contenido, etapas sin arrastrar, notas opcionales plegables, controles táctiles y fechas locales de anuncios.
- Guardar/reordenar no sobrescribe versiones ajenas; retirar un recurso del catálogo conserva su original y sus enlaces.

## [1.6.1] - 2026-10-12

### Corregido
- Retirada la reseña educativa y su referencia a UTPL de la historia de la iglesia, por corrección del usuario sobre su pertinencia.
- Borrador activo y versión pública corregidos sin alterar los demás capítulos; prueba de regresión del alcance institucional.

---

## [1.6.0] - 2026-10-12

### Añadido
- Recorrido de cinco lecturas con progreso opcional guardado en el dispositivo, preguntas de comprensión y explicación de respuestas.
- Editor de lecturas en Contenido/Páginas con bloques compartidos, fuentes, vista previa, notas privadas, borradores, revisión pastoral, publicación y recuperación de versiones.
- Snapshots públicos separados de borradores/historial, permisos en Supabase, publicación atómica y control de conflictos entre editores.
- Interpretación del Himno Cuadrangular de ICC SUR Ibagué en YouTube, con carga voluntaria del reproductor, crédito y enlace original.
- Reseña local del servicio educativo respaldada por la investigación de Isabel M. Ávila Burbano en UTPL, sin confundir fechas escolares y fundación de la congregación.

### Mejorado
- Sitemap incluye las cinco lecturas y se elimina el canonical fijo de Inicio; se conserva el canonical dinámico existente del layout.
- Lecturas con imágenes originales optimizadas, estimación de lectura y firma/fecha de revisión solo cuando existe una revisión registrada.
- Pruebas del recorrido, progreso, metadatos, derechos de edición, conflictos y publicación; notas de autorización de audio permanecen privadas.
---

## [1.5.1] - 2026-10-12

### Corregido
- Accesos de la presentación principal de Nosotros apuntan al nuevo recorrido de aprendizaje.
- Verificación de todos los enlaces internos de la portada para detectar destinos eliminados.

---

## [1.5.0] - 2026-10-12

### Añadido
- Cinco lecturas públicas: Origen Cuadrangular, Nuestra doctrina, Símbolos y bandera, Nuestra historia y Nuestro himno.
- Referencias bíblica…408 tokens truncated…l elemento de la cola solo se elimina después de que **todas** las operaciones hayan sido exitosas. Antes, si la conexión se cortaba entre el DELETE y el INSERT de relaciones, los datos quedaban en estado huérfano (emails borrados, sin remplazarlos).
- **`useAuthStore.ts` — Listeners zombi en logout**: `logout()` ahora llama `subscription.unsubscribe()` y resetea `_authInitialized` antes de ejecutar `supabase.auth.signOut()`. Esto previene que el listener `onAuthStateChange` sea notificado del evento `SIGNED_OUT` durante el cierre de sesión intencional del usuario, eliminando el ciclo redundante de limpieza de estado.
- **`useAuthStore.ts` — Duplicación de `logout`/`signOut`**: `signOut` ahora es un alias que delega a `logout`, eliminando la duplicación de código. Se centralizó el estado de limpieza en `SESSION_CLEARED_STATE`.
- **`searchIndexService.ts` — Parser de referencias bíblicas incompleto**: El mapa `BIBLE_BOOKS_MAP` fue extendido de 35 a 66 libros (cobertura completa del canon bíblico). Se añadieron los libros faltantes del Antiguo Testamento (1-2 Crónicas, Esdras, Nehemías, Ester, Job, Cantares, Lamentaciones, Ezequiel, los 12 profetas menores) y Nuevo Testamento (Tito, Filemón, 2-3 Juan, Judas). El algoritmo de matching fue refactorizado para usar búsqueda exacta por clave normalizada (sin tildes) en primer lugar y fallback de prefijo solo cuando el alias tiene ≥ 3 caracteres, eliminando los falsos positivos del `alias.startsWith(rawBook) || rawBook.startsWith(alias)` bidireccional.

## [1.4.4] - 2026-09-28


### Mejorado (Changed) & Optimizado (Performance)
- **Eliminación de Carrera y Duplicación en Autenticación (`authService.ts`)**:
  - **Deduplicación en Vuelo (*In-Flight Deduplication*)**: Implementado mapa de promesas concurrentes en `fetchOrCreateProfile` para evitar que `getSession()` y el listener `onAuthStateChange('INITIAL_SESSION')` disparen consultas paralelas idénticas a Supabase en el arranque de la app.
  - **Tolerancia a Fallos en Permisos**: Si la consulta a `role_permissions` o `access_roles` experimenta micro-cortes, el sistema aplica `defaultFallbackPermissions` de forma segura en lugar de forzar un cierre de sesión abrupto.
- **Optimización de Navegación Pública y Reducción de Consultas (`PublicLayout.tsx`, `Navigation.tsx`, `useMenuStore.ts`, `menuService.ts`)**:
  - **Eliminación de Desmontaje Forzado**: Retirada la propiedad destructiva `key={location.pathname}` en `<Navigation />` dentro de `PublicLayout.tsx` y en `<motion.nav>` de `Navigation.tsx`. La barra de navegación se mantiene viva entre rutas sin reinicios visuales bruscos ni descarte de listeners.
  - **Caché Inteligente con TTL**: Incorporado control de frescura de 10 minutos en `useMenuStore` y `menuService`, eliminando el 100% de consultas repetitivas a `public_menu_items` cada vez que el usuario navega entre páginas públicas.
  - **Invalidación Proactiva**: El catálogo se refresca automáticamente cuando los administradores agregan, editan, reordenan o eliminan enlaces del menú.
- **Sincronización Offline First No Destructiva (`syncPull.ts`)**:
  - **Preservación de Mutaciones Locales**: El proceso de pull ahora consulta previamente la cola `sync_queue` para proteger y no sobreescribir modificaciones de miembros, horarios o notas pendientes de sincronización.
  - **Reemplazo de `.clear()` por Merge Seguro**: Se sustituyó el vaciado destructivo de las tablas IndexedDB por un guardado incremental no bloqueante, protegiendo los datos locales ante fallos de red durante el ciclo de sincronización.

---

## [1.4.3] - 2026-09-25

### Corregido (Fixed)
- **Corrección de Recorte Tipográfico y Elementos Ocultos en Secciones Hero**:
  - **Recorte de "propósito." (`PremiumBibleHero.tsx`)**: Se incrementó la altura de línea de `leading-[.88]` a `leading-[0.96]` y se añadió `inline-block` con margen y relleno de seguridad (`pb-2.5 pt-1 pr-2`) para evitar que el gradiente con `bg-clip-text` recorte la tilde de la "ó" y los trazos descendentes.
  - **Superposición de "Palabra viva" (`PremiumBibleHero.tsx`)**: Se reubicó la insignia flotante "Pasaje actual" de `top-[9%]` a `top-[26%]`, eliminando la colisión que tapaba la etiqueta "Palabra viva" en la tarjeta de estudio bíblico.
  - **Truncamiento de Texto en Tarjeta de Estudio**: Se amplió el ancho del badge inferior de `15rem` a `17.5rem` / `19rem` y se retiró el `truncate`, mostrando completo el mensaje *"Busca, guarda y vuelve a encontrar"*.
  - **Elemento Oculto "Descubre nuestra semana" (`PremiumHeroVisual.tsx` & `BentoGridSection.tsx`)**:
    - Se rediseñó el indicador ancla inferior como una cápsula de cristal flotante (*glass pill badge*) con microinteracción de pulso e icono direccional.
    - Se ajustó el margen negativo de la sección bento grid de `-mt-12` a `-mt-5` y la separación inferior del hero, eliminando la superposición donde la tarjeta de sermón cubría y ocultaba el texto "Descubre nuestra semana".

---
## [1.14.36] - 2026-10-25

### Seguridad
- Las vistas públicas de la tienda aplican los permisos de quien consulta; el catálogo muestra únicamente productos activos y variantes de productos publicados.
- Los intentos de acceso a páginas ministeriales y documentos editoriales protegidos se limitan por dirección de origen seudonimizada y recurso. El registro permanece privado.
- Se desactiva el RPC de verificación estudiantil por identificador, que ya no forma parte de las rutas de la aplicación.

### Pruebas
- Playwright usa un proyecto Supabase ficticio y respuestas de prueba para contenido público; los escenarios de tienda habilitan la función solo dentro de su fixture.
- La suite E2E predeterminada queda en Chromium, único navegador que inicia correctamente en este Windows.

---
## [1.14.37] - 2026-10-25

### Seguridad
- El catálogo, las opciones de compra y el retiro dejan de ser accesibles para visitantes mientras la tienda pública esté oculta; las personas autorizadas conservan la gestión desde el panel.
## [1.14.129] - 2027-01-01

### Mejorado
- El recorrido en primera persona se integra en la bienvenida y se abre desde el mapa sin un segundo diálogo.
- Las puertas del salón infantil y secretaría cuentan con apertura, cierre y descansos virtuales protegidos.
- Se ajustaron las rejas de fachada y los herrajes de los baños. Se amplió la verificación de cruces y colisiones.
- Los descansos de las dos puertas son reconstrucciones provisionales. Las fotos disponibles no muestran su lado opuesto.
