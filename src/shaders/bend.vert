// World-curvature vertex shader
// Bends the terrain downward at distance to create an infinite-horizon illusion.

uniform float uBendStrength;
uniform float uDesaturation;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);

  vec3 pos = position;

  // Quadratic bend: vertices far from center drop below the horizon
  float dist = length(pos.xz) / 70.0;
  pos.y -= pow(dist, 2.0) * uBendStrength;

  vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
