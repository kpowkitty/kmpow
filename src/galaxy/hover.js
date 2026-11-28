import { EASE_IN_OUT } from './config';
import { cubicBezier } from './shaders/animation.generated';

export const easeInOut = (x) => cubicBezier(EASE_IN_OUT, x);

// Per-blog-star hover scale, animated like a CSS transition (reversing mid-way takes proportionally less time),
// and which star is hovered (its glow switches instantly).
export function createHoverStates(count, { hoverScale, hoverMs }, ease = easeInOut) {
  const anims = Array.from({ length: count }, () => ({ from: 1, to: 1, start: 0, duration: 0 }));
  let hovered = -1;

  const scaleAt = (a, now) => {
    if (!a.duration || now >= a.start + a.duration) return a.to;
    return a.from + (a.to - a.from) * ease((now - a.start) / a.duration);
  };
  const retarget = (i, to, now) => {
    const value = scaleAt(anims[i], now);
    anims[i] = { from: value, to, start: now, duration: (hoverMs * Math.abs(to - value)) / (hoverScale - 1) };
  };

  return {
    hovered: () => hovered,
    scale: (i, now) => scaleAt(anims[i], now),
    animating: (now) => anims.some((a) => a.duration && now < a.start + a.duration),
    // Returns true if the hovered star changed.
    setHovered(index, now) {
      if (index === hovered) return false;
      if (hovered >= 0) retarget(hovered, 1, now);
      if (index >= 0) retarget(index, hoverScale, now);
      hovered = index;
      return true;
    },
    // (scale, hovered) per star, for the GPU.
    write(out, now) {
      for (let i = 0; i < count; i++) {
        out[i * 2] = scaleAt(anims[i], now);
        out[i * 2 + 1] = i === hovered ? 1 : 0;
      }
      return out;
    },
  };
}
