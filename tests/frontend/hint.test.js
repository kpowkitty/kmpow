import { addFound, edgePoint, hiddenHint, hintCategory, nearestStar, stepHint, visibleCategories } from '../../src/galaxy/hint';

const WORLD = { width: 1000, height: 1000 };
// From a camera at (0, 0): a is 141 away, b 180 (the short way, across the left seam), d 500 (across the seam), c 707.
const STARS = [
  { slug: 'a', category: 'A' },
  { slug: 'b', category: 'A' },
  { slug: 'c', category: 'B' },
  { slug: 'd', category: 'C' },
];
const CENTERS = new Float32Array([100, 100, 850, 100, 500, 500, 980, 500]);
const CAMERA = { x: 0, y: 0 };
const none = new Set();

describe('visibleCategories', () => {
  const VIEWPORT = { width: 800, height: 600 };
  const visible = (x, y, scale = 1) => visibleCategories(new Float32Array([x, y, scale]), [STARS[0]], VIEWPORT, 50);

  test('a star on screen makes its category visible', () => {
    expect(visible(400, 300)).toEqual(new Set(['A']));
  });

  test('not under the bars, off screen or on the far side of the globe', () => {
    expect(visible(400, 30)).toEqual(none); // under the top bar
    expect(visible(400, 580)).toEqual(none); // under the bottom bar
    expect(visible(-5, 300)).toEqual(none);
    expect(visible(400, 300, 0)).toEqual(none);
  });
});

describe('addFound', () => {
  test('nothing new: the same Set, so there is nothing to save', () => {
    const found = new Set(['A']);
    expect(addFound(found, new Set(['A']))).toBe(found);
    expect(addFound(found, none)).toBe(found);
  });

  test('a new category: a new Set with it added', () => {
    const found = new Set(['A']);
    expect(addFound(found, new Set(['B']))).toEqual(new Set(['A', 'B']));
    expect(found).toEqual(new Set(['A']));
  });
});

describe('nearestStar', () => {
  test('measures the short way round the galaxy', () => {
    expect(nearestStar(CAMERA, CENTERS, WORLD, (i) => i !== 0)).toBe(1); // b, across the seam, not c
  });

  test('-1 when nothing qualifies', () => {
    expect(nearestStar(CAMERA, CENTERS, WORLD, () => false)).toBe(-1);
  });
});

describe('hintCategory', () => {
  const pick = (found, visible = none) => hintCategory(CAMERA, STARS, CENTERS, WORLD, new Set(found), new Set(visible));

  test('the nearest category not found yet', () => {
    expect(pick([])).toBe('A');
    expect(pick(['A'])).toBe('C'); // d across the seam beats c
    expect(pick(['A', 'C'])).toBe('B');
  });

  test('never one already on screen', () => {
    expect(pick([], ['A'])).toBe('C');
  });

  test('once everything is found, the nearest one off screen, to help find the way back', () => {
    expect(pick(['A', 'B', 'C'], ['A'])).toBe('C');
  });

  test('null when every category is on screen', () => {
    expect(pick([], ['A', 'B', 'C'])).toBeNull();
  });
});

describe('stepHint', () => {
  const IDLE_MS = 5000;
  const step = (hint, now, { active = false, visible = none, pick = () => 'B' } = {}) =>
    stepHint(hint, { now, active, visible, idleMs: IDLE_MS, pick });

  test('hidden: activity restarts the wait', () => {
    expect(step(hiddenHint(0), 4000, { active: true })).toEqual(hiddenHint(4000));
  });

  test('hidden: keeps waiting until idleMs have passed', () => {
    const hint = hiddenHint(0);
    expect(step(hint, 4999)).toBe(hint);
  });

  test('after idleMs idle, shows the picked category', () => {
    expect(step(hiddenHint(0), 5000)).toEqual({ category: 'B', since: 5000 });
  });

  test('nothing to guide to: stays hidden', () => {
    const hint = hiddenHint(0);
    expect(step(hint, 6000, { pick: () => null })).toBe(hint);
  });

  test('shown: stays through activity and stillness until its category is on screen', () => {
    const shown = { category: 'B', since: 5000 };
    expect(step(shown, 6000, { active: true })).toBe(shown);
    expect(step(shown, 9000)).toBe(shown);
    expect(step(shown, 9500, { visible: new Set(['A']) })).toBe(shown);
  });

  test('shown: its category on screen hides it and restarts the wait', () => {
    expect(step({ category: 'B', since: 5000 }, 9000, { visible: new Set(['B']) })).toEqual(hiddenHint(9000));
  });
});

describe('edgePoint', () => {
  const VIEWPORT = { width: 1000, height: 600 };
  const INSET = { x: 20, y: 70 };

  test('straight right and straight up', () => {
    expect(edgePoint(5, 0, VIEWPORT, INSET)).toEqual({ x: 980, y: 300, angle: 0 });
    expect(edgePoint(0, -5, VIEWPORT, INSET)).toEqual({ x: 500, y: 70, angle: -Math.PI / 2 });
  });

  test('a diagonal meets whichever edge comes first', () => {
    const point = edgePoint(1, 1, VIEWPORT, INSET); // the bottom edge (230 down) before the right (480 across)
    expect(point.x).toBeCloseTo(730);
    expect(point.y).toBeCloseTo(530);
    expect(point.angle).toBeCloseTo(Math.PI / 4);
  });

  test('no direction: the center', () => {
    expect(edgePoint(0, 0, VIEWPORT, INSET)).toEqual({ x: 500, y: 300, angle: 0 });
  });
});
