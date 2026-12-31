/** Browser QA for the integrated B32 walkthrough. Run against a local E2E Vite server:
 * node scripts/qa-church-walk.mjs http://127.0.0.1:5187
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { expect } from '@playwright/test';

const baseURL = process.argv[2] || 'http://127.0.0.1:5187';
const modelPath = '/models/iglesia-jerusalen-recorrido-b32.glb';
const timeout = 60_000;
const expectOptions = { timeout };
const model = await readFile(new URL('../public' + modelPath, import.meta.url));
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
  ]) {
    const context = await browser.newContext({ viewport: device.viewport, hasTouch: device.hasTouch, isMobile: !!device.isMobile, serviceWorkers: 'block' });
    const page = await context.newPage();
    const errors = [];
    const walkthroughRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', request => { if (new URL(request.url()).pathname === modelPath) walkthroughRequests.push(request.url()); });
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
    await page.addInitScript(() => localStorage.setItem('jerusalen_welcome_3d_seen_v1', '1'));
    await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout });
    await expect(page.locator('#home_hero')).toBeVisible(expectOptions);
    assert.equal(walkthroughRequests.length, 0, 'walk model is lazy before any opening');

    const welcomeButton = page.getByRole('button', { name: device.hasTouch ? 'Ver la iglesia en 3D' : 'Volver a ver la bienvenida 3D' });
    await welcomeButton.click({ timeout });
    const welcome = page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' });
    await expect(welcome).toBeVisible(expectOptions);
    const trigger = welcome.getByRole('button', { name: 'Caminar por la iglesia en 3D' });

    async function verifyWalk(origin, trigger, closeWithEscape = false) {
      const baselineErrors = errors.length;
      const responsePromise = page.waitForResponse(response => new URL(response.url()).pathname === modelPath, { timeout });
      await trigger.click({ timeout });
      const dialog = page.getByRole('dialog', { name: 'Recorrido 3D de la iglesia' });
      await expect(dialog).toBeVisible(expectOptions);
      const response = await responsePromise;
      assert(response.ok(), `${origin}: B32 model HTTP ${response.status()}`);
      assert.deepEqual(await response.body(), model, `${origin}: served asset differs from sanitized local GLB`);
      const toggle = dialog.getByRole('button', { name: 'Caminar por el edificio' });
      await expect(toggle).toBeEnabled(expectOptions);
      await expect(dialog.locator('canvas')).toBeVisible(expectOptions);
      await toggle.click();
      const panel = dialog.getByRole('region', { name: 'Controles de caminata' });
      await expect(panel).toBeVisible(expectOptions);
      await expect(dialog.locator('.church-walk-ui')).toHaveClass(/walking/, expectOptions);
      await panel.getByRole('button', { name: 'Agacharse' }).click();
      await expect(dialog.locator('#walk-crouch')).toHaveAttribute('aria-pressed', 'true', expectOptions);
      if (device.hasTouch) await expect(dialog.locator('#walk-joystick')).toBeVisible(expectOptions);
      await panel.getByText('Zonas y guías', { exact: true }).click();
      const zones = panel.getByRole('combobox', { name: 'Zona de destino' });
      await expect(zones.locator('option')).toHaveCount(11, expectOptions);
      await zones.selectOption({ label: 'Altar' });
      await panel.getByRole('button', { name: 'Ir a zona' }).click();
      await expect(dialog.locator('#walk-status')).toHaveText('Altar', expectOptions);
      await panel.getByRole('button', { name: 'Salir de caminata' }).click();
      await expect(panel).toBeHidden(expectOptions);
      if (closeWithEscape) await page.keyboard.press('Escape');
      else await dialog.getByRole('button', { name: 'Cerrar recorrido' }).click();
      await expect(dialog).toHaveCount(0, expectOptions);
      try { await expect(trigger).toBeFocused({ timeout: 3000 }); } catch { failures.push({ device: device.name, origin, error: 'focus was not restored after closing walkthrough' }); }
      assert.deepEqual(errors.slice(baselineErrors), [], `${origin}: console/page errors while walkthrough was open`);
      results.push({ device: device.name, origin, modelBytes: model.length, status: 'passed' });
      console.log(JSON.stringify(results.at(-1)));
    }

    await verifyWalk('welcome', trigger, true);
    await expect(welcome).toBeVisible(expectOptions);
    await welcome.getByRole('button', { name: 'Entrar' }).click();
    await expect(welcome).toHaveCount(0, expectOptions);
    const map = page.locator('.milagro');
    await map.scrollIntoViewIfNeeded({ timeout });
    await map.getByRole('button', { name: 'Milagro, Ecuador' }).click({ timeout });
    await expect(map).toHaveAttribute('data-map', 'ready', expectOptions);
    await verifyWalk('map', map.getByRole('button', { name: 'Caminar por la iglesia en 3D' }));
    await expect(map).toHaveAttribute('data-map', 'ready', expectOptions);
    await context.close();
  }
  console.log(JSON.stringify({ results, failures }, null, 2));
  assert.equal(failures.length, 0, 'integration failures');
} finally {
  await browser.close();
}
