import { repararDescansosPuertas } from './descansos_puertas_b32.js';
import { frente } from './frente.js';
import { repairFrontOpeningB32 } from './reparaciones_accesos_b32.js';
import { repararEscaleraB3 } from './escaleras.js';
import { repararEscalerasFrontales } from './escaleras_frontales.js';
import { repararAcabadosEscalerasAltar } from './escaleras_altar.js';
import { limpiarMuroIzquierdo } from './limpiar_muro.js';
import { repararMurosB3 } from './muros_b3.js';
import { repararVidrios } from './vidrios.js';
import { repararVentanasExteriores } from './ventanas_exteriores.js';
import { repararVentanasAulas } from './ventanas_aulas.js';
import { repararVentanasInteriores } from './ventanas_interiores.js';
import { repararPerimetro } from './perimetro.js';
import { repararCostadosFrontal } from './costados_frontal.js';
import { repararCostadosNave } from './costados_nave.js';
import { repararRejasFachada } from './rejas_fachada.js';
import { repararVanosPuertas } from './vanos_puertas.js';
import { Vector3, BoxGeometry, DoubleSide, Mesh, MeshStandardMaterial } from 'three';

// B32, node 873: the left continuous wall has open welded edges in its
// imported topology. Show its existing faces from either side. Do not cap
// openings or alter stair geometry without the corresponding site dimensions.
export function reparar(root) {
  root.updateMatrixWorld(true);
  limpiarMuroIzquierdo(root);
  repairFrontOpeningB32(root);
  repararEscaleraB3(root);
  repararEscalerasFrontales(root);
  frente(root);
  completarAccesoAltar(root);
  repararAcabadosEscalerasAltar(root);
  repararMurosB3(root);
  repararVidrios(root);
  repararVentanasInteriores(root);
  repararPerimetro(root);
  repararCostadosFrontal(root);
  repararVentanasExteriores(root);
  repararCostadosNave(root);
  repararVentanasAulas(root);
  repararRejasFachada(root);
  repararVanosPuertas(root);
  repararDescansosPuertas(root);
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

// The B30 stairs start at +0.46 m. Bridge the missing rise from the nave
// with visible, walkable treads aligned with both existing flights.
function completarAccesoAltar(root) {
  if (root.getObjectByName('Altar_acceso_0_0')) return;
  despejarPlataforma(root);
  const stone = new MeshStandardMaterial({ color: 0xd5c6b5, roughness: .72 });
  for (const [side, x] of [6.025, 13.975].entries()) {
    for (const [i, height] of [.17, .315, .46].entries()) {
      const step = new Mesh(new BoxGeometry(1.65, height, .4), stone);
      step.name = 'Altar_acceso_' + side + '_' + i;
      step.position.set(x, height / 2, -23.5 - i * .4);
      step.receiveShadow = true;
      root.add(step);
    }
  }
  root.updateMatrixWorld(true);
}

// The legacy keyboard, monitors and stands are baked into shared meshes.
// Only discard complete triangles inside the two replaced equipment bays.
function despejarPlataforma(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    if (/Monitor_altar_[12]$/.test(o.name)) {
      const point = o.getWorldPosition(new Vector3());
      point.z += 1.05;
      point.y -= .54;
      o.position.copy(o.parent.worldToLocal(point));
    }
    if (!/^04_.*Nave_y_plataforma_.*(Grafito|Perfilería|Cerrajería_marfil)$/.test(o.name)) return;
    const geo = o.geometry, pos = geo.attributes.position, ix = geo.index;
    const v = new Vector3(), keep = [];
    const inside = i => {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      return v.y > .94 && v.y < 2.7 && v.z < -25.8 && v.z > -27.6 &&
        Math.abs(v.x-10) > 1.5 && Math.abs(v.x-10) < 4.4;
    };
    for (let i=0; i<ix.count; i+=3) {
      const a=ix.getX(i), b=ix.getX(i+1), c=ix.getX(i+2);
      if (!inside(a) || !inside(b) || !inside(c)) keep.push(a,b,c);
    }
    if (keep.length !== ix.count) {
      o.geometry = geo.clone();
      o.geometry.setIndex(keep);
    }
  });
}
