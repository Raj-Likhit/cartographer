/**
 * ComposureBar — Visual composure gauge with colour-coded states.
 * Drives the fill width, colour, and pulse animation from CSS.
 */
import type { ComposureState } from '../types';

export class ComposureBar {
  private fill: HTMLDivElement;
  private label: HTMLSpanElement;
  private container: HTMLDivElement;

  constructor() {
    this.fill = document.getElementById('composure-fill') as HTMLDivElement;
    this.label = document.getElementById('composure-val') as HTMLSpanElement;
    this.container = document.querySelector('.composure-container') as HTMLDivElement;
  }

  update(percent: number, state: ComposureState): void {
    this.fill.style.width = `${Math.max(0, percent)}%`;
    this.label.textContent = `${Math.round(percent)}`;

    switch (state) {
      case 'safe':
      case 'normal':
        this.fill.style.backgroundColor = 'var(--color-safe)';
        this.container.style.animation = 'none';
        break;
      case 'warning':
        this.fill.style.backgroundColor = 'var(--color-ochre)';
        this.container.style.animation = 'pulse-warning 1.5s ease-in-out infinite';
        break;
      case 'critical':
        this.fill.style.backgroundColor = 'var(--color-danger)';
        this.container.style.animation = 'pulse-critical 0.8s ease-in-out infinite';
        break;
      case 'break':
        this.fill.style.width = '0%';
        break;
    }
  }
}
