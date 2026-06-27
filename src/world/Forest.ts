/**
 * Forest — InstancedMesh foliage: bamboo (tall + short), pine trunks,
 * bloom vines, and grass tufts. All use the wind-sway vertex shader.
 *
 * Total: ~5 instanced groups = 5 draw calls for all vegetation.
 */
import * as THREE from 'three';
import { GAME } from '../types';

import swayVert from '../shaders/sway.vert?raw';
import toonFrag from '../shaders/toon.frag?raw';

function createSwayMaterial(color: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: swayVert,
    fragmentShader: toonFrag,
    uniforms: {
      uTime:         { value: 0 },
      uWindStrength: { value: 0.4 },
      uBendStrength: { value: GAME.BEND_STRENGTH },
      uColor:        { value: new THREE.Color(color) },
      uLightDir:     { value: new THREE.Vector3(0.5, 0.8, 0.3).normalize() },
      uDesaturation: { value: 0 },
      uBrushAmount:  { value: 0.72 },
    },
    vertexColors: true, // Needed for sway weight in color.r
    fog: false,
  });
}

function createBambooGeometry(height: number, radius: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.1, height, 5, 4);

  // Write sway weight into vertex color R: 0 at base, 1 at top
  const colors = new Float32Array(geo.attributes.position.count * 3);
  const posArr = geo.attributes.position.array;
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const y = posArr[i * 3 + 1];
    const weight = Math.max(0, (y + height / 2) / height);
    colors[i * 3]     = weight; // R = sway weight
    colors[i * 3 + 1] = 0;
    colors[i * 3 + 2] = 0;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function createGrassGeometry(): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(0.15, 0.6, 3, 1);

  const colors = new Float32Array(geo.attributes.position.count * 3);
  const posArr = geo.attributes.position.array;
  for (let i = 0; i < geo.attributes.position.count; i++) {
    const y = posArr[i * 3 + 1];
    const weight = Math.max(0, (y + 0.3) / 0.6);
    colors[i * 3] = weight;
    colors[i * 3 + 1] = 0;
    colors[i * 3 + 2] = 0;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function textureFromCanvas(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createPaintedTreeTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.strokeStyle = '#26322a';
  ctx.lineWidth = 14;
  ctx.fillStyle = '#6e5335';
  ctx.beginPath();
  ctx.moveTo(118, 304);
  ctx.bezierCurveTo(112, 236, 116, 170, 126 + variant * 5, 98);
  ctx.bezierCurveTo(140, 170, 143, 236, 136, 304);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const blobs = [
    [88, 92, 58, 42],
    [136, 76, 68, 52],
    [174, 112, 56, 42],
    [116, 132, 74, 46],
    [66, 142, 46, 34],
  ];
  const greens = variant % 2 === 0
    ? ['#245f36', '#347945', '#4d9657']
    : ['#285833', '#3f7d48', '#6c9f55'];

  for (let i = 0; i < blobs.length; i++) {
    const [x, y, rx, ry] = blobs[i];
    ctx.fillStyle = greens[i % greens.length];
    ctx.strokeStyle = '#1d2a21';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(variant + i) * 8, y, rx, ry, Math.sin(i) * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(236, 246, 211, 0.16)';
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.25, y - ry * 0.25, rx * 0.38, ry * 0.22, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  return textureFromCanvas(canvas);
}

function createPaintedRockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#9a8d72';
  ctx.strokeStyle = '#2b302a';
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 96);
  ctx.lineTo(42, 44);
  ctx.lineTo(91, 24);
  ctx.lineTo(134, 62);
  ctx.lineTo(122, 104);
  ctx.lineTo(64, 116);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(49, 54, 46, 0.34)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(46, 52);
  ctx.lineTo(72, 78);
  ctx.lineTo(62, 110);
  ctx.moveTo(91, 26);
  ctx.lineTo(86, 76);
  ctx.lineTo(122, 102);
  ctx.stroke();

  return textureFromCanvas(canvas);
}

function createPaintedGrassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  const colors = ['#315f32', '#497a3d', '#6a9e50', '#224f2d'];
  for (let i = 0; i < 18; i++) {
    const x = 18 + Math.random() * 92;
    const h = 30 + Math.random() * 58;
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 4 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(x, 116);
    ctx.quadraticCurveTo(x + (Math.random() - 0.5) * 36, 100 - h * 0.35, x + (Math.random() - 0.5) * 28, 118 - h);
    ctx.stroke();
  }

  return textureFromCanvas(canvas);
}

export class Forest {
  private materials: THREE.ShaderMaterial[] = [];
  private paintedSprites: THREE.Sprite[] = [];

  constructor(scene: THREE.Scene) {
    const half = GAME.WORLD_HALF - 5;

    // ── Tall bamboo (200 instances) ────────────────────
    const showLegacyMeshFoliage = false;
    if (showLegacyMeshFoliage) {
    const tallMat = createSwayMaterial(0x304a2a);
    this.materials.push(tallMat);
    const tallGeo = createBambooGeometry(6, 0.08);
    const tallMesh = new THREE.InstancedMesh(tallGeo, tallMat, 200);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < 200; i++) {
      dummy.position.set(
        (Math.random() - 0.5) * half * 2,
        3,
        (Math.random() - 0.5) * half * 2
      );
      dummy.rotation.y = Math.random() * Math.PI;
      dummy.scale.setScalar(0.8 + Math.random() * 0.4);
      dummy.updateMatrix();
      tallMesh.setMatrixAt(i, dummy.matrix);
    }
    tallMesh.instanceMatrix.needsUpdate = true;
    scene.add(tallMesh);

    // ── Short bamboo (150 instances) ───────────────────
    const shortMat = createSwayMaterial(0x3d6832);
    this.materials.push(shortMat);
    const shortGeo = createBambooGeometry(3.5, 0.06);
    const shortMesh = new THREE.InstancedMesh(shortGeo, shortMat, 150);

    for (let i = 0; i < 150; i++) {
      dummy.position.set(
        (Math.random() - 0.5) * half * 2,
        1.75,
        (Math.random() - 0.5) * half * 2
      );
      dummy.rotation.y = Math.random() * Math.PI;
      dummy.scale.setScalar(0.7 + Math.random() * 0.5);
      dummy.updateMatrix();
      shortMesh.setMatrixAt(i, dummy.matrix);
    }
    shortMesh.instanceMatrix.needsUpdate = true;
    scene.add(shortMesh);

    // ── Pine trunks (80 instances) ─────────────────────
    const pineMat = createSwayMaterial(0x6b5a3e);
    this.materials.push(pineMat);
    const pineGeo = createBambooGeometry(8, 0.15);
    const pineMesh = new THREE.InstancedMesh(pineGeo, pineMat, 80);

    for (let i = 0; i < 80; i++) {
      dummy.position.set(
        (Math.random() - 0.5) * half * 2,
        4,
        (Math.random() - 0.5) * half * 2
      );
      dummy.scale.set(1, 0.8 + Math.random() * 0.5, 1);
      dummy.updateMatrix();
      pineMesh.setMatrixAt(i, dummy.matrix);
    }
    pineMesh.instanceMatrix.needsUpdate = true;
    scene.add(pineMesh);

    // ── Grass tufts (500 instances) ────────────────────
    const grassMat = createSwayMaterial(0x5e8750);
    this.materials.push(grassMat);
    const grassGeo = createGrassGeometry();
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, 500);

    for (let i = 0; i < 500; i++) {
      dummy.position.set(
        (Math.random() - 0.5) * half * 2,
        0.3,
        (Math.random() - 0.5) * half * 2
      );
      dummy.rotation.y = Math.random() * Math.PI * 2;
      dummy.scale.setScalar(0.6 + Math.random() * 0.8);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i, dummy.matrix);
    }
    grassMesh.instanceMatrix.needsUpdate = true;
    scene.add(grassMesh);

    }

    const treeTextures = [
      createPaintedTreeTexture(0),
      createPaintedTreeTexture(1),
      createPaintedTreeTexture(2),
    ];

    for (let i = 0; i < 145; i++) {
      let x = (Math.random() - 0.5) * half * 2;
      let z = (Math.random() - 0.5) * half * 2;
      const outpostDx = x - GAME.OUTPOST_POSITION[0];
      const outpostDz = z - GAME.OUTPOST_POSITION[2];
      if (Math.sqrt(outpostDx * outpostDx + outpostDz * outpostDz) < 14) {
        x += outpostDx >= 0 ? 14 : -14;
        z -= 10;
      }

      const treeScale = 3.6 + Math.random() * 2.6;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: treeTextures[i % treeTextures.length],
        transparent: true,
        alphaTest: 0.5,
        depthWrite: true,
      }));
      sprite.position.set(x, treeScale * 0.48, z);
      sprite.scale.set(treeScale * 0.92, treeScale * 1.15, 1);
      this.paintedSprites.push(sprite);
      scene.add(sprite);
    }

    const rockTexture = createPaintedRockTexture();

    for (let i = 0; i < 85; i++) {
      const rockScale = 0.9 + Math.random() * 1.8;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: rockTexture,
        transparent: true,
        alphaTest: 0.5,
        depthWrite: true,
      }));
      sprite.position.set(
        (Math.random() - 0.5) * half * 2,
        0.35,
        (Math.random() - 0.5) * half * 2
      );
      sprite.scale.set(rockScale * 1.25, rockScale, 1);
      this.paintedSprites.push(sprite);
      scene.add(sprite);
    }

    const grassTexture = createPaintedGrassTexture();
    for (let i = 0; i < 160; i++) {
      const grassScale = 0.7 + Math.random() * 1.25;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: grassTexture,
        transparent: true,
        alphaTest: 0.5,
        depthWrite: true,
      }));
      sprite.position.set(
        (Math.random() - 0.5) * half * 2,
        grassScale * 0.28,
        (Math.random() - 0.5) * half * 2
      );
      sprite.scale.set(grassScale * 1.5, grassScale, 1);
      this.paintedSprites.push(sprite);
      scene.add(sprite);
    }
  }

  /** Update wind sway uniforms each frame */
  update(time: number): void {
    for (const mat of this.materials) {
      mat.uniforms.uTime.value = time;
    }

    for (let i = 0; i < this.paintedSprites.length; i++) {
      const sprite = this.paintedSprites[i];
      sprite.position.y += Math.sin(time * 0.55 + i) * 0.0008;
    }
  }

  /** Set desaturation across all foliage */
  setDesaturation(val: number): void {
    for (const mat of this.materials) {
      mat.uniforms.uDesaturation.value = val;
    }
  }
}
