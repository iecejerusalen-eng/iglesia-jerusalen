import { BoxGeometry, Mesh, MeshStandardMaterial, Vector3 } from 'three';

// The imported B3 facade has the window panels and the upper spandrel, but
// no wall below the lower row. IJ-FOTO-064 shows plaster here, meeting the
// nave roof. Keep the window openings and the internal stair unchanged.
export function repararMurosB3(root) {
  if (root.getObjectByName('B3_muro_bajo_ventanas')) return;
  let original;
  root.traverse(o => {
    if (o.isMesh && o.name === 'Exterior_|_ID2409' && !Array.isArray(o.material)) {
      original = o.material;
    }
  });
  const plaster = original?.clone() ?? new MeshStandardMaterial({ color: 0xebe4d3, roughness: 1 });
  // The facade plane is z=-24.56. The front face remains flush with
  // the jambs, behind the existing condensers and roof flashing.
  for (const [name, x0, x1, y0, y1] of [
    // Seat the new spandrel slightly into the adjacent returns and below the
    // window sills. Exact edge-to-edge contact leaves light leaks at grazing
    // angles, especially where the stair meets the last bay.
    ['B3_muro_bajo_ventanas', .35, 19.65, 6.95, 12.02],
    // The last lower window has an unclosed right jamb in the source mesh.
    ['B3_jamba_derecha_inferior', 18.30, 19.62, 12, 13.38],
  ]) {
    const wall = new Mesh(new BoxGeometry(x1 - x0, y1 - y0, .18), plaster);
    wall.name = name;
    wall.position.copy(root.worldToLocal(new Vector3((x0 + x1) / 2, (y0 + y1) / 2, -24.65)));
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);
  }
  root.updateMatrixWorld(true);
}
