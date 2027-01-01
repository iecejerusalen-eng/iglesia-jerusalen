import * as THREE from 'three';

// Convex projection of the actual pane, in the wall's Y/Z plane. The small
// inset keeps the existing frame and jambs. No measurements are inferred.
function perfilVidrio(mesh, frontal=false) {
  const pos = mesh.geometry.getAttribute('position');
  const points = [];
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    points.push(frontal ? [p.x,p.y] : [p.y,p.z]);
  }
  points.sort((a,b) => a[0]-b[0] || a[1]-b[1]);
  const unique = points.filter((p,i) => !i || Math.abs(p[0]-points[i-1][0])+Math.abs(p[1]-points[i-1][1]) > 1e-5);
  const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const half = list => {
    const result = [];
    for (const p of list) {
      while (result.length > 1 && cross(result.at(-2),result.at(-1),p) <= 1e-8) result.pop();
      result.push(p);
    }
    return result;
  };
  const lower = half(unique), upper = half([...unique].reverse());
  const hull = [...lower.slice(0,-1), ...upper.slice(0,-1)];
  if (hull.length < 3) return null;
  const cy = hull.reduce((n,p) => n+p[0],0)/hull.length;
  const cz = hull.reduce((n,p) => n+p[1],0)/hull.length;
  const inset = hull.map(([y,z]) => [cy+(y-cy)*.992,cz+(z-cz)*.992]);
  const planes = inset.map(([y,z],i) => {
    const [ny,nz] = inset[(i+1)%inset.length];
    return [y,z,ny-y,nz-z];
  });
  return {
    planes,
    y0: Math.min(...inset.map(p=>p[0])), y1: Math.max(...inset.map(p=>p[0])),
    z0: Math.min(...inset.map(p=>p[1])), z1: Math.max(...inset.map(p=>p[1]))
  };
}

// Subtract only the projected panes from the identified wall meshes. Attributes
// are interpolated at new edges, preserving the source materials and UVs.
function recortarPerfiles(mesh, profiles, frontal=false) {
  const source = mesh.geometry, pos = source.getAttribute('position');
  const attrs = Object.entries(source.attributes);
  if (!pos || Object.keys(source.morphAttributes).length || attrs.some(([,a]) =>
    a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array))) return false;
  const values = Object.fromEntries(attrs.map(([k,a]) => [k,Array.from(a.array)]));
  const yz = [], point = new THREE.Vector3();
  for (let i=0;i<pos.count;i++) {
    point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
    yz.push(frontal ? [point.x,point.y] : [point.y,point.z]);
  }
  const out = [], groups = [];
  const distance = (i,[y,z,dy,dz]) => dy*(yz[i][1]-z)-dz*(yz[i][0]-y);
  function mix(a,b,t) {
    const n=yz.length;
    yz.push([yz[a][0]+(yz[b][0]-yz[a][0])*t,yz[a][1]+(yz[b][1]-yz[a][1])*t]);
    for (const [key,attr] of attrs) for(let k=0;k<attr.itemSize;k++) {
      const x=values[key][a*attr.itemSize+k], y=values[key][b*attr.itemSize+k];
      values[key].push(x+(y-x)*t);
    }
    return n;
  }
  function split(poly,plane) {
    const inside=[], outside=[];
    for(let i=0;i<poly.length;i++) {
      const a=poly[i],b=poly[(i+1)%poly.length], da=distance(a,plane),db=distance(b,plane);
      if(da>=-1e-8) inside.push(a);
      if(da<=1e-8) outside.push(a);
      if((da>1e-8 && db< -1e-8)||(da< -1e-8 && db>1e-8)) {
        const v=mix(a,b,da/(da-db)); inside.push(v); outside.push(v);
      }
    }
    return [inside,outside];
  }
  const fan = poly => {
    const xyz = values.position;
    for (let i=1; i+1<poly.length; i++) {
      const [a,b,c] = [poly[0],poly[i],poly[i+1]];
      const ux=xyz[3*b]-xyz[3*a], uy=xyz[3*b+1]-xyz[3*a+1], uz=xyz[3*b+2]-xyz[3*a+2];
      const vx=xyz[3*c]-xyz[3*a], vy=xyz[3*c+1]-xyz[3*a+1], vz=xyz[3*c+2]-xyz[3*a+2];
      const x=uy*vz-uz*vy, y=uz*vx-ux*vz, z=ux*vy-uy*vx;
      if (x*x+y*y+z*z >= 1e-12) out.push(a,b,c);
    }
  };
  const overlaps = (poly,p) => {
    let y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const i of poly) { const [y,z]=yz[i]; y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z); }
    return y1>p.y0 && y0<p.y1 && z1>p.z0 && z0<p.z1;
  };
  const ix=source.index, count=ix ? ix.count : pos.count;
  if(count%3 || source.drawRange.start || source.drawRange.count<count) return false;
  const ranges=source.groups.length ? source.groups : [{start:0,count,materialIndex:0}];
  let changed=0;
  for(const group of ranges) {
    if(group.start%3 || group.count%3 || group.start+group.count>count) return false;
    const start=out.length;
    for(let i=group.start;i<group.start+group.count;i+=3) {
      const tri=[0,1,2].map(k=>ix?ix.getX(i+k):i+k);
      let pieces=[tri];
      for(const p of profiles) {
        const next=[];
        for(const piece of pieces) {
          if(!overlaps(piece,p)) { next.push(piece); continue; }
          let inner=piece;
          for(const plane of p.planes) {
            if(inner.length<3) break;
            const [a,b]=split(inner,plane);
            if(b.length>=3) next.push(b);
            inner=a;
          }
          if(inner.length>=3) changed++;
        }
        pieces=next;
      }
      pieces.forEach(fan);
    }
    groups.push({start,count:out.length-start,materialIndex:group.materialIndex});
  }
  if(!changed) return false;
  const geometry=new THREE.BufferGeometry();
  for(const [k,a] of attrs) geometry.setAttribute(k,new THREE.Float32BufferAttribute(values[k],a.itemSize));
  geometry.setIndex(out);
  for(const g of groups) geometry.addGroup(g.start,g.count,g.materialIndex);
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  mesh.geometry=geometry;
  return true;
}

export function repararVentanasInteriores(root) {
  if(root.userData.ventanasInterioresReparadas) return;
  root.updateMatrixWorld(true);
  const panes=[], walls=[], backs=[], facade=[];
  root.traverse(o=>{
    if(!o.isMesh) return;
    if(/^Bloque_2_·_ventanal_arqueado_(izquierdo|derecho)_[1-4]_·_vidrio$/.test(o.name)) panes.push(o);
    // Only the walls of the nave contain these windows. ID19 and ID30 are
    // the separate perimeter enclosure and must remain completely solid.
    if(/^BLOQUES_1–2_\|_muro_lateral_(izquierdo|derecho)_continuo$/.test(o.name)) walls.push(o);
    if(/^BLOQUE_1_\|_respaldo_continuo_de_ventanal_arqueado_0[1-4]$/.test(o.name)) backs.push(o);
    if(/^ID(2241|2282|2331|2380)_/.test(o.name)) facade.push(o);
  });
  const profiles=panes.map(pane=>({pane,box:new THREE.Box3().setFromObject(pane),profile:perfilVidrio(pane)})).filter(p=>p.profile);
  for(const wall of walls) {
    const b=new THREE.Box3().setFromObject(wall);
    const relevant=profiles.filter(p=>b.min.x>10 ? p.box.min.x>10 : p.box.max.x<10);
    if(relevant.length) recortarPerfiles(wall,relevant.map(p=>p.profile));
  }
  // The four front backing blocks are solid placeholders immediately behind
  // the children's grille. Only the part above the floor and inside the
  // existing façade glass is opened.
  for(const back of backs) {
    const b=new THREE.Box3().setFromObject(back);
    const glass=facade.find(o=>{
      const g=new THREE.Box3().setFromObject(o);
      return g.min.x>=b.min.x && g.max.x<=b.max.x;
    });
    if(!glass) continue;
    const profile=perfilVidrio(glass,true);
    if(!profile) continue;
    // Clip the real arched glass silhouette, stopping at the children's floor.
    profile.planes.push([0,8.25,1,0]);
    profile.z0=Math.max(profile.z0,8.25);
    recortarPerfiles(back,[profile],true);
    const material=glass.material.clone();
    material.color.setHex(0x7189b3); material.transmission=0;
    material.transparent=true; material.opacity=.38; material.depthWrite=false;
    glass.material=material;
  }
  for(const pane of panes) {
    const material=pane.material.clone();
    material.transmission=0; material.transparent=true;
    material.opacity=.14; material.depthWrite=false;
    pane.material=material;
  }
  root.userData.ventanasInterioresReparadas=true;
}
