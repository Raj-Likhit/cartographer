// In-engine screen vignette fragment shader.
// Rendered on a full-screen quad (PlaneGeometry(2,2)) with an ortho camera.
// Opacity driven by composure system.

uniform float uIntensity;  // 0 = invisible, 1 = full vignette
uniform vec3  uColor;      // tint: dark default, ochre for warning, crimson for critical

varying vec2 vUv;

void main() {
  vec2 centred = vUv - 0.5;
  float dist   = length(centred) * 1.414; // normalise so corners = 1.0
  float vig    = smoothstep(0.3, 1.0, dist);

  gl_FragColor = vec4(uColor, vig * uIntensity);
}
