"""Install the two locally catalogued altar instruments in a B32 GLB."""
import argparse
import io
import json
from pathlib import Path
import struct

import DracoPy
import numpy as np
from PIL import Image

LIBRARY = Path("D:/ARQUITECTURA 3D/output/Iglesia_Jerusalen_Activos_2027-01-08/Audio_Musica")
DRACO = "KHR_draco_mesh_compression"


def read(path):
    data = path.read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    return json.loads(data[20:20 + size]), bytearray(data[size + 28:])


def view_bytes(doc, binary, index):
    view = doc["bufferViews"][index]
    start = view.get("byteOffset", 0)
    return bytes(binary[start:start + view["byteLength"]])


def append_view(doc, binary, data):
    binary.extend(bytes(-len(binary) % 4))
    index = len(doc["bufferViews"])
    doc["bufferViews"].append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(data)})
    binary.extend(data)
    return index


def compressed(doc, binary, points, faces, normals, uv=None):
    data = DracoPy.encode(points.astype(float), faces.astype(np.uint32),
                          normals=normals.astype(float), tex_coord=None if uv is None else uv.astype(float),
                          quantization_bits=16, compression_level=8, normal_quantization_bits=12)
    mesh = DracoPy.decode(data)
    semantics = {0: "POSITION", 1: "NORMAL", 3: "TEXCOORD_0"}
    attrs, mapping = {}, {}
    for attribute in mesh.attributes:
        semantic = semantics[attribute["attribute_type"]]
        mapping[semantic] = attribute["unique_id"]
        acc = {"componentType": 5126, "count": len(mesh.points),
               "type": "VEC2" if semantic == "TEXCOORD_0" else "VEC3"}
        if semantic == "POSITION":
            acc.update(min=mesh.points.min(axis=0).tolist(), max=mesh.points.max(axis=0).tolist())
        attrs[semantic] = len(doc["accessors"])
        doc["accessors"].append(acc)
    indices = len(doc["accessors"])
    doc["accessors"].append({"componentType": 5125, "type": "SCALAR", "count": mesh.faces.size})
    return {"attributes": attrs, "indices": indices, "extensions": {DRACO: {
        "attributes": mapping, "bufferView": append_view(doc, binary, data)}}}


def remove_old_drums(doc, binary):
    materials = {"parche batería", "altavoz", "cromo", "latón"}
    changed = set()
    for node in doc["nodes"]:
        name = node.get("name", "")
        material = name.split(" · ")[-1]
        if not name.startswith("Nave detalle") or material not in materials:
            continue
        primitives = doc["meshes"][node["mesh"]]["primitives"]
        replacements = []
        for primitive in primitives:
            extension = primitive["extensions"][DRACO]
            mesh = DracoPy.decode(view_bytes(doc, binary, extension["bufferView"]))
            points = mesh.points
            inside = ((points >= [8.75, .98, -28.93]) & (points <= [11.19, 2.23, -27.6])).all(axis=1)
            removed = inside[mesh.faces].all(axis=1)
            if not removed.any():
                replacements.append(primitive)
                continue
            changed.add(material)
            faces = mesh.faces[~removed]
            if len(faces):
                used, indices = np.unique(faces, return_inverse=True)
                normal = mesh.get_attribute_by_unique_id(extension["attributes"]["NORMAL"])["data"]
                uv = mesh.tex_coord
                trimmed = compressed(doc, binary, points[used], indices.reshape(-1, 3),
                                     normal[used], None if uv is None else uv[used])
                replacements.append({**primitive, **trimmed})
        if replacements:
            primitives[:] = replacements
        else:
            del node["mesh"]
    if changed != materials:
        raise ValueError(f"Unexpected B32 drum materials: {changed}")


def add_asset(doc, binary, slug, name, center, scale, rotation):
    src, raw = read(LIBRARY / (slug + ".glb"))
    primitive = src["meshes"][0]["primitives"][0]

    def array(idx):
        acc = src["accessors"][idx]
        channels = {"VEC3": 3, "VEC2": 2, "SCALAR": 1}[acc["type"]]
        dtype = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[acc["componentType"]]
        return np.frombuffer(view_bytes(src, raw, acc["bufferView"]), dtype=dtype,
                             count=acc["count"] * channels, offset=acc.get("byteOffset", 0)).reshape(-1, channels)

    pos, normal, uv = (array(primitive["attributes"][k]) for k in ("POSITION", "NORMAL", "TEXCOORD_0"))
    new = compressed(doc, binary, pos, array(primitive["indices"]).reshape(-1, 3), normal, uv)
    textures = []
    for source in src["images"]:
        img = Image.open(io.BytesIO(view_bytes(src, raw, source["bufferView"]))).convert("RGB")
        img.thumbnail((512, 512), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        img.save(out, "JPEG", quality=84, optimize=True)
        textures.append(len(doc["textures"]))
        doc["textures"].append({"source": len(doc["images"])})
        doc["images"].append({"mimeType": "image/jpeg", "bufferView": append_view(doc, binary, out.getvalue())})
    mat = src["materials"][0]
    for target in (mat["normalTexture"], mat["pbrMetallicRoughness"]["baseColorTexture"],
                   mat["pbrMetallicRoughness"]["metallicRoughnessTexture"]):
        target["index"] = textures[src["textures"][target["index"]]["source"]]
    mat["name"] = name
    new["material"] = len(doc["materials"])
    doc["materials"].append(mat)
    doc["scenes"][doc.get("scene", 0)]["nodes"].append(len(doc["nodes"]))
    doc["nodes"].append({"mesh": len(doc["meshes"]), "name": name, "translation": center,
                         "scale": [scale] * 3, "rotation": rotation})
    doc["meshes"].append({"name": name, "primitives": [new]})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.resolve() == args.source.resolve():
        parser.error("Use a separate output path.")
    doc, binary = read(args.source)
    if any(n.get("name", "").startswith("Taller B35") for n in doc["nodes"]):
        parser.error("The instruments are already present.")
    remove_old_drums(doc, binary)
    add_asset(doc, binary, "drum-kit", "Taller B35 · Batería", [10, 1.685, -28.17], 1.0, [0, 0, 0, 1])
    add_asset(doc, binary, "electric-guitar", "Taller B35 · Guitarra eléctrica",
              [7.45, 1.568, -27.81], .60, [-.08, 0, 0, (1-.08**2)**.5])
    binary.extend(bytes(-len(binary) % 4))
    doc["buffers"][0]["byteLength"] = len(binary)
    data = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode()
    data += b" " * (-len(data) % 4)
    args.output.write_bytes(struct.pack("<4sIIII", b"glTF", 2, 28+len(data)+len(binary), len(data), 0x4e4f534a)
                            + data + struct.pack("<I4s", len(binary), b"BIN\0") + binary)


if __name__ == "__main__":
    main()
