/**
 * SketchPrompt — Contextual prompt shown near primary anomalies.
 */
export class SketchPrompt {
  private el: HTMLDivElement;

  constructor() {
    this.el = document.getElementById('sketch-prompt') as HTMLDivElement;
  }

  show(progress: number = 0): void {
    this.el.classList.remove('hidden');
    if (progress > 0) {
      const pct = Math.round(progress * 100);
      this.el.querySelector('p')!.textContent = `SKETCHING... ${pct}%`;
    } else {
      this.el.querySelector('p')!.textContent = 'HOLD E TO SKETCH';
    }
  }

  hide(): void {
    this.el.classList.add('hidden');
  }
}
