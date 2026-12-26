import { Component } from "../core/Component.js";

/**
 * Componente nativo de projétil/bala para 2D e 3D.
 * O movimento e a detecção de impacto são processados automaticamente por
 * `ProjectileSystem2D` e `ProjectileSystem3D` da engine.
 */
export class Projectile extends Component {
  /**
   * @param {object} [options={}]
   * @param {number} [options.speed=450] Velocidade escalar do projétil
   * @param {number} [options.directionX=1] Componente X da direção normalizada
   * @param {number} [options.directionY=0] Componente Y da direção normalizada
   * @param {number} [options.directionZ=0] Componente Z da direção normalizada (3D)
   * @param {number} [options.damage=10] Dano causado ao atingir um alvo com Health
   * @param {import("../core/Entity.js").Entity|null} [options.owner=null] Entidade que disparou
   * @param {string|null} [options.team=null] Time do projétil (opcional)
   * @param {boolean} [options.destroyOnHit=true] Se true, o projétil desaparece ao colidir
   * @param {boolean} [options.ignoreSameTeam=true] Se true, ignora entidades do mesmo time (exceto "neutral")
   * @param {boolean} [options.piercing=false] Se true, atravessa múltiplos alvos sem sumir
   * @param {number} [options.knockback=0] Impulso opcional aplicado ao alvo (respeitando a massa)
   * @param {((target: import("../core/Entity.js").Entity, bullet: import("../core/Entity.js").Entity) => void)|null} [options.onHit=null]
   */
  constructor(options = {}) {
    super();

    const dx = options.directionX ?? 1;
    const dy = options.directionY ?? 0;
    const dz = options.directionZ ?? 0;
    const len = Math.hypot(dx, dy, dz) || 1;

    this.speed = options.speed ?? 450;
    this.directionX = dx / len;
    this.directionY = dy / len;
    this.directionZ = dz / len;
    this.damage = options.damage ?? 10;
    this.owner = options.owner ?? null;
    this.team = options.team ?? null;
    this.destroyOnHit = options.destroyOnHit ?? true;
    this.ignoreSameTeam = options.ignoreSameTeam ?? true;
    this.piercing = options.piercing ?? false;
    this.knockback = options.knockback ?? 0;
    this.onHit = options.onHit ?? null;

    /**
     * Alvos já atingidos (usado quando `piercing` é true).
     * @type {Set<import("../core/Entity.js").Entity>}
     */
    this.hitTargets = new Set();
  }
}
