import { Vector3 } from 'three';

// Offsets in the B32 index after removing zero-area faces. Each pair is
// checked against the actual vertex positions before discarding a duplicate.
const duplicadosB32 = [
  [0, 450], [6, 702], [12, 711], [21, 747], [24, 750], [27, 753],
  [30, 756], [33, 759], [36, 762], [39, 765], [42, 768], [45, 771],
  [48, 774], [51, 777], [54, 780], [57, 783], [60, 786], [63, 789],
  [66, 792], [69, 795], [72, 798], [75, 801], [78, 804], [81, 807],
  [84, 810], [87, 813], [90, 816], [93, 819], [96, 822], [99, 825],
  [102, 828], [105, 831], [108, 834], [111, 837], [114, 840], [117, 843],
  [120, 846], [123, 849], [126, 852], [129, 855], [132, 858], [135, 861],
  [138, 864], [141, 867], [144, 870], [147, 873], [150, 876], [153, 879],
  [156, 882], [159, 885], [162, 888], [165, 891], [168, 894], [171, 897],
  [174, 900], [177, 903], [180, 906], [183, 909], [186, 912], [189, 915],
  [192, 918], [210, 939], [207, 960], [204, 963], [201, 966], [198, 987],
  [192, 3156], [207, 6930],
];

function quitarDuplicados(indices, position) {
  const signature = offset => [0, 1, 2].map(i => {
    const v = indices[offset + i];
    return [position.getX(v), position.getY(v), position.getZ(v)].join(',');
  }).sort().join('|');
  const remove = new Set();
  for (const [original, duplicate] of duplicadosB32) {
    if (duplicate + 2 < indices.length && signature(original) === signature(duplicate))
      remove.add(duplicate);
  }
  if (!remove.size) return indices;
  const result = [];
  for (let i = 0; i < indices.length; i += 3)
    if (!remove.has(i)) result.push(indices[i], indices[i + 1], indices[i + 2]);
  return result;
}

// Remove zero-area and coincident faces on the identified wall. Keep UV seams,
// openings and vertices intact. Welding unrelated edges would change the shape.
export function limpiarMuroIzquierdo(root) {
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.name.startsWith('BLOQUES') ||
        !mesh.name.replaceAll('_', ' ').includes('muro lateral izquierdo continuo') ||
        Array.isArray(mesh.material) || mesh.material?.name !== 'ID2409') return;
    const source = mesh.geometry, position = source.attributes.position, index = source.index;
    if (!position || !index || source.groups.length || index.count % 3) return;
    const kept = [];
    for (let i = 0; i < index.count; i += 3) {
      const x = index.getX(i), y = index.getX(i + 1), z = index.getX(i + 2);
      a.fromBufferAttribute(position, x);
      b.fromBufferAttribute(position, y).sub(a);
      c.fromBufferAttribute(position, z).sub(a);
      if (b.cross(c).lengthSq() >= 1e-12) kept.push(x, y, z);
    }
    const cleaned = quitarDuplicados(kept, position);
    if (cleaned.length === index.count) return;
    mesh.geometry = source.clone();
    mesh.geometry.setIndex(cleaned);
  });
}
