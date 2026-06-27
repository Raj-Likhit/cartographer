/**
 * ImmersiveDetails - low-cost illustrated set dressing.
 * Uses instanced planes/points to add brush texture and depth without mesh clutter.
 */
import * as THREE from 'three';
import { GAME } from '../types';

type DetailLayer = {
  mesh: THREE.InstancedMesh;
  material: THREE.MeshBasicMaterial;
};

function textureFromCanvas(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createBrushStrokeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const colors = ['rgba(31, 70, 40, 0.55)', 'rgba(92, 135, 80, 0.46)', 'rgba(214, 191, 120, 0.3)'];
  for (let i = 0; i < 10; i++) {
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 5 + Math.random() * 12;
    ctx.beginPath();
    ctx.moveTo(22 + Math.random() * 16, 46 + (Math.random() - 0.5) * 30);
    ctx.bezierCurveTo(
      80, 20 + Math.random() * 55,
      154, 18 + Math.random() * 60,
      232 - Math.random() * 20, 44 + (Math.random() - 0.5) * 32
    );
    ctx.stroke();
  }

  return textureFromCanvas(canvas);
}

function createReedTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';

  for (let i = 0; i < 16; i++) {
    const x = 18 + Math.random() * 124;
    const h = 72 + Math.random() * 150;
    ctx.strokeStyle = i % 3 === 0 ? '#172821' : '#2f5b3a';
    ctx.lineWidth = 3 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(x, 246);
    ctx.bezierCurveTo(x - 22 + Math.random() * 44, 210, x - 18 + Math.random() * 36, 246 - h * 0.62, x + (Math.random() - 0.5) * 38, 246 - h);
    ctx.stroke();
  }

  return textureFromCanvas(canvas);
}

function createMoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
  gradient.addColorStop(0, 'rgba(255, 235, 160, 0.9)');
  gradient.addColorStop(0.42, 'rgba(255, 235, 160, 0.24)');
  gradient.addColorStop(1, 'rgba(255, 235, 160, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return textureFromCanvas(canvas);
}

function createLayer(texture: THREE.Texture, count: number, opacity: number): DetailLayer {
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity,
      alphaTest: 0.5,
      depthWrite: true,
      side: THREE.DoubleSide,
    }),
    count
  );
  return { mesh, material: mesh.material as THREE.MeshBasicMaterial };
}

export class ImmersiveDetails {
  private readonly groundLayer: DetailLayer;
  private readonly reedLayer: DetailLayer;
  private readonly motes: THREE.Points;
  private readonly motePositions: Float32Array;
  private readonly dummy = new THREE.Object3D();

  constructor(scene: THREE.Scene) {
    const half = GAME.WORLD_HALF - 5;

    this.groundLayer = createLayer(createBrushStrokeTexture(), 260, 0.72);
    for (let i = 0; i < this.groundLayer.mesh.count; i++) {
      const scale = 2.2 + Math.random() * 7.5;
      this.dummy.position.set(
        (Math.random() - 0.5) * half * 2,
        0.052 + Math.random() * 0.025,
        (Math.random() - 0.5) * half * 2
      );
      this.dummy.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
      this.dummy.scale.set(scale, 0.45 + Math.random() * 1.1, 1);
      this.dummy.updateMatrix();
      this.groundLayer.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.groundLayer.mesh.instanceMatrix.needsUpdate = true;
    scene.add(this.groundLayer.mesh);

    this.reedLayer = createLayer(createReedTexture(), 90, 0.78);
    for (let i = 0; i < this.reedLayer.mesh.count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const ring = 21 + Math.random() * 45;
      const x = Math.cos(angle) * ring + (Math.random() - 0.5) * 22;
      const z = Math.sin(angle) * ring + (Math.random() - 0.5) * 22;
      const scale = 1.3 + Math.random() * 2.9;
      this.dummy.position.set(
        Math.max(-half, Math.min(half, x)),
        scale * 0.5,
        Math.max(-half, Math.min(half, z))
      );
      this.dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      this.dummy.scale.set(scale * 0.85, scale * 1.35, 1);
      this.dummy.updateMatrix();
      this.reedLayer.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.reedLayer.mesh.instanceMatrix.needsUpdate = true;
    scene.add(this.reedLayer.mesh);

    const moteCount = 120;
    this.motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      this.motePositions[i * 3] = (Math.random() - 0.5) * (GAME.WORLD_SIZE - 10);
      this.motePositions[i * 3 + 1] = 0.9 + Math.random() * 4.8;
      this.motePositions[i * 3 + 2] = (Math.random() - 0.5) * (GAME.WORLD_SIZE - 10);
    }

    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(this.motePositions, 3));
    this.motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({
      map: createMoteTexture(),
      color: 0xffe8a0,
      size: 0.35,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    }));
    scene.add(this.motes);
  }

  update(time: number): void {
    const arr = this.motePositions;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] += Math.sin(time * 0.45 + i) * 0.002;
      arr[i + 1] += Math.sin(time * 0.6 + i * 0.4) * 0.0018;
      arr[i + 2] += Math.cos(time * 0.32 + i) * 0.002;
    }
    this.motes.geometry.attributes.position.needsUpdate = true;

    this.reedLayer.material.opacity = 0.72 + Math.sin(time * 0.55) * 0.06;
  }
}
