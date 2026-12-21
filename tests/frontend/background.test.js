import { blogCellMask, starsForCell, visibleSquare } from '../../src/galaxy/background';
import { BG_STAR_PARALLAX, BG_STAR_SIZE, BLOG_CLEAR_PX, CELL_PX, DENSITY, DUST } from '../../src/galaxy/config';
import { cellKey } from '../../src/galaxy/grid';
import { maxStarsPerCell, twinkleSeconds } from '../../src/galaxy/shaders/background.generated';

const CELL = 100;
const OPTIONS = { cellPx: CELL, density: { min: 0, max: 4 }, size: { min: 1, max: 20 }, minGap: 24, tries: 8 };
const cellOf = (star) => cellKey(Math.floor(star.x / CELL), Math.floor(star.y / CELL));

describe('blogCellMask', () => {
  test('one byte per cell, row by row, 255 only where a blog star sits', () => {
    expect(Array.from(blogCellMask([{ col: 0, row: 0 }, { col: 2, row: 1 }], { cols: 4, rows: 2 }))).toEqual([
      255, 0, 0, 0,
      0, 0, 255, 0,
    ]);
  });

  test('no blog stars is all zeros', () => {
    expect(Array.from(blogCellMask([], { cols: 2, rows: 2 }))).toEqual([0, 0, 0, 0]);
  });
});

describe('clearing around a blog star', () => {
  const CLEAR = { ...OPTIONS, clearPx: 30 };
  const cells = Array.from({ length: 200 }, (_, i) => [i % 20, Math.floor(i / 20)]);

  test('no background star within clearPx of the cell center', () => {
    for (const [col, row] of cells) {
      for (const s of starsForCell(col, row, 3, CLEAR)) expect(Math.hypot(s.x - (col + 0.5) * CELL, s.y - (row + 0.5) * CELL)).toBeGreaterThanOrEqual(30);
    }
  });

  test('the cell keeps its stars: a star that would land too close tries elsewhere', () => {
    const count = (options) => cells.reduce((sum, [col, row]) => sum + starsForCell(col, row, 3, options).length, 0);
    expect(count(CLEAR)).toBeGreaterThan(count(OPTIONS) * 0.97);
  });

  test('clearPx 0 (no blog star) changes nothing', () => {
    expect(starsForCell(4, 5, 3, { ...OPTIONS, clearPx: 0 })).toEqual(starsForCell(4, 5, 3, OPTIONS));
  });
});

describe('starsForCell', () => {
  test('same cell and seed give the same stars', () => {
    expect(starsForCell(7, 2, 3, OPTIONS)).toEqual(starsForCell(7, 2, 3, OPTIONS));
  });

  test('a different seed gives different stars', () => {
    const cells = Array.from({ length: 20 }, (_, i) => i);
    expect(cells.map((c) => starsForCell(c, 0, 1, OPTIONS))).not.toEqual(cells.map((c) => starsForCell(c, 0, 2, OPTIONS)));
  });

  test('count, size and phase stay in range, and every star lies inside its cell', () => {
    for (let col = 0; col < 30; col++) {
      for (let row = 0; row < 30; row++) {
        const stars = starsForCell(col, row, 3, OPTIONS);
        expect(stars.length).toBeLessThanOrEqual(4);
        for (const s of stars) {
          expect(cellOf(s)).toBe(cellKey(col, row));
          expect(s.size).toBeGreaterThanOrEqual(1);
          expect(s.size).toBeLessThan(20);
          expect(s.phase).toBeGreaterThanOrEqual(0);
          expect(s.phase).toBeLessThan(1);
        }
      }
    }
  });

  test('stars in a cell keep the minimum gap', () => {
    const dense = { ...OPTIONS, density: { min: 6, max: 6 } };
    for (let col = 0; col < 30; col++) {
      const stars = starsForCell(col, 0, 3, dense);
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) expect(Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y)).toBeGreaterThanOrEqual(24);
      }
    }
  });

  test('a cell with no room drops stars instead of looping forever', () => {
    const crowded = { ...OPTIONS, density: { min: 8, max: 8 }, minGap: 90 };
    expect(starsForCell(0, 0, 3, crowded).length).toBeLessThan(8);
  });
});

describe('twinkleSeconds', () => {
  const periods = Array.from({ length: 400 }, (_, i) => twinkleSeconds(i % 20, Math.floor(i / 20), 3, i % 4, 3, 8));

  test('stays between min and max, and is the same for the same star every time', () => {
    for (const p of periods) {
      expect(p).toBeGreaterThanOrEqual(3);
      expect(p).toBeLessThan(8);
    }
    expect(twinkleSeconds(7, 2, 3, 1, 3, 8)).toBe(twinkleSeconds(7, 2, 3, 1, 3, 8));
  });

  test('differs across stars, spread over the range', () => {
    expect(new Set(periods).size).toBeGreaterThan(periods.length * 0.99);
    const mean = periods.reduce((a, b) => a + b, 0) / periods.length;
    expect(mean).toBeCloseTo(5.5, 0);
  });
});

describe('config fits the shader', () => {
  test('density stays within the GPU\'s fixed stars per cell, and sizes stay positive (size 0 marks an empty slot)', () => {
    expect(DENSITY.max).toBeLessThanOrEqual(maxStarsPerCell());
    expect(BG_STAR_SIZE.min).toBeGreaterThan(0);
  });

  test('every dust layer fits the shader the same way', () => {
    for (const dust of DUST) {
      expect(dust.density.max).toBeLessThanOrEqual(maxStarsPerCell());
      expect(dust.dotPx.min).toBeGreaterThan(0);
    }
  });

  test('background layers sit behind the blog stars: parallax in (0, 1]', () => {
    for (const parallax of [BG_STAR_PARALLAX, ...DUST.map((dust) => dust.parallax)]) {
      expect(parallax).toBeGreaterThan(0);
      expect(parallax).toBeLessThanOrEqual(1);
    }
  });

  test('the blog clearing stays under half a cell, so only the blog star\'s own cell can be too close', () => {
    expect(BLOG_CLEAR_PX).toBeLessThan(CELL_PX / 2);
  });
});

describe('visibleSquare', () => {
  const CELLS = { cols: 100, rows: 100 };
  const OPTS = { cellPx: 100, maxStarPx: 20 };

  test('flat: reaches the screen corners plus half a star, one cell spare each side', () => {
    // corner 500 px (600 × 800 screen) + 10 → 6 cells, + 1 spare → 2 × 7 + 1
    expect(visibleSquare({ width: 800, height: 600 }, 0, CELLS, OPTS)).toEqual({ cols: 15, rows: 15 });
  });

  test('lensed: reaches the horizon when the corners are past it', () => {
    // R = 400, corner 500 > R → horizon at R·π/2 ≈ 628 px + 10 → 7 cells, + 1 → 2 × 8 + 1
    expect(visibleSquare({ width: 800, height: 600 }, 1 / 400, CELLS, OPTS)).toEqual({ cols: 17, rows: 17 });
  });

  test('lensed: only as far as the corners show when they are inside the horizon', () => {
    // R = 1000, corner 500 → R·asin(0.5) ≈ 524 px + 10 → 6 cells, + 1 → 2 × 7 + 1
    expect(visibleSquare({ width: 800, height: 600 }, 1 / 1000, CELLS, OPTS)).toEqual({ cols: 15, rows: 15 });
  });

  test('never wider than the galaxy, so no cell is drawn twice', () => {
    expect(visibleSquare({ width: 800, height: 600 }, 0, { cols: 8, rows: 20 }, OPTS)).toEqual({ cols: 8, rows: 15 });
  });
});
