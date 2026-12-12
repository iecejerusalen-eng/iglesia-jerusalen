# Biblioteca editorial de Apologética

Fecha: 2026-12-11. Estado: aprobado por Nicola mediante «si» en este chat.

## Intención
Mejorar la presentación de `/programas/apologetica` para que invite al estudio y permita encontrar una guía con rapidez, especialmente en celular. Nicola eligió el enfoque biblioteca editorial.

## Enfoques considerados
- Biblioteca editorial (elegida): exploración libre con portada compacta, buscador visible y tarjetas claras.
- Ruta de aprendizaje: recorrido secuencial; descartado como estructura principal porque reduce la exploración libre. Fundamentos conserva un acceso destacado.

## Diseño propuesto
- Portada editorial de dos columnas en escritorio: título, introducción breve y acciones a la izquierda; ilustración de estudio existente a la derecha. Azul profundo, papel cálido y dorado selectivo. En móvil, título y acción antes de la imagen, con menor altura que la portada actual.
- Franja breve con número real de guías y fuentes, y acceso destacado a Fundamentos; sin repetir bloques grandes de introducción.
- Catálogo como sección principal: título, buscador etiquetado y contador de resultados. Mostrar coincidencias y estado vacío con restablecimiento y foco conservado.
- Tarjetas de proporciones consistentes: imagen, categoría, título, resumen, duración y acción. Fundamentos tiene distinción visual discreta sin una tarjeta desproporcionada. Una columna en celular, dos en tableta y tres en escritorio.
- Reutilizar las ilustraciones WebP actuales con recortes y tamaños apropiados. Evitar grandes imágenes repetidas en todas las tarjetas.
- Método de estudio y explicación de las fuentes como cierre más compacto. Conservar los accesos a doctrina y fuentes.

## Límites y criterios
- Mantener íntegros el contenido doctrinal, las fuentes, los slugs y las siete guías. No añadir argumentos, investigaciones ni un sistema nuevo de cursos.
- Alcance de producto: portada de Apologética. Las páginas internas conservan su estructura; los estilos compartidos deben quedar protegidos de cambios involuntarios.
- Mantener React, Tailwind/CSS y componentes existentes; no instalar dependencias por motivos visuales. Consultar patrones pertinentes del catálogo local y oficial antes de implementar.
- Encabezados semánticos, controles etiquetados, foco visible, contraste en claro/oscuro, objetivos táctiles de al menos44px y movimiento reducido. Sin carruseles automáticos ni interacción que dependa de hover.
- Verificar buscador, enlaces y diseño en320/390/768/1440px cuando el navegador esté disponible. Si está deshabilitado, informar la limitación y distinguir pruebas automatizadas de revisión visual.

## Decisiones del implementador propuestas
Reutilizar las imágenes existentes, conservar la paleta editorial actual y concentrar el cambio en composición, espaciado y legibilidad. No generar imágenes nuevas salvo que la revisión de activos demuestre una necesidad concreta.

## Criterio de entrega
Catálogo fácil de alcanzar desde la portada; tarjetas legibles y consistentes; búsqueda sin pérdida de foco; sin desbordamientos; contenido y enlaces conservados. Preparar plan de ejecución después de aprobar este documento. La publicación se distinguirá de la implementación y de la verificación visual.
