/**
 * Bloom Lantern placement data.
 * Each lantern creates a 4 m safe-zone where composure recovers.
 * Some are extinguished in later delves and must be relit.
 */
import type { LanternDef } from '../types';

export const LANTERN_DEFS: LanternDef[] = [
  // ── Route to Stone Colossus (Sector 2) — 3 lanterns ──────
  { id: 'L01', position: [-17.5, 0, 40],    lit: true,  sector: 13 },
  { id: 'L02', position: [-10,   0, 10],    lit: true,  sector: 8  },
  { id: 'L03', position: [  5,   0, -20],   lit: true,  sector: 5  },

  // ── Route to Inverted Shrine (Sector 5) — 2 lanterns ─────
  { id: 'L04', position: [-30,   0, 15],    lit: true,  sector: 8  },
  { id: 'L05', position: [-25,   0, -10],   lit: true,  sector: 4  },

  // ── Route to Breathing Wall (Sector 9) — 2 lanterns ──────
  { id: 'L06', position: [  0,   0, 25],    lit: true,  sector: 10 },
  { id: 'L07', position: [-10,   0, 5],     lit: false, sector: 9  }, // EXTINGUISHED — Delve 3+

  // ── Route to Memory Garden (Sector 11) — 1 lantern ───────
  { id: 'L08', position: [ 30,   0, 25],    lit: true,  sector: 10 },

  // ── Crossroads / Exploration ──────────────────────────────
  { id: 'L09', position: [ 40,   0, -10],   lit: true,  sector: 7  },
  { id: 'L10', position: [ 10,   0, -45],   lit: true,  sector: 1  },
  { id: 'L11', position: [-40,   0, -40],   lit: true,  sector: 0  },
  { id: 'L12', position: [ 40,   0, 45],    lit: true,  sector: 15 },
];
