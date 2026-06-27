# Cartographer of the Outer Breach
## Final Game Plan — v2.0

> *The valley is closed. Nobody knows why. You're here to map it.*

---

## Design Thesis

The player must *feel* the weight of immense, unknowable architecture and mist-soaked dread without ever swinging a weapon. Atmosphere over action. Every design decision asks: *"Does this feel like walking through a painting?"*

**Design Pillars:**
1. **Solitude** — The player is almost always alone
2. **Discovery** — Every minute the player notices something new
3. **Scale** — The world always feels larger than it is
4. **Movement** — Walking itself must feel satisfying

**Scope Priority:** Atmosphere first → Systems → Content

---

## Part 1 — World & Lore

> [!NOTE]
> This section is the **developer's lore bible**. Players never read this directly. In-game, lore is delivered only through short found-notes and environmental storytelling. The player's briefing is three sentences.

---

### 1.1 — Kaimon Valley

Fifty years ago, the Northern Wall — a colossal barrier of ancient stone and iron — suffered a catastrophic structural failure known as **The Breach**. Through the gap poured a creeping, violet-hued atmospheric phenomenon designated **The Miasma** — a dense, semi-luminous fog that settled into Kaimon Valley like water filling a bowl. Within 72 hours the fog had covered every road, farm, shrine, and village.

The military sealed the breach with a temporary concrete gate — **The Shutter** — and declared Kaimon Valley a Quarantine Province. Scouts sent inside reported disorientation, memory loss, and a dread that intensified the longer they stayed. Some returned with sketches of impossible landmarks. Most returned with nothing. Some didn't return.

The fog never dissipated. It's been fifty years.

---

### 1.2 — The Boundary Office & The Cartographer Corps

The military maintains a permanent garrison at the valley's southern edge — **Outpost Zero**. From here, the **Boundary Office** conducts periodic expeditions into the fog.

Early expeditions used armed squads. They failed. The Miasma responds to *attention*, not weapons. The more aggressively you move through it, the faster it thickens. So the Office created a new doctrine: send in people who **observe**, not people who fight.

The **Cartographer Corps** is a civilian auxiliary unit. You are **Initiate 04**. Your predecessors mapped twelve sectors over three years. The remaining four — deep in the fog — are yours.

---

### 1.3 — The Miasma

The Miasma is not a gas. Not weather. The working theory is that it's a **perceptual distortion field** — it doesn't poison the body, it erodes the mind's ability to construct coherent spatial memory.

**What it does:**
- Erodes **Composure** (the player's mental coherence meter) at +1.5% per second outside safe zones
- Degrades vision: saturation drops, fog thickens, peripheral vision darkens
- Distorts audio above 60%: familiar sounds stretch, new sounds appear
- At 0% Composure: **Composure Break** — hard cut to black, respawn at Outpost, all un-inked sketches lost

**What it doesn't do:**
- Never attacks directly. No enemies. The Miasma is a *condition*, not a creature
- Never explains itself. The mystery is the point

---

### 1.4 — Bloom Lanterns (Safe Zones)

Scattered throughout the valley are ancient **Bloom Lanterns** — tall iron-and-glass posts draped in luminous violet vine. These were part of a pre-breach ward system. The bioluminescent glow creates a **4-meter radius null zone** where the Miasma cannot penetrate.

**Mechanical effect:**
- Standing within radius: Composure loss **pauses**, then **drains** at -8.0%/s
- Entry triggers: relieved exhale sound, screen vignette dissolves
- These are the player's rest stops, save points, moments of breath

---

### 1.5 — The Archivist

At Outpost Zero, the player finds a worn journal on a wooden desk near the gate. Its pages are written in a meticulous hand by someone who signs only as **"The Archivist."**

The Archivist is never seen. There is no character model, no voice, no dialogue system. The Archivist exists only as text — journal entries that change after each successful inking.

**Entry examples:**

*Before Delve 1:*
> *"Initiate 04. Your predecessors left notes. I've organized them by sector. Most are useless. A few are unsettling. The valley changes things. Including notes. — A."*

*After inking Sector [2]:*
> *"You've drawn the hand. Initiate 02 drew it too, three years ago. Hers looked different. Larger. Or perhaps yours is wrong. The valley changes things. Including hands. — A."*

*After inking all 4:*
> *"The gate is open. I can see more fog. I am going to make tea. — A."*

**Design intent:** The Archivist makes Outpost Zero feel like *home*. The player isn't alone — someone is waiting, watching their progress, and processing it with dry, unsettled calm. Zero render cost. Pure text.

---

### 1.6 — The Seven Anomalies

The fog has changed the valley. The Cartographer Corps calls these impossible landmarks **Anomalies**.

The player must sketch and ink **4 Primary Anomalies** to complete the expedition. Three **Secondary Anomalies** exist as optional discoveries.

---

#### Primary Anomalies

**📍 ANOMALY-01: "The Stone Colossus"** — *Sector [2]*
> A colossal humanoid hand erupts from the earth at a 70° angle, fingers splayed skyward. The stone surface is weathered but unmistakably organic — knuckle creases, nail beds, webbing between fingers. Moss grows only on the palm side.
> **Living detail:** Fine dust particles drift continuously from the fingertips, caught in invisible currents.

*Lore Fragment:*
> *"Field notes, undated: 'The geologists say basalt. The anatomists say impossible. I touched it today. It was warm. I did not report this.'"*

---

**📍 ANOMALY-02: "The Inverted Shrine"** — *Sector [5]*
> A torii gate and prayer shrine hang upside-down from a massive rock overhang. The offering cups are full — the liquid doesn't fall. Incense burns downward, smoke drifting *up* toward the ground. The shrine bell hangs motionless despite the wind.
> **Living detail:** Paper charms flutter silently in a wind that doesn't exist at ground level.

*Lore Fragment:*
> *"Survey Memo, Year 12: 'Sector 5 contains a spatial inversion pocket. Gravity reversed along Y-axis. Recommend: do not enter. Do not touch offerings. Do not ring bell.'"*

---

**📍 ANOMALY-03: "The Breathing Wall"** — *Sector [9]*
> A 40-meter section of the Northern Wall appears intact from a distance. Upon approach: the stone surface is *moving*. Slowly, rhythmically, in and out — one cycle every 8 seconds. The wall is breathing. Deep cracks open and close like gill slits.
> **Living detail:** The expansion/contraction is achieved via vertex shader displacement. No sound accompanies the motion — the silence is the horror.

*Lore Fragment:*
> *"Initiate 01's final report: 'I watched it for eleven minutes. I placed my hand on the surface between breaths. I felt a heartbeat. It was not mine.'"*

---

**📍 ANOMALY-04: "The Memory Garden"** — *Sector [11]*
> A circular clearing ringed by dead trees. Inside the ring, the fog is completely absent — the air is clear, golden, warm. In the center sits a wooden bench facing a view that shouldn't exist: the valley *before the breach*. Green fields, distant farmhouses, the Northern Wall intact. The view is frozen — it doesn't move. It is a memory.
> **Living detail:** Leaves fall from the dead trees but never reach the ground. They hang suspended at waist height, slowly rotating.

*Lore Fragment:*
> *"Personal letter, addressee unknown: 'I found the garden. I sat on the bench. I saw our house. I saw the smoke from our kitchen. I'm going back tomorrow. I'm going to sit there until I can hear your voice.'"*
> *Found alongside Initiate 03's badge. Initiate 03 did not return.*

---

#### Secondary Anomalies (Optional)

**📍 ANOMALY-05: "The Clockwork Sentinel"** — *Sector [7]*
> A 12-meter mechanical figure at a crossroads. Corroded brass gears, copper tubing, ceramic plating. Featureless spherical head with a single vertical crack. One arm points north.
> **Living detail:** A gear deep inside its chest ticks once, then falls silent for exactly 47 seconds.

*Lore Fragment:*
> *"Engineering analysis: 'Pre-dates the wall by 200 years. The mechanism appears designed to complete one full rotation over a period exceeding the age of the wall itself.'"*

---

**📍 ANOMALY-06: "The Drowned Bell Tower"** — *Sector [3]*
> The top 4 meters of a temple bell tower protrude from solid ground — as if the structure sank straight down. The bell is visible, hanging at an angle.
> **Living detail:** Wind occasionally catches the opening, producing a low tone that carries across three sectors.

*Lore Fragment:*
> *"The village of Kitamura had 340 people. The bell tower was the tallest structure. We found it like this in Year 3. We did not dig."*

---

**📍 ANOMALY-07: "The Child's Cairn"** — *Sector [14]*
> Seven smooth river stones, precisely balanced. Under the bottom stone: a folded cloth embroidered with a crude valley map, a single X north of the breach, and the words *"I'll come back for you."*

*Lore Fragment:*
> *"Classified Secondary — no spatial distortion. Classified anomaly because the thread carbon-dates to 12 years before the breach. The handwriting matches no census record."*

---

### 1.7 — Progression: The Expedition Arc

```
EXPEDITION ARC
══════════════════════════════════════════════════════

  Delve 1: "First Steps"
  ├── Target: ANOMALY-01 (The Stone Colossus) — Sector [2]
  ├── Distance: SHORT (~45s walk)
  ├── Bloom Lanterns on route: 3
  ├── Atmosphere preset: Morning (golden fog)
  └── Teaches: Navigation, sketching, composure management

  Delve 2: "The Deeper Fog"
  ├── Target: ANOMALY-02 (The Inverted Shrine) — Sector [5]
  ├── Distance: MEDIUM (~70s walk)
  ├── Bloom Lanterns on route: 2
  ├── Atmosphere preset: Overcast (grey-violet fog)
  └── Teaches: Route planning, lantern-to-lantern pacing

  Delve 3: "The Heartbeat"
  ├── Target: ANOMALY-03 (The Breathing Wall) — Sector [9]
  ├── Distance: LONG (~100s walk)
  ├── Bloom Lanterns on route: 2 (one EXTINGUISHED)
  ├── Atmosphere preset: Evening (amber light, dense fog)
  └── Teaches: Scarcity, relighting, tension management

  Delve 4: "The Memory"
  ├── Target: ANOMALY-04 (The Memory Garden) — Sector [11]
  ├── Distance: EXTREME (~120s walk)
  ├── Bloom Lanterns on route: 1
  ├── Atmosphere preset: Dusk (deep violet, maximum fog)
  └── Teaches: Mastery, emotional climax

══════════════════════════════════════════════════════
```

---

### 1.8 — The Ending: "The Gate Opens"

When all 4 Primary Anomalies are permanently inked:

1. The Shutter groans — deep subsonic vibration, screen shake
2. Doors open, revealing **more fog** stretching to infinity
3. Final text:

> *"Cartographer Initiate 04 — Expedition Report Filed.*
> *Four Anomalies documented. Sectors 2, 5, 9, 11 mapped and inked.*
> *The Shutter has been opened per Protocol 7.*
> *Beyond it: more fog. More valley. More anomalies.*
> *The Cartographer Corps requests permission to continue.*
>
> *Request Status: PENDING.*
> *It has been pending for fifty years."*

4. Hold 10 seconds on the open gate. Fade to title.

---

### 1.9 — The Composure Break (Soft Loss)

At 0% Composure:

1. Hard cut to black (no fade — like losing consciousness)
2. Wet, heavy *thud*
3. 2 seconds of silence
4. Slow fade in at Outpost Zero
5. Text:

> *"The recovery team found you face-down in the fog.*
> *Your sketchbook was soaked through.*
> *The pencil lines are gone."*

All `scouted` sectors revert to `unexplored`. Only `inked` sectors survive.

---

## Part 2 — Game Systems & Mechanics

---

### 2.1 — Player State

```typescript
interface PlayerState {
  position: Vector3;        // World-space coordinates
  rotation: number;         // Facing angle in radians
  composure: number;        // 100.0 → 0.0 (drains in fog)
  isSketching: boolean;     // Locks movement when true
  sketchesSecured: number;  // 0 → 4 (permanent ink count)
  isCarryingSketch: boolean;// True when scouted but not yet inked
}
```

---

### 2.2 — The Composure System

| State | Composure Range | Tick Rate | Visual Effect | Audio Effect |
|---|---|---|---|---|
| Safe Zone | Any | +8.0%/s recovery | Clear visuals | Relief exhale on entry |
| Normal Fog | 100–50% | -1.5%/s | Subtle desaturation | Normal ambience |
| Warning | 49–20% | -1.5%/s | Ochre tint, in-engine vignette pulse | Detuned ambience |
| Critical | 19–1% | -1.5%/s | Crimson vignette, dense fog | Sub-bass grinding, distorted bells |
| Sketching | Any | -3.0%/s (doubled) | FOV narrows to 42° | Pencil scratch + terror growl |
| Break | 0% | — | Hard cut to black | Wet thud |

> [!IMPORTANT]
> The vignette and screen darkening effects are rendered **in-engine** via a transparent quad parented to the camera, not via CSS overlays. This avoids mobile CPU compositing stalls that occur when animating full-screen transparent CSS gradients over an active WebGL canvas.

---

### 2.3 — The Burden of Knowledge

When the player is carrying an un-inked sketch (`isCarryingSketch === true`), the return trip becomes psychologically different:

- **Audio hallucinations** spawn: soft footsteps behind the player (spatialized to rear), distant whispers, a sound like paper tearing
- **Baseline fog density increases by 10%** — the world feels tighter, closer
- **A subtle low-frequency hum** fades in, growing slightly louder every 15 seconds

None of these represent real threats. There are no enemies. But the player *feels hunted*. The relief of reaching a Bloom Lantern or Outpost Zero becomes visceral.

**Implementation:** Audio-only + one fog density variable change. Zero GPU cost.

---

### 2.4 — The Sketch Mechanic

When the player reaches a Primary Anomaly and presses `SPACE`:

```
TIME    EVENT
─────────────────────────────────────────────────
0.0s    Movement locks to zero
        UI prompt: "HOLD SPACE TO SKETCH"
        FOV begins lerping 60° → 42°
        Composure tick doubles to -3.0%/s

0.5s    Pencil-scratching audio begins (spatialized to anomaly)
        Low 40Hz sub-bass growl fades in
        2D canvas overlay: pencil-scratch animation

1.5s    Screen edges pulse via in-engine vignette
        Sub-bass pans toward player's stereo position

2.5s    Growl peaks — instinct screams "LET GO"

3.0s    CAPTURE
        Camera shutter CLACK
        FOV snaps back to 60°
        Render loop pauses 120ms ("Wit Studio Freeze")
        Prompt: "ANOMALY CAPTURED. RETURN TO INK."
        Sector → 'scouted', isCarryingSketch → true
        Burden of Knowledge activates
─────────────────────────────────────────────────
```

---

### 2.5 — The 4×4 Sector Grid

```
         NORTH WALL (Y = -140m)
   ┌──────┬──────┬──────┬──────┐
   │  [0] │  [1] │  [2] │  [3] │    [2] = Stone Colossus
   │      │      │  ★   │  ◇   │    [3] = Drowned Bell (opt)
   ├──────┼──────┼──────┼──────┤
   │  [4] │  [5] │  [6] │  [7] │    [5] = Inverted Shrine
   │      │  ★   │      │  ◇   │    [7] = Clockwork Sentinel (opt)
   ├──────┼──────┼──────┼──────┤
   │  [8] │  [9] │ [10] │ [11] │    [9] = Breathing Wall
   │      │  ★   │      │  ★   │    [11] = Memory Garden
   ├──────┼──────┼──────┼──────┤
   │ [12] │ [13] │ [14] │ [15] │    [13] = OUTPOST ZERO
   │      │  ⌂   │  ◇   │      │    [14] = Child's Cairn (opt)
   └──────┴──────┴──────┴──────┘
          SOUTH GATE (Y = 0m)

   ★ = Primary    ◇ = Secondary    ⌂ = Outpost
```

```typescript
type SectorStatus = 'unexplored' | 'scouted' | 'inked';
const worldMap: SectorStatus[] = new Array(16).fill('unexplored');
```

- `unexplored`: Yellowed parchment on ledger map
- `scouted`: Pencil outlines. **FRAGILE** — lost on Composure Break
- `inked`: Rich black Ukiyo-e ink. **Permanent**. Saved to `localStorage`

---

### 2.6 — Navigation

No minimap. No GPS. The player navigates by:

1. **Compass Ribbon** — Scrolling CSS flexbox of cardinal degrees (top of screen)
2. **Audio cues** — Wind and metallic grinding intensify near anomalies
3. **Bloom Lantern glow** — Visible through fog at ~20m as a soft violet bloom
4. **Environmental memory** — The player learns the terrain

---

### 2.7 — Sprint

Holding `SHIFT`:
- Speed increases 60%
- FOV widens 60° → 68°
- Speed-line overlay fades in (in-engine transparent plane)
- Composure tick stays the same — the Miasma IS your stamina

---

### 2.8 — Lantern Relighting (Delve 3+)

Some Bloom Lanterns are extinguished. Hold `E` for 2 seconds to relight.
Micro-decision: *spend 2 seconds relighting while composure drains, or push past?*

---

### 2.9 — Ambient Wildlife

Small creatures exist purely for atmosphere. No interaction. No AI.

| Creature | Implementation | Trigger |
|---|---|---|
| **Crows** | Billboard sprite, 2-frame flap animation | Fly away when player approaches within 8m |
| **Butterflies** | Particle system near Bloom Lanterns | Always active in safe zones, 4-6 particles |
| **Dragonflies** | Particle system near water features | Drift in sine-wave paths over streams |

**Budget:** Crows are InstancedMesh billboards (~6 placed in world). Butterflies/dragonflies reuse the ground mist particle system with different sprites. Total cost: ~1 draw call.

---

### 2.10 — Atmosphere Presets

Three fog/lighting presets rotate per delve (not per session — tied to progression):

| Preset | Fog Color | Fog Density | Light Color | Light Angle | Mood |
|---|---|---|---|---|---|
| **Morning** | `#c8b8a0` warm gold | 0.016 | `#f5c842` amber | 15° (sunrise) | Hopeful, inviting |
| **Overcast** | `#a8a0b0` grey-violet | 0.020 | `#b8b0c0` cool white | 45° (diffuse) | Muted, uneasy |
| **Dusk** | `#8a7090` deep violet | 0.025 | `#d4803c` deep amber | 8° (sunset) | Dread, beauty |

Implementation: On delve start, lerp scene fog, directional light, and hemisphere light to preset values over 2 seconds. Zero additional draw calls.

---

### 2.11 — The "What Was That?" System

Once per play session (random 15% chance per delve), one of these events fires:

| Event | Implementation | Cost |
|---|---|---|
| **Phantom footsteps** | 3D positional audio placed 5m behind player for 4 seconds, then silence | Audio only |
| **The Shadow** | A large dark plane (200×50 units) drifts silently through the fog at the edge of draw distance for 3 seconds | 1 draw call, 2 tris |
| **The Pause** | All ambient audio cuts out for 6 seconds. Complete silence. Then resumes normally | Audio only |

No explanation. No reveal. Never the same event twice in a row. These become the moments players remember and share.

---

## Part 3 — Visual Systems & Art Direction

---

### 3.1 — Art Direction: "Walking Through a Woodblock Print"

**Core Visual Rules:**
- Flat vertex colors, no PBR textures
- 3-step cel shading (shadow / mid / highlight)
- Black inverted-hull outlines on all key objects
- Warm amber directional lighting (permanent golden hour, shifted by atmosphere preset)
- Deep indigo-blue sky (`#2d2a4a`)
- Fog color: warm mist, not horror-grey

---

### 3.2 — Color Palette

All colors as CSS custom properties for theme switching:

```css
:root {
  --color-sky:       #2d2a4a;  /* Deep indigo pre-dawn       */
  --color-fog:       #c8b8a0;  /* Warm parchment mist        */
  --color-grass:     #5e8750;  /* Muted sage green           */
  --color-bamboo:    #304a2a;  /* Deep forest green          */
  --color-bloom:     #9b7ab8;  /* Soft violet glow           */
  --color-walls:     #9d978c;  /* Ancient weathered stone    */
  --color-lantern:   #ffd96a;  /* Golden lantern light       */
  --color-miasma:    #6b4c8a;  /* Deep purple threat         */
  --color-ink:       #1a1a2e;  /* Woodblock print black      */
  --color-parchment: #e8d5a3;  /* Aged paper                 */
  --color-danger:    #c0392b;  /* Crimson composure warning  */
  --color-ochre:     #d4a03c;  /* Warning amber              */
  --color-safe:      #7dae6b;  /* Sage relief green          */
}
```

---

### 3.3 — The Four Visual Tricks

#### Trick 1: Inverted-Hull Outlines
`THREE.BackSide` scaled geometry. +1 draw call per outlined object. Applied to: shrines, lanterns, anomalies.

#### Trick 2: Quantized Toon Shading
3-step cel shading fragment shader + 8×1 palette texture. Replaces standard materials.

#### Trick 3: Vertex-Painted Wind Sway
Vertex color R = sway weight. Sine-based vertex shader displacement. One shader, 800+ foliage instances.

#### Trick 4: Sprint Speed Lines
In-engine transparent plane with radial line texture, parented to camera. Opacity lerped during sprint.

---

### 3.4 — Fog System (3 Layers)

```
Layer 1 — Scene Fog (THREE.FogExp2)
   Base density from atmosphere preset
   Increases +10% when carrying sketch (Burden of Knowledge)
   Increases with composure loss

Layer 2 — Ground Mist (Particle Billboards)
   ~200 low-opacity circle sprites at Y: 0–2
   Pre-computed sine drift, no Perlin noise
   AdditiveBlending, pre-sorted at load

Layer 3 — Wall Veil (Fragment Shader)
   Vertical UV gradient on wall geometry
   Blends wall color → fog color with height
   Walls dissolve upward into mist
```

---

### 3.5 — World Bend (Curved Horizon)

`PlaneGeometry(140, 140, 80, 80)` with vertex shader:

```glsl
float distFromCenter = length(position.xz) / 70.0;
float bend = pow(distFromCenter, 2.0) * uBendStrength; // ~3.5
vPosition.y -= bend;
```

Horizon rises into mist rather than cutting off. 140m playable area reads as infinite.

---

### 3.6 — In-Engine Vignette (Replaces CSS Vignette)

A `PlaneGeometry(2, 2)` rendered on a secondary orthographic camera (renderOrder = 999). Material: `ShaderMaterial` with a radial gradient from transparent center to dark edges. Opacity driven by `(100 - composure) / 100`.

**Why not CSS?** Animating full-screen transparent CSS gradients over a live WebGL canvas forces mobile browsers into heavy CPU compositing, causing micro-stutters. The in-engine plane costs ~2 triangles and runs entirely on the GPU.

---

### 3.7 — Performance Budget

| Asset | Triangles | Notes |
|---|---|---|
| Bamboo (tall) | 80 | InstancedMesh ×200 |
| Bamboo (short) | 50 | InstancedMesh ×150 |
| Bloom Vine | 120 | InstancedMesh ×60 |
| Pine Trunk | 100 | InstancedMesh ×80 |
| Shrine | 250 | 2 variants |
| Bloom Lantern | 40 | ×12 placed |
| Wall Section | 300 | 4 segments |
| Grass | 6 | InstancedMesh ×500 |
| Anomaly | 200–500 | Unique per anomaly |
| Vignette quad | 2 | Camera-parented |
| Sprint overlay | 2 | Camera-parented |

**Targets:**
| Metric | Budget |
|---|---|
| Visible triangles | < 60,000/frame |
| Draw calls | ≤ 40/frame |
| Lights | 1 directional + 1 hemisphere |
| Shadows | None |
| Total payload | ≤ 5MB |

---

## Part 4 — UI / UX

---

### 4.1 — HUD (DOM Overlay)

All static UI is HTML/CSS via `position: absolute; z-index: 10`. Dynamic full-screen effects are in-engine.

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│            ┌─── COMPASS RIBBON (280px) ───┐             │
│            │  W · · 285 · · N · · 15 · · E │            │
│            └──────────────────────────────┘             │
│                                                         │
│                                                         │
│                     [THREE.JS SCENE]                    │
│               [In-engine vignette overlay]              │
│                                                         │
│                   ┌──────────────────┐                  │
│                   │ HOLD SPACE: SKETCH│    ┌──────────┐ │
│                   └──────────────────┘    │ 📓 2/4   │ │
│  ┌─────────────────────────────────────┐  │  INKED   │ │
│  │  ████████████░░░░░░  COMPOSURE 47%  │  └──────────┘ │
│  └─────────────────────────────────────┘                │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

- **Compass Ribbon**: Scrolling flexbox, cardinal degrees
- **Composure Gauge**: Calligraphy-brush bar
  - 100–50%: Sage Green `#7dae6b`
  - 49–20%: Ochre `#d4a03c` + CSS pulse
  - 19–0%: Crimson `#c0392b`
- **Sketch Prompt**: Contextual, near anomalies
- **Journal Icon**: `[X / 4 Inked]`, opens full-screen ledger

---

### 4.2 — The Ledger (Full-Screen Map)

`M` key or Journal Icon → pauses game → full-screen 2D HTML Canvas:
- Parchment background (CSS gradient)
- 4×4 grid with sector status rendering
- Lore fragments for inked sectors
- Archivist's notes panel

---

### 4.3 — Title Screen

Static scene: Outpost Zero gate, solid fog beyond.

```
     C A R T O G R A P H E R
          of the
     O U T E R   B R E A C H

     [ ENTER THE FOG ]
```

> [!IMPORTANT]
> **The "Enter the Fog" button is the mandatory user gesture** that initializes the Web Audio API context and acquires the Screen Wake Lock (`navigator.wakeLock.request('screen')`). The game loop and audio manager **do not start** until this click. This satisfies browser autoplay policies and prevents screen dimming during play.

---

## Part 5 — Audio

---

### 5.1 — Sound Budget

| Sound | Size Est. | Trigger |
|---|---|---|
| Forest ambient | 180KB | Default outdoor loop |
| Wind | 120KB | Volume scales with speed |
| Distant bells | 90KB | Near walls |
| Bloom hum | 60KB | Near lanterns |
| Pencil scratch | 40KB | Sketching |
| Sub-bass growl | 80KB | Sketch danger |
| Camera shutter | 15KB | Sketch complete |
| Relief exhale | 30KB | Enter safe zone |
| Delivery chime | 25KB | Ink secured |
| Composure thud | 20KB | Break event |
| Gate groan | 100KB | Finale |
| Phantom footsteps | 30KB | "What Was That?" event |
| **Total** | **~790KB** | |

### 5.2 — Spatial Audio Rules

- All positional audio uses Web Audio API `PannerNode` with HRTF
- Pencil scratch: spatialized to anomaly position
- Sub-bass growl: stereo pan toward player during sketch
- Bloom hum: 3D positional, falloff 8m
- Phantom footsteps: 3D positional, 5m behind player
- Burden of Knowledge audio: stereo mix, subtle and ambient

---

## Part 6 — Technical Architecture

---

### 6.1 — Tech Stack

| Tech | Purpose | Rationale |
|---|---|---|
| **Vite** | Build & dev server | Fast HMR, ESM bundling, zero-config |
| **TypeScript** | Language | Type safety for game state, catches bugs early |
| **Three.js r165** | 3D engine | Most mature WebGL library, massive ecosystem |
| **Web Audio API** | Sound | Native browser, spatialization, zero deps |
| **HTML/CSS** | Static UI | DOM overlay cheaper than canvas for HUD |
| **localStorage** | Saves | Ink state persists across sessions |
| **Screen Wake Lock** | QoL | Prevents auto-dim during play |

**Why:** Zero runtime deps beyond Three.js. Runs on any modern browser. No server. < 5MB total.

---

### 6.2 — Architecture Principles

Based on reviewer feedback, the codebase follows **data-first architecture**:

1. **Game state is independent of Three.js objects** — all state lives in plain TypeScript interfaces. Meshes are *views* of state, not *containers* of state.
2. **Object IDs** are used for all interactions — entities are referenced by string ID, not by mesh reference. Simplifies save/load and future expansion.
3. **InstancedMesh** for every repeatable prop — bamboo, grass, lanterns, rocks, wildlife billboards.
4. **Sectors preload asynchronously** — neighboring sector instances are toggled visible before the player reaches them.
5. **Simple distance-based LOD** — large landmarks have 2 geometry levels (full detail within 30m, simplified beyond).

---

### 6.3 — Project Structure

```
cartographer-of-the-outer-breach/
├── public/
│   └── assets/
│       ├── models/          # .glb (Draco compressed)
│       ├── audio/           # .ogg
│       └── sprites/         # speed-lines.png, palette.png, crow.png
├── src/
│   ├── core/
│   │   ├── GameLoop.ts      # RAF loop, tick/render split
│   │   ├── InputManager.ts  # Keyboard/mouse + touch abstraction
│   │   ├── AudioManager.ts  # Web Audio wrapper + spatial audio
│   │   ├── SaveManager.ts   # localStorage persistence
│   │   ├── WakeLock.ts      # Screen Wake Lock API wrapper
│   │   └── EntityRegistry.ts # Object ID → entity mapping
│   ├── world/
│   │   ├── Terrain.ts       # Bent plane + vertex shader
│   │   ├── FogSystem.ts     # 3-layer fog + Burden density
│   │   ├── Forest.ts        # InstancedMesh foliage
│   │   ├── Walls.ts         # Cardinal wall segments
│   │   ├── Lanterns.ts      # Bloom Lantern placement & safe-zone logic
│   │   ├── Anomalies.ts     # POI geometry, living details, triggers
│   │   ├── Wildlife.ts      # Crow billboards, butterfly particles
│   │   ├── SectorGrid.ts    # 4×4 world division + async preload
│   │   └── AtmospherePresets.ts # Morning/Overcast/Dusk fog+light config
│   ├── player/
│   │   ├── FirstPersonController.ts  # WASD + mouse-look + sprint
│   │   ├── ComposureSystem.ts        # Composure tick + Burden of Knowledge
│   │   ├── SketchSystem.ts           # Hold-to-sketch mechanic
│   │   └── TouchControls.ts          # Virtual joystick + touch-drag camera
│   ├── events/
│   │   └── WhatWasThat.ts   # Rare atmospheric event system
│   ├── shaders/
│   │   ├── bend.vert        # World curvature
│   │   ├── toon.frag        # 3-step cel shading
│   │   ├── sway.vert        # Wind sway for foliage
│   │   ├── outline.vert     # Inverted hull outlines
│   │   ├── fog_wall.frag    # Wall dissolve
│   │   └── vignette.frag    # In-engine screen vignette
│   ├── ui/
│   │   ├── CompassHUD.ts    # Compass ribbon
│   │   ├── ComposureBar.ts  # Composure gauge
│   │   ├── SketchPrompt.ts  # Hold-space prompt
│   │   ├── LedgerMap.ts     # Full-screen 4×4 map + Archivist notes
│   │   ├── LoreDisplay.ts   # Text overlay for fragments
│   │   └── TitleScreen.ts   # Title + Enter the Fog button
│   ├── content/
│   │   ├── anomalies.ts     # POI definitions, positions, lore text
│   │   ├── lanterns.ts      # Lantern positions, lit/extinguished states
│   │   ├── archivist.ts     # Journal entries keyed to progress
│   │   └── atmospheres.ts   # Preset configurations
│   └── main.ts              # Entry point, scene init, audio unlock
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

### 6.4 — Game Loop

```
┌────────────────────────────────────────────────┐
│                   GAME LOOP                    │
│                                                │
│  ┌──────────────┐     ┌──────────────────┐     │
│  │  LOGIC TICK  │     │   RENDER FRAME   │     │
│  │   (20 Hz)    │     │    (60 FPS)      │     │
│  ├──────────────┤     ├──────────────────┤     │
│  │ Input poll   │     │ Scene render     │     │
│  │ Composure ±  │     │ Shader uniforms  │     │
│  │ Position     │     │ Fog update       │     │
│  │ Sector check │     │ Particle drift   │     │
│  │ Proximity    │     │ Vignette opacity │     │
│  │ Burden check │     │ Wildlife anim    │     │
│  │ State update │     │ DOM UI sync      │     │
│  └──────────────┘     └──────────────────┘     │
│                                                │
│  Logic decoupled from render for consistent    │
│  behavior regardless of frame rate             │
└────────────────────────────────────────────────┘
```

---

### 6.5 — Rendering Pipeline

```
Pass 1: Clear to sky color (#2d2a4a)
Pass 2: Terrain (bent plane + toon shader)
Pass 3: InstancedMesh groups (bamboo, pine, bloom vines, grass)
Pass 4: Static geometry (walls, shrines, anomalies, lanterns)
Pass 5: Wildlife billboards (crows, butterflies — instanced)
Pass 6: Ground mist particles (additive blend)
Pass 7: Vignette quad (orthographic camera, composure-driven)
Pass 8: Sprint overlay quad (orthographic camera, if sprinting)
── DOM layer ──
Pass 9: HTML HUD (compass, composure bar, prompts)
```

---

### 6.6 — Save System

```typescript
interface SaveData {
  inkedSectors: number[];
  discoveredAnomalies: string[];
  loreFragments: string[];
  archivistProgress: number;  // Which journal entries have been read
  completionFlag: boolean;
}
```

Key: `cartographer_save`. Written on each successful inking. Loaded on init.

---

## Part 7 — Development Phases

---

### Scope Reduction: v0.1 Is One Loop

> [!CAUTION]
> **The first playable is NOT four delves. It is ONE.** If the single-loop prototype isn't fun, no amount of content will save it. Prove the walk, the sketch, and the return before building anything else.

---

### Phase 0: Foundation + Touch (Days 1–3)

**Goal:** Smooth first-person movement on desktop AND mobile at 60 FPS.

- [ ] Vite + TypeScript + Three.js scaffold
- [ ] Basic game loop (RAF + decoupled 20Hz logic tick)
- [ ] First-Person Controller (WASD + smooth mouse-look)
- [ ] **Touch controls (virtual joystick + touch-drag camera)** — Mobile-first
- [ ] Input manager abstracting keyboard/mouse/touch
- [ ] Bent terrain plane + vertex shader
- [ ] `THREE.FogExp2` scene fog, density 0.02, color `#c8b8a0`
- [ ] Screen Wake Lock API on game start
- [ ] Audio context initialization gated behind user click
- [ ] `touch-action: none` and gesture prevention on canvas

> **Milestone:** Player can walk and look around smoothly on desktop and phone. The curved ground and fog create the "painting" feel. Nothing else.

> **Kill test:** If walking doesn't feel satisfying, fix fog color and bend strength before writing gameplay.

---

### Phase 1: Atmosphere (Days 4–5)

**Goal:** A screenshot looks like anime, not a Three.js demo.

- [ ] Bamboo InstancedMesh clusters (200 tall, 150 short) with wind sway shader
- [ ] Inverted-hull outlines on 2 test objects
- [ ] Toon shading (3-step palette fragment shader)
- [ ] Warm amber directional light + hemisphere light
- [ ] Ground mist particles (~200 billboards, additive blend)
- [ ] Wall segments at cardinal edges with dissolve shader
- [ ] Morning atmosphere preset active

> **Milestone:** Share a screenshot. If the response is "is this a Three.js project?" — the visual identity works.

---

### Phase 2: The Single Loop (Days 6–9)

**Goal:** One complete expedition cycle works end-to-end.

- [ ] Outpost Zero geometry (spawn point, gate, Archivist journal desk)
- [ ] 2 Bloom Lanterns with safe-zone logic (composure recovery, exhale sound)
- [ ] Composure system (tick down in fog, tick up in safe zones, vignette)
- [ ] In-engine vignette quad (composure-driven opacity)
- [ ] 1 Anomaly: The Stone Colossus (geometry + living dust detail)
- [ ] Sketch mechanic (hold SPACE, FOV zoom, audio crescendo, Wit Freeze)
- [ ] Burden of Knowledge (hallucination audio + fog density on return)
- [ ] Compass HUD (CSS ribbon)
- [ ] Composure bar (CSS, color-coded)
- [ ] Sector grid logic (detect which sector the player is in)
- [ ] Ledger map (4×4 canvas, 1 sector shows scouted→inked transition)
- [ ] Inking mechanic (return to Outpost with sketch → permanent)
- [ ] Composure Break (soft loss, respawn, sketch wipe)
- [ ] Archivist journal entry (before Delve 1 + after first ink)
- [ ] Forest ambient audio + wind + bloom hum
- [ ] Sprint (FOV widen, speed-line overlay)

> **Milestone:** A player can walk from Outpost, find the Colossus, sketch it, feel hunted on the return, ink it, and read the Archivist's note. The 5-8 minute loop is complete.

> **Kill test:** Hand this to a stranger. If they deliver the sketch and ask "is there another one?" — build the full game.

---

### Phase 3: Full Content (Days 10–14)

- [ ] Remaining 3 Primary Anomalies (Inverted Shrine, Breathing Wall, Memory Garden)
- [ ] Each anomaly's living detail (charms, breathing shader, suspended leaves)
- [ ] 3 Secondary Anomalies (Clockwork Sentinel, Drowned Bell, Child's Cairn)
- [ ] All 12 Bloom Lanterns (some extinguished for Delve 3+)
- [ ] Lantern relighting mechanic
- [ ] Full forest density across 16 sectors with async preload
- [ ] All lore fragments
- [ ] All Archivist journal entries (progress-keyed)
- [ ] Atmosphere presets per delve (Morning → Overcast → Evening → Dusk)
- [ ] Full save/load system
- [ ] 2-3 wildlife types (crows, butterflies, dragonflies)
- [ ] Distance LOD for large anomaly meshes

> **Milestone:** All 4 delves playable. Full game completable.

---

### Phase 4: Juice & Polish (Days 15–17)

- [ ] Full audio implementation (all 12 sounds)
- [ ] "What Was That?" rare event system
- [ ] Pencil animation canvas overlay during sketch
- [ ] Composure-driven audio distortion (>60%)
- [ ] Burden of Knowledge full audio suite (footsteps, whispers, paper)
- [ ] Title screen with fog particles and tolling bell
- [ ] Ending sequence (Gate Opens)
- [ ] Composure Break sequence (full)
- [ ] CSS animations on HUD elements (pulse, transitions)
- [ ] Ledger map polish (procedural pencil lines for scouted, ink fill for inked)

> **Milestone:** The game feels like an *experience*, not a prototype.

---

### Phase 5: Ship (Days 18–19)

- [ ] Performance profiling (`renderer.info.render.calls`, triangle count)
- [ ] Mobile render scale (0.75x on detected mobile)
- [ ] Touch control polish and gesture conflict testing
- [ ] Asset compression (Draco for GLB, optimize audio)
- [ ] Bundle size audit (< 5MB target)
- [ ] Cross-browser testing (Chrome, Safari, Firefox, mobile Chrome, mobile Safari)
- [ ] Deploy to static hosting

> **Milestone:** Smooth 60 FPS on mid-range phone. Game is live.

---

## Appendix A — Phase 0 Non-Scope (Strictly Forbidden Until Phase 2+)

To prevent scope creep, the following are **banned** from Phases 0–1:

- ❌ Anomaly geometry or sketch mechanic
- ❌ Composure system or any gameplay state
- ❌ Multiple audio tracks (prove visuals first)
- ❌ The Ledger map or any canvas UI
- ❌ Save/load system
- ❌ Lore text or narrative content
- ❌ Any Easter Egg POIs
- ❌ Wildlife or particle effects beyond ground mist

---

## Appendix B — Technical Constants

| Parameter | Value | Rationale |
|---|---|---|
| Target FPS | 60 | Mobile baseline |
| Render Scale (mobile) | 0.75 | Pixel fill relief |
| Draw Calls Budget | ≤ 40/frame | Three.js renderer.info |
| Triangle Budget | ≤ 60,000/frame | Mid-range mobile ceiling |
| InstancedMesh Groups | 5 (bamboo×2, pine, bloom, grass) | 1 draw call each |
| Fog Near/Far | 20 / 80 units | Hides distance, preserves detail |
| World Bend Strength | 3.5 (tunable) | Adjustable per platform |
| Asset Budget | 3.8MB glb + 0.8MB audio + 0.4MB sprites | Total ≤ 5MB |
| Logic Tick Rate | 20Hz | Decoupled from render |
| Palette Texture | 8×1 PNG, 3-step | 1 bind per material |
| Composure Drain (fog) | -1.5%/s | ~66s to break from full |
| Composure Drain (sketch) | -3.0%/s | ~33s theoretical max sketch |
| Composure Recovery (lantern) | +8.0%/s | ~12.5s full recovery |
| Sketch Duration | 3.0s | Core tension window |
| Bloom Lantern Radius | 4m | Safe zone size |
| Sector Size | 35m × 35m | 16 sectors = 140m × 140m world |

---

*Final Game Plan v2.0 — Ready for development.*
*Phase 0 begins now.*
