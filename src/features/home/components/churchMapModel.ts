import { MercatorCoordinate, type CustomLayerInterface, type Map as LibreMap } from 'maplibre-gl';
import * as THREE from 'three';
import { loadExterior, installDetail, release } from './churchExterior';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';

const id = 'jerusalen-church-model';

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
  const model = await loadExterior('far');
  if (signal.aborted) {
    release(model);
    return;
  }


  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const bounds = new THREE.Box3().setFromObject(model);
  const middle = bounds.getCenter(new THREE.Vector3());
  model.position.set(-middle.x, -bounds.min.y, -middle.z);
  scene.add(model, groundShadow(bounds.getSize(new THREE.Vector3())));
  const detail = installDetail(scene, model, map.getCanvas(), () => map.triggerRepaint());

  // Convert the GLB's Y-up metres to MapLibre's east, south and altitude axes.
  const anchor = MercatorCoordinate.fromLngLat(CHURCH_LOCATION.coords, 0);
  const meter = anchor.meterInMercatorCoordinateUnits();
  const world = new THREE.Matrix4()
    .makeTranslation(anchor.x + 9 * meter, anchor.y - 4 * meter, anchor.z)
    .scale(new THREE.Vector3(meter, -meter, meter))
    .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))
    .multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2 - (22 * Math.PI) / 180));

  let renderer: THREE.WebGLRenderer | undefined;
  let rendered = false;
  let failed = false;
  function syncMarker() {
    detail.update(2 ** (map.getZoom() - 18.55));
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
      detail.dispose();
      release(scene);
    },
    { once: true },
  );
  if (map.getLayer('milagro-buildings')) attach();
}
