import { galaxyCells, galaxyWorld, originCamera, starCenters } from '../../src/galaxy/instances';
import galaxySnapshot from '../seed/api/api__galaxy.json';

const GALAXY = { box_cols: 4, box_rows: 3, box_cells: 8, origin_col: 2, origin_row: 1 };

test('galaxy size in cells and world px', () => {
  expect(galaxyCells(GALAXY)).toEqual({ cols: 32, rows: 24 });
  expect(galaxyWorld(GALAXY, 100)).toEqual({ width: 3200, height: 2400 });
});

test('the camera starts at the center of the origin cell', () => {
  expect(originCamera(GALAXY, 100)).toEqual({ x: 250, y: 150 });
});

test('star centers are packed x, y per star in cell-center world px', () => {
  const stars = [{ grid_col: 0, grid_row: 0 }, { grid_col: 3, grid_row: 1 }];
  expect(Array.from(starCenters(stars, 100))).toEqual([50, 50, 350, 150]);
});

test('works on the real /api/galaxy/ snapshot', () => {
  const centers = starCenters(galaxySnapshot.stars);
  const { width, height } = galaxyWorld(galaxySnapshot);
  expect(centers).toHaveLength(galaxySnapshot.stars.length * 2);
  for (let i = 0; i < centers.length; i += 2) {
    expect(centers[i]).toBeGreaterThan(0);
    expect(centers[i]).toBeLessThan(width);
    expect(centers[i + 1]).toBeLessThan(height);
  }
});
