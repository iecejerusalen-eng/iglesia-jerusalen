import * as THREE from 'three';
import { createRequire, Module } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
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
import { reparar } from '../src/components/church-walk/reparaciones.js'
reparar(root)
import assert from 'node:assert/strict';
import { accesos } from '../src/components/church-walk/accesos.js';
import { createPasoVirtualParv } from '../src/components/church-walk/paso_virtual_b32.js';
import { createPasoVirtualTerraza } from '../src/components/church-walk/paso_terraza_virtual_b32.js';
import { createPasoDependencia } from '../src/components/church-walk/paso_dependencias_b32.js';

const doors = [
  ...accesos(root),
  { label:'parvulitos', model:createPasoVirtualParv(root) },
  { label:'terraza', model:createPasoVirtualTerraza(root) },
  ...['Pastor','Secretaría'].map(label => ({
    label, model:createPasoDependencia(root, ['Panel puerta '+label,'Panel puerta '+label+'.001','Puerta '+label])
  }))
];
assert.equal(doors.length,6);
const owners = new Set();
for (const { label, model } of doors) {
  assert.ok(model.available, label);
  const initial = new Map();
  root.traverse(object => {
    if (!object.isMesh || !model.owns(object)) return;
    assert.ok(!owners.has(object),object.name);
    owners.add(object);
    initial.set(object,object.matrixWorld.clone());
  });
  assert.ok(initial.size,label);
  assert.equal(model.passable,false);
  for (const opening of [true,false]) {
    model.toggle();
    assert.equal(model.open,opening);
    model.update(.05);
    assert.equal(model.settled,false);
    assert.equal(model.passable,false);
    for (let frame=0;frame<60;frame++) model.update(1/60);
    assert.ok(model.settled,label);
    assert.equal(model.passable,opening);
    root.updateMatrixWorld(true);
    for (const [object,matrix] of initial) {
      const error = Math.max(...matrix.elements.map((value,i)=>Math.abs(value-object.matrixWorld.elements[i])));
      assert.ok(opening ? error>1e-5 : error<1e-5, label+' '+object.name+' '+error);
    }
  }
  console.log(label,initial.size,'mallas OK');
  model.dispose();
}
