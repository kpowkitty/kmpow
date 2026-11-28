import { CELL_PX } from './config';
import { cellCenter, worldSize } from './grid';

// /api/galaxy/ sizes the galaxy in boxes; the renderer works in cells and world px.
export const galaxyCells = (galaxy) => ({ cols: galaxy.box_cols * galaxy.box_cells, rows: galaxy.box_rows * galaxy.box_cells });

export const galaxyWorld = (galaxy, cellPx = CELL_PX) => worldSize(galaxyCells(galaxy), cellPx);

export const originCamera = (galaxy, cellPx = CELL_PX) => cellCenter(galaxy.origin_col, galaxy.origin_row, cellPx);

// One (x, y) world-px center per star, packed for a single GPU upload.
export function starCenters(stars, cellPx = CELL_PX) {
  const out = new Float32Array(stars.length * 2);
  stars.forEach((star, i) => {
    const { x, y } = cellCenter(star.grid_col, star.grid_row, cellPx);
    out[i * 2] = x;
    out[i * 2 + 1] = y;
  });
  return out;
}
