import { Transform2D } from "../components/Transform2D.js";
import { Sprite } from "../components/Sprite.js";

/**
 * Sistema de renderização 2D via Canvas.
 * Suporta retângulos/cubos, círculos, triângulos, prismas, paralelepípedos e cilindros 2D.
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

    if (scene.terrain && typeof scene.terrain.queryOverlappingBlocks === "function") {
      const visibleBlocks = scene.terrain.queryOverlappingBlocks({
        x: this.camera.x,
        y: this.camera.y,
        width: this.ctx.canvas.width,
        height: this.ctx.canvas.height,
      });

      for (const block of visibleBlocks) {
        this.ctx.fillStyle = scene.terrain.getColor(block.id);
        this.ctx.fillRect(
          block.bounds.x - this.camera.x,
          block.bounds.y - this.camera.y,
          block.bounds.width,
          block.bounds.height
        );
      }
    }

    for (const entity of scene.entities) {
      if (!entity.active || entity.destroyed) {
        continue;
      }

      const transform = entity.getComponent(Transform2D);
      const sprite = entity.getComponent(Sprite);

      if (!transform || !sprite) {
        continue;
      }

      const width = (sprite.width ?? transform.width) * transform.scaleX;
      const height = (sprite.height ?? transform.height) * transform.scaleY;

      if (!this.isInCamera(transform, width, height)) {
        continue;
      }

      const screenX = transform.x - this.camera.x;
      const screenY = transform.y - this.camera.y;

      this.drawShape(sprite, screenX, screenY, width, height, transform.rotation);
    }
  }

  /**
   * Desenha a forma geométrica configurada no Sprite.
   * @param {Sprite} sprite
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {number} [rotation=0]
   * @returns {void}
   */
  drawShape(sprite, x, y, width, height, rotation = 0) {
    const ctx = this.ctx;
    const shape = sprite.shape || "rect";

    ctx.fillStyle = sprite.color;

    if (rotation !== 0) {
      const cx = x + width / 2;
      const cy = y + height / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);
      this.#renderShapePath(ctx, shape, -width / 2, -height / 2, width, height, sprite);
      ctx.restore();
      return;
    }

    this.#renderShapePath(ctx, shape, x, y, width, height, sprite);
  }

  /**
   * @private
   */
  #renderShapePath(ctx, shape, x, y, width, height, sprite) {
    if (shape === "circle") {
      const radius = Math.min(width, height) / 2;
      ctx.beginPath();
      ctx.arc(x + width / 2, y + height / 2, radius, 0, Math.PI * 2);
      ctx.fill();
      if (sprite.strokeColor) {
        ctx.strokeStyle = sprite.strokeColor;
        ctx.lineWidth = sprite.lineWidth;
        ctx.stroke();
      }
      return;
    }

    if (shape === "triangle") {
      ctx.beginPath();
      ctx.moveTo(x + width / 2, y);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x, y + height);
      ctx.closePath();
      ctx.fill();
      if (sprite.strokeColor) {
        ctx.strokeStyle = sprite.strokeColor;
        ctx.lineWidth = sprite.lineWidth;
        ctx.stroke();
      }
      return;
    }

    if (shape === "prism") {
      const inset = width * 0.2;
      ctx.beginPath();
      ctx.moveTo(x + inset, y);
      ctx.lineTo(x + width - inset, y);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x, y + height);
      ctx.closePath();
      ctx.fill();
      if (sprite.strokeColor) {
        ctx.strokeStyle = sprite.strokeColor;
        ctx.lineWidth = sprite.lineWidth;
        ctx.stroke();
      }
      return;
    }

    if (shape === "cylinder") {
      const capHeight = Math.max(4, Math.min(height * 0.22, 14));
      const rx = width / 2;
      const ry = capHeight / 2;
      const cx = x + rx;

      // Corpo do cilindro
      ctx.fillRect(x, y + ry, width, height - capHeight);

      // Base inferior
      ctx.beginPath();
      ctx.ellipse(cx, y + height - ry, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tampa superior (levemente mais clara via alpha overlay)
      ctx.beginPath();
      ctx.ellipse(cx, y + ry, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.fill();
      ctx.restore();

      if (sprite.strokeColor) {
        ctx.strokeStyle = sprite.strokeColor;
        ctx.lineWidth = sprite.lineWidth;
        ctx.stroke();
      }
      return;
    }

    // Padrão: rect / square / cube / parallelepiped
    ctx.fillRect(x, y, width, height);
    if (sprite.strokeColor) {
      ctx.strokeStyle = sprite.strokeColor;
      ctx.lineWidth = sprite.lineWidth;
      ctx.strokeRect(x, y, width, height);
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
