"""Replace the B32 nave seats with a shared, photo-referenced Taller 3D mesh."""
import argparse
import json
import math
from pathlib import Path
import struct

import DracoPy
import numpy as np


def append(items, item):
    items.append(item)
    return len(items) - 1


def align(data, padding=b"\0"):
    return data + padding * (-len(data) % 4)


def workshop_seat():
    # Dimensions and component layout from the Taller's crear_butaca.py.
    # Local forward is -Z, up is +Y. Each bevel is one planar chamfer.
    positions, normals, colors, faces = [], [], [], []
    steel, timber, fabric = (.032, .028, .024), (.21, .095, .042), (.56, .40, .24)

    def box(center, dimensions, color, bevel=0, tilt=0):
        x, y, z = np.array(dimensions) / 2
        c, s = math.cos(tilt), math.sin(tilt)
        rotation = np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
        def polygon(points):
            verts = np.asarray(points)
            normal = np.cross(verts[1]-verts[0], verts[2]-verts[0])
            if np.dot(normal, verts.mean(axis=0)) < 0:
                verts = verts[::-1]
                normal *= -1
            normal = rotation @ (normal / np.linalg.norm(normal))
            first = len(positions)
            positions.extend(verts @ rotation.T + center)
            normals.extend([normal] * len(verts))
            colors.extend([color] * len(verts))
            faces.extend((first, first+i, first+i+1) for i in range(1,len(verts)-1))
        if not bevel:
            rings = [[(-x,h,-z),(x,h,-z),(x,h,z),(-x,h,z)] for h in (-y,y)]
        else:
            # Profiled perimeter and a narrow bevel at the horizontal edges.
            rings = []
            for h,inset in [(-y,bevel*.5),(-y+bevel,0),(y-bevel,0),(y,bevel*.5)]:
                w,d,r = x-inset,z-inset,bevel*.6
                rings.append([(a,h,b) for a,b in [(-w+r,-d),(w-r,-d),(w,-d+r),
                    (w,d-r),(w-r,d),(-w+r,d),(-w,d-r),(-w,-d+r)]])
        polygon(rings[0])
        polygon(rings[-1])
        for lower,upper in zip(rings,rings[1:]):
            for i in range(len(lower)):
                k=(i+1)%len(lower)
                polygon([lower[i],lower[k],upper[k],upper[i]])

    for x in (-.22,.22):
        box((x,.035,.01),(.09,.07,.48),steel)
        box((x,.23,.06),(.045,.35,.07),steel)
        box((x,.48,-.10),(.032,.32,.045),steel)
        box((x,.645,-.025),(.07,.045,.39),timber)
    box((0,.40,-.035),(.47,.065,.48),steel)
    box((0,.465,-.045),(.46,.095,.44),fabric,.030)
    box((0,.63,.210),(.43,.49,.055),steel,0,math.radians(8))
    box((0,.745,.177),(.45,.39,.105),fabric,.033,math.radians(8))
    return np.array(positions), np.array(faces), np.array(normals), np.uint8(np.rint(np.array(colors)*255))


def transform(source, destination):
    raw = source.read_bytes()
    size = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20:20+size])
    binary = bytearray(raw[28+size:])
    nodes = doc["nodes"]
    if any(n.get("name","").startswith("B35 Butaca Taller") for n in nodes):
        raise ValueError("Las butacas B35 ya existen")
    def original(label):
        return next(n for n in nodes if n.get("name","").startswith("Nave detalle") and
                    n["name"].endswith(label))
    def compressed(points, faces, normals, material, colors=None):
        payload = DracoPy.encode(points.astype(float), faces.astype("uint32"),
            normals=normals.astype(float), colors=colors, quantization_bits=15, compression_level=8)
        decoded = DracoPy.decode(payload)
        offset = len(binary)
        binary.extend(align(payload))
        view = append(doc["bufferViews"],dict(buffer=0,byteOffset=offset,byteLength=len(payload)))
        attrs,ids={},{}
        for attr in decoded.attributes:
            kind=attr["attribute_type"]
            name={0:"POSITION",1:"NORMAL",2:"COLOR_0"}[kind]
            a=dict(componentType=5121 if kind==2 else 5126,count=len(decoded.points),type="VEC3")
            if kind==0:
                a.update(min=decoded.points.min(0).tolist(),max=decoded.points.max(0).tolist())
            if kind==2:
                a["normalized"]=True
            attrs[name]=append(doc["accessors"],a)
            ids[name]=attr["unique_id"]
        ix=append(doc["accessors"],dict(componentType=5123,count=decoded.faces.size,type="SCALAR"))
        return dict(attributes=attrs,indices=ix,material=material,mode=4,extensions={
            "KHR_draco_mesh_compression":dict(bufferView=view,attributes=ids)})
    # The black-metal primitive also includes PA and stage hardware.
    metal=original("metal negro")
    mesh=doc["meshes"][metal["mesh"]]
    prim=mesh["primitives"][0]
    view=doc["bufferViews"][prim["extensions"]["KHR_draco_mesh_compression"]["bufferView"]]
    start=view.get("byteOffset",0)
    decoded=DracoPy.decode(bytes(binary[start:start+view["byteLength"]]))
    seat_vertex=decoded.points[:,2]>-23
    mixed=seat_vertex[decoded.faces]
    if np.any(mixed.any(1)!=mixed.all(1)) or not mixed.any() or mixed.all():
        raise ValueError("La geometría de metal difiere de B32")
    vertices,indices=np.unique(decoded.faces[~mixed.any(1)],return_inverse=True)
    mesh["primitives"]=[compressed(decoded.points[vertices],indices.reshape(-1,3),
                                   decoded.normals[vertices],prim["material"])]
    for label in ("tapiz claro","tapiz arena","madera asiento"):
        del original(label)["mesh"]
    points, faces, normals, colors=workshop_seat()
    material=append(doc["materials"],dict(name="B35 Tapizado, madera y acero",pbrMetallicRoughness={
        "metallicFactor":0,"roughnessFactor":.78}))
    seat=append(doc["meshes"],dict(name="Butaca beige Taller 3D",primitives=[
        compressed(points,faces,normals,material,colors)]))
    roots=next(sc["nodes"] for sc in doc["scenes"] if nodes.index(metal) in sc["nodes"])
    for block,cx in enumerate((3.75,7.15,12.85,16.25),1):
        for row in range(5):
            for col in range(5):
                roots.append(append(nodes,dict(name=f"B35 Butaca Taller {block}-{row+1}-{col+1}",
                    mesh=seat,translation=[round(cx+(col-2)*.52,3),.029,round(-16.7-row*1.05,3)])))
    doc["buffers"][0]["byteLength"]=len(binary)
    header=align(json.dumps(doc,ensure_ascii=False,separators=(",",":")).encode(),b" ")
    output=(struct.pack("<4sII",b"glTF",2,28+len(header)+len(binary))+
            struct.pack("<I4s",len(header),b"JSON")+header+
            struct.pack("<I4s",len(binary),b"BIN\0")+binary)
    destination.write_bytes(output)
    print(f"100 butacas, {len(faces)} triángulos por butaca, {len(output):,} bytes")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    transform(args.input,args.output)
