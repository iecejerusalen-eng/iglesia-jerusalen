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
      const errors = [], files = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.url().endsWith('.glb')) files.push(new URL(response.url()).pathname);
      });
      await page.goto(base + '/src/features/home/components/churchExterior.ts');
      const report = await page.evaluate(async () => {
        const path = '/src/features/home/components/churchExterior.ts';
        const source = await (await fetch(path)).text();
        const T = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
        const root = await (await import(path)).loadBuilding();
        const { aplicarHerrajesPuertas } = await import('/src/components/church-walk/herrajes.js');
        const { puertasEdificio } = await import('/src/components/church-walk/puertas.js');
        const ok = root.userData.herrajesB20 && await aplicarHerrajesPuertas(root);
        const doors = puertasEdificio(root).filter(d => d.label.startsWith('baño'));
        const checks = [];
        for (const door of doors) {
          const male = door.label.includes('hombres');
          const prefix = male ? 'B20_·_HOMBRES_IZQ_·_' : 'B20_·_MUJERES_DER_·_';
          const handle = root.getObjectByName(prefix + 'Manija_alu');
          const leaf = root.getObjectByName(prefix + 'Puerta_alu_hoja');
          const body = root.getObjectByName('Cierrapuertas_' + leaf.name);
          const bounds = m => new T.Box3().setFromObject(m);
          const start = [bounds(handle), bounds(body)];
          const fixed = new T.Box3().setFromObject(leaf, true);
          const center = mesh => bounds(mesh).getCenter(new T.Vector3());
          const relative = m => leaf.worldToLocal(center(m));
          const grip = relative(handle);
          const closer = relative(body);
          door.model.setOpen(true);
          for (let i = 0; i < 60; i++) door.model.update(1/60);
          root.updateMatrixWorld(true);
          const stays = [grip.distanceTo(relative(handle)), closer.distanceTo(relative(body))];
          const moved = center(handle).distanceTo(start[0].getCenter(new T.Vector3()));
          const passable = door.model.passable;
          door.model.setOpen(false);
          for (let i = 0; i < 60; i++) door.model.update(1/60);
          root.updateMatrixWorld(true);
          const restored = [handle, body].map((m,i) => center(m).distanceTo(start[i].getCenter(new T.Vector3())));
          checks.push({label:door.label, passable, moved, stays, restored, closed:!door.model.open, inFrame:start.every(b=>b.min.z>=fixed.min.z-.001 && b.max.z<=fixed.max.z+.001 && b.min.y>=.02 && b.max.y<=2.04), triangles:[handle, body].map(m=>m.geometry.index.count/3)});
          door.model.dispose();
        }
        return {ok, checks};
      });
      console.log(mobile ? 'móvil' : 'escritorio', JSON.stringify({files,report}));
      assert.equal(report.ok, true);
      assert.ok(files.includes('/models/iglesia-jerusalen-' + (mobile ? 'ligero' : 'recorrido-b32') + '.glb'));
      assert.equal(files.filter(p=>p.endsWith('herrajes-banos.glb')).length, 1);
      assert.equal(report.checks.length, 2);
      for (const c of report.checks) {
        assert.ok(c.passable && c.closed && c.inFrame && c.moved > .5);
        assert.ok([...c.stays, ...c.restored].every(value=>value<.0001));
        assert.deepEqual(c.triangles,[480,540]);
      }
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
