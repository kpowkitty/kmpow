// The randomness behind background stars (background.glsl's generated copy, identical to the GPU).
import { hash2, randomAt } from '../../src/galaxy/shaders/background.generated';

const take = (seed, n) => Array.from({ length: n }, (_, i) => randomAt(seed, i));

describe('the sequence (mulberry32)', () => {
  test('same seed gives the same sequence', () => {
    expect(take(42, 20)).toEqual(take(42, 20));
  });

  test('different seeds give different sequences', () => {
    expect(take(1, 20)).not.toEqual(take(2, 20));
  });

  test('values stay in [0, 1) and are exact in a GPU float (24 bits)', () => {
    const values = take(7, 2000);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThan(1);
    for (const v of values) expect(Number.isInteger(v * 2 ** 24)).toBe(true);
  });

  test('the largest possible value is still below 1', () => {
    expect((2 ** 24 - 1) / 2 ** 24).toBeLessThan(1);
    expect(Math.fround((2 ** 24 - 1) / 2 ** 24)).toBeLessThan(1);
  });

  test('values are spread evenly', () => {
    const values = take(7, 2000);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    expect(mean).toBeCloseTo(0.5, 1);
  });

  test('matches the standard JS mulberry32 for seed 42, cut to 24 bits', () => {
    // First three outputs × 2^32 of the old src/lib/random.js mulberry32(42).
    expect(take(42, 3)).toEqual([2581720956, 1925393290, 3661312704].map((u) => Math.floor(u / 256) / 2 ** 24));
  });
});

describe('hash2', () => {
  test('is deterministic', () => {
    expect(hash2(3, -5, 9)).toBe(hash2(3, -5, 9));
  });

  test('returns an unsigned 32-bit integer', () => {
    for (const [c, r] of [[0, 0], [-1, -1], [1e6, -1e6]]) {
      const h = hash2(c, r, 1);
      expect(Number.isInteger(h)).toBe(true);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(2 ** 32);
    }
  });

  test('swapping col and row gives a different hash', () => {
    expect(hash2(1, 2, 0)).not.toBe(hash2(2, 1, 0));
  });

  test('the seed changes the hash', () => {
    expect(hash2(4, 4, 1)).not.toBe(hash2(4, 4, 2));
  });

  test('neighboring cells get unrelated sequences', () => {
    const firstValues = [];
    for (let col = 0; col < 50; col++) {
      for (let row = 0; row < 50; row++) firstValues.push(randomAt(hash2(col, row, 1), 0));
    }
    expect(new Set(firstValues).size).toBeGreaterThan(firstValues.length * 0.999); // 24 bits allow a rare repeat
    const mean = firstValues.reduce((a, b) => a + b, 0) / firstValues.length;
    expect(mean).toBeCloseTo(0.5, 1);
  });
});
