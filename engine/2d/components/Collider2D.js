import { Component } from "../../core/Component.js";

/**
 * Componente de Colisão 2D (AABB ou Círculo).
 * Aceita `new Collider2D(isStatic)`, `new Collider2D(width, height, isStatic)` ou `new Collider2D(options)`.
 */
export class Collider2D extends Component {
  /**
   * @param {boolean|number|object} [widthOrIsStatic=false]
   * @param {number} [height=0]
   * @param {boolean} [isStatic=false]
   */
  constructor(widthOrIsStatic = false, height = 0, isStatic = false) {
    super();
    if (widthOrIsStatic && typeof widthOrIsStatic === "object") {
      this.width = widthOrIsStatic.width ?? 0;
      this.height = widthOrIsStatic.height ?? 0;
      this.radius = widthOrIsStatic.radius ?? 0;
      /** @type {"aabb"|"circle"} */
      this.shape = widthOrIsStatic.shape ?? "aabb";
      this.isStatic = widthOrIsStatic.isStatic ?? false;
      this.isTrigger = widthOrIsStatic.isTrigger ?? false;
      this.immovable = widthOrIsStatic.immovable ?? false;
      this.mass = widthOrIsStatic.mass ?? null;
      this.pushResistance = widthOrIsStatic.pushResistance ?? null;
      this.restitution = widthOrIsStatic.restitution ?? 0.2;
      this.friction = widthOrIsStatic.friction ?? 0.2;
    } else if (typeof widthOrIsStatic === "boolean") {
      this.width = 0;
      this.height = 0;
      this.radius = 0;
      this.shape = "aabb";
      this.isStatic = widthOrIsStatic;
      this.isTrigger = false;
      this.immovable = false;
      this.mass = null;
      this.pushResistance = null;
      this.restitution = 0.2;
      this.friction = 0.2;
    } else {
      this.width = widthOrIsStatic;
      this.height = height;
      this.radius = 0;
      this.shape = "aabb";
      this.isStatic = isStatic;
      this.isTrigger = false;
      this.immovable = false;
      this.mass = null;
      this.pushResistance = null;
      this.restitution = 0.2;
      this.friction = 0.2;
    }
  }
}

export { Collider2D as Collider };
