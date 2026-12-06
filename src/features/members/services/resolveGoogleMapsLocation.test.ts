import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
const session=vi.hoisted(()=>vi.fn());
vi.mock('../../../config/supabase',()=>({supabase:{auth:{getSession:session}}}));
import {resolveGoogleMapsLocation} from './resolveGoogleMapsLocation';
describe('client location resolution',()=>{
 beforeEach(()=>{session.mockResolvedValue({data:{session:{access_token:'test-token'}},error:null});});
 afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
 it('resolves a short link without AbortSignal.any or timeout browser APIs',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({lat:-2,lng:-79}),{status:200}));
  vi.stubGlobal('fetch',fetcher);
  expect(await resolveGoogleMapsLocation('https://maps.app.goo.gl/example')).toEqual({lat:-2,lng:-79});
  expect(fetcher.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
 });
 it('bounds waiting even if session retrieval never resolves',async()=>{
  vi.useFakeTimers();session.mockReturnValue(new Promise(()=>{}));
  const result=resolveGoogleMapsLocation('https://maps.app.goo.gl/example');
  const assertion=expect(result).rejects.toThrow('tardó demasiado');
  await vi.advanceTimersByTimeAsync(12001);await assertion;
 });
 it('does not request a canceled link',async()=>{
  const controller=new AbortController();controller.abort();const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  await expect(resolveGoogleMapsLocation('https://maps.app.goo.gl/example',controller.signal)).rejects.toThrow('cancelada');
  expect(fetcher).not.toHaveBeenCalled();
 });
});
