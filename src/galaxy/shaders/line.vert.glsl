// One instanced strip per constellation line. renderer.js prepends #version, precision, grid.glsl, lens.glsl and line.glsl.
in vec2 a_along;  // (t along the line 0..1, side -1|1)
in vec2 a_start;  // line start, world px
in vec2 a_delta;  // start → end, world px, the short way across the seam
in float a_index; // line number, for the shimmer

uniform vec2 u_camera;    // world px at the screen center
uniform vec2 u_world;     // world size, px
uniform vec2 u_viewport;  // CSS px
uniform float u_invR;     // lens: 1 / globe radius
uniform float u_step;     // 1 / pieces
uniform float u_widthPx;  // sharp stroke width, CSS px
uniform vec2 u_glowSigma; // blur sigma across x and down y, CSS px

out float v_across; // CSS px from the line's center
out float v_sigma;  // glow sigma across this line
out float v_fade;
flat out float v_index;

vec3 at(float t) {
  return lens(torusDelta(u_camera, a_start, u_world) + a_delta * clamp(t, 0.0, 1.0), u_invR);
}

void main() {
  vec3 point = at(a_along.x);
  vec2 tangent = at(a_along.x + u_step).xy - at(a_along.x - u_step).xy;
  vec2 normal = length(tangent) > 1e-6 ? normalize(vec2(-tangent.y, tangent.x)) : vec2(0.0);
  float sigma = lineGlowSigma(normal, u_glowSigma);
  float reach = u_widthPx * 0.5 + 3.0 * sigma + 1.0; // the stroke, its glow out to 3 sigma, and a pixel for smoothing
  vec2 screen = point.xy + normal * a_along.y * reach;
  gl_Position = vec4(screen / (u_viewport * 0.5) * vec2(1.0, -1.0), 0.0, 1.0);
  v_across = a_along.y * reach;
  v_sigma = sigma;
  v_fade = point.z;
  v_index = a_index;
}
