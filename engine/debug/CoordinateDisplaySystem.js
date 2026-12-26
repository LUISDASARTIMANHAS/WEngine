import { Transform2D } from "../2d/components/Transform2D.js";
import { Transform3D } from "../3d/components/Transform3D.js";
import { Tag } from "../components/Tag.js";

/**
 * Sistema padrão de exibição de coordenadas na tela (2D e 3D).
 * Exibe a posição do alvo/player (ou da câmera) em um painel discreto no canto da tela.
 */
export class CoordinateDisplaySystem {
  /**
   * @param {object} [options={}]
   * @param {boolean} [options.visible=true]
   */
  constructor(options = {}) {
    /** @type {boolean} */
    this.visible = options.visible !== false;

    /** @type {HTMLDivElement|null} */
    this.panel = null;

    /** @type {string} */
    this.#lastText = "";

    this.#init();
  }

  /** @type {string} */
  #lastText = "";

  /**
   * Inicializa o painel de coordenadas no DOM quando disponível.
   * @private
   */
  #init() {
    if (typeof document === "undefined" || !document.createElement) {
      return;
    }

    const existing = typeof document.getElementById === "function"
      ? document.getElementById("wengine-coords-panel")
      : null;

    if (existing) {
      this.panel = existing;
      this.setVisible(this.visible);
      return;
    }

    const panel = document.createElement("div");
    panel.id = "wengine-coords-panel";
    panel.style.cssText = `
      position: fixed;
      bottom: 12px;
      left: 12px;
      padding: 6px 10px;
      background: rgba(12, 16, 24, 0.78);
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      line-height: 1.4;
      letter-spacing: 0.02em;
      pointer-events: none;
      z-index: 9998;
      backdrop-filter: blur(4px);
    `;

    const append = () => {
      if (document.body && !panel.parentNode) {
        document.body.appendChild(panel);
      }
    };

    if (document.body) {
      append();
    } else if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("DOMContentLoaded", append, { once: true });
    }

    this.panel = panel;
    this.setVisible(this.visible);
  }

  /**
   * Define se o painel de coordenadas está visível.
   * @param {boolean} visible
   * @returns {void}
   */
  setVisible(visible) {
    this.visible = Boolean(visible);
    if (this.panel && this.panel.style) {
      this.panel.style.display = this.visible ? "block" : "none";
    }
  }

  /**
   * Busca a entidade principal para exibir coordenadas (alvo da câmera ou tag "player").
   * @param {import("../core/Engine.js").Engine} engine
   * @returns {import("../core/Entity.js").Entity|null}
   */
  #resolveTargetEntity(engine) {
    if (engine.mode === "3d" && engine.camera3D?.targetEntity) {
      return engine.camera3D.targetEntity;
    }
    if (engine.mode !== "3d" && engine.camera?.target) {
      return engine.camera.target;
    }

    const entities = engine.currentScene?.entities;
    if (!Array.isArray(entities)) return null;

    for (const entity of entities) {
      if (!entity.active || entity.destroyed) continue;
      const tag = entity.getComponent?.(Tag);
      if (tag && tag.value === "player") {
        return entity;
      }
    }
    return null;
  }

  /**
   * Formata o texto de coordenadas do frame atual.
   * @param {import("../core/Engine.js").Engine} engine
   * @returns {string}
   */
  formatCoordinates(engine) {
    const target = this.#resolveTargetEntity(engine);

    if (engine.mode === "3d") {
      if (target) {
        const tr = target.getComponent(Transform3D);
        if (tr) {
          const { x, y, z } = tr.position;
          return `${target.name || "Player"} | X: ${x.toFixed(1)}  Y: ${y.toFixed(1)}  Z: ${z.toFixed(1)}`;
        }
      }
      const camPos = engine.camera3D?.position;
      if (camPos) {
        return `Cam 3D | X: ${camPos.x.toFixed(1)}  Y: ${camPos.y.toFixed(1)}  Z: ${camPos.z.toFixed(1)}`;
      }
      return "3D | X: 0.0  Y: 0.0  Z: 0.0";
    }

    if (target) {
      const tr = target.getComponent(Transform2D);
      if (tr) {
        return `${target.name || "Player"} | X: ${Math.round(tr.x)}  Y: ${Math.round(tr.y)}`;
      }
    }

    const cam = engine.camera;
    if (cam) {
      return `Cam 2D | X: ${Math.round(cam.x)}  Y: ${Math.round(cam.y)}`;
    }
    return "2D | X: 0  Y: 0";
  }

  /**
   * Atualiza o painel na tela com as coordenadas atuais.
   * @param {import("../core/Engine.js").Engine} engine
   * @returns {void}
   */
  update(engine) {
    if (!this.visible || !this.panel) return;

    const text = this.formatCoordinates(engine);
    if (text !== this.#lastText) {
      this.#lastText = text;
      this.panel.textContent = text;
    }
  }
}
