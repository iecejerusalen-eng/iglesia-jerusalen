"""Adaptación paramétrica del Taller 3D para B32. Requiere numpy y DracoPy."""
import json
import struct
import sys
from pathlib import Path

import DracoPy
import numpy as np


def carpentry(trim):
    # Metros locales desde la base. El orador queda hacia -Z.
    pieces = []
    if trim:
        pieces.extend([
            (.55, .45, 0, .028), (.55, .45, .135, .155),
            (.51, .41, .155, .18), (.57, .41, 1, 1.04),
        ])
    else:
        pieces.extend([(.54, .44, .028, .135), (.52, .42, .18, 1, .32, .31)])

    for width, depth, bottom, top, *taper in pieces:
        upper_width, upper_depth = taper or (width, depth)
        yield [(x*w/2, y, z*d/2)
               for y,w,d in [(bottom,width,depth),(top,upper_width,upper_depth)]
               for x,z in [(-1,-1),(-1,1),(1,1),(1,-1)]]

    # Tope alto al frente y repisa baja para libros junto al lector.
    width, start, end, height = (.68, .205, .24, .045) if trim else (.72, -.25, .25, .05)
    level = .05 if trim else 0
    yield [(x*width/2, 1.078 + .16*z + level + y, z)
           for y in [0,height] for x,z in [(-1,start),(-1,end),(1,end),(1,start)]]


def replace(doc, data, node, trim):
    primitive = doc['meshes'][node['mesh']]['primitives'][0]
    extension = primitive['extensions']['KHR_draco_mesh_compression']
    view = doc['bufferViews'][extension['bufferView']]
    offset = view['byteOffset']
    mesh = DracoPy.decode(bytes(data[offset:offset+view['byteLength']]))
    inside = np.all((mesh.points > [9.5,.99,-26.85]) &
                    (mesh.points < [10.5,2.2,-26.1]), axis=1)
    assert inside.any() and not np.any(
                                      inside[mesh.faces].any(1) != inside[mesh.faces].all(1))
    ids, inverse = np.unique(mesh.faces[~inside[mesh.faces].all(1)].flatten(), return_inverse=True)
    positions = mesh.points[ids].tolist()
    normals = mesh.normals[ids].tolist()
    uv = mesh.tex_coord[ids].tolist()
    faces = inverse.reshape(-1,3).tolist()
    for box in carpentry(trim):
        for corners in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
            quad = np.array(box)[list(corners)] + [10,1,-26.28]
            a,b = quad[1]-quad[0],quad[3]-quad[0]
            normal = np.cross(a,b)
            i = len(positions)
            positions.extend(quad)
            normals.extend([normal / np.linalg.norm(normal)]*4)
            u,v = np.linalg.norm(a),np.linalg.norm(b)
            uv.extend([(0,0),(u,0),(u,v),(0,v)])
            faces.extend([(i,i+1,i+2),(i,i+2,i+3)])

    encoded = DracoPy.encode(np.array(positions), np.array(faces,dtype=np.uint32),
                             normals=np.array(normals), tex_coord=np.array(uv),
                             quantization_bits=15, compression_level=7)
    decoded = DracoPy.decode(encoded)
    extension['attributes'] = {('POSITION' if a['attribute_type']==0 else
                                'NORMAL' if a['attribute_type']==1 else 'TEXCOORD_0'):
                               a['unique_id'] for a in decoded.attributes}
    for key,index in primitive['attributes'].items():
        accessor = doc['accessors'][index]
        accessor['count'] = len(decoded.points)
        if key == 'POSITION':
            accessor.update(min=decoded.points.min(0).tolist(),max=decoded.points.max(0).tolist())
    index = len(doc['accessors'])
    doc['accessors'].append(dict(componentType=5123,count=decoded.faces.size,type='SCALAR'))
    primitive['indices'] = index
    view.update(byteOffset=len(data),byteLength=len(encoded))
    data.extend(encoded)
    data.extend(bytes(-len(data)%4))


def main(source, target):
    raw = Path(source).read_bytes()
    size = struct.unpack_from('<I',raw,12)[0]
    doc = json.loads(raw[20:20+size])
    data = bytearray(raw[28+size:])
    if not doc['asset'].get('extras',{}).get('pulpito35'):
        for trim,name in enumerate(['madera altar','moldura madera']):
            node, = [n for n in doc['nodes'] if n.get('name','').endswith(name)]
            replace(doc,data,node,trim)
        doc['asset'].setdefault('extras',{})['pulpito35'] = True
        doc['buffers'][0]['byteLength'] = len(data)
    metadata = json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
    metadata += b' '*(-len(metadata)%4)
    header = struct.pack('<4sIII4s',b'glTF',2,28+len(metadata)+len(data),len(metadata),b'JSON')
    Path(target).write_bytes(header+metadata+struct.pack('<I4s',len(data),b'BIN\0')+data)


if __name__ == '__main__':
    main(*sys.argv[1:])
