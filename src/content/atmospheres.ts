/**
 * Atmosphere presets — fog/light configurations that rotate per delve.
 * Each delve uses a different preset to make the world feel alive.
 */
import type { AtmospherePresetDef } from '../types';

export const ATMOSPHERE_PRESETS: Record<string, AtmospherePresetDef> = {
  morning: {
    name: 'Morning',
    fogColor:        [0.572, 0.784, 0.742],
    fogDensity:      0.014,
    lightColor:      [1.0, 0.835, 0.388],
    lightIntensity:  1.35,
    lightAngle:      15,                       // sunrise
    ambientColor:    [0.48, 0.62, 0.58],
    ambientIntensity: 0.62,
  },

  overcast: {
    name: 'Overcast',
    fogColor:        [0.659, 0.627, 0.690],   // #a8a0b0 grey-violet
    fogDensity:      0.020,
    lightColor:      [0.722, 0.690, 0.753],   // #b8b0c0 cool white
    lightIntensity:  0.9,
    lightAngle:      45,                       // diffuse overhead
    ambientColor:    [0.5, 0.48, 0.55],
    ambientIntensity: 0.6,
  },

  dusk: {
    name: 'Dusk',
    fogColor:        [0.541, 0.439, 0.565],   // #8a7090 deep violet
    fogDensity:      0.025,
    lightColor:      [0.831, 0.502, 0.235],   // #d4803c deep amber
    lightIntensity:  0.8,
    lightAngle:      8,                        // sunset
    ambientColor:    [0.4, 0.3, 0.45],
    ambientIntensity: 0.4,
  },
};

/** Maps delve number (1-4) to a preset key */
export const DELVE_ATMOSPHERE: Record<number, string> = {
  1: 'morning',
  2: 'overcast',
  3: 'dusk',
  4: 'dusk', // Delve 4 uses dusk with max density
};
