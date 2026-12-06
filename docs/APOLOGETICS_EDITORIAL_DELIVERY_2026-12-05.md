# Entrega editorial de apologética · 5-dic-2026

Estado: implementado y verificado en rama local `codex/apologetics-visual-20261205`. No fusionado, enviado ni publicado. Worktree: `C:/Users/Nicola/.codex/worktrees/iglesia-apologetics-visual-20261205`. Base de esta mejora: `459889e` (snapshot de las guías anteriores); contenido `d786fc4`, UI `5e09b2d`, corrección de foco `bc22a0d`.

## Resultado
- Siete guías y 56 URLs de fuentes distintas; fuentes críticas identificadas como comentarios.
- Cuatro nuevos estudios: dilema del Evangelio/Corán, expectativas de 1975, traducción de Colosenses 1, Escritura-Tradición-Magisterio.
- Portada editorial con dos ilustraciones conceptuales generadas y conservadas; tarjetas visuales, búsqueda por tema y contenido, tiempo estimado de lectura, vacío recuperable y enlaces de estudio.
- Lector con imagen, tiempo estimado e índice plegable móvil; distinción visual entre fuentes y comentarios. El catálogo y lector normal reutilizan el landmark main de PublicLayout.

## Evidencia
- 5/5 pruebas focalizadas en ApologeticsExperience.test.tsx. Dos pruebas de contenido fallaron antes de incorporar fuentes y tres de UI antes de búsqueda/imágenes. La revisión final identificó pérdida de foco al restablecer; dos regresiones de foco fallaron y pasaron después de la corrección. No se ejecutó la suite global ajena a la entrega.
- ESLint focalizado, build TypeScript/Vite/PWA y git diff --check correctos. Build final: 216 entradas PWA, 4806.24 KiB. Advertencias de deprecación no bloqueantes de Node/Vite.
- Playwright: 320/390/768/1440 px sin overflow en catálogo y lector; búsqueda 1975 devuelve JW; ambos botones restablecen siete guías y foco a apo-guide-search; ancla móvil dilema-escrituras visible bajo cabecera; imágenes cargadas; tema oscuro y movimiento reducido correctos. Cero errores de consola observados en la revisión final.
- Revisor independiente de contexto nuevo: un hallazgo importante de foco corregido, ningún otro hallazgo concreto. Comprobó una muestra de fuentes primarias, no todas las URLs.
- Originales PNG: 5,640,272 bytes. Dos WebP desktop: 468,860 bytes (91.7 % menos); versiones 768 px: 47,824 y 56,946 bytes. No se presentan como fotografías documentales.

## Decisiones tomadas
Ruling: use isolated snapshot of current local sources — preserves previous work and main — cost: this branch needs reconciliation before publication.

Ruling: no new UI package — existing React/Tailwind and HTML fit the interaction — cost: component styling is maintained locally.

No hay observaciones menores diferidas. Quora no fue accesible, por lo que no se atribuyeron argumentos a esa página. Fuentes completas y límites en APOLOGETICS_SOURCE_REVIEW_2026-12-05.md; prompts, imágenes y catálogos en APOLOGETICS_VISUAL_ASSETS.md.

Capturas y originales: `LOCAL/04_Trabajos_y_proyectos/Apologetica_editorial_2026-12-05/` del checkout principal. LOCAL permanece fuera de Git. No hay cambios en Supabase ni nuevas dependencias. La decisión de integración corresponde al usuario; el checkout principal conserva sus cambios previos.
