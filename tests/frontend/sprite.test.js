import { BLOG_STAR, SPRITE_SCALE } from '../../src/galaxy/config';
import { drawStarSprite, spriteLayout, STAR_PATH } from '../../src/galaxy/sprite';

function fakeDocument() {
  const calls = {};
  const ctx = {
    setTransform: (...args) => { calls.transform = args; },
    fill: (path) => { calls.filled = path; },
  };
  const canvas = { getContext: () => ctx };
  return { calls, ctx, canvas, doc: { createElement: () => canvas } };
}

beforeAll(() => {
  global.Path2D = class { constructor(d) { this.d = d; } };
});
afterAll(() => { delete global.Path2D; });

describe('spriteLayout', () => {
  test('pads the icon enough for a 3σ glow', () => {
    expect(spriteLayout({ iconPx: 30, glowPx: 5, scale: 1 })).toEqual({ padPx: 8, quadPx: 46, texturePx: 46 });
  });

  test('no glow, no padding', () => {
    expect(spriteLayout({ iconPx: 20, glowPx: 0, scale: 2 })).toEqual({ padPx: 0, quadPx: 20, texturePx: 40 });
  });
});

describe('drawStarSprite', () => {
  test('draws the MUI star at icon size, inside the padding, at texture resolution', () => {
    const { calls, canvas, doc } = fakeDocument();
    const sprite = drawStarSprite({ ...BLOG_STAR, scale: SPRITE_SCALE }, doc);
    expect(sprite).toEqual({ canvas, quadPx: 46 });
    expect(canvas.width).toBe(46 * 4);
    const s = (4 * 30) / 24;
    expect(calls.transform).toEqual([s, 0, 0, s, 4 * 8, 4 * 8]);
    expect(calls.filled.d).toBe(STAR_PATH);
  });

  test('the glow matches CSS drop-shadow(0 0 5px): same blur, scaled to texels, same color', () => {
    const { ctx, doc } = fakeDocument();
    drawStarSprite({ ...BLOG_STAR, scale: SPRITE_SCALE }, doc);
    expect(ctx.shadowBlur).toBe(5 * 4);
    expect(ctx.shadowColor).toBe('#43fc1e');
    expect(ctx.fillStyle).toBe('#43fc1e');
  });
});
