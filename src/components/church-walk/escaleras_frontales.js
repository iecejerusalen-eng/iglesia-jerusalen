import {BoxGeometry, Mesh, Vector3} from 'three';

// The two B19 flights terminate before the clear aisle at the mezanine.
// Continue the marble landing until the existing tier opens, keeping its
// outer width equal to the original flight. Both sides are symmetrical.
export function repararEscalerasFrontales(root) {
  if(root.getObjectByName('B19_desembarco_continuo_DER')) return;
  root.updateMatrixWorld(true);
  for (const [side,x] of [['IZQ',2.325],['DER',17.675]]) {
    const tread=root.getObjectByName('B19_·_'+side+'_·_Peldaño_sup_09');
    if(!tread?.isMesh) continue;
    const platform=new Mesh(new BoxGeometry(1.15,.14,1.66),tread.material);
    platform.name='B19_desembarco_continuo_'+side;
    platform.position.copy(root.worldToLocal(new Vector3(x,3.34-.07,-8.17)));
    platform.castShadow=true;
    platform.receiveShadow=true;
    root.add(platform);
    const transition = new Mesh(new BoxGeometry(1.15,.16,1.02),tread.material);
    transition.name = 'B19_peldaño_transición_'+side;
    transition.position.copy(root.worldToLocal(new Vector3(x,3.42,-8.49)));
    transition.castShadow = true;
    transition.receiveShadow = true;
    root.add(transition);
    const tier = new Mesh(new BoxGeometry(1.15,.165,.70),tread.material);
    tier.name = 'B19_peldaño_grada_'+side;
    tier.position.copy(root.worldToLocal(new Vector3(x,3.5825,-8.65)));
    tier.castShadow = true;
    tier.receiveShadow = true;
    root.add(tier);
  }
  // The audio cabinet sits above the left turning landing (only 1.67 m
  // clearance), so relocate it onto the adjacent finished balcony floor.
  const rack = root.getObjectByName('B14_·_B1_B_·_Cajonera_rack_negra');
  if (rack?.isMesh) {
    const position = rack.getWorldPosition(new Vector3());
    position.x += 1.65;
    rack.position.copy(rack.parent.worldToLocal(position));
  }
  root.updateMatrixWorld(true);
}
