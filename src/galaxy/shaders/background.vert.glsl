// Background stars with no per-star data: instance i is slot (i mod u_slots) of cell (i / u_slots) in the square of
// cells around the camera; background.glsl regenerates that star, keeping clear of the cell's blog star if it has one.
// Empty slots collapse to nothing.
// renderer.js prepends #version, precision, grid.glsl, lens.glsl, background.glsl and animation.glsl.
in vec2 a_corner; // quad corner, -0.5..0.5

uniform vec2 u_camera;     // world px at the screen center
uniform vec2 u_world;      // world size, px
uniform vec2 u_viewport;   // CSS px
uniform float u_invR;      // lens: 1 / globe radius
uniform ivec2 u_cells;     // galaxy size, cells
uniform ivec2 u_firstCell; // the square's top-left cell, already wrapped into the galaxy
uniform ivec2 u_square;    // the square's size, cells
uniform int u_slots;       // stars per cell to try (density max)
uniform uint u_seed;
uniform float u_cellPx;
uniform vec2 u_density;    // (min, max) stars per cell
uniform vec2 u_size;       // (min, max) icon px
uniform float u_minGap;
uniform int u_tries;
uniform float u_clearPx;       // background stars keep this far from a blog star's center
uniform sampler2D u_blogCells; // one texel per cell, 1 where a blog star sits
uniform float u_seconds;       // since the galaxy appeared
uniform vec3 u_twinkle;        // (low, minSec, maxSec)
uniform vec4 u_ease;           // cubic-bezier control points

out vec2 v_uv;
out float v_fade; // lens fade × twinkle

void main() {
  int slot = gl_InstanceID % u_slots;
  int index = gl_InstanceID / u_slots;
  ivec2 cell = u_firstCell + ivec2(index % u_square.x, index / u_square.x);
  if (cell.x >= u_cells.x) cell.x -= u_cells.x;
  if (cell.y >= u_cells.y) cell.y -= u_cells.y;
  float clearPx = texelFetch(u_blogCells, cell, 0).r > 0.5 ? u_clearPx : 0.0;
  vec4 star = backgroundStar(cell.x, cell.y, u_seed, slot, u_cellPx, u_density, u_size, u_minGap, u_tries, clearPx);
  vec3 bent = lens(torusDelta(u_camera, star.xy, u_world), u_invR);
  vec2 screen = bent.xy + a_corner * star.z * bent.z;
  gl_Position = vec4(screen / (u_viewport * 0.5) * vec2(1.0, -1.0), 0.0, 1.0);
  v_uv = a_corner + 0.5;
  float period = twinkleSeconds(cell.x, cell.y, u_seed, slot, u_twinkle.y, u_twinkle.z);
  v_fade = bent.z * twinkle(u_seconds, star.w, period, u_twinkle.x, u_ease);
}
