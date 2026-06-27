# GAME DESIGN DOCUMENT: GAMEPLAY SPECIFICATION
**Project:** Taisho Scout (Option B: Cartographer)  
**Document Type:** Systems & Loop Architecture  
**Target Platform:** Mobile / Desktop Browser (Three.js + Vite)  

---

## 1. THE PLAYER FANTASY
You are a civilian Cartographer-Initiate attached to the Survey Regiment. Fifty years ago, the Northern Wall breached; the valley below was flooded with a creeping, purple Taisho Miasma and sealed off. Your job is not to slay what is inside the fog—**your job is to document it and get out alive.** 

The gameplay relies on a psychological trade-off: *To map the world, you must stand completely still and look at things that might kill you.*

---

## 2. THE PLAYER STATE (LOW-MEMORY VARIABLES)

The player object requires zero rigid-body physics. It is tracked via 5 primitive properties:

```typescript
interface PlayerState {
  position: Vector3;       // X, Y, Z coordinates
  rotation: number;        // Facing angle (radians)
  exposure: number;        // 0.0 to 100.0 (The Miasma Meter)
  isSketching: boolean;    // Locks movement when true
  sketchesSecured: number; // 0 to 4 (Win condition tracker)
}


The "Exposure" Hazard (Our non-combat health bar)The Miasma fills the valley. When outside a Safe Zone, exposure ticks up at +1.5% per second.If exposure reaches 100%, the player suffers Miasmic Shock: the screen cuts to pitch black, a wet thud plays, and the player respawns at Outpost Zero with all un-inked sketches wiped.Mitigation: Scattered in the fog are glowing Wisteria Lanterns. Standing within a 4-meter radius of a lit lantern pauses the exposure tick and drains it at -8.0% per second.3. THE CORE LOOP (THE 8-MINUTE EXPEDITION) [ OUTPOST ZERO ] ──(Walk North)──> [ THE MIST ] ──(Locate POI)──> [ THE SKETCH ]
        ▲                                                                │
        │                                                         (Hold Space: 3s)
        │                                                                ▼
   (Secure Data) <──(Survive Transit) <──[ ESCAPE ] <───(Beep! Sector Mapped)
The Briefing: Player spawns at Outpost Zero (Bottom of the map). They open their Ledger (Key: M or UI Button). They see a blank $4 \times 4$ grid. Four random cells contain a red question mark ?.The Delve: Player steps past the Wisteria gates into the fog. The DOM compass ribbon at the top of the screen guides their heading. Audio cues (wind, distant metallic grinding) grow louder as they near a target.The Discovery: Player locates a 3D Point of Interest (e.g., The Petrified Titan Hand). A lightweight HTML UI prompt appears: [ HOLD SPACE TO SKETCH ].The Tension Event (The Sketch): Player holds Space.Movement is locked to 0.Three.js Camera Field of View (FOV) lerps from 60 down to 42 (a dramatic cinematic zoom).The Risk: While sketching, the Miasma exposure tick doubles to +3.0% per second.The Terror: A 2D HTML Canvas overlay plays a pencil-scratching animation. A low, terrifying sub-bass growl begins playing in the Web Audio API, panning toward the player's headset coordinates.The Capture: At 3.0 seconds held, a retro camera shutter CLACK plays. The FOV snaps back to 60. The prompt reads: [ ANOMALY CAPTURED. RETURN TO OUTPOST TO INK. ]The Extraction: Player must now navigate back to Outpost Zero blindly through the fog before their exposure meter caps out.4. THE 4x4 GRID LOGIC (ZERO MEMORY CARTOGRAPHY)We do not generate a real-time minimap. The map is a static 2D HTML Canvas representing a $4 \times 4$ array (16 sectors total). Each sector represents a $35m \times 35m$ chunk of our Three.js world.       NORTH WALL (Y = -140m)
  ┌─────┬─────┬─────┬─────┐
  │ [0] │ [1] │ [2] │ [3] │
  ├─────┼─────┼─────┼─────┤
  │ [4] │ [5] │ [6] │ [7] │
  ├─────┼─────┼─────┼─────┤
  │ [8] │ [9] │[10] │[11] │
  ├─────┼─────┼─────┼─────┤
  │[12] │[13] │[14] │[15] │  <-- Outpost Zero resides in Sector [13]
  └─────┴─────┴─────┴─────┘
       SOUTH GATE (Y = 0m)
The State ArrayTypeScripttype SectorStatus = 'unexplored' | 'scouted' | 'inked';
const WorldMap: SectorStatus[] = new Array(16).fill('unexplored');
unexplored: Rendered as rough, yellowed Taisho parchment paper.scouted (Player completed a 3-second sketch inside this sector): Rendered with rough pencil outlines of the terrain. Crucial: If the player dies to Exposure right now, any scouted sectors revert to unexplored.inked (Player carried a scouted status back to Outpost Zero): The sector fills with rich, black Ukiyo-e woodblock ink. Permanently saved to browser localStorage.5. UI / UX LAYOUT (THE DOM OVERLAY)To keep Three.js running at 60 FPS, 100% of the User Interface exists in standard HTML/CSS layered over the canvas via position: absolute; z-index: 10;.Top Center: A 280px wide Compass Ribbon. Just a scrolling CSS flexbox of degrees (N . . . 45 . . . E).Bottom Center: The Miasma Gauge. A slender, calligraphy-brush styled horizontal bar.0% - 50%: Soft Sage Green.51% - 80%: Warning Ochre Yellow (CSS pulse animation begins).81% - 100%: Screaming Crimson Red (Screen edges gain a CSS vignette).Bottom Right: A retro Journal Icon showing [ 2 / 4 Inked ]. Clicking it pauses the game tick and opens the full-screen $4 \times 4$ Canvas Map.6. WIN / LOSS CONDITIONSThe Win State: The moment WorldMap contains 4 permanently inked Primary Anomaly sectors, returning to Outpost Zero triggers the Gate Unlocked sequence. The massive northern concrete doors groan open in the distance. A 2D text epilogue scrolls over the screen.The Soft Loss: Hitting 100% exposure. Player wakes up at the Outpost. A text box reads: "The recovery team dragged you out of the bamboo. Your sketchbook was ruined in the mud."7. THE "JUICE" CHECKLIST (HOW IT SENSES LIKE ANIME)When coding the prototype, developers must enforce these 4 sensory rules:The Audio Pan: When holding Space to sketch an anomaly, the game must read the camera's lookAt vector. If the anomaly is to the player's left, the pencil-scratching sound must play 80% in the left ear.The "Speedline" Sprint: When holding Shift, the FOV widens from 60 to 68, and a transparent CSS overlay of 2D white action lines fades to opacity: 0.6.The Lantern Relief: The moment a player steps into a Wisteria Lantern's safe radius, the Web Audio API must trigger a long, heavy, human exhale sound (*haaaaaaah*), and the UI vignette must instantly dissolve.The "Wit Studio" Freeze: When a sketch finishes at 3.0 seconds, pause the Three.js render loop for 120 milliseconds (a classic anime 3-frame hit stop) before triggering the camera shutter sound.

***

### Designer's Note for your next step:

Look closely at Section 4. Because the world is broken into a strict 16-cell array, **you can design this game on a piece of graph paper tonight.** 

Before you ask an AI to code a single line of Three.js, draw a 4x4 grid on a napkin. Put the base at `[13]`. Put a giant stone hand at `[2]`. Trace a walking path with your finger that forces the player to walk *around* a mountain at `[6]` to get to it. Once that napkin map feels fun to trace, your code will work on the first compile.

<FollowUp label="Want to generate the actual starter code based on this spec?" query="Let's write Step 1 of the code. Generate the Vite project creation commands, the index.html with the CSS DOM overlay, and the basic Three.js main.ts featuring the player capsule and the Exposure Meter logic."/>