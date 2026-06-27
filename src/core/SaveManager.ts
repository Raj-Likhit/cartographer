/**
 * SaveManager — localStorage persistence for ink state.
 * Only permanently-inked data survives across sessions.
 */
import type { SaveData } from '../types';

const SAVE_KEY = 'cartographer_save';

export class SaveManager {
  save(data: SaveData): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      console.warn('SaveManager: localStorage write failed');
    }
  }

  load(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as SaveData;
    } catch {
      console.warn('SaveManager: localStorage read failed');
      return null;
    }
  }

  clear(): void {
    localStorage.removeItem(SAVE_KEY);
  }

  /** Create a fresh save with defaults */
  static createDefault(): SaveData {
    return {
      inkedSectors: [],
      discoveredAnomalies: [],
      loreFragments: [],
      archivistProgress: 0,
      completionFlag: false,
    };
  }
}
