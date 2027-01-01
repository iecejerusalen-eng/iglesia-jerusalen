import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three';

// IJ-FOTO-064–066 show blue curtains gathered to one side, behind the
// rectangular glazing on both levels of B3. The imported exterior triangles
// sit in front of the glass. Replace only that B3 curtain mesh.
export function repararVentanasAulas(root) {
  if (root.getObjectByName('B3_cortinas_recogidas')) return;
  root.updateMatrixWorld(true);
  const old = root.getObjectByName('Exterior_|_IJ_cortina');
  if (!old?.isMesh) return;
  const windows = [
    [1.15, 3.30], [4.90, 7.05], [8.65, 10.80], [12.40, 14.55], [16.15, 18.30]
  ];
  const positions = [], indices = [];
  for (const [floor, sides] of [
    [12.00, ['right', 'right', 'left', 'left', null]],
    [16.70, ['right', 'right', 'left', null, null]]
  ]) for (let n = 0; n < windows.length; n++) {
    if (!sides[n]) continue;
    const [left, right] = windows[n], sign = sides[n] === 'left' ? 1 : -1;
    const anchor = sign === 1 ? left + .06 : right - .06;
    const base = positions.length / 3, cols = 12, rows = 12;
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      // Gather near the lower quarter, with a small fall below the tie.
      const width = .14 + .43 * Math.pow(v, 1.55)
        + .08 * Math.exp(-Math.pow(v / .13, 2))
        - .08 * Math.exp(-Math.pow((v - .25) / .10, 2));
      for (let i = 0; i <= cols; i++) {
        const u = i / cols;
        positions.push(anchor + sign * width * u,
          floor + .04 + v * 1.29 + .018 * Math.sin(u * Math.PI * 4) * (1-v),
          -25.03 + .035 * Math.sin(u * Math.PI * 8 + v * .8));
        if (j < rows && i < cols) {
          const a = base + j * (cols + 1) + i, b = a + cols + 1;
          indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.applyMatrix4(root.matrixWorld.clone().invert());
  geometry.computeVertexNormals();
  const material = new MeshStandardMaterial({ color: 0x397ba5, roughness: .94, side: DoubleSide });
  const curtains = new Mesh(geometry, material);
  curtains.name = 'B3_cortinas_recogidas';
  root.add(curtains);
  old.visible = false;
  root.traverse(o => {
    if (!o.isMesh || !/^ID(1903|1914|1921|1928|1935|1942|1949|1956|1963|1970)_/.test(o.name)
      || Array.isArray(o.material)) return;
    // These ten thin imported panels cover the glazed openings.
    const mat = o.material.clone();
    mat.transparent = true;
    mat.opacity = .18;
    mat.depthWrite = false;
    mat.needsUpdate = true;
    o.material = mat;
  });
  root.updateMatrixWorld(true);
}
