import { Script } from "../../components/Script.js";
import { InputSystem } from "../../input/InputSystem.js";
import { Transform3D } from "../components/Transform3D.js";
import { Weapon } from "../../components/Weapon.js";

/**
 * Behaviour nativo da engine para disparo 3D por teclado.
 * Dispara na direção atual para a qual a entidade está rotacionada (`rotation.y`).
 */
export class KeyboardShooter3D extends Script {
  /**
   * @param {object} [options={}]
   * @param {string[]} [options.fireKeys=["f", "keyf", "enter"]]
   */
  constructor(options = {}) {
    super();
    this.fireKeys = options.fireKeys ?? ["f", "keyf", "enter"];
  }

  /**
   * Atualiza o disparo 3D da entidade.
   * @returns {void}
   */
  update() {
    const weapon = this.entity.getComponent(Weapon);
    const transform = this.entity.getComponent(Transform3D);
    if (!weapon || !transform) return;

    if (!this.fireKeys.some((key) => InputSystem.isKeyDown(key))) {
      return;
    }

    const yaw = transform.rotation?.y ?? 0;
    const dirX = Math.sin(yaw);
    const dirZ = Math.cos(yaw);

    weapon.fire(dirX, 0, dirZ);
  }
}
