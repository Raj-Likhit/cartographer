/**
 * Terrain — Bent ground plane with toon shading.
 * Uses the bend vertex shader to curve the world at the horizon.
 */
import * as THREE from 'three';
import { GAME } from '../types';

import bendVert from '../shaders/bend.vert?raw';
import toonFrag from '../shaders/toon.frag?raw';

export class Terrain {
  public mesh: THREE.Mesh;
  private material: THREE.ShaderMaterial;

  constructor(scene: THREE.Scene) {
    const geometry = new THREE.PlaneGeometry(
      GAME.WORLD_SIZE, GAME.WORLD_SIZE, 80, 80
    );
    geometry.rotateX(-Math.PI / 2); // Lay flat on XZ plane

    this.material = new THREE.ShaderMaterial({
      vertexShader: bendVert,
      fragmentShader: toonFrag,
      uniforms: {
        uBendStrength: { value: GAME.BEND_STRENGTH },
        uColor:        { value: new THREE.Color(0x6c9f55) },
        uLightDir:     { value: new THREE.Vector3(0.5, 0.8, 0.3).normalize() },
        uDesaturation: { value: 0.0 },
        uBrushAmount:  { value: 0.85 },
      },
      fog: false, // We handle fog in our shader stack
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    scene.add(this.mesh);
  }

  /** Update desaturation based on composure */
  setDesaturation(val: number): void {
    this.material.uniforms.uDesaturation.value = val;
  }

  /** Update light direction (for atmosphere presets) */
  setLightDir(dir: THREE.Vector3): void {
    this.material.uniforms.uLightDir.value.copy(dir).normalize();
  }

  /** Update terrain colour (for atmosphere presets) */
  setColor(color: THREE.Color): void {
    this.material.uniforms.uColor.value.copy(color);
  }
}
