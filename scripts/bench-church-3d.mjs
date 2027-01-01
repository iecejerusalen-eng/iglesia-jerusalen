import { chromium } from 'playwright';
import { resolve } from 'node:path';
const base = process.argv[2] || 'http://127.0.0.1:5187';
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu'] });
try {
  for (const variant of ['full', 'lite']) {
    const context = await browser.newContext({ viewport: {width:390,height:844}, isMobile:true, hasTouch:true, deviceScaleFactor:3 });
    const page = await context.newPage();
    if (variant === 'full') await page.route('**/models/iglesia-jerusalen-ligero.glb', route => route.fulfill({path:resolve('public/models/iglesia-jerusalen-recorrido-b32.glb'),contentType:'model/gltf-binary'}));
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate:4});
    await page.goto(base + '/src/features/home/components/churchExterior.ts');
    const result = await page.evaluate(async () => {
      const mod = '/src/features/home/components/churchExterior.ts';
      const source = await (await fetch(mod)).text();
      const T = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
      const { loadBuilding, release } = await import(mod);
      const start = performance.now();
      const root = await loadBuilding(true);
      const loaded = performance.now();
      const scene = new T.Scene(); scene.add(root);
      scene.add(new T.HemisphereLight(0xffffff,0xdddddd,2));
      const camera = new T.PerspectiveCamera(45,390/844,.1,240);
      camera.position.set(28,16,18); camera.lookAt(10,5,-14);
      const renderer = new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});
      renderer.setSize(390,844);
      renderer.render(scene,camera);
      const info = {...renderer.info.render};
      const frame = performance.now();
      await new Promise(resolve => requestAnimationFrame(resolve));
      release(root); renderer.dispose();
      return {loadMs:Math.round(loaded-start), firstFrameMs:Math.round(performance.now()-start), renderCalls:info.calls, triangles:info.triangles, frameWaitMs:Math.round(performance.now()-frame)};
    });
    console.log(JSON.stringify({variant,...result}));
    await context.close();
  }
} finally { await browser.close(); }
