/**
 * LoreDisplay — Text overlay for lore fragments found at anomalies.
 * Fades in, holds, fades out.
 */
export class LoreDisplay {
  private el: HTMLDivElement;
  private timer = 0;
  private showing = false;

  constructor() {
    // Create the overlay element
    this.el = document.createElement('div');
    this.el.id = 'lore-display';
    this.el.style.cssText = `
      position: absolute;
      bottom: 120px;
      left: 50%;
      transform: translateX(-50%);
      max-width: 500px;
      padding: 20px 30px;
      background: rgba(0, 0, 0, 0.8);
      border: 1px solid var(--color-parchment);
      color: var(--color-parchment);
      font-style: italic;
      font-size: 0.95rem;
      line-height: 1.6;
      text-align: center;
      opacity: 0;
      transition: opacity 0.8s ease;
      pointer-events: none;
      z-index: 15;
    `;
    document.body.appendChild(this.el);
  }

  /** Show a lore fragment for a set duration */
  show(text: string, durationMs: number = 6000): void {
    this.el.textContent = text;
    this.el.style.opacity = '1';
    this.showing = true;
    this.timer = durationMs;
  }

  update(dt: number): void {
    if (!this.showing) return;
    this.timer -= dt * 1000;
    if (this.timer <= 0) {
      this.el.style.opacity = '0';
      this.showing = false;
    }
  }
}
