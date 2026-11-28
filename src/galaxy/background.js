import { BG_STAR_MIN_GAP_PX, BG_STAR_SIZE, BG_STAR_TRIES, CELL_PX, DENSITY } from './config';
import { backgroundStar } from './shaders/background.generated';

const DEFAULTS = { cellPx: CELL_PX, density: DENSITY, size: BG_STAR_SIZE, minGap: BG_STAR_MIN_GAP_PX, tries: BG_STAR_TRIES, clearPx: 0 };

// One byte per cell, row by row, 255 where a blog star sits; uploaded once for the GPU.
export function blogCellMask(blogCells, galaxy) {
  const mask = new Uint8Array(galaxy.cols * galaxy.rows);
  for (const { col, row } of blogCells) mask[row * galaxy.cols + col] = 255;
  return mask;
}

// The same stars the GPU draws for this cell (background.glsl's generated copy). For a cell holding a blog star, pass
// clearPx (BLOG_CLEAR_PX) to keep them clear of it.
export function starsForCell(col, row, seed, options = {}) {
  const { cellPx, density, size, minGap, tries, clearPx } = { ...DEFAULTS, ...options };
  const stars = [];
  for (let slot = 0; slot < density.max; slot++) {
    const [x, y, starSize, phase] = backgroundStar(
      col, row, seed, slot, cellPx, [density.min, density.max], [size.min, size.max], minGap, tries, clearPx,
    );
    if (starSize > 0) stars.push({ x, y, size: starSize, phase });
  }
  return stars;
}

// The square of cells around the camera that can show background stars: everything out to the globe's horizon (or the
// screen corners when flat), plus half the biggest star. Never wider than the galaxy, so no cell is drawn twice.
export function visibleSquare(viewport, invR, cells, { cellPx = CELL_PX, maxStarPx = BG_STAR_SIZE.max } = {}) {
  const corner = Math.hypot(viewport.width, viewport.height) / 2;
  const reach = invR > 0 ? Math.asin(Math.min(corner * invR, 1)) / invR : corner;
  const side = 2 * (Math.ceil((reach + maxStarPx / 2) / cellPx) + 1) + 1;
  return { cols: Math.min(side, cells.cols), rows: Math.min(side, cells.rows) };
}
