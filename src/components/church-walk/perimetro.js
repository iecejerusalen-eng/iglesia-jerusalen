import { BoxGeometry, Mesh, Vector3 } from 'three';

// IJ-FOTO-024 and IJ-FOTO-038 show the solid median walls alongside the
// rear stair and passage. Bring those last sections up to the established
// nave eave, leaving the lower part of the original enclosure in place.
// The transition near the rear is provisional until measured on site.
export function repararPerimetro(root) {
  if (root.getObjectByName('Medianero_trasero_izquierdo')) return;
  root.updateMatrixWorld(true);
  const left = root.getObjectByName('ID19_Geometría_base_importada_·_nave_principal_·_lado_izquierd');
  const right = root.getObjectByName('ID30_Geometría_base_importada_·_nave_principal_·_lado_derecho_');
  if (!left?.isMesh || !right?.isMesh) return;

  const lower = 3.739, upper = 7.28, front = -20.7, rear = -24.56;
  for (const [side, x, material] of [
    ['izquierdo', .09, left.material],
    ['derecho', 19.91, right.material]
  ]) {
    const wall = new Mesh(new BoxGeometry(.18, upper - lower, front - rear), material);
    wall.name = 'Medianero_trasero_' + side;
    wall.position.copy(root.worldToLocal(new Vector3(x, (upper + lower) / 2, (front + rear) / 2)));
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);
  }
  root.updateMatrixWorld(true);
}
