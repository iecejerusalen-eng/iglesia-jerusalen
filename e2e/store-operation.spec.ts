import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {createStoreHandler,StoreValidationError} from '../supabase/functions/store-checkout/handler';
import type {StoreBackend} from '../supabase/functions/store-checkout/handler';
for(const width of [390,1280])test('retiro y rol editables a '+width+'px',async({page},info)=>{
 const db=new PGlite(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  for(const path of ['supabase/tests/store_checkout_fixture.sql','supabase/migrations/20261022001552_secure_store_checkout_v2.sql','supabase/tests/store_operations_fixture.sql','supabase/migrations/20261026011649_store_operations_settings.sql'])await db.exec(await readFile(path,'utf8'));
  const backend:StoreBackend={async authenticate(){return '00000000-0000-0000-0000-000000000003';},async limit(){},async execute(action,actor,_secret,payload){try{return(await db.query<{result:unknown}>('select public.store_operation_api($1,$2::uuid,$3::jsonb) result',[action,actor,JSON.stringify(payload)])).rows[0].result;}catch(e){if(e instanceof Error&&'code'in e&&e.code==='P0001')throw new StoreValidationError(e.message);throw e;}},async upload(){throw new Error('Sin archivos');},async remove(){throw new Error('Sin archivos');},async signedUrl(){throw new Error('Sin archivos');}};
  await page.setViewportSize({width,height:900});
  await page.route('**/*.supabase.co/**',async route=>{
   const request=route.request();if(request.url().includes('/rest/v1/store_pickup_options')){await route.fulfill({json:(await db.query('select * from public.store_pickup_options')).rows[0]});return;}
   if(!request.url().endsWith('/functions/v1/store-checkout')){await route.fulfill({json:{}});return;}
   const h=request.headers(),response=await createStoreHandler(backend,h.apikey)(new Request(request.url(),{method:'POST',headers:{...h,authorization:'Bearer verified-fixture'},body:request.postData()}));
   await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
  });
  await page.route('**/__operation-qa*',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:`<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;</script><script type="module" src="/e2e/fixtures/store-operation-harness.tsx"></script></body></html>`}));
  await page.goto('/__operation-qa');await expect(page.getByLabel('Punto de retiro')).toHaveValue('Iglesia Jerusalén');
  await expect(page.getByRole('complementary',{name:'Información de retiro'})).toContainText('Todos los días, 10:00–17:00');
  await page.getByLabel('Indicaciones de retiro').fill('Acceso por la puerta principal');await page.getByRole('button',{name:'Guardar retiro',exact:true}).click();
  await expect(page.getByText('Cambios guardados y registrados.',{exact:true})).toBeVisible();
  await page.reload();await expect(page.getByLabel('Indicaciones de retiro')).toHaveValue('Acceso por la puerta principal');
  await page.getByLabel('Nombre del rol',{exact:true}).fill('Responsable de finanzas');await page.getByRole('button',{name:'Guardar rol financiero',exact:true}).click();
  await expect(page.getByText('Cambios guardados y registrados.',{exact:true})).toBeVisible();await page.reload();await expect(page.getByLabel('Nombre del rol',{exact:true})).toHaveValue('Responsable de finanzas');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);await page.screenshot({path:info.outputPath('operacion-'+width+'.png'),fullPage:true});
  await page.evaluate(()=>document.documentElement.classList.add('dark'));await page.screenshot({path:info.outputPath('operacion-oscuro-'+width+'.png'),fullPage:true});expect(errors).toEqual([]);
 }finally{await db.close();}
});
