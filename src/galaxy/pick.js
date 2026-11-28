import { torusDelta } from './shaders/grid.generated';
import { lens } from './shaders/lens.generated';

// Where each star appears on screen: the same torusDelta + lens the vertex shader runs.
// Returns (x, y, lens scale) per star; x/y in CSS px from the top-left; scale 0 = hidden (far side).
export function projectStars(centers, camera, world, viewport, invR) {
  const count = centers.length / 2;
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const offset = torusDelta([camera.x, camera.y], [centers[i * 2], centers[i * 2 + 1]], [world.width, world.height]);
    const [x, y, scale] = lens(offset, invR);
    out[i * 3] = viewport.width / 2 + x;
    out[i * 3 + 1] = viewport.height / 2 + y;
    out[i * 3 + 2] = scale;
  }
  return out;
}

// The star whose box (halfSize(i) × lens scale, in CSS px) contains `point`, nearest center first; -1 if none.
export function pickStar(projected, point, halfSize) {
  let best = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < projected.length / 3; i++) {
    const scale = projected[i * 3 + 2];
    if (scale <= 0) continue;
    const dx = Math.abs(point.x - projected[i * 3]);
    const dy = Math.abs(point.y - projected[i * 3 + 1]);
    const half = halfSize(i) * scale;
    const distance = Math.hypot(dx, dy);
    if (dx <= half && dy <= half && distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  }
  return best;
}
