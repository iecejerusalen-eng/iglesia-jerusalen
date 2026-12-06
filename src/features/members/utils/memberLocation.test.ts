import {describe,it,expect} from 'vitest';
import {memberSchema} from './schema';
import {createMemberSyncPayload} from './memberSyncPayload';
const member={first_name:'Ana',last_name:'Perez',photo_url:'',birth_date:'',conversion_date:'',baptism_date:'',phone:'',dni:'',address:'',maps_link:'',is_leader:false,leadership_role:'',tithes_sum:0,emails:[{email:'a@example.com'}]};
describe('optional member location',()=>{
 it('accepts number inputs cleared to NaN as absent coordinates',()=>{const parsed=memberSchema.parse({...member,latitude:NaN,longitude:NaN});expect(parsed.latitude).toBeNull();expect(parsed.longitude).toBeNull();});
 it('rejects partial and out of bounds pairs',()=>{for(const pair of [{latitude:1,longitude:null},{latitude:91,longitude:1},{latitude:1,longitude:181}])expect(memberSchema.safeParse({...member,...pair}).success).toBe(false);});
 it('normalizes empty coordinates in queued payload and preserves zero',()=>{expect(createMemberSyncPayload({...member,latitude:'',longitude:''},'x',[],[],[])).toMatchObject({latitude:null,longitude:null});expect(createMemberSyncPayload({...member,latitude:0,longitude:0},'x',[],[],[])).toMatchObject({latitude:0,longitude:0});});
});
