import { Component } from "../../core/Component.js";

/**
 * Componente visual 2D baseado em cor, forma geométrica e dimensões opcionais.
 */
export class Sprite extends Component {
  /**
   * Aceita `new Sprite(color, width, height)` ou `new Sprite({ color, width, height, shape, strokeColor, lineWidth })`.
   * @param {string|object} [colorOrOptions="#ffffff"]
   * @param {number|null} [width=null]
   * @param {number|null} [height=null]
   */
  constructor(colorOrOptions = "#ffffff", width = null, height = null) {
    super();

    if (colorOrOptions && typeof colorOrOptions === "object") {
      this.color = colorOrOptions.color ?? "#ffffff";
      this.width = colorOrOptions.width ?? null;
      this.height = colorOrOptions.height ?? null;
      /** @type {"rect"|"square"|"cube"|"parallelepiped"|"circle"|"triangle"|"prism"|"cylinder"} */
      this.shape = colorOrOptions.shape ?? "rect";
      this.strokeColor = colorOrOptions.strokeColor ?? null;
      this.lineWidth = colorOrOptions.lineWidth ?? 2;
    } else {
      this.color = colorOrOptions;
      this.width = width;
      this.height = height;
      this.shape = "rect";
      this.strokeColor = null;
      this.lineWidth = 2;
    }
  }
}
