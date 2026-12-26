import { Entity, Transform3D, Mesh3D, Material3D, Collider3D, Velocity3D, Tag, KeyboardMovement3D } from "../../engine/init.js";

/**
 * Constrói uma entidade de jogador 3D controlável com colisão e física.
 * @param {object} [options]
 * @param {string} [options.name="Player3D"]
 * @param {number} [options.x=0]
 * @param {number} [options.y=0.75]
 * @param {number} [options.z=0]
 * @param {number} [options.speed=18]
 * @param {number} [options.jumpForce=7]
 * @param {number[]} [options.color=[0.9, 0.2, 0.3, 1.0]]
 * @returns {Entity}
 */
export function buildPlayer3D(options = {}) {
  const {
    name = "Player3D",
    x = 0,
    y = 0.75,
    z = 0,
    speed = 18,
    jumpForce = 7,
    color = [0.9, 0.2, 0.3, 1.0],
  } = options;

  const entity = new Entity(name);
  entity.add(new Transform3D(x, y, z, 0, 0, 0, 1.2, 1.5, 1.2));
  entity.add(Mesh3D.createCube(1, color));
  entity.add(new Material3D({ specular: [0.8, 0.8, 0.8], shininess: 48 }));
  entity.add(new Collider3D({ width: 1, height: 1, depth: 1, isStatic: false }));
  entity.add(new Velocity3D({ mass: 1.5, drag: 0.15, useGravity: true }));
  entity.add(new Tag("player"));
  entity.add(new KeyboardMovement3D(speed, jumpForce));

  return entity;
}
