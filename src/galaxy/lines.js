import { CONSTELLATION_LINE } from './config';

// One line's shape: a strip of `pieces` segments as (t along the line 0..1, side -1|1), drawn as a triangle strip.
export function lineStrip(pieces = CONSTELLATION_LINE.pieces) {
  const out = new Float32Array((pieces + 1) * 4);
  for (let k = 0; k <= pieces; k++) out.set([k / pieces, -1, k / pieces, 1], k * 4);
  return out;
}

// Per line, packed for one GPU upload: start (world px), offset to the end (already the short way across the seam),
// and the line's number, which sets its shimmer timing. Edges keep buildConstellations' order (the API's).
export function lineInstances(edges) {
  const start = new Float32Array(edges.length * 2);
  const delta = new Float32Array(edges.length * 2);
  const index = new Float32Array(edges.length);
  edges.forEach((edge, i) => {
    start.set([edge.start.x, edge.start.y], i * 2);
    delta.set([edge.delta.dx, edge.delta.dy], i * 2);
    index[i] = i;
  });
  return { start, delta, index };
}

// '#rrggbb' → [r, g, b] in 0..1.
export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
