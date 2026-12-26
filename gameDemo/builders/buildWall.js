import { Entity } from "../../engine/core/Entity.js";
import { Transform } from "../../engine/2d/components/Transform2D.js";
import { Sprite } from "../../engine/2d/components/Sprite.js";
import { Collider } from "../../engine/2d/components/Collider2D.js";
import { Team } from "../components/Team.js";
import { Tag } from "../../engine/components/Tag.js";

/**
 * Cria e configura uma parede.
 * @param {object} [options={}]
 * @param {string} [options.name="Wall"]
 * @param {number} [options.x=0]
 * @param {number} [options.y=0]
 * @param {number} [options.width=50]
 * @param {number} [options.height=50]
 * @param {string} [options.color="#6b7280"]
 * @returns {Entity}
 */
export function buildWall(options = {}) {
  return new Entity(options.name ?? "Wall")
    .add(
      new Transform(
        options.x ?? 0,
        options.y ?? 0,
        options.width ?? 50,
        options.height ?? 50,
      ),
    )
    .add(new Sprite(options.color ?? "#6b7280"))
    .add(new Collider(true))
    .add(new Tag("wall"))
    .add(new Team("neutral"));
}