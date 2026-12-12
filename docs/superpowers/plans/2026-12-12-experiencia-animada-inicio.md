# Plan — experiencia animada de Iglesia Jerusalén

Fecha: 12 de diciembre de 2026. Estado: muestra local en desarrollo, sin publicar.

## Objetivo y límites
Crear una portada expresiva, legible y fluida, que conserve la identidad Cuadrangular, contenido administrado y recorridos existentes. Mantener la bienvenida 3D fuera de móviles y desmontarla al cerrarse. No modificar datos remotos ni publicar; las imágenes definitivas de eventos están pendientes del usuario.

## Etapas de implementación
1. Inventariar identidad, arquitectura, cambios locales y componentes existentes; contrastar patrones en la colección local, OriginKit, 21st.dev y catálogos adecuados, revisando procedencia y licencias antes de copiar código.
2. Crear primitivas reutilizables para títulos y apariciones: texto semántico íntegro, animación decorativa sin duplicación para lectores de pantalla, parámetros coherentes y alternativa de movimiento reducido.
3. Afinar portada, símbolos y cursor: entradas escalonadas, transiciones y seguimiento discreto sin sustituir el puntero; evitar trabajo continuo innecesario y mantener usable la navegación por teclado y tacto.
4. Articular viaje de la fe, versículo, reuniones y eventos con jerarquía, imágenes existentes verificables, transiciones y tarjetas adaptables. Preservar textos, contenidos dinámicos, enlaces, estados de carga y errores. Añadir controles de pausa al movimiento continuo relevante.
5. Revisar otras secciones de la portada, priorizando componentes compartidos que puedan mejorar coherencia sin reescribir módulos ni añadir dependencias redundantes.
6. Verificar escritorio y móvil, claro y oscuro, movimiento reducido, teclado, desbordamiento y cierre del 3D; ejecutar lint, pruebas, compilación y pruebas e2e pertinentes. Registrar límites concretos y comparar rendimiento cuando se cambien activos o dependencias.
7. Entregar una URL local y estado del trabajo; registrar decisiones verificadas en Obsidian. La publicación y los recursos de eventos se tratan en una etapa posterior por indicación del usuario.

## Criterios de aceptación
- Texto legible y sin superposiciones a anchos móviles y escritorio; navegación y controles operables.
- El movimiento no bloquea contenido ni interacciones; hay alternativas para movimiento reducido y pausa cuando corresponde.
- 3D ausente en móviles y desmontado al cerrar en escritorio.
- La fuente de datos y los enlaces se conservan; no se presentan recursos editoriales como fotografías de la iglesia.
- Sin nuevas dependencias o código copiado sin revisar su licencia y compatibilidad.
- Resultado visible en local, con pruebas y limitaciones informadas; ninguna publicación.

## Hoja de ruta ampliada — experiencia completa

### A. Identidad y sistema visual
- Mantener logotipos oficiales, símbolos y colores Cuadrangulares. Auditar su uso y contraste sin inventar identidad o imágenes documentales.
- Normalizar jerarquía de títulos, subtítulos, superficies, bordes, sombras, botones, estados y densidad entre secciones. Usar tokens existentes cuando correspondan y documentar excepciones.
- Crear una biblioteca pequeña de piezas editables; cada patrón debe definir variaciones, contenido extenso, estados de carga/error/vacío, teclado, contraste y móvil.

### B. Dirección de movimiento
- Diseñar tres intensidades: entrada de sección breve; transición de interacción inmediata; efecto ambiental de baja intensidad. Unificar duración y curva por tipo, sin hacer esperar al usuario.
- Encabezados con revelación por palabras, texto accesible completo y sin separar palabras visualmente en móviles. Las citas largas conservan lectura estable.
- Para carriles continuos: contenido accesible una sola vez, control de pausa, sin enlaces duplicados y con versión estática al reducir movimiento.
- Animar solo lo visible y detener cálculos al quedar inactivo; evitar dependencias pesadas para microinteracciones. Probar hardware modesto y conexiones lentas.

### C. Puntero y gestos
- Mostrar una punta precisa y halo de seguimiento en escritorio con ratón; distinguir interacción y pulsación. No cambiar el punto real de clic.
- Restituir controles nativos sobre edición de texto, selectores, canvas y dispositivos de entrada incompatibles; retirar el efecto con movimiento reducido o al salir de la ventana. La navegación con teclado siempre conserva foco visible.
- Comprobar transiciones entre enlaces, campos, escena 3D y diálogos; revisar precisión, contraste claro/oscuro, latencia y limpieza al salir de la página.

### D. Recorrido de la portada
1. **Entrada:** asegurar que la portada explique iglesia, lugar y acción principal; animar tipografía y fachada sin retrasar lectura ni carga.
2. **Doctrina:** preservar cruz, paloma, copa y corona; tarjetas y pasajes con foco visible, orden claro y presentación coherente en cuatro columnas o una columna.
3. **Viaje de la fe:** cuatro capítulos con navegación visual y transiciones a medida; fotos ilustrativas identificables como tales, sin convertir material de archivo en evidencia institucional.
4. **Versículo:** jerarquía editorial, cambio de verso legible, fuente bíblica funcional, copiar con estado real de éxito/error y alternativa de movimiento reducido.
5. **Reuniones:** destacar días y horarios con datos reales; manejar contenido largo, vacío y error sin ocultarlo; contrastes específicos en ambos temas.
6. **Eventos:** tarjetas con portadas reales solo cuando existan, alternativa gráfica y vínculos válidos. Integrar imágenes que entregue Nicola en una fase posterior.
7. **Prédicas y galería:** transiciones, contenido y carga diferida; controles accesibles y un diseño que admita distintas longitudes e imágenes.
8. **Donaciones, testimonios y cierre:** conservar fuentes y acciones existentes; revisar procedencia de testimonios y evitar inventar historias; asegurar contraste y lectura.

### E. Calidad y aceptación
- Matriz: 320, 390, 768, 1024 y 1440 px; claro/oscuro; ratón/tacto/teclado; movimiento normal/reducido; estados de carga/vacío/error; contenido largo y fallos de medios.
- Pruebas automatizadas significativas para entrada, puntero, pausa, ausencia de 3D en móvil y cierre en escritorio. Complementar con inspección visual y consola; pruebas no equivalen a garantía total.
- Ejecutar lint, pruebas unitarias, compilación y pruebas de navegador pertinentes; registrar fallos preexistentes y herramientas no disponibles. Medir tamaño y experiencia antes de introducir activos o librerías adicionales.
- Mantener el prototipo en local y preservar cambios anteriores. No desplegar ni modificar servicios remotos; documentar progresos, fuentes y lo pendiente en Obsidian.

### Estado de esta ampliación
En curso: puntero personalizado, revisión de componentes locales, transición de predicaciones y cierre. El resto de la hoja de ruta incluye trabajo pendiente; no debe interpretarse como completado ni aprobado para publicación.

### Ajuste solicitado: React Bits y Magic UI
- Incorporar Smooth Cursor de Magic UI con su movimiento físico y rotación, adaptando la dependencia instalada y preservando interacción nativa en edición, lienzos, táctil y movimiento reducido. Sustituye la propuesta anterior de mantener siempre el puntero original por la petición posterior expresa de Nicola.
- Integrar componentes de React Bits en el recorrido, con procedencia y condiciones de licencia en los archivos y/o avisos pertinentes. Priorizar componentes que no oculten contenido de manera permanente y comprobar cada adaptación en el sitio.
- Validar el resultado en la muestra local; no desplegar.
