/**
 * WEngine - Ponto Único de Exportação da API (Interface de Comunicação).
 * Importe tudo o que precisar da engine a partir deste único arquivo.
 */

// ==================== NÚCLEO ECS ====================
import { Engine } from "./core/Engine.js";
import { Entity } from "./core/Entity.js";
import { Component } from "./core/Component.js";
import { Scene } from "./core/Scene.js";
import { EngineConfig } from "./core/EngineConfig.js";

// ==================== SUBSISTEMAS ====================
import { InputSystem } from "./input/InputSystem.js";
import { ErrorDisplaySystem } from "./debug/ErrorDisplaySystem.js";
import { DisplaySystem } from "./debug/DisplaySystem.js";
import { EntityFactory } from "./factories/EntityFactory.js";
import {
  buildMaterialEntity3D,
  buildWater3D,
  buildDirt3D,
  buildSand3D,
  buildGrass3D,
  buildRock3D,
  buildTree3D,
  registerDefaultMaterialBuilders3D,
} from "./factories/builders/materialBuilders3D.js";
import {
  buildCube2D,
  buildTriangle2D,
  buildCircle2D,
  buildPrism2D,
  buildParallelepiped2D,
  buildCylinder2D,
  registerDefaultShapeBuilders2D,
} from "./factories/builders/shapeBuilders2D.js";
import {
  buildCube3D,
  buildTriangle3D,
  buildCircle3D,
  buildPrism3D,
  buildParallelepiped3D,
  buildCylinder3D,
  registerDefaultShapeBuilders3D,
} from "./factories/builders/shapeBuilders3D.js";
import {
  buildPlayer2D,
  buildAlly2D,
  buildEnemy2D,
  buildEnemyAI2D,
  registerDefaultActorBuilders2D,
} from "./factories/builders/actorBuilders2D.js";
import {
  buildPlayer3D,
  buildAlly3D,
  buildEnemy3D,
  buildEnemyAI3D,
  registerDefaultActorBuilders3D,
} from "./factories/builders/actorBuilders3D.js";
import {
  buildBullet2D,
  registerDefaultProjectileBuilders2D,
} from "./factories/builders/projectileBuilders2D.js";
import {
  buildBullet3D,
  registerDefaultProjectileBuilders3D,
} from "./factories/builders/projectileBuilders3D.js";
import { CleanupSystem } from "./systems/CleanupSystem.js";
import { NetworkClientSystem } from "./network/NetworkClientSystem.js";
import { NetworkIdentity } from "./network/NetworkIdentity.js";
import { StateMachine } from "./ai/StateMachine.js";

// ==================== GENÉRICOS & UTILITÁRIOS ====================
import { Tag } from "./components/Tag.js";
import { Lifetime } from "./components/Lifetime.js";
import { Script } from "./components/Script.js";
import { Health } from "./components/Health.js";
import { Team } from "./components/Team.js";
import { Projectile } from "./components/Projectile.js";
import { Weapon } from "./components/Weapon.js";
import { Time } from "./utils/Time.js";
import { Logger } from "./utils/Logger.js";

// ==================== MÓDULOS 2D E 3D ====================
import * as Engine2D from "./2d/index.js";
import * as Engine3D from "./3d/index.js";

/**
 * Inicializa a engine e o sistema de input em uma única chamada.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options={}]
 * @returns {Engine}
 */
export function initEngine(canvas, options = {}) {
  InputSystem.init();
  return new Engine(canvas, options);
}

// Exportações Unificadas (Core + Subsistemas)
export {
  Engine,
  Entity,
  Component,
  Scene,
  EngineConfig,
  InputSystem,
  ErrorDisplaySystem,
  DisplaySystem,
  EntityFactory,
  buildMaterialEntity3D,
  buildWater3D,
  buildDirt3D,
  buildSand3D,
  buildGrass3D,
  buildRock3D,
  buildTree3D,
  registerDefaultMaterialBuilders3D,
  buildCube2D,
  buildTriangle2D,
  buildCircle2D,
  buildPrism2D,
  buildParallelepiped2D,
  buildCylinder2D,
  registerDefaultShapeBuilders2D,
  buildCube3D,
  buildTriangle3D,
  buildCircle3D,
  buildPrism3D,
  buildParallelepiped3D,
  buildCylinder3D,
  registerDefaultShapeBuilders3D,
  buildPlayer2D,
  buildAlly2D,
  buildEnemy2D,
  buildEnemyAI2D,
  registerDefaultActorBuilders2D,
  buildPlayer3D,
  buildAlly3D,
  buildEnemy3D,
  buildEnemyAI3D,
  registerDefaultActorBuilders3D,
  buildBullet2D,
  registerDefaultProjectileBuilders2D,
  buildBullet3D,
  registerDefaultProjectileBuilders3D,
  CleanupSystem,
  NetworkClientSystem,
  NetworkIdentity,
  StateMachine,
  Tag,
  Lifetime,
  Script,
  Health,
  Team,
  Projectile,
  Weapon,
  Time,
  Logger,
  Engine2D,
  Engine3D,
};

// Reexportação direta de todos os símbolos 2D e 3D
export * from "./2d/index.js";
export * from "./3d/index.js";
