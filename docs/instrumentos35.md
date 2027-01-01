# Instrumentos de la plataforma

La batería y la guitarra son modelos genéricos de Mint / Mint Modeler. El manifiesto local del Taller 3D registra ambos bajo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

| Recurso | Original de catálogo | SHA-256 del original |
| --- | --- | --- |
| Batería | [Drum Kit](https://mint.gg/free-3d-models/drum-kit) | b81864c06cd8be73baa4348873b5ff9a9eb17c8d25900efd624096e86352f26a |
| Guitarra eléctrica | [Electric Guitar](https://mint.gg/free-3d-models/electric-guitar) | f0c4a6dc2a041121ba1856ce357eaa1c4ee6c6ef161102735aef54fd1fcec8cf |

Los originales y el archivo de procedencia `manifesto.csv` están en `D:/ARQUITECTURA 3D/output/Iglesia_Jerusalen_Activos_2027-01-08/Audio_Musica`. La intervención conserva el emplazamiento de la batería de B32 al fondo de la plataforma y retira las partes esquemáticas del modelo anterior. La guitarra se apoya junto a una butaca, a la izquierda del conjunto visto desde la nave. La posición es aproximada. La foto IJ-FOTO-050 muestra la plataforma y los pies de micrófono desde un ángulo lateral.

Para regenerar el archivo use Python con NumPy, Pillow y DracoPy 2.2.0. En este equipo la instalación auxiliar de DracoPy y NumPy para Python 3.14 está en `$env:TEMP/iglesia_b31_deps`.

```powershell
$env:PYTHONPATH = "$env:TEMP/iglesia_b31_deps"
python scripts/instrumentos35.py entrada.glb salida.glb
```

La geometría de los dos activos conserva la cantidad original de triángulos con compresión Draco. Cada textura se reduce a un máximo de 512 píxeles.
