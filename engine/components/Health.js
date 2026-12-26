import { Component } from "../core/Component.js";

/**
 * Componente nativo de vida/saúde para entidades 2D e 3D.
 */
export class Health extends Component {
  /**
   * @param {number|object} [maxHealthOrOptions=100]
   * @param {object} [options={}]
   * @param {boolean} [options.destroyOnDeath=true]
   * @param {(entity: import("../core/Entity.js").Entity) => void} [options.onDeath=null]
   * @param {(amount: number, entity: import("../core/Entity.js").Entity) => void} [options.onDamage=null]
   */
  constructor(maxHealthOrOptions = 100, options = {}) {
    super();

    const opts =
      typeof maxHealthOrOptions === "object" && maxHealthOrOptions !== null
        ? maxHealthOrOptions
        : { maxHealth: maxHealthOrOptions, ...options };

    /**
     * Vida máxima.
     * @type {number}
     */
    this.maxHealth = Math.max(1, opts.maxHealth ?? 100);

    /**
     * Vida atual.
     * @type {number}
     */
    this.currentHealth = this.maxHealth;

    /**
     * Indica se a entidade morreu.
     * @type {boolean}
     */
    this.isDead = false;

    /**
     * Destrói a entidade automaticamente ao morrer.
     * @type {boolean}
     */
    this.destroyOnDeath = opts.destroyOnDeath ?? true;

    /** @type {((entity: import("../core/Entity.js").Entity) => void)|null} */
    this.onDeath = opts.onDeath ?? null;

    /** @type {((amount: number, entity: import("../core/Entity.js").Entity) => void)|null} */
    this.onDamage = opts.onDamage ?? null;
  }

  /**
   * Aplica dano à entidade.
   * @param {number} amount
   * @returns {void}
   */
  takeDamage(amount) {
    if (this.isDead || amount <= 0) return;

    this.currentHealth = Math.max(0, this.currentHealth - amount);
    if (typeof this.onDamage === "function") {
      this.onDamage(amount, this.entity);
    }

    if (this.currentHealth <= 0) {
      this.currentHealth = 0;
      this.isDead = true;
      if (typeof this.onDeath === "function") {
        this.onDeath(this.entity);
      }
      if (this.destroyOnDeath && this.entity) {
        this.entity.destroy();
      }
    }
  }

  /**
   * Cura a entidade até o limite de `maxHealth`.
   * @param {number} amount
   * @returns {void}
   */
  heal(amount) {
    if (this.isDead || amount <= 0) return;
    this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
  }
}
