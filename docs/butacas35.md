# Butacas de la nave

El prototipo procede del Taller 3D local. Su ficha en `D:/ARQUITECTURA 3D/output/Iglesia_Jerusalen_Activos_2027-01-08/LEEME.md` identifica `Mobiliario/Butaca_beige_base.blend` como interpretación propia de IJ-FOTO-050 e IJ-FOTO-009. El generador `_herramientas/crear_butaca.py` proporciona dimensiones nominales, inclinación y colores. Las medidas siguen pendientes de levantamiento. La fotografía 050 muestra respaldos tapizados en beige, patas oscuras y elementos laterales de madera.

## Procedencia y licencia

La malla web es una adaptación paramétrica del diseño propio del Taller, con cojines biselados y colores por vértice. El LEEME atribuye la autoría al taller y no especifica una licencia pública de redistribución. Los modelos de teatro de terceros y los archivos de las fotografías quedan fuera del GLB.

## Generación

Con Python, NumPy y DracoPy 2.2.0 instalados, ejecutar desde la raíz:

```sh
python scripts/butacas35.py entrada.glb salida.glb
```

Los cuatro bloques conservan sus 25 posiciones de B32, a 0,52 m entre ejes de asientos y 1,05 m entre filas. Los nodos comparten una única malla Draco de 240 triángulos y un material. El filtrado conserva las piezas negras de megafonía y escenario que compartían malla con las butacas anteriores. La prueba sobre el B32 de 11.615.036 bytes produjo 11.651.240 bytes.
