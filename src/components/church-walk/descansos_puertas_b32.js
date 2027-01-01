import { Box3, BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { cutFrame } from './reparaciones_accesos_b32.js';

// Virtual, guarded landings. The photographs show the children's door but
// neither far side is documented. These small return landings are inferred,
// and do not represent a surveyed exterior or an additional room.
export function repararDescansosPuertas(root) {
  if (root.userData.descansosPuertasB32) return;
  root.updateWorldMatrix(true,true);
  const specs = [
    { id:'infantil', x:18.24, y:8.22, z:-9.875, dir:1, half:.425,
      walls:['Ampliación_|_ID2409','Exterior_|_ID2409','B1_enlucido_lateral_derecho'] },
    { id:'secretaría', x:.31, y:.46, z:-25.525, dir:-1, half:.495,
      walls:['ID19_Geometría_base_importada_·_nave_principal_·_lado_izquierd'] }
  ];
  const concrete = new MeshStandardMaterial({color:0xd9ceba,roughness:.8});
  const trim = new MeshStandardMaterial({color:0x7ba9bd,roughness:.56});
  const metal = new MeshStandardMaterial({color:0xd6d4c7,metalness:.38,roughness:.4});
  // Work in world metres even if the imported GLB root has a transform.
  const fittings = new Group();
  fittings.name = 'Descansos virtuales de puertas · hipótesis';
  fittings.matrixAutoUpdate = false;
  fittings.matrix.copy(root.matrixWorld).invert();
  root.add(fittings);
  const box = (name, size, center, material, parent=fittings) => {
    const m = new Mesh(new BoxGeometry(...size), material);
    m.name = name; m.position.set(...center); m.castShadow=true; m.receiveShadow=true;
    parent.add(m); return m;
  };
  for (const {id,x,y,z,dir,half,walls} of specs) {
    const cut = new Box3(
      new Vector3(x-.38,y-.012,z-half),
      new Vector3(x+.38,y+(id==='infantil'?2.04:2.13),z+half)
    );
    for (const name of walls) {
      const normalize = s => s.normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
      let wall;
      root.traverse(o => { if (normalize(o.name) === normalize(name)) wall = o; });
      if (!wall) throw Error('Muro de puerta no encontrado: '+name);
      wall.traverse(part => {
        if (!part.isMesh) return;
        try { part.geometry = cutFrame(part.geometry,part.matrixWorld,cut).geometry; }
        catch (e) {
          if (e.message !== 'No se encontraron caras dentro del hueco') throw e;
        }
      });
    }
    // A short landing, with three guarded edges and clear turning space.
    const depth=1.08, width=2*half+.52, cx=x+dir*depth/2;
    box('Descanso virtual '+id,[depth,.16,width],[cx,y-.085,z],concrete);
    box('Borde descanso '+id,[.08,.11,width],[x+dir*(depth-.04),y-.105,z],trim);
    const outer=x+dir*(depth-.045), z0=z-width/2+.045,z1=z+width/2-.045;
    for(const [px,pz] of [[outer,z0],[outer,z1],[x+dir*.07,z0],[x+dir*.07,z1]])
      box('Poste de protección '+id,[.045,1.03,.045],[px,y+.515,pz],metal);
    for(const h of [.48,1.02]) {
      box('Baranda exterior '+id,[.045,.045,z1-z0],[outer,y+h,z],metal);
      for(const pz of [z0,z1])
        box('Retorno de baranda '+id,[depth-.12,.045,.045],[cx,y+h,pz],metal);
    }
    // The existing elevated office slab begins near x=1.53. Bridge the
    // missing sill-to-office strip at the same level, avoiding a drop
    // immediately inside the door.
    if (id==='secretaría')
      box('Umbral interior secretaría',[1.42,.16,width],[.96,y-.08,z],concrete);
    // Frame lines cover the clipped thickness without closing the opening.
    const jambDepth=id==='infantil'?.38:.27;
    const frameX=id==='infantil'?18.39:.23;
    for(const pz of [z-half-.025,z+half+.025])
      box('Jamba recuperada '+id,[jambDepth,2.07,.045],[frameX,y+1.035,pz],trim);
    box('Dintel recuperado '+id,[jambDepth,.055,2*half+.095],[frameX,y+(id==='infantil'?2.065:2.155),z],trim);
  }
  // Independent handle follows the moving secretary leaf through its parent.
  const leaf = root.getObjectByName('Puerta_exterior_de_secretaría');
  if (!leaf?.isMesh) throw Error('Puerta exterior de secretaría no encontrada');
  const hardware = new Group();
  hardware.name='Herraje puerta exterior de secretaría';
  leaf.updateWorldMatrix(true,false);
  hardware.matrixAutoUpdate=false;
  hardware.matrix.copy(leaf.matrixWorld).invert();
  leaf.add(hardware);
  for(const x of [.235,.385]) {
    box('Placa manilla secretaría',[.025,.17,.05],[x,1.42,-25.15],metal,hardware);
    box('Manilla secretaría',[.075,.025,.14],[x,1.43,-25.20],metal,hardware);
  }
  root.userData.descansosPuertasB32=true;
  root.updateWorldMatrix(true,true);
}
