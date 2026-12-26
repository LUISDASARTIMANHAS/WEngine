import { buildEnemyAI2D } from "../../engine/init.js";
import { Health } from "../components/Health.js";
import { Weapon } from "../components/Weapon.js";
import { Team } from "../components/Team.js";
import { EnemyAI } from "../ai/EnemyAI.js";

/**
 * Cria e configura a entidade inimigo usando o builder padrão `buildEnemyAI2D` da engine.
 * @param {object} [options={}]
 * @returns {import("../../engine/core/Entity.js").Entity}
 */
export function buildEnemy(options = {}) {
  const enemyName =
    options.name ??
    `Enemy_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const enemy = buildEnemyAI2D({
    name: enemyName,
    x: options.x ?? 400,
    y: options.y ?? 200,
    width: options.width ?? 30,
    height: options.height ?? 30,
    color: options.color ?? "#22c55e",
    speed: options.speed ?? 90,
    detectionRadius: options.detectionRadius ?? 260,
    stopDistance: options.stopDistance ?? 28,
    useGravity: false,
  });

  return enemy
    .add(new Health(options.health ?? 40))
    .add(new Team(options.team ?? "enemy"))
    .add(
      new Weapon({
        damage: options.damage ?? 8,
        fireRate: options.fireRate ?? 0.9,
        projectileSpeed: options.projectileSpeed ?? 300,
      }),
    )
    .add(
      new EnemyAI({
        speed: options.speed ?? 90,
        detectionRadius: options.detectionRadius ?? 260,
        stopDistance: options.stopDistance ?? 28,
      }),
    );
}