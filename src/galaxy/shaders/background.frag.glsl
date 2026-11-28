// The background star sprite; opacity follows the lens scale and the twinkle. renderer.js prepends #version and precision.
in vec2 v_uv;
in float v_fade;

uniform sampler2D u_sprite; // premultiplied alpha

out vec4 outColor;

void main() {
  outColor = texture(u_sprite, v_uv) * v_fade;
}
