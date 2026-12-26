import { Entity } from "../../core/Entity.js";
import { Tag } from "../../components/Tag.js";
import { Transform2D } from "../../2d/components/Transform2D.js";
import { Sprite } from "../../2d/components/Sprite.js";
import { Collider2D } from "../../2d/components/Collider2D.js";
import { Velocity2D } from "../../2d/components/Velocity2D.js";
import { KeyboardMovement2D } from "../../2d/behaviours/KeyboardMovement2D.js";
import { AIBehaviour2D } from "../../2d/behaviours/AIBehaviour2D.js";

/**
 * Constrói um **Player** 2D padrão controlável por teclado, com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildPlayer2D(options = {}) {
  const {
    name = "Player",
    x = 120,
    y = 120,
    width = 34,
    height = 34,
    color = "#3b82f6",
    speed = 200,
    useGravity = false,
    usePhysics = true,
  } = options;

  const entity = new Entity(name)
    .add(new Transform2D(x, y, width, height))
    .add(new Sprite({ color, width, height, shape: "rect" }))
    .add(new Collider2D({ width, height, isStatic: false }))
    .add(new Tag("player"))
    .add(new KeyboardMovement2D({ speed }));

  if (usePhysics) {
    entity.add(new Velocity2D({ mass: 1, drag: 0.12, useGravity }));
  }

  return entity;
}

/**
 * Constrói um **Aliado com IA** 2D padrão (acompanha o player e intercepta inimigos).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildAlly2D(options = {}) {
  const {
    name = `Aliado_${Math.floor(Math.random() * 10000)}`,
    x = 180,
    y = 160,
    width = 30,
    height = 30,
    color = "#10b981",
    speed = 150,
    detectionRadius = 260,
    followDistance = 75,
    stopDistance = 36,
    engageEnemies = true,
    useGravity = false,
    usePhysics = true,
  } = options;

  const entity = new Entity(name)
    .add(new Transform2D(x, y, width, height))
    .add(new Sprite({ color, width, height, shape: "circle" }))
    .add(new Collider2D({ width, height, shape: "circle", isStatic: false }))
    .add(new Tag("ally"))
    .add(
      new AIBehaviour2D({
        mode: "ally",
        speed,
        detectionRadius,
        followDistance,
        stopDistance,
        engageEnemies,
      })
    );

  if (usePhysics) {
    entity.add(new Velocity2D({ mass: 1, drag: 0.1, useGravity }));
  }

  return entity;
}

/**
 * Constrói um **Inimigo sem IA** 2D padrão (com colisão e física, sem script autônomo).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildEnemy2D(options = {}) {
  const {
    name = `Enemy_${Math.floor(Math.random() * 10000)}`,
    x = 340,
    y = 220,
    width = 32,
    height = 32,
    color = "#f97316",
    isStatic = false,
    useGravity = false,
    usePhysics = !isStatic,
  } = options;

  const entity = new Entity(name)
    .add(new Transform2D(x, y, width, height))
    .add(new Sprite({ color, width, height, shape: "rect" }))
    .add(new Collider2D({ width, height, isStatic }))
    .add(new Tag("enemy"));

  if (usePhysics && !isStatic) {
    entity.add(new Velocity2D({ mass: 1.2, drag: 0.12, useGravity }));
  }

  return entity;
}

/**
 * Constrói um **Inimigo com IA** 2D padrão (patrulha e persegue player/aliados).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildEnemyAI2D(options = {}) {
  const {
    name = `EnemyAI_${Math.floor(Math.random() * 10000)}`,
    x = 420,
    y = 240,
    width = 32,
    height = 32,
    color = "#ef4444",
    speed = 115,
    detectionRadius = 280,
    stopDistance = 36,
    patrolRadius = 90,
    useGravity = false,
    usePhysics = true,
  } = options;

  const entity = new Entity(name)
    .add(new Transform2D(x, y, width, height))
    .add(new Sprite({ color, width, height, shape: "triangle" }))
    .add(new Collider2D({ width, height, isStatic: false }))
    .add(new Tag("enemy"))
    .add(
      new AIBehaviour2D({
        mode: "enemy",
        speed,
        detectionRadius,
        stopDistance,
        patrolRadius,
      })
    );

  if (usePhysics) {
    entity.add(new Velocity2D({ mass: 1, drag: 0.1, useGravity }));
  }

  return entity;
}

/**
 * Registra os atores 2D padrão (player, aliado, inimigo sem IA e inimigo com IA) na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerGeneric=false] Registra chaves sem sufixo (ex: "player", "aliado", "enemy", "enemy_ai")
 * @returns {void}
 */
export function registerDefaultActorBuilders2D(entityFactory, registerGeneric = false) {
  const entries = [
    [["player2d"], ["player"], buildPlayer2D],
    [["aliado2d", "ally2d"], ["aliado", "ally"], buildAlly2D],
    [["inimigo2d", "enemy2d"], ["inimigo", "enemy"], buildEnemy2D],
    [["inimigo_ia2d", "enemy_ai2d", "enemyai2d"], ["inimigo_ia", "enemy_ai", "enemyai"], buildEnemyAI2D],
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
