import { Transform2D } from "../components/Transform2D.js";
import { Collider2D } from "../components/Collider2D.js";
import { Velocity2D } from "../components/Velocity2D.js";

/**
 * Sistema de colisão 2D com suporte a AABB, Círculo, corpos dinâmicos/estáticos,
 * triggers e resposta física (restituição e atrito).
 */
export class CollisionSystem2D {
  /**
   * Resolve colisões entre entidades da cena.
   * @param {import("../../core/Scene.js").Scene} scene
   * @returns {void}
   */
  resolve(scene) {
    const collidableEntities = scene.entities.filter((entity) => {
      return (
        entity.active &&
        !entity.destroyed &&
        entity.getComponent(Transform2D) &&
        entity.getComponent(Collider2D)
      );
    });

    for (let i = 0; i < collidableEntities.length; i += 1) {
      for (let j = i + 1; j < collidableEntities.length; j += 1) {
        const entityA = collidableEntities[i];
        const entityB = collidableEntities[j];

        const transformA = entityA.getComponent(Transform2D);
        const transformB = entityB.getComponent(Transform2D);
        const colliderA = entityA.getComponent(Collider2D);
        const colliderB = entityB.getComponent(Collider2D);

        if (colliderA.isStatic && colliderB.isStatic) continue;

        const isCircleA = colliderA.shape === "circle";
        const isCircleB = colliderB.shape === "circle";

        let manifold = null;

        if (isCircleA && isCircleB) {
          manifold = this.#collideCircles(
            this.#getCircle(transformA, colliderA),
            this.#getCircle(transformB, colliderB)
          );
        } else if (isCircleA && !isCircleB) {
          manifold = this.#collideCircleAABB(
            this.#getCircle(transformA, colliderA),
            this.#getBounds(transformB, colliderB)
          );
        } else if (!isCircleA && isCircleB) {
          const inverted = this.#collideCircleAABB(
            this.#getCircle(transformB, colliderB),
            this.#getBounds(transformA, colliderA)
          );
          if (inverted) {
            manifold = { nx: -inverted.nx, ny: -inverted.ny, penetration: inverted.penetration };
          }
        } else {
          manifold = this.#collideAABBs(
            this.#getBounds(transformA, colliderA),
            this.#getBounds(transformB, colliderB)
          );
        }

        if (!manifold) continue;

        scene.engine?.logger?.debugThrottle(
          `collision_${entityA.name}_${entityB.name}`,
          1000,
          "collision",
          "Colisão 2D detectada.",
          { entityA: entityA.name, entityB: entityB.name }
        );

        if (colliderA.isTrigger || colliderB.isTrigger) {
          continue;
        }

        this.#separateWithPhysics(
          entityA,
          entityB,
          transformA,
          transformB,
          colliderA,
          colliderB,
          manifold
        );
      }
    }
  }

  /**
   * @param {Transform2D} transform
   * @param {Collider2D} collider
   * @returns {{x:number, y:number, width:number, height:number}}
   */
  #getBounds(transform, collider) {
    const width = (collider.width > 0 ? collider.width : transform.width) * transform.scaleX;
    const height = (collider.height > 0 ? collider.height : transform.height) * transform.scaleY;
    return {
      x: transform.x,
      y: transform.y,
      width,
      height,
    };
  }

  /**
   * @param {Transform2D} transform
   * @param {Collider2D} collider
   * @returns {{cx:number, cy:number, r:number}}
   */
  #getCircle(transform, collider) {
    const width = (collider.width > 0 ? collider.width : transform.width) * transform.scaleX;
    const height = (collider.height > 0 ? collider.height : transform.height) * transform.scaleY;
    const r = collider.radius > 0 ? collider.radius : Math.min(width, height) / 2;
    return {
      cx: transform.x + width / 2,
      cy: transform.y + height / 2,
      r,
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
   * @private
   */
  #collideAABBs(a, b) {
    if (!this.isColliding(a, b)) return null;

    const overlapLeft = a.x + a.width - b.x;
    const overlapRight = b.x + b.width - a.x;
    const overlapTop = a.y + a.height - b.y;
    const overlapBottom = b.y + b.height - a.y;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapLeft) return { nx: -1, ny: 0, penetration: minOverlap };
    if (minOverlap === overlapRight) return { nx: 1, ny: 0, penetration: minOverlap };
    if (minOverlap === overlapTop) return { nx: 0, ny: -1, penetration: minOverlap };
    return { nx: 0, ny: 1, penetration: minOverlap };
  }

  /**
   * @private
   */
  #collideCircles(cA, cB) {
    const dx = cA.cx - cB.cx;
    const dy = cA.cy - cB.cy;
    const dist = Math.hypot(dx, dy);
    const minDist = cA.r + cB.r;

    if (dist >= minDist) return null;

    if (dist === 0) {
      return { nx: 1, ny: 0, penetration: minDist };
    }

    return {
      nx: dx / dist,
      ny: dy / dist,
      penetration: minDist - dist,
    };
  }

  /**
   * @private
   */
  #collideCircleAABB(circle, box) {
    const closestX = Math.max(box.x, Math.min(circle.cx, box.x + box.width));
    const closestY = Math.max(box.y, Math.min(circle.cy, box.y + box.height));

    const dx = circle.cx - closestX;
    const dy = circle.cy - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= circle.r * circle.r) return null;

    const dist = Math.sqrt(distSq);
    if (dist === 0) {
      return { nx: 0, ny: -1, penetration: circle.r };
    }

    return {
      nx: dx / dist,
      ny: dy / dist,
      penetration: circle.r - dist,
    };
  }

  /**
   * Separa entidades e aplica resposta de velocidade/restituição.
   * @private
   */
  #separateWithPhysics(entityA, entityB, transformA, transformB, colliderA, colliderB, manifold) {
    const { nx, ny, penetration } = manifold;

    if (!colliderA.isStatic && colliderB.isStatic) {
      transformA.x += nx * penetration;
      transformA.y += ny * penetration;
    } else if (colliderA.isStatic && !colliderB.isStatic) {
      transformB.x -= nx * penetration;
      transformB.y -= ny * penetration;
    } else {
      const half = penetration / 2;
      transformA.x += nx * half;
      transformA.y += ny * half;
      transformB.x -= nx * half;
      transformB.y -= ny * half;
    }

    const velA = entityA.getComponent(Velocity2D);
    const velB = entityB.getComponent(Velocity2D);

    if (!velA && !velB) return;

    const vAx = velA && !colliderA.isStatic ? velA.vx : 0;
    const vAy = velA && !colliderA.isStatic ? velA.vy : 0;
    const vBx = velB && !colliderB.isStatic ? velB.vx : 0;
    const vBy = velB && !colliderB.isStatic ? velB.vy : 0;

    const rvx = vAx - vBx;
    const rvy = vAy - vBy;
    const velAlongNormal = rvx * nx + rvy * ny;

    if (velAlongNormal > 0) return;

    const restitution = Math.min(
      velA?.restitution ?? colliderA.restitution ?? 0,
      velB?.restitution ?? colliderB.restitution ?? 0
    );

    const invMassA = !colliderA.isStatic ? 1 / (velA?.mass ?? 1) : 0;
    const invMassB = !colliderB.isStatic ? 1 / (velB?.mass ?? 1) : 0;
    const invMassSum = invMassA + invMassB;
    if (invMassSum === 0) return;

    const impulseMag = (-(1 + restitution) * velAlongNormal) / invMassSum;
    const impulseX = impulseMag * nx;
    const impulseY = impulseMag * ny;

    if (velA && !colliderA.isStatic) {
      velA.vx += impulseX * invMassA;
      velA.vy += impulseY * invMassA;
    }
    if (velB && !colliderB.isStatic) {
      velB.vx -= impulseX * invMassB;
      velB.vy -= impulseY * invMassB;
    }
  }
}

export { CollisionSystem2D as CollisionSystem };
