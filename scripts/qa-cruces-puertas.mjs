import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({channel:'chrome'});
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile ? {width:390,height:844} : {width:1440,height:900},
      isMobile:mobile,hasTouch:mobile,
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto((process.argv[2] || 'http://127.0.0.1:5198') + '/src/features/home/components/churchExterior.ts');
    const report = await page.evaluate(async () => {
      const path = '/src/features/home/components/churchExterior.ts';
      const source = await (await fetch(path)).text();
      const THREE = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
      const root = await (await import(path)).loadBuilding();
      const {puertasEdificio} = await import('/src/components/church-walk/puertas.js');
      const {createWalkController} = await import('/src/components/church-walk/caminar_b32.js');
      const doors=puertasEdificio(root);
      const walker=createWalkController({sceneRoot:root,camera:new THREE.PerspectiveCamera()});
      const points={
       'patio frontal':[[9.5,.34,-3.45],[9.5,.04,-1.36]],
       'pasillo lateral derecho':[[19.2,.04,-2.7],[19.2,.04,-4.4]],
       'pasillo lateral izquierdo':[[.82,.04,-2.7],[.82,.04,-4.4]],
       'portón de la calle':[[9.95,.04,.85],[9.95,.04,-.8]],
       'puerta de madera del salón infantil':[[17.54,8.22,-9.875],[18.95,8.22,-9.875]],
       'salida de secretaría':[[1.01,.46,-25.525],[-.40,.46,-25.525]],
       'salón infantil':[[12.8,3.66,-4.3],[14,4.70,-4.3]],
       'terraza':[[2.325,8.40,-4.12],[2.325,9.25,-5.5]],
       'secretaría':[[5.25,1,-26.525],[4.03,.46,-26.65]],
       'oficina pastoral':[[14.75,1,-26.525],[16.1,.46,-26.525]],
       'mezanine':[[2.65,3.67,-7.8],[2.65,3.34,-9.2]],
       'baño de hombres':[[.8,.04,-5.865],[2.1,.04,-5.865]],
       'baño de mujeres':[[19.2,.04,-5.865],[17.9,.04,-5.865]],
       'acceso lateral de la nave':[[19.22,.04,-15.95],[17.8,.04,-15.95]],
       'salida de emergencia':[[.85,.04,-8.9],[2.3,.04,-8.9]]
      };
      function walk(start,target) {
       walker.start({position:start,yaw:0});
       let best=Infinity, stalled=0;
       for(let i=0;i<1400;i++){
       const st=walker.getState(), p=st.position;
       const dx=target[0]-p[0],dz=target[2]-p[2],dist=Math.hypot(dx,dz);
       if(dist<.11&&Math.abs(p[1]-target[1])<.35){walker.setMove(0,0);return {done:true,p};}
       if(dist<best-.01){best=dist;stalled=0;}else stalled++;
       const yaw=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(yaw-st.yaw),Math.cos(yaw-st.yaw));
       walker.look(-delta/.0022,0);walker.setMove(0,1);walker.update(1/60);
       if(stalled>100) {walker.setMove(0,0);return {done:false,p,contact:walker.inspectPosition([p[0]+dx/(dist||1)*.12,p[1],p[2]+dz/(dist||1)*.12]).contact};}
       }
       return {done:false,p:walker.getState().position};
      }
      const results = [];
      for (const {label,model,occupied,near} of doors) {
        if (!model.available || !points[label]) throw Error('Acceso ausente '+label);
        const [a,b] = points[label];
        const {x,y,z} = model.center;
        const occupiedCenter = occupied(x,y-.8,z);
        const detectable = [near(...a),near(...b)];
        const motion = open => {
          model.setOpen(open);
          for(let i=0;i<12;i++) model.update(.1);
          if (!model.settled || model.passable !== open) throw Error(label);
          walker.refreshCollision();
        };
        motion(true);
        const forward=walk(a,b), reverse=walk(b,a);
        motion(false);
        const blocked=!walk(a,b).done && !walk(b,a).done;
        results.push({label,forward,reverse,blocked,occupiedCenter,detectable});
      }
      walker.dispose();
      return {results,count:Object.keys(points).length};
    });
    const failed=report.results.filter(r=>!r.forward.done || !r.reverse.done || !r.blocked || !r.occupiedCenter || !r.detectable.every(Boolean));
    console.log({mobile,count:report.results.length,failed:JSON.stringify(failed),errors});
    assert.equal(report.results.length,report.count);
    assert.deepEqual(failed,[]);
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally { await browser.close(); }
