import { Footprints } from 'lucide-react';

// Open the shared welcome scene directly in walk mode. The map stays in
// place in the underlying page, and exiting the experience restores focus.
export function ChurchWalk() {
  return (
    <button type="button" className="ij-visit" aria-label="Caminar por la iglesia en 3D"
      aria-haspopup="dialog" onClick={event => window.dispatchEvent(new CustomEvent('church-walk-open', { detail: event.currentTarget }))}>
      <Footprints size={18} aria-hidden="true" /> <span>Caminar 3D</span>
    </button>
  );
}
