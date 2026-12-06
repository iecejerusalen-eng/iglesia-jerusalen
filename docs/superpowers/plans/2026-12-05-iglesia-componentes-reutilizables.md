# Plan: diez componentes reutilizables para Iglesia Jerusalén

## Goal

Integrar los diez componentes de la lista aceptada del catálogo local en las páginas públicas de Iglesia Jerusalén, como componentes compartidos que puedan invocarse desde más de una ruta cuando corresponda. Dejar la experiencia funcional y revisable localmente, conservando los datos y la identidad del proyecto.

## Architecture

- Mantener componentes visuales comunes bajo `src/components/ui/magicui/`; compartir por imports y props, no copiar markup en cada página.
- Mantener carga y reglas de negocio en los módulos existentes (`useHomeData`, páginas públicas y handlers de formularios). Los componentes nuevos solo presentan los datos que reciben.
- Reutilizar `BentoGrid`, `Marquee` y `NumberTicker` que ya existen y corregir/adaptar solo lo que haga falta en su API, estilo y accesibilidad. Evitar construir una segunda galería de atajos o un segundo sistema de métricas.
- Implementar las otras piezas seleccionadas en archivos pequeños: `hero-video-dialog.tsx`, `progressive-blur.tsx`, `avatar-circles.tsx`, `aurora-text.tsx`, `animated-list.tsx`, `confetti.tsx`, `magic-card.tsx`.
- Mantener React/Tailwind/Framer Motion actuales y la dependencia `canvas-confetti` existente; sin paquetes nuevos.

## Tech Stack

Vite, React 19, TypeScript estricto, Tailwind CSS 4, Framer Motion 12, React Router 7, lucide-react, `canvas-confetti` y utilitario `cn` existente.

## Spec

Seguir [el diseño aprobado](../specs/2026-12-05-iglesia-componentes-reutilizables-design.md). Componentes y colocación:

1. `HeroVideoDialog`: predicación destacada, compartido entre Home `SermonsSection` y `PremiumSermonsHero` de `/predicas`.
2. `ProgressiveBlur`: bordes decorativos de la tira horizontal de filtros de tipo en `/programas`.
3. `AvatarCircles`: fila compacta suplementaria en Liderazgo de `/nosotros`, enlaza a fichas completas que permanecen intactas.
4. `AuroraText`: énfasis corto en el H1 del hero de Home.
5. `Marquee`: programas y ministerios activos en sus vistas respectivas, con alternativa estática por reduced motion.
6. `AnimatedList`: próximos eventos en Home y la vista lista de `/eventos`; el calendario mensual y el detalle siguen intactos.
7. `BentoGrid`: reemplazar/adaptar el contenido de la cuadrícula actual de Home, sin duplicarla.
8. `NumberTicker`: dentro de `AnimatedCounter` en las métricas de Home; mantener API compartida, formato/localización y valor textual accesible para Inicio, LMS y dashboard.
9. `Confetti`: solo cuando el envío de Contacto o Planifica tu visita confirma éxito.
10. `MagicCard`: mismo envoltorio para tarjetas de programas y ministerios.

## Global Constraints

- Antes de editar UI: confirmar ramas/worktree limpio y revisar código y API local exacta de cada fuente; conservar checkout original con cambios sin commit intacto.
- Copiar únicamente los archivos/código necesarios desde `D:\COMPONENTES`; no modificar la biblioteca fuente, no copiar apps completas ni exportar contenido desde `LOCAL/`.
- Conservar licencia/atribución MIT de Magic UI. Excluir OriginKit sujeto a restricción de redistribución.
- Mantener textos y datos actuales como origen de verdad; sin estadísticas, liderazgo, eventos, programas o testimonios inventados.
- Preservar semántica, links y handlers; teclado/foco, tap, contraste, modo oscuro, móvil, reduced motion, carga y estados existentes.
- No cambiar Supabase schema/permisos/migraciones ni datos de negocio. Por instrucción explícita «publica todo», sí preparar el release coordinado en `CHANGELOG.md` y las tablas `changelog_versiones`/`changelog_cambios`, publicar el sitio en su Vercel conectado y enviar/combinar el cambio en el repo correspondiente cuando sus permisos y checks lo permitan.
- No exponer credenciales. Si una integración reporta acceso denegado, verificar el proyecto/cuenta correspondiente; no alternar a otra cuenta ni simular un despliegue.
- Agregar una nota concisa a `context.md` con evidencia real después de revisar los cambios.

## Review Focus

Verificar que cada pieza sea compartida donde se reutiliza; que sus props no filtren supuestos de una ruta; que la interacción siga siendo accesible sin animación; que el hero conserve su LCP; que la agenda preserve sus estados; que el confetti ocurra solo con éxito confirmado; que los contadores no oculten su valor real; y que las tarjetas mantengan links/click/foco originales.

## Tareas

### 1. Confirmación y preparación

- [ ] Revisar status/branch del worktree aislado y fijar rutas públicas/componentes antes de editar (limpio salvo estos documentos del plan/diseño).
- [ ] Contrastar API, ejemplo, licencia y procedencia de cada archivo candidato de la colección. Confirmar las versiones de Motion, Tailwind, `canvas-confetti` y sus límites reducidos con el código del repo.
- [ ] Comprobar a nivel de fuente el mensaje actual de formularios y eventos para definir éxito sin modificar su contrato.

### 2. Componentes compartidos

- [ ] Adaptar y atribuir las siete piezas aún no presentes (dialog video, blur, avatares, texto aurora, lista animada, confetti, magic card) a TypeScript/React/Tailwind existentes.
- [ ] Revisar accesibilidad y reduced motion de `Marquee`, `NumberTicker` y `BentoGrid`; ajustar la propia pieza compartida cuando haga falta.
- [ ] Mantener las APIs mínimas, datos como props, fallback estático y semántica/estado de valor accesible.

### 3. Consumidores públicos

- [ ] Hero de Home: acento tipográfico; invocar el mismo dialog para la prédica destacada desde `SermonsSection` cuando haya un video publicado.
- [ ] Predicaciones: invocar ese dialog desde `PremiumSermonsHero` para la prédica destacada.
- [ ] Agenda: compartir `AnimatedList` entre portada y la vista lista de `/eventos`, sin reemplazar calendario, filtros, selección, detalle modal ni estados de error/carga/vacío.
- [ ] Programas y ministerios: usar Marquee y Magic Card en sus listas/tarjetas actuales; aplicar Progressive Blur a los bordes de los filtros desplazables de Programas, manteniendo scroll nativo, foco y visibilidad de controles.
- [ ] Nosotros: añadir Avatar Circles como resumen navegable a las fichas completas del liderazgo publicado.
- [ ] Inicio: reutilizar BentoGrid sin alterar el resumen de predicación/evento; usar NumberTicker dentro del wrapper existente AnimatedCounter, manteniendo consumidores LMS/dashboard.
- [ ] Contacto y visita: conectar Confetti exclusivamente al callback de envío confirmado.

### 4. Cierre técnico y evidencia

- [ ] Revisar diff completo y licencia, imports, tipos, fuentes de datos, tamaño y duplicación.
- [ ] Correr lint y build de producción; no tocar servicios remotos. Las pruebas automáticas se dejan fuera de esta ejecución del plan.
- [ ] Revisar en navegador local las rutas tocadas en escritorio y móvil, teclado/foco, tema oscuro y prefers-reduced-motion; capturar fallos y corregirlos antes de cerrar.
- [ ] Actualizar `context.md` con las ubicaciones y evidencia local realmente obtenida.
- [ ] Confirmar que `git status` contiene solo los artefactos y cambios de esta tarea antes de preparar el commit.
- [ ] Añadir entrada `CHANGELOG.md`; crear o actualizar el registro remoto de release como borrador para esta versión y sus cambios.
- [ ] Crear el PR en `iecejerusalen-eng/iglesia-jerusalen`, esperar checks, combinar según el flujo autorizado y comprobar la publicación de producción.
- [ ] Solo tras confirmar producción, cambiar el release remoto de borrador a publicado y comprobar que `/novedades` lo muestra.
- [ ] Cerrar el estado final del repo/remoto y actualizar `context.md` con las verificaciones y cualquier límite observado.

## Interfaces previstas

- `HeroVideoDialog`: `videoSrc`, `thumbnailSrc`, `thumbnailAlt`, `title`, estado open/controlado opcional; si no existe fuente válida, no renderizar control falso.
- `ProgressiveBlur`: `children`, `className`, dirección/alcance del fade; contenido interior mantiene scroll y foco.
- `AvatarCircles`: lista tipada `{ src, alt, href }`, límite opcional; alt requerido y no usar fotos inventadas; href apunta a la ficha completa correspondiente.
- `AuroraText`: `children`, `className`; el color/contraste respeta light/dark y reduced motion.
- `AnimatedList`: items tipados, `renderItem` o contenido React, clave estable y `aria-label`; estados semánticos quedan en consumidor.
- `Confetti`: disparador explícito y `onComplete`/unmount seguro; no genera efectos por render o submit pendiente.
- `MagicCard`: `children`, `className`, variante de interacción decorativa que no sustituye link/button.
- `Marquee`, `NumberTicker`, `BentoGrid`: conservar compatibilidad con consumidores actuales; agregar únicamente props retrocompatibles.

## Self-review

- Cada componente reutilizado se plantea como una sola importación compartida y puede aparecer en más de un consumidor.
- Las dos interacciones con confetti solo suceden después de un éxito; no alteran el envío.
- Video, estadísticas, liderazgo y agenda dependen de datos existentes y admiten ausencia/estado sin contenido.
- `Marquee` no es la única forma de recorrer programas/ministerios; el reduced motion produce contenido legible sin bucle.
- Progressive Blur envuelve exactamente la tira de filtros con scroll-x actual de Programas y los avatares resumen el liderazgo sin reemplazar sus fichas.
- AnimatedList solo ocupa la modalidad lista de Eventos; NumberTicker conserva los usos y garantías del wrapper `AnimatedCounter`.
- Dependencias están ya presentes y las piezas de base existentes se prefieren sobre duplicados.
- La publicación de producción y los registros de changelog quedan explícitamente incluidos por el último mensaje del usuario; no se hacen cambios de esquema ni se alteran datos del ministerio.
