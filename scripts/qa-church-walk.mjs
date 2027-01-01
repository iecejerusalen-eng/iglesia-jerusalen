/** Browser QA for the integrated B32 walkthrough. Run against a local E2E Vite server:
 * node scripts/qa-church-walk.mjs http://127.0.0.1:5187
 * Run without network mocks: QA_WALK_LIVE=1. Select light or dark with QA_WALK_THEME,
 * or leave it unset to verify both themes. QA_WALK_REDUCED_MOTION=1 exercises the static welcome entry.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { expect } from '@playwright/test';

const baseURL = process.argv[2] || 'http://127.0.0.1:5187';
const live = process.env.QA_WALK_LIVE === '1';
const reducedMotion = process.env.QA_WALK_REDUCED_MOTION === '1' ? 'reduce' : 'no-preference';
const theme = process.env.QA_WALK_THEME;
assert(!theme || ['light', 'dark'].includes(theme), 'QA_WALK_THEME must be light or dark');
const themes = theme ? [theme] : ['light', 'dark'];
const fullPath = '/models/iglesia-jerusalen-recorrido-b32.glb';
const litePath = '/models/iglesia-jerusalen-ligero.glb';
const timeout = 60_000;
const expectOptions = { timeout };
const model = await readFile(new URL('../public' + fullPath, import.meta.url));
assert.equal(model.toString('ascii', 0, 4), 'glTF');
const gltf = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)).trim());
assert(!gltf.nodes?.some(node => /^MEP_/i.test(node.name || '')), 'the public asset must exclude MEP nodes');

const browser = await chromium.launch({ channel: process.env.QA_CHROME_CHANNEL || 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const results = [];
const failures = [];
try {
  for (const device of [
    { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false },
    { name: 'mobile', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  ].flatMap(device => themes.map(colorScheme => ({ ...device, colorScheme })))) {
    const context = await browser.newContext({ viewport: device.viewport, hasTouch: device.hasTouch, isMobile: !!device.isMobile, serviceWorkers: 'block', colorScheme: device.colorScheme, reducedMotion });
    const page = await context.newPage();
    const low = await page.evaluate(() => matchMedia('(pointer: coarse)').matches ||
      (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4));
    const modelPath = low ? litePath : fullPath;
    const expectedModel = await readFile(new URL('../public' + modelPath, import.meta.url));
    const errors = [];
    const walkthroughRequests = [];
    let modelResponse;
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', request => { if ([fullPath, litePath].includes(new URL(request.url()).pathname)) walkthroughRequests.push(request.url()); });
    page.on('response', response => { if (new URL(response.url()).pathname === modelPath) modelResponse = response; });
    if (!live) {
      // Isolate third-party map tiles from this test while retaining real MapLibre lifecycle and source detection.
      await page.route('https://tiles.openfreemap.org/styles/**', route => route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ version: 8, sources: { openmaptiles: { type: 'vector', tiles: ['https://tiles.openfreemap.org/qa/{z}/{x}/{y}.pbf'] } }, layers: [{ id: 'background', type: 'background' }] }),
      }));
      await page.route('https://tiles.openfreemap.org/qa/**', route => route.fulfill({ contentType: 'application/x-protobuf', body: Buffer.alloc(0) }));
      await page.route('https://e2e-placeholder.supabase.co/**', route => route.fulfill({contentType: 'application/json', body: '[]'}));
      await page.routeWebSocket('wss://e2e-placeholder.supabase.co/**', socket => {
        socket.onMessage(message => {
          const data = JSON.parse(String(message));
          const payload = { status: 'ok', response: {} };
          socket.send(JSON.stringify(Array.isArray(data) ? [data[0], data[1], data[2], 'phx_reply', payload] : { topic: data.topic, event: 'phx_reply', payload, ref: data.ref }));
        });
      });
    }
    await page.addInitScript(colorScheme => {
      localStorage.setItem('jerusalen_welcome_3d_seen_v1', '1');
      localStorage.setItem('jerusalen-theme', JSON.stringify({ state: { theme: colorScheme }, version: 0 }));
    }, device.colorScheme);
    await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout });
    await expect(page.locator('#home_hero')).toBeVisible(expectOptions);
    await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${device.colorScheme}\\b`), expectOptions);
    assert.equal(walkthroughRequests.length, 0, 'walk model is lazy before any opening');

    const welcomeButton = page.getByRole('button', { name: device.hasTouch ? 'Ver la iglesia en 3D' : 'Volver a ver la bienvenida 3D' });
    await welcomeButton.click({ timeout });
    const welcome = page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' });
    await expect(welcome).toBeVisible(expectOptions);
    const trigger = welcome.getByRole('button', { name: 'Caminar por la iglesia en 3D' });

    async function verifyWalk(origin, trigger) {
      const baselineErrors = errors.length;
      const initialCanvas = origin === 'welcome' ? await welcome.locator('canvas').elementHandle() : null;
      await trigger.click({ timeout });
      await expect(welcome).toBeVisible(expectOptions);
      const canvas = welcome.locator('canvas');
      await expect(canvas).toHaveCount(1, expectOptions);
      await expect(canvas).toHaveAttribute('data-walk-ready', 'true', expectOptions);
      const sceneCanvas = initialCanvas || await canvas.elementHandle();
      assert(sceneCanvas, 'welcome canvas exists');
      const panel = welcome.getByRole('region', { name: 'Controles de caminata' });
      await expect(panel).toBeVisible(expectOptions);
      await expect(welcome).toHaveClass(/walking/, expectOptions);
      if (reducedMotion === 'reduce') await expect(welcome).not.toHaveClass(/walk-transitioning/);
      assert.equal(await sceneCanvas.evaluate(element => element === document.querySelector('.church-welcome__canvas')), true,
        'the walking mode must keep the original canvas mounted');
      await expect(page.locator('.church-walk-dialog')).toHaveCount(0, expectOptions);
      await expect.poll(() => Boolean(modelResponse), expectOptions).toBe(true);
      const response = modelResponse;
      assert(response.ok(), `${origin}: B32 model HTTP ${response.status()}`);
      assert.deepEqual(await response.body(), expectedModel, `${origin}: served asset differs from sanitized local GLB`);
      await panel.getByRole('button', { name: 'Agacharse' }).click();
      await expect(welcome.locator('#walk-crouch')).toHaveAttribute('aria-pressed', 'true', expectOptions);
      if (device.hasTouch) await expect(welcome.locator('#walk-joystick')).toBeVisible(expectOptions);
      await panel.getByText('Zonas y guías', { exact: true }).click();
      const zones = panel.getByRole('combobox', { name: 'Zona de destino' });
      await expect(zones.locator('option')).toHaveCount(11, expectOptions);
      await zones.selectOption({ label: 'Altar' });
      await panel.getByRole('button', { name: 'Ir a zona' }).click();
      await expect(welcome.locator('#walk-status')).toHaveText('Altar', expectOptions);
      if (origin === 'welcome') await page.keyboard.press('Escape');
      else await panel.getByRole('button', { name: 'Salir de caminata' }).click();
      await expect(panel).toBeHidden(expectOptions);
      await expect(welcome).not.toHaveClass(/walking|walk-transitioning/, expectOptions);
      assert.equal(await sceneCanvas.evaluate(element => element === document.querySelector('.church-welcome__canvas')), true,
        'returning to orbit must retain the canvas');
      await expect(welcome.locator('#walk-toggle')).toBeFocused({ timeout: 5000 });
      await welcome.getByRole('button', { name: origin === 'map' ? 'Volver al mapa' : 'Entrar' }).click();
      await expect(welcome).toHaveCount(0, expectOptions);
      if (origin === 'map') {
        try { await expect(trigger).toBeFocused({ timeout: 3000 }); } catch { failures.push({ device: device.name, theme: device.colorScheme, live, reducedMotion, origin, error: 'focus was not restored to the map' }); }
      }
      assert.deepEqual(errors.slice(baselineErrors), [], `${origin}: console/page errors while walkthrough was open`);
      results.push({ device: device.name, theme: device.colorScheme, live, reducedMotion, origin, modelBytes: expectedModel.length, status: 'passed' });
      console.log(JSON.stringify(results.at(-1)));
    }

    await verifyWalk('welcome', trigger);
    const map = page.locator('.milagro');
    await map.scrollIntoViewIfNeeded({ timeout });
    await map.getByRole('button', { name: 'Milagro, Ecuador' }).click({ timeout });
    await expect(map).toHaveAttribute('data-map', 'ready', expectOptions);
    await verifyWalk('map', map.getByRole('button', { name: 'Caminar por la iglesia en 3D' }));
    await expect(map).toHaveAttribute('data-map', 'ready', expectOptions);
    assert.equal(walkthroughRequests.length, 1, JSON.stringify(walkthroughRequests));
    await context.close();
  }
  console.log(JSON.stringify({ results, failures }, null, 2));
  assert.equal(failures.length, 0, 'integration failures');
} finally {
  await browser.close();
}
