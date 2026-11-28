// The old SVG constellation line: a sharp stroke merged over its Gaussian blur. Distances are CSS px across the line.

// Error function, Abramowitz & Stegun 7.1.26 (max error 1.5e-7).
float erfApprox(float x) {
  float a = abs(x);
  float t = 1.0 / (1.0 + 0.3275911 * a);
  float poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return sign(x) * (1.0 - poly * exp(-a * a));
}

// The SVG blur is stretched with the screen (sigma.x across, sigma.y down), so a line's glow width depends on its angle.
float lineGlowSigma(vec2 normal, vec2 sigma) {
  return length(sigma * normal);
}

// Share of a pixel (`pixel` px wide, centered at x) covered by the sharp stroke.
float lineCore(float x, float width, float pixel) {
  float overlap = min(x + pixel * 0.5, width * 0.5) - max(x - pixel * 0.5, -width * 0.5);
  return clamp(overlap / pixel, 0.0, 1.0);
}

// The stroke blurred: a box `width` wide convolved with a Gaussian.
float lineBlur(float x, float width, float sigma) {
  float k = 1.0 / (max(sigma, 1e-4) * 1.4142136);
  return 0.5 * (erfApprox((x + width * 0.5) * k) - erfApprox((x - width * 0.5) * k));
}

// feMerge: the sharp stroke over its blur.
float lineAlpha(float x, float width, float sigma, float pixel) {
  float core = lineCore(x, width, pixel);
  return core + lineBlur(x, width, sigma) * (1.0 - core);
}
