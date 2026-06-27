/**
 * InputManager — Unified keyboard / mouse / touch input.
 * Touch controls layer on top via TouchControls.ts.
 *
 * Usage:
 *   input.isDown('forward')   — held this frame
 *   input.justPressed('map')  — pressed this frame only
 *   input.mouseDelta          — mouse movement since last frame
 *   input.update()            — call at END of each logic tick
 */
import type { InputAction } from '../types';

/** Key-to-action bindings */
const KEY_MAP: Record<string, InputAction> = {
  KeyW:       'lookUp',
  ArrowUp:    'forward',
  KeyS:       'lookDown',
  ArrowDown:  'backward',
  KeyA:       'lookLeft',
  ArrowLeft:  'left',
  KeyD:       'lookRight',
  ArrowRight: 'right',
  ControlLeft:  'sprint',
  ControlRight: 'sprint',
  ShiftLeft:  'crouch',
  ShiftRight: 'crouch',
  Space:      'jump',
  KeyE:       'sketch',
  KeyF:       'interact',
  KeyM:       'map',
};

export class InputManager {
  /** Currently held actions */
  private held = new Set<InputAction>();
  /** Actions that went down THIS frame (cleared each tick) */
  private pressed = new Set<InputAction>();
  /** Mouse delta accumulated since last update() */
  public mouseDelta = { x: 0, y: 0 };
  /** Whether pointer lock is active */
  private _locked = false;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
  }

  // ── Queries ──────────────────────────────────────────────

  isDown(action: InputAction): boolean {
    return this.held.has(action);
  }

  justPressed(action: InputAction): boolean {
    return this.pressed.has(action);
  }

  isLocked(): boolean {
    return this._locked;
  }

  // ── Pointer Lock ──────────────────────────────────────────

  requestLock(element: HTMLElement): void {
    void Promise.resolve(element.requestPointerLock()).catch(() => undefined);
  }

  exitLock(): void {
    document.exitPointerLock();
  }

  // ── Touch injection (called by TouchControls) ─────────────

  /** Allow TouchControls to inject virtual actions */
  injectAction(action: InputAction, down: boolean): void {
    if (down) {
      if (!this.held.has(action)) this.pressed.add(action);
      this.held.add(action);
    } else {
      this.held.delete(action);
    }
  }

  /** Allow TouchControls to inject virtual mouse movement */
  injectMouseDelta(dx: number, dy: number): void {
    this.mouseDelta.x += dx;
    this.mouseDelta.y += dy;
  }

  // ── Per-tick reset (call at END of logic tick) ─────────────

  update(): void {
    this.pressed.clear();
    this.mouseDelta.x = 0;
    this.mouseDelta.y = 0;
  }

  // ── Internal handlers ─────────────────────────────────────

  private onKeyDown = (e: KeyboardEvent) => {
    const action = KEY_MAP[e.code];
    if (!action) return;
    e.preventDefault();
    if (!this.held.has(action)) this.pressed.add(action);
    this.held.add(action);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    const action = KEY_MAP[e.code];
    if (!action) return;
    this.held.delete(action);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this._locked) return;
    this.mouseDelta.x += e.movementX;
    this.mouseDelta.y += e.movementY;
  };

  private onPointerLockChange = () => {
    this._locked = !!document.pointerLockElement;
  };

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
  }
}
