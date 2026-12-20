import { MercatorCoordinate, type CustomLayerInterface, type Map as LibreMap } from 'maplibre-gl';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';

const id = 'jerusalen-church-model';

function release(root: THREE.Object3D) {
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

// The architectural export has hundreds of fixed parts. Batch compatible opaque
// meshes without changing their world transforms or duplicating their materials.
function batchModel(model: THREE.Group) {
  model.updateMatrixWorld(true);
  const groups = new Map<THREE.Material, THREE.Mesh[]>();
  model.traverse((node) => {
    if (
      !(node instanceof THREE.Mesh) ||
      Array.isArray(node.material) ||
      node.material.transparent ||
      node.matrixWorld.determinant() <= 0 ||
      node.children.length
    )
      return;
    const group = groups.get(node.material) ?? [];
    group.push(node);
    groups.set(node.material, group);
  });
  const inverse = model.matrixWorld.clone().invert();
  for (const [material, parts] of groups) {
    if (parts.length < 2) continue;
    const signature = (mesh: THREE.Mesh) =>
      Object.keys(mesh.geometry.attributes).sort().join('/') + !!mesh.geometry.index;
    if (parts.some((p) => signature(p) !== signature(parts[0]))) continue;
    const geometries = parts.map((p) =>
      p.geometry.clone().applyMatrix4(inverse.clone().multiply(p.matrixWorld)),
    );
    const merged = mergeGeometries(geometries);
    geometries.forEach((g) => g.dispose());
    if (!merged) continue;
    parts.forEach((p) => p.removeFromParent());
    model.add(new THREE.Mesh(merged, material));
  }
}

function groundShadow(size: THREE.Vector3) {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(size.x * 1.55, size.z * 1.45),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 st;
        void main(){
          st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 st;
        void main(){
          vec2 edge=max(abs(st-.5)-vec2(.29,.32),0.);
          gl_FragColor=vec4(.014,.045,.11,.45*(1.-smoothstep(0.,.155,length(edge))));
        }`,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(1, 0.05, -1);
  return shadow;
}

export async function installChurch(map: LibreMap, marker: HTMLElement, signal: AbortSignal) {
  const decoder = new DRACOLoader().setDecoderPath('/draco/');
  decoder.setWorkerLimit(2);
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  const gltf = await loader
    .loadAsync('/models/iglesia-jerusalen-intro.glb')
    .finally(() => decoder.dispose());
  const model = gltf.scene;
  if (signal.aborted) {
    release(model);
    return;
  }

  batchModel(model);
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const bounds = new THREE.Box3().setFromObject(model);
  const middle = bounds.getCenter(new THREE.Vector3());
  model.position.set(-middle.x, -bounds.min.y, -middle.z);
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.85);
  sun.position.set(-9, 16, 12);
  scene.add(
    model,
    groundShadow(bounds.getSize(new THREE.Vector3())),
    sun,
    new THREE.HemisphereLight(0xfffaff, 0xc8d9f0, 1.15),
  );

  // Convert the GLB's Y-up metres to MapLibre's east, south and altitude axes.
  const anchor = MercatorCoordinate.fromLngLat(CHURCH_LOCATION.coords, 0);
  const meter = anchor.meterInMercatorCoordinateUnits();
  const world = new THREE.Matrix4()
    .makeTranslation(anchor.x, anchor.y, anchor.z)
    .scale(new THREE.Vector3(meter, -meter, meter))
    .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));

  let renderer: THREE.WebGLRenderer | undefined;
  let rendered = false;
  let failed = false;
  function syncMarker() {
    marker.hidden = rendered && !!renderer && map.getZoom() >= 16.3;
  }
  const layer: CustomLayerInterface = {
    id,
    type: 'custom',
    renderingMode: '3d',
    onAdd(host, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: host.getCanvas(), context: gl });
      renderer.autoClear = false;
    },
    render(_gl, { defaultProjectionData }) {
      if (!renderer || failed || _gl.isContextLost() || map.getZoom() < 16.3) return;
      const width = _gl.drawingBufferWidth;
      const height = _gl.drawingBufferHeight;
      if (width <= 0 || height <= 0) return;
      camera.projectionMatrix.fromArray(defaultProjectionData.mainMatrix).multiply(world);
      try {
        renderer.resetState();
        // MapLibre owns the canvas and its pixel ratio. Set only Three's
        // viewport in physical pixels. In particular, transmission materials
        // allocate a framebuffer from Three's current viewport, which starts
        // at zero and does not follow MapLibre's canvas resizes automatically.
        renderer.setViewport(0, 0, width, height);
        renderer.render(scene, camera);
        if (!rendered) {
          rendered = true;
          syncMarker();
        }
      } catch {
        // Keep the location marker usable if this GPU cannot render the GLB.
        failed = true;
        rendered = false;
        syncMarker();
      }
    },
    onRemove() {
      renderer?.dispose();
      renderer = undefined;
      rendered = false;
      failed = false;
      marker.hidden = false;
    },
  };
  function attach() {
    if (signal.aborted || map.getLayer(id)) return;
    map.addLayer(layer);
    syncMarker();
    map.triggerRepaint();
  }
  map.on('style.load', attach);
  map.on('zoom', syncMarker);
  signal.addEventListener(
    'abort',
    () => {
      map.off('style.load', attach);
      map.off('zoom', syncMarker);
      release(scene);
    },
    { once: true },
  );
  if (map.getLayer('milagro-buildings')) attach();
}
