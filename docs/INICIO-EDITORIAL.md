# Inicio de Jerusalén · criterio de diseño

La portada repetía horarios y bienvenida en varios controles. Priorizamos la orientación de quien llega por primera vez. El contraste insuficiente de la fecha y el movimiento decorativo son problemas independientes.

## Encargo reformulado

Rediseña Inicio para que una persona que nunca ha visitado la iglesia encuentre cómo llegar, cuándo acudir y qué esperar. Conserva la transmisión en vivo, los bloques administrados y la identificación de las visualizaciones. Usa una portada editorial con animaciones breves, enlaces directos y un módulo de agenda. Evalúa móvil, teclado, contraste, estados sin datos y preferencias de movimiento antes de publicar.

## Vocabulario para pedir ajustes

En orden de impacto, siguiendo los criterios de [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

1. Propósito del enlace (2.4.4) permite anticipar el destino. Pide verbos concretos para visita y horarios.
2. Contraste mínimo (1.4.3) mide la diferencia de luminancia. Pide 4,5 a 1 en texto pequeño de las fechas.
3. Reajuste del contenido (1.4.10) permite leer en pantalla estrecha. Pide apilar acciones a 320 px sin desplazamiento lateral.
4. Información y relaciones (1.3.1) conserva la estructura al usar un lector. Pide agrupar las tarjetas bajo un encabezado común.
5. Foco visible (2.4.7) identifica el control activo. Pide recorrer los accesos con Tab.
6. Tamaño del objetivo (2.5.8) delimita el área pulsable. Pide al menos 44 px de altura como meta propia para los botones.
7. Texto alternativo (1.1.1) comunica el contenido visual. Pide identificar el render de fachada.
8. Animación por interacciones (2.3.3) permite desactivar movimiento no esencial. Pide respetar [movimiento reducido](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).

Del diseño editorial tomamos la jerarquía de titular y bajada. En la web la composición debe admitir textos variables. De la señalética tomamos la orientación por destinos. Un enlace también debe entenderse fuera de contexto. Revisar la legibilidad cuando cambie la portada administrada y la disponibilidad real de los horarios.
