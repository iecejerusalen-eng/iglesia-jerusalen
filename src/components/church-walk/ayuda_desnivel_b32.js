// Dos peldaños de inspección reversibles. No pertenecen al edificio real.
import * as THREE from 'three';

export function createAyudaDesnivel(root) {
  const group = new THREE.Group();
  group.name = 'Ayuda virtual · nave a bloque 3';
  const material = new THREE.MeshStandardMaterial({
    color: 0x28c9bb, transparent: true, opacity: 0, depthWrite: false,
    roughness: 0.46, metalness: 0.08
  });
  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x79f5df, transparent: true, opacity: 0 });
  const specs = [
    { front: 23.65, back: 24.0375, top: 0.24 },
    { front: 24.0375, back: 24.4251, top: 0.4597 }
  ];
  const geometries = [];
  for (const { front, back, top } of specs) {
    const geometry = new THREE.BoxGeometry(1.4, top - 0.024, back - front);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'Peldaño virtual de inspección';
    mesh.userData.walkAssist = true;
    mesh.position.set(10, (top + 0.024) / 2, -(front + back) / 2);
    const edges = new THREE.EdgesGeometry(geometry);
    const lines = new THREE.LineSegments(edges, edgeMaterial);
    mesh.add(lines);
    group.add(mesh);
    geometries.push(geometry, edges);
  }
  root.add(group);
  function setVisible(enabled) {
    material.opacity = enabled ? .30 : 0;
    edgeMaterial.opacity = enabled ? .72 : 0;
  }
  function dispose() {
    group.removeFromParent();
    geometries.forEach(g => g.dispose());
    material.dispose();
    edgeMaterial.dispose();
  }
  return { setVisible, dispose, owns: mesh => !!mesh.userData.walkAssist };
}
