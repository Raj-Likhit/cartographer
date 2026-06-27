/**
 * Walls - painted boundary curtains that dissolve into fog.
 */
import * as THREE from 'three';
import { GAME } from '../types';

function createBoundaryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const top: number[] = [];
  for (let x = 0; x <= canvas.width; x += 32) {
    top.push(38 + Math.sin(x * 0.025) * 18 + Math.random() * 28);
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, 'rgba(215, 213, 199, 0)');
  gradient.addColorStop(0.22, 'rgba(215, 213, 199, 0.58)');
  gradient.addColorStop(0.62, 'rgba(198, 197, 181, 0.78)');
  gradient.addColorStop(1, 'rgba(103, 123, 119, 0.58)');

  ctx.beginPath();
  ctx.moveTo(0, top[0]);
  for (let i = 1; i < top.length; i++) {
    ctx.lineTo(i * 32, top[i]);
  }
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.strokeStyle = 'rgba(26, 35, 42, 0.54)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, top[0]);
  for (let i = 1; i < top.length; i++) {
    ctx.lineTo(i * 32, top[i]);
  }
  ctx.stroke();

  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * canvas.width;
    const y = 88 + Math.random() * 190;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(26, 35, 42, 0.38)' : 'rgba(255, 249, 220, 0.18)';
    ctx.lineWidth = 2 + Math.random() * 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + 30 + Math.random() * 80,
      y - 22 + Math.random() * 44,
      x + 85 + Math.random() * 120,
      y - 18 + Math.random() * 80,
      x + 150 + Math.random() * 130,
      y + (Math.random() - 0.5) * 66
    );
    ctx.stroke();
  }

  for (let i = 0; i < 26; i++) {
    const x = Math.random() * canvas.width;
    ctx.strokeStyle = 'rgba(26, 35, 42, 0.24)';
    ctx.lineWidth = 2 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(x, 110 + Math.random() * 60);
    ctx.lineTo(x + (Math.random() - 0.5) * 42, 265 + Math.random() * 38);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export class Walls {
  private materials: THREE.MeshBasicMaterial[] = [];
  private readonly baseColor = new THREE.Color(0xd7d5c7);
  private readonly fogColor = new THREE.Color(0x92c8bd);

  constructor(scene: THREE.Scene) {
    const wallHeight = 17;
    const wallLength = GAME.WORLD_SIZE + 8;
    const half = GAME.WORLD_HALF - 1;
    const texture = createBoundaryTexture();

    const wallConfigs = [
      { pos: [0, wallHeight / 2, -half], rot: 0 },
      { pos: [0, wallHeight / 2, half], rot: Math.PI },
      { pos: [-half, wallHeight / 2, 0], rot: Math.PI / 2 },
      { pos: [half, wallHeight / 2, 0], rot: -Math.PI / 2 },
    ];

    for (const cfg of wallConfigs) {
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        color: this.baseColor,
        transparent: true,
        opacity: 0.82,
        alphaTest: 0.02,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      this.materials.push(material);

      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wallLength, wallHeight, 1, 1), material);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mesh.rotation.y = cfg.rot;
      scene.add(mesh);
    }
  }

  setFogColor(color: THREE.Color): void {
    this.fogColor.copy(color);
    for (const m of this.materials) {
      m.color.copy(this.baseColor).lerp(this.fogColor, 0.18);
    }
  }

  setFogDensity(density: number): void {
    const opacity = Math.max(0.55, Math.min(0.86, 0.96 - density * 4.2));
    for (const m of this.materials) {
      m.opacity = opacity;
    }
  }

  setDesaturation(val: number): void {
    for (const m of this.materials) {
      const grey = new THREE.Color(0x9c9c93);
      m.color.copy(this.baseColor).lerp(grey, val).lerp(this.fogColor, 0.12);
    }
  }
}
