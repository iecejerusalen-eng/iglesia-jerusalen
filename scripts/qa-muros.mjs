import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Run against the Vite development server.
const base = process.argv[2] || 'http://127.0.0.1:5187';
const browser = await chromium.launch({ channel: process.env.QA_CHROME_CHANNEL || 'chrome' });
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile, hasTouch: mobile,
    });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
      await page.goto(base + '/src/features/home/components/churchExterior.ts');
      const result = await page.evaluate(async () => {
        const modulePath = '/src/features/home/components/churchExterior.ts';
        const source = await (await fetch(modulePath)).text();
        const T = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
        const root = await (await import(modulePath)).loadBuilding();
        root.updateMatrixWorld(true);
        const wall = root.getObjectByName('B3_muro_bajo_ventanas');
        const jamb = root.getObjectByName('B3_jamba_derecha_inferior');
        const ray = (x,y,z,d,objects,far=8) => new T.Raycaster(
          new T.Vector3(x,y,z), new T.Vector3(0,0,d), 0, far
        ).intersectObjects(objects, true);
        let lowerHits = 0, seamHits = 0, windowHits = 0, blockedPane = 0, degenerate = 0, duplicates = 0, checkedWalls = 0;
        if (wall && jamb) {
          for (const x of [1.3,3.5,5.5,7.5,10,12.5,14.5,16.5,18.7]) {
            if (ray(x,9.5,-23,-1,[wall]).length) lowerHits++;
            if (x < 18 && ray(x,12.5,-23,-1,[wall,jamb]).length) windowHits++;
          }
          for (const x of [.4,1.5,3.8,5.5,7.8,9.5,11.5,13.5,15.2,17,18.5,19.6]) {
            for (const y of [7.1,8,9,10,11,11.99,12.01]) {
              if (ray(x,y,-23,-1,[wall]).length) seamHits++;
            }
          }
        }
        const blockers = [];
        root.traverse(o => {
          if (!o.isMesh) return;
          if (['B2_·_Cornisa_cielo','B2_·_Cantos','B2_·_Estuco_marfil'].includes(o.name)) blockers.push(o);
          if (o.name.startsWith('BLOQUES') && o.name.replaceAll('_',' ').includes('muro lateral izquierdo continuo')) {
            const p = o.geometry.attributes.position, ix = o.geometry.index;
            if (!p || !ix) return;
            checkedWalls++;
            const faces = new Set();
            const vertex = i => [p.getX(i),p.getY(i),p.getZ(i)].join(',');
            const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
            for (let i=0; i<ix.count; i+=3) {
              const face = [0,1,2].map(k => vertex(ix.getX(i+k))).sort().join('|');
              if (faces.has(face)) duplicates++;
              else faces.add(face);
              a.fromBufferAttribute(p,ix.getX(i));
              b.fromBufferAttribute(p,ix.getX(i+1)).sub(a);
              c.fromBufferAttribute(p,ix.getX(i+2)).sub(a);
              if (b.cross(c).lengthSq() < 1e-12) degenerate++;
            }
          }
        });
        for (const x of [7.5,8.5,11.5,12.5]) for (const y of [8.5,9.8,11]) {
          if (ray(x,y,-7,1,blockers).length) blockedPane++;
        }
        const glass = root.getObjectByName('B2_·_Vidrio_índigo');
        return { lowerHits, seamHits, windowHits, blockedPane, degenerate, duplicates, checkedWalls,
          transparent: !!glass?.material.transparent, wall: !!wall, jamb: !!jamb };
      });
      assert.equal(result.wall, true);
      assert.equal(result.jamb, true);
      assert.equal(result.lowerHits, 9);
      assert.equal(result.seamHits, 84);
      assert.equal(result.windowHits, 0);
      assert.equal(result.blockedPane, 0);
      assert.equal(result.degenerate, 0);
      assert.equal(result.duplicates, 0);
      assert.equal(result.checkedWalls, 1);
      assert.equal(result.transparent, true);
      assert.deepEqual(errors, []);
      console.log(mobile ? 'móvil' : 'escritorio', result);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
