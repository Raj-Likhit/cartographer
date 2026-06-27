// Inverted-hull outline vertex shader.
// Pushes vertices outward along their normal, then world-bends.
// Paired with a solid-black fragment shader in code.

uniform float uOutlineWidth;
uniform float uBendStrength;

void main() {
  vec3 pos = position + normal * uOutlineWidth;

  // World bend (must match bend.vert exactly)
  float dist = length(pos.xz) / 70.0;
  pos.y -= pow(dist, 2.0) * uBendStrength;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
