## Actualización 1.14.126

Los sillones se renovaron mediante [sillones36.py](../scripts/sillones36.py). La variante ligera se genera con [modelo-ligero.py](../scripts/modelo-ligero.py) desde el GLB completo. Conserva las superficies de colisión y reduce los mapas de textura a 128 píxeles. Consulta [las referencias de los sillones](sillones36.md).

## Actualización 1.14.125

Partiendo del GLB de 1.14.124, aplicar en orden los generadores de [instrumentos](instrumentos35.md), [púlpito](pulpito35.md) y [butacas](butacas35.md), siempre con archivos intermedios distintos. El resultado ocupa 12.307.016 bytes. El visor compartido retira las piezas anteriores de las mallas combinadas, baja los monitores al primer nivel y completa los dos arranques de escalera con medidas estimadas. La evaluación inferior corresponde a la versión anterior.

# Recursos de Taller 3D en el recorrido b32

Los recursos siguientes provienen de la biblioteca local de Taller
(`D:\ARQUITECTURA 3D\Biblioteca 3D gratuita`). Son referencias genéricas
para la reconstrucción virtual. No constituyen evidencia documental
de marcas o equipos reales de la iglesia.

| Recurso | Autor / proveedor | Fuente | Licencia | Modificación |
|---|---|---|---|---|
| Synthesizer Keyboard | Mint / Mint Modeler | https://mint.gg/free-3d-models/synthesizer-keyboard | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Escala y giro; reemplaza cuerpo y teclas B1C; patas y pedales existentes se conservan. |
| Piano Bench | Mint / Mint Modeler | https://mint.gg/free-3d-models/piano-bench | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Ajuste de dimensiones y colocación frente al teclado B1C y al piano del altar. |
| Potted Plant 04 | James Ray Cock, Poly Haven | https://polyhaven.com/a/potted_plant_04 | [CC0](https://polyhaven.com/license) | Colocación en esquina de mesa infantil 1. |
| digital-piano | Mint / Mint Modeler | https://mint.gg/free-3d-models/digital-piano | CC0 1.0 | Escala y ubicación en plataforma del altar. |
| music-stand | Mint / Mint Modeler | https://mint.gg/free-3d-models/music-stand | CC0 1.0 | Escala y ubicación en plataforma del altar. |
| microphone-stand | Mint / Mint Modeler | https://mint.gg/free-3d-models/microphone-stand | CC0 1.0 | Escala y ubicación en plataforma del altar. |

La procedencia y licencias constan en el catálogo local, y las páginas de
origen respondieron HTTP 200 durante esta integración. Los tres recursos iniciales
se exportaron con compresión Draco y límite de 512 px para las texturas.
El resto del GLB conserva sus buffers de geometría y sus mallas originales.
El archivo de salida pesa 11.615.036 bytes (base 6.769.008 bytes).
Las primeras seis mallas aportan 48.563 triángulos. El altar añade otras cuatro mallas con base a 1 m, a ambos lados del eje central.
Se mantienen los nombres de los nodos existentes.

La receta reproducible consta de `scripts/integrate-taller-props.py` y
`scripts/prepare-taller-prop.py`. La entrada debe ser una copia original del
GLB anterior a la integración.

## Evaluación de recursos pendientes

Las siguientes alternativas están disponibles localmente. La evaluación se
basa en los catálogos de procedencia de la biblioteca y los nombres y límites
de las mallas del GLB. El estado físico real del equipo, puertas, ventanas y
acabados debe contrastarse con la documentación visual de la iglesia antes de
adoptar piezas adicionales.

| Familia | Recursos candidatos y licencia | Compatibilidad y decisión |
|---|---|---|
| Guitarra y bajo | [Electric Guitar](https://mint.gg/free-3d-models/electric-guitar), [Bass Guitar](https://mint.gg/free-3d-models/bass-guitar) y [Guitar Stand](https://mint.gg/free-3d-models/guitar-stand); Mint / Mint Modeler, CC0 1.0. | Los GLB están disponibles (1,79, 2,33 y 1,33 MB respectivamente). La guitarra eléctrica mide aproximadamente 0,66×1,90×0,14 unidades de origen y requiere escala física y soporte. Candidatos para una zona musical documentada. Se excluyen de esta revisión porque las mallas agrupadas del altar e instrumentos no permiten comprobar ausencia de duplicados y aún no se ha confirmado una ubicación libre. |
| Batería | [Drum Kit](https://mint.gg/free-3d-models/drum-kit), Mint / Mint Modeler, CC0 1.0 (2,25 MB). | Ya existe batería representada por «Nave detalle · parche batería», «cromo», «latón» y otras mallas que comparten materiales. La caja del parche ocupa x=9,01–10,82 m, y=1,075–2,055 m, z=−28,66–−27,70 m. Reemplazar exige separar las piezas antiguas de las mallas compartidas y validar el contacto con la plataforma. Añadir otra batería duplicaría equipo. |
| Púlpito | [Reading Podium](https://sketchfab.com/3d-models/reading-podium-ca51300093b0426eb0b7b4cb7e7d29f3), CharlotteMeehan, CC BY 4.0 (276 KB); [Lectern 02](https://sketchfab.com/3d-models/lectern-02-b4d284db2e804267b1020750848ddc27), bpret0, CC BY 4.0 (1,90 MB). | El primero es más ligero y ambos requieren atribución visible, enlace a la licencia y cambios realizados si se incorporan. El conjunto existente «Nave detalle · madera altar» ocupa x=9,19–10,81 m, y=0,47–2,13 m, z=−26,75–−25,17 m. Se conserva porque el nuevo objeto podría alterar el aspecto documentado o duplicar mobiliario del altar. |
| Luces | [Flood Lights](https://polyhaven.com/a/flood_lights) (76.868 polígonos de origen), [Chandelier 01](https://polyhaven.com/a/Chandelier_01), [Chandelier 02](https://polyhaven.com/a/Chandelier_02), [Chandelier 03](https://polyhaven.com/a/Chandelier_03), Poly Haven, CC0. | Se localizan modelos .blend con texturas 2K; los focos de escena requieren reducción de geometría si se emplean. Ya existen luminarias fluorescentes, difusores y elementos de escenario. Los candelabros son diseños decorativos posibles que necesitan evidencia de presencia en la iglesia. La iluminación operativa del visor y su rendimiento requieren revisión separada si se cambian estas mallas. |
| Sillas | [Plastic Monobloc Chair 01](https://polyhaven.com/a/plastic_monobloc_chair_01), Kuutti Siitonen, CC0; [Theater Chair - Red Velvet](https://sketchfab.com/3d-models/theater-chair-red-velvet-87815e72aa35450198e1cd98e888d68f), Glowbox 3D, CC BY 4.0 (3,17 MB); [Old theatre chair](https://sketchfab.com/3d-models/old-theatre-chair-0e346addc570459481df4d05c6cfb806), wozniakowski.smierdzi, CC BY 4.0 (743 KB). | Existen sillas blancas apiladas y sillas rojas B1C, además de butacas y asientos agrupados de la nave. Las sillas monobloc son candidatas para reemplazar mediante instancias, ajustando color y medidas existentes. Las butacas de teatro requieren cotejar tapizado y estructura. Se excluyen del GLB actual para preservar las separaciones y cantidad de asientos. |
| Puertas | [Rollershutter Door](https://polyhaven.com/a/rollershutter_door), [Large Castle Door](https://polyhaven.com/a/large_castle_door), [Large Iron Gate](https://polyhaven.com/a/large_iron_gate) y [Gate Latch 01](https://polyhaven.com/a/gate_latch_01), CC0; piezas industriales Door Panel y Doorframe, [Heartbeat Asset Pack](https://github.com/JaronKBragg7337/asset-pack-ue-threejs-blender-unity), etiquetadas CC0 en el catálogo local. | Las puertas existentes incluyen marcos, hojas, vidrio azul, travesaños, umbrales y puerta lateral de emergencia con nombres específicos. Los candidatos pueden servir como fuente de herrajes y materiales tras confirmar su correspondencia. Sustituir puertas completas puede cambiar huecos y geometría de colisión. El paquete Heartbeat se deja pendiente de comprobación directa del archivo de licencia si se reutiliza. |
| Ventanas | [Rollershutter Window 01](https://polyhaven.com/a/rollershutter_window_01), [Rollershutter Window 02](https://polyhaven.com/a/rollershutter_window_02), CC0; Wall Window 4m de Heartbeat Asset Pack, licencia pendiente de comprobación directa. | Existen ventanales arqueados de nave (ocho, con marco y vidrio), ventana rectangular tras cortinas y varias cajas de escalera. Los modelos de persiana no se corresponden con esos ventanales. Se preservan las aberturas y se consideran recursos únicamente para detalles cuya terminación se pueda documentar. |
| Materiales | [Marble 01](https://polyhaven.com/a/marble_01), [Walnut Veneer](https://polyhaven.com/a/walnut_veneer), [Dark Paneled Wood](https://polyhaven.com/a/dark_paneled_wood), [Plaster001](https://ambientcg.com/view?id=Plaster001), [Metal Plate 02](https://polyhaven.com/a/metal_plate_02), [Terracotta Floor Tiles](https://polyhaven.com/a/terracotta_floor_tiles), [Plank Flooring 04](https://polyhaven.com/a/plank_flooring_04); todos CC0 1.0 según `Iglesia realista/PROCEDENCIA.json`. | Mapas PBR locales. Mármol, madera, estuco y metal son candidatos para acabados existentes; terracota y madera de piso solo donde fotografías indiquen esos materiales. El GLB original ya posee 47 imágenes y materiales de roble, caoba, mármol, baldosas, estuco y vidrio. La escala UV, color, roughness y carga deben verificarse por material antes de reemplazarlos. En esta versión se añadieron únicamente las texturas propias de los siete objetos incorporados. |

Licencias de referencia: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
[Poly Haven](https://polyhaven.com/license) y
[ambientCG](https://docs.ambientcg.com/license/).
La disponibilidad local y los datos de procedencia se revisaron; esta sección
no afirma que todos los modelos o materiales se hayan importado ni que
se haya comprobado su apariencia en el visor.
