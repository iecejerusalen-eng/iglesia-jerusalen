import { cutFrame } from './reparaciones_accesos_b32.js';
import { Box3, Matrix4, Vector3 } from 'three';

// La madera frontal agrupa ambas hojas en una malla con dos conjuntos de caras.
function splitWood(mesh) {
  const original = mesh.geometry;
  const other = mesh.clone(false);
  const bounds = new Box3().setFromObject(mesh).expandByScalar(.1);
  const halves = [0,1].map(i => {
    const cut = bounds.clone();
    if (i) cut.max.x = 10;
    else cut.min.x = 10;
    return cutFrame(original,mesh.matrixWorld,cut).geometry;
  });
  mesh.parent.add(other);
  [mesh,other].forEach((part,i) => {
    part.geometry = halves[i];
    const box = new Box3(), point = new Vector3();
    for (const idx of part.geometry.index.array)
      box.expandByPoint(point.fromBufferAttribute(part.geometry.attributes.position,idx));
    part.geometry.boundingBox = box;
  });
  return { other, restore() {
    other.removeFromParent();
    other.geometry.dispose();
    mesh.geometry.dispose();
    mesh.geometry = original;
  }};
}

export function createPasoDependencia(root, names, mode = 'hinge') {
  const normalize = s => (s || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  const wanted = names.map(normalize), matches = wanted.map(() => []);
  root.traverse(o => {
    const i = wanted.indexOf(normalize(o.name));
    if (i >= 0) matches[i].push(o);
  });
  if (!names.length || matches.some(a => a.length !== 1)) return { available: false };
  const parts = matches.flat();
  root.updateWorldMatrix(true,true);
  const bounds = new Box3();
  const owned = new Set();
  const wood = parts.find(o => /^ID1542/.test(o.name));
  const split = wood && splitWood(wood);
  if (split) parts.push(split.other);
  const items = parts.map(object => {
    object.traverse(child => owned.add(child));
    const box = new Box3().setFromObject(object);
    bounds.union(box);
    return { object, center: box.getCenter(new Vector3()), initial: object.matrix.clone(),
      world: object.matrixWorld.clone(), inverse: object.parent.matrixWorld.clone().invert() };
  });
  const axis = bounds.max.x - bounds.min.x > bounds.max.z - bounds.min.z ? 'x' : 'z';
  const span = bounds.max[axis] - bounds.min[axis];
  const hinge = typeof mode === 'object' ? mode : {};
  const pivot = bounds.getCenter(new Vector3());
  pivot[axis] = hinge.hinge === 'max' ? bounds.max[axis] : bounds.min[axis];
  const toOrigin = new Matrix4().makeTranslation(-pivot.x,-pivot.y,-pivot.z);
  const back = new Matrix4().makeTranslation(pivot.x,pivot.y,pivot.z);
  const motion = new Matrix4(), local = new Matrix4();
  let progress = 0, target = 0;
  function update(dt) {
    if (progress === target) return;
    const delta = Math.max(0,Math.min(dt,.1)) / .68;
    progress = target ? Math.min(1,progress+delta) : Math.max(0,progress-delta);
    const t = progress * progress * (3 - 2 * progress);
    for (const { object, center, initial, world, inverse } of items) {
      if (mode === 'front') {
        motion.makeTranslation((center.x < 10 ? -1 : 1)*1.31*t,0,0);
      } else if (mode === 'street') {
        // Each complete leaf slides away from the doorway at the same speed.
        motion.makeTranslation((center.x < 10 && !/^ID1415/.test(object.name) ? -1 : 1)*(span/2+.04)*t,0,0);
      } else if (mode === 'gate') {
        motion.makeTranslation(-(bounds.max.x-bounds.min.x+.04)*t,0,0);
      } else {
        // Apply the same rotation to every part of one leaf; using each
        // part's center could split a multi-material door in half.
        const direction = hinge.direction ?? (axis === 'x' || pivot.x < 10 ? 1 : -1);
        motion.makeRotationY(direction*t*Math.PI/2).premultiply(back).multiply(toOrigin);
      }
      local.copy(inverse).multiply(motion).multiply(world);
      (progress ? local : initial).decompose(object.position,object.quaternion,object.scale);
      object.updateMatrixWorld(true);
    }
  }
  // The closing path covers the swept volume, not only the threshold. Keep a
  // visitor in a hinge swing or sliding track from being trapped by the leaf.
  const swept = bounds.clone();
  const originalCenter = bounds.getCenter(new Vector3());
  if (mode === 'front') swept.expandByVector(new Vector3(1.32,0,0));
  else if (mode === 'street') swept.expandByVector(new Vector3(span/2+.04,0,0));
  else if (mode === 'gate') swept.min.x -= span+.04;
  else {
    const direction = hinge.direction ?? (axis === 'x' || pivot.x < 10 ? 1 : -1);
    const box = bounds.clone().applyMatrix4(new Matrix4().makeRotationY(direction*Math.PI/2).premultiply(back).multiply(toOrigin));
    swept.union(box);
  }
  const occupied = (x,y,z) => y + 1.72 > swept.min.y && y < swept.max.y &&
    x >= swept.min.x-.24 && x <= swept.max.x+.24 && z >= swept.min.z-.24 && z <= swept.max.z+.24;
  return { available:true, owns: o => owned.has(o), update, occupied,
    center:originalCenter, bounds,
    setOpen(open) { target = Number(open); },
    toggle() { target = 1-target; },
    dispose() { target = 0; while (progress > 0) update(.1); split?.restore(); },
    get open() { return target === 1; },
    get passable() { return progress === 1; },
    get settled() { return progress === target; }
  };
}
