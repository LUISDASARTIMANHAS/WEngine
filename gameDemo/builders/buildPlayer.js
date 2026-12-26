import { buildPlayer2D } from "../../engine/init.js";
import { Health } from "../components/Health.js";
import { Weapon } from "../components/Weapon.js";
import { Team } from "../components/Team.js";
import { KeyboardShooter } from "../behaviours/KeyboardShooter.js";

/**
 * Cria e configura a entidade player usando o builder padrão `buildPlayer2D` da engine.
 * @param {object} [options={}]
 * @returns {import("../../engine/core/Entity.js").Entity}
 */
export function buildPlayer(options = {}) {
  const player = buildPlayer2D({
    name: "Player",
    x: options.x ?? 100,
    y: options.y ?? 100,
    width: options.width ?? 32,
    height: options.height ?? 32,
    color: options.color ?? "#3b82f6",
    speed: options.speed ?? 180,
    useGravity: false,
  });

  return player
    .add(new Health(options.health ?? 100))
    .add(
      new Weapon({
        damage: options.damage ?? 20,
        fireRate: options.fireRate ?? 0.25,
        projectileSpeed: options.projectileSpeed ?? 450,
      }),
    )
    .add(new Team("player"))
    .add(
      new KeyboardShooter({
        fireKeys: options.fireKeys ?? [" "],
      }),
    );
}
