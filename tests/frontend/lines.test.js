import { buildConstellations } from '../../src/galaxy/constellations';
import { hexToRgb, lineInstances, lineStrip } from '../../src/galaxy/lines';
import { lineAlpha, lineBlur, lineCore, lineGlowSigma } from '../../src/galaxy/shaders/line.generated';

describe('lineStrip', () => {
  test('pieces + 1 steps along the line, each with both sides, for a triangle strip', () => {
    expect(Array.from(lineStrip(2))).toEqual([0, -1, 0, 1, 0.5, -1, 0.5, 1, 1, -1, 1, 1]);
  });
});

describe('lineInstances', () => {
  const GALAXY = { cols: 10, rows: 10 };
  const post = (slug, category, grid_col, grid_row) => ({ slug, category, grid_col, grid_row });

  test('start, offset and number per line, in the API order', () => {
    const { edges } = buildConstellations([post('a', 'x', 1, 1), post('p', 'y', 5, 5), post('b', 'x', 3, 1), post('q', 'y', 5, 6)], GALAXY, { cellPx: 100 });
    const { start, delta, index } = lineInstances(edges);
    expect(Array.from(start)).toEqual([150, 150, 550, 550]);
    expect(Array.from(delta)).toEqual([200, 0, 0, 100]);
    expect(Array.from(index)).toEqual([0, 1]);
  });

  test('a line across the seam keeps the short way', () => {
    const { edges } = buildConstellations([post('a', 'x', 9, 0), post('b', 'x', 0, 0)], GALAXY, { cellPx: 100 });
    expect(Array.from(lineInstances(edges).delta)).toEqual([100, 0]);
  });

  test('no lines gives empty buffers', () => {
    const { start, delta, index } = lineInstances([]);
    expect([start.length, delta.length, index.length]).toEqual([0, 0, 0]);
  });
});

test('hexToRgb', () => {
  expect(hexToRgb('#2cfc03')).toEqual([0x2c / 255, 0xfc / 255, 0x03 / 255]);
});

describe('line.glsl (generated)', () => {
  const SIGMA = [4.32, 2.7]; // 0.3% of a 1440 × 900 screen

  test('the glow is as wide as the stretched SVG blur in the line\'s cross direction', () => {
    expect(lineGlowSigma([0, 1], SIGMA)).toBeCloseTo(2.7, 5); // a horizontal line blurs across by the height's share
    expect(lineGlowSigma([1, 0], SIGMA)).toBeCloseTo(4.32, 5); // a vertical one by the width's
    expect(lineGlowSigma([Math.SQRT1_2, Math.SQRT1_2], SIGMA)).toBeCloseTo(Math.hypot(4.32, 2.7) * Math.SQRT1_2, 5);
  });

  test('the sharp stroke covers 0.6 of a pixel at its center and nothing a pixel away', () => {
    expect(lineCore(0, 0.6, 1)).toBeCloseTo(0.6, 6);
    expect(lineCore(1, 0.6, 1)).toBe(0);
    expect(lineCore(0, 0.6, 0.5)).toBe(1); // on a 2x screen a device pixel is narrower than the stroke
  });

  test('the blur keeps the stroke\'s area and is a bell across the line', () => {
    let area = 0;
    for (let x = -30; x <= 30; x += 0.01) area += lineBlur(x, 0.6, 3) * 0.01;
    expect(area).toBeCloseTo(0.6, 3);
    expect(lineBlur(0, 0.6, 3)).toBeCloseTo(0.6 / (3 * Math.sqrt(2 * Math.PI)), 3);
    expect(lineBlur(6, 0.6, 3)).toBeLessThan(lineBlur(3, 0.6, 3));
  });

  test('the stroke is drawn over its blur', () => {
    const core = lineCore(0, 0.6, 1);
    expect(lineAlpha(0, 0.6, 3, 1)).toBeCloseTo(core + lineBlur(0, 0.6, 3) * (1 - core), 6);
    expect(lineAlpha(5, 0.6, 3, 1)).toBeCloseTo(lineBlur(5, 0.6, 3), 6);
  });
});
