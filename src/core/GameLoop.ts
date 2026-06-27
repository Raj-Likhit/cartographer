/**
 * GameLoop — RAF render loop + decoupled 20 Hz logic tick.
 *
 * Logic callbacks run at a fixed rate (50ms) regardless of frame rate.
 * Render callbacks run every animation frame (target 60 FPS).
 * This ensures game state is deterministic across devices.
 */

export class GameLoop {
  private running = false;
  private lastTime = 0;
  private accumulator = 0;
  private readonly tickMs: number;

  /** Callbacks that run at fixed 20 Hz */
  private logicCallbacks: ((dt: number) => void)[] = [];
  /** Callbacks that run every render frame */
  private renderCallbacks: ((dt: number, alpha: number) => void)[] = [];

  constructor(tickRateMs: number = 50) {
    this.tickMs = tickRateMs;
  }

  /** Register a logic-tick callback (20 Hz). dt is always tickMs/1000. */
  onLogic(cb: (dt: number) => void): void {
    this.logicCallbacks.push(cb);
  }

  /** Register a render callback. dt is real frame delta, alpha is interpolation factor. */
  onRender(cb: (dt: number, alpha: number) => void): void {
    this.renderCallbacks.push(cb);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.running = false;
  }

  private frame = (now: number) => {
    if (!this.running) return;
    requestAnimationFrame(this.frame);

    const rawDelta = now - this.lastTime;
    this.lastTime = now;

    // Cap delta to prevent spiral of death on tab-switch
    const delta = Math.min(rawDelta, 200);
    this.accumulator += delta;

    const fixedDt = this.tickMs / 1000;

    // Run fixed-rate logic ticks
    while (this.accumulator >= this.tickMs) {
      for (const cb of this.logicCallbacks) cb(fixedDt);
      this.accumulator -= this.tickMs;
    }

    // Interpolation factor for smooth rendering between ticks
    const alpha = this.accumulator / this.tickMs;
    const frameDt = delta / 1000;

    // Run render callbacks
    for (const cb of this.renderCallbacks) cb(frameDt, alpha);
  };
}
