import {Box3,Vector3,Mesh,BoxGeometry} from 'three';
import {cutFrame} from './reparaciones_accesos_b32.js';

export function frente(root) {
  root.updateMatrixWorld(true);
  const additions=[];
  root.traverse(o=>{
    if(!o.isMesh)return;
    const name=(o.name || o.parent.name).replaceAll('_',' ');
    const b=new Box3().setFromObject(o);
    if (/Mezanine y sonido .*Estuco marfil/.test(name)){
      try { o.geometry=cutFrame(o.geometry,o.matrixWorld,new Box3(new Vector3(13.05,5.53,-4.9),new Vector3(13.75,6.25,-3.83))).geometry; }
      catch(e){if(!e.message.includes('No se encontraron'))throw e;}
    }
    if (/B25 .*Puerta azul marco (int|frontal)|B23 .*067 .*Puerta marco (izq|der)/.test(name)){
      const h=name.startsWith('B25')?.51:.18;
      const size=b.getSize(new Vector3());
      const extension=new Mesh(new BoxGeometry(size.x,h,size.z),o.material);
      b.getCenter(extension.position);
      extension.position.y=b.max.y+h/2;
      additions.push(extension);
    }
    if (/Dintel sobre puerta azul/.test(name)){
      o.geometry=cutFrame(o.geometry,o.matrixWorld,new Box3(new Vector3(13.3,5.7,-5),new Vector3(13.5,6.25,-3.7))).geometry;
    }
    if(/B25 .*Puerta azul marco sup|B23 .*067 .*Puerta marco sup/.test(name)){
      const rise=name.startsWith('B25')?.51:.18;
      const center=b.getCenter(new Vector3());
      o.position.add(o.parent.worldToLocal(center.clone().add(new Vector3(0,rise,0))).sub(o.parent.worldToLocal(center)));
    }
    if(/^(03 y 05|Mezanine detalle)/.test(name) && b.min.y<3.36 && b.max.y>3.11){
      for(const [left,right] of [[15.93,17.48],[2.52,4.07]]){
        try{
          o.geometry=cutFrame(o.geometry,o.matrixWorld,new Box3(new Vector3(left,3.07,-5.01),new Vector3(right,3.39,-3.84))).geometry;
        }catch(e){if(!e.message.includes('No se encontraron'))throw e;}
      }
    }
  });
  if(additions.length) root.add(...additions);
  root.updateMatrixWorld(true);
}
