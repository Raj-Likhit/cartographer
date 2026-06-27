# PROJECT "TAISHO SCOUT"
### Pre-Production Game Treatment — v0.1

> *"The walls have always been there. We only ever walk in their shadow."*

**Reference Anchor:** *Messenger* by Abeto (messenger.abeto.co) — a tiny curved planet, pure locomotion joy, no combat. We steal the spatial poetry and dress it in Taisho-era dread.

**Design Thesis:** The player must *feel* the weight of two anime worlds — the suffocating verticality of *colossal walls* and the beautiful, mist-soaked dread of *demon-haunted forests* — without ever swinging a weapon. Atmosphere over action. Every design decision must ask: *"Does this feel like walking through a painting?"*

---

## SECTION 1 — THE CORE LOOP: THREE OPTIONS FOR THE 10-MINUTE SESSION

The fundamental tension in a 10-minute browser game is **arrival anxiety**. The player needs to feel they are always moving toward something, with just enough resistance to make arrival satisfying. All three options below run on the same skeleton loop:

```
SPAWN → PERCEIVE WORLD → GET DIRECTIVE → NAVIGATE → RESOLVE → SMALL REWARD
         ↑___________________________Return or escalate_______________↑
```

---

### ⬡ OPTION A — "Kasugai Wings" (Crow Courier)
**Tagline:** *You can't fight the dark. You can only outrun it.*

The player controls a human courier — the ground counterpart of a Kasugai Crow — carrying sealed mission scrolls between isolated safe-zone shrines. The world is a segmented, curved plane (echoing Messenger's small-planet topology) with 5–8 shrine nodes visible on a minimal compass UI.

**The Loop Math:**
- Carry capacity: 1 scroll at a time.
- Distance between nodes: ~45–90 seconds of jogging.
- Day-to-dusk timer: ~8 minutes per run. Dark = bad (screen vignette tightens, ambient audio distorts). Not a game-over — just dread pressure.
- Delivery reward: A soft chime, a fragment of lore text on the sealed scroll's contents. World unlocks a new node.
- Session milestone: Deliver 3 scrolls → a new area of the map "lights up" through lit lanterns.

**Why It Works:** It's almost identical to Messenger's delivery loop, but the *scroll content* and the *creeping darkness timer* replace the need for any combat. The world is hostile through *atmosphere*, not enemies.

**Risk:** The courier fantasy might feel thin without meaningful navigation choices. Mitigate with: path splits, optional shortcut discovery, and one "false node" per session that has no scroll — just a discovery Easter Egg.

---

### ⬡ OPTION B — "Stranded Survey" (Out-of-Gas Scout)
**Tagline:** *The horse didn't make it. The map still needs filling.*

The player is a Survey Corps member on foot, deep inside a foggy forest with a broken ODM harness and a dead horse. Their only mission: place survey flags at pre-marked coordinate points before nightfall so that the next expedition won't fly blind.

**The Loop Math:**
- Map is a 2D overhead compass overlaid subtly on the 3D world (like a sonar ping).
- 6–10 survey points per session, each requiring the player to stand within a small radius for 3 seconds to "plant."
- Reveal mechanic: Planting a flag reveals a 30-unit fog bubble around it permanently, so the world becomes progressively less opaque as you complete the run.
- No enemies. Tension comes from a single mechanic: **"Tremor Events."** Every ~90 seconds, the ground shakes. If the player is mid-plant, the timer resets. Source of tremor: never shown. Sound design only.
- Session milestone: Full survey = animated "recon report" screen, hand-drawn map fills in.

**Why It Works:** The fog-clearing mechanic is mechanically satisfying AND serves as a technical alibi — we're hiding our draw distance while the player actively *wants* the fog to be there. The tremor events generate narrative dread (something *very large* is out there) without requiring a single enemy model or animation.

**Risk:** Potentially too passive. Mitigate by making survey points organically hidden — one is behind a waterfall, one requires climbing a low rocky shelf.

---

### ⬡ OPTION C — "Warden of the Ward" (Lantern-Keeper)
**Tagline:** *Wisteria keeps them back. Until the lanterns go out.*

The player is a keeper of the Wisteria Ward — a network of 9 ceremonial lanterns strung across a mountain valley that must all be lit before the sun dips below the ridge. Each lantern has gone out for a different reason. The player must collect the correct fuel type (wisteria oil, pine resin, rice-paper tinder) from scattered environmental nodes and bring it to each lantern.

**The Loop Math:**
- 3 lantern "types" × 3 fuel types = a light inventory-matching puzzle layered over navigation.
- Fuel nodes regenerate every ~3 minutes so latecomers aren't punished.
- The dusk timer is *visible and gorgeous* — the sky literally shifts from indigo-gold to deep violet in Three.js via a slow `Color.lerp()` on the scene background and directional light hue.
- Lighting the final lantern triggers a brief particle-burst (wisteria petals, baked into a sprite sheet) and a full-screen overlay of the valley fully lit — the "postcard" reward.
- Session milestone: Each fully-lit session unlocks a new "tale fragment" — 2-sentence lore entries collectible in a pause-menu scroll.

**Why It Works:** This is the most *cozy* option. It's Zelda torch-lighting meets Studio Ghibli atmosphere. The inventory-lite mechanic (3 fuel types) adds just enough cognition to prevent autopilot walking. The day-cycle is a visual timer that doubles as the world's main aesthetic driver.

**Risk:** Highest content requirements (3 fuel item models, 9 lantern models, sky gradient system). Mitigate by using vertex-colored low-poly assets for all three fuel types — they're visually distinct by *shape* (sphere, cylinder, flat square), not detailed texture.

---

### Design Verdict (for Section 5)
> **Option A (Crow Courier)** is the Day-1 prototype choice. It requires zero inventory systems, zero tremor scripting, and zero sky gradient pipelines. It is pure *walk-navigate-deliver* — the same proof of concept that makes Messenger compelling — dressed in our world. Options B and C are **expansion layers**, not competitors.

---

## SECTION 2 — WORLD TOPOLOGY & THE "BEND"

### The Conceptual Brief
We are building a world that feels like standing inside a woodblock print — compressed depth, massive negative space, and a horizon that shouldn't physically work but emotionally *does*. The two reference worlds each contribute one axis:

- **Attack on Titan** → Vertical axis. The walls are so tall they exceed the visible sky. They are *architectural fate*.
- **Demon Slayer** → Horizontal axis. The forest extends in every direction forever, dense and unknowable, threaded with wisteria and mist.

These two axes in a standard flat world would cancel each other out (you either look up or look outward). The **curved horizon** solves this: the world wraps upward at its edges, so the walls appear to *grow out of the world curvature itself* — they are not objects in front of you, they are the world's rim.

---

### Geometry: The Segment Plane

The playable terrain is a subdivided plane — **100×100 units, ~80×80 subdivisions** — with the following vertex shader displacement:

```glsl
// Vertex Shader: World Bend
float distFromCenter = length(position.xz) / 50.0; // normalized 0-1
float bend = pow(distFromCenter, 2.0) * uBendStrength; // ~3.0-5.0
vPosition.y -= bend;
```

This creates a shallow bowl effect when viewed from ground level: the horizon appears to *rise* rather than recede. Combined with fog, distant terrain disappears *upward into mist* rather than just cutting off — which reads to the eye as colossal scale, not engine limitation.

**The Wall Geometry:** 4 low-poly wall segments (each ~200 units tall, 10 units thick) are placed at the cardinal edges of the play area. They are **never reachable** — the gameplay is constrained to the inner 70 units. The walls use a vertex color gradient (dark grey at base → pale grey-white at peak) and have zero texture maps. Their tops disappear into `THREE.Fog`. The player cannot perceive where the wall ends because it simply *continues into mist*. This is our free infinite height illusion.

---

### The Fog Strategy: 3-Layer Deception

```
Layer 1 — Scene Fog (THREE.FogExp2): density ~0.018
   Purpose: Baseline atmospheric fade. Hides the hard draw-distance cutoff on terrain.

Layer 2 — Ground Mist (Particle Billboard Sprites):
   ~200 low-opacity circle billboards, pooled, Y-position 0-2 units.
   They drift slowly using a pre-computed sine-table (no perlin noise at runtime).
   Purpose: Sells the "demon forest floor" without volumetric rendering.

Layer 3 — Wall Veil (Fragment Shader Additive Overlay on Wall Geometry):
   The walls have a secondary UV channel mapped to a vertical gradient.
   Fragment shader adds fog-color tint that intensifies with height.
   vec3 foggedColor = mix(wallColor, fogColor, heightFactor);
   Purpose: Walls "dissolve" upward convincingly without alpha-blended billboards.
```

**Critical Trick:** The ground mist particles use `THREE.AdditiveBlending` and are pre-sorted once at load time. They never re-sort at runtime. The illusion of depth is created by their *density variation* (clustered near tree groups), not individual visibility.

---

### Forest Density: The LOD Illusion

The playable area is divided into a 7×7 grid of "cells." Each cell has a pre-computed density profile: dense, medium, or open. Trees/bamboo are `InstancedMesh` objects — one draw call per variant (bamboo tall, bamboo short, wisteria arch, pine trunk). A cell's instances are toggled visible/invisible when the player enters the adjacent cell. No true LOD system is needed because:

1. Far cells are inside `THREE.FogExp2` and visually invisible already.
2. Only the 9 cells (3×3 around player) are rendered with full instance visibility.
3. This keeps the rendered instance count under **~800 mesh instances** at any moment.

---

## SECTION 3 — THE "LOW-COST ANIME" VISUAL BUDGET: 4 TRICKS

All four techniques were selected on one criterion: **a mobile GPU running at 60 FPS must not feel them**. Each is a draw-call-neutral or draw-call-additive-of-one trick.

---

### TRICK 1 — Inverted-Hull Outlines
**Cost:** 1 extra draw call per outlined mesh. Zero fragment shader complexity.

```javascript
// For any mesh that needs an outline:
function addOutline(mesh, thickness = 0.03, color = 0x000000) {
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide, // The entire trick is here
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.multiplyScalar(1 + thickness);
  mesh.add(outline); // Parent to the original — moves with it free
}
```

Apply this to: the player character, shrine objects, lanterns, scroll pickups. The result is a clean black outline on every meaningful object that instantly reads as hand-drawn anime illustration. The `BackSide` rendering means only faces pointing *away* from the camera are drawn, producing the classic outline without any stencil buffer.

**Anime Reference Feel:** Every character in Demon Slayer has this outline. It is the single fastest shortcut from "3D game" to "3D anime."

---

### TRICK 2 — Quantized Toon Shading (Fragment Shader)
**Cost:** Replaces the standard `MeshLambertMaterial`. Same draw calls. ~8 extra ALU ops per fragment.

```glsl
// Fragment Shader: Cel Shade Step
uniform sampler2D uPaletteMap; // 8x1 pixel palette texture
uniform float uSteps;          // = 3.0

void main() {
  float NdotL = max(dot(vNormal, uLightDir), 0.0);
  float stepped = floor(NdotL * uSteps) / uSteps; // Quantize to N steps
  vec3 toonColor = texture2D(uPaletteMap, vec2(stepped, 0.5)).rgb;
  gl_FragColor = vec4(toonColor * vVertexColor, 1.0);
}
```

With 3 steps, lighting collapses into: **shadow tone / mid tone / highlight tone**. The palette texture is a 8×1 PNG baked from our art direction — e.g., deep indigo shadow, warm ochre mid, pale wisteria highlight. This is the trick that makes any low-poly mesh look like it was painted, not rendered.

**Pro move:** Add a 4th step threshold at NdotL ~0.95 as a "specular pop" — a thin bright line on high curvature edges that sells the "Tanjiro's cheek in firelight" look.

---

### TRICK 3 — Vertex-Painted Wind Sway
**Cost:** ~6 extra vertex shader ALU ops. Applied to all foliage via `InstancedMesh` so it's one shader change, not N draw calls.

```glsl
// Vertex Shader: Wind Sway
// Modeling convention: vertex color R channel = sway weight (0=root, 1=tip)
float swayWeight = vColor.r;
float windPhase = uTime * 1.4 + position.x * 0.3 + position.z * 0.7;
float sway = sin(windPhase) * 0.08 * swayWeight;
vec3 swayedPos = position;
swayedPos.x += sway;
swayedPos.z += sway * 0.3; // slight Z lean makes it feel 3D
gl_Position = projectionMatrix * modelViewMatrix * vec4(swayedPos, 1.0);
```

The modeling rule: every bamboo/grass/wisteria vine asset has its base vertices painted black (R=0) and its tips painted white (R=1). The vertex shader uses this as a mask. Roots never move. Tips sway gracefully. This single shader applied to ~800 foliage instances costs less than one point light in a standard scene.

**Result:** A still forest scene becomes alive. With fog layered on top, you achieve the Demon Slayer "infinite rustling forest at 3am" feeling for approximately 0.03ms of GPU time.

---

### TRICK 4 — 2D Screen-Space Speed Lines (Sprint Overlay)
**Cost:** 1 full-screen quad draw call. Triggered only during sprint. Zero 3D geometry cost.

A pre-baked 512×512 PNG of radial speed lines (white lines on transparent background, pointing inward from edges to center) is stored as a `THREE.PlaneGeometry` rendered on an orthographic camera layer *over* the main 3D scene.

```javascript
// Speed line overlay on OrthographicCamera (renderOrder = 999)
sprintOverlay.material.opacity = THREE.MathUtils.lerp(
  sprintOverlay.material.opacity,
  isSprinting ? 0.35 : 0.0,
  delta * 8.0 // Fast fade in, instant feel
);
```

**Bonus variant:** A second sprite sheet (4 frames of concentric expanding circles) plays on "delivery success" as an impact flash — the anime *ドン* visual effect. Loop 2 times, 80ms per frame. This costs one sprite swap and takes 160ms total. Players will feel it as cinematic punctuation.

---

## SECTION 4 — THE EASTER EGG DISCOVERY LEDGER: 7 ENVIRONMENTAL NARRATIVE POINTS

All 7 are pure geometry and baked vertex colors — no texture maps, no animated characters, no copyrighted iconography. Each rewards lore knowledge without gatekeeping newcomers.

---

### 📍 POI-01: "The Cleaved Boulder"
*A granite boulder the size of a small house sits in a sunlit clearing, split with surgical precision from crown to base. The two halves are only 4 feet apart. The cut face is impossibly smooth — like glass, not like fracture. A rusted short-blade, bent at 45° impact angle, is half-embedded in the ground nearby.*

**Tech:** Two `BufferGeometry` halves of a sphere, slightly separated. Vertex color: warm grey stone, with a white specular line on the cut face to sell the precision. Ground displacement from the blade impact = a pushed-plane deformation at the base.

**Reward:** Players who know the reference will stop, look around, and say the character's name out loud to themselves.

---

### 📍 POI-02: "The Cape on the Branch"
*High on a bamboo stalk — about 4 meters up, unreachable — a green fabric cape hangs, shredded at the hem. It billows in the wind shader. The hood is pulled forward as if still occupied. Below it, deep parallel gouges in the bamboo stalks suggest a rapid controlled descent.*

**Tech:** A flat-shaded ribbon mesh with vertex-paint wind sway enabled. The "gouges" are simply negative space notches in the nearby bamboo `InstancedMesh` variants — a separate instance set labelled `bamboo_marked`.

**Reward:** Dual reference. The cape reads as Scout Regiment. The descent gouges imply ODM. Fans understand what passed through here moments ago.

---

### 📍 POI-03: "The Humming Basement"
*A small wooden hatch set into a hillside, flush with the ground, secured with three padlocks. Moss has grown around its edges — it has been sealed for years. If the player stands within 2 units and stops moving, the ambient audio shifts to include a low, rhythmic thrum from below. "SEALED BY ORDER. WELFARE OF THE VILLAGE." carved above it in formal kanji-style placeholder glyphs.*

**Tech:** A proximity audio trigger using the `AudioListener` / `PositionalAudio` API. A looping ~0.5Hz sine-wave pulse at 80Hz, panned to 3D space. The hatch itself is 4 quads. The padlocks are 3 scaled `BoxGeometry` objects in grey vertex color.

**Reward:** Fans of Tanjiro's backstory will approach expecting flame. They'll find silence and a hum. The absence of the expected reference *is* the reference.

---

### 📍 POI-04: "The Three Graves"
*A hillside clearing with three low wooden grave markers, hand-carved. No names — only numbers: **3**, **67**, and **12**. Wildflowers have been arranged around each with obvious care. The soil is recently turned on the rightmost grave — today's. A soldier's single boot sits beside it, polished.*

**Tech:** Three `BoxGeometry` planks with roughed vertex colors. The flowers are 5-polygon asterisk meshes with color-vertex petal coloring (white/pale pink). The boot is a single low-poly shape, dark leather vertex color.

**Reward:** AoT fans will calculate these as Survey Corps casualty rates. Newcomers see a quiet, sad memorial and feel the weight of loss without needing the reference.

---

### 📍 POI-05: "The Single Footprint"
*Pressed 60cm deep into the soft earth of a riverbank: one enormous footprint. Human in shape but 3 meters across. No second footprint within the visible fog radius. The soil displacement suggests whatever made it was moving at tremendous speed — the back half of the print is deeper than the toe.*

**Tech:** Terrain deformation — a custom `heightfield` dip in the terrain geometry at this coordinate, pre-baked. Not runtime physics. The surrounding mud-splash is vertex-painted darker radial splatters.

**Reward:** The implication of scale is more terrifying than any model could be. The *second print being outside fog radius* is the detail that earns the reaction. Players will turn slowly in a full circle, looking.

---

### 📍 POI-06: "The Wrong Map"
*A child's cloth knapsack has been set down neatly against a tree root, alongside a hand-crafted butterfly net. Inside the open flap of the knapsack is a hand-drawn map — beautifully detailed, clearly made with care — of the surrounding forest. The map is wrong. Every major path is shifted 90 degrees. The shrine it marks as north is actually west. It is useless, but cherished. A small note: "I know the way now."*

**Tech:** The map is a single quad with a custom hand-drawn texture (256×256 PNG, our only texture exception for POIs) — this is one of our 5MB budget's intentional luxury spends. The net is 3 bent cylinder segments. The knapsack is a ~20 poly cube.

**Reward:** This POI rewards players who stop, inspect, and think. The note "I know the way now" is a character epitaph. Players can choose what it means.

---

### 📍 POI-07: "The Shrine Offering"
*A small roadside shrine — not maintained by the Ward, unofficial and personal — has been kept obsessively tidy. Two sake cups, full. A single Hanafuda playing card (the Pine card, January) pinned upright against the shrine post. And resting on the altar cloth: a pair of small triangular earrings, one black, one orange, laid side by side with obvious deliberate care. No dust. Someone visits regularly.*

**Tech:** The earrings are two `TetrahedronGeometry` objects, scaled flat, with vertex color. The Hanafuda card is a 2-quad mesh with a procedural pattern (concentric arcs, vertex-colored in green/gold). The sake cups are 8-poly cylinders.

**Reward:** This one earns a reaction in anime communities within milliseconds of a screenshot. The geometry does the work. No IP infringement — geometric earrings are not a trademark. The *arrangement* tells the story.

---

## SECTION 5 — THE DAY-1 PROTOTYPE SCOPE: UGLY DUCKLING TEST

### Selected Loop: Option A — Crow Courier
Reason: Requires zero inventory systems, zero UI complexity beyond a compass, and zero authored enemy behavior. The core question it answers — *"Is walking around this world fun?"* — is answered by just three systems.

---

### The Brutal Minimum: 3 Things to Code in Phase 1

---

#### PHASE 1 — THING 1: "The Bend Walk"
**What it proves:** The world's topology is the game's identity. If walking doesn't feel magical, nothing else matters.

**Exactly what to build:**
- A `PlaneGeometry(100, 100, 64, 64)` with the quadratic bend vertex shader applied.
- A `THREE.FogExp2` scene fog, density `0.02`, colour `#c8b8a0` (warm mist, not horror-grey).
- A `CharacterController` — a capsule collider (custom raycast-down foot-check, no physics library), WASD movement, mouse-look.
- **Nothing else.** No trees. No shrines. No UI. Just the curved ground and fog.

**Test question:** *Does it feel like standing inside a painting?* If yes, proceed. If it feels like an empty Three.js demo, fix the fog color and the bend strength before writing a single line of gameplay.

**Time budget:** 1 day.

---

#### PHASE 1 — THING 2: "One Delivery"
**What it proves:** The courier loop produces a feeling of arrival, not just locomotion.

**Exactly what to build:**
- 2 shrine nodes: `ShrineA` (origin) and `ShrineB` (~60 units away, inside fog).
- A scroll pickup: a `CylinderGeometry` with inverted-hull outline, collectable on overlap.
- A delivery zone: a 3-unit radius trigger sphere at `ShrineB`. On enter + carrying scroll → play chime audio + display lore fragment text (hardcoded string, no data system yet).
- A `CompassUI` — a single `<div>` in HTML overlay, showing an arrow pointing toward the active shrine. One DOM element. No canvas UI.

**Test question:** *Does arriving at ShrineB with a scroll feel rewarding?* The chime and lore text must make the player want to do it again. If the delivery "lands" emotionally, the session loop will work.

**Time budget:** 1 day.

---

#### PHASE 1 — THING 3: "One Anime Moment"
**What it proves:** The visual identity is distinct and recognizable — not another grey Three.js scene.

**Exactly what to build:**
- Apply **Inverted-Hull Outline** (Trick 1) to the scroll pickup and both shrine objects.
- Add **3 bamboo InstancedMesh clusters** (20 instances each) with the **wind sway shader** (Trick 3) running.
- Set the directional light to warm amber (`#f5c842`) at a low angle (sunrise/sunset feel permanently).
- Swap the background clear color to the soft indigo-blue of a pre-dawn sky (`#2d2a4a`).

**Test question:** *Does a screenshot of this scene look like it belongs in a Taisho-era anime?* Share it. If the first response is "wait is this a Three.js project?" the visual identity is working. If the first response is "is this Unity?", fail state — add more toon stepping.

**Time budget:** Half a day.

---

### Phase 1 Combined Test Session: The "10-Minute Stranger Test"
Hand the Phase 1 build (no instructions) to someone who has never seen it.

**If they:**
- Walk toward the second shrine unprompted → navigation clarity works ✓
- Pick up the scroll without being told → affordance works ✓
- Say *anything* about the visual atmosphere before the gameplay → art direction works ✓
- Deliver the scroll and immediately ask "is there another one?" → loop hook works ✓

If all four pass: **build the full game.** If any fail: fix it before touching content.

---

### Phase 1 Non-Scope (Strictly Forbidden in Week 1)
To prevent scope creep, the following are explicitly banned from Phase 1:

- ❌ Day/night cycle (atmosphere must work in one fixed lighting state first)
- ❌ Multiple scroll deliveries or progression state (prove one loop, not the whole system)
- ❌ Sound design beyond 1 delivery chime (audio is a polish layer, not a proof layer)
- ❌ Mobile controls or UI (desktop keyboard first; mobile is Phase 2)
- ❌ Any Easter Egg POIs (content is a distraction from proving locomotion feels good)
- ❌ The Toon Shader or Speed Lines (Inverted-Hull outline alone is sufficient for the visual identity test)

---

## APPENDIX A — TECHNICAL CONSTANTS REFERENCE

| Parameter | Value | Rationale |
|---|---|---|
| Target FPS | 60 (locked via `renderer.setAnimationLoop`) | Mobile baseline |
| Render Scale | `0.75` on mobile (detected via `navigator.userAgent`) | Pixel fill rate relief |
| Draw Calls Budget | ≤ 40 per frame | Three.js `renderer.info.render.calls` |
| Triangle Budget | ≤ 60,000 per frame | Mid-range mobile GPU ceiling |
| InstancedMesh Groups | 4 (bamboo_tall, bamboo_short, pine, wisteria) | 1 draw call each |
| Fog Near / Far | 20 / 80 units | Hides draw distance, preserves near-field detail |
| World Bend Strength | 3.5 (adjustable via `dat.GUI` in dev) | Tune to platform viewport height |
| Asset Payload Budget | 3.8MB glb (Draco) + 0.8MB audio + 0.4MB sprites | Total ≤ 5MB |
| Game Logic Tick Rate | 20Hz (decoupled from render via `setInterval`) | Physics-lite, state-clean |
| Palette Texture | 8×1 PNG, 3-step toon ramp | 1 bind per material type |

---

## APPENDIX B — RECOMMENDED DEVELOPMENT STACK

```
vite + typescript + three.js@latest
├── /src
│   ├── /core          — GameLoop.ts, InputManager.ts, ObjectPool.ts
│   ├── /world         — Terrain.ts, FogSystem.ts, InstancedForest.ts
│   ├── /player        — CharacterController.ts, Inventory.ts
│   ├── /shaders       — bend.vert, toon.frag, sway.vert, outline.vert
│   ├── /ui            — CompassHUD.ts, LoreDisplay.ts
│   └── /content       — shrines.json, scrolls.json, pois.json
├── /assets
│   ├── /models        — shrine_a.glb, scroll.glb, bamboo.glb (Draco)
│   └── /audio         — chime_delivery.ogg, ambient_forest.ogg
└── vite.config.ts     — assetsInlineLimit: 0, build.target: 'es2020'
```

**Key package versions to pin:**
- `three@0.165.0` — last stable before WebGPU migration complexity
- `@dimforge/rapier3d-compat@0.12.0` — *install but do not use in Phase 1*
- `draco3d@1.5.7` — Draco compression for GLB assets

---

*Treatment v0.1 — Working Document. Not for external distribution.*
*Next milestone: Phase 1 prototype build — target 72 hours from greenlight.*
