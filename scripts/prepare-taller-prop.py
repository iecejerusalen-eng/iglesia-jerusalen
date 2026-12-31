"""Optimize individual library props; the church geometry is never imported."""
import bpy
import sys
from pathlib import Path

source, output = (Path(p) for p in sys.argv[sys.argv.index("--") + 1:])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
for image in bpy.data.images:
    width, height = image.size
    if max(width, height) > 512:
        ratio = 512 / max(width, height)
        image.scale(max(1, round(width * ratio)), max(1, round(height * ratio)))
        image.pack()
bpy.ops.export_scene.gltf(
    filepath=str(output), export_format="GLB",
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_image_format="AUTO", export_animations=False,
    export_yup=True,
)
