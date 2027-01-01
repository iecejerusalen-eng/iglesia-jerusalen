import { Matrix4, Ray, Triangle, Vector3 } from "three";

const UP = new Vector3(0, 1, 0);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const keyOf = (x, y, z) => x + "," + y + "," + z;
const excluded = /(^|[\s_.:-])(mep|luminaria|luminarias|luz|luces|texto|rotulo|rótulo|cota|cotas|guia|guía)([\s_.:-]|$)/i;

function isVisibleInRoot(node, root) {
  for (let p = node; p; p = p.parent) {
    if (!p.visible || excluded.test(p.name || "")) return false;
    if (p === root) return true;
  }
  return false;
}

// Static world-space triangles, indexed into a small spatial grid. Only the
// collision geometry is copied. Rendering materials and the scene stay intact.
export function buildWalkCollision(root, { cellSize = 2, include = () => true } = {}) {
  if (!root) throw new Error("Se requiere sceneRoot para construir colisiones.");
  root.updateWorldMatrix(true, true);
  const grid = new Map(), large = [], coordinates = [], triangleMeshes = [], meshes = [], meshIndex = new Map();
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  const ab = new Vector3(), ac = new Vector3();
  const instance = new Matrix4(), transform = new Matrix4();
  let meshCount = 0;
  const addGeometry = (mesh, matrix) => {
    const geometry = mesh.geometry, pos = geometry?.attributes?.position;
    if (!pos || pos.itemSize < 3) return;
    const index = geometry.index;
    const count = index ? index.count : pos.count;
    meshCount++;
    const meshId = meshIndex.get(mesh);
    for (let i = 0; i + 2 < count; i += 3) {
      const ia = index ? index.getX(i) : i;
      const ib = index ? index.getX(i + 1) : i + 1;
      const ic = index ? index.getX(i + 2) : i + 2;
      a.fromBufferAttribute(pos, ia).applyMatrix4(matrix);
      b.fromBufferAttribute(pos, ib).applyMatrix4(matrix);
      c.fromBufferAttribute(pos, ic).applyMatrix4(matrix);
      if (!Number.isFinite(a.x + a.y + a.z + b.x + b.y + b.z + c.x + c.y + c.z)) continue;
      if (ab.subVectors(b, a).cross(ac.subVectors(c, a)).lengthSq() < 1e-12) continue;
      const id = coordinates.length / 9;
      coordinates.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      triangleMeshes.push(meshId);
      const x0 = Math.floor(Math.min(a.x, b.x, c.x) / cellSize);
      const x1 = Math.floor(Math.max(a.x, b.x, c.x) / cellSize);
      const y0 = Math.floor(Math.min(a.y, b.y, c.y) / cellSize);
      const y1 = Math.floor(Math.max(a.y, b.y, c.y) / cellSize);
      const z0 = Math.floor(Math.min(a.z, b.z, c.z) / cellSize);
      const z1 = Math.floor(Math.max(a.z, b.z, c.z) / cellSize);
      if ((x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1) > 128) {
        large.push(id);
        continue;
      }
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
        const key = keyOf(x, y, z);
        let bucket = grid.get(key);
        if (!bucket) grid.set(key, bucket = []);
        bucket.push(id);
      }
    }
  };
  root.traverse(mesh => {
    if (!mesh.isMesh || !isVisibleInRoot(mesh, root)) return;
    meshIndex.set(mesh, meshes.length);
    meshes.push({ mesh, matrix: mesh.matrixWorld.clone(), position: mesh.geometry?.attributes?.position,
      version: mesh.geometry?.attributes?.position?.version, enabled: !!include(mesh) });
    if (mesh.isInstancedMesh) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, instance);
        transform.multiplyMatrices(mesh.matrixWorld, instance);
        addGeometry(mesh, transform);
      }
    } else addGeometry(mesh, mesh.matrixWorld);
  });
  const data = new Float32Array(coordinates);
  const meshIds = new Uint32Array(triangleMeshes);
  let enabled = Uint8Array.from(meshes, m => m.enabled ? 1 : 0);
  return {
    stats: { meshes: meshCount, triangles: data.length / 9, cells: grid.size },
    query(feet, radius, height) {
      const found = new Set(large);
      const x0 = Math.floor((feet.x - radius) / cellSize), x1 = Math.floor((feet.x + radius) / cellSize);
      const y0 = Math.floor(feet.y / cellSize), y1 = Math.floor((feet.y + height) / cellSize);
      const z0 = Math.floor((feet.z - radius) / cellSize), z1 = Math.floor((feet.z + radius) / cellSize);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
        const bucket = grid.get(keyOf(x, y, z));
        if (bucket) for (const id of bucket) if (enabled[meshIds[id]]) found.add(id);
      }
      for (const id of found) if (!enabled[meshIds[id]]) found.delete(id);
      return found;
    },
    describe(id) { return meshes[meshIds[id]]?.mesh?.name || "Malla sin nombre"; },
    // Return false if a newly visible or moved active mesh requires re-indexing.
    refresh() {
      root.updateWorldMatrix(true, true);
      const next = new Uint8Array(meshes.length);
      let valid = true;
      root.traverse(mesh => {
        if (!mesh.isMesh || !isVisibleInRoot(mesh, root) || !include(mesh)) return;
        const i = meshIndex.get(mesh), entry = meshes[i];
        if (!entry || entry.position !== mesh.geometry?.attributes?.position || entry.version !== mesh.geometry?.attributes?.position?.version ||
            entry.matrix.elements.some((v, j) => Math.abs(v - mesh.matrixWorld.elements[j]) > 1e-5)) { valid = false; return; }
        next[i] = 1;
      });
      if (valid) enabled = next;
      return valid;
    },
    read(id, triangle) {
      const i = id * 9;
      triangle.a.fromArray(data, i);
      triangle.b.fromArray(data, i + 3);
      triangle.c.fromArray(data, i + 6);
      return triangle;
    }
  };
}

// Closest points on two finite segments, including degenerate edges.
function segmentPair(p1, q1, p2, q2, out1, out2, scratch) {
  const { d1, d2, r } = scratch;
  d1.subVectors(q1, p1); d2.subVectors(q2, p2); r.subVectors(p1, p2);
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
  let s = 0, t = 0;
  if (a <= 1e-12 && e <= 1e-12) { out1.copy(p1); out2.copy(p2); return; }
  if (a <= 1e-12) t = clamp(f / e, 0, 1);
  else {
    const cc = d1.dot(r);
    if (e <= 1e-12) s = clamp(-cc / a, 0, 1);
    else {
      const b = d1.dot(d2), denom = a * e - b * b;
      if (denom !== 0) s = clamp((b * f - cc * e) / denom, 0, 1);
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp(-cc / a, 0, 1); }
      else if (t > 1) { t = 1; s = clamp((b - cc) / a, 0, 1); }
    }
  }
  out1.copy(p1).addScaledVector(d1, s);
  out2.copy(p2).addScaledVector(d2, t);
}

function makeSolver(world, radius, height, skin) {
  const tri = new Triangle(), ray = new Ray();
  const p = new Vector3(), q = new Vector3(), u = new Vector3(), v = new Vector3();
  const nearA = new Vector3(), nearB = new Vector3(), normal = new Vector3();
  const normalTri = new Vector3(), center = new Vector3();
  const scratch = { d1: new Vector3(), d2: new Vector3(), r: new Vector3() };
  function contact(feet) {
    p.copy(feet); p.y += radius;
    q.copy(feet); q.y += height - radius;
    center.copy(p).lerp(q, .5);
    ray.origin.copy(p);
    ray.direction.subVectors(q, p).normalize();
    const length = p.distanceTo(q);
    let deepest = 0, nx = 0, ny = 0, nz = 0, source = null;
    for (const id of world.query(feet, radius + skin, height)) {
      world.read(id, tri);
      const reach = radius + skin;
      if (Math.max(tri.a.x, tri.b.x, tri.c.x) < feet.x - reach || Math.min(tri.a.x, tri.b.x, tri.c.x) > feet.x + reach ||
          Math.max(tri.a.y, tri.b.y, tri.c.y) < feet.y - skin || Math.min(tri.a.y, tri.b.y, tri.c.y) > feet.y + height + skin ||
          Math.max(tri.a.z, tri.b.z, tri.c.z) < feet.z - reach || Math.min(tri.a.z, tri.b.z, tri.c.z) > feet.z + reach) continue;
      let best = Infinity;
      // A segment crossing a triangle has zero distance.
      const intersection = ray.intersectTriangle(tri.a, tri.b, tri.c, false, u);
      if (intersection && intersection.distanceToSquared(p) <= length * length + 1e-10) {
        nearA.copy(u); nearB.copy(u); best = 0;
      } else {
        tri.closestPointToPoint(p, u);
        best = u.distanceToSquared(p); nearA.copy(p); nearB.copy(u);
        tri.closestPointToPoint(q, u);
        const d = u.distanceToSquared(q);
        if (d < best) { best = d; nearA.copy(q); nearB.copy(u); }
        const edges = [[tri.a, tri.b], [tri.b, tri.c], [tri.c, tri.a]];
        for (const [e0, e1] of edges) {
          segmentPair(p, q, e0, e1, u, v, scratch);
          const d2 = u.distanceToSquared(v);
          if (d2 < best) { best = d2; nearA.copy(u); nearB.copy(v); }
        }
      }
      const distance = Math.sqrt(best);
      const depth = radius + skin - distance;
      if (depth <= deepest || depth <= 0) continue;
      if (distance > 1e-7) normal.subVectors(nearA, nearB).multiplyScalar(1 / distance);
      else {
        tri.getNormal(normalTri);
        normal.copy(normalTri);
        if (normal.dot(v.subVectors(center, tri.a)) < 0) normal.negate();
      }
      if (normal.lengthSq() < .5) continue;
      deepest = depth; nx = normal.x; ny = normal.y; nz = normal.z; source = id;
    }
    return deepest > 0 ? { depth: deepest, normal: new Vector3(nx, ny, nz), mesh: world.describe(source) } : null;
  }
  function solve(feet) {
    let ground = false, blocked = false, ceiling = false;
    for (let i = 0; i < 6; i++) {
      const hit = contact(feet);
      if (!hit || hit.depth < 1e-6) break;
      feet.addScaledVector(hit.normal, hit.depth + 1e-5);
      ground ||= hit.normal.y > .65;
      ceiling ||= hit.normal.y < -.65;
      blocked ||= Math.abs(hit.normal.y) < .65;
    }
    return { ground, blocked, ceiling };
  }
  return { contact, solve };
}

/**
 * Coordinates are glTF Y-up, position at the soles in world space. Yaw 0 faces
 * -Z and positive yaw turns left. dt is seconds; look takes pointer pixels.
 * The controller owns camera pose only while active. Disable orbit controls
 * during walking. setMove accepts right/forward inputs in [-1,1].
 */
export function createWalkController({
  sceneRoot, camera, domElement = null, eventTarget = globalThis.window,
  spawn = { position: [0, 0, 0], yaw: 0, pitch: 0 },
  radius = .24, height = 1.72, eyeHeight = 1.57, stepHeight = .33,
  crouchHeight = 1.04, crouchEyeHeight = .93,
  speed = 2.2, gravity = 18, sensitivity = .0022, onStateChange = () => {},
  collisionOptions = {}
} = {}) {
  if (!sceneRoot || !camera) throw new Error("Se requieren sceneRoot y camera.");
  if (!(radius > 0 && height > crouchHeight && crouchHeight > 2 * radius && eyeHeight < height && crouchEyeHeight < crouchHeight && stepHeight > 0)) throw new Error("Dimensiones de caminante inválidas.");
  const feet = new Vector3(), velocity = new Vector3(), desired = new Vector3();
  const trial = new Vector3(), base = new Vector3(), flat = new Vector3(), attempted = new Vector3();
  const isParvThreshold = name => (name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "") === "b25parvumbralbasepuertaazul";
  const keys = new Set();
  let active = false, grounded = false, crouched = false, yaw = 0, pitch = 0, world = null, solver = null;
  let stickX = 0, stickForward = 0;
  const asVector = (value, out) => {
    if (Array.isArray(value)) return out.fromArray(value);
    if (value && Number.isFinite(value.x)) return out.copy(value);
    return out.set(0, 0, 0);
  };
  function syncCamera() {
    camera.position.copy(feet); camera.position.y += crouched ? crouchEyeHeight : eyeHeight;
    camera.rotation.order = "YXZ"; camera.rotation.set(pitch, yaw, 0, "YXZ");
  }
  function getState() {
    return { active, grounded, crouched, height: crouched ? crouchHeight : height, position: feet.toArray(), velocity: velocity.toArray(), yaw, pitch,
      collision: world ? { ...world.stats } : null };
  }
  function emit() { onStateChange(getState()); }
  function setCrouch(value) {
    const next = !!value;
    if (!active || next === crouched) return false;
    if (!next) {
      const standing = makeSolver(world, radius, height, .008);
      const hit = standing.contact(feet);
      // The standing capsule must fit without moving the visitor through a surface.
      if (hit && hit.depth > .015) return false;
      solver = standing;
    } else solver = makeSolver(world, radius, crouchHeight, .008);
    crouched = next; syncCamera(); emit();
    return true;
  }
  function setPose(pose = {}) {
    if (pose.position) asVector(pose.position, feet);
    if (Number.isFinite(pose.yaw)) yaw = pose.yaw;
    if (Number.isFinite(pose.pitch)) pitch = clamp(pose.pitch, -1.48, 1.48);
    velocity.set(0, 0, 0); grounded = false;
    syncCamera();
  }
  function refreshCollision() {
    if (!world || !world.refresh()) {
      world = buildWalkCollision(sceneRoot, collisionOptions);
      solver = makeSolver(world, radius, crouched ? crouchHeight : height, .008);
      return { rebuilt: true, ...world.stats };
    }
    return { rebuilt: false, ...world.stats };
  }
  function inspectPosition(position) {
    if (!world) refreshCollision();
    const p = asVector(position?.position ?? position, new Vector3());
    const hit = solver.contact(p);
    const probe = p.clone(); probe.y -= .035;
    const support = solver.solve(probe).ground;
    return { position: p.toArray(), grounded: support, contact: hit ? {
      depth: hit.depth, normal: hit.normal.toArray(), mesh: hit.mesh
    } : null };
  }
  // Suggest a nearby supported, clear pose. This does not move the visitor.
  function findSafePose(pose, { maxHorizontal = .8, maxDrop = 1, maxRise = .12, spacing = .2 } = {}) {
    if (!world) refreshCollision();
    const origin = asVector(pose?.position ?? pose, new Vector3());
    const candidates = [[0, 0]];
    spacing = Math.max(.1, spacing);
    for (let r = spacing; r <= maxHorizontal + 1e-6; r += spacing) {
      const n = Math.max(8, Math.ceil(2 * Math.PI * r / spacing));
      for (let i = 0; i < n; i++) candidates.push([r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n)]);
    }
    for (const [dx, dz] of candidates) {
      const p = origin.clone().add(new Vector3(dx, maxRise + .01, dz));
      const x = p.x, z = p.z;
      const initial = solver.contact(p);
      if (initial && initial.depth > .015) continue;
      const n = Math.ceil((maxDrop + maxRise + .01) / .025);
      for (let i = 0; i < n; i++) {
        p.y -= (maxDrop + maxRise + .01) / n;
        const contact = solver.contact(p);
        if (!contact) continue;
        const ground = solver.solve(p).ground;
        if (ground && Math.hypot(p.x - x, p.z - z) < .025 && p.y <= origin.y + maxRise + .015 && p.y >= origin.y - maxDrop - .015) {
          const remaining = solver.contact(p);
          if (!remaining || remaining.depth < .001) return {
            position: p.toArray(), yaw: pose?.yaw ?? 0, pitch: pose?.pitch ?? 0, grounded: true
          };
        }
        break;
      }
    }
    return null;
  }
  function start(pose = spawn) {
    if (!world) {
      world = buildWalkCollision(sceneRoot, collisionOptions);
      solver = makeSolver(world, radius, height, .008);
    }
    crouched = false;
    solver = makeSolver(world, radius, height, .008);
    setPose(pose);
    // Resolve small surface overlaps at the supplied spawn.
    solver.solve(feet);
    const probe = feet.clone(); probe.y -= .045;
    grounded = solver.solve(probe).ground;
    active = true; keys.clear(); stickX = stickForward = 0;
    syncCamera(); emit();
  }
  function stop() {
    if (!active) return;
    active = false; keys.clear(); stickX = stickForward = 0;
    velocity.set(0, 0, 0);
    emit();
  }
  function setMove(x = 0, forward = 0) {
    stickX = clamp(Number(x) || 0, -1, 1);
    stickForward = clamp(Number(forward) || 0, -1, 1);
  }
  function look(dx = 0, dy = 0) {
    if (!active) return;
    yaw -= dx * sensitivity;
    pitch = clamp(pitch - dy * sensitivity, -1.48, 1.48);
    syncCamera();
  }
  function advanceVertical(pos, amount) {
    const n = Math.max(1, Math.ceil(Math.abs(amount) / .035));
    let ground = false, ceiling = false;
    for (let i = 0; i < n; i++) {
      pos.y += amount / n;
      const hit = solver.solve(pos);
      ground ||= hit.ground; ceiling ||= hit.ceiling;
      if ((amount < 0 && ground) || (amount > 0 && ceiling)) break;
    }
    return { ground, ceiling };
  }
  function horizontal(dx, dz) {
    base.copy(feet);
    feet.x += dx; feet.z += dz;
    const hit = solver.solve(feet);
    const wanted = Math.hypot(dx, dz);
    const progress = wanted ? ((feet.x - base.x) * dx + (feet.z - base.z) * dz) / wanted : 0;
    if ((grounded || hit.ground) && (hit.blocked || hit.ground) && progress < wanted * .85 && wanted > 1e-6) {
      attempted.copy(base); attempted.x += dx; attempted.z += dz;
      const obstacle = solver.contact(attempted);
      const threshold = isParvThreshold(obstacle?.mesh);
      const limit = threshold ? Math.max(stepHeight, .34) : stepHeight;
      trial.copy(base);
      advanceVertical(trial, limit);
      // Under a low ceiling the full step allowance may be unavailable.
      // Use the actual clearance, and still require a supported tread.
      const raised = trial.y - base.y;
      if (raised > .025 && raised <= limit + .01 && Math.hypot(trial.x - base.x, trial.z - base.z) < .025) {
        // A capsule hits a riser before its center reaches the tread. Probe
        // ahead by its radius to find the tread, then retain the small actual
        // horizontal displacement. This also rejects walls above stepHeight.
        const probeDistance = wanted + radius * .72;
        const tx = trial.x + dx / wanted * probeDistance;
        const tz = trial.z + dz / wanted * probeDistance;
        const samples = Math.ceil(probeDistance / .04);
        let clear = true;
        const ox = trial.x, oz = trial.z;
        for (let j = 1; j <= samples; j++) {
          trial.x = ox + (tx - ox) * j / samples;
          trial.z = oz + (tz - oz) * j / samples;
          const ex = trial.x, ez = trial.z;
          solver.solve(trial);
          if (Math.hypot(trial.x - ex, trial.z - ez) > .012) { clear = false; break; }
        }
        const down = advanceVertical(trial, -(raised + .055));
        attempted.copy(trial); attempted.y -= .015;
        const support = solver.contact(attempted);
        const ordinaryStep = trial.y <= base.y + stepHeight + .005;
        if (clear && down.ground && (ordinaryStep || (threshold && isParvThreshold(support?.mesh))) && trial.y > base.y + .025 && trial.y <= base.y + limit + .01) {
          const steppedY = trial.y;
          feet.set(base.x + dx, steppedY, base.z + dz);
          solver.solve(feet);
        }
      }
    }
  }
  function update(dt) {
    if (!active || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, .08);
    const steps = Math.ceil(dt / (1 / 90)), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const right = stickX + (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
      const forward = stickForward + (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      const magnitude = Math.max(1, Math.hypot(right, forward));
      const x = right / magnitude, f = forward / magnitude;
      const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
      desired.set(Math.cos(yaw) * x - Math.sin(yaw) * f, 0, -Math.sin(yaw) * x - Math.cos(yaw) * f).multiplyScalar(speed * (crouched ? .65 : sprint ? 1.5 : 1));
      flat.set(velocity.x, 0, velocity.z).lerp(desired, 1 - Math.exp(-14 * h));
      velocity.x = flat.x; velocity.z = flat.z;
      horizontal(velocity.x * h, velocity.z * h);
      velocity.y -= gravity * h;
      const vertical = advanceVertical(feet, velocity.y * h);
      grounded = vertical.ground;
      if ((grounded && velocity.y < 0) || (vertical.ceiling && velocity.y > 0)) velocity.y = 0;
      if (feet.y < -30 || !Number.isFinite(feet.x + feet.y + feet.z)) {
        setPose(spawn); solver.solve(feet); break;
      }
    }
    syncCamera();
  }
  const walkKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"]);
  function keydown(e) {
    if (active && e.code === "KeyC" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") && !e.target?.isContentEditable) {
      e.preventDefault(); setCrouch(!crouched); return;
    }
    if (!active || e.ctrlKey || e.metaKey || e.altKey || !walkKeys.has(e.code) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") || e.target?.isContentEditable) return;
    keys.add(e.code); if (!e.code.startsWith("Shift")) e.preventDefault();
  }
  function keyup(e) { keys.delete(e.code); }
  function blur() { keys.clear(); stickX = stickForward = 0; velocity.x = velocity.z = 0; }
  const documentTarget = eventTarget?.ownerDocument || eventTarget?.document;
  function visibility() { if (documentTarget?.hidden) blur(); }
  eventTarget?.addEventListener?.("keydown", keydown);
  eventTarget?.addEventListener?.("keyup", keyup);
  globalThis.window?.addEventListener?.("blur", blur);
  documentTarget?.addEventListener?.("visibilitychange", visibility);
  function dispose() {
    stop();
    eventTarget?.removeEventListener?.("keydown", keydown);
    eventTarget?.removeEventListener?.("keyup", keyup);
    globalThis.window?.removeEventListener?.("blur", blur);
    documentTarget?.removeEventListener?.("visibilitychange", visibility);
    world = solver = null;
  }
  return { start, stop, update, dispose, setMove, look, setPose, getState, setCrouch, refreshCollision, inspectPosition, findSafePose,
    needsUpdate: () => active && (!grounded || keys.size > 0 || stickX !== 0 || stickForward !== 0 || velocity.lengthSq() > 1e-8) };
}
