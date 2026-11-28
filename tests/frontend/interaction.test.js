import { initialCamera } from '../../src/galaxy/camera';
import { createHoverStates } from '../../src/galaxy/hover';
import { applyInput, createInputQueue } from '../../src/galaxy/input';
import { interact, tooltipAnchor } from '../../src/galaxy/interaction';
import { pickStar, projectStars } from '../../src/galaxy/pick';

const WORLD = { width: 4000, height: 4000 };
const VIEWPORT = { width: 800, height: 600 };
const FLAT = 0; // no lens, so screen offsets equal world offsets

describe('projectStars', () => {
  test('the star at the camera is at the screen center, full size', () => {
    const projected = projectStars(new Float32Array([1000, 1000]), { x: 1000, y: 1000 }, WORLD, VIEWPORT, FLAT);
    expect(Array.from(projected)).toEqual([400, 300, 1]);
  });

  test('offsets wrap the short way across the seam', () => {
    const projected = projectStars(new Float32Array([50, 50]), { x: 3950, y: 3950 }, WORLD, VIEWPORT, FLAT);
    expect(Array.from(projected)).toEqual([500, 400, 1]);
  });

  test('with the lens, off-center stars move inward and shrink', () => {
    const [x, , scale] = projectStars(new Float32Array([1300, 1000]), { x: 1000, y: 1000 }, WORLD, VIEWPORT, 1 / 400);
    expect(x).toBeLessThan(700);
    expect(scale).toBeLessThan(1);
  });
});

describe('pickStar', () => {
  const projected = new Float32Array([100, 100, 1, 130, 100, 1, 500, 500, 0]);
  const fifteen = () => 15;

  test('a point inside a star box picks it; the nearest center wins on overlap', () => {
    expect(pickStar(projected, { x: 112, y: 100 }, fifteen)).toBe(0);
    expect(pickStar(projected, { x: 118, y: 100 }, fifteen)).toBe(1);
  });

  test('outside every box is -1', () => {
    expect(pickStar(projected, { x: 100, y: 120 }, fifteen)).toBe(-1);
  });

  test('a hidden star (scale 0, far side of the globe) is never picked', () => {
    expect(pickStar(projected, { x: 500, y: 500 }, fifteen)).toBe(-1);
  });
});

describe('interact', () => {
  const projected = new Float32Array([400, 300, 1]);
  const frame = (camera, hover, states, now = 0, clicks = []) => interact({ camera, hover, clicks, projected, states, now, iconPx: 30 });

  test('hovering a star marks it hovered', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    expect(frame(initialCamera(), { x: 410, y: 300 }, states)).toMatchObject({ hovered: 0, changed: true, clicked: -1 });
  });

  test('the hit box grows with the hover scale, so a hovered star does not flicker at its edge', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    frame(initialCamera(), { x: 410, y: 300 }, states, 0);
    expect(frame(initialCamera(), { x: 425, y: 300 }, states, 300).hovered).toBe(0); // 25 px: outside 15, inside 30
  });

  test('no hover once a press has moved far enough to be a drag', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    expect(frame({ ...initialCamera(), dragging: true, travel: 6 }, { x: 400, y: 300 }, states).hovered).toBe(-1);
  });

  test('pressing a star keeps it hovered (a press is not yet a drag)', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    expect(frame({ ...initialCamera(), dragging: true, travel: 0 }, { x: 400, y: 300 }, states).hovered).toBe(0);
  });

  test('a click on a star reports it; a click on empty space does not', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    expect(frame(initialCamera(), null, states, 0, [{ x: 395, y: 305 }]).clicked).toBe(0);
    expect(frame(initialCamera(), null, states, 0, [{ x: 10, y: 10 }]).clicked).toBe(-1);
  });

  test('a keyboard-focused star shows as hovered, ahead of the mouse, and lets go when focus leaves', () => {
    const projected2 = new Float32Array([400, 300, 1, 600, 300, 1]);
    const states = createHoverStates(2, { hoverScale: 2, hoverMs: 300 });
    const at = (focused) => interact({ camera: initialCamera(), hover: { x: 600, y: 300 }, focused, clicks: [], projected: projected2, states, now: 0, iconPx: 30 });
    expect(at(0)).toMatchObject({ hovered: 0, changed: true });
    expect(at(-1)).toMatchObject({ hovered: 1, changed: true });
  });

  test('a focused star stays shown while the camera is being dragged', () => {
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    const dragging = { ...initialCamera(), dragging: true, travel: 50 };
    expect(interact({ camera: dragging, hover: null, focused: 0, clicks: [], projected, states, now: 0, iconPx: 30 }).hovered).toBe(0);
  });

  test('the whole chain: a pointer down/up on a star, through the queue and applyInput, opens it', () => {
    let t = 0;
    const queue = createInputQueue(() => (t += 20));
    queue.push({ type: 'drag-start', x: 402, y: 298 });
    queue.push({ type: 'drag-end' });
    const states = createHoverStates(1, { hoverScale: 2, hoverMs: 300 });
    const { camera, clicks } = applyInput(initialCamera(1000, 1000), queue.drain(), 16, { cols: 64, rows: 64 });
    expect(interact({ camera, hover: null, clicks, projected, states, now: 0, iconPx: 30 }).clicked).toBe(0);
  });
});

test('tooltipAnchor is centered on the star, just under its icon box, shrinking with the lens', () => {
  expect(tooltipAnchor(new Float32Array([400, 300, 1]), 0, 30)).toEqual({ left: 400, top: 285 });
  expect(tooltipAnchor(new Float32Array([400, 300, 0.5]), 0, 30)).toEqual({ left: 400, top: 292.5 });
});
