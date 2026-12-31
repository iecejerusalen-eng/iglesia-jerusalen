import { frente } from './frente.js';
import { repairFrontOpeningB32 } from './reparaciones_accesos_b32.js';
import { repararEscaleraB3 } from './escaleras.js';
import { DoubleSide } from 'three';

// B32, node 873: the left continuous wall has open welded edges in its
// imported topology. Show its existing faces from either side. Do not cap
// openings or alter stair geometry without the corresponding site dimensions.
export function reparar(root) {
  root.updateMatrixWorld(true);
  repairFrontOpeningB32(root);
  repararEscaleraB3(root);
  frente(root);
  root.traverse(object => {
    if (!object.isMesh || !object.name.startsWith('BLOQUES') ||
        !object.name.replace(/_/g, ' ').includes('muro lateral izquierdo continuo')) return;

    const original = object.material;
    if (Array.isArray(original) || original?.name !== 'ID2409' || original.side === DoubleSide) return;
    // ID2409 is shared by other imported meshes. Limit the material change
    // to the identified wall and retain its original color and textures.
    object.material = original.clone();
    object.material.side = DoubleSide;
  });
  return root;
}
