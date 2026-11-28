import { CELL_PX } from './config';
import { torusDelta } from './shaders/grid.generated';

export { torusDelta };

export const wrap = (n, size) => ((n % size) + size) % size;

export const cellKey = (col, row) => `${col},${row}`;

export const cellCenter = (col, row, cellPx = CELL_PX) => ({
  x: (col + 0.5) * cellPx,
  y: (row + 0.5) * cellPx,
});

export const worldSize = (galaxy, cellPx = CELL_PX) => ({
  width: galaxy.cols * cellPx,
  height: galaxy.rows * cellPx,
});

// Wrap-aware offset from the camera to a world point: the same torusDelta the shader runs.
export function offsetFromCamera(point, camera, galaxy, cellPx = CELL_PX) {
  const { width, height } = worldSize(galaxy, cellPx);
  const [dx, dy] = torusDelta([camera.x, camera.y], [point.x, point.y], [width, height]);
  return { dx, dy };
}
