import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const mobile of [false,true]) for (const dark of [false,true]) {
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,colorScheme:dark?'dark':'light'});
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.argv[2]||'http://127.0.0.1:5198')+'/src/features/home/components/churchExterior.ts');
    const report=await page.evaluate(async()=>{
      const path='/src/features/home/components/churchExterior.ts';
      const source=await (await fetch(path)).text();
      const THREE=await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
      const root=await (await import(path)).loadBuilding();
      const {puertasEdificio}=await import('/src/components/church-walk/puertas.js');
      const {createWalkController}=await import('/src/components/church-walk/caminar_b32.js');
      const doors=puertasEdificio(root);
      const walker=createWalkController({sceneRoot:root,camera:new THREE.PerspectiveCamera()});
      const specs=[{name:'infantil exterior',x:18.24,y:8.22,z:-9.875},{name:'secretaria exterior',x:.31,y:.46,z:-25.525}];
      function walk(a,b) {
        walker.start({position:a,yaw:0});
        let stalled=0,best=Infinity;
        for(let i=0;i<600;i++){
          const s=walker.getState(),p=s.position,dx=b[0]-p[0],dz=b[2]-p[2],d=Math.hypot(dx,dz);
          if(d<.10&&Math.abs(p[1]-b[1])<.25) {walker.setMove(0,0);return {done:true,p};}
          if(d<best-.005){best=d;stalled=0;}else stalled++;
          if(stalled>70) {walker.setMove(0,0);return {done:false,p,contact:walker.inspectPosition([p[0]+dx/(d||1)*.05,p[1],p[2]+dz/(d||1)*.05])};}
          const yaw=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw));
          walker.look(-delta/.0022,0);walker.setMove(0,1);walker.update(1/60);
        }
        return {done:false,p:walker.getState().position};
      }
      const results=[];
      for(const s of specs) {
        const door=doors.find(d=>d.model.available&&d.model.center&&Math.hypot(d.model.center.x-s.x,d.model.center.z-s.z)<.5&&Math.abs(d.model.center.y-s.y)<2.5);
        if(!door){results.push({name:s.name,missing:true,near:doors.filter(d=>d.model.center&&Math.abs(d.model.center.y-s.y)<2.5).map(d=>[d.label,d.model.center.x,d.model.center.z])});continue;}
        const a=[s.x-.70,s.y+.02,s.z], b=[s.x+.70,s.y+.02,s.z];
        const motion=open=>{door.model.setOpen(open);for(let i=0;i<12;i++)door.model.update(.1);walker.refreshCollision();};
        motion(true);
        const support=[a,b].map(p=>walker.inspectPosition(p));
        const forward=walk(a,b),reverse=walk(b,a);
        motion(false);
        const blocked=!walk(a,b).done&&!walk(b,a).done;
        results.push({name:s.name,label:door.label,support,forward,reverse,blocked,settled:door.model.settled});
      }
      walker.dispose(); return results;
    });
    const failed=report.filter(r=>r.missing||!r.support?.every(p=>p.grounded&&(!p.contact||p.contact.depth<.02))||!r.forward?.done||!r.reverse?.done||!r.blocked||!r.settled);
    console.log(JSON.stringify({mobile,dark,report,errors}));
    assert.deepEqual(failed,[]); assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {await browser.close();}
