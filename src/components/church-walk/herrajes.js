import { Box3, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// IJ-FOTO-025: aluminium pull and a compact dark closer at the hinge.
// Keep the GLB leaf and handle nodes so both remain owned by the walk controller.
const sides = ['HOMBRES_IZQ', 'MUJERES_DER'];

export async function aplicarHerrajesPuertas(root) {
  if (root.userData.herrajesB20) return root.userData.herrajesB20;
  const doors = sides.map(side => ({
    leaf: root.getObjectByName(`B20_·_${side}_·_Puerta_alu_hoja`),
    handle: root.getObjectByName(`B20_·_${side}_·_Manija_alu`),
  }));
  if (doors.some(({ leaf, handle }) => !leaf?.isMesh || !handle?.isMesh)) return false;

  let parts;
  try {
    parts = (await new GLTFLoader().loadAsync('/models/herrajes-banos.glb')).scene;
  } catch {
    return false;
  }
  const pull = parts.getObjectByName('Manija'), closer = parts.getObjectByName('Cierrapuertas');
  if (!pull?.isMesh || !closer?.isMesh) return false;
  root.updateWorldMatrix(true, true);
  const silver = new MeshStandardMaterial({ color: 0xd4d5d2, roughness: .33, metalness: .53 });
  const graphite = new MeshStandardMaterial({ color: 0x514f4b, roughness: .44, metalness: .48 });
  for (const { leaf, handle } of doors) {
    const bounds = new Box3().setFromObject(leaf);
    const grip = new Box3().setFromObject(handle).getCenter(new Vector3());
    const side = Math.sign(grip.x - bounds.getCenter(new Vector3()).x);
    const face = side < 0 ? bounds.min.x : bounds.max.x;

    // Rotate the lever into a vertical pull and seat its escutcheon on the door.
    const transform = new Matrix4().makeRotationY(-side * Math.PI / 2)
      .multiply(new Matrix4().makeRotationZ(-Math.PI / 2))
      .multiply(new Matrix4().makeScale(1, .72, 1))
      .setPosition(face, grip.y + .058, grip.z - .018);
    handle.geometry = pull.geometry.clone().applyMatrix4(
      transform.premultiply(handle.matrixWorld.clone().invert())
    );
    handle.material = silver;

    const mount = new Matrix4().makeRotationY(side * Math.PI / 2)
      .setPosition(face, bounds.max.y - .088, bounds.min.z + .19);
    const body = new Mesh(closer.geometry.clone().applyMatrix4(
      mount.premultiply(leaf.matrixWorld.clone().invert())
    ), graphite);
    body.name = 'Cierrapuertas_' + leaf.name;
    leaf.add(body);
  }
  root.updateWorldMatrix(true, true);
  root.userData.herrajesB20 = true;
  return true;
}
