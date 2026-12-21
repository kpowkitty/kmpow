import { drawDotSprite, drawStarSprite, spriteLayout, STAR_POINTS } from '../../src/galaxy/sprite';

// Fixed numbers, so tuning the live config never changes what these tests check.
const STAR = { iconPx: 30, glowPx: 5, color: '#43fc1e', scale: 4 };

// A canvas that records each filled polygon (its points and fill color).
function fakeDocument() {
  const calls = { fills: [] };
  let points = [];
  const ctx = {
    setTransform: (...args) => { calls.transform = args; },
    beginPath: () => { points = []; },
    moveTo: (x, y) => points.push([x, y]),
    lineTo: (x, y) => points.push([x, y]),
    closePath: () => {},
    fill: () => calls.fills.push({ points, fillStyle: ctx.fillStyle }),
    arc: (...args) => { calls.arc = args; },
  };
  const canvas = { getContext: () => ctx };
  return { calls, ctx, canvas, doc: { createElement: () => canvas } };
}

describe('spriteLayout', () => {
  test('pads the icon enough for a 3σ glow', () => {
    expect(spriteLayout({ iconPx: 30, glowPx: 5, scale: 1 })).toEqual({ padPx: 8, quadPx: 46, texturePx: 46 });
  });

  test('no glow, no padding', () => {
    expect(spriteLayout({ iconPx: 20, glowPx: 0, scale: 2 })).toEqual({ padPx: 0, quadPx: 20, texturePx: 40 });
  });
});

describe('drawStarSprite', () => {
  test('fills the star outline at icon size, inside the padding, at texture resolution', () => {
    const { calls, canvas, doc } = fakeDocument();
    const sprite = drawStarSprite(STAR, doc);
    expect(sprite).toEqual({ canvas, quadPx: 46 });
    expect(canvas.width).toBe(46 * 4);
    const s = (4 * 30) / 24;
    expect(calls.transform).toEqual([s, 0, 0, s, 4 * 8, 4 * 8]);
    expect(calls.fills.map((fill) => fill.points)).toEqual([STAR_POINTS]);
  });

  test('the glow matches CSS drop-shadow(0 0 5px): same blur, scaled to texels, same color', () => {
    const { ctx, doc } = fakeDocument();
    drawStarSprite(STAR, doc);
    expect(ctx.shadowBlur).toBe(5 * 4);
    expect(ctx.shadowColor).toBe('#43fc1e');
    expect(ctx.fillStyle).toBe('#43fc1e');
  });
});

describe('drawDotSprite', () => {
  test('a dot of dotPx across, centered in the padded quad, glowing like box-shadow at texture resolution', () => {
    const { calls, ctx, canvas, doc } = fakeDocument();
    const sprite = drawDotSprite({ dotPx: 4, glowPx: 10, color: '#9b3dff', scale: 4 }, doc);
    expect(sprite).toEqual({ canvas, quadPx: 4 + 2 * 15 });
    expect(canvas.width).toBe(34 * 4);
    expect(calls.arc).toEqual([68, 68, 8, 0, 2 * Math.PI]);
    expect(ctx.shadowBlur).toBe(10 * 4);
    expect(ctx.shadowColor).toBe('#9b3dff');
    expect(ctx.fillStyle).toBe('#9b3dff');
  });
});
