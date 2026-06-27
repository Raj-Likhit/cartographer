import * as THREE from 'three';
import { GAME } from '../types';

type PaperCharm = {
  position: THREE.Vector3;
  phase: number;
  rotation: THREE.Euler;
};

function createCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const gradient = ctx.createRadialGradient(120, 62, 10, 128, 66, 104);
  gradient.addColorStop(0, 'rgba(245, 246, 226, 0.82)');
  gradient.addColorStop(0.62, 'rgba(215, 232, 215, 0.42)');
  gradient.addColorStop(1, 'rgba(215, 232, 215, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(82, 68, 58, 24, -0.1, 0, Math.PI * 2);
  ctx.ellipse(130, 56, 72, 30, 0.04, 0, Math.PI * 2);
  ctx.ellipse(178, 72, 48, 20, 0.12, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createMountain(points: Array<[number, number]>, color: number, opacity: number): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) {
    shape.lineTo(x, y);
  }
  shape.lineTo(points[0][0], points[0][1]);

  const geometry = new THREE.ShapeGeometry(shape);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  return new THREE.Mesh(geometry, material);
}

export class AnimeBackdrop {
  private readonly group = new THREE.Group();
  private readonly cloudSprites: THREE.Sprite[] = [];
  private readonly paperMesh: THREE.InstancedMesh;
  private readonly paperCharms: PaperCharm[] = [];
  private readonly dummy = new THREE.Object3D();

  constructor(scene: THREE.Scene) {
    scene.add(this.group);

    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(13, 64),
      new THREE.MeshBasicMaterial({
        color: 0xf4ca68,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    sun.position.set(28, 25, -67);
    this.group.add(sun);

    const rearMountains = createMountain(
      [[-82, -2], [-58, 11], [-42, 3], [-18, 18], [4, 4], [25, 15], [48, 0], [82, 12], [82, -8], [-82, -8]],
      0x5fa89f,
      0.44
    );
    rearMountains.position.set(0, 4, -68);
    this.group.add(rearMountains);

    const nearMountains = createMountain(
      [[-82, -3], [-66, 8], [-45, 0], [-24, 12], [-2, 1], [18, 9], [40, -1], [63, 10], [82, 0], [82, -10], [-82, -10]],
      0x447b75,
      0.34
    );
    nearMountains.position.set(0, 2, -62);
    this.group.add(nearMountains);

    const cloudTexture = createCloudTexture();
    const cloudMaterial = new THREE.SpriteMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });

    const cloudData: Array<[number, number, number, number]> = [
      [-38, 20, -48, 12],
      [36, 17, -52, 9],
      [4, 29, -64, 15],
      [-58, 12, -38, 7],
    ];

    for (const [x, y, z, scale] of cloudData) {
      const cloud = new THREE.Sprite(cloudMaterial.clone());
      cloud.position.set(x, y, z);
      cloud.scale.set(scale * 2.4, scale, 1);
      this.cloudSprites.push(cloud);
      this.group.add(cloud);
    }

    const pathMaterial = new THREE.MeshBasicMaterial({
      color: 0xd6bf78,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let i = 0; i < 11; i++) {
      const stroke = new THREE.Mesh(new THREE.PlaneGeometry(7 + i * 1.1, 1.6), pathMaterial);
      stroke.rotation.x = -Math.PI / 2;
      stroke.rotation.z = -0.22 + Math.sin(i) * 0.28;
      stroke.position.set(-17.5 + Math.sin(i * 1.6) * 2.4, 0.035, 54 - i * 9.5);
      this.group.add(stroke);
    }

    const paperGeometry = new THREE.PlaneGeometry(0.32, 0.52);
    const paperMaterial = new THREE.MeshBasicMaterial({
      color: 0xf4ecd8,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.paperMesh = new THREE.InstancedMesh(paperGeometry, paperMaterial, 90);

    for (let i = 0; i < 90; i++) {
      const charm: PaperCharm = {
        position: new THREE.Vector3(
          (Math.random() - 0.5) * (GAME.WORLD_SIZE - 12),
          2.2 + Math.random() * 8.5,
          (Math.random() - 0.5) * (GAME.WORLD_SIZE - 12)
        ),
        phase: Math.random() * Math.PI * 2,
        rotation: new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        ),
      };
      this.paperCharms.push(charm);
      this.setPaperMatrix(i, 0);
    }

    this.paperMesh.instanceMatrix.needsUpdate = true;
    this.group.add(this.paperMesh);
  }

  update(time: number): void {
    for (let i = 0; i < this.cloudSprites.length; i++) {
      const cloud = this.cloudSprites[i];
      cloud.position.x += Math.sin(time * 0.15 + i) * 0.004;
      cloud.position.y += Math.cos(time * 0.18 + i) * 0.003;
    }

    for (let i = 0; i < this.paperCharms.length; i++) {
      this.setPaperMatrix(i, time);
    }
    this.paperMesh.instanceMatrix.needsUpdate = true;
  }

  private setPaperMatrix(index: number, time: number): void {
    const charm = this.paperCharms[index];
    const bob = Math.sin(time * 0.9 + charm.phase) * 0.18;
    this.dummy.position.set(charm.position.x, charm.position.y + bob, charm.position.z);
    this.dummy.rotation.set(
      charm.rotation.x + Math.sin(time * 0.35 + charm.phase) * 0.15,
      charm.rotation.y + time * 0.12,
      charm.rotation.z + Math.cos(time * 0.27 + charm.phase) * 0.2
    );
    this.dummy.scale.setScalar(0.75 + Math.sin(charm.phase) * 0.18);
    this.dummy.updateMatrix();
    this.paperMesh.setMatrixAt(index, this.dummy.matrix);
  }
}
