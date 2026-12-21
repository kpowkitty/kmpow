import { layerCamera, trackLag } from '../../src/galaxy/parallax';

const WORLD = { width: 1000, height: 1000 };
const ZERO = { x: 0, y: 0 };

describe('trackLag', () => {
  test('the first frame has nothing to follow', () => {
    expect(trackLag(ZERO, null, { x: 300, y: 300 }, 0.5, WORLD)).toEqual(ZERO);
  });

  test('parallax 1 follows the camera exactly: no lag', () => {
    const lag = trackLag(ZERO, { x: 100, y: 100 }, { x: 250, y: 40 }, 1, WORLD);
    expect(lag.x).toBeCloseTo(0);
    expect(lag.y).toBeCloseTo(0);
    expect(layerCamera({ x: 250, y: 40 }, lag, WORLD)).toEqual({ x: 250, y: 40 });
  });

  test('parallax 0.5 follows half the movement', () => {
    const lag = trackLag(ZERO, { x: 100, y: 100 }, { x: 200, y: 140 }, 0.5, WORLD);
    expect(lag).toEqual({ x: 50, y: 20 });
    expect(layerCamera({ x: 200, y: 140 }, lag, WORLD)).toEqual({ x: 150, y: 120 });
  });

  test('crossing the seam is the short step it really is, not a jump back across the galaxy', () => {
    const lag = trackLag(ZERO, { x: 990, y: 500 }, { x: 10, y: 500 }, 0.5, WORLD); // moved +20
    expect(lag).toEqual({ x: 10, y: 0 });
  });
});

describe('layerCamera', () => {
  test('wraps into the galaxy', () => {
    expect(layerCamera({ x: 10, y: 990 }, { x: 30, y: -30 }, WORLD)).toEqual({ x: 980, y: 20 });
  });
});
