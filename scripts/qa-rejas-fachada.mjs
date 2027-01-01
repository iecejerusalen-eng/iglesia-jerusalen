import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://127.0.0.1:5198';
const browser = await chromium.launch({ channel:'chrome', args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader']});
try {
  for (const mobile of [false,true]) {
    const context = await browser.newContext({
      viewport: mobile ? {width:390,height:844} : {width:1100,height:800},
      isMobile:mobile, hasTouch:mobile
    });
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/src/features/home/components/churchExterior.ts');
      const result = await page.evaluate(async ({mobile}) => {
        const path = '/src/features/home/components/churchExterior.ts';
        const source = await (await fetch(path)).text();
        const T = await import(source.match(/import \* as THREE from "([^"]+)/)[1]);
        const root = await (await import(path)).loadBuilding();
        const { repararRejasFachada } = await import('/src/components/church-walk/rejas_fachada.js');
        const integrated = root.userData.rejasFachadaReparadas;
        const correction = repararRejasFachada(root);
        if (!integrated || correction !== integrated) throw new Error('Reparación de rejas no integrada o no idempotente');
        const profiles = [[1.825,1.56,.755],[5.175,1.56,.755],[14.775,1.56,.755],[18.25,1.84,.760]];
        let vertices = 0, ornaments = 0, gates = 0, extrusions = 0, hidden = 0, lowerBars = 0;
        root.traverse(mesh => {
          if (!mesh.isMesh) return;
          if (/^Rejilla_ornamental/.test(mesh.name)) ornaments++;
          if (/^Portón_corredizo/.test(mesh.name)) gates++;
          const match = mesh.name.match(/Cerramiento_·_reja_de_vano_([1-4])_·_barrote_o_marco_de_reja/);
          if (!match) return;
          if (!mesh.visible) { hidden++; return; }
          const [cx,sy,radius] = profiles[Number(match[1])-1];
          const attr = mesh.geometry.attributes.position, v=new T.Vector3();
          const box = new T.Box3().setFromObject(mesh);
          if (box.min.y < 1.5) lowerBars++;
          for (let i=0;i<attr.count;i++) {
            v.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);
            const h=sy+Math.sqrt(Math.max(0,(radius+.015)**2-(v.x-cx)**2));
            if (v.y>h+2e-5) extrusions++;
            vertices++;
          }
        });
        document.body.replaceChildren();
        document.body.style='margin:0';
        const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        renderer.outputColorSpace=T.SRGBColorSpace;
        renderer.setSize(window.innerWidth,window.innerHeight);
        document.body.append(renderer.domElement);
        const scene = new T.Scene();
        scene.background=new T.Color(0xdceaf5);
        scene.add(root,new T.HemisphereLight(0xffffff,0xd4c7b6,2.2));
        const light=new T.DirectionalLight(0xffffff,1.8);
        light.position.set(22,20,10);
        scene.add(light);
        const camera=new T.PerspectiveCamera(48,window.innerWidth/window.innerHeight,.01,200);
        camera.position.set(mobile?19.7:20.5,1.6,mobile?6.6:6.5);
        camera.lookAt(mobile?18.25:16.5,2.1,.0);
        renderer.render(scene,camera);
        return {...correction,vertices,extrusions,ornaments,gates,hidden,lowerBars};
      }, {mobile});
      console.log(mobile?'móvil':'escritorio',result);
      assert.equal(result.inspected,56);
      assert.ok(result.trimmed>0);
      assert.equal(result.extrusions,0);
      assert.equal(result.ornaments,4);
      assert.equal(result.gates,2);
      assert.ok(result.lowerBars>=36);
      assert.deepEqual(errors,[]);
      await page.screenshot({path:process.env.TEMP+'/ij-rejas-fachada-'+(mobile?'movil':'escritorio')+'.png'});
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
