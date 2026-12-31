import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { installWalkUI } from './visor_walk_b32.js';

function disposeModel(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(object => {
    if (object.geometry) geometries.add(object.geometry);
    for (const material of [].concat(object.material || [])) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  geometries.forEach(value => value.dispose());
  materials.forEach(value => value.dispose());
  const images = new Set();
  textures.forEach(value => {
    value.dispose();
    if (value.source?.data?.close) images.add(value.source.data);
  });
  images.forEach(image => image.close());
}

export function mountWalkViewer(uiRoot, renderStatus) {
  const surface = uiRoot.querySelector('.church-walk-scene');
  const abort = new AbortController();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeafe);
  const camera = new THREE.PerspectiveCamera(44, 1, .1, 240);
  camera.position.set(28, 16, 18);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .82;
  renderer.domElement.setAttribute('aria-label', 'Escena 3D de la iglesia. Arrastra para cambiar la vista.');
  surface.appendChild(renderer.domElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  room.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = .42;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.target.set(10, 5, -14);
  controls.update();
  scene.add(new THREE.HemisphereLight(0xf8fafc, 0x475569, .55));
  const sun = new THREE.DirectionalLight(0xfffbeb, .90);
  sun.position.set(28, 42, 24);
  scene.add(sun);
  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  let frame = 0, root = null, cleanupWalk = null, disposed = false, decoding = false;
  function requestRender() {
    if (disposed || frame || document.hidden) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!disposed) renderer.render(scene, camera);
    });
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = surface;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    requestRender();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(surface);
  resize();
  controls.addEventListener('change', requestRender);
  document.addEventListener('visibilitychange', requestRender, {signal: abort.signal});
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    renderStatus('Se perdió la conexión gráfica. Cierra el recorrido y vuelve a abrirlo.');
  }, {signal: abort.signal});
  renderStatus('Cargando el modelo 3D…');
  fetch('/models/iglesia-jerusalen-recorrido-b32.glb', { signal: abort.signal })
    .then(response => {
      if (!response.ok) throw new Error('Modelo no disponible');
      return response.arrayBuffer();
    })
    .then(buffer => {
      if (disposed) return null;
      decoding = true;
      return loader.parseAsync(buffer, '/models/');
    })
    .then(gltf => {
      decoding = false;
      if (!gltf) return;
      if (disposed) {
        disposeModel(gltf.scene);
        draco.dispose();
        return;
      }
      root = gltf.scene;
      root.traverse(object => {
        if (object.isMesh && /^MEP_(AGUA|AUDIO|RED|CCTV|ELEC)_/.test(object.name)) object.visible = false;
      });
      scene.add(root);
      controls.target.copy(new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3()));
      controls.update();
      cleanupWalk = installWalkUI({ sceneRoot: root, camera, renderer, controls, requestRender, uiRoot });
      renderStatus('Modelo listo. Puedes girar la vista o caminar por el edificio.');
      requestRender();
    })
    .catch(error => {
      decoding = false;
      if (disposed) { draco.dispose(); return; }
      renderStatus('No se pudo cargar el modelo 3D. Cierra y vuelve a intentar.');
      console.error('Error del recorrido 3D', error);
    });
  return () => {
    disposed = true;
    abort.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    cleanupWalk?.();
    controls.dispose();
    if (root) disposeModel(root);
    environment.dispose();
    pmrem.dispose();
    if (!decoding) draco.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
