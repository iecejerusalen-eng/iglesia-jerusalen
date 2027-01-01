# Herrajes de las puertas de los baños

Las dos hojas B20 incorporan la manija y el cuerpo del cierrapuertas de [Fire Exit Door](https://horrd.com/asset/universal-city-h014-fire-exit-door-cc0), de Horrd. La ficha local identifica la licencia [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). El original se conserva en la biblioteca local de Arquitectura 3D, dentro de la carpeta de puertas y ventanas, en el directorio de Horrd junto a su FICHA.json.

- Origen documentado en la ficha del 31 de diciembre de 2026. SHA-256 del GLB original `b41b557f8c1a345fdb2f2eb6e997226a38b45a84df72d14b1936642b670baa2f`.
- Derivado `public/models/herrajes-banos.glb` de 32 632 bytes. SHA-256 `608ae8c6153c58ebf44ac7a7280ffcebc1ac3cac0b185c5fbc2894bea199df90`.
- Extracción de los nodos 7 y 10, simplificación mediante Meshoptimizer, conservación de normales y sustitución de las texturas por materiales de metal satinado. Las dos piezas suman 1 020 triángulos por hoja.
- La foto IJ-FOTO-025 guía la orientación vertical del tirador de aluminio y la posición del cierrapuertas oscuro. El acabado del baño de hombres es una aproximación por simetría. La articulación hidráulica se representa por el cuerpo montado sobre la hoja.

La prueba `node scripts/qa-herrajes.mjs http://127.0.0.1:5198` comprueba el modelo completo y el ligero en Chrome, verifica el montaje y la apertura y cierre solidarios de ambos herrajes.
