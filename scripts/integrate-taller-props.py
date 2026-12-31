"""Append compact Taller props to the existing GLB, without re-encoding its geometry.

Given the original b32 GLB, e.g. from git, run:
python scripts/integrate-taller-props.py INPUT.glb OUTPUT.glb
Use --library and --blender to specify other installations.
"""
import argparse
import json
from pathlib import Path
import struct
import subprocess
import tempfile

DRACO = "KHR_draco_mesh_compression"
ARRAYS = ("bufferViews", "accessors", "images", "samplers", "textures", "materials", "meshes", "nodes")


def read_glb(path):
    raw = path.read_bytes()
    magic, version, size, json_size, chunk_type = struct.unpack_from("<5I", raw)
    assert magic == 0x46546C67 and version == 2 and size == len(raw) and chunk_type == 0x4E4F534A
    doc = json.loads(raw[20:20 + json_size])
    bin_size, bin_type = struct.unpack_from("<2I", raw, 20 + json_size)
    assert bin_type == 0x004E4942
    return doc, bytearray(raw[28 + json_size:28 + json_size + bin_size])


def write_glb(path, doc, payload):
    doc["buffers"][0]["byteLength"] = len(payload)
    encoded = json.dumps(doc, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    encoded += b" " * (-len(encoded) % 4)
    payload += b"\0" * (-len(payload) % 4)
    header = struct.pack("<5I", 0x46546C67, 2, 28 + len(encoded) + len(payload), len(encoded), 0x4E4F534A)
    path.write_bytes(header + encoded + struct.pack("<2I", len(payload), 0x004E4942) + payload)


def append_prop(doc, payload, source, name, placement):
    asset, data = read_glb(source)
    assert len(asset["buffers"]) == 1 and not asset.get("animations") and not asset.get("skins")
    assert set(asset.get("extensionsUsed", [])) <= {DRACO, "KHR_materials_unlit", "KHR_materials_specular", "KHR_texture_transform"}
    offsets = {key: len(doc.get(key, [])) for key in ARRAYS}

    def offset(item, key, array):
        if key in item:
            item[key] += offsets[array]

    for view in asset.get("bufferViews", []):
        view["byteOffset"] = view.get("byteOffset", 0) + len(payload)
    for accessor in asset.get("accessors", []):
        offset(accessor, "bufferView", "bufferViews")
        assert "sparse" not in accessor
    for image in asset.get("images", []):
        offset(image, "bufferView", "bufferViews")
        assert "uri" not in image
    for texture in asset.get("textures", []):
        offset(texture, "source", "images")
        offset(texture, "sampler", "samplers")
    for material in asset.get("materials", []):
        for group in (material, material.get("pbrMetallicRoughness", {}), *material.get("extensions", {}).values()):
            for key, info in group.items():
                if key.endswith("Texture") and isinstance(info, dict):
                    offset(info, "index", "textures")
    for mesh in asset.get("meshes", []):
        for primitive in mesh["primitives"]:
            offset(primitive, "indices", "accessors")
            offset(primitive, "material", "materials")
            primitive["attributes"] = {key: idx + offsets["accessors"] for key, idx in primitive["attributes"].items()}
            if DRACO in primitive.get("extensions", {}):
                offset(primitive["extensions"][DRACO], "bufferView", "bufferViews")
            assert "targets" not in primitive
    for node in asset.get("nodes", []):
        offset(node, "mesh", "meshes")
        if "children" in node:
            node["children"] = [idx + offsets["nodes"] for idx in node["children"]]
        node["name"] = name + " / " + node.get("name", "detalle")
    for key in ARRAYS:
        doc.setdefault(key, []).extend(asset.get(key, []))
    roots = asset["scenes"][asset.get("scene", 0)]["nodes"]
    group = dict(name=name, children=[idx + offsets["nodes"] for idx in roots], **placement)
    doc["scenes"][doc.get("scene", 0)]["nodes"].append(len(doc["nodes"]))
    doc["nodes"].append(group)
    for key in ("extensionsUsed", "extensionsRequired"):
        doc[key] = list(dict.fromkeys(doc.get(key, []) + asset.get(key, [])))
    payload.extend(data)
    payload.extend(b"\0" * (-len(payload) % 4))
    print(f"{name}: {len(data):,} bytes, {len(asset.get('meshes', []))} meshes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--library", type=Path, default=Path(r"D:\ARQUITECTURA 3D\Biblioteca 3D gratuita"))
    parser.add_argument("--blender", type=Path, default=Path(r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"))
    args = parser.parse_args()
    document, payload = read_glb(args.input)
    base = "02 Especializados/Iglesia Jerusalén - activos de Internet 2027-01-08/Audio_Musica"
    props = [
        (f"{base}/synthesizer-keyboard.glb", "B27 · B1C · Teclado Taller cuerpo", {"translation": [14.65, 8.960, -5.365], "scale": [0.6586, 0.283, 0.574], "rotation": [0, 1, 0, 0]}),
        (f"{base}/piano-bench.glb", "B27 · B1C · Banco Taller teclado", {"translation": [14.65, 8.445, -6.06], "scale": [0.36, 0.335, 0.35]}),
        ("01 Uso habitual/07 Vegetacion/potted_plant_04/potted_plant_04_1k.gltf", "B27 · B1C · Maceta Taller mesa", {"translation": [7.49, 8.760, -7.40]}),
    ]
    existing = any("Taller" in n.get("name", "") for n in document["nodes"])
    names = {"B27 · B1C · Teclado cuerpo", "B27 · B1C · Teclado teclas"}
    original_nodes = [n for n in document["nodes"] if n.get("name") in names]
    assert len(original_nodes) == 2
    for node in original_nodes:
        node.pop("mesh", None)
    if existing:
        props = []
    assert not any("Taller altar" in n.get("name", "") for n in document["nodes"])
    # The raised platform ends at y=1.00. Leave both side doors and centre clear.
    props.extend([
        (f"{base}/digital-piano.glb", "Taller altar · Piano digital", {"translation": [6.5, 1.594, -26.89], "scale": [0.74]*3, "rotation": [0,1,0,0]}),
        (f"{base}/piano-bench.glb", "Taller altar · Banco de piano", {"translation": [6.5, 1.225, -27.48], "scale": [0.36,0.335,0.35]}),
        (f"{base}/music-stand.glb", "Taller altar · Atril de partituras", {"translation": [12.45, 1.585, -26.93], "scale": [0.62]*3}),
        (f"{base}/microphone-stand.glb", "Taller altar · Pie de micrófono", {"translation": [13.53, 1.756, -26.94], "scale": [0.79]*3}),
    ])
    script = Path(__file__).with_name("prepare-taller-prop.py")
    with tempfile.TemporaryDirectory() as temp:
        for index, (relative, name, placement) in enumerate(props):
            source = args.library / relative
            optimized = Path(temp) / f"prop-{index}.glb"
            subprocess.run([str(args.blender), "--background", "--python", str(script), "--", str(source), str(optimized)], check=True)
            append_prop(document, payload, optimized, name, placement)
    write_glb(args.output, document, payload)


if __name__ == "__main__":
    main()
