// The MUI StarOutlined icon (24×24 viewBox), drawn once into a texture with the same glow as the old CSS drop-shadow.
export const STAR_PATH = 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';
const VIEWBOX = 24;

// A CSS blur of b px is a Gaussian with σ = b/2; 3σ (1.5b) of padding holds all of it.
export function spriteLayout({ iconPx, glowPx, scale }) {
  const padPx = Math.ceil(glowPx * 1.5);
  const quadPx = iconPx + 2 * padPx;
  return { padPx, quadPx, texturePx: Math.ceil(quadPx * scale) };
}

export function drawStarSprite({ iconPx, glowPx, color, scale }, doc = document) {
  const { padPx, quadPx, texturePx } = spriteLayout({ iconPx, glowPx, scale });
  const canvas = doc.createElement('canvas');
  canvas.width = canvas.height = texturePx;
  const ctx = canvas.getContext('2d');
  const k = texturePx / quadPx;
  const s = (k * iconPx) / VIEWBOX;
  ctx.setTransform(s, 0, 0, s, k * padPx, k * padPx);
  ctx.shadowColor = color;
  ctx.shadowBlur = glowPx * k; // canvas shadowBlur ignores the transform, and uses the same σ = blur/2 as CSS
  ctx.fillStyle = color;
  ctx.fill(new Path2D(STAR_PATH));
  return { canvas, quadPx };
}
