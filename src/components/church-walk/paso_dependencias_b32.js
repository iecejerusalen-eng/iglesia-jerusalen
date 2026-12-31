// Apertura visual de inspección para las hojas y paneles de las oficinas.
export function createPasoDependencia(root, names) {
  const normalize = s => (s || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  const wanted = names.map(normalize), matches = wanted.map(() => []);
  root.traverse(o => { const i = wanted.indexOf(normalize(o.name)); if (i >= 0) matches[i].push(o); });
  if (matches.some(a => a.length !== 1)) return { available: false };
  const owned = new Set(), materials = [];
  for (const part of matches.flat()) part.traverse(o => {
    if (owned.has(o)) return;
    owned.add(o);
    if (!o.isMesh) return;
    const original = o.material;
    const clone = m => { const c = m.clone(); c.transparent = true; return c; };
    const copies = Array.isArray(original) ? original.map(clone) : clone(original);
    o.material = copies;
    const originals = Array.isArray(original) ? original : [original];
    materials.push({ object: o, original, copies, visible: o.visible,
      opacity: originals.map(m => m.opacity), depthWrite: originals.map(m => m.depthWrite) });
  });
  let progress = 0, target = 0;
  function setOpen(open) { target = open ? 1 : 0; }
  function update(dt) {
    const delta = Math.max(0, Math.min(dt, .1)) / .55;
    progress = target > progress ? Math.min(target, progress + delta) : Math.max(target, progress - delta);
    const opacity = 1 - progress * progress * (3 - 2 * progress);
    for (const item of materials) {
      item.object.visible = item.visible && progress < 1;
      (Array.isArray(item.copies) ? item.copies : [item.copies]).forEach((m, i) => {
        m.opacity = item.opacity[i] * opacity;
        m.depthWrite = progress === 0 && item.depthWrite[i];
      });
    }
  }
  function dispose() {
    for (const item of materials) {
      item.object.visible = item.visible; item.object.material = item.original;
      for (const m of Array.isArray(item.copies) ? item.copies : [item.copies]) m.dispose();
    }
  }
  return { available: true, owns: o => owned.has(o), setOpen, update, dispose,
    toggle: () => setOpen(target === 0), get open() { return target === 1; },
    get passable() { return progress === 1; }, get settled() { return progress === target; } };
}
