import { createHoverStates, easeInOut } from '../../src/galaxy/hover';

describe('createHoverStates', () => {
  test('eases with CSS ease-in-out by default', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    states.setHovered(0, 0);
    expect(states.scale(0, 75)).toBeCloseTo(1 + easeInOut(0.25), 6);
  });

  const OPTIONS = { hoverScale: 2, hoverMs: 300 };
  const linear = (x) => x;

  test('hovering animates the scale up over hoverMs and flags the star at once', () => {
    const states = createHoverStates(3, OPTIONS, linear);
    expect(states.setHovered(1, 1000)).toBe(true);
    expect(states.write(new Float32Array(6), 1000)).toEqual(new Float32Array([1, 0, 1, 1, 1, 0]));
    expect(states.scale(1, 1150)).toBeCloseTo(1.5);
    expect(states.scale(1, 1300)).toBe(2);
    expect(states.animating(1299)).toBe(true);
    expect(states.animating(1300)).toBe(false);
  });

  test('hovering the same star again is not a change', () => {
    const states = createHoverStates(2, OPTIONS, linear);
    states.setHovered(0, 0);
    expect(states.setHovered(0, 50)).toBe(false);
  });

  test('moving to another star shrinks the old one back and drops its glow flag instantly', () => {
    const states = createHoverStates(2, OPTIONS, linear);
    states.setHovered(0, 0);
    states.setHovered(1, 300);
    const out = states.write(new Float32Array(4), 300);
    expect(Array.from(out)).toEqual([2, 0, 1, 1]);
    expect(states.scale(0, 450)).toBeCloseTo(1.5);
  });

  test('reversing mid-way takes proportionally less time, like a CSS transition', () => {
    const states = createHoverStates(1, OPTIONS, linear);
    states.setHovered(0, 0);
    states.setHovered(-1, 150); // halfway up (1.5) → back down
    expect(states.scale(0, 150)).toBeCloseTo(1.5);
    expect(states.scale(0, 225)).toBeCloseTo(1.25);
    expect(states.scale(0, 300)).toBe(1);
  });
});
