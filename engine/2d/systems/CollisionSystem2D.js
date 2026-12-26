import { Transform2D } from "../components/Transform2D.js";
import { Collider2D } from "../components/Collider2D.js";

/**
 * Sistema de colisão AABB 2D.
 */
export class CollisionSystem2D {
  /**
   * Resolve colisões básicas entre entidades.
   * @param {import("../../core/Scene.js").Scene} scene
   * @returns {void}
   */
  resolve(scene) {
    const collidableEntities = scene.entities.filter((entity) => {
      return entity.getComponent(Transform2D) && entity.getComponent(Collider2D);
    });

    for (let i = 0; i < collidableEntities.length; i += 1) {
      for (let j = i + 1; j < collidableEntities.length; j += 1) {
        const entityA = collidableEntities[i];
        const entityB = collidableEntities[j];

        const transformA = entityA.getComponent(Transform2D);
        const transformB = entityB.getComponent(Transform2D);
        const colliderA = entityA.getComponent(Collider2D);
        const colliderB = entityB.getComponent(Collider2D);

        const boxA = this.#getBounds(transformA, colliderA);
        const boxB = this.#getBounds(transformB, colliderB);

        if (!this.isColliding(boxA, boxB)) continue;

        scene.engine?.logger?.debug("collision", "Colisão detectada.", {
          entityA: entityA.name,
          entityB: entityB.name,
        });

        if (!colliderA.isStatic && colliderB.isStatic) {
          this.separate(transformA, boxA, boxB);
        } else if (colliderA.isStatic && !colliderB.isStatic) {
          this.separate(transformB, boxB, boxA);
        }
      }
    }
  }

  /**
   * @param {Transform2D} transform
   * @param {Collider2D} collider
   * @returns {{x:number, y:number, width:number, height:number}}
   */
  #getBounds(transform, collider) {
    return {
      x: transform.x,
      y: transform.y,
      width: collider.width > 0 ? collider.width : transform.width,
      height: collider.height > 0 ? collider.height : transform.height,
    };
  }

  /**
   * Verifica colisão entre dois retângulos.
   * @param {{x:number, y:number, width:number, height:number}} a
   * @param {{x:number, y:number, width:number, height:number}} b
   * @returns {boolean}
   */
  isColliding(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  /**
   * Separa entidade dinâmica de uma estática.
   * @param {Transform2D} dynamicTransform
   * @param {{x:number, y:number, width:number, height:number}} dynamicBox
   * @param {{x:number, y:number, width:number, height:number}} staticBox
   * @returns {void}
   */
  separate(dynamicTransform, dynamicBox, staticBox) {
    const overlapLeft = dynamicBox.x + dynamicBox.width - staticBox.x;
    const overlapRight = staticBox.x + staticBox.width - dynamicBox.x;
    const overlapTop = dynamicBox.y + dynamicBox.height - staticBox.y;
    const overlapBottom = staticBox.y + staticBox.height - dynamicBox.y;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapLeft) {
      dynamicTransform.x = staticBox.x - dynamicBox.width;
    } else if (minOverlap === overlapRight) {
      dynamicTransform.x = staticBox.x + staticBox.width;
    } else if (minOverlap === overlapTop) {
      dynamicTransform.y = staticBox.y - dynamicBox.height;
    } else if (minOverlap === overlapBottom) {
      dynamicTransform.y = staticBox.y + staticBox.height;
    }
  }
}

export { CollisionSystem2D as CollisionSystem };
