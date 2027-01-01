import {
  Box3, BufferAttribute, Group, Matrix3, RepeatWrapping, SRGBColorSpace,
  TextureLoader, Vector3
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// IJ-FOTO-016/017/018/024: the steps and landings have pale beige marble-like
// tile. Project the downloaded PBR surface at an architectural scale while
// keeping the tested solid geometry and all walking heights intact.
function isTiledStair(mesh) {
  const material = mesh.material;
  if (!mesh.isMesh || !material || Array.isArray(material)) return false;
  return /Mármol claro(?: de)? peldaños/i.test(material.name) ||
    /^(B3_extension|B3_retorno_\d+)$/.test(mesh.name) ||
    /^ID(2069|2080|2087|2094|2101|2108|2115|2122|2129|2136|2143|2150|2157|2164|2171|2178|2185|3323|3330|3337|3344|3351|3358)[:_]/.test(mesh.name);
}

function projectStairUV(mesh) {
  const geometry = mesh.geometry.clone();
  const positions = geometry.getAttribute('position');
  if (!geometry.hasAttribute('normal')) geometry.computeVertexNormals();
  const normals = geometry.getAttribute('normal');
  const normalMatrix = new Matrix3().getNormalMatrix(mesh.matrixWorld);
  const p = new Vector3();
  const n = new Vector3();
  const uv = new Float32Array(positions.count * 2);
  // Four tile rows per image. A 40 cm physical row gives a 1.60 m repeat.
  const repeatMetres = 1.6;
  for (let i = 0; i < positions.count; i++) {
    p.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
    n.fromBufferAttribute(normals, i).applyNormalMatrix(normalMatrix);
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    let u, v;
    if (ay >= ax && ay >= az) {
      u = p.x; v = n.y >= 0 ? -p.z : p.z;
    } else if (az >= ax) {
      u = n.z >= 0 ? p.x : -p.x; v = p.y;
    } else {
      u = n.x >= 0 ? -p.z : p.z; v = p.y;
    }
    uv[2*i] = u / repeatMetres;
    uv[2*i+1] = v / repeatMetres;
  }
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  mesh.geometry = geometry;
}

async function applyTile(root, stairs) {
  if (!stairs.length) return 0;
  const loader = new TextureLoader();
  const results = await Promise.allSettled([
    loader.loadAsync('/models/textures/stairs-marble-diffuse.webp'),
    loader.loadAsync('/models/textures/stairs-marble-roughness.webp'),
    loader.loadAsync('/models/textures/stairs-marble-normal.webp'),
  ]);
  if (results.some(result => result.status === 'rejected')) {
    for (const result of results) if (result.status === 'fulfilled') result.value.dispose();
    return 0;
  }
  const [map, roughnessMap, normalMap] = results.map(result => result.value);
  map.colorSpace = SRGBColorSpace;
  for (const texture of [map, roughnessMap, normalMap]) {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.anisotropy = 4;
  }

  root.updateMatrixWorld(true);
  const materials = new Map();
  for (const mesh of stairs) {
    if (!materials.has(mesh.material)) {
      const material = mesh.material.clone();
      material.color.setHex(0xf4f1ec);
      material.map = map;
      material.roughnessMap = roughnessMap;
      material.normalMap = normalMap;
      material.normalScale.set(.34, .34);
      material.roughness = 1;
      material.metalness = 0;
      material.needsUpdate = true;
      materials.set(mesh.material, material);
    }
    projectStairUV(mesh);
    mesh.material = materials.get(mesh.material);
  }
  return stairs.length;
}

function finishStainlessRails(root) {
  const materials = new Map();
  let count = 0;
  root.traverseVisible(mesh => {
    if (!mesh.isMesh || Array.isArray(mesh.material) || !mesh.material ||
        !/^B(?:3_|19_|26_)/.test(mesh.name) ||
        !/Acero (?:pasamanos|inoxidable cepillado|cromado baranda)/i.test(mesh.material.name)) return;
    if (!materials.has(mesh.material)) {
      const material = mesh.material.clone();
      material.color.setHex(0xb8b7b4);
      material.metalness = .72;
      material.roughness = .32;
      materials.set(mesh.material, material);
    }
    mesh.material = materials.get(mesh.material);
    count++;
  });
  return count;
}

// IJ-FOTO-055 shows a single linear ceiling tube on the roof staircase.
// Use the real library mesh within the old fixture bounds so head clearance
// and the original mounting location stay unchanged.
async function replaceTerraceLight(root) {
  const old = root.getObjectByName('B24_·_Terraza_·_Lámpara_fluorescente');
  if (!old?.isMesh) return false;
  let model;
  try { model = (await new GLTFLoader().loadAsync('/models/stair-terrace-light.glb')).scene; }
  catch { return false; }

  root.updateMatrixWorld(true);
  const originalBounds = new Box3().setFromObject(old);
  const originalSize = originalBounds.getSize(new Vector3());
  const targetCenter = originalBounds.getCenter(new Vector3());
  const placement = new Group();
  placement.name = 'Taller_3D_Fluorescente_terraza';
  // Poly Haven's XY mounting plane lies horizontal with the tube upward.
  // Reverse it for a ceiling fixture and align the longitudinal Z axis.
  model.rotation.set(Math.PI, Math.PI / 2, 0);
  placement.add(model);
  root.add(placement);
  placement.updateWorldMatrix(true, true);
  const currentSize = new Box3().setFromObject(placement).getSize(new Vector3());
  if (Math.min(currentSize.x, currentSize.y, currentSize.z) < 1e-6) {
    placement.removeFromParent();
    return false;
  }
  placement.scale.set(originalSize.x/currentSize.x, originalSize.y/currentSize.y, originalSize.z/currentSize.z);
  placement.updateWorldMatrix(true, true);
  const currentCenter = new Box3().setFromObject(placement).getCenter(new Vector3());
  placement.position.add(root.worldToLocal(targetCenter).sub(root.worldToLocal(currentCenter)));
  placement.updateWorldMatrix(true, true);
  old.visible = false;
  return true;
}

export async function aplicarAcabadosEscaleras(root) {
  if (root.userData.acabadosEscaleras) return root.userData.acabadosEscaleras;
  const stairs = [];
  root.traverse(mesh => { if (isTiledStair(mesh)) stairs.push(mesh); });
  const [peldaños, fluorescente] = await Promise.all([applyTile(root, stairs), replaceTerraceLight(root)]);
  const acero = finishStainlessRails(root);
  root.userData.acabadosEscaleras = { peldaños, fluorescente, acero };
  return root.userData.acabadosEscaleras;
}
