import { Box3 } from 'three';
import { createPasoDependencia } from './paso_dependencias_b32.js';

export const rutaOficinas = [[10,-5],[9.5,-3.4],[9.5,-1.36],[19.4,-1.36],[19.4,-5],[19.05,-18.3],[19.05,-25.9,3.12],[19.05,-28.9,3.74],[17.54,-29,3.74],[17.54,-25.44,5.12],[18.91,-25.44,5.12],[18.91,-28.85,6.5],[17.54,-28.85,6.5],[16.3,-28.9,6.5]];
export function accesos(root) {
  const front = createPasoDependencia(root, ['ID1531: Acceso frontal · acabado crema · parte 33','ID1542: Acceso frontal · madera · parte 34','ID1553: Acceso frontal · vidrio azul · parte 35','ID1575: Acceso frontal · vidrio azul · parte 37','ID1600: Acceso frontal · acabado crema · parte 40',...['1769','1780','1787','1794','1801','1808','1815','1822'].map(id=>'ID'+id+': Geometría base importada · frente · zona central · plan')], 'front');
  const rightParts = [], leftParts = [];
  root.traverse(mesh => {
    if (!mesh.isMesh || !/^ID\d{4}(?:\.?001)?[:_\s]+Grupo[_\s]original[_\s]de[_\s]SketchUp/i.test(mesh.name)) return;
    const { min, max } = new Box3().setFromObject(mesh);
    if (min.x > 18.5 && max.x < 19.9 && min.z > -3.6 && max.z < -3.54 && max.y < 2.8)
      rightParts.push(mesh.name);
    if (min.x > .15 && max.x < 1.5 && min.z > -3.63 && max.z < -3.56 && max.y < 2.8)
      leftParts.push(mesh.name);
  });
  // IJ-FOTO-026 shows the right passage grille hinged to the outer wall,
  // parked parallel to the corridor in the open position.
  const gate = rightParts.length ? createPasoDependencia(root, rightParts, { hinge:'max', direction:-1 }) : { available:false };
  const left = leftParts.length ? createPasoDependencia(root, leftParts, { hinge:'min', direction:1 }) : { available:false };
  const street = createPasoDependencia(root, ['Portón corredizo · Derecha', 'Portón corredizo · Izquierda',
    'Rueda de corredera Derecha','Rueda de corredera Izquierda','Tirador Derecha','Tirador Izquierda',
    'ID1415: Acceso frontal · acabado crema · parte 17'], 'street');
  return [[front,'patio frontal',10,-2.95,1.65],[gate,'pasillo lateral derecho',19.2,-3.57,.9],
    [left,'pasillo lateral izquierdo',.82,-3.6,.9],[street,'portón de la calle',9.95,.11,2.7]].map(([model,label,x0,z0,width]) => ({
    model, label, open:false,
    near: (x,y,z) => y < 1 && Math.abs(x-x0)<width+.5 && Math.abs(z-z0)<(width < 1 ? 2.5 : 2.2),
    occupied: (x,y,z) => !!model.occupied?.(x,y,z)
  }));
}
