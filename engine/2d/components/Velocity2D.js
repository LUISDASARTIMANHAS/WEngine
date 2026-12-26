import { Component } from "../../core/Component.js";

/**
 * Componente de Velocidade 2D com Física Básica (gravidade, forças, massa e drag).
 */
export class Velocity2D extends Component {
  /**
   * @param {object} [options={}]
   * @param {number} [options.vx=0] Velocidade inicial X
   * @param {number} [options.vy=0] Velocidade inicial Y
   * @param {number} [options.mass=1] Massa da entidade
   * @param {number} [options.drag=0.05] Resistência do ar (0 a 0.99)
   * @param {boolean} [options.useGravity=true] Usar gravidade
   * @param {number} [options.gravityScale=400] Aceleração da gravidade em px/s²
   * @param {number} [options.restitution=0.2] Coeficiente de restituição (rebote 0 a 1)
   * @param {number} [options.friction=0.2] Atrito em colisões (0 a 1)
   */
  constructor(options = {}) {
    super();

    const {
      vx = 0,
      vy = 0,
      mass = 1,
      drag = 0.05,
      useGravity = true,
      gravityScale = 400,
      restitution = 0.2,
      friction = 0.2,
    } = options;

    this.vx = vx;
    this.vy = vy;
    this.ax = 0;
    this.ay = 0;
    this.fx = 0;
    this.fy = 0;

    this.mass = Math.max(mass, 0.01);
    this.drag = Math.max(0, Math.min(drag, 0.99));
    this.useGravity = useGravity;
    this.gravityScale = gravityScale;
    this.restitution = Math.max(0, Math.min(restitution, 1));
    this.friction = Math.max(0, Math.min(friction, 1));
  }

  /**
   * Adiciona uma força 2D acumulada para o frame atual.
   * @param {number} fx
   * @param {number} fy
   */
  addForce(fx, fy) {
    this.fx += fx;
    this.fy += fy;
  }

  /**
   * Aplica um impulso instantâneo considerando a massa.
   * @param {number} ix
   * @param {number} iy
   * @returns {void}
   */
  applyImpulse(ix, iy) {
    this.vx += ix / this.mass;
    this.vy += iy / this.mass;
  }

  /**
   * Define a velocidade diretamente.
   * @param {number} vx
   * @param {number} vy
   */
  setVelocity(vx, vy) {
    this.vx = vx;
    this.vy = vy;
  }

  /**
   * Atualiza velocidade com forças, gravidade e drag.
   * @param {number} deltaTime
   */
  update(deltaTime) {
    if (this.useGravity) {
      this.fy += this.mass * this.gravityScale;
    }

    this.ax = this.fx / this.mass;
    this.ay = this.fy / this.mass;

    this.vx += this.ax * deltaTime;
    this.vy += this.ay * deltaTime;

    this.vx *= 1 - this.drag;
    this.vy *= 1 - this.drag;

    this.fx = 0;
    this.fy = 0;
  }

  /**
   * Zera velocidades, acelerações e forças.
   * @returns {void}
   */
  reset() {
    this.vx = 0;
    this.vy = 0;
    this.ax = 0;
    this.ay = 0;
    this.fx = 0;
    this.fy = 0;
  }

  /**
   * Retorna a magnitude da velocidade 2D.
   * @returns {number}
   */
  getSpeed() {
    return Math.hypot(this.vx, this.vy);
  }
}
