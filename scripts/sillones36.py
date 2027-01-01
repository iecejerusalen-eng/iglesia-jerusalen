"""Sofás oscuros del altar, basados en las referencias IJ-FOTO-009 y 050."""
import argparse
import json
import math
from pathlib import Path
import struct

import numpy as np
from instrumentos35 import compressed


def main(source, target):
    raw = source.read_bytes()
    size = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20:20+size])
    binary = bytearray(raw[28+size:])
    if doc["asset"].get("extras", {}).get("sillones36"):
        raise ValueError("Los sillones ya están integrados")
    node, = [n for n in doc["nodes"] if n.get("name", "").endswith("butaca negra")]

    def material(name, color, roughness, metallic=0):
        doc["materials"].append({"name": name, "doubleSided": True,
             "pbrMetallicRoughness": {"baseColorFactor": [*color, 1],
                                      "roughnessFactor": roughness,
                                      "metallicFactor": metallic}})
        return len(doc["materials"])-1

    leather = material("Cuero oscuro del altar", [.027,.019,.016], .38)
    seam = material("Costuras de cuero", [.055,.035,.023], .52)
    wood = material("Madera oscura de sillones", [.062,.028,.014], .44)
    batches = {m: ([], [], []) for m in (leather, seam, wood)}

    def rounded(center, dimensions, radius, mat):
        positions, faces, normals = batches[mat]
        half = np.array(dimensions)/2
        radius = min(radius, float(half.min())*.97)
        inner = half-radius
        center = np.array(center)
        # Project face grids to a rounded box. Analytic normals keep edges smooth.
        for axis in range(3):
            u, v = (axis+1)%3, (axis+2)%3
            for sign in (-1, 1):
                start = len(positions)
                us = [-half[u], -inner[u], inner[u], half[u]]
                vs = [-half[v], -inner[v], inner[v], half[v]]
                for a in us:
                    for b in vs:
                        point = np.zeros(3)
                        point[axis], point[u], point[v] = sign*half[axis], a, b
                        core = np.clip(point, -inner, inner)
                        normal = point-core
                        normal /= np.linalg.norm(normal)
                        positions.append((center+core+radius*normal).tolist())
                        normals.append(normal.tolist())
                for i in range(3):
                    for j in range(3):
                        a = start+i*4+j
                        tri = [(a,a+4,a+5),(a,a+5,a+1)]
                        faces.extend(tri if sign > 0 else [t[::-1] for t in tri])

    # Preserve the two original sofa footprints and face them toward the nave.
    for cx in (7.0525, 12.9475):
        z = -28.275
        for dx in (-.64,.64):
            for dz in (-.24,.24):
                rounded((cx+dx,1.075,z+dz), (.095,.15,.095), .014, wood)
        rounded((cx,1.255,z), (1.56,.22,.70), .065, leather)
        rounded((cx,1.18,z), (1.57,.045,.70), .017, wood)
        for dx in (-.71,.71):
            rounded((cx+dx,1.59,z+.01), (.18,.46,.69), .075, leather)
        for dx in (-.335,.335):
            rounded((cx+dx,1.46,z+.095), (.65,.17,.48), .06, leather)
            rounded((cx+dx,1.395,z+.31), (.62,.015,.018), .006, seam)
            rounded((cx+dx,1.80,z-.235), (.67,.72,.20), .075, leather)
            # Buttons and inset upholstery divisions on the backrest.
            for row in range(2):
                for col in range(3 if row == 0 else 2):
                    x = cx+dx+(col-(2 if row == 0 else 1)/2)*.175
                    y = 1.70+row*.21
                    rounded((x,y,z-.127), (.044,.044,.026), .012, seam)

    primitives = []
    for mat, (positions, faces, normals) in batches.items():
        prim = compressed(doc, binary, np.array(positions), np.array(faces),
                          np.array(normals))
        prim["material"] = mat
        primitives.append(prim)
    doc["meshes"].append({"name":"Sillones del altar", "primitives":primitives})
    node["mesh"] = len(doc["meshes"])-1
    doc["asset"].setdefault("extras", {})["sillones36"] = True
    binary.extend(bytes(-len(binary)%4))
    doc["buffers"][0]["byteLength"] = len(binary)
    metadata = json.dumps(doc,ensure_ascii=False,separators=(",",":")).encode()
    metadata += b" "*(-len(metadata)%4)
    target.write_bytes(struct.pack("<4sIII4s",b"glTF",2,28+len(metadata)+len(binary),
                       len(metadata),b"JSON")+metadata+struct.pack("<I4s",len(binary),b"BIN\0")+binary)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    args = parser.parse_args()
    if args.source.resolve() == args.target.resolve():
        parser.error("Se requieren archivos distintos")
    main(args.source, args.target)
