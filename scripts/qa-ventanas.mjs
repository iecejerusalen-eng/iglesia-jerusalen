import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Run against the Vite server, e.g. node scripts/qa-ventanas.mjs http://127.0.0.1:5187
const base = process.argv[2] || 'http://127.0.0.1:5187';
const browser = await chromium.launch({ channel: process.env.QA_CHROME_CHANNEL || 'chrome' });
const reports = [];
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
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
      await page.goto(base + '/src/features/home/components/churchExterior.ts');
      const result = await page.evaluate(async () => {
        const path = '/src/features/home/components/churchExterior.ts';
        const source = await (await fetch(path)).text();
        const T = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
        const root = await (await import(path)).loadBuilding();
        root.updateMatrixWorld(true);
        const meshes = [];
        root.traverse(o => { if (o.isMesh) meshes.push(o); });
        const find = name => meshes.find(o => o.name === name);
        const trace = (point, direction, objects, far) => new T.Raycaster(
          point, direction, 0, far
        ).intersectObjects(objects, false);
        const failures = [];
        let sidePanes = 0, sideSamples = 0, centerSamples = 0, facadePanes = 0;
        // Test only the clear part of each pane, away from its jamb and mullions.
        const structure = meshes.filter(o => /muro|pared|estuco|respaldo|cierre/i.test(o.name));
        for (const side of ['izquierdo', 'derecho']) for (let n = 1; n <= 4; n++) {
          const name = 'Bloque_2_·_ventanal_arqueado_' + side + '_' + n + '_·_vidrio';
          const pane = find(name);
          if (!pane) { failures.push('Falta ' + name); continue; }
          sidePanes++;
          const box = new T.Box3().setFromObject(pane);
          const center = box.getCenter(new T.Vector3());
          const mat = pane.material;
          if (!mat.transparent || mat.opacity <= 0 || mat.opacity >= 1)
            failures.push('Material sin transparencia útil: ' + name);
          for (const zFraction of [.25, .75]) for (const yFraction of [.3, .65]) {
            const z = T.MathUtils.lerp(box.min.z, box.max.z, zFraction);
            const y = T.MathUtils.lerp(box.min.y, box.max.y, yFraction);
            const origin = new T.Vector3(center.x - .16, y, z);
            const direction = new T.Vector3(1, 0, 0);
            const ownHits = trace(origin, direction, [pane], .32);
            const blocked = trace(origin, direction, structure, .32);
            if (!ownHits.length) failures.push('Sin vidrio en muestra: ' + name + ' ' + zFraction + '/' + yFraction);
            if (blocked.length) failures.push('Estructura sobre vidrio: ' + name + ' / ' + blocked[0].object.name);
            sideSamples++;
          }
        }
        for (const prefix of ['ID2241_', 'ID2282_', 'ID2331_', 'ID2380_']) {
          const pane = meshes.find(o => o.name.startsWith(prefix));
          if (!pane) { failures.push('Falta cristal de fachada ' + prefix); continue; }
          facadePanes++;
          if (!pane.geometry.getAttribute('uv')) failures.push('Sin UV de fachada: ' + prefix);
        }
        const centerPane = find('B2_·_Vidrio_índigo');
        const blockers = ['B2_·_Cornisa_cielo','B2_·_Cantos','B2_·_Estuco_marfil'].map(find);
        if (!centerPane || blockers.some(o => !o)) failures.push('Falta vidrio o estructura central');
        else {
          if (!centerPane.material.transparent || centerPane.material.opacity >= 1)
            failures.push('Cristal central opaco');
          for (const x of [7.5, 8.5, 11.5, 12.5]) for (const y of [8.5, 9.8, 11]) {
            const hits = trace(new T.Vector3(x,y,-7), new T.Vector3(0,0,1), blockers, 5);
            if (hits.length) failures.push('Ventana central tapada en ' + x + ',' + y + ': ' + hits[0].object.name);
            centerSamples++;
          }
        }
        const coatings = meshes.filter(o => o.name.startsWith('B2_recubrimiento_exterior_'));
        if (coatings.length !== 5) failures.push('Recubrimientos exteriores: ' + coatings.length);
        const backs = meshes.filter(o => /^BLOQUE_1_\|_respaldo_continuo_de_ventanal_arqueado_0[1-4]$/.test(o.name));
        for (const x of [3.9,5.5,14.5,16.1]) {
          const hits = trace(new T.Vector3(x,9.8,-7), new T.Vector3(0,0,1), backs, 5);
          if (hits.length) failures.push('Respaldo infantil sobre vidrio en ' + x);
        }
        const aulaPanes = meshes.filter(o => /^ID(1903|1914|1921|1928|1935|1942|1949|1956|1963|1970)_/.test(o.name));
        if (aulaPanes.length !== 10 || aulaPanes.some(o => !o.material.transparent || o.material.opacity >= 1))
          failures.push('Vidrios de aulas incompletos u opacos');
        const curtains = find('B3_cortinas_recogidas'), old = find('Exterior_|_IJ_cortina');
        if (!curtains?.visible || !old || old.visible) failures.push('Cortinas B3 sin sustituir');
        return { sidePanes, sideSamples, facadePanes, centerSamples, coatings: coatings.length,
          aulaPanes: aulaPanes.length, failures };
      });
      assert.equal(result.sidePanes, 8);
      assert.equal(result.sideSamples, 32);
      assert.equal(result.facadePanes, 4);
      assert.equal(result.centerSamples, 12);
      reports.push({ viewport: mobile ? 'móvil' : 'escritorio', failures: result.failures, errors });
      console.log(mobile ? 'móvil' : 'escritorio', result);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
assert.deepEqual(reports.flatMap(r => [...r.failures, ...r.errors]), []);
