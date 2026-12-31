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

import {createPasoVirtualParv} from '../src/components/church-walk/paso_virtual_b32.js';
import {createPasoVirtualTerraza} from '../src/components/church-walk/paso_terraza_virtual_b32.js';
root.traverse(o=>o.name=THREE.PropertyBinding.sanitizeNodeName(o.name));
for(const door of [createPasoVirtualParv(root),createPasoVirtualTerraza(root)]) {
 door.setOpen(true);for(let i=0;i<12;i++)door.update(.1);
}
import {frente} from '../src/components/church-walk/frente.js';
frente(root);
const routes=[];
routes.push([[10, 0.03, -15],[[10,-7.8],[14.25,-4.43],[16.97,-4.425],[17.98,-4.425],[17.98,-7.35,3.35]]]);
routes.push([[10, 3.34, -5],[[12,-4.3,3.348],[13,-4.3,3.66],[17.7,-4.3,8.22],[17.65,-5.25,8.22],
      [17.4,-7.25,8.22],[13.3,-7.25,8.22],[13.3,-6,8.22],[10.9,-6,8.22],[9.75,-7,8.22]]]);
routes.push([[9.75, 8.224, -7],[[10,-7,8.224],[8.65,-6,8.22],[3.9,-5,8.22],[3.9,-4.25,8.22],[2.325,-4.12,8.4],
      [2.325,-4.7,8.76],[2.325,-9.95,13.18]]]);

for (const [start,points] of routes) {
 const res=walk(start,points);
 const end=res.history.at(-1);
 if(!res.completed)process.exitCode=1; console.log(res.completed,JSON.stringify(end));
}



for (const [start,points] of routes) {
 const [x,z,y]=points.at(-1);
 const res=walk([x,y,z],points.slice(0,-1).reverse().concat([[start[0],start[2]]]));
 if(!res.completed)process.exitCode=1; console.log('back',res.completed,JSON.stringify(res.history.at(-1)));
}
