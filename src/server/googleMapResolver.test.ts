import { describe, expect, it, vi } from 'vitest';
import { resolveGoogleMapRedirects } from './googleMapResolver';
describe('map link resolver boundary',()=>{
 it('resolves short link to exact search point',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(null,{status:302,headers:{location:'https://www.google.com/maps/search/-2.14,+-79.58?entry=tts'}}));
  expect(await resolveGoogleMapRedirects('https://maps.app.goo.gl/example',fetcher)).toEqual({lat:-2.14,lng:-79.58});
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher.mock.calls[0][1].redirect).toBe('manual');
 });
 it('blocks redirect to private or arbitrary server before request',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(null,{status:302,headers:{location:'http://127.0.0.1/admin'}}));
  await expect(resolveGoogleMapRedirects('https://maps.app.goo.gl/example',fetcher)).rejects.toThrow('redirección');
  expect(fetcher).toHaveBeenCalledTimes(1);
 });
 it('bounds redirect loops',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(null,{status:302,headers:{location:'https://maps.app.goo.gl/example'}}));
  await expect(resolveGoogleMapRedirects('https://maps.app.goo.gl/example',fetcher)).rejects.toThrow('Demasiadas');
  expect(fetcher).toHaveBeenCalledTimes(5);
 });
 it('does not turn an unresolved place camera into a confirmed point',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response('',{status:200}));
  await expect(resolveGoogleMapRedirects('https://www.google.com/maps/place/Test/@1,2,16z',fetcher)).rejects.toThrow('punto exacto');
 });
});
