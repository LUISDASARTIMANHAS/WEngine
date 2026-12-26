import { Transform2D } from "../components/Transform2D.js";

/**
 * Câmera 2D com suporte a seguimento de entidade alvo.
 */
export class Camera2D {
  constructor() {
    /** @type {number} */
    this.x = 0;
    /** @type {number} */
    this.y = 0;
    /** @type {number} */
    this.width = 0;
    /** @type {number} */
    this.height = 0;
    /** @type {import("../../core/Entity.js").Entity|null} */
    this.target = null;
  }

  /**
   * Atualiza a posição da câmera centralizada no alvo.
   * @returns {void}
   */
  update() {
    if (!this.target) return;

    const transform = this.target.getComponent(Transform2D);
    if (!transform) return;

    this.x = transform.x - this.width / 2 + transform.width / 2;
    this.y = transform.y - this.height / 2 + transform.height / 2;
  }
}

export { Camera2D as Camera };
