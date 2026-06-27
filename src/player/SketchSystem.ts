/**
 * SketchSystem — Hold-to-sketch mechanic.
 *
 * When the player is near a primary anomaly and holds E:
 *   0.0s – Movement locks, FOV starts narrowing to 42°
 *   3.0s – CAPTURE: camera shutter clack, Wit Studio Freeze, sector → scouted
 *
 * Composure drains at double rate during sketching.
 * Releasing E early cancels the sketch.
 */
import { InputManager } from '../core/InputManager';
import { GAME } from '../types';
import type { Entity } from '../types';

export class SketchSystem {
  public isActive = false;
  public progress = 0;        // 0 → 1
  private input: InputManager;
  private _justCompleted = false;
  private _completedAnomalyId: string | null = null;

  constructor(input: InputManager) {
    this.input = input;
  }

  /**
   * @param nearbyAnomaly — the anomaly Entity within sketch range, or null
   * @returns true on the frame sketch completes
   */
  update(dt: number, nearbyAnomaly: Entity | null): boolean {
    this._justCompleted = false;
    this._completedAnomalyId = null;

    const holdingSketch = this.input.isDown('sketch');

    if (holdingSketch && nearbyAnomaly && nearbyAnomaly.type === 'anomaly') {
      // Start or continue sketching
      if (!this.isActive) {
        this.isActive = true;
        this.progress = 0;
      }

      this.progress += dt / GAME.SKETCH_DURATION;

      if (this.progress >= 1.0) {
        this.progress = 1.0;
        this.isActive = false;
        this._justCompleted = true;
        this._completedAnomalyId = nearbyAnomaly.id;
        return true;
      }
    } else {
      // Released or moved away — cancel
      if (this.isActive) {
        this.isActive = false;
        this.progress = 0;
      }
    }

    return false;
  }

  /** Was a sketch just completed this frame? */
  justCompleted(): boolean {
    return this._justCompleted;
  }

  /** Which anomaly was just sketched? */
  getCompletedAnomalyId(): string | null {
    return this._completedAnomalyId;
  }

  /** Can the player start sketching right now? */
  canSketch(nearbyAnomaly: Entity | null): boolean {
    return (
      nearbyAnomaly !== null &&
      nearbyAnomaly.type === 'anomaly' &&
      (nearbyAnomaly.data['sketched'] !== true)
    );
  }

  /** Force-cancel an active sketch */
  cancel(): void {
    this.isActive = false;
    this.progress = 0;
  }
}
