// Shortest signed offset from `from` to `to` on a torus of `size`; exactly half the ring resolves to +size/2.
vec2 torusDelta(vec2 from, vec2 to, vec2 size) {
  vec2 d = to - from;
  d = d - size * floor(d / size);
  if (d.x > size.x * 0.5) d.x = d.x - size.x;
  if (d.y > size.y * 0.5) d.y = d.y - size.y;
  return d;
}
