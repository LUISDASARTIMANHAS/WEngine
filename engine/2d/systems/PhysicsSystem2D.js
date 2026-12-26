import { Transform2D } from "../components/Transform2D.js";
import { Velocity2D } from "../components/Velocity2D.js";
import { Collider2D } from "../components/Collider2D.js";

/**
 * Sistema de Física 2D.
 * Atualiza componentes Velocity2D e integra posições em Transform2D.
 */
export class PhysicsSystem2D {
  /**
   * Atualiza física e movimento de todas as entidades dinâmicas 2D.
   * @param {import("../../core/Scene.js").Scene} scene
   * @param {number} deltaTime
   * @returns {void}
   */
  update(scene, deltaTime) {
    if (!scene?.entities) return;

    for (const entity of scene.entities) {
      if (!entity.active || entity.destroyed) continue;

      const transform = entity.getComponent(Transform2D);
      const velocity = entity.getComponent(Velocity2D);
      const collider = entity.getComponent(Collider2D);

      if (!velocity) continue;

      velocity.update(deltaTime);

      if (!transform || collider?.isStatic) continue;

      transform.x += velocity.vx * deltaTime;
      transform.y += velocity.vy * deltaTime;
    }
  }
}

