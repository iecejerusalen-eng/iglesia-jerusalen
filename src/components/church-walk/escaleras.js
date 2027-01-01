import { Vector3, BoxGeometry, CylinderGeometry, Mesh } from 'three';

// IJ-FOTO-024 shows continuous rails following the outdoor stair on both
// walls. The imported rails retained the pre-repair slope and floated above
// the new level extension. Keep the stainless material and align the rails
// with the actual treads, extension and final three return steps.
function ajustarPasamanos(root) {
  const profile = [
    [-18.75, 1.04], [-24.08, 3.84], [-27.35, 3.84],
    [-28.10, 4.44], [-28.70, 4.64],
  ];
  const vertical = new Vector3(0, 1, 0);
  for (const [side, x, wallX] of [['izq', 18.62, 18.48], ['der', 19.62, 19.82]]) {
    const original = root.getObjectByName('B26_·_B3Ext_·_Pasamanos_' + side);
    if (!original?.isMesh) continue;
    const tube = (from, to, radius, name) => {
      const direction = new Vector3().subVectors(to, from);
      const geometry = new CylinderGeometry(radius, radius, direction.length(), 10);
      const mesh = new Mesh(geometry, original.material);
      mesh.name = name;
      mesh.position.copy(root.worldToLocal(from.clone().add(to).multiplyScalar(.5)));
      mesh.quaternion.setFromUnitVectors(vertical, direction.normalize());
      root.add(mesh);
    };
    for (let i = 1; i < profile.length; i++) {
      const [z0, y0] = profile[i-1], [z1, y1] = profile[i];
      tube(new Vector3(x,y0,z0), new Vector3(x,y1,z1), .023, `B3_pasamanos_${side}_${i}`);
      const brackets = Math.max(1, Math.ceil(Math.abs(z1-z0)/1.5));
      for (let n=0; n<brackets; n++) {
        const t = (n+.5)/brackets;
        const y = y0+(y1-y0)*t, z = z0+(z1-z0)*t;
        tube(new Vector3(wallX,y-.055,z), new Vector3(x,y,z), .012, `B3_soporte_pasamanos_${side}_${i}_${n}`);
      }
    }
    original.visible = false;
  }
}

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
  // The extension passes under the next intermediate landing (underside
  // +4.96 m). Keep its finished floor at +2.94 m, then recover the height
  // with four 20 cm rises after leaving the overlying landing.
  const initialRiseScale = .786;
  const extensionTop = 2.94;
  for (const step of steps) {
    const point = step.getWorldPosition(new Vector3());
    point.z += offset;
    point.y *= initialRiseScale;
    step.scale.y *= initialRiseScale;
    step.position.copy(step.parent.worldToLocal(point));
  }
  landing.quaternion.identity();
  landing.scale.setScalar(1);
  landing.geometry = new BoxGeometry(2.69, .14, 1.22);
  landing.position.copy(landing.parent.worldToLocal(new Vector3(18.215,3.67,-28.71)));
  const extension = new Mesh(new BoxGeometry(1.20, .14, offset + 1.35), landing.material);
  extension.name = 'B3_extension';
  extension.position.set(18.975, extensionTop - .07, -26.675 + offset / 2);
  root.add(extension);
  for (let i = 1; i <= 3; i++) {
    const stair = new Mesh(new BoxGeometry(1.23,.20,.25), landing.material);
    stair.position.set(18.975,extensionTop + i*.20 - .10,-27.475-(i-1)*.25);
    stair.name = "B3_retorno_" + i;
    root.add(stair);
  }
  // The lower wall-mounted condenser projects across the last tread.
  // Lift it 18 cm within the existing wall bay so it clears the 2 m
  // walking envelope after the extension has been lowered.
  const condenser = root.getObjectByName('B26_·_B3Ext_·_AC_condensador_bajo');
  if (condenser?.isMesh) {
    const point = condenser.getWorldPosition(new Vector3());
    point.y += .18;
    condenser.position.copy(condenser.parent.worldToLocal(point));
  }
  ajustarPasamanos(root);
  root.updateMatrixWorld(true);
}
