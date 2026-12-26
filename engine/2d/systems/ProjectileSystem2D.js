import { Transform2D } from "../components/Transform2D.js";
import { Collider2D } from "../components/Collider2D.js";
import { Velocity2D } from "../components/Velocity2D.js";
import { Projectile } from "../../components/Projectile.js";
import { Health } from "../../components/Health.js";
import { Team } from "../../components/Team.js";

/**
 * Sistema nativo de Projéteis/Balas 2D da WEngine.
 * Move projéteis, detecta impacto sem empurrar corpos e destrói a bala na colisão.
 */
export class ProjectileSystem2D {
  /**
   * Atualiza todos os projéteis 2D ativos na cena.
   * @param {import("../../core/Scene.js").Scene} scene
   * @param {number} deltaTime
   * @returns {void}
   */
  update(scene, deltaTime) {
    if (!scene?.entities) return;

    const entities = scene.entities;

    for (const bullet of entities) {
      if (!bullet.active || bullet.destroyed) continue;

      const projectile = bullet.getComponent(Projectile);
      const bulletTransform = bullet.getComponent(Transform2D);
      const bulletCollider = bullet.getComponent(Collider2D);

      if (!projectile || !bulletTransform) continue;

      // Move o projétil
      bulletTransform.x += projectile.directionX * projectile.speed * deltaTime;
      bulletTransform.y += projectile.directionY * projectile.speed * deltaTime;

      if (!bulletCollider) continue;

      const bulletTeam = projectile.team ?? bullet.getComponent(Team)?.name ?? "neutral";

      for (const target of entities) {
        if (target === bullet || !target.active || target.destroyed) continue;
        if (target === projectile.owner) continue;
        if (target.getComponent(Projectile)) continue;
        if (projectile.piercing && projectile.hitTargets.has(target)) continue;

        const targetTransform = target.getComponent(Transform2D);
        const targetCollider = target.getComponent(Collider2D);

        if (!targetTransform || !targetCollider) continue;
        if (targetCollider.isTrigger) continue;

        if (projectile.ignoreSameTeam) {
          const targetTeam = target.getComponent(Team)?.name ?? "neutral";
          if (bulletTeam !== "neutral" && targetTeam !== "neutral" && bulletTeam === targetTeam) {
            continue;
          }
        }

        if (!this.#intersects(bulletTransform, bulletCollider, targetTransform, targetCollider)) {
          continue;
        }

        projectile.hitTargets.add(target);

        const health =
          target.getComponent(Health) ||
          target.components?.find((c) => typeof c.takeDamage === "function");
        if (health && projectile.damage > 0) {
          health.takeDamage(projectile.damage);
        }

        if (projectile.knockback > 0 && !targetCollider.isStatic && !targetCollider.immovable) {
          const vel = target.getComponent(Velocity2D);
          if (vel && vel.mass < 500) {
            vel.applyImpulse(
              projectile.directionX * projectile.knockback,
              projectile.directionY * projectile.knockback
            );
          }
        }

        if (typeof projectile.onHit === "function") {
          projectile.onHit(target, bullet);
        }

        scene.engine?.logger?.debugThrottle(
          `projectile_hit_${bullet.name}_${target.name}`,
          200,
          "collision",
          "Projétil 2D atingiu alvo.",
          { bullet: bullet.name, target: target.name, damage: projectile.damage }
        );

        if (!projectile.piercing && projectile.destroyOnHit) {
          bullet.destroy();
          break;
        }
      }
    }
  }

  /**
   * Verifica intersecção entre projétil e alvo (AABB ou Círculo).
   * @private
   */
  #intersects(tA, cA, tB, cB) {
    const wA = (cA.width > 0 ? cA.width : tA.width) * tA.scaleX;
    const hA = (cA.height > 0 ? cA.height : tA.height) * tA.scaleY;
    const wB = (cB.width > 0 ? cB.width : tB.width) * tB.scaleX;
    const hB = (cB.height > 0 ? cB.height : tB.height) * tB.scaleY;

    if (cA.shape === "circle" && cB.shape === "circle") {
      const rA = cA.radius > 0 ? cA.radius : Math.min(wA, hA) / 2;
      const rB = cB.radius > 0 ? cB.radius : Math.min(wB, hB) / 2;
      const dx = tA.x + wA / 2 - (tB.x + wB / 2);
      const dy = tA.y + hA / 2 - (tB.y + hB / 2);
      return dx * dx + dy * dy < (rA + rB) * (rA + rB);
    }

    if (cA.shape === "circle") {
      return this.#circleIntersectsAABB(tA.x + wA / 2, tA.y + hA / 2, cA.radius > 0 ? cA.radius : Math.min(wA, hA) / 2, tB.x, tB.y, wB, hB);
    }

    if (cB.shape === "circle") {
      return this.#circleIntersectsAABB(tB.x + wB / 2, tB.y + hB / 2, cB.radius > 0 ? cB.radius : Math.min(wB, hB) / 2, tA.x, tA.y, wA, hA);
    }

    return (
      tA.x < tB.x + wB &&
      tA.x + wA > tB.x &&
      tA.y < tB.y + hB &&
      tA.y + hA > tB.y
    );
  }

  /**
   * @private
   */
  #circleIntersectsAABB(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }
}
