/**
 * LedgerMap — Full-screen 4×4 parchment map overlay.
 * Shows sector status and Archivist's notes.
 * Opened with M key, closes on next M press or Escape.
 */
import { GAME } from '../types';
import type { SectorStatus } from '../types';
import { getArchivistEntry } from '../content/archivist';

export class LedgerMap {
  private overlay: HTMLDivElement;
  private grid: HTMLDivElement;
  private loreText: HTMLParagraphElement;
  public isOpen = false;

  constructor() {
    this.overlay = document.getElementById('ledger-map') as HTMLDivElement;
    this.grid = this.overlay.querySelector('.map-grid') as HTMLDivElement;
    this.loreText = document.getElementById('lore-text') as HTMLParagraphElement;
    document.getElementById('ledger-back')?.addEventListener('click', () => this.close());

    // Build 16 cells
    for (let i = 0; i < GAME.TOTAL_SECTORS; i++) {
      const cell = document.createElement('div');
      cell.className = 'map-cell';
      cell.dataset.sector = String(i);
      cell.style.cssText = `
        border: 1px solid var(--color-ink);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8rem;
        position: relative;
        transition: background-color 0.3s;
      `;
      this.grid.appendChild(cell);
    }

    // Close on Escape
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.isOpen) this.close();
    });
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  open(): void {
    this.overlay.classList.remove('hidden');
    this.isOpen = true;
  }

  close(): void {
    this.overlay.classList.add('hidden');
    this.isOpen = false;
  }

  /** Refresh the map display with current sector statuses */
  refresh(
    statuses: SectorStatus[],
    inkedAnomalies: string[],
    justBroke: boolean
  ): void {
    const cells = this.grid.querySelectorAll('.map-cell') as NodeListOf<HTMLDivElement>;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const status = statuses[i] || 'unexplored';

      cell.textContent = '';

      switch (status) {
        case 'unexplored':
          cell.style.backgroundColor = 'var(--color-parchment)';
          cell.textContent = '?';
          cell.style.color = 'var(--color-ink)';
          cell.style.opacity = '0.4';
          break;
        case 'scouted':
          cell.style.backgroundColor = '#d4c896';
          cell.textContent = '✎';
          cell.style.color = 'var(--color-ink)';
          cell.style.opacity = '0.7';
          break;
        case 'inked':
          cell.style.backgroundColor = 'var(--color-ink)';
          cell.textContent = '■';
          cell.style.color = 'var(--color-parchment)';
          cell.style.opacity = '1';
          break;
      }

      // Mark outpost
      if (i === GAME.OUTPOST_SECTOR) {
        cell.textContent = '⌂';
        cell.style.opacity = '1';
      }
    }

    // Update Archivist's notes
    const entry = getArchivistEntry(inkedAnomalies, justBroke);
    this.loreText.textContent = entry.text;
  }
}
