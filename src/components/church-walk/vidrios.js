import { Box3, DataTexture, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, Vector3 } from 'three';
import { cutFrame } from './reparaciones_accesos_b32.js';

// The ivory render behind the children's window crosses the central façade
// pane. Cut only the rectangle contained in that existing pane, leaving the
// interior glazing, exterior glazing and all grille meshes in place.
function abrirEstucoTrasVentana(root) {
  let stucco, facadeGlass;
  root.traverse(o => {
    if (!o.isMesh) return;
    if (o.name === 'B2_·_Estuco_marfil') stucco = o;
    if (o.name === 'B2_·_Vidrio_índigo') facadeGlass = o;
  });
  if (!stucco || !facadeGlass || stucco.userData.ventanaInfantilAbierta) return;
  const pane = new Box3().setFromObject(facadeGlass);
  const wall = new Box3().setFromObject(stucco);
  const expected = [7.17, 12.83, 4.69, 11.77, -3.56, -2.63];
  const measured = [pane.min.x, pane.max.x, pane.min.y, pane.max.y, wall.min.z, wall.max.z];
  if (measured.some((v, i) => Math.abs(v - expected[i]) > .02)) return;
  // Keep the opening below the arched head and inside the pane's edges.
  const bounds = new Box3(
    new Vector3(7.20, 8.25, wall.min.z - .005),
    new Vector3(12.80, 11.20, wall.max.z + .005)
  );
  try {
    const cut = cutFrame(stucco.geometry, stucco.matrixWorld, bounds);
    stucco.geometry = cut.geometry;
    // The B2 import also contains two solid faces across the pane.
    // Clip only their overlap with the central glass, retaining the frame
    // and the separate metal profiles on both sides.
    const paneBounds = new Box3(new Vector3(7.20, 8.25, -2.64),
      new Vector3(12.80, 11.20, -2.51));
    root.traverse(o => {
      if (!o.isMesh || !['B2_·_Cornisa_cielo', 'B2_·_Cantos'].includes(o.name)) return;
      try { o.geometry = cutFrame(o.geometry, o.matrixWorld, paneBounds).geometry; }
      catch (error) {
        if (!error.message.includes('No se encontraron')) throw error;
      }
    });
    stucco.userData.ventanaInfantilAbierta = true;
  } catch (error) {
    console.warn('No se pudo abrir el estuco de la ventana infantil:', error.message);
  }
}

// A faint sky reflection for the five indigo façade panes. The same small
// texture is shared by all panes and is projected in façade coordinates.
function reflejoFachada() {
  const size = 128, pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / (size - 1), v = y / (size - 1);
    const band = Math.exp(-Math.pow((v - .34 - .28 * u) / .13, 2));
    const value = .57 + .26 * v + .12 * band;
    const i = (y * size + x) * 4;
    pixels[i] = Math.round(255 * value * .89);
    pixels[i + 1] = Math.round(255 * value * .95);
    pixels[i + 2] = Math.round(255 * value);
    pixels[i + 3] = 255;
  }
  const texture = new DataTexture(pixels, size, size, RGBAFormat);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function repararVidrios(root) {
  if (root.userData.vidriosReparados) return;
  root.updateMatrixWorld(true);
  abrirEstucoTrasVentana(root);
  let reflection;
  root.traverse(mesh => {
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const name = mesh.name.replaceAll('_', ' ');
    if (name === '05 · Salón infantil · Vidrio interior') {
      const material = mesh.material.clone();
      material.transmission = 0;
      material.opacity = .09;
      material.transparent = true;
      material.depthWrite = false;
      material.needsUpdate = true;
      mesh.material = material;
    }
    if (mesh.material.name !== 'B2 · Vidrio índigo' ||
        !(/^B2 · Vidrio índigo$/.test(name) || /^ID(2241|2282|2331|2380) /.test(name))) return;
    reflection ??= reflejoFachada();
    const material = mesh.material.clone();
    material.color.setHex(0x303d70);
    material.roughness = .17;
    material.metalness = .28;
    material.map = reflection;
    if (mesh.name === 'B2_·_Vidrio_índigo') {
      // The central façade pane also lights the children's room. Retain a
      // blue tint when viewed from outside without blocking the view.
      material.color.setHex(0x7189b3);
      material.transmission = 0;
      material.transparent = true;
      material.opacity = .38;
      material.depthWrite = false;
    }
    material.needsUpdate = true;
    // Only add texture coordinates. Keep positions and indices unchanged.
    const geometry = mesh.geometry.clone();
    const position = geometry.getAttribute('position');
    const uv = new Float32Array(position.count * 2);
    const m = mesh.matrixWorld.elements;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const wx = m[0]*x + m[4]*y + m[8]*z + m[12];
      const wy = m[1]*x + m[5]*y + m[9]*z + m[13];
      uv[i*2] = (wx - 3) / 14;
      uv[i*2+1] = (wy - 4) / 8;
    }
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    mesh.geometry = geometry;
    mesh.material = material;
  });
  root.userData.vidriosReparados = true;
}
