import { Component } from "../../core/Component.js";
import { Vector3 } from "../../math/Math3D.js";

/**
 * Componente de Caixa de Colisão 3D Alinhada aos Eixos (AABB).
 */
export class Collider3D extends Component {
  /**
   * @param {object} options
   * @param {number} [options.width=1]
   * @param {number} [options.height=1]
   * @param {number} [options.depth=1]
   * @param {Vector3|number[]} [options.offset=[0,0,0]]
   * @param {boolean} [options.isStatic=false]
   * @param {boolean} [options.isTrigger=false] Se true, detecta sobreposição sem bloquear fisicamente (ex.: água)
   * @param {boolean} [options.immovable=false] Se true, o corpo não pode ser empurrado por colisões
   * @param {number|null} [options.mass=null] Massa explícita (opcional, usa Velocity3D.mass se omitido)
   * @param {number|null} [options.pushResistance=null] Fator de resistência ao empurrão
   * @param {number} [options.restitution=0.1] Coeficiente de restituição
   * @param {number} [options.friction=0.5] Atrito de colisão
   */
  constructor({
    width = 1,
    height = 1,
    depth = 1,
    offset = [0, 0, 0],
    isStatic = false,
    isTrigger = false,
    immovable = false,
    mass = null,
    pushResistance = null,
    restitution = 0.1,
    friction = 0.5,
  } = {}) {
    super();

    this.width = width;
    this.height = height;
    this.depth = depth;

    if (offset instanceof Vector3) {
      this.offset = offset.clone();
    } else {
      this.offset = new Vector3(...offset);
    }

    this.isStatic = isStatic;
    this.isTrigger = isTrigger;
    this.immovable = immovable;
    this.mass = mass;
    this.pushResistance = pushResistance;
    this.restitution = restitution;
    this.friction = friction;
  }

  /**
   * Retorna os pontos limite (min, max) do AABB no espaço do mundo.
   * @param {import("./Transform3D.js").Transform3D} transform
   * @returns {{ min: Vector3, max: Vector3 }}
   */
  getBounds(transform) {
    const center = transform.position.clone().add(this.offset);
    const hw = (this.width * transform.scale.x) / 2;
    const hh = (this.height * transform.scale.y) / 2;
    const hd = (this.depth * transform.scale.z) / 2;

    return {
      min: new Vector3(center.x - hw, center.y - hh, center.z - hd),
      max: new Vector3(center.x + hw, center.y + hh, center.z + hd),
    };
  }
}
