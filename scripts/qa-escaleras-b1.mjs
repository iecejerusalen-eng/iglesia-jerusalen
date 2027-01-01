import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:5198';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile, hasTouch: mobile,
    });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/src/features/home/components/churchExterior.ts');
      const result = await page.evaluate(async () => {
        const path = '/src/features/home/components/churchExterior.ts';
        const source = await (await fetch(path)).text();
        const T = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
        const root = await (await import(path)).loadBuilding();
        const {createWalkController} = await import('/src/components/church-walk/caminar_b32.js');
        const surfaces = [], stairs = [];
        const namedStair = /^B3_·_.*(peldaño|descanso|llegada)|^B3_(extension|retorno)|^ID(2069|2080|2087|2094|2101|2108|2115|2122|2129|2136|2143|2150|2157|2164|2171|2178|2185|3323|3330|3337|3344|3351|3358)_/;
        root.traverseVisible(object => {
          if (!object.isMesh) return;
          surfaces.push(object);
          if (namedStair.test(object.name)) stairs.push(object);
        });
        const failures = [];
        let rays = 0, minimum = Infinity;
        for (const step of stairs) {
          const box = new T.Box3().setFromObject(step);
          const center = box.getCenter(new T.Vector3());
          // At +3.74 the northern edge underlaps the first riser and the
          // central dividing wall. Examine the genuinely clear landing strip.
          const arrival = step.name === 'B3_·_llegada_escalera_lateral';
          const xSamples = arrival ? [17.54, 18.21, 18.91] : [center.x-.22, center.x, center.x+.22];
          const zSamples = arrival ? [-29.10, -28.95, -28.75] : [.2,.5,.8].map(f => box.min.z+(box.max.z-box.min.z)*f);
          for (const x of xSamples) for (const z of zSamples) {
            const ray = new T.Raycaster(new T.Vector3(x,box.max.y+.025,z),new T.Vector3(0,1,0),0,6);
            const hit = ray.intersectObjects(surfaces,false).find(item => item.object !== step);
            rays++;
            if (!hit) continue;
            const clearance = hit.distance+.025;
            minimum = Math.min(minimum, clearance);
            if (clearance < 2) failures.push({step:step.name,x,z,clearance,obstruction:hit.object.name});
          }
        }
        const parv = (await import('/src/components/church-walk/paso_virtual_b32.js')).createPasoVirtualParv(root); const terrace = (await import('/src/components/church-walk/paso_terraza_virtual_b32.js')).createPasoVirtualTerraza(root); for(const d of [parv,terrace]) { d.setOpen(true); for(let i=0;i<20;i++)d.update(.1); } const walker = createWalkController({sceneRoot:root,camera:new T.PerspectiveCamera()});
        function walk(start,points) {
          walker.start({position:start,yaw:0});
          walker.setCrouch(false);
          let index=0, stalled=0, best=Infinity;
          const reached=[];
          for(let frame=0;frame<7000&&index<points.length;frame++) {
            const state=walker.getState(), p=state.position, t=points[index];
            const dx=t[0]-p[0], dz=t[1]-p[2], distance=Math.hypot(dx,dz);
            if(distance<.09&&(t[2]===undefined||Math.abs(p[1]-t[2])<.25)) { reached.push(p);index++;best=Infinity;stalled=0;continue; }
            if(distance<best-.015){best=distance;stalled=0;}else stalled++;
            if(stalled>120) return {completed:false,index,position:p,target:t,contact:walker.inspectPosition([p[0]+dx/(distance||1)*.1,p[1],p[2]+dz/(distance||1)*.1])};
            const yaw=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(yaw-state.yaw),Math.cos(yaw-state.yaw));
            walker.look(-delta/.0022,0);walker.setMove(0,1);walker.update(1/60);
          }
          walker.setMove(0,0);
          return {completed:index===points.length,reached:reached.length,position:walker.getState().position};
        }
        const routes = [
          {start:[10,.03,-15], points:[[10,-7.8],[14.25,-4.43],[16.97,-4.425],[17.98,-4.425],[17.98,-7.35,3.35],[17.98,-8.49,3.67],[17.7,-8.55,3.67],[16.8,-8.55,3.67],[13,-8.55,3.67]]},
          {start:[10,.03,-15], points:[[10,-7.8],[5.75,-4.43],[3.03,-4.425],[2.02,-4.425],[2.02,-7.35,3.35],[2.02,-8.90,3.67],[2.3,-8.90,3.67],[3.2,-8.90,3.67],[7,-8.90,3.67]]},
          {start:[10,3.35,-5], points:[[12,-4.3,3.348],[13,-4.3,3.66],[17.7,-4.3,8.22],[17.65,-5.25,8.22],[17.4,-7.25,8.22],[13.3,-7.25,8.22],[13.3,-6,8.22],[10.9,-6,8.22],[9.75,-7,8.22]]},
          {start:[9.75,8.22,-7], points:[[10,-7,8.224],[8.65,-6,8.22],[3.9,-5,8.22],[3.9,-4.25,8.22],[2.325,-4.12,8.4],[2.325,-4.7,8.76],[2.325,-9.95,13.18]]}
        ];
        return { routes:routes.map(({start,points})=>{const result=walk(start,points);const end=result.position;const rev=[...points.slice(0,-1)].reverse().concat([[start[0],start[2],start[1]]]);return {up:result,down:walk(end,rev)};}) };
      });
      console.log(mobile ? 'móvil' : 'escritorio',JSON.stringify(result));
      assert.equal(result.routes.length,4);
      for (const {up,down} of result.routes) {
        assert.equal(up.completed,true);
        assert.equal(down.completed,true);
      }
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
