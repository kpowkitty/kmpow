// Galaxy tuning. Modules take these as parameter defaults, so callers and tests can override them.

export const CELL_PX = 120;

// Blog stars, matching the old page: StarOutlinedIcon at fontSize 30, #43fc1e, drop-shadow(0 0 5px #43fc1e).
// Hover: scale(2) over 0.3s ease-in-out; the glow switches to 8px instantly (only transform was transitioned).
export const BLOG_STAR = { iconPx: 30, color: '#43fc1e', glowPx: 5, hoverGlowPx: 8, hoverScale: 2, hoverMs: 300 };

// CSS ease-in-out, as cubic-bezier control points.
export const EASE_IN_OUT = [0.42, 0, 0.58, 1];

// Constellation lines, matching the old page: a 0.6px #2cfc03 stroke with an SVG glow whose blur is 0.3% of the
// screen width across and 0.3% of its height down (the SVG was stretched to the screen). Shimmer: opacity low → 1 →
// low, eased, over baseSec + (line mod spread) seconds, each line starting staggerSec after the previous.
// pieces: short segments per line, each lensed, so lines bend with the globe.
export const CONSTELLATION_LINE = {
  color: '#2cfc03', widthPx: 0.6, glow: 0.003, pieces: 16, shimmer: { low: 0.3, baseSec: 3, spread: 3, staggerSec: 0.2 },
};

// Sprite textures are drawn at this many texels per CSS px: covers 2x screens with the 2x hover scale.
export const SPRITE_SCALE = 4;

// Background stars per cell (at most background.glsl's MAX_STARS_PER_CELL), their icon size in px (matches the old
// Math.random() * 19 + 1; must stay above 0) and color (the old inactive stars: no glow).
export const DENSITY = { min: 0, max: 4 };
export const BG_STAR_SIZE = { min: 1, max: 20 };
export const BG_STAR_COLOR = '#25d602';

// Background star twinkle, from the old TwinklyStars: opacity low → 1 → low, eased, each star on its own loop.
export const TWINKLE = { low: 0.2, minSec: 3, maxSec: 8 };

// Stars in one cell keep this far apart; a star that can't find room in TRIES attempts is dropped.
export const BG_STAR_MIN_GAP_PX = 24;
export const BG_STAR_TRIES = 8;

// Background stars keep this far from a blog star's center: half the blog icon (15) + half the biggest background
// star (10) + 5. Must stay under half a cell, so only the blog star's own cell needs checking.
export const BLOG_CLEAR_PX = 30;

// 0 = flat; higher = stronger curve toward the edges.
export const LENS_STRENGTH = 1.0;

// The lens shader's invR: globe radius R = half the viewport's longer side / strength, so the look is the same on any screen.
export const lensInvRadius = ({ width, height }, strength = LENS_STRENGTH) => strength / (Math.max(width, height) / 2);

// Fraction of drag velocity kept per frame after release.
export const INERTIA = 0.92;

export const KEY_STEP = CELL_PX;

// Pointer travel below this counts as a click, not a drag.
export const CLICK_THRESHOLD_PX = 5;

// Used until the backend serves its own grid size and seed.
export const DEFAULT_GALAXY = { cols: 64, rows: 64, seed: 1 };
