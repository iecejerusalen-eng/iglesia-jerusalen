# Biblioteca editorial de Apologética Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mejorar la portada de Apologética como biblioteca editorial clara, compacta y usable en celular.

**Architecture:** Conservar `ApologeticsHub`, datos y búsqueda existentes. Reorganizar su composición y añadir estilos limitados a `.apo-hub` para proteger el lector de las guías. Reutilizar imágenes WebP y componentes existentes, sin dependencias nuevas.

**Tech Stack:** React, TypeScript, React Router, CSS/Tailwind, Lucide, Vitest y Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-11-apologetics-editorial-library-design.md` (aprobado).

## Global Constraints
- Mantener íntegros el contenido doctrinal, las fuentes, los slugs y las siete guías.
- Alcance de producto: portada de Apologética. Las páginas internas conservan su estructura.
- No instalar dependencias por motivos visuales.
- Encabezados semánticos, controles etiquetados, foco visible, contraste en claro/oscuro, objetivos táctiles de al menos44px y movimiento reducido.
- Sin carruseles automáticos ni interacción que dependa de hover.
- Una columna en celular, dos en tableta y tres en escritorio.
- No modificar `content.ts`, `criticalStudies.ts`, `furtherStudies.ts` ni Supabase CRM.
- Conservar trabajo ajeno; preparar ejecución en rama aislada basada en origin/main vigente. Trasladar únicamente este diseño y plan si se crea otro worktree.
- Publicación y revisión visual se reportan por separado. No afirmar revisión visual si el navegador está deshabilitado.

## Review Focus
- Búsqueda sin resultados: botón restablece catálogo y devuelve foco al buscador.
- Consultas largas, mayúsculas y acentos: resultados correctos, sin desbordamiento móvil.
- Orden editorial: Fundamentos mantiene su enlace aunque los filtros excluyan su tarjeta.
- Estilos compartidos: las páginas de lectura no reciben cambios involuntarios.
- Imágenes lentas o fallidas: título, buscador y acciones siguen accesibles; espacio de imagen reservado.

## Archivos y responsabilidades
- Modificar `src/pages/public/ApologeticsHub.tsx`: portada, franja de datos, catálogo y cierre compacto. Mantener lógica existente de consulta/foco.
- Modificar `src/features/apologetics/apologetics.css`: composición editorial bajo `.apo-hub`, breakpoints640/1024px, temas y movimiento reducido. No sustituir reglas del lector.
- Modificar `src/features/apologetics/ApologeticsExperience.test.tsx`: composición accesible y regresiones de búsqueda/enlaces.
- Modificar `context.md`, `CHANGELOG.md`: decisiones y versión libre comprobada al preparar commit; sincronizar historial Supabase según AGENTS.
- Crear `docs/APOLOGETICS_EDITORIAL_LIBRARY_2026-12-11.md`: evidencia, límites y estado de entrega.

### Task 1: Portada y catálogo editorial

**Interfaces:**
- Consumes: `apologeticsTopics`, `findApologeticsTopics(topics, query)`, `readingMinutes(topic)`, `topicImage(slug)` de los módulos existentes.
- Produces: export default `ApologeticsHub(): React.JSX.Element`, misma ruta `/programas/apologetica`, mismas siete rutas de guía y buscador accesible `Buscar en las guías`.

- [ ] **Step 1: Preparar ejecución y referencias.** Verificar worktree aislado, origin/main y diferencias. Crear ledger de este plan. Leer spec, skills TDD y pick-ui-library; consultar el patrón de tarjeta/alerta pertinente en catálogo local/oficial. Registrar elección de reutilizar la base existente.
  Expected: rama de trabajo que conserva cambios ajenos, ledger con identidad de este plan y referencias concretas sin instalar dependencias.

- [ ] **Step 2: Escribir pruebas antes del rediseño.** Añadir `ofrece una biblioteca etiquetada y fundamentos fuera de los resultados`: región `Biblioteca de apologética` contiene buscador y siete artículos; enlace `Empezar por los fundamentos` está fuera de esa región y sigue disponible tras buscar1975. Añadir `conserva destinos y acciones editoriales`: cada artículo contiene su título, duración y enlace a `/programas/apologetica/${topic.slug}`. Añadir `recupera búsqueda larga sin coincidencias`: consulta de300 caracteres no produce artículos, restablecer devuelve siete y enfoca buscador. Conservar las cinco pruebas existentes de fuentes y búsqueda.

- [ ] **Step 3: Ejecutar pruebas y comprobar RED.**
  Run: `npx vitest run src/features/apologetics/ApologeticsExperience.test.tsx`
  Expected: al menos la prueba de región falla porque todavía no existe la región etiquetada; las regresiones existentes permanecen verdes. Si no falla por esa causa, corregir la prueba antes de implementar.

- [ ] **Step 4: Implementar composición y estilos.** Mantener h1 `Apologética y diálogo`; portada dividida con imagen existente, texto antes de imagen en móvil, acciones accesibles y atribución IA. Franja con conteos derivados y acceso a Fundamentos. Región de catálogo etiquetada `Biblioteca de apologética`, tarjetas uniformes y buscador existente. Fundamentos se distingue por etiqueta/borde, sin ocupar dos columnas. Cierre compacto conserva método, doctrina y explicación de fuentes. Reservar proporciones de imagen y mantener carga diferida en tarjetas. Reglas nuevas limitadas a `.apo-hub`; no añadir animación obligatoria.

- [ ] **Step 5: Comprobar GREEN y controles estáticos.**
  Run: `npx vitest run src/features/apologetics/ApologeticsExperience.test.tsx`
  Expected: todas las pruebas pasan, sin alterar pruebas de fuentes para hacerlas pasar.
  Run: `npx eslint src/pages/public/ApologeticsHub.tsx src/features/apologetics/ApologeticsExperience.test.tsx`
  Expected: exit0.
  Run: `npm run build`
  Expected: exit0 de TypeScript/Vite/PWA.

- [ ] **Step 6: Verificar presentación y protección del lector.** Si CUA está disponible, revisar320/390/768/1440px, claro/oscuro, foco con teclado y movimiento reducido; buscar1975, restablecer, abrir Fundamentos y otra guía. Comprobar `scrollWidth <= innerWidth`, imágenes cargadas y enlaces conservados. En390px la portada debe ser más baja que la anterior y permitir alcanzar antes el catálogo; registrar medidas antes/después. Si CUA está deshabilitado, registrar ese bloqueo, inspeccionar alcance CSS y mantener la revisión visual como pendiente explícito.

- [ ] **Step 7: Revisión final y commit.** Actualizar informe/contexto/changelog con evidencia real, comprobar versión libre y sincronizar historial. Ejecutar `git diff --check` (sin errores). Revisión de rama por un agente de contexto nuevo, según executing-plans. Corregir hallazgos importantes con RED→GREEN y repetir el conjunto focal. Commit explícito solo de archivos de esta entrega, mensaje `feat: biblioteca editorial de apologética`.

## Revisión del plan
Cobertura: portada, catálogo, móvil, búsqueda, fundamentos, fuentes y alcance CSS tienen pasos y comprobaciones. Interfaces conservadas; no se crean servicios ni tipos nuevos. Las pruebas de DOM verifican comportamiento, no acreditan calidad visual. La revisión visual y la publicación requieren evidencia propia.

## Método de ejecución
Nicola invocó executing-plans: implementación directa en este chat y una revisión independiente al final. Antes de implementar, solicitar revisión de este plan conforme a writing-plans; no volver a preguntar por el método ya indicado.
