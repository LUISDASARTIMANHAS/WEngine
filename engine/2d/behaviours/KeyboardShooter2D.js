import { Script } from "../../components/Script.js";
import { InputSystem } from "../../input/InputSystem.js";
import { KeyboardMovement2D } from "./KeyboardMovement2D.js";
import { Weapon } from "../../components/Weapon.js";

/**
 * Behaviour nativo da engine para disparo 2D por teclado.
 */
export class KeyboardShooter2D extends Script {
  /**
   * @param {object} [options={}]
   * @param {string[]} [options.fireKeys=[" "]]
   * @param {number} [options.defaultDirectionX=1]
   * @param {number} [options.defaultDirectionY=0]
   */
  constructor(options = {}) {
    super();
    this.fireKeys = options.fireKeys ?? [" "];
    this.defaultDirectionX = options.defaultDirectionX ?? 1;
    this.defaultDirectionY = options.defaultDirectionY ?? 0;
  }

  /**
   * Atualiza o disparo da entidade.
   * @returns {void}
   */
  update() {
    const weapon = this.entity.getComponent(Weapon);
    if (!weapon) return;

    if (!this.fireKeys.some((key) => InputSystem.isKeyDown(key))) {
      return;
    }

    const movement = this.entity.getComponent(KeyboardMovement2D);
    const direction = movement
      ? movement.getLastDirection()
      : { x: this.defaultDirectionX, y: this.defaultDirectionY };

    weapon.fire(direction.x, direction.y, 0);
  }
}

export { KeyboardShooter2D as KeyboardShooter };
