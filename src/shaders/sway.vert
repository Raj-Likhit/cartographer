// Wind-sway vertex shader for foliage (bamboo, grass, bloom vines).
// Uses vertex-color R channel as sway weight so only treetops move.
// Also applies world-bend curvature.

uniform float uTime;
uniform float uWindStrength;
uniform float uBendStrength;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);

  vec3 pos = position;

  // Sway: color.r encodes weight (0 at base, 1 at tip)
  float weight = color.r;
  float phase  = pos.x * 0.5 + pos.z * 0.3;
  float sway   = sin(uTime * 2.0 + phase) * weight * uWindStrength;
  pos.x += sway * 0.3;
  pos.z += sway * 0.2;

  // World bend
  float dist = length(pos.xz) / 70.0;
  pos.y -= pow(dist, 2.0) * uBendStrength;

  vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
