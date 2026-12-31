// Apertura de inspección del acceso B23 a terraza. Conserva los marcos.
export function createPasoVirtualTerraza(root) {
  const normalize = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const names = ['B23 · 067 · Puerta hoja inf negra', 'B23 · 067 · Puerta hoja sup vidrio'].map(normalize);
  const matches = names.map(() => []);
  root.traverse(o => {
    const i = names.indexOf(normalize(o.name));
    if (i >= 0) matches[i].push(o);
  });
  if (matches.some(a => a.length !== 1)) return { available: false };
  const parts = matches.flat(), owned = new Set(), materials = [];
  for (const part of parts) part.traverse(o => {
    if (owned.has(o)) return;
    owned.add(o);
    if (!o.isMesh) return;
    const original = o.material;
    const clone = m => { const copy = m.clone(); copy.transparent = true; return copy; };
    const copies = Array.isArray(original) ? original.map(clone) : clone(original);
    o.material = copies;
    materials.push({ object: o, original, copies, visible: o.visible,
      opacity: (Array.isArray(original) ? original : [original]).map(m => m.opacity),
      depthWrite: (Array.isArray(original) ? original : [original]).map(m => m.depthWrite) });
  });
  let progress = 0, target = 0;
  const setOpen = open => { target = open ? 1 : 0; };
  function update(dt) {
    const delta = Math.max(0, Math.min(dt, .1)) / .55;
    progress = target > progress ? Math.min(target, progress + delta) : Math.max(target, progress - delta);
    const opacity = 1 - progress * progress * (3 - 2 * progress);
    for (const item of materials) {
      item.object.visible = item.visible && progress < 1;
      const copies = Array.isArray(item.copies) ? item.copies : [item.copies];
      copies.forEach((m, i) => {
        m.opacity = item.opacity[i] * opacity;
        m.depthWrite = progress === 0 && item.depthWrite[i];
      });
    }
  }
  function dispose() {
    for (const item of materials) {
      item.object.visible = item.visible;
      item.object.material = item.original;
      for (const m of Array.isArray(item.copies) ? item.copies : [item.copies]) m.dispose();
    }
  }
  return { available: true, owns: o => owned.has(o), setOpen, update, dispose,
    toggle: () => setOpen(target === 0),
    get open() { return target === 1; },
    get passable() { return progress === 1; },
    get settled() { return progress === target; } };
}
