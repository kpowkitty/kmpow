// The line's stroke and glow, shimmering; opacity follows the lens scale like the stars.
// renderer.js prepends #version, precision, line.glsl and animation.glsl.
in float v_across;
in float v_sigma;
in float v_fade;
flat in float v_index;

uniform vec3 u_color;
uniform float u_widthPx;
uniform float u_seconds; // since the galaxy appeared
uniform vec4 u_shimmer;  // (low, baseSec, spread, staggerSec)
uniform vec4 u_ease;     // cubic-bezier control points

out vec4 outColor;

void main() {
  float pixel = length(vec2(dFdx(v_across), dFdy(v_across))); // CSS px per device pixel
  float alpha = lineAlpha(v_across, u_widthPx, v_sigma, pixel) * shimmer(v_index, u_seconds, u_shimmer, u_ease) * v_fade;
  outColor = vec4(u_color * alpha, alpha);
}
