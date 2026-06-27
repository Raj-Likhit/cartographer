/**
 * HallucinationSystem - composure-driven visual and audio unreliability.
 */
import * as THREE from 'three';
import { AudioManager } from '../core/AudioManager';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

const CAMERA_ROLL_COMPOSURE_THRESHOLD = 32;

function textureFromCanvas(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createWatcherTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 192, 384);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.fillStyle = '#05070a';
  ctx.strokeStyle = '#edf0df';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(83, 356);
  ctx.bezierCurveTo(61, 274, 59, 156, 84, 66);
  ctx.bezierCurveTo(88, 40, 123, 40, 129, 68);
  ctx.bezierCurveTo(154, 166, 143, 280, 119, 356);
  ctx.quadraticCurveTo(101, 374, 83, 356);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#05070a';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(72, 158);
  ctx.bezierCurveTo(38, 196, 39, 258, 54, 326);
  ctx.moveTo(131, 160);
  ctx.bezierCurveTo(166, 206, 158, 268, 137, 330);
  ctx.stroke();

  ctx.fillStyle = '#f3e8c1';
  ctx.beginPath();
  ctx.ellipse(90, 96, 7, 3, 0.12, 0, Math.PI * 2);
  ctx.ellipse(119, 96, 7, 3, -0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(243, 232, 193, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(74, 120);
  ctx.bezierCurveTo(99, 132, 124, 128, 144, 117);
  ctx.stroke();

  return textureFromCanvas(canvas);
}

function createFalseLightTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  gradient.addColorStop(0, 'rgba(255, 231, 143, 0.95)');
  gradient.addColorStop(0.28, 'rgba(201, 73, 61, 0.45)');
  gradient.addColorStop(1, 'rgba(201, 73, 61, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = 'rgba(29, 38, 48, 0.7)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(40, 64);
  ctx.quadraticCurveTo(64, 36, 88, 64);
  ctx.quadraticCurveTo(64, 92, 40, 64);
  ctx.stroke();

  return textureFromCanvas(canvas);
}

export class HallucinationSystem {
  private audio: AudioManager;
  private watcher: THREE.Sprite;
  private falseLight: THREE.Sprite;
  private overlay: HTMLDivElement;
  private watcherTimer = 0;
  private falseLightTimer = 0;
  private whisperCooldown = 7;
  private flicker = 0;
  private thought: HTMLDivElement;
  private thoughtTimer = 0;
  private intensityScale = 1;
  private reducedMotion = false;

  constructor(scene: THREE.Scene, audio: AudioManager) {
    this.audio = audio;

    this.watcher = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createWatcherTexture(),
      transparent: true,
      opacity: 0,
      alphaTest: 0.03,
      depthWrite: false,
    }));
    this.watcher.visible = false;
    this.watcher.scale.set(2.1, 4.2, 1);
    scene.add(this.watcher);

    this.falseLight = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createFalseLightTexture(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    this.falseLight.visible = false;
    this.falseLight.scale.set(3.4, 3.4, 1);
    scene.add(this.falseLight);

    this.overlay = document.createElement('div');
    this.overlay.id = 'hallucination-overlay';
    document.body.appendChild(this.overlay);

    this.thought = document.createElement('div');
    this.thought.id = 'hallucination-thought';
    document.body.appendChild(this.thought);
  }

  setOptions(options: { intensityScale?: number; reducedMotion?: boolean }): void {
    if (options.intensityScale !== undefined) {
      this.intensityScale = Math.max(0.25, Math.min(1.6, options.intensityScale));
    }
    if (options.reducedMotion !== undefined) {
      this.reducedMotion = options.reducedMotion;
    }
  }

  update(
    dt: number,
    time: number,
    playerPos: THREE.Vector3,
    playerForward: THREE.Vector3,
    composurePercent: number
  ): void {
    const instability = clamp01(((68 - composurePercent) / 68) * this.intensityScale);
    const critical = clamp01(((34 - composurePercent) / 34) * this.intensityScale);
    this.flicker = Math.max(0, this.flicker - dt * 2.4);
    this.whisperCooldown -= dt * (0.85 + instability * 1.65);
    this.thoughtTimer = Math.max(0, this.thoughtTimer - dt);

    if (instability > 0.08 && this.whisperCooldown <= 0) {
      this.trigger(playerPos, playerForward, instability, critical);
      this.whisperCooldown = 3.8 + Math.random() * (7.5 - instability * 4);
    }

    this.updateWatcher(dt, time);
    this.updateFalseLight(dt, time);
    this.updateThought();

    const pulse = this.reducedMotion
      ? Math.pow(instability, 1.9) * 0.28
      : Math.max(this.flicker, Math.pow(instability, 1.55) * 0.68);
    this.overlay.style.setProperty('--hallucination-opacity', String(pulse));
    this.overlay.style.setProperty('--hallucination-shift', `${critical * 10 + this.flicker * 18}px`);
    this.overlay.style.setProperty('--hallucination-tear', `${critical * 36 + this.flicker * 24}px`);
    document.body.classList.toggle('horror-critical', critical > 0.5);
  }

  applyCameraUnease(camera: THREE.PerspectiveCamera, time: number, composurePercent: number): void {
    if (this.reducedMotion) return;
    if (composurePercent > CAMERA_ROLL_COMPOSURE_THRESHOLD) return;

    const critical = clamp01(
      ((CAMERA_ROLL_COMPOSURE_THRESHOLD - composurePercent) / CAMERA_ROLL_COMPOSURE_THRESHOLD) *
      this.intensityScale
    );
    camera.up.set(0, 1, 0);
    camera.rotation.z = Math.sin(time * 2.7) * critical * 0.004 + Math.sin(time * 11.0) * critical * 0.002;
  }

  flash(): void {
    this.flicker = 1;
    this.overlay.style.setProperty('--hallucination-opacity', '1');
    this.audio.play('composure_break', { volume: 0.5 });
    this.showThought('OUTPOST ZERO DOES NOT REMEMBER YOU', 2.2);
  }

  private trigger(
    playerPos: THREE.Vector3,
    playerForward: THREE.Vector3,
    instability: number,
    critical: number
  ): void {
    const right = new THREE.Vector3(playerForward.z, 0, -playerForward.x).normalize();
    const side = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 9);
    const distance = 12 + Math.random() * 17;
    const pos = playerPos.clone()
      .addScaledVector(playerForward, distance)
      .addScaledVector(right, side);
    pos.y = 1.95;

    if (Math.random() < 0.66 + critical * 0.25) {
      this.watcher.position.copy(pos);
      this.watcher.visible = true;
      this.watcherTimer = 1.4 + instability * 2.2;
      (this.watcher.material as THREE.SpriteMaterial).opacity = 0.85;
    } else {
      this.falseLight.position.copy(pos);
      this.falseLight.position.y = 1.4;
      this.falseLight.visible = true;
      this.falseLightTimer = 1.1 + instability * 1.5;
      (this.falseLight.material as THREE.SpriteMaterial).opacity = 0.65;
    }

    this.audio.play('whisper', { position: pos, volume: 0.18 + instability * 0.24 });
    this.flicker = Math.max(this.flicker, 0.3 + critical * 0.7);
    if (Math.random() < 0.55 + critical * 0.4) {
      this.showThought(this.pickThought(critical), 1.4 + critical * 1.6);
    }
  }

  private pickThought(critical: number): string {
    const soft = [
      'THE SAME TREE AGAIN',
      'YOU ALREADY DREW THIS',
      'THE COMPASS BREATHES',
      'DO NOT TRUST THE LANTERN LIGHT',
      'SOMEONE IS WALKING IN YOUR STEPS',
    ];
    const harsh = [
      'THE MAP IS USING YOUR HAND',
      'FOUR INKS WILL NOT BE ENOUGH',
      'YOUR SKETCHES CHANGED WHILE YOU BLINKED',
      'THE OUTPOST MOVED WHEN YOU LOOKED AWAY',
      'THE ARCHIVIST SENT YOU HERE BEFORE',
    ];
    const bank = critical > 0.6 ? harsh : soft;
    return bank[Math.floor(Math.random() * bank.length)];
  }

  private showThought(text: string, duration: number): void {
    this.thought.textContent = text;
    this.thoughtTimer = duration;
  }

  private updateThought(): void {
    const opacity = this.thoughtTimer > 0
      ? Math.min(1, this.thoughtTimer * 2.2)
      : 0;
    this.thought.style.opacity = String(opacity);
    this.thought.style.transform = this.reducedMotion
      ? 'translate(-50%, -50%)'
      : `translate(calc(-50% + ${Math.sin(this.thoughtTimer * 19) * 2}px), calc(-50% + ${Math.cos(this.thoughtTimer * 13) * 2}px))`;
  }

  private updateWatcher(dt: number, time: number): void {
    if (this.watcherTimer <= 0) {
      this.watcher.visible = false;
      return;
    }

    this.watcherTimer -= dt;
    this.watcher.position.y += Math.sin(time * 13) * 0.003;
    const mat = this.watcher.material as THREE.SpriteMaterial;
    mat.opacity = Math.max(0, Math.min(0.88, this.watcherTimer * 0.9));
    this.watcher.scale.x = 2.1 + Math.sin(time * 18) * 0.08;
  }

  private updateFalseLight(dt: number, time: number): void {
    if (this.falseLightTimer <= 0) {
      this.falseLight.visible = false;
      return;
    }

    this.falseLightTimer -= dt;
    const mat = this.falseLight.material as THREE.SpriteMaterial;
    mat.opacity = Math.max(0, this.falseLightTimer * 0.55) * (0.7 + Math.sin(time * 25) * 0.3);
    this.falseLight.scale.setScalar(2.8 + Math.sin(time * 9) * 0.7);
  }
}
