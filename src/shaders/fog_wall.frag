// Wall-dissolve fragment shader.
// Combines toon lighting with a vertical UV dissolve so walls
// fade upward into the fog colour, plus distance-based fog.

uniform vec3 uColor;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform vec3 uLightDir;
uniform float uDesaturation;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;

void main() {
  // Toon lighting (3-step)
  float NdotL = dot(normalize(vNormal), normalize(uLightDir));
  float intensity = NdotL > 0.6 ? 1.0
                  : NdotL > 0.2 ? 0.7
                  :                0.4;
  vec3 col = uColor * intensity;

  // Vertical dissolve — higher = more fog
  float heightFade = smoothstep(3.0, 14.0, vWorldPos.y);
  col = mix(col, uFogColor, heightFade);

  // Distance fog (exponential²)
  float depth = length(vWorldPos - cameraPosition);
  float fogFactor = 1.0 - exp(-uFogDensity * depth * depth);
  col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

  // Composure desaturation
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(grey), uDesaturation);

  gl_FragColor = vec4(col, 1.0);
}
