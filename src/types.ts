/**
 * Cartographer of the Outer Breach — Shared Types & Constants
 * 
 * All modules import from this file to avoid circular deps.
 * Game state is DATA-FIRST: plain interfaces, never coupled to Three.js meshes.
 */
import * as THREE from 'three';

// ─── Entity System (Object-ID based) ────────────────────────────

export interface Entity {
  id: string;
  type: 'anomaly' | 'lantern' | 'wildlife' | 'prop';
  position: THREE.Vector3;
  mesh?: THREE.Object3D;
  data: Record<string, unknown>;
}

// ─── Player State ────────────────────────────────────────────────

export interface PlayerState {
  position: THREE.Vector3;
  yaw: number;          // horizontal rotation in radians
  pitch: number;        // vertical look angle in radians
  composure: number;    // 100 → 0
  isSketching: boolean;
  sketchProgress: number; // 0 → 1
  sketchesSecured: number; // permanent inks 0 → 4
  isCarryingSketch: boolean;
  currentSector: number;
  targetAnomalyId: string | null; // anomaly being sketched
}

// ─── Save Data ───────────────────────────────────────────────────

export interface SaveData {
  inkedSectors: number[];
  discoveredAnomalies: string[];
  loreFragments: string[];
  archivistProgress: number;
  completionFlag: boolean;
}

// ─── Sectors ─────────────────────────────────────────────────────

export type SectorStatus = 'unexplored' | 'scouted' | 'inked';

// ─── Anomaly Definition (Content Data) ──────────────────────────

export interface AnomalyDef {
  id: string;
  name: string;
  sector: number;
  position: [number, number, number]; // [x, y, z] — converted to Vector3 at runtime
  type: 'primary' | 'secondary';
  loreFragment: string;
  description: string;
}

// ─── Lantern Definition (Content Data) ──────────────────────────

export interface LanternDef {
  id: string;
  position: [number, number, number];
  lit: boolean;
  sector: number;
}

// ─── Atmosphere Preset (Content Data) ───────────────────────────

export interface AtmospherePresetDef {
  name: string;
  fogColor: [number, number, number]; // RGB 0-1
  fogDensity: number;
  lightColor: [number, number, number];
  lightIntensity: number;
  lightAngle: number; // degrees from horizon
  ambientColor: [number, number, number];
  ambientIntensity: number;
}

// ─── Input ───────────────────────────────────────────────────────

export type InputAction =
  | 'forward' | 'backward' | 'left' | 'right'
  | 'lookUp' | 'lookDown' | 'lookLeft' | 'lookRight'
  | 'sprint' | 'crouch' | 'jump' | 'sketch' | 'interact' | 'map';

// ─── Archivist ───────────────────────────────────────────────────

export interface ArchivistEntry {
  /** When to show: 'before_delve_1', 'after_ink_2', 'after_ink_all', etc. */
  trigger: string;
  text: string;
}

// ─── What Was That ───────────────────────────────────────────────

export type WhatWasThatEventType = 'phantom_footsteps' | 'shadow' | 'silence';

// ─── Composure State ─────────────────────────────────────────────

export type ComposureState = 'safe' | 'normal' | 'warning' | 'critical' | 'break';

// ─── Game Constants ──────────────────────────────────────────────

export const GAME = {
  // World geometry
  WORLD_SIZE: 140,
  SECTOR_SIZE: 35,
  SECTORS_PER_ROW: 4,
  TOTAL_SECTORS: 16,
  WORLD_HALF: 70,  // WORLD_SIZE / 2

  // Composure rates (per second)
  COMPOSURE_DRAIN_FOG: 1.5,
  COMPOSURE_DRAIN_SKETCH: 3.0,
  COMPOSURE_RECOVERY: 8.0,
  COMPOSURE_MAX: 100,

  // Sketch
  SKETCH_DURATION: 3.0,
  SKETCH_RANGE: 8.0, // metres from anomaly center

  // Lanterns
  LANTERN_RADIUS: 4.0,
  LANTERN_RELIGHT_TIME: 2.0,

  // Player movement
  PLAYER_SPEED: 4.0,
  SPRINT_MULTIPLIER: 1.55,
  SPRINT_DURATION: 2.8,
  SPRINT_RECOVERY_SECONDS: 2.4,
  SPRINT_COOLDOWN_SECONDS: 1.6,
  CROUCH_SPEED_MULTIPLIER: 0.48,
  PLAYER_HEIGHT: 1.6,
  CROUCH_HEIGHT_OFFSET: 0.52,
  JUMP_VELOCITY: 5.4,
  GRAVITY: 13.5,
  MOUSE_SENSITIVITY: 0.002,
  KEYBOARD_LOOK_SPEED: 1.85,
  THIRD_PERSON_DISTANCE: 6.2,
  THIRD_PERSON_HEIGHT: 3.25,
  THIRD_PERSON_TARGET_HEIGHT: 1.1,

  // FOV (degrees)
  FOV_DEFAULT: 60,
  FOV_SPRINT: 66,
  FOV_CROUCH: 56,
  FOV_SKETCH: 42,

  // Rendering
  BEND_STRENGTH: 3.5,
  FOG_DENSITY_BASE: 0.018,
  BURDEN_FOG_INCREASE: 0.10, // +10%

  // Timing
  LOGIC_TICK_MS: 1000 / 60, // 60 Hz for responsive camera and animation
  LOGIC_TICK_S: 1 / 60,

  // Outpost
  OUTPOST_SECTOR: 13,
  OUTPOST_POSITION: [-17.5, 0, 55] as [number, number, number],

  // Grid coordinate helpers
  sectorCenter(index: number): [number, number, number] {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = -70 + col * 35 + 17.5;
    const z = -70 + row * 35 + 17.5;
    return [x, 0, z];
  },

  sectorFromPosition(x: number, z: number): number {
    const col = Math.floor((x + 70) / 35);
    const row = Math.floor((z + 70) / 35);
    return Math.max(0, Math.min(15, row * 4 + Math.max(0, Math.min(3, col))));
  },
} as const;
