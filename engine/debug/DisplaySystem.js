import { Transform2D } from "../2d/components/Transform2D.js";
import { Velocity2D } from "../2d/components/Velocity2D.js";
import { Transform3D } from "../3d/components/Transform3D.js";
import { Velocity3D } from "../3d/components/Velocity3D.js";
import { Tag } from "../components/Tag.js";

/**
 * Sistema padrão de HUD/Display na tela (2D e 3D).
 * Exibe automaticamente coordenadas, FPS, quantidade de entidades e, quando disponíveis
 * no alvo/player, vida, dano e velocidade.
 */
export class DisplaySystem {
  /**
   * @param {object} [options={}]
   * @param {boolean} [options.visible=true]
   */
  constructor(options = {}) {
    /** @type {boolean} */
    this.visible = options.visible !== false;

    /** @type {HTMLDivElement|null} */
    this.panel = null;

    this.#init();
  }

  /** @type {string} */
  #lastText = "";

  /**
   * Inicializa o painel no DOM quando disponível.
   * @private
   */
  #init() {
    if (typeof document === "undefined" || !document.createElement) {
      return;
    }

    const existing = typeof document.getElementById === "function"
      ? document.getElementById("wengine-display-panel")
      : null;

    if (existing) {
      this.panel = existing;
      this.setVisible(this.visible);
      return;
    }

    const panel = document.createElement("div");
    panel.id = "wengine-display-panel";
    panel.style.cssText = `
      position: fixed;
      bottom: 12px;
      left: 12px;
      padding: 8px 12px;
      background: rgba(12, 16, 24, 0.8);
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      line-height: 1.45;
      letter-spacing: 0.02em;
      white-space: pre;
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
   * Define se o painel está visível.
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
   * Busca a entidade principal (alvo da câmera ou tag "player").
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
   * Extrai vida do alvo, se existir componente compatível.
   * @param {import("../core/Entity.js").Entity|null} target
   * @returns {string|null}
   */
  #formatHealth(target) {
    const components = target?.components;
    if (!Array.isArray(components)) return null;

    for (const comp of components) {
      const current = comp?.currentHealth ?? comp?.health ?? comp?.hp;
      if (typeof current === "number" && Number.isFinite(current)) {
        const max = comp?.maxHealth ?? comp?.maxHp;
        return typeof max === "number" && Number.isFinite(max)
          ? `Vida: ${Math.round(current)}/${Math.round(max)}`
          : `Vida: ${Math.round(current)}`;
      }
    }
    return null;
  }

  /**
   * Extrai dano do alvo, se existir componente compatível (ex.: Damage ou Weapon).
   * @param {import("../core/Entity.js").Entity|null} target
   * @returns {string|null}
   */
  #formatDamage(target) {
    const components = target?.components;
    if (!Array.isArray(components)) return null;

    for (const comp of components) {
      if (typeof comp?.damage === "number" && Number.isFinite(comp.damage)) {
        return `Dano: ${comp.damage}`;
      }
      if (comp?.constructor?.name === "Damage" && typeof comp?.value === "number" && Number.isFinite(comp.value)) {
        return `Dano: ${comp.value}`;
      }
    }
    return null;
  }

  /**
   * Extrai velocidade por dimensão do alvo (X, Y e Z no 3D; X e Y no 2D), se possuir Velocity2D ou Velocity3D.
   * @param {import("../core/Engine.js").Engine} engine
   * @param {import("../core/Entity.js").Entity|null} target
   * @returns {string|null}
   */
  #formatVelocity(engine, target) {
    if (!target) return null;

    if (engine.mode === "3d") {
      const vel = target.getComponent?.(Velocity3D);
      if (vel?.velocity) {
        const { x, y, z } = vel.velocity;
        return `Vel | X: ${x.toFixed(1)}  Y: ${y.toFixed(1)}  Z: ${z.toFixed(1)}`;
      }
      return null;
    }

    const vel = target.getComponent?.(Velocity2D);
    if (vel) {
      return `Vel | X: ${vel.vx.toFixed(1)}  Y: ${vel.vy.toFixed(1)}`;
    }
    return null;
  }

  /**
   * Formata a linha de coordenadas.
   * @param {import("../core/Engine.js").Engine} engine
   * @param {import("../core/Entity.js").Entity|null} target
   * @returns {string}
   */
  #formatCoordinates(engine, target) {
    if (engine.mode === "3d") {
      const tr = target?.getComponent?.(Transform3D);
      if (tr) {
        const { x, y, z } = tr.position;
        return `${target.name || "Player"} | X: ${x.toFixed(1)}  Y: ${y.toFixed(1)}  Z: ${z.toFixed(1)}`;
      }
      const camPos = engine.camera3D?.position;
      if (camPos) {
        return `Cam 3D | X: ${camPos.x.toFixed(1)}  Y: ${camPos.y.toFixed(1)}  Z: ${camPos.z.toFixed(1)}`;
      }
      return "3D | X: 0.0  Y: 0.0  Z: 0.0";
    }

    const tr = target?.getComponent?.(Transform2D);
    if (tr) {
      return `${target.name || "Player"} | X: ${Math.round(tr.x)}  Y: ${Math.round(tr.y)}`;
    }
    const cam = engine.camera;
    if (cam) {
      return `Cam 2D | X: ${Math.round(cam.x)}  Y: ${Math.round(cam.y)}`;
    }
    return "2D | X: 0  Y: 0";
  }

  /**
   * Formata todas as informações do DisplaySystem para o frame atual.
   * @param {import("../core/Engine.js").Engine} engine
   * @returns {string}
   */
  formatText(engine) {
    const target = this.#resolveTargetEntity(engine);
    const coordLine = this.#formatCoordinates(engine, target);

    const fps = engine.time?.fps ?? 0;
    const entitiesCount = engine.currentScene?.entities?.length ?? 0;
    const sysParts = [`FPS: ${fps}`, `Entidades: ${entitiesCount}`];

    const velocityText = this.#formatVelocity(engine, target);
    const statsParts = [];
    const healthText = this.#formatHealth(target);
    if (healthText) statsParts.push(healthText);
    const damageText = this.#formatDamage(target);
    if (damageText) statsParts.push(damageText);

    const lines = [coordLine];
    if (velocityText) lines.push(velocityText);
    lines.push(sysParts.join(" | "));
    if (statsParts.length > 0) {
      lines.push(statsParts.join(" | "));
    }
    return lines.join("\n");
  }

  /**
   * Atualiza o painel na tela.
   * @param {import("../core/Engine.js").Engine} engine
   * @returns {void}
   */
  update(engine) {
    if (!this.visible || !this.panel) return;

    const text = this.formatText(engine);
    if (text !== this.#lastText) {
      this.#lastText = text;
      this.panel.textContent = text;
    }
  }
}
