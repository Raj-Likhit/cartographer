/**
 * WildlifeSystem - atmospheric creatures with lightweight wandering AI.
 */
import * as THREE from 'three';
import { GAME } from '../types';
import { AudioManager } from '../core/AudioManager';

interface Crow {
  mesh: THREE.Sprite;
  homePos: THREE.Vector3;
  fleeing: boolean;
  fleeTimer: number;
}

interface SmallAnimal {
  sprite: THREE.Sprite;
  shadow: THREE.Sprite;
  target: THREE.Vector3;
  speed: number;
  panic: number;
  nextTargetAt: number;
  rustleCooldown: number;
  phase: number;
}

function textureFromCanvas(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCrowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 128, 96);
  ctx.fillStyle = '#10131d';
  ctx.strokeStyle = '#edf0df';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(9, 54);
  ctx.quadraticCurveTo(39, 16, 66, 49);
  ctx.quadraticCurveTo(88, 20, 119, 52);
  ctx.quadraticCurveTo(86, 42, 64, 66);
  ctx.quadraticCurveTo(42, 42, 9, 54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  return textureFromCanvas(canvas);
}

function createAnimalTexture(kind: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const species = kind % 5;
  const palettes = [
    { body: '#6f5d44', trim: '#edf0df', accent: '#b88f54' },
    { body: '#b15f35', trim: '#fff1d5', accent: '#2d1c18' },
    { body: '#8b6f48', trim: '#f0d790', accent: '#473223' },
    { body: '#242a2d', trim: '#d9bf78', accent: '#101418' },
    { body: '#4c3d58', trim: '#cfe1d1', accent: '#9b7ab8' },
  ][species];

  ctx.clearRect(0, 0, 192, 128);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0a0d12';
  ctx.lineWidth = 7;
  ctx.fillStyle = palettes.body;

  if (species === 0) {
    // Rabbit: compact body, long ears, quick silhouette.
    ctx.beginPath();
    ctx.ellipse(86, 84, 39, 21, -0.12, 0, Math.PI * 2);
    ctx.ellipse(128, 70, 20, 17, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (const [x, y, r] of [[121, 49, -0.22], [139, 47, 0.18]] as const) {
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 28, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = palettes.trim;
    ctx.beginPath();
    ctx.arc(52, 78, 8, 0, Math.PI * 2);
    ctx.arc(137, 67, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 1) {
    // Fox-like forest runner with an oversized brush tail.
    ctx.beginPath();
    ctx.ellipse(88, 78, 44, 22, -0.08, 0, Math.PI * 2);
    ctx.ellipse(134, 64, 23, 16, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(50, 80);
    ctx.bezierCurveTo(21, 51, 23, 33, 59, 38);
    ctx.bezierCurveTo(43, 54, 43, 68, 50, 80);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palettes.trim;
    ctx.beginPath();
    ctx.moveTo(35, 42);
    ctx.quadraticCurveTo(50, 41, 58, 38);
    ctx.quadraticCurveTo(48, 50, 39, 56);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(126, 50);
    ctx.lineTo(132, 26);
    ctx.lineTo(141, 51);
    ctx.moveTo(141, 50);
    ctx.lineTo(154, 31);
    ctx.lineTo(155, 58);
    ctx.fill();
  } else if (species === 2) {
    // Small deer/fawn.
    ctx.beginPath();
    ctx.ellipse(83, 80, 45, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(133, 61, 19, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = palettes.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(129, 48);
    ctx.lineTo(119, 30);
    ctx.moveTo(130, 49);
    ctx.lineTo(139, 30);
    ctx.stroke();
    ctx.fillStyle = palettes.trim;
    for (const x of [65, 82, 99]) {
      ctx.beginPath();
      ctx.arc(x, 70, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species === 3) {
    // Low boar shape.
    ctx.beginPath();
    ctx.ellipse(86, 82, 51, 27, -0.03, 0, Math.PI * 2);
    ctx.ellipse(135, 76, 25, 20, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palettes.trim;
    ctx.beginPath();
    ctx.moveTo(149, 83);
    ctx.lineTo(165, 79);
    ctx.lineTo(151, 91);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = palettes.accent;
    ctx.lineWidth = 3;
    for (const y of [69, 78, 87]) {
      ctx.beginPath();
      ctx.moveTo(52, y);
      ctx.lineTo(119, y - 8);
      ctx.stroke();
    }
  } else {
    // Strange violet glider, almost real until it moves.
    ctx.beginPath();
    ctx.ellipse(92, 79, 35, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(127, 68, 17, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palettes.accent;
    ctx.beginPath();
    ctx.ellipse(74, 64, 32, 11, -0.25, 0, Math.PI * 2);
    ctx.ellipse(100, 61, 34, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palettes.trim;
    ctx.beginPath();
    ctx.arc(133, 66, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = palettes.accent;
  ctx.lineWidth = 7;
  for (const x of [67, 96, 117]) {
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(x - 7, 115);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 244, 205, 0.16)';
  ctx.beginPath();
  ctx.ellipse(80, 68, 25, 7, -0.2, 0, Math.PI * 2);
  ctx.fill();

  return textureFromCanvas(canvas);
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 32, 6, 64, 32, 55);
  gradient.addColorStop(0, 'rgba(5, 7, 9, 0.38)');
  gradient.addColorStop(1, 'rgba(5, 7, 9, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 64);
  return textureFromCanvas(canvas);
}

export class WildlifeSystem {
  private crows: Crow[] = [];
  private animals: SmallAnimal[] = [];
  private butterflyParticles: THREE.Points;
  private audio?: AudioManager;
  private lastTime = 0;

  constructor(scene: THREE.Scene, audio?: AudioManager) {
    this.audio = audio;

    const crowTexture = createCrowTexture();
    const crowPositions = [
      [-30, 3, -40],
      [20, 2.5, -20],
      [-10, 4, 30],
      [40, 3, 10],
      [-50, 2.8, -10],
      [15, 3.2, 50],
    ];

    for (const pos of crowPositions) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: crowTexture,
        transparent: true,
        alphaTest: 0.03,
        depthWrite: false,
      }));
      sprite.scale.set(1.35, 0.8, 1);
      sprite.position.set(pos[0], pos[1], pos[2]);
      scene.add(sprite);
      this.crows.push({
        mesh: sprite,
        homePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
        fleeing: false,
        fleeTimer: 0,
      });
    }

    const animalTextures = [0, 1, 2, 3, 4].map((kind) => createAnimalTexture(kind));
    const shadowTexture = createShadowTexture();
    const animalProfiles = [
      { scale: [1.28, 0.82], speed: [0.75, 0.45] },
      { scale: [1.68, 1.03], speed: [0.95, 0.5] },
      { scale: [1.95, 1.28], speed: [0.5, 0.35] },
      { scale: [1.82, 1.0], speed: [0.42, 0.28] },
      { scale: [1.36, 0.78], speed: [0.62, 0.38] },
    ] as const;
    for (let i = 0; i < 12; i++) {
      const kind = i % animalTextures.length;
      const profile = animalProfiles[kind];
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: animalTextures[kind],
        transparent: true,
        alphaTest: 0.03,
        depthWrite: false,
      }));
      const shadow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }));
      const x = -54 + Math.random() * 108;
      const z = -54 + Math.random() * 108;
      sprite.position.set(x, 0.78, z);
      sprite.scale.set(profile.scale[0], profile.scale[1], 1);
      shadow.position.set(x, 0.045, z);
      shadow.scale.set(profile.scale[0] * 1.22, profile.scale[1] * 0.52, 1);
      scene.add(shadow);
      scene.add(sprite);
      this.animals.push({
        sprite,
        shadow,
        target: this.pickTarget(sprite.position),
        speed: profile.speed[0] + Math.random() * profile.speed[1],
        panic: 0,
        nextTargetAt: Math.random() * 4,
        rustleCooldown: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const bfCount = 20;
    const bfPositions = new Float32Array(bfCount * 3);
    for (let i = 0; i < bfCount; i++) {
      bfPositions[i * 3] = (Math.random() - 0.5) * 80;
      bfPositions[i * 3 + 1] = 1 + Math.random() * 2;
      bfPositions[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }

    const bfGeo = new THREE.BufferGeometry();
    bfGeo.setAttribute('position', new THREE.BufferAttribute(bfPositions, 3));
    const bfMat = new THREE.PointsMaterial({
      color: 0x9b7ab8,
      size: 0.3,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.butterflyParticles = new THREE.Points(bfGeo, bfMat);
    scene.add(this.butterflyParticles);
  }

  update(time: number, playerPos: THREE.Vector3): void {
    const dt = this.lastTime > 0 ? Math.min(0.06, time - this.lastTime) : 0.016;
    this.lastTime = time;

    for (const crow of this.crows) {
      if (crow.fleeing) {
        crow.fleeTimer += dt;
        crow.mesh.position.y += dt * 6;
        crow.mesh.position.x += Math.sin(time * 3 + crow.homePos.x) * 0.08;
        (crow.mesh.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - crow.fleeTimer * 0.5);

        if (crow.fleeTimer > 3) {
          crow.fleeing = false;
          crow.fleeTimer = 0;
          crow.mesh.position.copy(crow.homePos);
          (crow.mesh.material as THREE.SpriteMaterial).opacity = 0.9;
        }
      } else {
        const dist = playerPos.distanceTo(crow.mesh.position);
        if (dist < 8) {
          crow.fleeing = true;
          crow.fleeTimer = 0;
        } else {
          crow.mesh.position.y = crow.homePos.y + Math.sin(time + crow.homePos.x) * 0.1;
        }
      }
    }

    for (const animal of this.animals) {
      animal.rustleCooldown = Math.max(0, animal.rustleCooldown - dt);
      const dist = playerPos.distanceTo(animal.sprite.position);
      const away = animal.sprite.position.clone().sub(playerPos);
      away.y = 0;

      if (dist < 5.2 && away.lengthSq() > 0.01) {
        animal.panic = 1.25;
        animal.target.copy(animal.sprite.position).add(away.normalize().multiplyScalar(11));
        animal.target.x = Math.max(-GAME.WORLD_HALF + 6, Math.min(GAME.WORLD_HALF - 6, animal.target.x));
        animal.target.z = Math.max(-GAME.WORLD_HALF + 6, Math.min(GAME.WORLD_HALF - 6, animal.target.z));

        if (animal.rustleCooldown <= 0) {
          this.audio?.play('animal_rustle', { position: animal.sprite.position, volume: 0.35 });
          animal.rustleCooldown = 3.5;
        }
      }

      animal.nextTargetAt -= dt;
      if (animal.nextTargetAt <= 0 || animal.sprite.position.distanceTo(animal.target) < 1.3) {
        animal.target = this.pickTarget(animal.sprite.position);
        animal.nextTargetAt = 3 + Math.random() * 7;
      }

      const toTarget = animal.target.clone().sub(animal.sprite.position);
      toTarget.y = 0;
      if (toTarget.lengthSq() > 0.01) {
        toTarget.normalize();
        const speed = animal.speed + animal.panic * 2.2;
        animal.sprite.position.addScaledVector(toTarget, speed * dt);
        animal.sprite.scale.x = Math.sign(toTarget.x || 1) * Math.abs(animal.sprite.scale.x);
      }

      animal.panic = Math.max(0, animal.panic - dt * 0.55);
      animal.sprite.position.y = 0.78 + Math.sin(time * 7 + animal.phase) * (animal.panic > 0 ? 0.08 : 0.025);
      animal.shadow.position.x = animal.sprite.position.x;
      animal.shadow.position.z = animal.sprite.position.z;
      (animal.shadow.material as THREE.SpriteMaterial).opacity = 0.35 + animal.panic * 0.13;
    }

    const bfPos = this.butterflyParticles.geometry.attributes.position;
    const arr = bfPos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] += Math.sin(time * 1.2 + i) * 0.005;
      arr[i + 1] = 1.5 + Math.sin(time * 2 + i * 0.7) * 0.5;
      arr[i + 2] += Math.cos(time * 0.9 + i) * 0.005;
    }
    bfPos.needsUpdate = true;
  }

  private pickTarget(from: THREE.Vector3): THREE.Vector3 {
    const radius = 7 + Math.random() * 14;
    const angle = Math.random() * Math.PI * 2;
    return new THREE.Vector3(
      Math.max(-GAME.WORLD_HALF + 6, Math.min(GAME.WORLD_HALF - 6, from.x + Math.cos(angle) * radius)),
      0,
      Math.max(-GAME.WORLD_HALF + 6, Math.min(GAME.WORLD_HALF - 6, from.z + Math.sin(angle) * radius))
    );
  }
}
