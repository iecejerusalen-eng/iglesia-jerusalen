import { Box3, BoxGeometry, DoubleSide, ExtrudeGeometry, FrontSide, Group, Matrix4, Mesh, Shape, ShapeGeometry, Vector3 } from 'three';

const ARCHED_PANE = /^Bloque_2_·_ventanal_arqueado_(izquierdo|derecho)_[1-4]_·_vidrio$/;
const RECTANGULAR_WINDOW = /^Bloque_1_·_(ventanal_rectangular_tras_cortinas_|cortina_del_ventanal_|cenefa_superior_de_cortina)/;

function convexProfile(mesh) {
  const points = [], position = mesh.geometry.getAttribute('position'), point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    points.push([point.y, point.z]);
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (a, b, c) => (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
  const half = list => {
    const result = [];
    for (const p of list) {
      while (result.length >= 2 && cross(result.at(-2), result.at(-1), p) <= 1e-8) result.pop();
      result.push(p);
    }
    return result;
  };
  return [...half(points).slice(0,-1), ...half([...points].reverse()).slice(0,-1)];
}

// Subtract a convex opening from the rectangle in the wall's Y/Z plane.
// Each polygon left behind is extruded through the actual measured model thickness.
function outsideProfile(rectangle, profile) {
  let inner = rectangle;
  const pieces = [];
  for (let i = 0; i < profile.length && inner.length >= 3; i++) {
    const a = profile[i], b = profile[(i+1)%profile.length];
    const distance = p => (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
    const inside = [], outside = [];
    for (let j = 0; j < inner.length; j++) {
      const p = inner[j], q = inner[(j+1)%inner.length], dp = distance(p), dq = distance(q);
      if (dp >= -1e-8) inside.push(p);
      if (dp <= 1e-8) outside.push(p);
      if ((dp > 1e-8 && dq < -1e-8) || (dp < -1e-8 && dq > 1e-8)) {
        const t = dp/(dp-dq), r = [p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1])];
        inside.push(r); outside.push(r);
      }
    }
    if (outside.length >= 3) pieces.push(outside);
    inner = inside;
  }
  return pieces;
}

function addWorldMesh(group, geometry, material, name) {
  geometry.applyMatrix4(group.matrixWorld.clone().invert());
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function closeMisplacedWindow(group, wall, pane) {
  const material = wall.material.clone();
  material.side = DoubleSide;
  const rectangle = [[4.17,-14.56],[5.54,-14.56],[5.54,-12.04],[4.17,-12.04]];
  const profile = convexProfile(pane);
  if (profile.length < 3) return false;
  const rotation = new Matrix4().makeBasis(
    new Vector3(0,1,0), new Vector3(0,0,1), new Vector3(1,0,0)
  );
  for (const [i, polygon] of outsideProfile(rectangle,profile).entries()) {
    const shape = new Shape();
    shape.moveTo(...polygon[0]);
    polygon.slice(1).forEach(p => shape.lineTo(...p));
    shape.closePath();
    const geometry = new ExtrudeGeometry(shape,{ depth:.202, bevelEnabled:false });
    geometry.applyMatrix4(rotation).translate(1.529,0,0);
    addWorldMesh(group,geometry,material,'Nave_cierre_ventana_incorrecta_'+i);
  }
  return true;
}

function containCeiling(mesh) {
  const geometry = mesh.geometry.clone();
  const pos = geometry.getAttribute('position');
  const inverse = mesh.matrixWorld.clone().invert(), point = new Vector3();
  const bounds = new Box3().setFromObject(mesh);
  const center = (bounds.min.x+bounds.max.x)/2;
  const width = bounds.max.x-bounds.min.x;
  if (width < 16 || width > 18) return;
  const factor = 16.56/width;
  for (let i = 0; i < pos.count; i++) {
    point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
    point.x = 10+(point.x-center)*factor;
    point.applyMatrix4(inverse);
    pos.setXYZ(i,point.x,point.y,point.z);
  }
  pos.needsUpdate = true;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  mesh.geometry = geometry;
}

function exteriorCoating(group, pane, left) {
  const profile = convexProfile(pane);
  if (profile.length<3) return;
  const side = left?-1:1, shape = new Shape();
  shape.moveTo(profile[0][0],profile[0][1]*side);
  profile.slice(1).forEach(([y,z])=>shape.lineTo(y,z*side));
  shape.closePath();
  // The Y/Z plane faces outward on both sides, even when the imported panes
  // have reversed or single-sided triangles.
  const rotation = new Matrix4().makeBasis(
    new Vector3(0,1,0),new Vector3(0,0,side),new Vector3(side,0,0)
  );
  const bounds = new Box3().setFromObject(pane);
  const x = left?bounds.min.x-.003:bounds.max.x+.003;
  const geometry = new ShapeGeometry(shape);
  geometry.applyMatrix4(rotation).translate(x,0,0);
  const material = pane.material.clone();
  material.color.setHex(0x334960);
  material.roughness = .2;
  material.metalness = .15;
  material.transmission = 0;
  material.opacity = .83;
  material.transparent = true;
  material.depthWrite = false;
  material.side = FrontSide;
  addWorldMesh(group,geometry,material,'Nave_vidrio_exterior_'+pane.name);
}
export function repararCostadosNave(root) {
  if(root.userData.costadosNaveReparados) return;
  root.updateMatrixWorld(true);
  const panes = [], misplaced = [], ceilings = [];
  let leftWall, rightWall;
  root.traverse(o=>{
    if(!o.isMesh) return;
    if(ARCHED_PANE.test(o.name)) panes.push(o);
    if(RECTANGULAR_WINDOW.test(o.name)) misplaced.push(o);
    if(o.name==='Bloque_2_·_tumbado_modular'||o.name==='Nave_detalle_·_junta') ceilings.push(o);
    if(o.name==='BLOQUES_1–2_|_muro_lateral_izquierdo_continuo') leftWall=o;
    if(o.name==='BLOQUES_1–2_|_muro_lateral_derecho_continuo') rightWall=o;
  });
  const corrected = new Group();
  corrected.name='Correcciones_costados_nave_B32';
  root.add(corrected);
  corrected.updateMatrixWorld(true);
  ceilings.forEach(containCeiling);

  // IJ-FOTO-038/039/024: the side wall has arched windows, without the
  // duplicated rectangular opening superimposed on the second left arch.
  const overlapped = panes.find(p=>p.name.includes('izquierdo_2'));
  if(leftWall && overlapped && misplaced.length && closeMisplacedWindow(corrected,leftWall,overlapped))
    misplaced.forEach(o=>{o.visible=false;});

  // The real upper arch and lower rectangular bay meet at a solid masonry
  // separator. Its height aligns with the existing middle transom (3.30–3.40).
  for(const pane of panes) {
    const left = pane.name.includes('izquierdo'), wall = left?leftWall:rightWall;
    exteriorCoating(corrected,pane,left);
    if(!wall) continue;
    const box = new Box3().setFromObject(pane);
    const centerZ=(box.min.z+box.max.z)/2, width=box.max.z-box.min.z+.10;
    const geometry = new BoxGeometry(.204,.38,width).translate(left?1.63:18.37,3.35,centerZ);
    addWorldMesh(corrected,geometry,wall.material,'Nave_separador_'+pane.name);
  }
  root.userData.costadosNaveReparados=true;
  root.updateMatrixWorld(true);
}
