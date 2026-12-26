import { Script } from "../../components/Script.js";
import { Transform2D } from "../components/Transform2D.js";
import { InputSystem } from "../../input/InputSystem.js";

/**
 * Behaviour nativo da engine para movimentação 2D por teclado.
 */
export class KeyboardMovement2D extends Script {
  /**
   * @param {object} [options={}]
   * @param {number} [options.speed=180]
   * @param {string[]} [options.leftKeys=["a", "arrowleft"]]
   * @param {string[]} [options.rightKeys=["d", "arrowright"]]
   * @param {string[]} [options.upKeys=["w", "arrowup"]]
   * @param {string[]} [options.downKeys=["s", "arrowdown"]]
   */
  constructor(options = {}) {
    super();
    this.speed = options.speed ?? 180;
    this.leftKeys = options.leftKeys ?? ["a", "arrowleft"];
    this.rightKeys = options.rightKeys ?? ["d", "arrowright"];
    this.upKeys = options.upKeys ?? ["w", "arrowup"];
    this.downKeys = options.downKeys ?? ["s", "arrowdown"];
    this.lastDirectionX = 1;
    this.lastDirectionY = 0;
  }

  /**
   * Atualiza a movimentação da entidade.
   * @param {number} deltaTime
   * @returns {void}
   */
  update(deltaTime) {
    const transform = this.entity.getComponent(Transform2D);
    if (!transform) return;

    let moveX = 0;
    let moveY = 0;

    if (this.#isAnyKeyDown(this.leftKeys)) moveX -= 1;
    if (this.#isAnyKeyDown(this.rightKeys)) moveX += 1;
    if (this.#isAnyKeyDown(this.upKeys)) moveY -= 1;
    if (this.#isAnyKeyDown(this.downKeys)) moveY += 1;

    if (moveX !== 0 || moveY !== 0) {
      const length = Math.hypot(moveX, moveY) || 1;
      moveX /= length;
      moveY /= length;

      this.lastDirectionX = moveX;
      this.lastDirectionY = moveY;
    }

    transform.x += moveX * this.speed * deltaTime;
    transform.y += moveY * this.speed * deltaTime;
  }

  /**
   * Retorna a última direção de movimento.
   * @returns {{ x: number, y: number }}
   */
  getLastDirection() {
    return { x: this.lastDirectionX, y: this.lastDirectionY };
  }

  /**
   * @param {string[]} keys
   * @returns {boolean}
   */
  #isAnyKeyDown(keys) {
    return keys.some((key) => InputSystem.isKeyDown(key));
  }
}

export { KeyboardMovement2D as KeyboardMovement };
