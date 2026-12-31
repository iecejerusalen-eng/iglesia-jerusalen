import { reparar } from '../../../components/church-walk/reparaciones';
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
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


// Share bytes across the welcome, map and tour. Each scene owns its GPU resources.
declare global {
  interface Window { jerusalenBuildingB32?: Promise<ArrayBuffer> }
}
export async function loadBuilding(exterior = false) {
  window.jerusalenBuildingB32 ??= fetch('/models/iglesia-jerusalen-recorrido-b32.glb').then(async response => {
    if (!response.ok) throw new Error('Modelo no disponible');
    const bytes = await response.arrayBuffer();
    if (new DataView(bytes).getUint32(0, true) !== 0x46546c67) throw new Error('Modelo invalido');
    return bytes;
  }).catch(error => { delete window.jerusalenBuildingB32; throw error; });
  const bytes = await window.jerusalenBuildingB32;
  const decoder = new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(2);
  try {
    const loader = new GLTFLoader().setDRACOLoader(decoder);
    const { scene } = await loader.parseAsync(bytes.slice(0), '/models/');
    reparar(scene);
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
