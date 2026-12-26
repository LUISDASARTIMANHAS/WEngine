import { Tag } from "../../engine/init.js";
import { buildRock2D } from "../../engine/factories/builders/materialBuilders2D.js";
import { Team } from "../components/Team.js";

/**
 * Cria e configura uma parede usando o material padrão de rocha da engine.
 * @param {object} [options={}]
 * @returns {import("../../engine/core/Entity.js").Entity}
 */
export function buildWall(options = {}) {
  return buildRock2D({
    name: options.name ?? "Wall",
    x: options.x ?? 0,
    y: options.y ?? 0,
    width: options.width ?? 50,
    height: options.height ?? 50,
    isStatic: true,
    materialOverrides: options.color ? { color: options.color } : {},
  })
    .add(new Tag("wall"))
    .add(new Team("neutral"));
}