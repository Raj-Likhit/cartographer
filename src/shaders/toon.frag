// 3-step cel/toon shading fragment shader
// Quantises lighting into shadow / mid / highlight bands for a woodblock-print look.

uniform vec3 uColor;
uniform vec3 uLightDir;
uniform float uDesaturation;
uniform float uBrushAmount;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vWorldPos;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main() {
  float NdotL = dot(normalize(vNormal), normalize(uLightDir));

  // 3-step quantisation
  float intensity = NdotL > 0.6 ? 1.0
                  : NdotL > 0.2 ? 0.7
                  :                0.4;

  vec3 col = uColor * intensity;
  float grain = noise(vWorldPos.xz * 0.55) * 0.5 + noise(vWorldPos.xz * 2.4 + vUv * 9.0) * 0.5;
  float brush = smoothstep(0.22, 0.96, grain);
  float inkEdge = smoothstep(0.92, 1.0, abs(sin((vWorldPos.x + vWorldPos.z) * 1.7)));
  col *= mix(1.0, 0.82 + brush * 0.22, uBrushAmount);
  col = mix(col, col * 0.72, inkEdge * uBrushAmount * 0.16);

  // Composure-driven desaturation
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(grey), uDesaturation);

  gl_FragColor = vec4(col, 1.0);
}
