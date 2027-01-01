import { reparar } from '../../../components/church-walk/reparaciones';
import { aplicarHerrajesPuertas } from '../../../components/church-walk/herrajes.js';
import { aplicarAcabadosEscaleras } from '../../../components/church-walk/escalera_acabados.js';
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function release(root: THREE.Object3D) {
  const resources = new Set<THREE.Texture | THREE.Material | THREE.BufferGeometry>();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    resources.add(node.geometry);
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      resources.add(material);
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) resources.add(value);
    }
  });
  resources.forEach((resource) => resource.dispose());
}


// Coarse-pointer devices receive the same geometry with reduced PBR maps.
// Keep one download per variant across the welcome, map and walkthrough.
const models = new Map<string, Promise<ArrayBuffer>>();
export function lowPower3D() {
  return typeof window !== 'undefined' && (
    window.matchMedia('(pointer: coarse)').matches ||
    (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
  );
}
function fetchModel(url: string) {
  let promise = models.get(url);
  if (!promise) {
    promise = fetch(url).then(async response => {
      if (!response.ok) throw new Error('Modelo no disponible');
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength < 12 || new DataView(bytes).getUint32(0, true) !== 0x46546c67) throw new Error('Modelo inválido');
      return bytes;
    }).catch(error => { models.delete(url); throw error; });
    models.set(url, promise);
  }
  return promise;
}

// Batch only the static exterior presentation. The walk retains its original
// named meshes, so door transforms and collision queries stay independent.
function batchExterior(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const groups = new Map<string, THREE.Mesh[]>();
  root.traverseVisible(node => {
    if (!(node instanceof THREE.Mesh) || node instanceof THREE.InstancedMesh ||
      node instanceof THREE.SkinnedMesh || Array.isArray(node.material) ||
      node.material.transparent || node.matrixWorld.determinant() < 0 || node.geometry.groups.length > 1 ||
      Object.keys(node.geometry.morphAttributes).length) return;
    const geometry = node.geometry;
    const attributes = Object.keys(geometry.attributes).sort().map(key => {
      const a = geometry.getAttribute(key);
      return key + ':' + a.itemSize + ':' + a.normalized + ':' + a.array.constructor.name;
    }).join(',');
    const key = node.material.uuid + ':' + !!geometry.index + ':' + attributes;
    const group = groups.get(key) || [];
    group.push(node);
    groups.set(key, group);
  });
  for (const meshes of groups.values()) {
    if (meshes.length < 2) continue;
    const parts = meshes.map(mesh => mesh.geometry.clone().applyMatrix4(
      new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld)
    ));
    const combined = mergeGeometries(parts, false);
    parts.forEach(part => part.dispose());
    if (!combined) continue;
    const batch = new THREE.Mesh(combined, meshes[0].material);
    batch.name = 'Exterior agrupado';
    root.add(batch);
    meshes.forEach(mesh => mesh.layers.disableAll());
  }
}

export async function loadBuilding(exterior = false) {
  const lite = lowPower3D();
  const fullUrl = '/models/iglesia-jerusalen-recorrido-b32.glb';
  const liteUrl = '/models/iglesia-jerusalen-ligero.glb';
  let bytes: ArrayBuffer;
  let useLite = lite;
  try { bytes = await fetchModel(lite ? liteUrl : fullUrl); }
  catch (error) {
    if (!lite) throw error;
    useLite = false;
    bytes = await fetchModel(fullUrl);
  }
  const decoder = new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(lite ? 1 : 2);
  try {
    const loader = new GLTFLoader().setDRACOLoader(decoder);
    let scene: THREE.Group;
    try { scene = (await loader.parseAsync(bytes.slice(0), '/models/')).scene; }
    catch (error) {
      if (!useLite) throw error;
      useLite = false;
      scene = (await loader.parseAsync((await fetchModel(fullUrl)).slice(0), '/models/')).scene;
    }
    reparar(scene);
    await Promise.all([aplicarAcabadosEscaleras(scene), aplicarHerrajesPuertas(scene)]);
    // Keep the same geometry. Avoid a second scene pass for refractive glass
    // on shared MapLibre contexts and small screens.
    if (exterior || matchMedia('(pointer: coarse)').matches) {
      scene.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return;
        for (const mat of [node.material].flat()) {
          if (!(mat instanceof THREE.MeshPhysicalMaterial) || !mat.transmission) continue;
          mat.opacity *= 1 - mat.transmission * .75;
          mat.transmission = 0;
          mat.transparent = true;
          mat.depthWrite = false;
        }
      });
    }
    if (exterior && useLite) batchExterior(scene);
    return scene;
  } finally { decoder.dispose(); }
}

export function installDetail(scene: THREE.Scene, canvas: HTMLCanvasElement, repaint: () => void) {
  const sky = new THREE.HemisphereLight(0xf1f7ff, 0xe4d5c4, 1.55);
  const sun = new THREE.DirectionalLight(0xffefd8, 2.1);
  sun.position.set(-8, 12, 11);
  const rim = new THREE.DirectionalLight(0xc1dcff, .76);
  rim.position.set(10, 7, -5);
  scene.add(sky, sun, rim);
  function light() {
    const evening = document.documentElement.classList.contains('dark');
    sky.color.setHex(evening ? 0xadcaff : 0xf1f7ff);
    sun.color.setHex(evening ? 0xffd5ab : 0xffefd8);
    sun.intensity = evening ? 1.65 : 2.1;
    rim.intensity = evening ? 1.2 : .76;
    repaint();
  }
  const observer = new MutationObserver(light);
  observer.observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  light();
  canvas.dataset.churchLod = 'complete';
  return {
    dispose() {
      observer.disconnect();
      delete canvas.dataset.churchLod;
    }
  };
}
