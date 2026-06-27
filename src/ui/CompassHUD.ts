/**
 * CompassHUD — Scrolling compass ribbon at top of screen.
 * Shows cardinal directions (N, E, S, W) relative to player yaw.
 */

export class CompassHUD {
  private ribbon: HTMLDivElement;
  private readonly cardinals = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  private items: HTMLSpanElement[] = [];

  constructor() {
    this.ribbon = document.querySelector('.compass-ribbon') as HTMLDivElement;
    this.buildRibbon();
  }

  private buildRibbon(): void {
    this.ribbon.innerHTML = '';
    // Create enough labels to fill the ribbon with wrapping
    for (let repeat = 0; repeat < 3; repeat++) {
      for (let i = 0; i < 8; i++) {
        const span = document.createElement('span');
        span.textContent = this.cardinals[i];
        span.style.minWidth = '40px';
        span.style.textAlign = 'center';
        span.style.fontSize = i % 2 === 0 ? '14px' : '11px';
        span.style.opacity = i % 2 === 0 ? '1' : '0.5';
        this.ribbon.appendChild(span);
        this.items.push(span);
      }
    }
  }

  /** Update compass offset based on player yaw (radians) */
  update(yaw: number): void {
    // Convert yaw to degrees (0-360, where 0 = North = -Z)
    let degrees = ((yaw * 180) / Math.PI) % 360;
    if (degrees < 0) degrees += 360;

    // Each cardinal occupies 45° = 40px
    const pxPerDegree = 40 / 45;
    const offset = degrees * pxPerDegree;

    // Center the ribbon: shift by half its rendered width minus container half
    const containerHalf = 140; // 280px / 2
    const totalWidth = 8 * 40 * 3; // items * minWidth * repeats
    const center = totalWidth / 2;

    this.ribbon.style.transform = `translateX(${-offset + containerHalf - center / 3}px)`;
  }
}
