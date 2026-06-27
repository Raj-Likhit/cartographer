/**
 * AnomalySystem — Places anomaly geometry in the world and handles
 * proximity detection for the sketch mechanic.
 *
 * Each anomaly gets a unique procedural mesh + a "living detail" particle.
 */
import * as THREE from 'three';
import { GAME } from '../types';
import type { Entity } from '../types';
import { EntityRegistry } from '../core/EntityRegistry';
import { ANOMALY_DEFS } from '../content/anomalies';

const INK_OUTLINE = new THREE.MeshBasicMaterial({
  color: 0x1a232a,
  side: THREE.BackSide,
});

function createInkMaterial(color: number): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ color });
}

function addInkOutlines(group: THREE.Group): void {
  const meshes: THREE.Mesh[] = [];
  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry) {
      meshes.push(child);
    }
  });

  for (const mesh of meshes) {
    const outline = new THREE.Mesh(mesh.geometry, INK_OUTLINE);
    outline.scale.setScalar(1.06);
    outline.renderOrder = -1;
    mesh.add(outline);
  }
}

function textureFromCanvas(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createBreathingWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = 'rgba(207, 205, 188, 0.88)';
  ctx.strokeStyle = '#1a232a';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(54, 316);
  ctx.lineTo(44, 86);
  ctx.lineTo(102, 54);
  ctx.lineTo(164, 76);
  ctx.lineTo(231, 42);
  ctx.lineTo(318, 65);
  ctx.lineTo(408, 48);
  ctx.lineTo(462, 98);
  ctx.lineTo(452, 318);
  ctx.lineTo(376, 340);
  ctx.lineTo(285, 318);
  ctx.lineTo(186, 346);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const blush = ctx.createRadialGradient(260, 190, 20, 260, 190, 210);
  blush.addColorStop(0, 'rgba(201, 73, 61, 0.22)');
  blush.addColorStop(1, 'rgba(201, 73, 61, 0)');
  ctx.fillStyle = blush;
  ctx.fillRect(44, 42, 420, 310);

  ctx.strokeStyle = 'rgba(26, 35, 42, 0.48)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    const x = 92 + i * 43 + Math.sin(i) * 13;
    ctx.beginPath();
    ctx.moveTo(x, 82 + Math.random() * 40);
    ctx.bezierCurveTo(x - 24, 146, x + 34, 208, x - 8, 314);
    ctx.stroke();
  }

  ctx.fillStyle = '#111820';
  for (let i = 0; i < 7; i++) {
    const x = 96 + i * 52;
    ctx.beginPath();
    ctx.ellipse(x, 178 + Math.sin(i) * 16, 18, 46, Math.sin(i) * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(243, 232, 193, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(78, 120);
  ctx.bezierCurveTo(168, 102, 288, 118, 438, 96);
  ctx.moveTo(92, 274);
  ctx.bezierCurveTo(194, 304, 304, 262, 430, 292);
  ctx.stroke();

  return textureFromCanvas(canvas);
}

function createAnomalyGeometry(id: string): THREE.Group {
  const group = new THREE.Group();
  const mat = createInkMaterial(0xd1d0c4);
  const redMat = createInkMaterial(0xc86a48);
  const brassMat = createInkMaterial(0xc69545);
  const woodMat = createInkMaterial(0x7b6548);
  const barkMat = createInkMaterial(0x554635);

  switch (id) {
    case 'stone_colossus': {
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 8), mat);
      palm.position.set(0, 4.1, 0);
      palm.scale.set(1.45, 0.74, 1.02);
      palm.rotation.z = 0.32;
      group.add(palm);

      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 2.2, 9), mat);
      wrist.position.set(-0.95, 2.8, 0);
      wrist.rotation.z = -0.72;
      wrist.scale.z = 0.85;
      group.add(wrist);

      for (let i = 0; i < 5; i++) {
        const height = 2.35 + i * 0.12 + (i === 2 ? 0.45 : 0);
        const x = -1.08 + i * 0.54;
        const radius = i === 0 ? 0.22 : 0.18;
        const finger = new THREE.Mesh(
          new THREE.CylinderGeometry(radius * 0.76, radius, height, 9),
          mat
        );
        finger.position.set(x, 5.72 + (i % 2) * 0.16, 0);
        finger.rotation.z = 0.18 + (i - 2) * 0.055;
        finger.rotation.x = (i - 2) * 0.035;
        group.add(finger);

        const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.78, 9, 6), mat);
        tip.position.set(x + Math.sin(finger.rotation.z) * height * 0.52, 6.9 + height * 0.38, 0);
        tip.scale.set(1, 0.76, 0.9);
        group.add(tip);

        const knuckle = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.08, 8, 6), mat);
        knuckle.position.set(x * 0.92, 5.12, 0.04);
        knuckle.scale.set(1.15, 0.52, 0.72);
        group.add(knuckle);
      }
      break;
    }
    case 'inverted_shrine': {
      // Torii gate upside down
      const pillarGeo = new THREE.CylinderGeometry(0.15, 0.15, 4, 6);
      const pillarMat = redMat;
      const p1 = new THREE.Mesh(pillarGeo, pillarMat);
      p1.position.set(-1.5, 2, 0);
      const p2 = new THREE.Mesh(pillarGeo, pillarMat);
      p2.position.set(1.5, 2, 0);
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.3, 0.3),
        pillarMat
      );
      beam.position.y = 4.2;
      group.add(p1, p2, beam);
      // Flip upside down
      group.rotation.x = Math.PI;
      group.position.y = 8;
      break;
    }
    case 'breathing_wall': {
      const wallSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createBreathingWallTexture(),
        transparent: true,
        alphaTest: 0.03,
        depthWrite: false,
      }));
      wallSprite.position.y = 4.2;
      wallSprite.scale.set(12, 9, 1);
      wallSprite.name = 'breathing_surface';
      group.add(wallSprite);
      break;
    }
    case 'memory_garden': {
      // Circular clearing with bench
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.3, 0.6),
        woodMat
      );
      bench.position.y = 0.5;
      group.add(bench);
      // Dead trees ring
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.15, 4, 5),
          barkMat
        );
        trunk.position.set(Math.cos(angle) * 6, 2, Math.sin(angle) * 6);
        trunk.rotation.z = (Math.random() - 0.5) * 0.2;
        group.add(trunk);
      }
      break;
    }
    case 'clockwork_sentinel': {
      // Mechanical figure
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 8, 8), mat);
      body.position.y = 4;
      const headGeo = new THREE.SphereGeometry(1, 8, 6);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.y = 9;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 4, 5), mat);
      arm.position.set(1.5, 6, 0);
      arm.rotation.z = -Math.PI / 4; // Points north-ish
      group.add(body, head, arm);
      break;
    }
    case 'drowned_bell_tower': {
      // Half-buried tower top
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.8, 4, 6),
        mat
      );
      tower.position.y = 2;
      const bell = new THREE.Mesh(
        new THREE.SphereGeometry(0.6, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2),
        brassMat
      );
      bell.position.y = 3.5;
      group.add(tower, bell);
      break;
    }
    case 'childs_cairn': {
      // Stack of stones
      for (let i = 0; i < 7; i++) {
        const size = 0.4 - i * 0.04;
        const stone = new THREE.Mesh(
          new THREE.SphereGeometry(size, 5, 4),
          mat
        );
        stone.position.y = i * (size * 1.5) + size;
        stone.position.x = (Math.random() - 0.5) * 0.05;
        group.add(stone);
      }
      break;
    }
  }
  addInkOutlines(group);
  return group;
}

export class AnomalySystem {
  private registry: EntityRegistry;

  constructor(scene: THREE.Scene, registry: EntityRegistry) {
    this.registry = registry;
    for (const def of ANOMALY_DEFS) {
      const meshGroup = createAnomalyGeometry(def.id);
      meshGroup.position.set(def.position[0], def.position[1], def.position[2]);
      scene.add(meshGroup);

      const entity: Entity = {
        id: def.id,
        type: 'anomaly',
        position: new THREE.Vector3(def.position[0], def.position[1], def.position[2]),
        mesh: meshGroup,
        data: {
          anomalyType: def.type,
          name: def.name,
          sector: def.sector,
          sketched: false,
          lore: def.loreFragment,
        },
      };
      this.registry.register(entity);
    }
  }

  /** Find the nearest primary anomaly within sketch range */
  getNearbyAnomaly(pos: THREE.Vector3): Entity | null {
    const anomalies = this.registry.getByType('anomaly');
    let nearest: Entity | null = null;
    let nearestDist: number = GAME.SKETCH_RANGE;

    for (const a of anomalies) {
      if (a.data['anomalyType'] !== 'primary') continue;
      if (a.data['sketched'] === true) continue;
      const dist = pos.distanceTo(a.position);
      if (dist < nearestDist) {
        nearest = a;
        nearestDist = dist;
      }
    }
    return nearest;
  }

  /** Animate living details */
  update(time: number): void {
    // Breathing Wall: scale pulse
    const wall = this.registry.get('breathing_wall');
    if (wall?.mesh) {
      const surface = (wall.mesh as THREE.Group).getObjectByName('breathing_surface');
      if (surface) {
        const breathCycle = Math.sin(time * (Math.PI / 4)); // 8-second cycle
        surface.scale.x = 12 * (1 + breathCycle * 0.035);
        surface.scale.y = 9 * (1 + breathCycle * 0.055);
      }
    }

    // Clockwork Sentinel: slow gear tick (arm rotation)
    const sentinel = this.registry.get('clockwork_sentinel');
    if (sentinel?.mesh) {
      const arm = (sentinel.mesh as THREE.Group).children[2];
      if (arm) {
        // One tiny tick every ~47 seconds
        const tick = Math.floor(time / 47);
        arm.rotation.z = -Math.PI / 4 + tick * 0.02;
      }
    }
  }
}
