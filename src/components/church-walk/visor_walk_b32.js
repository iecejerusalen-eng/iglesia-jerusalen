import { selectNearbyDoor } from './seleccion_puerta.js';
import { rutaOficinas } from './accesos.js';
import { puertasEdificio } from './puertas.js';
import { createWalkController } from './caminar_b32.js';
import { createAyudaDesnivel } from './ayuda_desnivel_b32.js';

// Pies en coordenadas glTF. La entrada se valida con el inventario geométrico.
const ENTRY = { position: [10, 0.024, -15], yaw: 0, pitch: 0 };
// Puntos locales comprobados en Puntos_apoyo_B32.json. Cada salto se valida de nuevo.
const ZONES = [
  ['Nave principal', [10, 0.024, -15], 0],
  ['Altar', [10, 1.0002, -27], 0],
  ['Secretaría', [2.1723, 0.4677, -27.9856], -Math.PI / 2],
  ['Oficina pastoral', [17.6272, 0.4677, -28.0292], Math.PI / 2],
  ['Balcón / mezanine', [10, 3.3399, -5], 0],
  ['Zona de sonido', [8.4820, 3.3479, -5.3011], 0],
  ['Salón infantil', [9.75, 8.2239, -7], -Math.PI / 2],
  ['Terraza', [10, 13.1803, -7], Math.PI / 2],
  ['Oficinas B3', [8, 6.5002, -27], -Math.PI / 2],
  ['Aulas B3 · nivel C', [6.5, 11.2229, -27], -Math.PI / 2],
  ['Aulas B3 · nivel D', [8, 15.9229, -27], -Math.PI / 2],
];
// Ruta física ensayada desde la nave. Los puntos son referencias, nunca teletransportes.
const GUIDES = {
  lateral: { label: 'Oficinas por el patio', startY: .03, startName: 'nave',  points:rutaOficinas },
  balcony: { label: 'Balcón derecho', startY: .03, startName: 'nave principal',  points: [[10,-7.8],[14.25,-4.43],[16.97,-4.425],[17.98,-4.425],[17.98,-7.35,3.35]] },
  b3: { label: 'Aulas B3', startY: 6.51, startName: 'oficinas B3', points: [[16.3,-28.9,6.51],[17.54,-28.85,6.51],[17.54,-25.4,8.86],
    [18.91,-25.4,8.86],[18.91,-28.85,11.21],[17.54,-28.85,11.21],
    [17.54,-25.4,13.56],[18.91,-25.4,13.56],[18.91,-28.85,15.91]] },
  parv: { label: 'Salón infantil', startY: 3.35, startName: 'balcón',
    points: [[12,-4.3,3.348],[13,-4.3,3.66],[17.7,-4.3,8.22],[17.65,-5.25,8.22],
      [17.4,-7.25,8.22],[13.3,-7.25,8.22],[13.3,-6,8.22],[10.9,-6,8.22],[9.75,-7,8.22]] },
  terrace: { label: 'Terraza', startY: 8.22, startName: 'salón infantil',
    points: [[10,-7,8.224],[8.65,-6,8.22],[3.9,-5,8.22],[3.9,-4.25,8.22],[2.325,-4.12,8.4],
      [2.325,-4.7,8.76],[2.325,-9.95,13.18]] }
};

export function installWalkUI({ sceneRoot, camera, renderer, controls, requestRender, uiRoot, inline = false }) {
  const el = id => uiRoot.querySelector('#' + id);
  const toggle = el('walk-toggle'), panel = el('walk-panel'), touch = el('walk-touch');
  const status = el('walk-status'), canvas = renderer.domElement;
  const startPose = inline ? { position: [9.5, .04, -1.36], yaw: 0, pitch: 0 } : ENTRY;
  const toggleLabel = toggle.querySelector('span') || toggle;
  const defaultLabel = inline ? 'Caminar 3D' : 'Caminar por el edificio';
  // El mando táctil queda encima del panel incluso al desplegar las guías.
  let disposed = false, panelSize;
  if ('ResizeObserver' in window) {
    panelSize = new ResizeObserver(() => {
      const height = panel.getBoundingClientRect().height;
      if (height > 0) uiRoot.style.setProperty('--walk-panel-height', `${height}px`);
    });
    panelSize.observe(panel);
  }
  let controller, frame = 0, last = 0, previous = null, active = false;
  let transitionFrame = 0, transitioning = false;
  let drag = null, stick = null;
  let guideIndex = -1, guideTime = 0, guide = null;
  const assist = createAyudaDesnivel(sceneRoot);
  const assistCheck = el('walk-assist');
  let assistActive = false;
  const doorButton = el('walk-door');
  const crouchButton = el('walk-crouch');
  const doors = puertasEdificio(sceneRoot);
  let selectedDoor = null, recentDoor = null;
  const zoneSelect = el('walk-zone');
  zoneSelect.replaceChildren();
  for (const [label] of ZONES) zoneSelect.add(new Option(label, String(zoneSelect.length)));
  const coarse = matchMedia('(pointer:coarse)');
  canvas.tabIndex = inline ? 0 : -1;

  function ensureController() {
    if (!controller) controller = createWalkController({
      sceneRoot, camera, domElement: canvas, eventTarget: uiRoot, spawn: startPose,
      collisionOptions: { include: mesh => (!assist.owns(mesh) || assistActive) },
      onStateChange: state => {
        if (active && state && !state.grounded) status.textContent = 'Caminando · ajustando apoyo';
      }
    });

    return controller;
  }
  function nearDoor() {
    if (!controller) return null;
    const state = controller.getState();
    if (recentDoor && !recentDoor.near(...state.position)) recentDoor = null;
    return selectNearbyDoor(doors, state, recentDoor);
  }
  function toggleDoor() {
    const d = nearDoor();
    if (!active || !d) return;
    const [x, y, z] = controller.getState().position;
    if (d.model.open && d.occupied(x,y,z)) {
      status.textContent = 'Despeja el paso para cerrarlo';
      return;
    }
    d.model.toggle();
    recentDoor = d.model.open ? d : null;
    doorButton.textContent = d.model.open ? `Cerrar puerta de ${d.label}` : `Abrir puerta de ${d.label}`;
  }
  function updateDoor(dt) {
    for (const d of doors) {
      if (!d.model.available) continue;
      if (d.open && !d.model.open && d.occupied(...controller.getState().position)) {
        d.model.setOpen(true);
        status.textContent = 'Despeja el paso para cerrar la puerta';
      }
      d.model.update(dt);
      if (d.model.settled && d.open !== d.model.open) {
        d.open = d.model.open;
        controller.refreshCollision();
      }
    }
    selectedDoor = nearDoor();
    doorButton.hidden = !selectedDoor;
    doorButton.disabled = false;
    if (selectedDoor) doorButton.textContent = selectedDoor.model.open ? `Cerrar puerta de ${selectedDoor.label}` : `Abrir puerta de ${selectedDoor.label}`;
  }
  function stopGuide() {
    guideIndex = -1;
    el('walk-guide-info').hidden = true;
  }
  function updateGuide(now) {
    if (guideIndex < 0 || now - guideTime < 100) return;
    guideTime = now;
    const s = controller.getState(), p = s.position;
    let target = guide.points[guideIndex];
    if (Math.hypot(target[0] - p[0], target[1] - p[2]) < .22 && (target[2] === undefined || Math.abs(p[1] - target[2]) < .4)) {
      guideIndex++;
      if (guideIndex === guide.points.length) {
        const label = guide.label;
        stopGuide(); status.textContent = `Llegaste a ${label}`; return;
      }
      target = guide.points[guideIndex];
    }
    const dx = target[0] - p[0], dz = target[1] - p[2];
    const desiredYaw = Math.atan2(-dx, -dz);
    const turn = Math.atan2(Math.sin(desiredYaw - s.yaw), Math.cos(desiredYaw - s.yaw));
    el('walk-guide-arrow').style.transform = `rotate(${-turn}rad)`;
    const hint = selectedDoor && !selectedDoor.model.open ? ` · abre la puerta de ${selectedDoor.label}` : '';
    el('walk-guide-text').textContent = `${guide.label} · punto ${guideIndex + 1}/${guide.points.length} · ${Math.hypot(dx,dz).toFixed(1)} m${hint}`;
  }
  function setAssist(on) {
    assistActive = on;
    assist.setVisible(on);
    if (controller?.getState().collision) controller.refreshCollision();
    requestRender();
  }
  const renderedPosition = camera.position.clone();
  const renderedRotation = camera.quaternion.clone();
  let doorUiDirty = true;
  function tick(now) {
    if (!active) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!document.hidden) {
      const movingDoor = doors.some(d => d.model.available && !d.model.settled);
      if (controller.needsUpdate()) controller.update(dt);
      const cameraChanged = !renderedPosition.equals(camera.position) || !renderedRotation.equals(camera.quaternion);
      if (movingDoor || cameraChanged || doorUiDirty) {
        updateDoor(dt);
        doorUiDirty = false;
      }
      updateGuide(now);
      const crouched = !!controller.getState().crouched;
      if (crouchButton.getAttribute('aria-pressed') !== String(crouched)) {
        crouchButton.setAttribute('aria-pressed', String(crouched));
        crouchButton.textContent = crouched ? 'Ponerse de pie' : 'Agacharse';
      }
      if (cameraChanged || movingDoor) {
        renderedPosition.copy(camera.position);
        renderedRotation.copy(camera.quaternion);
        requestRender();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  const captureCamera = () => ({
    position: camera.position.clone(), rotation: camera.quaternion.clone(),
    target: controls.target.clone(), fov: camera.fov
  });

  // Both viewpoints use the scene's actual metre coordinates. Interpolate
  // the existing camera instead of opening or rendering a second viewer.
  function transitionCamera(from, to, done, entering = true) {
    if (!inline || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      camera.position.copy(to.position);
      camera.quaternion.copy(to.rotation);
      camera.fov = to.fov;
      camera.updateProjectionMatrix();
      requestRender();
      done();
      return;
    }
    transitioning = true;
    uiRoot.classList.add('walk-transitioning');
    const start = performance.now(), duration = 1300;
    const orbit = entering ? from : to;
    const interior = entering ? to : from;
    const approach = orbit.position.clone().set(startPose.position[0], 3.6, 5.5);
    const approachRotation = camera.quaternion.clone().identity();
    const orbitOffset = orbit.position.clone().sub(orbit.target);
    const approachOffset = approach.clone().sub(orbit.target);
    const orbitRadius = orbitOffset.length(), approachRadius = approachOffset.length();
    const orbitDirection = orbitOffset.normalize();
    const turn = camera.quaternion.clone().setFromUnitVectors(orbitDirection, approachOffset.normalize());
    const arc = turn.clone().identity();
    const smooth = t => { const u = Math.max(0, Math.min(1,t)); return u*u*(3-2*u); };
    function move(now) {
      if (disposed) return;
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      // Fly around the exterior towards the patio rather than cutting
      // straight through the building when arriving from a side/back view.
      // The brief darkening coincides with the last crossing at the gate.
      const progress = entering ? t : 1 - t;
      if (progress < .4) {
        const ease = smooth(progress / .4);
        arc.identity().slerp(turn, ease);
        camera.position.copy(orbitDirection).applyQuaternion(arc)
          .multiplyScalar(orbitRadius + (approachRadius - orbitRadius) * ease).add(orbit.target);
        camera.quaternion.slerpQuaternions(orbit.rotation, approachRotation, ease);
      } else {
        const ease = smooth((progress - .4) / .2);
        camera.position.lerpVectors(approach, interior.position, ease);
        camera.quaternion.slerpQuaternions(approachRotation, interior.rotation, ease);
      }
      const ease = smooth(t);
      camera.fov = from.fov + (to.fov - from.fov) * ease;
      camera.updateProjectionMatrix();
      requestRender();
      if (t < 1) transitionFrame = requestAnimationFrame(move);
      else {
        transitionFrame = 0;
        transitioning = false;
        uiRoot.classList.remove('walk-transitioning');
        done();
      }
    }
    transitionFrame = requestAnimationFrame(move);
  }

  function enter() {
    if (active || transitioning) return;
    toggle.disabled = true;
    toggleLabel.textContent = 'Preparando recorrido…';
    // Permite pintar el estado de carga antes de construir las colisiones.
    requestAnimationFrame(() => setTimeout(() => {
      if (disposed) return;
      try {
        const c = ensureController();
        setAssist(assistCheck.checked);
        previous = captureCamera();
        controls.enabled = false;
        camera.fov = 65;
        camera.updateProjectionMatrix();
        c.start(startPose);
        const destination = captureCamera();
        transitionCamera(previous, destination, () => {
          active = true;
          doorUiDirty = true;
          if (inline) canvas.setAttribute('aria-label', 'Recorrido en primera persona. Usa WASD, flechas o el mando táctil para caminar y arrastra para mirar.');
          uiRoot.classList.add('walking');
          panel.hidden = false;
          touch.hidden = false;
          status.textContent = 'Caminata activa';
          canvas.focus({ preventScroll: true });
          last = 0;
          frame = requestAnimationFrame(tick);
          toggle.disabled = false;
          toggleLabel.textContent = defaultLabel;
          requestRender();
        });
      } catch (error) {
        console.error('No se pudo iniciar el recorrido', error);
        controls.enabled = true;
        status.textContent = 'No se pudo iniciar el recorrido';
        if (!inline) panel.hidden = false;
        toggle.disabled = false;
        toggleLabel.textContent = 'Reintentar 3D';
      }
    }, 0));
  }
  function exit() {
    if (!active || transitioning) return;
    active = false;
    cancelAnimationFrame(frame);
    controller.stop();
    setAssist(false);
    controller.setMove(0, 0);
    for (const d of doors) {
      if (!d.model.available) continue;
      d.model.setOpen(false);
      for (let i = 0; i < 12; i++) d.model.update(0.1);
      d.open = false;
    }
    controller.refreshCollision();
    doorButton.hidden = true;
    recentDoor = null;
    stopGuide();
    el('walk-locations').open = false;
    drag = null; stick = null;
    touch.hidden = true; panel.hidden = true;
    const finish = () => {
      uiRoot.classList.remove('walking');
      if (inline) canvas.setAttribute('aria-label', 'Modelo 3D interactivo de Iglesia Jerusalén. Usa las flechas para girar y las teclas más y menos para acercar o alejar.');
      if (previous) controls.target.copy(previous.target);
      controls.enabled = true;
      controls.update();
      requestRender();
      toggle.focus({ preventScroll: true });
    };
    if (previous) transitionCamera(captureCamera(), previous, finish, false);
    else finish();
  }
  toggle.disabled = false;
  toggle.addEventListener('click', enter);
  el('walk-exit').addEventListener('click', exit);
  doorButton.addEventListener('click', toggleDoor);
  assistCheck.addEventListener('change', () => {
    if (active) {
      setAssist(assistCheck.checked);
      status.textContent = assistActive ? 'Ayuda virtual activa' : 'Ayuda virtual desactivada';
    }
  });
  crouchButton.addEventListener('click', () => {
    if (!active || !controller.setCrouch) return;
    const next = !controller.getState().crouched;
    const changed = controller.setCrouch(next);
    status.textContent = changed ? (next ? 'Agachado' : 'De pie') : 'No hay altura libre para levantarse';
    canvas.focus({ preventScroll: true });
  });
  el('walk-go').addEventListener('click', () => {
    if (!active) return;
    const zone = ZONES[Number(zoneSelect.value)];
    if (!zone) return;
    const safe = controller.findSafePose({ position: zone[1], yaw: zone[2], pitch: 0 },
      { maxHorizontal: 0.3, maxDrop: 0.12, maxRise: 0.08, spacing: 0.15 });
    if (!safe) {
      status.textContent = 'No hay apoyo libre verificado en esa zona';
      return;
    }
    stopGuide();
    controller.setPose(safe);
    controller.setCrouch(false);
    controller.setMove(0, 0);
    status.textContent = zone[0];
    el('walk-locations').open = false;
    canvas.focus({ preventScroll: true });
    requestRender();
  });
  function startGuide(key) {
    if (!active) return;
    guide = GUIDES[key];
    if (Math.abs(controller.getState().position[1] - guide.startY) > .7) {
      status.textContent = `Inicia esta guía desde ${guide.startName}`;
      return;
    }

    guideIndex = 0; guideTime = 0;
    el('walk-guide-info').hidden = false;
    el('walk-locations').open = false;
    status.textContent = 'Guía activa · referencias en línea recta';
    canvas.focus({ preventScroll: true });
  }
  el('walk-guide').addEventListener('click', () => startGuide('balcony'));
  el('walk-guide-lateral').addEventListener('click', () => startGuide('lateral'));
  el('walk-guide-b3').addEventListener('click', () => startGuide('b3'));
  el('walk-guide-parv').addEventListener('click', () => startGuide('parv'));
  el('walk-guide-terrace').addEventListener('click', () => startGuide('terrace'));
  el('walk-guide-stop').addEventListener('click', () => { stopGuide(); canvas.focus({ preventScroll: true }); });
  el('walk-reset').addEventListener('click', () => {
    if (active) { stopGuide(); controller.setPose(startPose); controller.setMove(0, 0); status.textContent = 'Entrada restablecida'; canvas.focus({ preventScroll: true }); requestRender(); }
  });
  const events = new AbortController();
  uiRoot.addEventListener('keydown', e => {
    if (active && e.key === 'Escape') { if (inline) { e.preventDefault(); e.stopPropagation(); exit(); } return; }
    if (active && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || '')) {
      const lookKeys = { KeyJ: [-42,0], KeyL: [42,0], KeyI: [0,-30], KeyK: [0,30] };
      if (lookKeys[e.code]) { e.preventDefault(); controller.look(...lookKeys[e.code]); return; }
    }
    if (active && !e.ctrlKey && !e.altKey && !e.metaKey && e.code === 'KeyE' && !e.repeat && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || '') && nearDoor()) { e.preventDefault(); toggleDoor(); }
  }, { signal: events.signal });
  document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden && active) controller.setMove(0, 0); }, { signal: events.signal });
  coarse.addEventListener('change', () => { if (active) touch.hidden = false; }, { signal: events.signal });

  function bindLook(surface) {
    surface.addEventListener('pointerdown', e => {
      if (!active || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      surface.setPointerCapture(e.pointerId);
    }, { signal: events.signal });
    surface.addEventListener('pointermove', e => {
      if (!active || !drag || drag.id !== e.pointerId) return;
      controller.look(e.clientX - drag.x, e.clientY - drag.y);
      drag.x = e.clientX; drag.y = e.clientY;
    }, { signal: events.signal });
    const end = e => { if (drag && drag.id === e.pointerId) drag = null; };
    surface.addEventListener('pointerup', end, { signal: events.signal });
    surface.addEventListener('pointercancel', end, { signal: events.signal });
    surface.addEventListener('lostpointercapture', end, { signal: events.signal });
  }
  bindLook(canvas);
  bindLook(el('walk-look'));
  const joystick = el('walk-joystick');
  function moveStick(e) {
    if (!active || !stick || stick !== e.pointerId) return;
    const rect = joystick.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const dy = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    const length = Math.max(1, Math.hypot(dx, dy));
    controller.setMove(dx / length, -dy / length);
    joystick.style.setProperty('--stick-x', `${dx / length * 28}px`);
    joystick.style.setProperty('--stick-y', `${dy / length * 28}px`);
  }
  joystick.addEventListener('pointerdown', e => {
    if (!active) return;
    stick = e.pointerId; joystick.setPointerCapture(e.pointerId); moveStick(e);
  });
  joystick.addEventListener('pointermove', moveStick);
  const endStick = e => {
    if (stick !== e.pointerId) return;
    stick = null; controller?.setMove(0, 0);
    joystick.style.setProperty('--stick-x', '0px'); joystick.style.setProperty('--stick-y', '0px');
  };
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) joystick.addEventListener(event, endStick);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(transitionFrame);
    active = false;
    uiRoot.classList.remove('walking', 'walk-transitioning');
    panel.hidden = true; touch.hidden = true;
    events.abort();
    panelSize?.disconnect();
    controller?.dispose();
    assist.dispose();
    for (const d of doors) d.model.dispose?.();
  };
}
