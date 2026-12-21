import { torusDelta } from './grid';

// The hint arrow's logic. A category is "found" once any of its stars has been on screen; the hint guides to the
// nearest category not found yet, one at a time, and only after the visitor has been idle a while.

// Categories with a star on screen: in front of the globe (lens scale > 0) and not under the top or bottom bar.
// projected: (x, y, scale) per star in CSS px, as projectStars returns.
export function visibleCategories(projected, stars, viewport, barPx) {
  const visible = new Set();
  stars.forEach((star, i) => {
    const [x, y, scale] = [projected[i * 3], projected[i * 3 + 1], projected[i * 3 + 2]];
    if (scale > 0 && x >= 0 && x <= viewport.width && y >= barPx && y <= viewport.height - barPx) visible.add(star.category);
  });
  return visible;
}

// `found` plus the visible categories; the same Set when nothing is new, so callers can tell when to save.
export function addFound(found, visible) {
  if ([...visible].every((category) => found.has(category))) return found;
  return new Set([...found, ...visible]);
}

// The short-way offset from the camera to star i, in world px.
export const offsetTo = (camera, centers, i, world) =>
  torusDelta([camera.x, camera.y], [centers[i * 2], centers[i * 2 + 1]], [world.width, world.height]);

// The star nearest the camera (the short way round) among those `keep` accepts; -1 if none.
export function nearestStar(camera, centers, world, keep) {
  let best = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < centers.length / 2; i++) {
    if (!keep(i)) continue;
    const [dx, dy] = offsetTo(camera, centers, i, world);
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  }
  return best;
}

// The category to guide to: the nearest one off screen and not found yet; once all are found, the nearest one off
// screen (so the hint still helps to get back). null if every category is on screen.
export function hintCategory(camera, stars, centers, world, found, visible) {
  const offScreen = (i) => !visible.has(stars[i].category);
  let i = nearestStar(camera, centers, world, (j) => offScreen(j) && !found.has(stars[j].category));
  if (i < 0) i = nearestStar(camera, centers, world, offScreen);
  return i < 0 ? null : stars[i].category;
}

// Hidden, waiting since `now`.
export const hiddenHint = (now) => ({ category: null, since: now });

// One frame of the hint. Hidden: activity restarts the wait; after idleMs it shows, guiding to pick() (a category,
// or null for nothing to guide to). Shown: it stays until that category is on screen, then hides and waits again.
export function stepHint(hint, { now, active, visible, idleMs, pick }) {
  if (hint.category !== null) return visible.has(hint.category) ? hiddenHint(now) : hint;
  if (active) return hiddenHint(now);
  if (now - hint.since < idleMs) return hint;
  const category = pick();
  return category === null ? hint : { category, since: now };
}

// Where the ray from the screen's center along (dx, dy) meets the screen edge pulled in by inset.x / inset.y, and
// the ray's angle in radians (0 = right, clockwise, since y points down). The lens bends distances, never
// directions from the center, so a world offset gives the true on-screen direction.
export function edgePoint(dx, dy, viewport, inset) {
  const halfWidth = viewport.width / 2 - inset.x;
  const halfHeight = viewport.height / 2 - inset.y;
  const reach = Math.min(dx ? halfWidth / Math.abs(dx) : Infinity, dy ? halfHeight / Math.abs(dy) : Infinity);
  if (!Number.isFinite(reach)) return { x: viewport.width / 2, y: viewport.height / 2, angle: 0 };
  return { x: viewport.width / 2 + dx * reach, y: viewport.height / 2 + dy * reach, angle: Math.atan2(dy, dx) };
}
