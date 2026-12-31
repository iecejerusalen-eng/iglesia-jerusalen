import { Vector3, BoxGeometry, Mesh } from 'three';

// Virtual B32 layout. Keep the 23 existing risers and the office landing,
// moving the lower flight forward to clear the intermediate slab above it.
export function repararEscaleraB3(root) {
  const steps = [];
  let landing;
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    if (mesh.name.startsWith('B3_') && mesh.name.endsWith('_llegada_escalera_lateral')) landing = mesh;
    const id = Number(/^ID(\d+):?_/.exec(mesh.name)?.[1]);
    if ((id === 2069 || id >= 2080 && id <= 2185 && (id - 2080) % 7 === 0) || (id >= 3323 && id <= 3358 && (id - 3323) % 7 === 0)) {
      steps.push(mesh);
    }
  });
  if (!landing || steps.length !== 23 || root.getObjectByName('B3_extension')) return;
  const offset = 1.92;
  for (const step of steps) {
    const point = step.getWorldPosition(new Vector3());
    point.z += offset;
    point.y *= .835;
    step.scale.y *= .835;
    step.position.copy(step.parent.worldToLocal(point));
  }
  landing.quaternion.identity();
  landing.scale.setScalar(1);
  landing.geometry = new BoxGeometry(2.69, .14, 1.22);
  landing.position.copy(landing.parent.worldToLocal(new Vector3(18.215,3.67,-28.71)));
  const extension = new Mesh(new BoxGeometry(1.20, .14, offset + 1.35), landing.material);
  extension.name = 'B3_extension';
  extension.position.set(18.975, 3.05, -26.675 + offset / 2);
  root.add(extension);
  for (let i = 1; i <= 3; i++) {
    const stair = new Mesh(new BoxGeometry(1.23,.155,.25), landing.material);
    stair.position.set(18.975,3.0425+i*.155,-27.475-(i-1)*.25);
    stair.name = "B3_retorno_" + i;
    root.add(stair);
  }
  root.updateMatrixWorld(true);
}
