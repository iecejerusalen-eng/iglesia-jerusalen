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


// Both exports share the same metre origin and are batched by surface in Blender.
export async function loadExterior(level: 'far' | 'near') {
  const decoder = new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(2);
  try {
    const loader = new GLTFLoader().setDRACOLoader(decoder);
    return (await loader.loadAsync('/models/jerusalen-b5-' + level + '.glb')).scene;
  } finally {
    decoder.dispose();
  }
}

export function installDetail(scene: THREE.Scene, base: THREE.Group, canvas: HTMLCanvasElement, repaint: () => void) {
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
  let near: THREE.Group | undefined;
  let requested = false;
  let active = true;
  let close = false;
  function select() {
    base.visible = !near || !close;
    if (near) near.visible = close;
    canvas.dataset.churchLod = base.visible ? 'far' : 'near';
    repaint();
  }
  select();
  return {
    // Hysteresis avoids flickering around the boundary during a pinch.
    update(ratio: number) {
      const next = ratio >= (close ? .89 : 1);
      if (next === close || !active) return;
      close = next;
      if (near) select();
      if (!close || requested) return;
      requested = true;
      void loadExterior('near').then(model => {
        if (!active || !base.parent) { release(model); return; }
        model.position.copy(base.position);
        model.scale.copy(base.scale);
        base.parent.add(model);
        near = model;
        select();
      }, () => { requested = false; });
    },
    dispose() {
      active = false;
      observer.disconnect();
      delete canvas.dataset.churchLod;
    }
  };
}
