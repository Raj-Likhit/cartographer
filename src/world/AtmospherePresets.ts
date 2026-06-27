/**
 * AtmosphereManager — Lerps fog/light presets for each delve.
 */
import * as THREE from 'three';
import type { AtmospherePresetDef } from '../types';
import { FogSystem } from './FogSystem';

export class AtmosphereManager {
  private scene: THREE.Scene;
  private fogSystem: FogSystem;
  public dirLight: THREE.DirectionalLight;
  public ambientLight: THREE.HemisphereLight;
  private transitioning = false;
  private transitionDuration = 0;
  private transitionElapsed = 0;
  private fromPreset: AtmospherePresetDef | null = null;
  private toPreset: AtmospherePresetDef | null = null;

  constructor(scene: THREE.Scene, fogSystem: FogSystem) {
    this.scene = scene;
    this.fogSystem = fogSystem;
    // Directional light (sun)
    this.dirLight = new THREE.DirectionalLight(0xf5c842, 1.2);
    this.dirLight.position.set(0.5, 0.8, 0.3).normalize().multiplyScalar(50);
    scene.add(this.dirLight);

    // Hemisphere light (sky/ground ambient)
    this.ambientLight = new THREE.HemisphereLight(0x6b6b80, 0x3a4a2a, 0.5);
    scene.add(this.ambientLight);
  }

  /** Apply a new atmosphere preset, optionally lerped over `duration` seconds */
  applyPreset(preset: AtmospherePresetDef, duration: number = 2): void {
    if (duration <= 0) {
      this.applyImmediate(preset);
      return;
    }

    // Capture current state as "from"
    this.fromPreset = this.captureCurrentState();
    this.toPreset = preset;
    this.transitionDuration = duration;
    this.transitionElapsed = 0;
    this.transitioning = true;
  }

  /** Call every render frame with frameDelta */
  update(dt: number): void {
    if (!this.transitioning || !this.fromPreset || !this.toPreset) return;

    this.transitionElapsed += dt;
    const t = Math.min(1, this.transitionElapsed / this.transitionDuration);
    const ease = t * t * (3 - 2 * t); // smoothstep

    // Lerp fog
    const fogColor = new THREE.Color().fromArray(this.fromPreset.fogColor)
      .lerp(new THREE.Color().fromArray(this.toPreset.fogColor), ease);
    this.fogSystem.setFogColor(fogColor);
    this.scene.background = fogColor.clone().multiplyScalar(0.3);

    const fogDensity = THREE.MathUtils.lerp(
      this.fromPreset.fogDensity, this.toPreset.fogDensity, ease
    );
    this.fogSystem.setBaseDensity(fogDensity);

    // Lerp directional light
    this.dirLight.color.fromArray(this.fromPreset.lightColor)
      .lerp(new THREE.Color().fromArray(this.toPreset.lightColor), ease);
    this.dirLight.intensity = THREE.MathUtils.lerp(
      this.fromPreset.lightIntensity, this.toPreset.lightIntensity, ease
    );

    // Lerp ambient
    this.ambientLight.color.fromArray(this.fromPreset.ambientColor)
      .lerp(new THREE.Color().fromArray(this.toPreset.ambientColor), ease);
    this.ambientLight.intensity = THREE.MathUtils.lerp(
      this.fromPreset.ambientIntensity, this.toPreset.ambientIntensity, ease
    );

    if (t >= 1) this.transitioning = false;
  }

  /** Get the current directional light direction for shader uniforms */
  getLightDir(): THREE.Vector3 {
    return this.dirLight.position.clone().normalize();
  }

  private applyImmediate(preset: AtmospherePresetDef): void {
    this.fogSystem.setFogColor(new THREE.Color().fromArray(preset.fogColor));
    this.fogSystem.setBaseDensity(preset.fogDensity);
    this.dirLight.color.fromArray(preset.lightColor);
    this.dirLight.intensity = preset.lightIntensity;
    this.ambientLight.color.fromArray(preset.ambientColor);
    this.ambientLight.intensity = preset.ambientIntensity;

    const bg = new THREE.Color().fromArray(preset.fogColor).multiplyScalar(0.3);
    this.scene.background = bg;
    this.transitioning = false;
  }

  private captureCurrentState(): AtmospherePresetDef {
    return {
      name: 'current',
      fogColor: this.fogSystem.fog.color.toArray() as [number, number, number],
      fogDensity: this.fogSystem.getDensity(),
      lightColor: this.dirLight.color.toArray() as [number, number, number],
      lightIntensity: this.dirLight.intensity,
      lightAngle: 0,
      ambientColor: this.ambientLight.color.toArray() as [number, number, number],
      ambientIntensity: this.ambientLight.intensity,
    };
  }
}
