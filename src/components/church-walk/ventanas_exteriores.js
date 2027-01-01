import { FrontSide, Vector3 } from 'three';

// IJ-REF-001 and IJ-FOTO-041/042 show cobalt glazing from the street.
// A front-facing coating retains the clearer view from the children's room.
export function repararVentanasExteriores(root) {
  if (root.userData.ventanasExterioresReparadas) return;
  root.updateMatrixWorld(true);
  const panes = [];
  root.traverse(mesh => {
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    if (mesh.name === 'B2_·_Vidrio_índigo' ||
      (/^ID(2241|2282|2331|2380)_/.test(mesh.name) && mesh.material.name === 'B2 · Vidrio índigo'))
      panes.push(mesh);
  });
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const ab = new Vector3(), ac = new Vector3();
  for (const pane of panes) {
    const geometry = pane.geometry, position = geometry.getAttribute('position');
    const index = geometry.index, count = index ? index.count : position.count;
    const faces = [], vertex = i => index ? index.getX(i) : i;
    for (let i = 0; i + 2 < count; i += 3) {
      const ia = vertex(i), ib = vertex(i + 1), ic = vertex(i + 2);
      a.fromBufferAttribute(position, ia).applyMatrix4(pane.matrixWorld);
      b.fromBufferAttribute(position, ib).applyMatrix4(pane.matrixWorld);
      c.fromBufferAttribute(position, ic).applyMatrix4(pane.matrixWorld);
      if (ab.subVectors(b, a).cross(ac.subVectors(c, a)).normalize().z > .9) faces.push(ia, ib, ic);
    }
    if (!faces.length) continue;
    const coating = pane.clone(false);
    coating.name = 'B2_recubrimiento_exterior_' + pane.name;
    coating.geometry = geometry.clone();
    coating.geometry.clearGroups();
    coating.geometry.setIndex(faces);
    coating.material = pane.material.clone();
    coating.material.color.setHex(0x23438c);
    coating.material.roughness = .13;
    coating.material.metalness = .19;
    coating.material.opacity = .75;
    coating.material.transparent = true;
    coating.material.depthWrite = false;
    coating.material.side = FrontSide;
    coating.material.needsUpdate = true;
    pane.parent.add(coating);
    const origin = pane.getWorldPosition(new Vector3());
    const shifted = origin.clone().add(new Vector3(0, 0, .006));
    coating.position.add(pane.parent.worldToLocal(shifted).sub(pane.parent.worldToLocal(origin)));
  }
  root.userData.ventanasExterioresReparadas = true;
  root.updateMatrixWorld(true);
}
