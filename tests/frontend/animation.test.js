import { EASE_IN_OUT } from '../../src/galaxy/config';
import { easeInOut } from '../../src/galaxy/hover';
import { cubicBezier, pulse, shimmer, twinkle } from '../../src/galaxy/shaders/animation.generated';

describe('cubicBezier (generated from animation.glsl)', () => {
  test('linear when the control points are on the diagonal', () => {
    for (const x of [0.1, 0.33, 0.8]) expect(cubicBezier([0.25, 0.25, 0.75, 0.75], x)).toBeCloseTo(x, 6);
  });

  test('ease-in-out: ends fixed, symmetric, slow at the edges', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 6);
    expect(easeInOut(0.25) + easeInOut(0.75)).toBeCloseTo(1, 6);
    expect(easeInOut(0.1)).toBeLessThan(0.1);
  });

  test('matches the CSS ease-in-out curve at a known point', () => {
    // cubic-bezier(0.42, 0, 0.58, 1) at x = 0.25 is 0.12916 (computed independently by sampling the curve densely).
    expect(easeInOut(0.25)).toBeCloseTo(0.12916, 4);
  });
});

describe('shimmer (generated from animation.glsl), the old CSS keyframes', () => {
  const S = [0.3, 3, 3, 0.2]; // low, baseSec, spread, staggerSec
  const at = (index, seconds) => shimmer(index, seconds, S, EASE_IN_OUT);

  test('full opacity until the line starts (CSS shows the plain line during a delay)', () => {
    expect(at(10, 0)).toBe(1);
    expect(at(10, 1.99)).toBe(1);
  });

  test('starts at low, peaks at 1 halfway, back to low at the end', () => {
    expect(at(0, 0)).toBeCloseTo(0.3, 6);
    expect(at(0, 1.5)).toBeCloseTo(1, 6);
    expect(at(0, 3)).toBeCloseTo(0.3, 6);
  });

  test('each half is eased', () => {
    expect(at(0, 0.375)).toBeCloseTo(0.3 + 0.7 * easeInOut(0.25), 5);
    expect(at(0, 1.5 + 0.375)).toBeCloseTo(1 - 0.7 * easeInOut(0.25), 5);
  });

  test('line i lasts 3 + (i mod 3) seconds and starts i × 0.2 s late', () => {
    for (const [i, period] of [[1, 4], [2, 5], [3, 3], [4, 4]]) {
      const start = i * 0.2;
      expect(at(i, start)).toBeCloseTo(0.3, 5);
      expect(at(i, start + period / 2)).toBeCloseTo(1, 5);
      expect(at(i, start + period)).toBeCloseTo(0.3, 5);
    }
  });
});

describe('pulse (generated from animation.glsl)', () => {
  test('low at the start, 1 halfway, low again at the end, then repeats', () => {
    expect(pulse(0, 4, 0.2, EASE_IN_OUT)).toBeCloseTo(0.2, 6);
    expect(pulse(2, 4, 0.2, EASE_IN_OUT)).toBeCloseTo(1, 6);
    expect(pulse(4, 4, 0.2, EASE_IN_OUT)).toBeCloseTo(0.2, 6);
    expect(pulse(5, 4, 0.2, EASE_IN_OUT)).toBeCloseTo(pulse(1, 4, 0.2, EASE_IN_OUT), 6);
  });

  test('each half is eased', () => {
    expect(pulse(0.5, 4, 0.2, EASE_IN_OUT)).toBeCloseTo(0.2 + 0.8 * easeInOut(0.25), 5);
  });
});

describe('twinkle (generated from animation.glsl), the old TwinklyStars keyframes', () => {
  test('phase 0 is the plain pulse', () => {
    for (const t of [0, 1.3, 2.5, 7]) expect(twinkle(t, 0, 5, 0.2, EASE_IN_OUT)).toBeCloseTo(pulse(t, 5, 0.2, EASE_IN_OUT), 6);
  });

  test('the phase starts the star that far into its loop', () => {
    expect(twinkle(0, 0.5, 5, 0.2, EASE_IN_OUT)).toBeCloseTo(1, 6);
    expect(twinkle(1, 0.25, 4, 0.2, EASE_IN_OUT)).toBeCloseTo(1, 6);
  });

  test('repeats every period', () => {
    expect(twinkle(9.7, 0.3, 6, 0.2, EASE_IN_OUT)).toBeCloseTo(twinkle(3.7, 0.3, 6, 0.2, EASE_IN_OUT), 5);
  });
});
