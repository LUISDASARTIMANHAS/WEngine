import { buildPlayer } from "./builders/buildPlayer.js";
import { buildEnemy } from "./builders/buildEnemy.js";
import { buildWall } from "./builders/buildWall.js";
import { buildBullet } from "./builders/buildBullet.js";
import { buildFactory } from "./builders/buildFactory.js";

/**
 * Registra todos os builders usados pela demo.
 * @param {import("../engine/core/Engine.js").Engine} engine
 * @return {void}
 */
export function registerDemoBuilders(engine) {
  engine.entityFactory.register("player", buildPlayer);
  engine.entityFactory.register("enemy", buildEnemy);
  engine.entityFactory.register("wall", buildWall);
  engine.entityFactory.register("bullet", buildBullet);
  engine.entityFactory.register("factory", buildFactory);
}
