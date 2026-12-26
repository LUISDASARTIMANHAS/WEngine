import { Entity } from "../../core/Entity.js";
import { Tag } from "../../components/Tag.js";
import { Transform3D } from "../../3d/components/Transform3D.js";
import { Mesh3D } from "../../3d/components/Mesh3D.js";
import { Material3D } from "../../3d/components/Material3D.js";
import { Collider3D } from "../../3d/components/Collider3D.js";
import { Velocity3D } from "../../3d/components/Velocity3D.js";
import { KeyboardMovement3D } from "../../3d/behaviours/KeyboardMovement3D.js";
import { AIBehaviour3D } from "../../3d/behaviours/AIBehaviour3D.js";

/**
 * Constrói um **Player** 3D padrão controlável por teclado, com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildPlayer3D(options = {}) {
  const {
    name = "Player3D",
    x = 0,
    y = 0.75,
    z = 0,
    width = 1.2,
    height = 1.5,
    depth = 1.2,
    speed = 18,
    jumpForce = 7,
    color = [0.22, 0.55, 0.96, 1.0],
    mass = 1.5,
    drag = 0.15,
    useGravity = true,
  } = options;

  return new Entity(name)
    .add(new Transform3D(x, y, z, 0, 0, 0, width, height, depth))
    .add(Mesh3D.createCube(1, color))
    .add(new Material3D({ specular: [0.8, 0.8, 0.8], shininess: 48 }))
    .add(new Collider3D({ width: 1, height: 1, depth: 1, isStatic: false }))
    .add(new Velocity3D({ mass, drag, useGravity }))
    .add(new Tag("player"))
    .add(new KeyboardMovement3D(speed, jumpForce));
}

/**
 * Constrói um **Aliado com IA** 3D padrão (acompanha o player e intercepta inimigos).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildAlly3D(options = {}) {
  const {
    name = `Aliado3D_${Math.floor(Math.random() * 10000)}`,
    x = 2.5,
    y = 0.75,
    z = 2.5,
    width = 1.0,
    height = 1.4,
    depth = 1.0,
    speed = 5.0,
    detectionRadius = 14,
    followDistance = 3.2,
    stopDistance = 2.0,
    engageEnemies = true,
    color = [0.1, 0.85, 0.55, 1.0],
    mass = 1.2,
    drag = 0.15,
    useGravity = true,
  } = options;

  return new Entity(name)
    .add(new Transform3D(x, y, z, 0, 0, 0, width, height, depth))
    .add(Mesh3D.createCube(1, color))
    .add(new Material3D({ specular: [0.7, 0.9, 0.8], shininess: 40 }))
    .add(new Collider3D({ width: 1, height: 1, depth: 1, isStatic: false }))
    .add(new Velocity3D({ mass, drag, useGravity }))
    .add(new Tag("ally"))
    .add(
      new AIBehaviour3D({
        mode: "ally",
        speed,
        detectionRadius,
        followDistance,
        stopDistance,
        engageEnemies,
      })
    );
}

/**
 * Constrói um **Inimigo sem IA** 3D padrão (com colisão e física, sem script autônomo).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildEnemy3D(options = {}) {
  const {
    name = `Enemy3D_${Math.floor(Math.random() * 10000)}`,
    x = -3,
    y = 0.75,
    z = 3,
    width = 1.1,
    height = 1.4,
    depth = 1.1,
    color = [0.95, 0.5, 0.12, 1.0],
    isStatic = false,
    usePhysics = !isStatic,
    mass = 1.4,
    drag = 0.15,
    useGravity = true,
  } = options;

  const entity = new Entity(name)
    .add(new Transform3D(x, y, z, 0, 0, 0, width, height, depth))
    .add(Mesh3D.createCube(1, color))
    .add(new Material3D({ specular: [0.6, 0.6, 0.6], shininess: 32 }))
    .add(new Collider3D({ width: 1, height: 1, depth: 1, isStatic }))
    .add(new Tag("enemy"));

  if (usePhysics && !isStatic) {
    entity.add(new Velocity3D({ mass, drag, useGravity }));
  }

  return entity;
}

/**
 * Constrói um **Inimigo com IA** 3D padrão (patrulha e persegue player/aliados).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildEnemyAI3D(options = {}) {
  const {
    name = `EnemyAI3D_${Math.floor(Math.random() * 10000)}`,
    x = 4,
    y = 0.75,
    z = -2,
    width = 1.15,
    height = 1.5,
    depth = 1.15,
    speed = 4.0,
    detectionRadius = 15,
    stopDistance = 2.0,
    patrolRadius = 4.0,
    color = [0.92, 0.2, 0.25, 1.0],
    mass = 1.3,
    drag = 0.15,
    useGravity = true,
  } = options;

  return new Entity(name)
    .add(new Transform3D(x, y, z, 0, 0, 0, width, height, depth))
    .add(Mesh3D.createCube(1, color))
    .add(new Material3D({ specular: [0.85, 0.5, 0.5], shininess: 48 }))
    .add(new Collider3D({ width: 1, height: 1, depth: 1, isStatic: false }))
    .add(new Velocity3D({ mass, drag, useGravity }))
    .add(new Tag("enemy"))
    .add(
      new AIBehaviour3D({
        mode: "enemy",
        speed,
        detectionRadius,
        stopDistance,
        patrolRadius,
      })
    );
}

/**
 * Registra os atores 3D padrão (player, aliado, inimigo sem IA e inimigo com IA) na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerGeneric=false] Registra chaves sem sufixo (ex: "player", "aliado", "enemy", "enemy_ai")
 * @returns {void}
 */
export function registerDefaultActorBuilders3D(entityFactory, registerGeneric = false) {
  const entries = [
    [["player3d"], ["player"], buildPlayer3D],
    [["aliado3d", "ally3d"], ["aliado", "ally"], buildAlly3D],
    [["inimigo3d", "enemy3d"], ["inimigo", "enemy"], buildEnemy3D],
    [["inimigo_ia3d", "enemy_ai3d", "enemyai3d"], ["inimigo_ia", "enemy_ai", "enemyai"], buildEnemyAI3D],
  ];

  for (const [explicitKeys, genericKeys, builder] of entries) {
    for (const key of explicitKeys) {
      entityFactory.register(key, builder);
    }
    if (registerGeneric) {
      for (const key of genericKeys) {
        entityFactory.register(key, builder);
      }
    }
  }
}
