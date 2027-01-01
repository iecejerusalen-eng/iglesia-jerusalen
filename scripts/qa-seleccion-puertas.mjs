import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile, hasTouch: mobile,
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto((process.argv[2] || 'http://127.0.0.1:5198') + '/src/features/home/components/churchExterior.ts');
    const checks = await page.evaluate(async () => {
      const root = await (await import('/src/features/home/components/churchExterior.ts')).loadBuilding();
      const { puertasEdificio } = await import('/src/components/church-walk/puertas.js');
      const { selectNearbyDoor } = await import('/src/components/church-walk/seleccion_puerta.js');
      const doors = puertasEdificio(root);
      const samples = [];
      for (const [side, room, position] of [
        ['izquierdo','hombres',[.52,.04,-5.13]],
        ['derecho','mujeres',[18.78,.04,-5.10]],
      ]) {
        const gate = doors.find(d => d.label === 'pasillo lateral ' + side);
        const bath = doors.find(d => d.label === 'baño de ' + room);
        const aim = door => Math.atan2(position[0]-door.model.center.x,position[2]-door.model.center.z);
        const verify = (yaw,recent,expected) => {
          const selected = selectNearbyDoor(doors,{position,yaw},recent);
          samples.push({side,yaw,expected:expected.label,actual:selected?.label});
        };
        for (const door of [gate,bath]) {
          door.model.setOpen(true);
          for(let i=0;i<12;i++) door.model.update(.1);
        }
        verify(0,gate,gate);
        verify(Math.PI,gate,gate);
        verify(aim(bath),gate,bath);
        verify(aim(gate),bath,gate);
        verify(aim(bath),null,bath);
      }
      return samples;
    });
    assert.deepEqual(errors,[]);
    assert.equal(checks.length,10);
    for (const check of checks) assert.equal(check.actual,check.expected,JSON.stringify(check));
    console.log(mobile?'móvil':'escritorio',checks.length,'selecciones correctas');
    await page.close();
  }
} finally { await browser.close(); }
