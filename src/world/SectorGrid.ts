/**
 * SectorGrid — 4×4 world division with status tracking.
 */
import { GAME } from '../types';
import type { SectorStatus } from '../types';

export class SectorGrid {
  public sectorStatus: SectorStatus[] = new Array(GAME.TOTAL_SECTORS).fill('unexplored');

  /** Get sector index from world-space position */
  getSector(x: number, z: number): number {
    return GAME.sectorFromPosition(x, z);
  }

  /** Set status of a sector */
  setStatus(index: number, status: SectorStatus): void {
    if (index >= 0 && index < GAME.TOTAL_SECTORS) {
      this.sectorStatus[index] = status;
    }
  }

  /** Get status of a sector */
  getStatus(index: number): SectorStatus {
    return this.sectorStatus[index] ?? 'unexplored';
  }

  /** Reset all scouted sectors to unexplored (on composure break) */
  clearScouted(): void {
    for (let i = 0; i < this.sectorStatus.length; i++) {
      if (this.sectorStatus[i] === 'scouted') {
        this.sectorStatus[i] = 'unexplored';
      }
    }
  }

  /** Restore inked sectors from save data */
  restoreInked(sectors: number[]): void {
    for (const s of sectors) {
      this.sectorStatus[s] = 'inked';
    }
  }

  /** Get all inked sector indices */
  getInkedSectors(): number[] {
    return this.sectorStatus
      .map((status, i) => (status === 'inked' ? i : -1))
      .filter((i) => i >= 0);
  }

  /** Count inked sectors */
  getInkedCount(): number {
    return this.sectorStatus.filter((s) => s === 'inked').length;
  }
}
