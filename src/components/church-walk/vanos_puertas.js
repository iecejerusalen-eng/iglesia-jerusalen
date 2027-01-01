import { Box3, BoxGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Vector3 } from 'three';
import { cutFrame } from './reparaciones_accesos_b32.js';

// Existing leaf bounds identify the position and width of the openings.
// Never remove the independent perimeter enclosure or any unrelated wall.
const STAIR_WALLS = {
  left: 'BLOQUES_1–2_|_muro_lateral_izquierdo_continuo',
  right: 'BLOQUES_1–2_|_muro_lateral_derecho_continuo'
};
const openings = [
  ['B20_·_HOMBRES_IZQ_·_Puerta_alu_hoja', [STAIR_WALLS.left, 'B20_·_HOMBRES_IZQ_·_Cerámica_muro_ext'], 1.35,1.80],
  ['B20_·_MUJERES_DER_·_Puerta_alu_hoja', [STAIR_WALLS.right, 'B20_·_MUJERES_DER_·_Cerámica_muro_ext'], 18.20,18.65],
  ['B26_·_B3Ext_·_Puerta_madera_lateral', [STAIR_WALLS.right], 18.24,18.70]
];

function rematarVano(wall, box) {
  const original = new Box3().setFromObject(wall);
  const minX = Math.max(original.min.x, box.min.x), maxX = Math.min(original.max.x, box.max.x);
  if (maxX <= minX) return;
  const [y0,y1,z0,z1] = [box.min.y,box.max.y,box.min.z,box.max.z];
  const inverse = wall.matrixWorld.clone().invert();
  const faces = [
    [[minX,y0,z0],[maxX,y0,z0],[maxX,y1,z0],[minX,y1,z0]],
    [[maxX,y0,z1],[minX,y0,z1],[minX,y1,z1],[maxX,y1,z1]],
    [[minX,y1,z0],[maxX,y1,z0],[maxX,y1,z1],[minX,y1,z1]]
  ];
  const positions = faces.flatMap(f => f.flatMap(p => new Vector3(...p).applyMatrix4(inverse).toArray()));
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new Float32BufferAttribute(faces.flatMap(()=>[0,0,0,1,1,1,1,0]),2));
  geo.setIndex([0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11]);
  geo.computeVertexNormals();
  const cap = new Mesh(geo,wall.material);
  cap.name = 'Jambas de acceso recuperadas';
  wall.add(cap);
}

function cortar(wall, opening, jambas=false) {
  if (!wall?.isMesh) return;
  try {
    const cut = cutFrame(wall.geometry,wall.matrixWorld,opening);
    if (jambas) rematarVano(wall,opening);
    wall.geometry = cut.geometry;
  } catch (error) {
    if (error.message !== 'No se encontraron caras dentro del hueco') throw error;
  }
}

function prepararAccesos(root) {
  // IJ-FOTO-024: the wooden access is before the outdoor stair, rather than
  // beneath the reconstructed flight. The nearby solid bay has the same
  // width as the original door and floor support on both sides.
  const lateral = root.getObjectByName('B26_·_B3Ext_·_Puerta_madera_lateral');
  if (lateral?.isMesh) {
    const point = lateral.getWorldPosition(new Vector3());
    point.z += 6.55;
    lateral.position.copy(lateral.parent.worldToLocal(point));
  }

  // The toilet bodies had been assembled against the entry wall immediately
  // behind both bathroom doors. Rotate the first paired bowl and cistern
  // towards the opposite wall of each existing cubicle, clearing the aisle.
  for (const [side,cx] of [['HOMBRES_IZQ',2.60],['MUJERES_DER',17.40]]) {
    for (const name of ['Inodoro_1','Tanque_inodoro_1']) {
      const mesh = root.getObjectByName(`B20_·_${side}_·_${name}`);
      if (!mesh?.isMesh) continue;
      const pos = mesh.getWorldPosition(new Vector3());
      pos.x = 2*cx-pos.x; pos.z = -11.10-pos.z;
      mesh.position.copy(mesh.parent.worldToLocal(pos));
      mesh.rotateY(Math.PI);
    }
  }

  // The exterior finish duplicated the street grille in the precise opening
  // of the two separate, movable leaves. Preserve surrounding ironwork.
  const street = new Box3(new Vector3(7.282,.055,-.18),new Vector3(12.618,2.918,.31));
  for (const name of ['Exterior_|_IJ_esmalte_blanco','03_·_Remates_exteriores_·_Cerrajería_marfil',
    '03_·_Remates_exteriores_·_Perfilería','B2_·_Cerrajería_marfil']) cortar(root.getObjectByName(name),street);

  // An existing raised altar slab has a 54 cm step against each office
  // threshold. Recess three short treads into each side of the platform,
  // keeping the office sill and the upper platform at their present levels.
  // This is a conceptual correction to the virtual circulation.
  const platform = root.getObjectByName('Plataforma_continua_de_altar');
  if (platform?.isMesh) for (const [direction,name] of [[1,'secretaria'],[-1,'pastor']]) {
    const start = direction === 1 ? 4.72 : 15.28;
    const end = start + direction*1.02;
    cortar(platform,new Box3(new Vector3(Math.min(start,end),.459,-27.065),new Vector3(Math.max(start,end),1.005,-25.985)));
    for (let i=0;i<3;i++) {
      const riser = .18*(i+1);
      const step = new Mesh(new BoxGeometry(.34, riser,1.08),platform.material);
      step.name = `Peldaño oficina ${name} ${i+1}`;
      step.position.copy(root.worldToLocal(new Vector3(start+direction*(.17+i*.34),.46+riser/2,-26.525)));
      root.add(step);
    }
  }

  // Move the secretary's small cabinet out of the doorway without touching
  // the other furniture in the merged material. The cabinet box was
  // identified by its complete twelve faces in the mesh's world coordinates.
  const cabinetMesh = root.getObjectByName('06_·_Despachos_·_Caoba_encerada');
  if (cabinetMesh?.isMesh) {
    const box = new Box3(new Vector3(3.655,.455,-26.895),new Vector3(4.005,1.095,-26.445));
    const geo = cabinetMesh.geometry.clone(), position=geo.getAttribute('position');
    const point = new Vector3(), inverse = cabinetMesh.matrixWorld.clone().invert();
    let moved = 0;
    for (let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i).applyMatrix4(cabinetMesh.matrixWorld);
      if (!box.containsPoint(point)) continue;
      point.z += .85;
      point.applyMatrix4(inverse);
      position.setXYZ(i,point.x,point.y,point.z);
      moved++;
    }
    if (moved) { position.needsUpdate=true; geo.computeBoundingBox(); geo.computeBoundingSphere(); cabinetMesh.geometry=geo; }
    else geo.dispose();
  }
  root.updateWorldMatrix(true,true);
}

export function repararVanosPuertas(root) {
  if (root.userData.vanosPuertasReparados) return;
  root.updateWorldMatrix(true,true);
  prepararAccesos(root);
  for (const [leafName,walls,lowX,highX] of openings) {
    const leaf = root.getObjectByName(leafName);
    if (!leaf?.isMesh) continue;
    const door = new Box3().setFromObject(leaf);
    if (door.max.y-door.min.y < 1.75 || door.max.z-door.min.z < .7) continue;
    const opening = new Box3(new Vector3(lowX,door.min.y-.08,door.min.z),new Vector3(highX,door.max.y+.012,door.max.z));
    for (const wallName of walls) {
      const wall = root.getObjectByName(wallName);
      if (!wall?.isMesh) continue;
      cortar(wall,opening,true);
    }
  }
  // The lateral emergency door has independent frame and leaf primitives.
  // Only the inner leaf is a moving object; keep the jambs fixed.
  const emergency = root.getObjectByName('Bloque_2_·_puerta_lateral_de_emergencia');
  if (emergency?.children.length === 2 && emergency.children.every(child=>child.isMesh)) {
    const leaf = emergency.children.find(child=>child.geometry.index?.count === 36);
    if (leaf) leaf.name = 'Puerta lateral de emergencia hoja';
  }
  root.userData.vanosPuertasReparados = true;
  root.updateWorldMatrix(true,true);
}
