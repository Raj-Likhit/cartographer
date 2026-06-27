/**
 * WhatWasThat — Rare atmospheric events.
 *
 * 15% chance per delve. One of:
 * - Phantom footsteps behind the player (audio only)
 * - A massive shadow drifts through distant fog (1 dark plane)
 * - All ambient audio cuts for 6 seconds (silence)
 *
 * Never the same event twice in a row.
 */
import * as THREE from 'three';
import { AudioManager } from '../core/AudioManager';
import type { WhatWasThatEventType } from '../types';

export class WhatWasThatSystem {
  private audio: AudioManager;
  private lastEvent: WhatWasThatEventType | null = null;
  private cooldown = 0;
  private shadowMesh: THREE.Mesh | null = null;
  private shadowTimer = 0;
  private silenceTimer = 0;
  private firedThisDelve = false;

  constructor(scene: THREE.Scene, audio: AudioManager) {
    this.audio = audio;
    // Pre-create shadow mesh (hidden)
    const shadowGeo = new THREE.PlaneGeometry(200, 50);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0a0a15,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.visible = false;
    scene.add(this.shadowMesh);
  }

  /** Call at the start of each delve to roll for an event */
  rollForDelve(): void {
    this.firedThisDelve = false;
    // 15% chance
    if (Math.random() > 0.15) return;

    // Pick event type (not the same as last)
    const types: WhatWasThatEventType[] = ['phantom_footsteps', 'shadow', 'silence'];
    const available = types.filter((t) => t !== this.lastEvent);
    const chosen = available[Math.floor(Math.random() * available.length)];
    this.lastEvent = chosen;

    // Fire after a random delay (30-90 seconds into the delve)
    this.cooldown = 30 + Math.random() * 60;
  }

  /** Call each logic tick */
  update(
    dt: number,
    _time: number,
    playerPos: THREE.Vector3,
    playerForward: THREE.Vector3
  ): void {
    if (this.firedThisDelve || this.lastEvent === null) {
      this.updateShadow(dt);
      this.updateSilence(dt);
      return;
    }

    this.cooldown -= dt;
    if (this.cooldown > 0) return;

    // Fire the event
    this.firedThisDelve = true;

    switch (this.lastEvent) {
      case 'phantom_footsteps': {
        // Play 3D footstep sound 5m behind the player
        const behind = playerPos.clone().addScaledVector(playerForward, -5);
        this.audio.play('phantom_footsteps', { position: behind, volume: 0.4 });
        break;
      }
      case 'shadow': {
        // Activate the shadow plane at the edge of draw distance
        if (this.shadowMesh) {
          this.shadowMesh.visible = true;
          this.shadowMesh.position.copy(playerPos)
            .addScaledVector(playerForward, 60);
          this.shadowMesh.position.y = 15;
          this.shadowMesh.lookAt(playerPos);
          (this.shadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.3;
          this.shadowTimer = 3; // visible for 3 seconds
        }
        break;
      }
      case 'silence': {
        // Mute everything for 6 seconds
        this.audio.setMasterVolume(0);
        this.silenceTimer = 6;
        break;
      }
    }
  }

  private updateShadow(dt: number): void {
    if (this.shadowTimer <= 0 || !this.shadowMesh) return;
    this.shadowTimer -= dt;

    // Drift and fade
    this.shadowMesh.position.x += dt * 8;
    const mat = this.shadowMesh.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.max(0, this.shadowTimer / 3 * 0.3);

    if (this.shadowTimer <= 0) {
      this.shadowMesh.visible = false;
      mat.opacity = 0;
    }
  }

  private updateSilence(dt: number): void {
    if (this.silenceTimer <= 0) return;
    this.silenceTimer -= dt;

    if (this.silenceTimer <= 0) {
      this.audio.setMasterVolume(1);
    }
  }
}
