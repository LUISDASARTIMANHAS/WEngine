import { buildCube3D } from "./builders/buildCube3D.js";
import { buildPlayer3D } from "./builders/buildPlayer3D.js";
import { buildGround3D } from "./builders/buildGround3D.js";
import { buildLight3D } from "./builders/buildLight3D.js";

/**
 * Registra todos os builders 3D usados na demo.
 * @param {import("../engine/core/Engine.js").Engine} engine
 */
export function register3DBuilders(engine) {
  engine.entityFactory.register("cube3D", buildCube3D);
  engine.entityFactory.register("player3D", buildPlayer3D);
  engine.entityFactory.register("player3d", buildPlayer3D);
  engine.entityFactory.register("ground3D", buildGround3D);
  engine.entityFactory.register("ground3d", buildGround3D);
  engine.entityFactory.register("light3D", buildLight3D);
  engine.entityFactory.register("light3d", buildLight3D);
}
