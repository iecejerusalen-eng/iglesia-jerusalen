import * as T from 'three';
import { CHURCH_LOCATION } from '../../../components/map/churchLocation';

const { lng } = CHURCH_LOCATION.coords;
const rad = Math.PI / 180;
const home = -(90 + lng) * rad;
export type EarthPoint = { lat: number; lng: number };
const position = ({ lat, lng }: EarthPoint) =>
  new T.Vector3(1, 0, 0)
    .applyAxisAngle(new T.Vector3(0, 0, 1), lat * rad)
    .applyAxisAngle(new T.Vector3(0, 1, 0), lng * rad);

export async function earthScene(
  canvas: HTMLCanvasElement,
  marker: HTMLElement,
  signal: AbortSignal,
  atlas = false,
) {
  const loader = new T.TextureLoader();
  const [day, night, clouds, lunar] = await Promise.all(
    ['earth_daymap', 'earth_nightmap', 'earth_clouds', 'moon'].map((name) =>
      loader.loadAsync('/images/milagro/' + name + '.webp'),
    ),
  );
  if (signal.aborted) return;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.z = 6;
  const sphere = new T.SphereGeometry(1, 96, 64);
  const surface = new T.ShaderMaterial({
    uniforms: {
      day: { value: day },
      night: { value: night },
      clouds: { value: clouds },
      drift: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 n;
      void main(){
        vUv=uv;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 n;
      uniform sampler2D day,night,clouds;
      uniform float drift;
      void main(){
        vec3 N=normalize(n);
        vec3 sun=normalize(vec3(-.84,.62,.42));
        float d=dot(N,sun);
        vec3 land=texture2D(day,vUv).rgb;
        float cloud=texture2D(clouds,vec2(fract(vUv.x+drift),vUv.y)).r;
        vec3 lit=mix(land*1.26,vec3(1.),cloud*.93)*(.56+.65*max(d,0.));
        float water=smoothstep(.02,.18,land.b-land.r);
        lit+=vec3(.45,.54,.62)*water*pow(max(0.,dot(N,normalize(sun+vec3(0.,0.,1.)))),38.);
        vec3 dark=texture2D(night,vUv).rgb*1.38+vec3(.008,.036,.09);
        vec3 color=mix(dark,lit,smoothstep(-.18,.24,d));
        color+=vec3(.17,.56,1.)*pow(1.-max(0.,N.z),3.)*(.54+max(d,0.));
        gl_FragColor=vec4(color,1.);
      }`,
  });
  const earth = new T.Mesh(sphere, surface);
  const moonMat = new T.MeshStandardMaterial({ map: lunar });
  lunar.colorSpace = T.SRGBColorSpace;
  const moon = new T.Mesh(sphere, moonMat);
  moon.scale.setScalar(0.105);
  const sunlight = new T.DirectionalLight(0xfff4dc, 4);
  sunlight.position.set(-4, 2, 1);
  scene.add(earth, moon, sunlight, new T.AmbientLight(0xbadfff, 0.23));
  let yaw = home + 0.26,
    tilt = 0.1,
    scale = 0.82,
    time = 0,
    last = 0,
    frame = 0;
  let visible = false,
    paused = false,
    focused = false,
    dragging = false,
    idleUntil = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const point = new T.Vector3();
  let pins = atlas ? [] : [{ el: marker, vector: position(CHURCH_LOCATION.coords) }];
  let destination: EarthPoint = CHURCH_LOCATION.coords;
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || signal.aborted) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const moving = !paused && !motion.matches && !focused && !dragging && !hover && now > idleUntil;
    if (moving) {
      time += dt;
      yaw += dt * 0.044;
    }
    const ease = motion.matches ? 1 : 1 - Math.exp(-dt * 4);
    const target = focused ? (atlas ? 1.14 : 1.82) : 0.82;
    const angle = -(90 + destination.lng) * rad;
    const turn = Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw));
    const pitch = destination.lat * rad - tilt;
    scale += (target - scale) * ease;
    if (focused) {
      yaw += turn * ease;
      tilt += pitch * ease;
    }
    earth.rotation.set(tilt, yaw, 0);
    earth.scale.setScalar(scale);
    earth.position.y = 0.035 + (scale - 0.82) * 0.24;
    moon.position.set(0.77 + 0.075 * Math.sin(time * 0.19), 0.74 + 0.065 * Math.cos(time * 0.19), 0);
    moon.rotation.y = time * 0.04;
    surface.uniforms.drift.value = time * 0.0015;
    renderer.render(scene, camera);
    for (const { el, vector } of pins) {
      point.copy(vector).applyMatrix4(earth.matrixWorld);
      el.hidden = point.z < 0 || Math.abs(point.x) > 0.94 || Math.abs(point.y) > 0.94;
      if (!el.hidden) {
        el.style.left = 50 + 50 * point.x + '%';
        el.style.top = 50 - 50 * point.y + '%';
      }
    }
    if (
      moving ||
      Math.abs(scale - target) > 0.0001 ||
      (focused && Math.abs(turn) + Math.abs(pitch) > 0.0001)
    )
      wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const size = new ResizeObserver(() => {
    const px = Math.min(1440, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.75)));
    if (px) renderer.setSize(px, px, false);
    wake();
  });
  size.observe(canvas);
  const opts = { signal };
  document.addEventListener('visibilitychange', wake, opts);
  motion.addEventListener('change', wake, opts);
  let x = 0,
    y = 0,
    timer = 0,
    hover = false;
  const hold = () => {
    hover = true;
  };
  const release = () => {
    hover = false;
    wake();
  };
  marker.addEventListener(atlas ? 'pointerover' : 'pointerenter', hold, opts);
  marker.addEventListener(atlas ? 'pointerout' : 'pointerleave', release, opts);
  marker.addEventListener('focus', hold, opts);
  marker.addEventListener('blur', release, opts);
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (focused || !e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      dragging = true;
      x = e.clientX;
      y = e.clientY;
    },
    opts,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging || !canvas.hasPointerCapture(e.pointerId)) return;
      yaw += ((e.clientX - x) * 5) / canvas.clientWidth;
      tilt = T.MathUtils.clamp(tilt + ((e.clientY - y) * 4) / canvas.clientWidth, -1.2, 1.2);
      x = e.clientX;
      y = e.clientY;
      wake();
    },
    opts,
  );
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      dragging = false;
      idleUntil = performance.now() + 2800;
      clearTimeout(timer);
      timer = window.setTimeout(wake, 2850);
    },
    opts,
  );
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      size.disconnect();
      [sphere, surface, moonMat, day, night, clouds, lunar, renderer].forEach((item) => item.dispose());
    },
    { once: true },
  );
  return {
    plot(entries: { el: HTMLElement; coords: EarthPoint }[], focus?: EarthPoint) {
      pins = entries.map(({ el, coords }) => ({ el, vector: position(coords) }));
      if (focus) destination = focus;
      hover = false;
      wake();
    },
    update(show: boolean, zoom: boolean, stop: boolean) {
      visible = show;
      focused = zoom;
      paused = stop;
      if (zoom) {
        dragging = false;
        hover = false;
      }
      wake();
    },
    rotate(angle: number) {
      if (!focused) {
        yaw += angle;
        wake();
      }
    },
  };
}
