import { Component } from "../../core/Component.js";

/**
 * Componente de Caixa de Colisão 2D (AABB).
 * Aceita `new Collider2D(isStatic)` ou `new Collider2D(width, height, isStatic)`.
 */
export class Collider2D extends Component {
  /**
   * @param {boolean|number} [widthOrIsStatic=false]
   * @param {number} [height=0]
   * @param {boolean} [isStatic=false]
   */
  constructor(widthOrIsStatic = false, height = 0, isStatic = false) {
    super();
    if (typeof widthOrIsStatic === "boolean") {
      this.width = 0;
      this.height = 0;
      this.isStatic = widthOrIsStatic;
    } else {
      this.width = widthOrIsStatic;
      this.height = height;
      this.isStatic = isStatic;
    }
  }
}

export { Collider2D as Collider };
