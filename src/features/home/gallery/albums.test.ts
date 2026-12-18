import { describe, expect, it, vi } from 'vitest';
import { assemble, readGallery, type Album } from './albums';

vi.mock('../../../config/supabase', () => ({ supabase: {} }));
const original: Album = {
  id: 'dep', tab: 'departments', name: 'Grupo',
  photos: [{id:'a',url:'/images/uno.jpg'}, {id:'b',url:'/images/dos.jpg'}],
};
describe('Álbumes de Inicio',()=>{
  it('conserva fotos, pies y orden al abrir y guardar el formato anterior',()=>{
    const slides = ['A','B','A'].map((category,i)=>({id:String(i),category,caption:'Foto '+i,url:'/images/'+i}));
    const config = readGallery(slides);
    expect(config.manual.map(a=>a.photos.length)).toEqual([2,1]);
    expect(readGallery(JSON.parse(JSON.stringify([config]))).manual[0].photos[1]).toEqual(slides[2]);
    config.manual=[];
    expect(readGallery([config]).manual).toHaveLength(0);
  });
  it('permite cambiar portada, ocultar fotos y añadir contenido sin alterar la fuente',()=>{
    const config=readGallery([]);
    config.overrides.dep={name:'Nuevo',cover:'b',excluded:['a'],metadata:{b:{alt:'Dos'}},photos:[{id:'c',url:'/images/tres.jpg'}]};
    const [album]=assemble(config,[original]);
    expect(album.photos.map(p=>p.id)).toEqual(['b','c']);
    expect(album.photos[0].alt).toBe('Dos');
    expect(original.photos[1].alt).toBeUndefined();
    expect(original.name).toBe('Grupo');
    expect(assemble(config,[])).toHaveLength(0);
  });
  it('mantiene una portada como foto y evita duplicados de Cadetes',()=>{
    const config=readGallery([]);
    const photos=[original.photos[0],{id:'cover',url:'https://www.iecejerusalen.com/images/uno.jpg'}];
    expect(assemble(config,[{...original,photos}])[0].photos).toHaveLength(1);
    expect(assemble(config,[{...original,photos:photos.slice(1)}])[0].photos).toHaveLength(1);
  });
});
