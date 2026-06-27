/**
 * EntityRegistry — Object-ID based entity store.
 * All game objects are referenced by string ID, never by mesh reference.
 * This decouples game state from Three.js and simplifies save/load.
 */
import type { Entity } from '../types';

export class EntityRegistry {
  private entities = new Map<string, Entity>();

  register(entity: Entity): void {
    this.entities.set(entity.id, entity);
  }

  get(id: string): Entity | undefined {
    return this.entities.get(id);
  }

  getByType(type: Entity['type']): Entity[] {
    const result: Entity[] = [];
    for (const e of this.entities.values()) {
      if (e.type === type) result.push(e);
    }
    return result;
  }

  remove(id: string): void {
    this.entities.delete(id);
  }

  has(id: string): boolean {
    return this.entities.has(id);
  }

  getAll(): Entity[] {
    return Array.from(this.entities.values());
  }

  clear(): void {
    this.entities.clear();
  }
}
