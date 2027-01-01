// Threshold centres remain fixed while the leaves rotate or slide.
// The narrow cone lets the visitor look at an adjacent bathroom instead
// of selecting it merely by moving away from a passage gate.
export function selectNearbyDoor(doors, { position: [x, y, z], yaw }, recentDoor) {
  const candidates = doors.filter(d => d.model.available && d.near(x,y,z));
  const recent = candidates.includes(recentDoor) ? recentDoor : null;
  if (candidates.length < 2) return candidates[0] || null;
  const forwardX = -Math.sin(yaw), forwardZ = -Math.cos(yaw);
  // Looking directly at a nearby opening takes precedence over the last
  // action. Otherwise retain a gate while walking clear of its swing.
  let best = null, bestDistance = Infinity, aimed = null, aimedDistance = Infinity;
  for (const door of candidates) {
    const center = door.model.center;
    if (!center) continue;
    const dx = center.x - x, dz = center.z - z;
    const distance = Math.hypot(dx, dz);
    if (distance < bestDistance) { best = door; bestDistance = distance; }
    if (distance < aimedDistance && dx * forwardX + dz * forwardZ > distance * .982) {
      aimed = door;
      aimedDistance = distance;
    }
  }
  return aimed || recent || best || candidates[0];
}
