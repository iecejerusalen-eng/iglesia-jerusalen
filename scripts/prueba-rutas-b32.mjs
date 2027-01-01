import * as THREE from 'three';
import { createRequire, Module } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { createWalkController } from '../src/components/church-walk/caminar_b32.js';
const require = createRequire(import.meta.url);
const dp = require.resolve('three').replace(/build[\\/]three\.cjs$/, 'examples/jsm/libs/draco/gltf/draco_decoder.js');
const mod = new Module(dp); mod.filename=dp; mod.paths=Module._nodeModulePaths(path.dirname(dp)); mod._compile(fs.readFileSync(dp,'utf8'),dp+'.cjs');
const d=await mod.exports();
const raw=fs.readFileSync(new URL('../public/models/iglesia-jerusalen-recorrido-b32.glb',import.meta.url));
const doc=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12))), bin=20+raw.readUInt32LE(12)+8;
const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
function geometry(prim){
 const ext=prim.extensions.KHR_draco_mesh_compression, v=doc.bufferViews[ext.bufferView], bytes=raw.subarray(bin+(v.byteOffset||0),bin+(v.byteOffset||0)+v.byteLength);
 const dec=new d.Decoder(),mesh=new d.Mesh(),status=dec.DecodeArrayToMesh(new Int8Array(bytes),bytes.length,mesh);
 if(!status.ok())throw Error(status.error_msg());
 const attr=dec.GetAttributeByUniqueId(mesh,ext.attributes.POSITION),len=mesh.num_points()*3,ptr=d._malloc(len*4);
 dec.GetAttributeDataArrayForAllPoints(mesh,attr,d.DT_FLOAT32,len*4,ptr);
 const pos=new Float32Array(d.HEAPF32.buffer,ptr,len).slice(); d._free(ptr);
 const count=mesh.num_faces()*3,ip=d._malloc(count*4); dec.GetTrianglesUInt32Array(mesh,count*4,ip);
 const ix=new Uint32Array(d.HEAPU32.buffer,ip,count).slice();d._free(ip);d.destroy(mesh);d.destroy(dec);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setIndex(new THREE.BufferAttribute(ix,1));return geo;
}
const cache = new Map();
function node(i){
 const n=doc.nodes[i]; let o;
 if(n.mesh!==undefined){
  if(!cache.has(n.mesh))cache.set(n.mesh,doc.meshes[n.mesh].primitives.map(geometry));
  const geos=cache.get(n.mesh);
  if(geos.length===1)o=new THREE.Mesh(geos[0],material);else {o=new THREE.Group();geos.forEach(g=>o.add(new THREE.Mesh(g,material)));}
 } else o=new THREE.Group();
 o.name=(n.name||'').replace(/\s/g,'_'); if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);if(n.matrix)o.applyMatrix4(new THREE.Matrix4().fromArray(n.matrix));
 if(/^MEP_(AGUA|AUDIO|RED|CCTV|ELEC)_/.test(o.name))o.visible=false;
 for(const a of n.children||[])o.add(node(a));return o;
}
const root=new THREE.Group(); for(const i of doc.scenes[doc.scene||0].nodes)root.add(node(i));root.updateMatrixWorld(true);
import { reparar } from '../src/components/church-walk/reparaciones.js';
root.traverse(o=>o.name=THREE.PropertyBinding.sanitizeNodeName(o.name));
reparar(root);
const camera=new THREE.PerspectiveCamera();
const w=createWalkController({sceneRoot:root,camera,});
function walk(start,points,crouch=false){
 w.start({position:start,yaw:0});w.setCrouch(crouch);let index=0,stalled=0,best=Infinity,history=[];
 for(let frame=0;frame<7000&&index<points.length;frame++){
  const s=w.getState(),p=s.position,t=points[index],dx=t[0]-p[0],dz=t[1]-p[2],dist=Math.hypot(dx,dz);
  if(dist<.09&&(t[2]===undefined||Math.abs(p[1]-t[2])<.25)){history.push({index,position:p});index++;best=Infinity;stalled=0;continue;}
  if(dist<best-.015){best=dist;stalled=0;}else stalled++;
  if(stalled>120){history.push({blockedAt:index,position:p,target:t,contact:w.inspectPosition([p[0]+dx/(dist||1)*.1,p[1],p[2]+dz/(dist||1)*.1])});break;}
  const yaw=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw));w.look(-delta/.0022,0);w.setMove(0,1);w.update(1/60);
 }
 w.setMove(0,0);return {completed:index===points.length,history,final:w.getState().position};
}
console.log('Loaded',root.children.length,cache.size);
const results={};
const test=(name,start,points,crouch=false)=>{const r=walk(start,points,crouch);results[name]=r;console.log(name,JSON.stringify(r));};
test('front closed',[10,.03,-15],[[10,-5],[9.5,-3.4],[9.5,-2.4]]);
test('B3 staircase from exterior base',[19.05,.03,-18.5],[[19.05,-25.9,3.12],[19.05,-28.96,3.74],[17.54,-28.96,3.74],[17.54,-25.4,5.12],[18.91,-25.4,5.12],[18.91,-28.9,6.5],[17,-28.9,6.50],[16.3,-28.9,6.50]]);
test('B3 upper stair',[16.3,6.51,-28.9],[[17.54,-28.85,6.51],[17.54,-25.4,8.86],[18.91,-25.4,8.86],[18.91,-28.85,11.21],[17.54,-28.85,11.21],[17.54,-25.4,13.56],[18.91,-25.4,13.56],[18.91,-28.85,15.91]]);
for (const name of ['ID1151','ID1542','ID2409','ID1496']) {
 const matches=[];root.traverse(o=>{if(o.isMesh&&o.name.includes(name))matches.push(o)});
 for(const mesh of matches) {
  const bounds=new THREE.Box3().setFromObject(mesh);
  const x=name==='ID2409'?19.05:9.5;const y=name==='ID2409'?3.15:1.3;
  const r=new THREE.Raycaster(new THREE.Vector3(x,y,name==='ID2409'?-23:-4),new THREE.Vector3(0,0,name==='ID2409'?-1:1),0,4);
  console.log('mesh',mesh.name,bounds.min.toArray(),bounds.max.toArray(),r.intersectObject(mesh).map(v=>v.point.toArray()));
 }
}
test('B3 lower stairs from landing',[19.05,3.75,-28.9],[[17.54,-28.96,3.74],[17.54,-25.4,5.12],[18.91,-25.4,5.12],[18.91,-28.85,6.5],[17.54,-28.85,6.5],[16.3,-28.9,6.5],[8,-27,6.5]]);
const { repairFrontOpeningB32 } = await import('../src/components/church-walk/reparaciones_accesos_b32.js');
const { createPasoDependencia } = await import('../src/components/church-walk/paso_dependencias_b32.js');
console.log('front repair',repairFrontOpeningB32(root));root.traverse(o=>{if(o.name.includes('cedro'))console.log('cedro',o.name,o.geometry?.index?.count)});
const {accesos,rutaOficinas}=await import('../src/components/church-walk/accesos.js');
root.traverse(o=>{o.name=THREE.PropertyBinding.sanitizeNodeName(o.name)});
const doors=accesos(root);
for(const {model} of doors){model.setOpen(true);for(let i=0;i<10;i++)model.update(.1)}
w.refreshCollision();
const route=[...rutaOficinas,...[[17.54,-28.85,6.51],[17.54,-25.4,8.86],[18.91,-25.4,8.86],[18.91,-28.85,11.21],[17.54,-28.85,11.21],[17.54,-25.4,13.56],[18.91,-25.4,13.56],[18.91,-28.85,15.91]]];
test('nave33',[10,.03,-15],route,false);
test('return33',[18.91,15.92,-28.85],[...route].reverse().concat([[10,-15]]),false);
if (!results.nave33.completed || !results.return33.completed || results['front closed'].completed) process.exitCode=1;

test('B3 descenso completo',[18.91,15.91,-28.85],[[18.91,-25.4,13.56],[17.54,-25.4,13.56],[17.54,-28.85,11.21],[18.91,-28.85,11.21],[18.91,-25.4,8.86],[17.54,-25.4,8.86],[17.54,-28.9,6.5],[18.91,-28.9,6.5],[18.91,-25.4,5.12],[17.54,-25.4,5.12],[17.54,-28.96,3.74],[19.05,-28.96,3.74],[19.05,-23,2.55],[19.05,-18.3,.03]]);

// Test at standing height with both stair flights and the three aisles.
for (const x of [5.5,10,14.5]) {
  for (const [from,to] of [[-15,-22],[-22,-15]]) {
    test('aisle '+x+' from '+from,[x,.03,from],[[x,to,.03]]);
  }
}
for (const x of [5.7,14.3]) {
  const a=x<10?9.25:10.75;
  const points=[[x,-22],[x,-26.24,1],[a,-26.24,1],[a,-27.02,1],[10,-27.02,1]];
  test('pulpit up '+x,[x,.03,-22],points);
  test('pulpit down '+x,[10,1,-27.02],points.slice(0,-1).reverse());
}
for (const [name,result] of Object.entries(results)) {
  if (name !== 'front closed' && !result.completed) process.exitCode=1;
}
