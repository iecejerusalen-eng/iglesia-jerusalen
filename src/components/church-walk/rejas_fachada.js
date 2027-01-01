import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

// Profile measured from the jambs and crown of the existing B32 surrounds.
// The four old rectangular grilles are behind the newer ornamental ironwork.
// Their upper bars were never trimmed to the arch and show above its frame.
const openings = [
  { center: 1.825, spring: 1.560, radius: .755 },
  { center: 5.175, spring: 1.560, radius: .755 },
  { center: 14.775, spring: 1.560, radius: .755 },
  { center: 18.250, spring: 1.840, radius: .760 },
];
const legacyBar = /Cerramiento_·_reja_de_vano_([1-4])_·_barrote_o_marco_de_reja/;
const epsilon = 1e-7;

function archPlanes({ center, spring, radius }) {
  // Metal edges penetrate the blue surround by 15 mm to avoid open seams.
  const r = radius + .015;
  const points = [];
  for (let i = 0; i <= 32; i++) {
    const angle = Math.PI * i / 32;
    points.push(new Vector3(center + r * Math.cos(angle), spring + r * Math.sin(angle), 0));
  }
  return points.slice(0, -1).map((point, index) => {
    const direction = points[index + 1].clone().sub(point).normalize();
    return { point, direction, normal: new Vector3(-direction.y, direction.x, 0) };
  });
}

function appendUnique(points, value) {
  if (!points.some(point => point.distanceToSquared(value) < 1e-12)) points.push(value);
}

// Each original bar or diagonal frame is an independent closed box. Clip
// its polygon faces against the sampled curved surround and create caps on
// all cuts. The mesh and its transform remain the same door-owned object.
function trimBar(mesh, planes) {
  const source = mesh.geometry;
  const position = source.getAttribute('position');
  const index = source.index;
  if (!position || !index || index.count !== 36) return false;
  const world = Array.from({ length: position.count }, (_, i) =>
    new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
  if (planes.every(({point, normal}) => world.every(vertex =>
    vertex.clone().sub(point).dot(normal) >= -epsilon))) return false;

  let faces = [];
  for (let i = 0; i < index.count; i += 3) {
    faces.push([world[index.getX(i)], world[index.getX(i+1)], world[index.getX(i+2)]]);
  }

  for (const {point, direction, normal} of planes) {
    const next = [], edge = [];
    const distance = vertex => vertex.clone().sub(point).dot(normal);
    for (const face of faces) {
      const clipped = [];
      for (let i = 0; i < face.length; i++) {
        const a = face[i], b = face[(i+1) % face.length];
        const da = distance(a), db = distance(b);
        if (da >= -epsilon) appendUnique(clipped, a);
        if ((da < -epsilon && db > epsilon) || (da > epsilon && db < -epsilon)) {
          const hit = a.clone().lerp(b, da / (da - db));
          appendUnique(clipped, hit);
          appendUnique(edge, hit);
        } else if (Math.abs(da) < epsilon) {
          appendUnique(edge, a);
        }
      }
      if (clipped.length >= 3) next.push(clipped);
    }
    if (!next.length) {
      mesh.visible = false;
      mesh.userData.rejaRecortada = true;
      return true;
    }
    if (edge.length >= 3 && faces.some(face => face.some(vertex => distance(vertex) < -epsilon))) {
      const center = edge.reduce((sum, vertex) => sum.add(vertex), new Vector3()).multiplyScalar(1/edge.length);
      const angle = vertex => {
        const v = vertex.clone().sub(center);
        return Math.atan2(v.z, v.dot(direction));
      };
      edge.sort((a,b) => angle(a)-angle(b));
      next.push(edge);
    }
    faces = next;
  }

  const inverse = mesh.matrixWorld.clone().invert();
  const positions = [], uv = [];
  for (const face of faces) {
    for (let i = 1; i < face.length-1; i++) {
      const [a,b,c] = [face[0],face[i],face[i+1]];
      if (b.clone().sub(a).cross(c.clone().sub(a)).lengthSq() < 1e-14) continue;
      for (const vertex of [a,b,c]) {
        positions.push(...vertex.clone().applyMatrix4(inverse).toArray());
        uv.push(vertex.x, vertex.y);
      }
    }
  }
  if (!positions.length) {
    mesh.visible = false;
    return true;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  mesh.geometry = geometry;
  mesh.userData.rejaRecortada = true;
  return true;
}

// Apply after other structural repairs. No duplicate grille is introduced
// and the centre sliding gates and right side access are untouched.
export function repararRejasFachada(root) {
  if (root.userData.rejasFachadaReparadas) return root.userData.rejasFachadaReparadas;
  root.updateMatrixWorld(true);
  const profiles = openings.map(archPlanes);
  let inspected = 0, trimmed = 0;
  root.traverse(mesh => {
    const match = mesh.name.match(legacyBar);
    if (!mesh.isMesh || !match) return;
    inspected++;
    if (trimBar(mesh, profiles[Number(match[1])-1])) trimmed++;
  });
  const result = { inspected, trimmed };
  root.userData.rejasFachadaReparadas = result;
  return result;
}
