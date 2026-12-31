import * as THREE from 'three';

const norm = s => (s || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
const EPS = 1e-7;

// Clip triangles only inside the measured rectangular projection of the existing door.
export function cutFrame(source, matrix, bounds) {
  if (Object.keys(source.morphAttributes).length || source.morphTargetsRelative ||
      Object.keys(source.attributes).some(k => {
        const a = source.getAttribute(k);
        return a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array);
      })) throw Error('Atributos de muro no compatibles');
  const attrs = Object.entries(source.attributes);
  const pos = source.getAttribute('position');
  if (!pos || pos.itemSize !== 3) throw Error('Posiciones del muro inválidas');
  const values = Object.fromEntries(attrs.map(([k,a]) => [k, Array.from(a.array)]));
  const world = [];
  for (let i = 0; i < pos.count; i++) {
    const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(matrix);
    world.push([p.x, p.y, p.z]);
  }
  const planes = [
    [0, bounds.min.x, 1], [0, bounds.max.x, -1],
    [1, bounds.min.y, 1], [1, bounds.max.y, -1],
    [2, bounds.min.z, 1], [2, bounds.max.z, -1]
  ];
  const distance = (i, plane) => (world[i][plane[0]] - plane[1]) * plane[2];
  function interpolate(a, b, t) {
    const i = world.length;
    world.push(world[a].map((v,k) => v + (world[b][k] - v) * t));
    for (const [k, attr] of attrs) {
      for (let c = 0; c < attr.itemSize; c++) {
        const x = values[k][a * attr.itemSize + c], y = values[k][b * attr.itemSize + c];
        values[k].push(x + (y - x) * t);
      }
    }
    return i;
  }
  function split(poly, plane) {
    const inside = [], outside = [];
    for (let j = 0; j < poly.length; j++) {
      const a = poly[j], b = poly[(j+1)%poly.length];
      const da = distance(a, plane), db = distance(b, plane);
      if (da >= -EPS) inside.push(a);
      if (da <= EPS) outside.push(a);
      if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) {
        const q = interpolate(a,b,da/(da-db)); inside.push(q); outside.push(q);
      }
    }
    return [inside,outside];
  }
  const ix = source.index, count = ix ? ix.count : pos.count;
  if (count % 3 || source.drawRange.start !== 0 || source.drawRange.count < count)
    throw Error('Rango de triángulos parcial');
  const ranges = source.groups.length ? source.groups : [{start:0,count,materialIndex:0}];
  const out = [], groups = [];
  function fan(poly) { for (let j=1;j+1<poly.length;j++) out.push(poly[0],poly[j],poly[j+1]); }
  let changed = 0;
  for (const group of ranges) {
    if (group.start % 3 || group.count % 3 || group.start + group.count > count) throw Error('Grupo inválido');
    const start = out.length;
    for (let j=group.start;j<group.start+group.count;j+=3) {
      const tri = [0,1,2].map(k => ix ? ix.getX(j+k) : j+k);
      if (planes.some(p => tri.every(i => distance(i,p) <= EPS))) { out.push(...tri); continue; }
      let poly = tri;
      for (const plane of planes) {
        if (poly.length < 3) break;
        const [inside,outside] = split(poly,plane);
        fan(outside); poly = inside;
      }
      if (poly.length >= 3) changed++;
    }
    groups.push({start,count:out.length-start,materialIndex:group.materialIndex});
  }
  if (!changed) throw Error('No se encontraron caras dentro del hueco');
  const result = new THREE.BufferGeometry();
  for (const [k,a] of attrs) result.setAttribute(k,new THREE.Float32BufferAttribute(values[k],a.itemSize));
  result.setIndex(out); for (const g of groups) result.addGroup(g.start,g.count,g.materialIndex);
  result.computeBoundingBox(); result.computeBoundingSphere();
  return {geometry:result, changed};
}


// The front frame ID1151 is represented as a solid box across the existing
// independent wooden leaf ID1542. Preserve its jambs and lintel. Geometry
// replacement is local to this scene and never writes the original GLB.
export function repairFrontOpeningB32(root) {
  root.updateWorldMatrix(true, true);
  const find = id => {
    const matches = [];
    root.traverse(o => { if (o.isMesh && norm(o.name).startsWith(id)) matches.push(o); });
    return matches.length === 1 ? matches[0] : null;
  };
  const frame = find('id1151accesofrontal'), leaf = find('id1542accesofrontal');
  if (!frame || !leaf) return { available: false };
  if (frame.userData.b32FrontOpening) return { available: true, changed: 0 };
  const frameBox = new THREE.Box3().setFromObject(frame);
  const leafBox = new THREE.Box3().setFromObject(leaf);
  const expected = [8.56,.15,-3.04,11.44,3.05,-2.89, 8.72,.15,-2.96,11.28,2.90,-2.85];
  if ([...frameBox.min.toArray(), ...frameBox.max.toArray(), ...leafBox.min.toArray(), ...leafBox.max.toArray()]
      .some((v,i) => Math.abs(v-expected[i]) > .015)) return { available: false };
  const bounds = new THREE.Box3(
    new THREE.Vector3(leafBox.min.x, frameBox.min.y-.005, frameBox.min.z-.005),
    new THREE.Vector3(leafBox.max.x, leafBox.max.y, frameBox.max.z+.005)
  );
  try {
    const duplicateMaterials = ['exteriorijnogal', 'exteriorijcedro','exteriorijvidriopuerta'];
    const duplicateBounds = bounds.clone();duplicateBounds.min.z=-2.86;duplicateBounds.max.z=-2.68;
    const duplicates=[];
    for (const id of duplicateMaterials) {
      const mesh=find(id);
      if (!mesh) throw new Error('Capa exterior de la puerta no identificada: '+id);
      const cut=cutFrame(mesh.geometry,mesh.matrixWorld,duplicateBounds);
      duplicates.push({mesh,cut});
    }
    // Duplicate cedar panel across the leaf and shell intersecting existing stair treads.
    for (const [name, low, high] of [

      ['exteriorid2409',[18.48,2.79,-24.8],[19.62,5.17,-24.52]]
    ]) {
      const mesh = find(name);
      if (mesh) mesh.geometry = cutFrame(mesh.geometry, mesh.matrixWorld,
        new THREE.Box3(new THREE.Vector3(...low), new THREE.Vector3(...high))).geometry;
    }
    const source = frame.geometry;
    const {geometry, changed} = cutFrame(source, frame.matrixWorld, bounds);
    // Explicit inward-facing jambs and lintel close the clipped frame volume.
    const x0=bounds.min.x, x1=bounds.max.x, y0=frameBox.min.y, y1=bounds.max.y;
    const z0=frameBox.min.z, z1=frameBox.max.z;
    const inverse=frame.matrixWorld.clone().invert();
    const faces=[[[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]], [[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[x1,y0,z0]], [[x0,y1,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1]]];
    const positions=faces.flatMap(f => f.flatMap(p => new THREE.Vector3(...p).applyMatrix4(inverse).toArray()));
    const caps=new THREE.BufferGeometry();
    caps.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
    caps.setIndex([0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11]);
    caps.computeVertexNormals();
    caps.setAttribute('uv', new THREE.Float32BufferAttribute(faces.flatMap(() => [0,0,0,1,1,1,1,0]),2));
    const capMesh=new THREE.Mesh(caps,frame.material);capMesh.name='Remate interior del marco frontal B32';
    frame.add(capMesh);frame.geometry=geometry; for (const {mesh,cut} of duplicates) mesh.geometry=cut.geometry;
    frame.userData.b32FrontOpening=true;
    return { available:true, changed: changed+duplicates.reduce((n,{cut})=>n+cut.changed,0) };
  } catch (error) {
    console.warn('No se pudo corregir el marco frontal B32:',error.message);
    return { available:false };
  }
}
