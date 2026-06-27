/**
 * The Archivist's journal entries.
 * Displayed on the desk at Outpost Zero. Changes after each successful inking.
 */
import type { ArchivistEntry } from '../types';

export const ARCHIVIST_ENTRIES: ArchivistEntry[] = [
  // ── Before any delves ─────────────────────────────────────
  {
    trigger: 'start',
    text:
      'Initiate 04. Your predecessors left notes. I\'ve organized them by sector. Most are useless. A few are unsettling. The valley changes things. Including notes.\n\n— A.',
  },

  // ── After inking each anomaly ─────────────────────────────
  {
    trigger: 'after_ink_stone_colossus',
    text:
      'You\'ve drawn the hand. Initiate 02 drew it too, three years ago. Hers looked different. Larger. Or perhaps yours is wrong. The valley changes things. Including hands.\n\n— A.',
  },
  {
    trigger: 'after_ink_inverted_shrine',
    text:
      'An inverted shrine. The offerings stay in their cups. I have been thinking about this for six hours. I do not think it is gravity that holds them.\n\n— A.',
  },
  {
    trigger: 'after_ink_breathing_wall',
    text:
      'Initiate 01 described the same phenomenon. "Rhythmic displacement," she called it. She was very precise. She stopped being precise after Sector 12. She stopped most things.\n\n— A.',
  },
  {
    trigger: 'after_ink_memory_garden',
    text:
      'You saw it too. The valley before the breach. I have a theory about the garden, but theories are dangerous here. They become true if you believe them long enough.\n\n— A.',
  },

  // ── After all 4 inked ─────────────────────────────────────
  {
    trigger: 'all_inked',
    text:
      'The gate is open. I can see more fog. I am going to make tea.\n\n— A.',
  },

  // ── After a composure break ───────────────────────────────
  {
    trigger: 'after_break',
    text:
      'The recovery team found you three sectors from your last known position. You were facing the wrong direction. This is normal. Please resume when ready.\n\n— A.',
  },
];

/**
 * Returns the appropriate archivist entry based on game progress.
 */
export function getArchivistEntry(
  inkedAnomalies: string[],
  justBroke: boolean
): ArchivistEntry {
  if (justBroke) {
    return ARCHIVIST_ENTRIES.find((e) => e.trigger === 'after_break')!;
  }
  if (inkedAnomalies.length >= 4) {
    return ARCHIVIST_ENTRIES.find((e) => e.trigger === 'all_inked')!;
  }

  // Find the most recent ink-specific entry
  const inkTriggers = [
    'after_ink_stone_colossus',
    'after_ink_inverted_shrine',
    'after_ink_breathing_wall',
    'after_ink_memory_garden',
  ];
  for (let i = inkTriggers.length - 1; i >= 0; i--) {
    const anomalyId = inkTriggers[i].replace('after_ink_', '');
    if (inkedAnomalies.includes(anomalyId)) {
      return ARCHIVIST_ENTRIES.find((e) => e.trigger === inkTriggers[i])!;
    }
  }

  return ARCHIVIST_ENTRIES.find((e) => e.trigger === 'start')!;
}
