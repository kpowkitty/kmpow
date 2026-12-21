import { torusDelta, wrap } from './grid';

// Parallax: a layer with parallax p follows p of the camera's movement, so far layers (small p) drift slower and read
// as deeper. Each layer keeps a lag (how far it has fallen behind the camera) and is drawn from camera − lag.
// Movement is taken the short way round, so crossing the galaxy's seam is a small step, never a jump.

// The lag after the camera moved from `previous` to `camera` (previous null: the first frame, nothing moved).
export function trackLag(lag, previous, camera, parallax, world) {
  if (!previous) return lag;
  const [dx, dy] = torusDelta([previous.x, previous.y], [camera.x, camera.y], [world.width, world.height]);
  return {
    x: wrap(lag.x + (1 - parallax) * dx, world.width),
    y: wrap(lag.y + (1 - parallax) * dy, world.height),
  };
}

// Where a layer with this lag is drawn from.
export function layerCamera(camera, lag, world) {
  return { x: wrap(camera.x - lag.x, world.width), y: wrap(camera.y - lag.y, world.height) };
}
