/**
 * Anomaly definitions — positions, lore, and metadata.
 * Positions are world-space [x, y, z].
 */
import type { AnomalyDef } from '../types';

export const ANOMALY_DEFS: AnomalyDef[] = [
  // ── Primary (must sketch to complete game) ─────────────────
  {
    id: 'stone_colossus',
    name: 'The Stone Colossus',
    sector: 2,
    position: [17.5, 0, -52.5],
    type: 'primary',
    description:
      'A colossal humanoid hand erupts from the earth at a 70° angle, fingers splayed skyward. Moss grows only on the palm side.',
    loreFragment:
      '"The geologists say basalt. The anatomists say impossible. I touched it today. It was warm. I did not report this."',
  },
  {
    id: 'inverted_shrine',
    name: 'The Inverted Shrine',
    sector: 5,
    position: [-17.5, 0, -17.5],
    type: 'primary',
    description:
      'A torii gate and prayer shrine hang upside-down from a massive rock overhang. The offering cups are full — the liquid doesn\'t fall.',
    loreFragment:
      '"Sector 5 contains a spatial inversion pocket. Gravity reversed along Y-axis. Do not enter. Do not touch offerings. Do not ring bell."',
  },
  {
    id: 'breathing_wall',
    name: 'The Breathing Wall',
    sector: 9,
    position: [-17.5, 0, 17.5],
    type: 'primary',
    description:
      'A 40-metre section of the Northern Wall is moving. Slowly, rhythmically, in and out — one cycle every 8 seconds. The wall is breathing.',
    loreFragment:
      '"I watched it for eleven minutes. I placed my hand on the surface between breaths. I felt a heartbeat. It was not mine."',
  },
  {
    id: 'memory_garden',
    name: 'The Memory Garden',
    sector: 11,
    position: [52.5, 0, 17.5],
    type: 'primary',
    description:
      'A circular clearing ringed by dead trees. Inside, the fog is absent — the air is clear, golden, warm. A bench faces a view of the valley before the breach.',
    loreFragment:
      '"I found the garden. I sat on the bench. I saw our house. I saw the smoke from our kitchen. I\'m going back tomorrow."',
  },

  // ── Secondary (optional discovery) ─────────────────────────
  {
    id: 'clockwork_sentinel',
    name: 'The Clockwork Sentinel',
    sector: 7,
    position: [52.5, 0, -17.5],
    type: 'secondary',
    description:
      'A 12-metre mechanical figure at a crossroads. Corroded brass gears, featureless spherical head with a single vertical crack. One arm points north.',
    loreFragment:
      '"Pre-dates the wall by 200 years. The mechanism appears designed to complete one full rotation over a period exceeding the age of the wall itself."',
  },
  {
    id: 'drowned_bell_tower',
    name: 'The Drowned Bell Tower',
    sector: 3,
    position: [52.5, 0, -52.5],
    type: 'secondary',
    description:
      'The top 4 metres of a temple bell tower protrude from solid ground — as if the structure sank straight down.',
    loreFragment:
      '"The village of Kitamura had 340 people. The bell tower was the tallest structure. We found it like this in Year 3. We did not dig."',
  },
  {
    id: 'childs_cairn',
    name: "The Child's Cairn",
    sector: 14,
    position: [17.5, 0, 52.5],
    type: 'secondary',
    description:
      'Seven smooth river stones, precisely balanced. Under the bottom stone: a folded cloth with a crude valley map.',
    loreFragment:
      '"The thread carbon-dates to 12 years before the breach. The handwriting matches no census record."',
  },
];

/** Quick lookup by id */
export const ANOMALY_MAP = new Map(ANOMALY_DEFS.map((a) => [a.id, a]));

/** Only the 4 that must be inked */
export const PRIMARY_ANOMALIES = ANOMALY_DEFS.filter((a) => a.type === 'primary');
