/**
 * FogSystem — 3-layer fog: Scene fog + ground mist particles + wall veil.
 *
 * Layer 1: THREE.FogExp2 for scene-level distance fade
 * Layer 2: ~200 billboard particles at ground level for volumetric feel
 * Layer 3: Wall veil is handled in fog_wall.frag (see Walls.ts)
 */
import * as THREE from 'three';
import { GAME } from '../types';

function createMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
  gradient.addColorStop(0.48, 'rgba(255, 255, 255, 0.28)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export class FogSystem {
  public fog: THREE.FogExp2;
  public particles: THREE.Points;
  private particlePositions: Float32Array;
  private baseDensity: number;
  private burdenActive = false;

  constructor(scene: THREE.Scene) {
    // ── Layer 1: Scene fog ──────────────────────────────
    this.baseDensity = GAME.FOG_DENSITY_BASE;
    this.fog = new THREE.FogExp2(0xc8b8a0, this.baseDensity);
    scene.fog = this.fog;

    // ── Layer 2: Ground mist particles ──────────────────
    const particleCount = 150;
    this.particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      this.particlePositions[i3]     = (Math.random() - 0.5) * GAME.WORLD_SIZE; // X
      this.particlePositions[i3 + 1] = Math.random() * 1.1 + 0.35;             // Y (low)
      this.particlePositions[i3 + 2] = (Math.random() - 0.5) * GAME.WORLD_SIZE; // Z
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xcfe1d1,
      map: createMistTexture(),
      alphaTest: 0.02,
      size: 8,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
    scene.add(this.particles);
  }

  /** Animate particles with a slow sine drift */
  update(time: number): void {
    const positions = this.particles.geometry.attributes.position;
    const arr = positions.array as Float32Array;

    for (let i = 0; i < arr.length; i += 3) {
      // Slow horizontal drift
      arr[i]     += Math.sin(time * 0.3 + i) * 0.01;
      arr[i + 2] += Math.cos(time * 0.2 + i) * 0.008;

      // Gentle vertical bob
      arr[i + 1] = 0.5 + Math.sin(time * 0.5 + i * 0.1) * 0.3;
    }

    positions.needsUpdate = true;
  }

  /** Set base fog density (used by atmosphere presets) */
  setBaseDensity(density: number): void {
    this.baseDensity = density;
    this.applyDensity();
  }

  /** Enable/disable the Burden of Knowledge fog increase */
  setBurdenActive(active: boolean): void {
    this.burdenActive = active;
    this.applyDensity();
  }

  private applyDensity(): void {
    let d = this.baseDensity;
    if (this.burdenActive) d *= (1 + GAME.BURDEN_FOG_INCREASE);
    this.fog.density = d;
  }

  /** Update fog color (atmosphere presets) */
  setFogColor(color: THREE.Color): void {
    this.fog.color.copy(color);
    (this.particles.material as THREE.PointsMaterial).color.copy(color);
  }

  /** Get the current effective density */
  getDensity(): number {
    return this.fog.density;
  }
}
