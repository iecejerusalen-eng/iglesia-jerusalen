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
        const { aplicarAcabadosEscaleras } = await import('/src/components/church-walk/escalera_acabados.js');
        const report = await aplicarAcabadosEscaleras(root);
        root.updateMatrixWorld(true);
        const old = root.getObjectByName('B24_·_Terraza_·_Lámpara_fluorescente');
        const light = root.getObjectByName('Taller_3D_Fluorescente_terraza');
        const oldBox = new T.Box3().setFromObject(old);
        const newBox = new T.Box3().setFromObject(light);
        const boundsDelta = Math.max(oldBox.min.distanceTo(newBox.min), oldBox.max.distanceTo(newBox.max));
        let textured = 0, missingUv = 0, lamps = 0, triangles = 0;
        const visibleMeshes = [], lightMeshes = new Set();
        root.traverseVisible(mesh => { if (mesh.isMesh) visibleMeshes.push(mesh); });
        root.traverse(mesh => {
          if (mesh.name === 'Taller_3D_Fluorescente_terraza') lamps++;
          if (!mesh.isMesh || !mesh.material?.map?.image || !mesh.material.normalMap?.image ||
              !mesh.material.roughnessMap?.image) return;
          if (mesh.material.map.image.currentSrc?.includes('stairs-marble-diffuse.webp')) {
            textured++;
            const uv = mesh.geometry.getAttribute('uv');
            if (!uv || uv.count !== mesh.geometry.getAttribute('position').count) missingUv++;
          }
        });
        light.traverse(o => {
          if (!o.isMesh) return;
          lightMeshes.add(o);
          triangles += (o.geometry.index?.count ?? o.geometry.getAttribute('position').count)/3;
        });
        let visibleLightSamples = 0;
        const center = newBox.getCenter(new T.Vector3());
        for (let i = 1; i <= 7; i++) {
          const origin = new T.Vector3(center.x, newBox.min.y - .32,
            T.MathUtils.lerp(newBox.min.z, newBox.max.z, i/8));
          const ray = new T.Raycaster(origin, new T.Vector3(0,1,0), 0, 1.5);
          const first = ray.intersectObjects(visibleMeshes, false)[0];
          if (lightMeshes.has(first?.object)) visibleLightSamples++;
        }
        return { ...report, textured, missingUv, lamps, triangles, oldHidden: !old.visible, boundsDelta, visibleLightSamples };
      });
      console.log(mobile ? 'móvil' : 'escritorio', JSON.stringify(result));
      assert.ok(result.peldaños >= 100);
      assert.equal(result.textured, result.peldaños);
      assert.equal(result.missingUv, 0);
      assert.equal(result.fluorescente, true);
      assert.ok(result.acero >= 90);
      assert.equal(result.lamps, 1);
      assert.equal(result.oldHidden, true);
      assert.ok(result.boundsDelta < .001);
      assert.ok(result.triangles > 100 && result.triangles < 2500);
      assert.equal(result.visibleLightSamples, 7);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
