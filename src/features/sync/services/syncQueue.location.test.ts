import {describe,it,expect,vi} from 'vitest';
const mocks=vi.hoisted(()=>({put:vi.fn(),get:vi.fn().mockResolvedValue(undefined)}));
vi.mock('../../../config/localDb',()=>({getDb:()=>Promise.resolve({transaction:()=>({objectStore:()=>({put:mocks.put,get:mocks.get}),done:Promise.resolve()})})}));
import {enqueueMutation} from './syncQueue';
describe('coordinate cache',()=>{it('preserves the equator and prime meridian in optimistic local storage',async()=>{await enqueueMutation('members','one','INSERT',{first_name:'Ana',last_name:'Perez',latitude:0,longitude:0});expect(mocks.put).toHaveBeenCalledWith(expect.objectContaining({id:'one',latitude:0,longitude:0}));});});
