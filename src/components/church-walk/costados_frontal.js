import { BoxGeometry, Mesh, Vector3 } from 'three';

// Restore continuous plaster on the two plain side elevations of B1.
// The imported wall is assembled from coplanar pieces, including the
// children's floor edge and terrace stair enclosure. Under grazing light
// they expose concrete strips and show gaps at the intermediate slab.
// This thin exterior render is restricted to the solid B1 side elevation,
// above the nave windows and below the existing parapet.
export function repararCostadosFrontal(root) {
  if (root.getObjectByName('B1_enlucido_lateral_izquierdo')) return;
  const left = root.getObjectByName('BLOQUES_1–2_|_muro_lateral_izquierdo_continuo');
  const right = root.getObjectByName('BLOQUES_1–2_|_muro_lateral_derecho_continuo');
  if (!left?.isMesh || !right?.isMesh || Array.isArray(right.material)) return;
  root.updateMatrixWorld(true);

  const material = root.getObjectByName('B2_·_Estuco_marfil')?.material.clone() ?? right.material.clone();
  material.name = 'B1 enlucido lateral';
  const lowerY = 6.75;
  const upperY = 13.02;
  const frontZ = -3.57;
  const rearZ = -11.36;

  for (const [side, x] of [['izquierdo', 1.465], ['derecho', 18.535]]) {
    const wall = new Mesh(
      new BoxGeometry(.055, upperY - lowerY, frontZ - rearZ),
      material
    );
    wall.name = 'B1_enlucido_lateral_' + side;
    wall.position.copy(root.worldToLocal(new Vector3(x, (lowerY + upperY) / 2, (frontZ + rearZ) / 2)));
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);
  }
  // Carry the existing blue corner finish over the exposed end of the
  // raised parapet, following the width of the imported corner pilaster.
  const corner = root.getObjectByName('ID136_Geometría_base_importada_·_frente_·_lado_izquierdo_·_niv');
  if (corner?.isMesh && !Array.isArray(corner.material)) {
    for (const [side, x] of [['izquierdo', 1.36], ['derecho', 18.64]]) {
      const trim = new Mesh(new BoxGeometry(.045, 3.8, .28), corner.material);
      trim.name = 'B1_remate_azul_' + side;
      trim.position.copy(root.worldToLocal(new Vector3(x, 12.29, -3.45)));
      root.add(trim);
    }
  }
  root.updateMatrixWorld(true);
}
