// Carry the existing altar finish across the three lower steps added to
// each flight. The original upper stair uses pale stone treads and rose
// marble risers, so the six new blocks should continue those materials.
export function repararAcabadosEscalerasAltar(root) {
  const tread = root.getObjectByName('B30_·_Altar_izquierdo_·_huella_1')?.material;
  const riser = root.getObjectByName('Contrahuella_mármol')?.material;
  const side = root.getObjectByName('B30_·_Altar_izquierdo_·_contrahuella_1')?.material;
  if (!tread || !riser || !side || [tread, riser, side].some(Array.isArray)) return;

  for (let flight = 0; flight < 2; flight++) {
    for (let step = 0; step < 3; step++) {
      const mesh = root.getObjectByName('Altar_acceso_' + flight + '_' + step);
      if (!mesh?.isMesh) continue;
      // BoxGeometry groups: right, left, top, underside, front, rear.
      mesh.material = [side, side, tread, side, riser, side];
    }
  }
}
