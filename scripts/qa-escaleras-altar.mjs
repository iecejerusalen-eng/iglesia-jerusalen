import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:5198';
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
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
        const { createWalkController } = await import('/src/components/church-walk/caminar_b32.js');
        const walker = createWalkController({ sceneRoot: root, camera: new T.PerspectiveCamera() });
        const runs = [];
        function walk(name, start, points) {
          walker.start({ position: start, yaw: 0 });
          walker.setCrouch(false);
          let index = 0;
          let stalled = 0;
          let best = Infinity;
          for (let frame = 0; frame < 7000 && index < points.length; frame++) {
            const state = walker.getState();
            const position = state.position;
            const target = points[index];
            const dx = target[0] - position[0], dz = target[1] - position[2];
            const distance = Math.hypot(dx, dz);
            if (distance < .09 && Math.abs(position[1] - target[2]) < .25) {
              index++;
              best = Infinity;
              stalled = 0;
              continue;
            }
            if (distance < best - .015) {
              best = distance;
              stalled = 0;
            } else {
              stalled++;
            }
            if (stalled > 120) break;
            const yaw = Math.atan2(-dx, -dz);
            const delta = Math.atan2(Math.sin(yaw - state.yaw), Math.cos(yaw - state.yaw));
            walker.look(-delta / .0022, 0);
            walker.setMove(0, 1);
            walker.update(1 / 60);
          }
          walker.setMove(0, 0);
          runs.push({ name, completed: index === points.length, reached: index,
            position: walker.getState().position, target: points[index] });
        }
        // Three lateral paths per flight avoid accepting a single lucky centerline.
        for (const x of [5.7, 6.025, 6.35, 13.65, 13.975, 14.3]) {
          const a = x < 10 ? 9.25 : 10.75;
          const points = [[x, -22, .04], [x, -26.24, 1], [a, -26.24, 1],
            [a, -27.02, 1], [10, -27.02, 1]];
          walk('altar subida ' + x, [x, .04, -22], points);
          walk('altar descenso ' + x, [10, 1, -27.02], points.slice(0, -1).reverse());
        }
        // Use the existing animated access doors and rebuild their collisions.
        const { accesos } = await import('/src/components/church-walk/accesos.js');
        const doors = accesos(root);
        for (const { model } of doors) {
          if (model.available) {
            model.setOpen(true);
            for (let i = 0; i < 12; i++) model.update(.1);
          }
        }
        walker.refreshCollision();
        const patio = [[10, -5, .04], [9.5, -3.4, .28], [9.5, -1.36, .04],
          [19.4, -1.36, .04], [19.4, -5, .04], [19.05, -18.3, .04]];
        walk('patio ida', [10, .04, -15], patio);
        walk('patio regreso', [19.05, .04, -18.3], patio.slice(0, -1).reverse().concat([[10, -15, .04]]));
        const tooledSteps = [];
        for (let flight = 0; flight < 2; flight++) {
          for (let step = 0; step < 3; step++) {
            const material = root.getObjectByName('Altar_acceso_' + flight + '_' + step)?.material;
            if (Array.isArray(material) && material[2].name === 'B10 · Piedra clara' &&
                material[4].name === 'B10 · Mármol rosado') {
              tooledSteps.push([flight, step]);
            }
          }
        }
        return { runs, finishedSteps: tooledSteps.length };
      });
      const failed = result.runs.filter(run => !run.completed);
      console.log(mobile ? 'móvil' : 'escritorio', JSON.stringify({
        runs: result.runs.length, finishedSteps: result.finishedSteps, failed,
      }));
      assert.deepEqual(failed, []);
      assert.equal(result.finishedSteps, 6);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
