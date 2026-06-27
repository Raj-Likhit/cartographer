/**
 * TouchControls - virtual joystick, touch-drag camera, and mobile action deck.
 *
 * Left half of screen: virtual joystick movement.
 * Right half of screen: drag to look.
 * Bottom action buttons: sprint, crouch, jump, sketch, ledger.
 */
import { InputManager } from '../core/InputManager';
import type { InputAction } from '../types';

type ActionButton = {
  action: InputAction;
  hold: boolean;
  el: HTMLButtonElement;
};

export class TouchControls {
  private canvas: HTMLElement;
  private input: InputManager;
  private joystickId: number | null = null;
  private lookId: number | null = null;
  private joystickStart = { x: 0, y: 0 };
  private lookLast = { x: 0, y: 0 };
  private readonly deadZone = 18; // px
  private readonly maxStick = 72; // px
  private readonly root: HTMLDivElement;
  private readonly stick: HTMLDivElement;
  private readonly knob: HTMLDivElement;
  private readonly actionButtons: ActionButton[] = [];
  private sprintButton: HTMLButtonElement | null = null;

  constructor(canvas: HTMLElement, input: InputManager) {
    this.canvas = canvas;
    this.input = input;
    this.root = this.createTouchUI();
    this.stick = this.root.querySelector('.touch-stick') as HTMLDivElement;
    this.knob = this.root.querySelector('.touch-stick-knob') as HTMLDivElement;

    canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    canvas.addEventListener('touchend', this.onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', this.onTouchEnd, { passive: false });
  }

  private createTouchUI(): HTMLDivElement {
    const root = document.createElement('div');
    root.id = 'touch-controls';
    root.setAttribute('aria-hidden', 'false');
    root.innerHTML = `
      <div class="touch-stick" aria-hidden="true">
        <span class="touch-stick-knob"></span>
      </div>
      <div class="touch-actions">
        <button class="touch-button touch-button-small touch-map" data-action="map" aria-label="Ledger">M</button>
        <button class="touch-button touch-button-main touch-jump" data-action="jump" aria-label="Jump">^</button>
        <button class="touch-button touch-button-small touch-crouch" data-action="crouch" aria-label="Crouch">C</button>
        <button class="touch-button touch-button-main touch-sketch" data-action="sketch" aria-label="Sketch">E</button>
        <button class="touch-button touch-button-small touch-sprint" data-action="sprint" aria-label="Sprint"><span>>></span></button>
      </div>
    `;
    document.body.appendChild(root);

    const buttonDefs: Array<{ action: InputAction; hold: boolean }> = [
      { action: 'sprint', hold: true },
      { action: 'crouch', hold: true },
      { action: 'jump', hold: false },
      { action: 'sketch', hold: true },
      { action: 'map', hold: false },
    ];

    for (const def of buttonDefs) {
      const el = root.querySelector<HTMLButtonElement>(`[data-action="${def.action}"]`);
      if (!el) continue;
      const button = { ...def, el };
      this.actionButtons.push(button);
      if (def.action === 'sprint') this.sprintButton = el;
      el.addEventListener('pointerdown', (event) => this.onButtonDown(event, button));
      el.addEventListener('pointerup', (event) => this.onButtonUp(event, button));
      el.addEventListener('pointercancel', (event) => this.onButtonUp(event, button));
      el.addEventListener('pointerleave', (event) => this.onButtonUp(event, button));
    }

    return root;
  }

  setSprintState(energy: number, cooldownPercent: number): void {
    const clampedEnergy = Math.max(0, Math.min(1, energy));
    const clampedCooldown = Math.max(0, Math.min(1, cooldownPercent));
    this.root.style.setProperty('--sprint-energy', String(clampedEnergy));
    this.root.style.setProperty('--sprint-cooldown', String(clampedCooldown));
    this.sprintButton?.classList.toggle('cooling', clampedCooldown > 0);
    this.sprintButton?.classList.toggle('spent', clampedEnergy <= 0.02 || clampedCooldown > 0);
  }

  private onButtonDown(event: PointerEvent, button: ActionButton): void {
    event.preventDefault();
    event.stopPropagation();
    button.el.classList.add('active');
    button.el.setPointerCapture?.(event.pointerId);
    this.input.injectAction(button.action, true);
    if (!button.hold) {
      window.setTimeout(() => this.input.injectAction(button.action, false), 80);
    }
  }

  private onButtonUp(event: PointerEvent, button: ActionButton): void {
    event.preventDefault();
    event.stopPropagation();
    button.el.classList.remove('active');
    if (button.hold) this.input.injectAction(button.action, false);
  }

  private onTouchStart = (e: TouchEvent) => {
    e.preventDefault();
    const halfW = window.innerWidth / 2;

    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];

      if (t.clientX < halfW && this.joystickId === null) {
        this.joystickId = t.identifier;
        this.joystickStart.x = t.clientX;
        this.joystickStart.y = t.clientY;
        this.stick.classList.add('active');
        this.stick.style.left = `${t.clientX}px`;
        this.stick.style.top = `${t.clientY}px`;
        this.updateJoystick(0, 0);
      } else if (t.clientX >= halfW && this.lookId === null) {
        this.lookId = t.identifier;
        this.lookLast.x = t.clientX;
        this.lookLast.y = t.clientY;
      }
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    e.preventDefault();

    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];

      if (t.identifier === this.joystickId) {
        const dx = t.clientX - this.joystickStart.x;
        const dy = t.clientY - this.joystickStart.y;
        this.updateJoystick(dx, dy);
      }

      if (t.identifier === this.lookId) {
        const dx = Math.max(-38, Math.min(38, t.clientX - this.lookLast.x));
        const dy = Math.max(-34, Math.min(34, t.clientY - this.lookLast.y));
        this.input.injectMouseDelta(dx * 0.42, dy * 0.42);
        this.lookLast.x = t.clientX;
        this.lookLast.y = t.clientY;
      }
    }
  };

  private updateJoystick(dx: number, dy: number): void {
    this.input.injectAction('forward', false);
    this.input.injectAction('backward', false);
    this.input.injectAction('left', false);
    this.input.injectAction('right', false);

    const len = Math.hypot(dx, dy);
    const scale = len > this.maxStick ? this.maxStick / len : 1;
    const stickX = dx * scale;
    const stickY = dy * scale;
    this.knob.style.transform = `translate(${stickX}px, ${stickY}px)`;

    if (Math.abs(dy) > this.deadZone) {
      this.input.injectAction(dy < 0 ? 'forward' : 'backward', true);
    }
    if (Math.abs(dx) > this.deadZone) {
      this.input.injectAction(dx > 0 ? 'right' : 'left', true);
    }
  }

  private onTouchEnd = (e: TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];

      if (t.identifier === this.joystickId) {
        this.joystickId = null;
        this.input.injectAction('forward', false);
        this.input.injectAction('backward', false);
        this.input.injectAction('left', false);
        this.input.injectAction('right', false);
        this.stick.classList.remove('active');
        this.knob.style.transform = 'translate(0, 0)';
      }

      if (t.identifier === this.lookId) {
        this.lookId = null;
      }
    }
  };

  destroy(): void {
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    this.canvas.removeEventListener('touchend', this.onTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.onTouchEnd);
    this.root.remove();
  }
}
