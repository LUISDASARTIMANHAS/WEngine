import { Entity } from "../../core/Entity.js";
import { Transform3D } from "../../3d/components/Transform3D.js";
import { Mesh3D } from "../../3d/components/Mesh3D.js";
import { Material3D } from "../../3d/components/Material3D.js";
import { Collider3D } from "../../3d/components/Collider3D.js";
import { Lifetime } from "../../components/Lifetime.js";
import { Tag } from "../../components/Tag.js";
import { Projectile } from "../../components/Projectile.js";
import { Team } from "../../components/Team.js";

/**
 * Constrói um projétil/bala 3D nativo da engine.
 * Configurado com `isTrigger: true` para nunca empurrar objetos/jogadores fisicamente.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildBullet3D(options = {}) {
  const size = options.size ?? 0.28;
  const color = options.color ?? [1.0, 0.85, 0.15, 1.0];
  const owner = options.owner ?? null;
  const ownerTeam = options.team ?? owner?.getComponent?.(Team)?.name ?? "neutral";

  return new Entity(options.name ?? "Bullet3D")
    .add(
      new Transform3D(
        options.x ?? 0,
        options.y ?? 0,
        options.z ?? 0,
        0,
        0,
        0,
        size,
        size,
        size
      )
    )
    .add(Mesh3D.createSphere(0.5, 10, 10, color))
    .add(
      new Material3D({
        color,
        specular: [1.0, 1.0, 1.0],
        shininess: 64,
      })
    )
    .add(
      new Collider3D({
        width: 1,
        height: 1,
        depth: 1,
        isStatic: false,
        isTrigger: true,
      })
    )
    .add(
      new Projectile({
        speed: options.speed ?? 32,
        directionX: options.directionX ?? 0,
        directionY: options.directionY ?? 0,
        directionZ: options.directionZ ?? 1,
        damage: options.damage ?? 15,
        owner,
        team: ownerTeam,
        destroyOnHit: options.destroyOnHit ?? true,
        ignoreSameTeam: options.ignoreSameTeam ?? true,
        piercing: options.piercing ?? false,
        knockback: options.knockback ?? 0,
        onHit: options.onHit ?? null,
      })
    )
    .add(new Lifetime(options.lifetime ?? 2.5))
    .add(new Team(ownerTeam))
    .add(new Tag("bullet"));
}

/**
 * Registra os builders padrão de projéteis 3D na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerGeneric=false]
 * @returns {void}
 */
export function registerDefaultProjectileBuilders3D(entityFactory, registerGeneric = false) {
  entityFactory.register("bullet3d", buildBullet3D);
  entityFactory.register("bala3d", buildBullet3D);

  if (registerGeneric) {
    entityFactory.register("bullet", buildBullet3D);
    entityFactory.register("bala", buildBullet3D);
  }
}
