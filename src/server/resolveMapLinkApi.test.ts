import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
const mocks=vi.hoisted(()=>({getUser:vi.fn(),resolve:vi.fn()}));
vi.mock('@supabase/supabase-js',()=>({createClient:()=>({auth:{getUser:mocks.getUser}})}));
vi.mock('./googleMapResolver.js',()=>({resolveGoogleMapRedirects:mocks.resolve}));
import handler from '../../api/resolve-map-link';
function response(){const res={status:vi.fn(),json:vi.fn(),setHeader:vi.fn()};res.status.mockReturnValue(res);return res;}
describe('location endpoint authentication',()=>{
 beforeEach(()=>{vi.clearAllMocks();vi.stubEnv('SUPABASE_URL','https://example.invalid');vi.stubEnv('SUPABASE_ANON_KEY','test');mocks.getUser.mockResolvedValue({data:{user:{id:'test-user'}},error:null});});
 afterEach(()=>vi.unstubAllEnvs());
 it('rejects anonymous requests without resolving anything',async()=>{const res=response();await handler({method:'POST',headers:{},body:{url:'https://maps.app.goo.gl/example'}},res);expect(res.status).toHaveBeenCalledWith(401);expect(mocks.resolve).not.toHaveBeenCalled();});
 it('rejects unsafe destinations even with a session',async()=>{const res=response();await handler({method:'POST',headers:{authorization:'Bearer test'},body:{url:'https://evil.test/maps'}},res);expect(res.status).toHaveBeenCalledWith(400);expect(mocks.resolve).not.toHaveBeenCalled();});
 it('returns only coordinates for a confirmed location',async()=>{mocks.resolve.mockResolvedValue({lat:-2,lng:-79});const res=response();await handler({method:'POST',headers:{authorization:'Bearer test'},body:{url:'https://maps.app.goo.gl/example'}},res);expect(res.status).toHaveBeenCalledWith(200);expect(res.json).toHaveBeenCalledWith({lat:-2,lng:-79});expect(res.setHeader).toHaveBeenCalledWith('Cache-Control','private, no-store');});
});
