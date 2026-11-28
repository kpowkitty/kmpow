// The star sprite (the hovered one has the bigger glow); opacity follows the lens scale.
// renderer.js prepends #version and precision.
in vec2 v_uv;
in float v_fade;
flat in float v_hovered;

uniform sampler2D u_sprite;       // premultiplied alpha
uniform sampler2D u_hoverSprite;  // premultiplied alpha

out vec4 outColor;

void main() {
  vec4 color = v_hovered > 0.5 ? texture(u_hoverSprite, v_uv) : texture(u_sprite, v_uv);
  outColor = color * v_fade;
}
