// One instanced quad per star. renderer.js prepends #version, precision, grid.glsl and lens.glsl.
in vec2 a_corner;          // quad corner, -0.5..0.5
in vec2 a_center;          // star center, world px
in vec2 a_state;           // (hover scale, 1 if hovered)

uniform vec2 u_camera;       // world px at the screen center
uniform vec2 u_world;        // world size, px
uniform vec2 u_viewport;     // CSS px
uniform float u_invR;        // lens: 1 / globe radius
uniform float u_quadPx;      // sprite quad size, CSS px
uniform float u_hoverQuadPx; // hovered sprite (bigger glow) quad size, CSS px

out vec2 v_uv;
out float v_fade;
flat out float v_hovered;

void main() {
  vec3 bent = lens(torusDelta(u_camera, a_center, u_world), u_invR);
  float quad = mix(u_quadPx, u_hoverQuadPx, a_state.y) * a_state.x * bent.z;
  vec2 screen = bent.xy + a_corner * quad;
  gl_Position = vec4(screen / (u_viewport * 0.5) * vec2(1.0, -1.0), 0.0, 1.0);
  v_uv = a_corner + 0.5;
  v_fade = bent.z;
  v_hovered = a_state.y;
}
