# Recursos de Taller 3D para las escaleras

La revisión utiliza las fotografías locales IJ-FOTO-016, 017, 018, 024 y 055. Las huellas, descansos y posiciones siguen las dimensiones del modelo virtual. Los materiales y la luminaria descargados son aproximaciones visuales a las piezas fotografiadas.

## Recursos integrados

| Recurso | Autor / proveedor | Origen oficial | Licencia | Adaptación |
|---|---|---|---|---|
| Marble 01 | Rob Tuytel, Poly Haven | [Ficha oficial](https://polyhaven.com/a/marble_01) | [CC0 1.0](https://polyhaven.com/license) | Difuso desaturado al 65 %, normal y rugosidad. Resolución 512/512/256, proyección UV de 1,6 m por repetición sobre huellas y contrahuellas. |
| Mounted Fluorescent Lights, variante A | Ulan Cabanilla, Poly Haven | [Ficha oficial](https://polyhaven.com/a/mounted_fluorescent_lights) | [CC0 1.0](https://polyhaven.com/license) | Selección de una luminaria individual de 796 polígonos originales, exportada a GLB con 1.496 triángulos y texturas de hasta 256 px. Orientación y ajuste a los límites de la luminaria de la terraza, según IJ-FOTO-055. |

Los archivos originales están en `D:/ARQUITECTURA 3D/Biblioteca 3D gratuita/02 Especializados`. La procedencia figura en `Iglesia realista/PROCEDENCIA.json` y `Iluminación y luminarias - 2026-12-31/02 Industriales y componentes/mounted_fluorescent_lights - polyhaven/FICHA.json`. Se revisaron estas fichas locales, los modelos y sus texturas durante la integración.

Las tres texturas reducidas se guardan en `public/models/textures`. La luminaria derivada se guarda en `public/models/stair-terrace-light.glb`. Los cuatro archivos suman 454.890 bytes. No se alteraron los originales de la biblioteca. La función `aplicarAcabadosEscaleras` conserva la posición de las superficies caminables, modifica la rugosidad del acero existente y mantiene los límites del tubo sustituido.

## Alternativas examinadas

| Modelo local | Procedencia | Licencia | Geometría y decisión |
|---|---|---|---|
| `loft_straight_stair_240.glb` | [Carve](https://www.getcarve.app/assets/loft-level-builder-straight-stair-240) | CC0 1.0 | 1.328 triángulos, 82.904 bytes. Tramo de 1,20 × 3,413 × 3,36 m. Útil como referencia de escalera recta. La altura y longitud difieren de los tramos existentes. |
| `limestone_modular_stair.glb` | [Carve](https://www.getcarve.app/assets/kilnshore-pbr-surfaces-limestone-stair-module) | CC0 1.0 | 44 triángulos, 622.668 bytes. Módulo de 2 × 1 × 2 m, insuficiente para los vuelos completos y sus descansos calibrados. |
| `concrete_staircase.glb` | [Mint](https://mint.gg/free-3d-models/concrete-staircase) | CC0 1.0 | 19.878 triángulos, 2.124.180 bytes. Malla normalizada de aproximadamente 0,84 × 1,32 × 1,92 unidades, con textura ajustada al objeto. El número de peldaños y sus medidas requerirían reconstrucción. |

El catálogo `Escaleras_y_Generador/PROCEDENCIA.md` conserva sus licencias y hashes. Para mantener la continuidad de los recorridos ya ajustados a esta reconstrucción, se adoptan los acabados PBR y se conserva la geometría específica de las escaleras. Los modelos rectos genéricos permanecen disponibles para otras escenas.

## Prueba reproducible

Con el servidor de desarrollo en el puerto 5198, ejecutar `node scripts/qa-acabados-escaleras.mjs http://127.0.0.1:5198`. Comprueba carga de las tres texturas, UV por vértice, acero, ausencia de duplicados en el montaje, cantidad de triángulos y coincidencia de los límites de la luminaria. La prueba utiliza el modelo en Chrome con las ventanas de escritorio y móvil y recoge errores de JavaScript.
