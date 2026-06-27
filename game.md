I actually think your constraints are what make this project interesting.

Most indie browser games start with **"What mechanics can we add?"**
This one should start with **"What feeling can we create within 5 MB?"**

Games like *Messenger* succeed because they're **atmosphere-first**. Technically they're very small, but psychologically they feel much larger than they are.

I'd treat this as designing a **"Playable Anime Landscape"** rather than a traditional game.

---

# Project Taisho Scout

### Browser Exploration Game

### Pre-Production Design Plan v0.1

---

# Design Pillars

Everything should support these four pillars.

### 1. Solitude

Player is almost always alone.

No NPC crowds.

No combat.

No dialogue spam.

Just environmental storytelling.

---

### 2. Discovery

Every minute the player notices something new.

Not necessarily gameplay.

Sometimes just scenery.

Sometimes lore.

Sometimes shortcuts.

---

### 3. Scale

The world should always feel much larger than it actually is.

This is achieved through:

* towering walls
* heavy fog
* impossible geometry
* hidden valleys
* curved terrain
* vertical landmarks

NOT through actual map size.

---

### 4. Movement

Movement itself must feel satisfying.

If walking isn't fun,

the game fails.

Movement is the primary gameplay.

---

# Technical Philosophy

Instead of building

```
Open World
```

build

```
Illusion of an Open World
```

The player should constantly think

> "I wonder what's behind that hill."

The answer is usually

another cleverly arranged hill.

---

# World Structure

Imagine a dinner plate.

Now slightly bend the edges upward.

```
          Giant Wall

     /----------------\

    /                  \

   |                    |

   |      Forest        |

   |                    |

    \                  /

     \________________/

```

The player is never able to see the edge.

Fog hides everything.

Curvature hides everything.

Large trees hide everything.

Result:

World feels infinite.

Actual playable diameter:

250–400 meters.

---

# Visual Language

Instead of realism:

Use

```
Simple Geometry

+

Stylized Lighting

+

Strong Color Palette
```

Example palette

Morning

```
Sky
#A8D8FF

Fog
#DCE9F7

Grass
#5E8750

Trees
#304A2A

Walls
#9D978C

Lantern
#FFD96A
```

No PBR.

No 4K textures.

Almost entirely flat colors.

---

# Camera Philosophy

Instead of FPS,

use

Third-person over-the-shoulder.

Reasons:

* player sees animation
* easier immersion
* easier exploration
* anime composition

Camera should lag slightly.

Tiny spring motion.

Feels cinematic almost free.

---

# Audio Philosophy

Audio should carry more emotion than graphics.

Examples

Forest

* distant wind
* birds
* bamboo tapping
* leaves

Near walls

* echoes
* ravens
* distant bells

Night

* insects
* frogs
* quiet ambience

Only 2–3 ambient layers at once.

---

# Gameplay Structure

Instead of levels:

Think of

```
Routes
```

Example

Village

↓

Forest

↓

Bridge

↓

Ruins

↓

Wall

↓

Shrine

↓

Village

Everything loops.

Like hiking trails.

---

# Session Length

Designed around

8–12 minute sessions.

Player logs in.

Gets one assignment.

Explores.

Returns.

Logs out.

---

# Progression

Avoid RPG systems.

Instead collect

---

## Memories

Small lore entries.

Sketches.

Old maps.

Journal pages.

Photographs.

---

## Landmarks

Player permanently unlocks

```
"I've discovered this place."
```

Not XP.

Not levels.

---

## Reputation

Courier reliability.

Villages trust you more.

Unlocks different routes.

---

# Mission Types

Keep them extremely lightweight.

---

### Courier

Deliver message.

---

### Survey

Reach marker.

Return.

---

### Light

Relight shrine lanterns.

---

### Track

Follow footprints.

---

### Photograph

Find scenic location.

---

### Recover

Retrieve forgotten package.

---

### Observe

Wait until sunset.

Watch event.

---

Every mission uses

Walking

Observation

Navigation

Nothing more.

---

# World Content Density

Instead of

```
1000 objects
```

Use

```
150 meaningful objects
```

Every object should tell a story.

Example

Broken bridge.

Why?

No explanation.

Player imagines.

---

# Environment Zones

Rather than biomes,

create emotional zones.

---

## Safe Village

Warm colors

Smoke

Music

Lanterns

---

## Bamboo Corridor

Dense

Wind

Limited visibility

---

## Wisteria Grove

Purple

Soft light

Peaceful

---

## Ancient Wall

Huge

Echoing

Almost empty

---

## Cliff Path

Fog below

Danger

Birds

---

## Forgotten Camp

Tents

Maps

Supplies

Nobody there

---

# Hidden Systems

Small systems create replayability.

Examples

---

Footprints disappear after rain.

---

Fog density changes daily.

---

Lanterns slowly extinguish over time.

---

Random crow sits somewhere different.

---

Wind changes grass direction.

---

Moon phase affects ambience.

---

None of these require expensive computation.

---

# Technical World Streaming

Never load the entire world.

Player radius

```
Visible

80m

Loaded

120m

```

Everything outside

becomes fog.

Eventually unloaded.

---

# Asset Budget

Characters

```
800–1200 triangles
```

Trees

```
80–200 triangles
```

Grass

```
6 triangles
```

Shrine

```
250 triangles
```

Lantern

```
40 triangles
```

Rock

```
50 triangles
```

Wall sections

```
300 triangles
```

Entire scene

Target

<100k visible triangles.

---

# Rendering Budget

Maximum

* one directional light
* hemisphere light
* baked vertex colors
* baked AO
* no shadow maps

Fake shadows

Simple circular blob beneath player.

Almost free.

---

# Animation Budget

Very limited.

Player

* idle
* walk
* jog
* examine

Crow

* flap
* perch

Grass

vertex shader

Trees

vertex shader

Lantern

slight sway

Done.

---

# UI Philosophy

Almost invisible.

No minimap.

No quest tracker.

Minimal HUD:

```
Compass

↓

Current objective

↓

Small satchel icon

↓

Time of day
```

Everything else lives in a notebook menu.

---

# Long-Term Expansion Ideas

The base architecture should support additional mechanics without changing the engine philosophy:

* Seasonal variations (snow, autumn leaves, spring blossoms) using palette swaps rather than new assets.
* Time-limited courier contracts that alter NPC placement and route choices.
* Cooperative asynchronous play, where another player's dropped satchel or handwritten marker can occasionally appear in your world.
* Procedurally generated side paths assembled from modular forest and wall segments.
* Rare atmospheric events (meteor shower, eclipse, dense storm fog) that temporarily reveal hidden landmarks.

---

# Suggested Development Roadmap

Instead of building the game feature-by-feature, build it in layers so that every milestone is playable.

| Phase                    | Goal                  | Deliverable                                                           |
| ------------------------ | --------------------- | --------------------------------------------------------------------- |
| **0. Foundation**        | Stable engine         | Vite + Three.js, camera, movement, asset loading, 60 FPS baseline     |
| **1. Feeling Test**      | Is walking enjoyable? | Small curved forest with fog, one destination, satisfying movement    |
| **2. Exploration**       | Reward curiosity      | 5–8 landmarks, journal entries, hidden paths                          |
| **3. Courier Loop**      | Core gameplay         | Mission generation, package delivery, simple NPC interactions         |
| **4. World Systems**     | Atmosphere            | Dynamic fog, day/night cycle, ambient audio, environmental events     |
| **5. Polish**            | Cohesion              | Cel shading, outlines, particle effects, UI refinement, optimization  |
| **6. Content Expansion** | Longevity             | Additional regions, collectibles, seasonal themes, more mission types |

## Technical Folder Structure

A modular structure keeps rendering, game logic, and content independent:

```text
src/
 ├── engine/
 │    ├── renderer/
 │    ├── shaders/
 │    ├── camera/
 │    ├── input/
 │    ├── audio/
 │    └── world/
 │
 ├── gameplay/
 │    ├── courier/
 │    ├── exploration/
 │    ├── journal/
 │    ├── missions/
 │    └── saves/
 │
 ├── content/
 │    ├── models/
 │    ├── textures/
 │    ├── audio/
 │    ├── maps/
 │    └── lore/
 │
 ├── ui/
 ├── utils/
 └── main.ts
```

---

## Overall Vision

The game shouldn't try to replicate the action of its inspirations. Instead, it should capture their emotional vocabulary: immense walls that inspire awe, misty forests that invite caution, forgotten relics that hint at unseen stories, and the quiet satisfaction of reaching a distant lantern before night falls. If players spend ten minutes wandering, pause on a cliff to watch fog roll through the trees, and leave thinking *"I wonder what's over that ridge next time,"* then the design has succeeded.
