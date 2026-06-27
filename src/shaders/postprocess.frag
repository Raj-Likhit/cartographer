uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uComposure;
uniform float uVignetteIntensity;
uniform vec3 uVignetteColor;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  // Composure-based instability (lower composure = higher instability)
  float instab = clamp((68.0 - uComposure) / 68.0, 0.0, 1.0);
  float chromaShift = instab * 0.006;

  // Chromatic Aberration
  vec4 col;
  col.r = texture2D(tDiffuse, vUv + vec2(chromaShift, 0.0)).r;
  col.g = texture2D(tDiffuse, vUv).g;
  col.b = texture2D(tDiffuse, vUv - vec2(chromaShift, 0.0)).b;
  col.a = 1.0;

  // Dynamic Film Grain
  float grain = (hash(vUv + fract(uTime)) - 0.5) * 0.05 * (0.8 + instab * 0.7);
  col.rgb += vec3(grain);

  // Cinematic Color Grading: contrast S-curve & saturation
  vec3 graded = mix(col.rgb, col.rgb * col.rgb * (3.0 - 2.0 * col.rgb), 0.35);

  // Warm highlight / cool shadow split toning
  float luminance = dot(graded, vec3(0.299, 0.587, 0.114));
  vec3 warmTuning = vec3(1.04, 1.01, 0.96);
  vec3 coolTuning = vec3(0.96, 0.98, 1.04);
  graded = mix(graded * coolTuning, graded * warmTuning, luminance);

  // In-engine Vignette Overlay
  vec2 centred = vUv - 0.5;
  float dist = length(centred) * 1.414;
  float vig = smoothstep(0.3, 1.0, dist);
  graded = mix(graded, uVignetteColor, vig * uVignetteIntensity);

  gl_FragColor = vec4(graded, 1.0);
}
