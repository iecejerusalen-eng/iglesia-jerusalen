"""Build a mobile GLB with identical nodes, geometry and collision surfaces.
Retain color/emissive maps at 128 px and omit costly normal/ORM maps.
Usage: python scripts/modelo-ligero.py source.glb output.glb
"""
import io
import json
import struct
import sys
from pathlib import Path
from PIL import Image

source, target = map(Path, sys.argv[1:3])
raw = source.read_bytes()
length = struct.unpack_from('<I', raw, 12)[0]
doc = json.loads(raw[20:20+length])
bin_start = 20 + length + 8
binary = raw[bin_start:]
# Keep the original node, mesh and accessor indices intact.
def prune(obj):
    if not isinstance(obj, dict):
        return
    for key in list(obj):
        if key.endswith('Texture') and key not in ('baseColorTexture', 'emissiveTexture'):
            del obj[key]
        else:
            prune(obj[key])
for mat in doc.get('materials', []):
    prune(mat)
    pbr = mat.get('pbrMetallicRoughness', {})
    if 'metallicRoughnessTexture' not in pbr:
        pbr.setdefault('roughnessFactor', .8)

used = set()
def find(obj):
    if not isinstance(obj, dict):
        return
    for key, value in obj.items():
        if key.endswith('Texture') and isinstance(value, dict) and 'index' in value:
            used.add(value['index'])
        else:
            find(value)
for mat in doc.get('materials', []):
    find(mat)
textures = doc.get('textures', [])
images = doc.get('images', [])
used_images = sorted({textures[i]['source'] for i in used if 'source' in textures[i]})
image_map = {old: new for new, old in enumerate(used_images)}
texture_map = {old: new for new, old in enumerate(sorted(used))}
def remap(obj):
    if not isinstance(obj, dict):
        return
    for key, value in obj.items():
        if key.endswith('Texture') and isinstance(value, dict) and 'index' in value:
            value['index'] = texture_map[value['index']]
        else:
            remap(value)
for mat in doc.get('materials', []):
    remap(mat)
doc['textures'] = [dict(textures[i], source=image_map[textures[i]['source']]) for i in sorted(used)]
image_views = {im['bufferView'] for im in images if 'bufferView' in im}
views = doc['bufferViews']
out = bytearray()
new_views = []
view_map = {}
def append(data, metadata):
    out.extend(b'\0' * (-len(out) % 4))
    v = dict(metadata, buffer=0, byteOffset=len(out), byteLength=len(data))
    out.extend(data)
    new_views.append(v)
    return len(new_views)-1
for i, view in enumerate(views):
    if i in image_views:
        continue
    offset = view.get('byteOffset', 0)
    view_map[i] = append(binary[offset:offset+view['byteLength']], view)
new_images = []
dedup = {}
for i in used_images:
    im = images[i]
    if 'bufferView' not in im:
        raise ValueError('External images are unsupported')
    view = views[im['bufferView']]
    offset = view.get('byteOffset', 0)
    img = Image.open(io.BytesIO(binary[offset:offset+view['byteLength']]))
    img.thumbnail((128,128), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    if 'A' in img.getbands() or 'transparency' in img.info:
        img.convert('RGBA').save(buf, 'PNG', optimize=True)
        mime = 'image/png'
    else:
        img.convert('RGB').save(buf, 'JPEG', quality=76, optimize=True)
        mime = 'image/jpeg'
    data = buf.getvalue()
    if data not in dedup:
        dedup[data] = append(data, {})
    new_images.append({'bufferView': dedup[data], 'mimeType': mime})
# Draco extensions reference bufferViews independently of accessors.
for accessor in doc.get('accessors', []):
    if 'bufferView' in accessor:
        accessor['bufferView'] = view_map[accessor['bufferView']]
    for part in accessor.get('sparse', {}).values():
        if isinstance(part, dict) and 'bufferView' in part:
            part['bufferView'] = view_map[part['bufferView']]
for mesh in doc['meshes']:
    for primitive in mesh['primitives']:
        ext = primitive.get('extensions', {}).get('KHR_draco_mesh_compression')
        if ext:
            ext['bufferView'] = view_map[ext['bufferView']]
doc['images'] = new_images
doc['bufferViews'] = new_views
doc['buffers'][0]['byteLength'] = len(out)
out.extend(b'\0' * (-len(out) % 4))
data = json.dumps(doc, separators=(',', ':'), ensure_ascii=False).encode()
data += b' ' * (-len(data) % 4)
target.write_bytes(struct.pack('<4sIIII', b'glTF', 2, 28+len(data)+len(out),len(data),0x4e4f534a)+data+struct.pack('<I4s',len(out),b'BIN\0')+out)
print(f'{source.stat().st_size} -> {target.stat().st_size} bytes')
