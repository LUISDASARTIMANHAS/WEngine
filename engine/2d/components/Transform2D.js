import { Component } from "../../core/Component.js";

/**
 * Componente de Transformação 2D (Posição, Dimensões, Rotação e Escala).
 */
export class Transform2D extends Component {
  /**
   * @param {number} [x=0]
   * @param {number} [y=0]
   * @param {number} [width=32]
   * @param {number} [height=32]
   * @param {number} [rotation=0]
   * @param {number} [scaleX=1]
   * @param {number} [scaleY=1]
   */
  constructor(x = 0, y = 0, width = 32, height = 32, rotation = 0, scaleX = 1, scaleY = 1) {
    super();
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.rotation = rotation;
    this.scaleX = scaleX;
    this.scaleY = scaleY;
  }
}

export { Transform2D as Transform };
