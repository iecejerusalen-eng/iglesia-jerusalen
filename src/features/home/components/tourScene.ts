import * as THREE from 'three';

// The B6 cameras look through the centre of each equirectangular panorama.
export function createTour(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(74, 1, .1, 4);
  const geometry = new THREE.SphereGeometry(2, 80, 48).scale(-1, 1, 1);
  const material = new THREE.MeshBasicMaterial();
  scene.add(new THREE.Mesh(geometry, material));
  let yaw = 0, pitch = 0, frame = 0;
  const pointers = new Map<number, PointerEvent>();
  function draw() {
    if (frame || !material.map) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!canvas.clientWidth || !canvas.clientHeight || renderer.getContext().isContextLost()) return;
      camera.fov = THREE.MathUtils.clamp(camera.fov, 32, 105);
      pitch = THREE.MathUtils.clamp(pitch, -1.54, 1.54);
      camera.lookAt(-Math.cos(yaw)*Math.cos(pitch), Math.sin(pitch), -Math.sin(yaw)*Math.cos(pitch));
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
  }
  function resize() {
    const {clientWidth:w,clientHeight:h} = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    draw();
  }
  function reset() {
    yaw = pitch = 0;
    camera.fov = camera.aspect < 1 ? 92 : 74;
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function distance() {
    const [a,b] = pointers.values();
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  }
  canvas.onpointerdown = e => {
    if (pointers.size >= 2) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  };
  canvas.onpointermove = e => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const before = pointers.size===2 ? distance() : 0;
    pointers.set(e.pointerId,e);
    if (pointers.size===2) {
      const after = distance();
      if (before>4 && after>4) camera.fov *= before/after;
    } else {
      const scale = THREE.MathUtils.degToRad(camera.fov)/Math.max(1,canvas.clientHeight);
      yaw -= (e.clientX-prev.clientX)*scale;
      pitch += (e.clientY-prev.clientY)*scale;
    }
    draw();
  };
  canvas.onlostpointercapture = e => { pointers.delete(e.pointerId); };
  canvas.onwheel = e => { e.preventDefault(); camera.fov += Math.sign(e.deltaY)*4; draw(); };
  canvas.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    yaw += e.key==='ArrowLeft' ? -.12 : e.key==='ArrowRight' ? .12 : 0;
    pitch += e.key==='ArrowUp' ? .12 : e.key==='ArrowDown' ? -.12 : 0;
    draw();
  };
  return {
    set(image: HTMLImageElement) {
      const texture = new THREE.Texture(image);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      material.map?.dispose();
      material.map = texture;
      reset();
    },
    control(change:number) {
      if (!change) reset();
      else { camera.fov += change; draw(); }
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = canvas.onwheel = canvas.onkeydown = null;
      material.map?.dispose();
      material.dispose();
      geometry.dispose();
      renderer.dispose();
    }
  };
}
