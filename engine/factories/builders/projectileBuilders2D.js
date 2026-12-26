import { Entity } from "../../core/Entity.js";
import { Transform2D } from "../../2d/components/Transform2D.js";
import { Sprite } from "../../2d/components/Sprite.js";
import { Collider2D } from "../../2d/components/Collider2D.js";
import { Lifetime } from "../../components/Lifetime.js";
import { Tag } from "../../components/Tag.js";
import { Projectile } from "../../components/Projectile.js";
import { Team } from "../../components/Team.js";

/**
 * Constrói um projétil/bala 2D nativo da engine.
 * Configurado com `isTrigger: true` para nunca empurrar objetos/jogadores fisicamente.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildBullet2D(options = {}) {
  const width = options.width ?? options.size ?? 10;
  const height = options.height ?? options.size ?? 10;
  const shape = options.shape ?? "circle";
  const owner = options.owner ?? null;
  const ownerTeam = options.team ?? owner?.getComponent?.(Team)?.name ?? "neutral";

  return new Entity(options.name ?? "Bullet2D")
    .add(new Transform2D(options.x ?? 0, options.y ?? 0, width, height))
    .add(
      new Sprite({
        color: options.color ?? "#facc15",
        width,
        height,
        shape,
      })
    )
    .add(
      new Collider2D({
        width,
        height,
        radius: shape === "circle" ? Math.min(width, height) / 2 : 0,
        shape: shape === "circle" ? "circle" : "aabb",
        isStatic: false,
        isTrigger: true,
      })
    )
    .add(
      new Projectile({
        speed: options.speed ?? 450,
        directionX: options.directionX ?? 1,
        directionY: options.directionY ?? 0,
        damage: options.damage ?? 10,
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
 * Registra os builders padrão de projéteis 2D na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerGeneric=false]
 * @returns {void}
 */
export function registerDefaultProjectileBuilders2D(entityFactory, registerGeneric = false) {
  entityFactory.register("bullet2d", buildBullet2D);
  entityFactory.register("bala2d", buildBullet2D);

  if (registerGeneric) {
    entityFactory.register("bullet", buildBullet2D);
    entityFactory.register("bala", buildBullet2D);
  }
}
