import { Transform2D } from "../components/Transform2D.js";
import { Sprite } from "../components/Sprite.js";

/**
 * Sistema de renderização 2D via Canvas.
 */
export class RenderSystem2D {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import("../core/Camera2D.js").Camera2D} camera
   */
  constructor(ctx, camera) {
    /** @type {CanvasRenderingContext2D} */
    this.ctx = ctx;
    /** @type {import("../core/Camera2D.js").Camera2D} */
    this.camera = camera;
  }

  /**
   * Renderiza a cena 2D.
   * @param {import("../../core/Scene.js").Scene} scene
   * @returns {void}
   */
  render(scene) {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    for (const entity of scene.entities) {
      if (!entity.active || entity.destroyed) {
        continue;
      }

      const transform = entity.getComponent(Transform2D);
      const sprite = entity.getComponent(Sprite);

      if (!transform || !sprite) {
        continue;
      }

      const width = sprite.width ?? transform.width;
      const height = sprite.height ?? transform.height;

      if (!this.isInCamera(transform, width, height)) {
        continue;
      }

      this.ctx.fillStyle = sprite.color;
      this.ctx.fillRect(
        transform.x - this.camera.x,
        transform.y - this.camera.y,
        width * transform.scaleX,
        height * transform.scaleY
      );
    }
  }

  /**
   * Verifica se a entidade está visível na câmera.
   * @param {Transform2D} transform
   * @param {number} [width]
   * @param {number} [height]
   * @returns {boolean}
   */
  isInCamera(transform, width = transform.width, height = transform.height) {
    return (
      transform.x + width >= this.camera.x &&
      transform.x <= this.camera.x + this.camera.width &&
      transform.y + height >= this.camera.y &&
      transform.y <= this.camera.y + this.camera.height
    );
  }
}

export { RenderSystem2D as RenderSystem };
