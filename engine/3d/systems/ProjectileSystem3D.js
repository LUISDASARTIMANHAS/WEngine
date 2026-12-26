import { Transform3D } from "../components/Transform3D.js";
import { Collider3D } from "../components/Collider3D.js";
import { Velocity3D } from "../components/Velocity3D.js";
import { Projectile } from "../../components/Projectile.js";
import { Health } from "../../components/Health.js";
import { Team } from "../../components/Team.js";

/**
 * Sistema nativo de Projéteis/Balas 3D da WEngine.
 * Move projéteis no espaço 3D, detecta colisão AABB sem empurrar corpos e destrói a bala no impacto.
 */
export class ProjectileSystem3D {
  /**
   * Atualiza todos os projéteis 3D ativos na cena.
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
      const bulletTransform = bullet.getComponent(Transform3D);
      const bulletCollider = bullet.getComponent(Collider3D);

      if (!projectile || !bulletTransform) continue;

      // Move o projétil no espaço 3D
      bulletTransform.position.x += projectile.directionX * projectile.speed * deltaTime;
      bulletTransform.position.y += projectile.directionY * projectile.speed * deltaTime;
      bulletTransform.position.z += projectile.directionZ * projectile.speed * deltaTime;

      if (!bulletCollider) continue;

      const bulletBounds = bulletCollider.getBounds(bulletTransform);
      const bulletTeam = projectile.team ?? bullet.getComponent(Team)?.name ?? "neutral";

      for (const target of entities) {
        if (target === bullet || !target.active || target.destroyed) continue;
        if (target === projectile.owner) continue;
        if (target.getComponent(Projectile)) continue;
        if (projectile.piercing && projectile.hitTargets.has(target)) continue;

        const targetTransform = target.getComponent(Transform3D);
        const targetCollider = target.getComponent(Collider3D);

        if (!targetTransform || !targetCollider) continue;
        if (targetCollider.isTrigger) continue;

        if (projectile.ignoreSameTeam) {
          const targetTeam = target.getComponent(Team)?.name ?? "neutral";
          if (bulletTeam !== "neutral" && targetTeam !== "neutral" && bulletTeam === targetTeam) {
            continue;
          }
        }

        const targetBounds = targetCollider.getBounds(targetTransform);
        if (!this.#intersects(bulletBounds, targetBounds)) {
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
          const vel = target.getComponent(Velocity3D);
          if (vel && vel.mass < 500) {
            vel.velocity.x += (projectile.directionX * projectile.knockback) / vel.mass;
            vel.velocity.y += (projectile.directionY * projectile.knockback) / vel.mass;
            vel.velocity.z += (projectile.directionZ * projectile.knockback) / vel.mass;
          }
        }

        if (typeof projectile.onHit === "function") {
          projectile.onHit(target, bullet);
        }

        scene.engine?.logger?.debugThrottle(
          `projectile3d_hit_${bullet.name}_${target.name}`,
          200,
          "collision",
          "Projétil 3D atingiu alvo.",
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
   * Testa intersecção AABB 3D.
   * @private
   */
  #intersects(a, b) {
    return (
      a.min.x <= b.max.x &&
      a.max.x >= b.min.x &&
      a.min.y <= b.max.y &&
      a.max.y >= b.min.y &&
      a.min.z <= b.max.z &&
      a.max.z >= b.min.z
    );
  }
}
