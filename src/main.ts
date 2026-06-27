/**
 * Cartographer of the Outer Breach — Main Entry Point
 *
 * Wires every system together. The game starts when the player
 * clicks "ENTER THE FOG", which unlocks AudioContext + WakeLock.
 */
import './style.css';
import * as THREE from 'three';
import { GAME } from './types';

// Core
import { GameLoop } from './core/GameLoop';
import { InputManager } from './core/InputManager';
import { AudioManager } from './core/AudioManager';
import { SaveManager } from './core/SaveManager';
import { WakeLockManager } from './core/WakeLock';
import { EntityRegistry } from './core/EntityRegistry';

// World
import { Terrain } from './world/Terrain';
import { FogSystem } from './world/FogSystem';
import { Forest } from './world/Forest';
import { Walls } from './world/Walls';
import { LanternSystem } from './world/Lanterns';
import { AnomalySystem } from './world/Anomalies';
import { WildlifeSystem } from './world/Wildlife';
import { SectorGrid } from './world/SectorGrid';
import { AtmosphereManager } from './world/AtmospherePresets';
import { AnimeBackdrop } from './world/AnimeBackdrop';
import { ImmersiveDetails } from './world/ImmersiveDetails';

// Player
import { FirstPersonController } from './player/FirstPersonController';
import { PlayerAvatar } from './player/PlayerAvatar';
import { ComposureSystem } from './player/ComposureSystem';
import { SketchSystem } from './player/SketchSystem';
import { TouchControls } from './player/TouchControls';

// Events
import { WhatWasThatSystem } from './events/WhatWasThat';
import { HallucinationSystem } from './events/HallucinationSystem';

// UI
import { CompassHUD } from './ui/CompassHUD';
import { ComposureBar } from './ui/ComposureBar';
import { SketchPrompt } from './ui/SketchPrompt';
import { LedgerMap } from './ui/LedgerMap';
import { LoreDisplay } from './ui/LoreDisplay';
import { TitleScreen } from './ui/TitleScreen';
import type { TitleSettings } from './ui/TitleScreen';

// Content
import { ATMOSPHERE_PRESETS, DELVE_ATMOSPHERE } from './content/atmospheres';

// Post-processing
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import postprocessFrag from './shaders/postprocess.frag?raw';

const SETTINGS_KEY = 'outer-breach-settings';
const HORROR_LEVELS = [0.55, 1, 1.35] as const;

// ═══════════════════════════════════════════════════════════
// THREE.JS SETUP
// ═══════════════════════════════════════════════════════════
const container = document.getElementById('game-container')!;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2d2a4a);

const camera = new THREE.PerspectiveCamera(
  GAME.FOV_DEFAULT,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
  stencil: false,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const isLikelyMobile = () =>
  window.matchMedia('(pointer: coarse)').matches ||
  Math.min(window.innerWidth, window.innerHeight) <= 760;
const maxPixelRatio = () => isLikelyMobile() ? 1.25 : 1.75;
let currentPixelRatio = Math.min(window.devicePixelRatio, maxPixelRatio());
renderer.setPixelRatio(currentPixelRatio);

// ── Post-processing setup ──────────────────────────────
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.32,  // strength
  0.4,   // radius
  0.88   // threshold
);
composer.addPass(bloomPass);

const postprocessPass = new ShaderPass({
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: postprocessFrag,
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uComposure: { value: 100 },
    uVignetteIntensity: { value: 0 },
    uVignetteColor: { value: new THREE.Color(0.1, 0.08, 0.05) },
  },
});
composer.addPass(postprocessPass);

// ── Resize handler ─────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  currentPixelRatio = Math.min(currentPixelRatio, window.devicePixelRatio, maxPixelRatio());
  renderer.setPixelRatio(currentPixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// ═══════════════════════════════════════════════════════════
// SYSTEM INSTANTIATION
// ═══════════════════════════════════════════════════════════
const registry = new EntityRegistry();
const input = new InputManager();
const audio = new AudioManager();
audio.register('void_ambience', { generated: 'void_ambience', loop: true, volume: 0.2 });
audio.register('animal_rustle', { generated: 'animal_rustle', spatial: true, volume: 0.35, refDistance: 2, maxDistance: 16 });
audio.register('whisper', { generated: 'whisper', spatial: true, volume: 0.25, refDistance: 3, maxDistance: 26 });
audio.register('phantom_footsteps', { generated: 'phantom_footsteps', spatial: true, volume: 0.45, refDistance: 2, maxDistance: 22 });
audio.register('composure_break', { generated: 'composure_break', volume: 0.5 });
const saveManager = new SaveManager();
const wakeLock = new WakeLockManager();
const gameLoop = new GameLoop(GAME.LOGIC_TICK_MS);
const sectorGrid = new SectorGrid();

// World
const terrain = new Terrain(scene);
const fogSystem = new FogSystem(scene);
const forest = new Forest(scene);
const walls = new Walls(scene);
const lanterns = new LanternSystem(scene, registry);
const anomalies = new AnomalySystem(scene, registry);
const wildlife = new WildlifeSystem(scene, audio);
const animeBackdrop = new AnimeBackdrop(scene);
const immersiveDetails = new ImmersiveDetails(scene);
const atmosphere = new AtmosphereManager(scene, fogSystem);
const whatWasThat = new WhatWasThatSystem(scene, audio);
const hallucinations = new HallucinationSystem(scene, audio);

// Player
const controller = new FirstPersonController(camera, input);
const playerAvatar = new PlayerAvatar(scene);
const composure = new ComposureSystem();
const sketchSystem = new SketchSystem(input);

// Touch (mobile)
const touchControls = new TouchControls(renderer.domElement, input);

// UI
const compassHUD = new CompassHUD();
const composureBar = new ComposureBar();
const sketchPrompt = new SketchPrompt();
const ledgerMap = new LedgerMap();
const loreDisplay = new LoreDisplay();

let activeSettings: TitleSettings | null = null;
let syncPauseControls: (settings: TitleSettings) => void = () => undefined;

const applySettings = (settings: TitleSettings) => {
  activeSettings = { ...settings };
  audio.setMasterVolume(settings.masterVolume);
  controller.setLookSensitivityScale(settings.lookSensitivity);
  hallucinations.setOptions({
    intensityScale: settings.horrorIntensity,
    reducedMotion: settings.reducedMotion,
  });
  syncPauseControls(settings);
};

const persistSettings = (settings: TitleSettings) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

const syncHorrorButtons = (buttons: HTMLButtonElement[], intensity: number) => {
  let nearest = 1;
  HORROR_LEVELS.forEach((value, index) => {
    const bestDist = Math.abs(HORROR_LEVELS[nearest] - intensity);
    const nextDist = Math.abs(value - intensity);
    if (nextDist < bestDist) nearest = index;
  });

  for (const button of buttons) {
    button.classList.toggle('active', Number(button.dataset.horrorLevel) === nearest);
  }
};

// ═══════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════
let gameTime = 0;
let currentDelve = 1;
let isCarryingSketch = false;
let inkedAnomalies: string[] = [];
let justBroke = false;
let frameSampleTime = 0;
let frameSampleCount = 0;
let frameSampleTotal = 0;
let isPaused = false;
let gameStarted = false;
const hud = document.getElementById('hud')!;
const inkCount = document.getElementById('ink-count')!;
const viewToggle = document.getElementById('view-toggle') as HTMLButtonElement;
const pauseButton = document.getElementById('pause-button') as HTMLButtonElement;
const pauseMenu = document.getElementById('pause-menu') as HTMLDivElement;
const resumeButton = document.getElementById('resume-button') as HTMLButtonElement;

const updateViewToggle = () => {
  const target = controller.getViewMode() === 'third' ? 'first' : 'third';
  const iconClass = target === 'first' ? 'fpv-icon' : 'tpv-icon';
  const label = target === 'first' ? 'FPV' : 'TPV';
  const readableTarget = target === 'first' ? 'first-person' : 'third-person';
  viewToggle.setAttribute('aria-label', `Switch to ${readableTarget} view`);
  viewToggle.innerHTML = `
    <span class="camera-mode-icon ${iconClass}" aria-hidden="true"></span>
    <span class="camera-mode-label">${label}</span>
  `;
};

viewToggle.addEventListener('click', () => {
  controller.toggleViewMode();
  updateViewToggle();
});
updateViewToggle();

const openPauseMenu = () => {
  if (isPaused || !gameStarted) return;
  if (ledgerMap.isOpen) ledgerMap.close();
  isPaused = true;
  input.exitLock();
  if (activeSettings) syncPauseControls(activeSettings);
  pauseMenu.classList.remove('hidden');
  pauseMenu.classList.add('active');
  pauseButton.classList.add('active');
};

const closePauseMenu = () => {
  if (!isPaused) return;
  isPaused = false;
  pauseMenu.classList.add('hidden');
  pauseMenu.classList.remove('active');
  pauseButton.classList.remove('active');
};

pauseButton.addEventListener('click', () => {
  if (isPaused) closePauseMenu();
  else openPauseMenu();
});
resumeButton.addEventListener('click', closePauseMenu);

window.addEventListener('keydown', (event) => {
  if (event.code !== 'Escape' || !gameStarted || ledgerMap.isOpen) return;
  if (isPaused) closePauseMenu();
  else openPauseMenu();
}, { capture: true });

// ── Load save data ─────────────────────────────────────
const bindPauseSettings = (initialSettings: TitleSettings) => {
  const volume = document.getElementById('pause-setting-volume') as HTMLInputElement;
  const horror = document.getElementById('pause-setting-horror') as HTMLDivElement;
  const horrorButtons = [...horror.querySelectorAll<HTMLButtonElement>('[data-horror-level]')];
  const look = document.getElementById('pause-setting-look') as HTMLInputElement;
  const reduced = document.getElementById('pause-setting-reduced-motion') as HTMLInputElement;
  let settings = { ...(activeSettings ?? initialSettings) };

  const syncControls = (nextSettings: TitleSettings) => {
    settings = { ...nextSettings };
    volume.value = String(Math.round(settings.masterVolume * 100));
    look.value = String(Math.round(settings.lookSensitivity * 100));
    reduced.checked = settings.reducedMotion;
    syncHorrorButtons(horrorButtons, settings.horrorIntensity);
  };

  const commitSettings = () => {
    settings = {
      ...settings,
      masterVolume: Number(volume.value) / 100,
      lookSensitivity: Number(look.value) / 100,
      reducedMotion: reduced.checked,
    };
    persistSettings(settings);
    applySettings(settings);
  };

  for (const button of horrorButtons) {
    button.addEventListener('click', () => {
      const level = Number(button.dataset.horrorLevel ?? 1);
      settings = {
        ...settings,
        horrorIntensity: HORROR_LEVELS[level] ?? 1,
      };
      persistSettings(settings);
      applySettings(settings);
    });
  }

  volume.addEventListener('input', commitSettings);
  look.addEventListener('input', commitSettings);
  reduced.addEventListener('change', commitSettings);
  syncPauseControls = syncControls;
  syncControls(settings);
};

const saved = saveManager.load();
if (saved) {
  sectorGrid.restoreInked(saved.inkedSectors);
  inkedAnomalies = saved.discoveredAnomalies;
  currentDelve = Math.min(4, inkedAnomalies.length + 1);
  // Mark saved anomalies as already sketched
  for (const id of inkedAnomalies) {
    const entity = registry.get(id);
    if (entity) entity.data['sketched'] = true;
  }
}

// ═══════════════════════════════════════════════════════════
// GAME LOGIC (20 Hz)
// ═══════════════════════════════════════════════════════════
gameLoop.onLogic((dt) => {
  if (isPaused) {
    input.update();
    return;
  }

  if (input.justPressed('map')) {
    ledgerMap.toggle();
    if (ledgerMap.isOpen) {
      ledgerMap.refresh(sectorGrid.sectorStatus, inkedAnomalies, justBroke);
    }
  }

  if (ledgerMap.isOpen) {
    input.update();
    return; // Pause world simulation when the ledger is open.
  }

  // ── Player movement ──────────────────────────────────
  const canMove = !sketchSystem.isActive && !composure.didBreak();
  controller.update(dt, canMove);
  touchControls.setSprintState(
    controller.getSprintEnergy(),
    controller.getSprintCooldownPercent()
  );

  const playerPos = controller.position;

  // ── Safe zone check ──────────────────────────────────
  const inSafe = lanterns.isInSafeZone(playerPos) ||
                 lanterns.isInOutpostZone(playerPos);

  // ── Composure ────────────────────────────────────────
  composure.tick(dt, inSafe, sketchSystem.isActive);

  // ── Composure Break ──────────────────────────────────
  if (composure.didBreak()) {
    justBroke = true;
    isCarryingSketch = false;
    sectorGrid.clearScouted();
    sketchSystem.cancel();
    fogSystem.setBurdenActive(false);
    hallucinations.flash();

    // Hard cut to black, then respawn after 2s
    renderer.domElement.style.opacity = '0';
    setTimeout(() => {
      composure.reset();
      composure.clearBreak();
      controller.resetToOutpost();
      renderer.domElement.style.opacity = '1';
      justBroke = false;
    }, 2000);
    return;
  }

  // ── Anomaly proximity & sketching ────────────────────
  const nearAnomaly = anomalies.getNearbyAnomaly(playerPos);

  if (nearAnomaly && sketchSystem.canSketch(nearAnomaly)) {
    sketchPrompt.show(sketchSystem.progress);
    controller.setTargetFOV(
      sketchSystem.isActive ? GAME.FOV_SKETCH : GAME.FOV_DEFAULT
    );
  } else {
    sketchPrompt.hide();
  }

  const sketchComplete = sketchSystem.update(dt, nearAnomaly);

  if (sketchComplete) {
    const anomalyId = sketchSystem.getCompletedAnomalyId();
    if (anomalyId) {
      const entity = registry.get(anomalyId);
      if (entity) {
        entity.data['sketched'] = true;
        const anomalySector = entity.data['sector'] as number;
        sectorGrid.setStatus(anomalySector, 'scouted');
        isCarryingSketch = true;
        fogSystem.setBurdenActive(true);

        // Show lore
        loreDisplay.show(entity.data['lore'] as string);
      }
    }
  }

  // ── Inking at Outpost ────────────────────────────────
  if (isCarryingSketch && lanterns.isInOutpostZone(playerPos)) {
    // Find the scouted sector and ink it
    for (let i = 0; i < sectorGrid.sectorStatus.length; i++) {
      if (sectorGrid.getStatus(i) === 'scouted') {
        sectorGrid.setStatus(i, 'inked');

        // Find which anomaly belongs to this sector
        const allAnomalies = registry.getByType('anomaly');
        for (const a of allAnomalies) {
          if (a.data['sector'] === i && !inkedAnomalies.includes(a.id)) {
            inkedAnomalies.push(a.id);
          }
        }
        break;
      }
    }

    isCarryingSketch = false;
    fogSystem.setBurdenActive(false);
    currentDelve = Math.min(4, inkedAnomalies.length + 1);

    // Save
    saveManager.save({
      inkedSectors: sectorGrid.getInkedSectors(),
      discoveredAnomalies: inkedAnomalies,
      loreFragments: [],
      archivistProgress: inkedAnomalies.length,
      completionFlag: inkedAnomalies.length >= 4,
    });

    inkCount.textContent = String(inkedAnomalies.length);
  }

  // ── What Was That ────────────────────────────────────
  whatWasThat.update(
    dt, gameTime, playerPos, controller.getForward()
  );

  // ── Audio listener position ──────────────────────────
  audio.setListenerPosition(playerPos, controller.getForward());

  // ── End-of-tick reset ────────────────────────────────
  input.update();
});

// ═══════════════════════════════════════════════════════════
// RENDER (every frame)
// ═══════════════════════════════════════════════════════════
gameLoop.onRender((dt) => {
  if (isPaused) {
    composer.render();
    return;
  }

  gameTime += dt;
  frameSampleTime += dt;
  frameSampleCount++;
  frameSampleTotal += dt;
  if (frameSampleTime >= 2 && frameSampleCount > 0) {
    const avgFrame = frameSampleTotal / frameSampleCount;
    const ceiling = Math.min(window.devicePixelRatio, maxPixelRatio());
    if (avgFrame > 1 / 46 && currentPixelRatio > 0.9) {
      currentPixelRatio = Math.max(0.9, currentPixelRatio - 0.15);
      renderer.setPixelRatio(currentPixelRatio);
    } else if (avgFrame < 1 / 58 && currentPixelRatio < ceiling) {
      currentPixelRatio = Math.min(ceiling, currentPixelRatio + 0.1);
      renderer.setPixelRatio(currentPixelRatio);
    }
    frameSampleTime = 0;
    frameSampleCount = 0;
    frameSampleTotal = 0;
  }

  // ── World updates ────────────────────────────────────
  forest.update(gameTime);
  fogSystem.update(gameTime);
  anomalies.update(gameTime);
  lanterns.update(gameTime);
  wildlife.update(gameTime, controller.position);
  animeBackdrop.update(gameTime);
  immersiveDetails.update(gameTime);
  atmosphere.update(dt);
  hallucinations.update(dt, gameTime, controller.position, controller.getForward(), composure.getPercent());
  playerAvatar.update(
    controller.position,
    controller.getYaw(),
    controller.getFacingYaw(),
    controller.getSpeed(),
    controller.getWalkPhase(),
    controller.getViewMode(),
    controller.getCrouchAmount(),
    controller.getSprintAmount(),
    controller.isJumping(),
    sketchSystem.isActive
  );
  loreDisplay.update(dt);

  // ── Shader uniform sync ──────────────────────────────
  const desat = composure.getDesaturation();
  terrain.setDesaturation(desat);
  terrain.setLightDir(atmosphere.getLightDir());
  
  const groundColor = new THREE.Color(0x6c9f55);
  groundColor.multiply(atmosphere.ambientLight.color);
  terrain.setColor(groundColor);

  forest.setDesaturation(desat);
  walls.setDesaturation(desat);
  walls.setFogDensity(fogSystem.getDensity());

  // ── Postprocessing custom uniform sync ─────────────────
  postprocessPass.uniforms.uTime.value = gameTime;
  postprocessPass.uniforms.uComposure.value = composure.getPercent();
  postprocessPass.uniforms.uVignetteIntensity.value = composure.getVignetteIntensity();
  const vc = composure.getVignetteColor();
  postprocessPass.uniforms.uVignetteColor.value.setRGB(vc[0], vc[1], vc[2]);
  
  hallucinations.applyCameraUnease(camera, gameTime, composure.getPercent());

  // ── UI sync ──────────────────────────────────────────
  compassHUD.update(controller.getYaw());
  composureBar.update(composure.getPercent(), composure.getState());

  // ── Render pass ──────────────────────────────────────
  composer.render();
});

// ═══════════════════════════════════════════════════════════
// TITLE SCREEN → GAME START
// ═══════════════════════════════════════════════════════════
const titleScreen = new TitleScreen(async () => {
  // User gesture: unlock audio + wake lock
  gameStarted = true;
  await audio.init();
  applySettings(titleScreen.currentSettings);
  audio.play('void_ambience', { loop: true, volume: 0.2 });
  await wakeLock.acquire();

  // Apply starting atmosphere
  const presetKey = DELVE_ATMOSPHERE[currentDelve] || 'morning';
  atmosphere.applyPreset(ATMOSPHERE_PRESETS[presetKey], 0);

  // Roll for rare event
  whatWasThat.rollForDelve();

  // Show HUD
  document.body.classList.add('game-running');
  hud.classList.remove('hidden');
  inkCount.textContent = String(inkedAnomalies.length);

  // Request pointer lock on click
  renderer.domElement.addEventListener('click', () => {
    controller.lockPointer(renderer.domElement);
  });

  // Start the game loop
  gameLoop.start();
}, applySettings);
bindPauseSettings(titleScreen.currentSettings);
void titleScreen;
