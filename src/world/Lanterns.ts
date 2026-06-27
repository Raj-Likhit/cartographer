/**
 * LanternSystem — Bloom Lantern safe zones.
 *
 * Each lantern is a glowing sphere + point light within a 4m radius.
 * Standing inside the radius pauses and recovers Composure.
 * Extinguished lanterns can be relit by holding E for 2 seconds.
 */
import * as THREE from 'three';
import { GAME } from '../types';
import type { Entity } from '../types';
import { EntityRegistry } from '../core/EntityRegistry';
import { LANTERN_DEFS } from '../content/lanterns';

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  gradient.addColorStop(0, 'rgba(255, 238, 184, 0.95)');
  gradient.addColorStop(0.35, 'rgba(173, 126, 204, 0.54)');
  gradient.addColorStop(1, 'rgba(173, 126, 204, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

const GLOW_TEXTURE = createGlowTexture();

function createLanternTexture(lit: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#1a232a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(78, 302);
  ctx.bezierCurveTo(72, 230, 76, 150, 82, 64);
  ctx.stroke();

  ctx.strokeStyle = '#564b45';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(78, 302);
  ctx.bezierCurveTo(72, 230, 76, 150, 82, 64);
  ctx.stroke();

  const glow = lit
    ? ctx.createRadialGradient(83, 63, 5, 83, 63, 62)
    : ctx.createRadialGradient(83, 63, 5, 83, 63, 44);
  glow.addColorStop(0, lit ? 'rgba(255, 236, 171, 0.96)' : 'rgba(80, 72, 82, 0.55)');
  glow.addColorStop(0.45, lit ? 'rgba(155, 122, 184, 0.72)' : 'rgba(52, 48, 56, 0.42)');
  glow.addColorStop(1, 'rgba(155, 122, 184, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(83, 64, lit ? 62 : 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lit ? '#9b7ab8' : '#343038';
  ctx.strokeStyle = '#1a232a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(83, 64, 26, 34, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(243, 232, 193, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 55);
  ctx.quadraticCurveTo(83, 40, 102, 56);
  ctx.moveTo(63, 74);
  ctx.quadraticCurveTo(83, 90, 103, 74);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export class LanternSystem {
  private registry: EntityRegistry;
  private lanternStates: Map<string, { lit: boolean; mesh: THREE.Group }> = new Map();

  constructor(scene: THREE.Scene, registry: EntityRegistry) {
    this.registry = registry;
    for (const def of LANTERN_DEFS) {
      const group = new THREE.Group();
      group.position.set(def.position[0], def.position[1], def.position[2]);

      // Painted lantern sprite, split into post/body so relight can update the body.
      const post = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createLanternTexture(false),
        transparent: true,
        alphaTest: 0.03,
        depthWrite: false,
        opacity: 0.98,
      }));
      post.position.y = 1.45;
      post.scale.set(1.25, 2.7, 1);
      group.add(post);

      const head = new THREE.Sprite(new THREE.SpriteMaterial({
        map: createLanternTexture(def.lit),
        transparent: true,
        alphaTest: 0.03,
        depthWrite: false,
        opacity: def.lit ? 0.95 : 0.52,
      }));
      head.position.y = 1.45;
      head.scale.set(1.25, 2.7, 1);
      group.add(head);

      // Glow sprite (soft bloom effect)
      if (def.lit) {
        const spriteMat = new THREE.SpriteMaterial({
          color: 0x9b7ab8,
          map: GLOW_TEXTURE,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(3, 3, 1);
        sprite.position.y = 2.6;
        group.add(sprite);
      }

      scene.add(group);
      this.lanternStates.set(def.id, { lit: def.lit, mesh: group });

      // Register entity
      const entity: Entity = {
        id: def.id,
        type: 'lantern',
        position: new THREE.Vector3(def.position[0], def.position[1], def.position[2]),
        mesh: group,
        data: { lit: def.lit, sector: def.sector },
      };
      registry.register(entity);
    }
  }

  /** Check if the given world position is within any LIT lantern's safe zone */
  isInSafeZone(pos: THREE.Vector3): boolean {
    for (const [id, state] of this.lanternStates) {
      if (!state.lit) continue;
      const entity = this.registry.get(id);
      if (!entity) continue;
      const dist = pos.distanceTo(entity.position);
      if (dist <= GAME.LANTERN_RADIUS) return true;
    }
    return false;
  }

  /** Check if player is also in the outpost zone */
  isInOutpostZone(pos: THREE.Vector3): boolean {
    const op = GAME.OUTPOST_POSITION;
    const dx = pos.x - op[0];
    const dz = pos.z - op[2];
    return Math.sqrt(dx * dx + dz * dz) < 6; // 6m outpost radius
  }

  /** Relight an extinguished lantern */
  relight(id: string): void {
    const state = this.lanternStates.get(id);
    const entity = this.registry.get(id);
    if (!state || !entity) return;

    state.lit = true;
    entity.data['lit'] = true;

    // Update visuals
    const head = state.mesh.children[1] as THREE.Sprite;
    const headMat = head.material as THREE.SpriteMaterial;
    headMat.map = createLanternTexture(true);
    headMat.opacity = 0.95;
    headMat.needsUpdate = true;

    // Add glow sprite
    const spriteMat = new THREE.SpriteMaterial({
      color: 0x9b7ab8,
      map: GLOW_TEXTURE,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(3, 3, 1);
    sprite.position.y = 2.6;
    state.mesh.add(sprite);
  }

  /** Find the nearest extinguished lantern within interact range */
  getNearestExtinguished(pos: THREE.Vector3, range: number): Entity | null {
    let nearest: Entity | null = null;
    let nearestDist = range;

    for (const [id, state] of this.lanternStates) {
      if (state.lit) continue;
      const entity = this.registry.get(id);
      if (!entity) continue;
      const dist = pos.distanceTo(entity.position);
      if (dist < nearestDist) {
        nearest = entity;
        nearestDist = dist;
      }
    }
    return nearest;
  }

  /** Gentle glow pulse animation */
  update(time: number): void {
    for (const [, state] of this.lanternStates) {
      if (!state.lit) continue;
      const head = state.mesh.children[1] as THREE.Sprite;
      const pulse = 0.85 + Math.sin(time * 1.5) * 0.1;
      (head.material as THREE.SpriteMaterial).opacity = pulse;
    }
  }
}
