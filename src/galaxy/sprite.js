// The blog star: the MUI StarOutlined icon's outline (24×24 viewBox), drawn once into a texture with the same glow as
// the old CSS drop-shadow.
const VIEWBOX = 24;

// The icon's corners in order, alternating notch and tip, starting at the bottom notch (y points down).
export const STAR_POINTS = [
  [12, 17.27], [18.18, 21], [16.54, 13.97], [22, 9.24], [14.81, 8.63],
  [12, 2], [9.19, 8.63], [2, 9.24], [7.46, 13.97], [5.82, 21],
];

// A CSS blur of b px is a Gaussian with σ = b/2; 3σ (1.5b) of padding holds all of it.
export function spriteLayout({ iconPx, glowPx, scale }) {
  const padPx = Math.ceil(glowPx * 1.5);
  const quadPx = iconPx + 2 * padPx;
  return { padPx, quadPx, texturePx: Math.ceil(quadPx * scale) };
}

// A closed polygon through `points`, ready to fill.
function trace(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

// A canvas for a star sprite, with its context set to draw in viewBox units inside the glow padding.
function starCanvas({ iconPx, glowPx, scale }, doc) {
  const { padPx, quadPx, texturePx } = spriteLayout({ iconPx, glowPx, scale });
  const canvas = doc.createElement('canvas');
  canvas.width = canvas.height = texturePx;
  const ctx = canvas.getContext('2d');
  const k = texturePx / quadPx;
  const s = (k * iconPx) / VIEWBOX;
  ctx.setTransform(s, 0, 0, s, k * padPx, k * padPx);
  return { canvas, ctx, quadPx, texelsPerPx: k };
}

export function drawStarSprite({ iconPx, glowPx, color, scale }, doc = document) {
  const { canvas, ctx, quadPx, texelsPerPx } = starCanvas({ iconPx, glowPx, scale }, doc);
  ctx.shadowColor = color;
  ctx.shadowBlur = glowPx * texelsPerPx; // canvas shadowBlur ignores the transform, and uses the same σ = blur/2 as CSS
  ctx.fillStyle = color;
  trace(ctx, STAR_POINTS);
  ctx.fill();
  return { canvas, quadPx };
}

// A round dot of dotPx across with the same glow as a CSS box-shadow of glowPx (the old TwinklyStars dots).
export function drawDotSprite({ dotPx, glowPx, color, scale }, doc = document) {
  const { quadPx, texturePx } = spriteLayout({ iconPx: dotPx, glowPx, scale });
  const canvas = doc.createElement('canvas');
  canvas.width = canvas.height = texturePx;
  const ctx = canvas.getContext('2d');
  const k = texturePx / quadPx;
  ctx.shadowColor = color;
  ctx.shadowBlur = glowPx * k;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(texturePx / 2, texturePx / 2, (k * dotPx) / 2, 0, 2 * Math.PI);
  ctx.fill();
  return { canvas, quadPx };
}
