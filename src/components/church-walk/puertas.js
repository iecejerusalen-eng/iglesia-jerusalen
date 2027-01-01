import { accesos } from './accesos.js';
import { createPasoDependencia } from './paso_dependencias_b32.js';
import { createPasoVirtualParv } from './paso_virtual_b32.js';
import { createPasoVirtualTerraza } from './paso_terraza_virtual_b32.js';

// Only doors with support in the modeled volume are interactive. The wooden
// door of the children's room and the exterior secretary door are currently
// drawn against unmodeled volumes, so opening them would expose a drop.
function descriptor(model,label,reach=1.65) {
  if (!model.available) return {model,label,open:false,near:()=>false,occupied:()=>false};
  const {center,bounds} = model;
  const radius = Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)/2+reach;
  return { model, label, open:false,
    near: (x,y,z)=>y < bounds.max.y && y+1.72 > bounds.min.y &&
      Math.hypot(x-center.x,z-center.z) < radius,
    occupied: (x,y,z)=>model.occupied(x,y,z)
  };
}

export function puertasEdificio(root) {
  const hinge = (names, configuration)=>createPasoDependencia(root,names,configuration);
  return [
    ...accesos(root),
    descriptor(hinge(['B25 · Parv · Puerta madera hoja','B25 · Parv · Puerta madera manilla'],{direction:-1}),'puerta de madera del salón infantil'),
    descriptor(hinge(['Puerta exterior de secretaría'],{direction:1}),'salida de secretaría'),
    descriptor(createPasoVirtualParv(root),'salón infantil'),
    descriptor(createPasoVirtualTerraza(root),'terraza',2.5),
    descriptor(hinge(['Panel puerta Secretaría','Panel puerta Secretaría.001','Puerta Secretaría']),'secretaría'),
    descriptor(hinge(['Panel puerta Pastor','Panel puerta Pastor.001','Puerta Pastor']),'oficina pastoral'),
    descriptor(hinge(['B14 · B1 B · Puerta azul hoja','B14 · B1 B · Puerta azul travesaño']),'mezanine'),
    descriptor(hinge(['B20 · HOMBRES_IZQ · Puerta alu hoja','B20 · HOMBRES_IZQ · Manija alu'],{direction:1}),'baño de hombres',1.65),
    descriptor(hinge(['B20 · MUJERES_DER · Puerta alu hoja','B20 · MUJERES_DER · Manija alu'],{direction:-1}),'baño de mujeres',1.65),
    descriptor(hinge(['B26 · B3Ext · Puerta madera lateral'],{direction:-1}),'acceso lateral de la nave',1.3),
    descriptor(hinge(['Puerta lateral de emergencia hoja'],{direction:1}),'salida de emergencia',1.3)
  ];
}
