import { Component } from "../core/Component.js";
import { Transform2D } from "../2d/components/Transform2D.js";
import { Transform3D } from "../3d/components/Transform3D.js";
import { Team } from "./Team.js";

/**
 * Componente nativo de arma para disparo de projéteis em 2D e 3D.
 */
export class Weapon extends Component {
  /**
   * @param {object} [options={}]
   * @param {number} [options.damage=10] Dano de cada projétil
   * @param {number} [options.fireRate=0.25] Intervalo mínimo entre disparos (segundos)
   * @param {number} [options.projectileSpeed=420] Velocidade do projétil (px/s em 2D, u/s em 3D)
   * @param {number} [options.projectileSize] Tamanho do projétil (padrão: 10 em 2D, 0.28 em 3D)
   * @param {string|number[]} [options.projectileColor] Cor do projétil
   * @param {number} [options.projectileLifetime=2.5] Tempo de vida do projétil (segundos)
   * @param {number} [options.knockback=0] Impulso opcional aplicado no impacto
   * @param {boolean} [options.ignoreSameTeam=true] Ignora fogo amigo
   * @param {boolean} [options.piercing=false] Atravessa alvos sem destruir na hora
   * @param {string} [options.bulletType] Chave explícita na EntityFactory (opcional)
   * @param {((target: import("../core/Entity.js").Entity, bullet: import("../core/Entity.js").Entity) => void)|null} [options.onHit=null]
   */
  constructor(options = {}) {
    super();

    this.damage = options.damage ?? 10;
    this.fireRate = options.fireRate ?? 0.25;
    this.projectileSpeed = options.projectileSpeed ?? 420;
    this.projectileSize = options.projectileSize ?? null;
    this.projectileColor = options.projectileColor ?? null;
    this.projectileLifetime = options.projectileLifetime ?? 2.5;
    this.knockback = options.knockback ?? 0;
    this.ignoreSameTeam = options.ignoreSameTeam ?? true;
    this.piercing = options.piercing ?? false;
    this.bulletType = options.bulletType ?? null;
    this.onHit = options.onHit ?? null;

    /**
     * Tempo restante até poder atirar novamente.
     * @type {number}
     */
    this.cooldown = 0;
  }

  /**
   * Atualiza o cooldown da arma.
   * @param {number} deltaTime
   * @returns {void}
   */
  update(deltaTime) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - deltaTime);
    }
  }

  /**
   * Dispara um projétil na direção informada (2D ou 3D automático).
   * @param {number} directionX
   * @param {number} directionY
   * @param {number} [directionZ=0]
   * @returns {import("../core/Entity.js").Entity|null}
   */
  fire(directionX, directionY, directionZ = 0) {
    if (this.cooldown > 0 || !this.entity) {
      return null;
    }

    const scene = this.entity.scene;
    const engine = scene?.engine;
    if (!scene || !engine?.entityFactory) {
      return null;
    }

    const length = Math.hypot(directionX, directionY, directionZ);
    if (length <= 0) {
      return null;
    }

    const nx = directionX / length;
    const ny = directionY / length;
    const nz = directionZ / length;

    const is3D = engine.mode === "3d" || Boolean(this.entity.getComponent(Transform3D));
    const ownerTeam = this.entity.getComponent(Team)?.name ?? "neutral";

    let bullet = null;

    if (is3D) {
      const tr3d = this.entity.getComponent(Transform3D);
      if (!tr3d) return null;

      const size = this.projectileSize ?? 0.28;
      const offset = Math.max(tr3d.scale.x, tr3d.scale.z) * 0.6 + size * 0.6;
      const builderKey = this.bulletType || (engine.entityFactory.has("bullet3d") ? "bullet3d" : "bullet");

      bullet = engine.entityFactory.create(builderKey, {
        x: tr3d.position.x + nx * offset,
        y: tr3d.position.y + ny * offset,
        z: tr3d.position.z + nz * offset,
        size,
        color: Array.isArray(this.projectileColor) ? this.projectileColor : [1.0, 0.85, 0.15, 1.0],
        directionX: nx,
        directionY: ny,
        directionZ: nz,
        speed: this.projectileSpeed,
        damage: this.damage,
        lifetime: this.projectileLifetime,
        knockback: this.knockback,
        ignoreSameTeam: this.ignoreSameTeam,
        piercing: this.piercing,
        onHit: this.onHit,
        owner: this.entity,
        team: ownerTeam,
      });
    } else {
      const tr2d = this.entity.getComponent(Transform2D);
      if (!tr2d) return null;

      const size = this.projectileSize ?? 10;
      const builderKey = this.bulletType || (engine.entityFactory.has("bullet") ? "bullet" : "bullet2d");

      bullet = engine.entityFactory.create(builderKey, {
        x: tr2d.x + tr2d.width / 2 - size / 2,
        y: tr2d.y + tr2d.height / 2 - size / 2,
        width: size,
        height: size,
        color: typeof this.projectileColor === "string" ? this.projectileColor : "#facc15",
        directionX: nx,
        directionY: ny,
        speed: this.projectileSpeed,
        damage: this.damage,
        lifetime: this.projectileLifetime,
        knockback: this.knockback,
        ignoreSameTeam: this.ignoreSameTeam,
        piercing: this.piercing,
        onHit: this.onHit,
        owner: this.entity,
        team: ownerTeam,
      });
    }

    if (!bullet) return null;

    scene.addEntity(bullet);
    this.cooldown = this.fireRate;
    return bullet;
  }
}
