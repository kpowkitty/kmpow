// One axis of a cubic Bézier from (0,0) to (1,1) with control values a, b.
float bezierAxis(float a, float b, float t) {
  float u = 1.0 - t;
  return 3.0 * a * u * u * t + 3.0 * b * u * t * t + t * t * t;
}

// CSS cubic-bezier(c.x, c.y, c.z, c.w): x (time 0..1) → progress. Bisection on x(t), which is monotonic for valid curves.
float cubicBezier(vec4 c, float x) {
  if (x <= 0.0) return 0.0;
  if (x >= 1.0) return 1.0;
  float lo = 0.0;
  float hi = 1.0;
  for (int i = 0; i < 30; i++) {
    float mid = (lo + hi) * 0.5;
    if (bezierAxis(c.x, c.z, mid) < x) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return bezierAxis(c.y, c.w, (lo + hi) * 0.5);
}

// The old CSS opacity keyframes low → 1 → low at 0/50/100%, each half eased by `curve`, repeating every `period` seconds.
float pulse(float seconds, float period, float low, vec4 curve) {
  float at = (seconds - period * floor(seconds / period)) / period;
  if (at < 0.5) return mix(low, 1.0, cubicBezier(curve, at * 2.0));
  return mix(1.0, low, cubicBezier(curve, at * 2.0 - 1.0));
}

// The old CSS shimmer of constellation line `index` at `seconds`: a pulse down to s.x lasting s.y + (index mod s.z)
// seconds, starting index × s.w seconds late (full opacity until then, as CSS shows the un-animated line during a delay).
float shimmer(float index, float seconds, vec4 s, vec4 curve) {
  float t = seconds - index * s.w;
  if (t < 0.0) return 1.0;
  return pulse(t, s.y + (index - s.z * floor(index / s.z)), s.x, curve);
}

// A background star's twinkle (the old TwinklyStars keyframes): a pulse down to `low`, started `phase` (0..1) of the
// way through its period so stars don't pulse in sync.
float twinkle(float seconds, float phase, float period, float low, vec4 curve) {
  return pulse(seconds + phase * period, period, low, curve);
}
