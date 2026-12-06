# Diseño: diez componentes reutilizables para Iglesia Jerusalén

## Objetivo

Integrar diez componentes seleccionados de la colección local en las páginas públicas de Iglesia Jerusalén con el menor retrabajo razonable. Cada pieza vivirá en una ubicación compartida y recibirá props/contenido de sus consumidores; no se crearán copias por página. Se conservarán las fuentes dinámicas y la identidad azul/dorado, Playfair Display e Inter.

## Contexto comprobado

- Aplicación Vite, React 19, TypeScript, Tailwind CSS 4, Framer Motion y React Router. `framer-motion`, `canvas-confetti`, `lucide-react` y `cn` ya existen.
- La portada ya compone secciones de bienvenida, agenda, predicaciones, eventos, galería y métricas; `BentoGridSection` y `AnimatedCounter` son implementaciones propias existentes.
- `/nosotros` contiene liderazgo; `/ministerios`, `/programas`, `/eventos`, `/predicas`, `/visita` y `/contacto` ya tienen flujos apropiados para algunos componentes.
- Las páginas consumen datos editoriales y públicos existentes. No se deben reemplazar con valores de muestra, testimonios ficticios, estadísticas inferidas ni contenido que no esté publicado.
- El catálogo local ya tiene copias de NumberTicker, Marquee y Bento Grid. Magic UI MCP y los archivos originales de la colección dieron candidatos para esta selección. No se encontró un MCP conectado para los otros catálogos nombrados en las instrucciones del proyecto; antes del código se revisará documentación oficial solo si el componente local exige una primitiva alternativa.

## Diseño de integración

| Pieza de la colección | Componente compartido | Ubicación/consumidores iniciales |
|---|---|---|
| Hero Video Dialog | `src/components/ui/magicui/hero-video-dialog.tsx` | La misma pieza se ofrece en la predicación destacada de `SermonsSection` (portada) y `PremiumSermonsHero` (`Sermons.tsx`); si falta una URL válida, no muestra acción de video. |
| Progressive Blur | `src/components/ui/magicui/progressive-blur.tsx` | Señalar visualmente los bordes de la tira horizontal desplazable de filtros de tipo en `ProgramsOverview.tsx`; ampliar el patrón original para soportar eje horizontal y no cubrir foco/controles. |
| Avatar Circles | `src/components/ui/magicui/avatar-circles.tsx` | En `About.tsx`, fila compacta suplementaria que enlaza a las fichas completas de liderazgo; no reemplaza biografías, roles ni perfiles. |
| Aurora Text | `src/components/ui/magicui/aurora-text.tsx` | Acentuar una frase corta del H1 en `HeroSection.tsx`; sin cambiar mensaje o contraste del hero. |
| Marquee | Reutilizar `src/components/ui/magicui/marquee.tsx` | Tira de nombres de programas/ministerios publicados en `ProgramsOverview.tsx` y `MinistriesOverview.tsx`, con movimiento reducido y pausa/fallback estático. |
| Animated List | `src/components/ui/magicui/animated-list.tsx` | Misma pieza en Home `EventsSection` y solo en la vista lista de `Events.tsx` para presentar próximos eventos activos; calendario mensual, filtros, selección/modal y estados de carga/vacío/error se conservan. |
| Bento Grid | Reutilizar `src/components/ui/magicui/bento-grid.tsx` | Ajustar `BentoGridSection.tsx` de Home, preservando accesos vigentes a predicación destacada y siguiente evento; no agregar una segunda cuadrícula. |
| Number Ticker | Reutilizar `src/components/ui/magicui/number-ticker.tsx` | Dentro del wrapper existente `AnimatedCounter` en `StatsSection.tsx`, conectado a métricas reales, conservando formato `es-EC`, fallback, lector de pantalla y reduced motion; proteger usos actuales de LMS/dashboard. |
| Confetti | `src/components/ui/magicui/confetti.tsx` | Celebración no bloqueante después de éxito confirmado en `Contact.tsx` y el formulario de visita en `PlanYourVisit.tsx`; nunca al enviar sin éxito. |
| Magic Card | `src/components/ui/magicui/magic-card.tsx` | Envoltura visual compartida para tarjetas de `ProgramsOverview.tsx` y `MinistriesOverview.tsx`, sin sustituir sus links ni estados táctiles/foco. |

La lista es un mapa inicial de consumidores, no una restricción artificial: cuando el patrón ya aparece en otra ruta, se importa la misma pieza compartida y se le pasan datos/etiquetas específicos. Cada sección podrá seguir componiendo sus propios elementos; no se centralizarán datos que hoy pertenecen a sus hooks o fuentes públicas.

## `design_plan`

- **Pantallas:** Inicio, Nosotros, Ministerios, Programas, Eventos, Predicaciones, Contacto y Planifica tu visita.
- **Sistema:** React + Tailwind CSS ya presentes; componentes compartidos en `src/components/ui/magicui/`, usos en las features/rutas existentes.
- **Objetivo visual:** sumar motion/gestos discretos sin desplazar el azul institucional y el dorado selectivo; mantener títulos Playfair Display e Inter.
- **Interacciones:** abrir/cerrar el video con teclado y Escape; desplazar filtros sin perder foco; pausar animaciones al reducir movimiento; respetar éxito/error de los formularios; mantener links/tarjetas operables con teclado y táctil.
- **Datos:** usar únicamente eventos, programas, ministerios, liderazgo, métricas y predicaciones disponibles en sus fuentes actuales.
- **Criterio:** cada patrón tiene una implementación común; las rutas invocan la misma API con sus datos y textos propios. No duplicar fuentes de datos o componentes por página.

## Restricciones de implementación

- Copiar/adaptar solo archivos pertinentes de la colección local; no modificar esa biblioteca fuente ni traer `App.tsx`/hojas globales completas.
- Conservar atribución y licencia MIT de Magic UI en los archivos que correspondan. No usar piezas OriginKit con redistribución restringida.
- Mantener imports compatibles con Vite/React/TypeScript del proyecto. No instalar dependencias nuevas: se evaluará adaptar cualquier uso de `motion` a `framer-motion` ya instalado y usar `canvas-confetti` existente.
- El número animado ya tiene consumidores además de Inicio: cualquier ajuste a NumberTicker debe ser retrocompatible y mantener el wrapper accesible/formateado de `AnimatedCounter`.
- Soportar teclado, foco visible, pantallas estrechas, tema claro/oscuro y `prefers-reduced-motion`. El movimiento decorativo no puede ocultar contenido ni controlar la navegación.
- Para Progressive Blur, el área de filtros conserva el scroll horizontal nativo; las máscaras son decorativas, no interceptan taps ni foco y se desactivan con movimiento reducido si aportan movimiento.
- Respetar alt text, semántica, carga diferida y prioridad del LCP existente. Confetti requiere éxito real de la acción; los números y avatares requieren fuentes existentes.
- Actualizar `context.md` y `CHANGELOG.md` con evidencia real. No cambiar Supabase schema/datos de negocio ni `LOCAL/`; el registro de release solo toca las tablas `changelog_versiones` y `changelog_cambios`. La publicación del código sí está autorizada por el mensaje del usuario «publica todo».

## Criterios de aceptación

1. Hay una definición compartida por patrón y se importa desde todos sus consumidores previstos; no hay copias por página.
2. Las diez piezas tienen al menos un uso real en la web pública y el contenido proviene de la ruta/fuente existente.
3. Se mantienen los estados de carga/error/vacío, navegación existente y mensaje de éxito real.
4. La integración no añade dependencias ni expone contenido de muestra.
5. TypeScript/build y revisión visual responsiva y accesible pueden completarse en local sin tocar el checkout original ni servicios externos.

## Revisión

Foco de revisión: reuso real; solapamiento con componentes existentes; fuentes/verdad del contenido; accesibilidad y reduced motion; límites de carga; licencia/procedencia; y que las interacciones mantengan el comportamiento original.
