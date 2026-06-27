/**
 * ComposureSystem — The mental coherence meter.
 *
 * Drains at -1.5%/s in fog, -3.0%/s while sketching.
 * Recovers at +8.0%/s in Bloom Lantern safe zones.
 * At 0% → Composure Break (hard cut to black, respawn, lose sketches).
 */
import { GAME } from '../types';
import type { ComposureState } from '../types';

export class ComposureSystem {
  public value: number = GAME.COMPOSURE_MAX;
  private _broke = false;  // true if a break just happened

  /** Call once per logic tick (dt = 0.05s) */
  tick(dt: number, inSafeZone: boolean, isSketching: boolean): void {
    if (this._broke) return; // Prevent double-break

    if (inSafeZone) {
      // Recovery
      this.value += GAME.COMPOSURE_RECOVERY * dt;
      this.value = Math.min(GAME.COMPOSURE_MAX, this.value);
    } else if (isSketching) {
      // Doubled drain while sketching
      this.value -= GAME.COMPOSURE_DRAIN_SKETCH * dt;
    } else {
      // Normal fog drain
      this.value -= GAME.COMPOSURE_DRAIN_FOG * dt;
    }

    // Clamp
    if (this.value <= 0) {
      this.value = 0;
      this._broke = true;
    }
  }

  /** Returns the current composure band for UI/shader effects */
  getState(): ComposureState {
    if (this._broke) return 'break';
    if (this.value >= 50) return 'normal';
    if (this.value >= 20) return 'warning';
    return 'critical';
  }

  /** Returns desaturation factor for shaders (0 = full colour, 1 = greyscale) */
  getDesaturation(): number {
    if (this.value >= 50) return 0;
    if (this.value >= 20) return 0.3;
    return 0.6;
  }

  /** Returns vignette intensity (0 = none, 1 = max) */
  getVignetteIntensity(): number {
    if (this.value >= 50) return 0.0;
    if (this.value >= 20) return 0.3;
    return 0.65;
  }

  /** Returns vignette colour based on state */
  getVignetteColor(): [number, number, number] {
    if (this.value >= 20) return [0.1, 0.08, 0.05]; // Dark amber
    return [0.15, 0.02, 0.02]; // Crimson
  }

  /** Did a composure break just happen? (Consume with clearBreak) */
  didBreak(): boolean {
    return this._broke;
  }

  /** Reset break flag after handling the break sequence */
  clearBreak(): void {
    this._broke = false;
  }

  /** Full reset to max composure */
  reset(): void {
    this.value = GAME.COMPOSURE_MAX;
    this._broke = false;
  }

  /** Get percentage 0–100 for UI */
  getPercent(): number {
    return Math.round(this.value);
  }
}
