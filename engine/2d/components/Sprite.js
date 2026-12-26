import { Component } from "../../core/Component.js";

/**
 * Componente visual 2D simples baseado em cor ou dimensões opcionais.
 */
export class Sprite extends Component {
  /**
   * @param {string} [color="#ffffff"]
   * @param {number|null} [width=null]
   * @param {number|null} [height=null]
   */
  constructor(color = "#ffffff", width = null, height = null) {
    super();
    this.color = color;
    this.width = width;
    this.height = height;
  }
}
