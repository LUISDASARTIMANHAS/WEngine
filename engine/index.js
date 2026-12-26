/**
 * WEngine - Motor de Jogos 2D e 3D para Navegador.
 * Exportação Unificada com Separação Limpa de Runtime e Módulos 2D/3D.
 */

// Núcleo ECS
export { Engine } from "./core/Engine.js";
export { Entity } from "./core/Entity.js";
export { Component } from "./core/Component.js";
export { Scene } from "./core/Scene.js";
export { EngineConfig } from "./core/EngineConfig.js";

// Subsistemas do Runtime
export { InputSystem } from "./input/InputSystem.js";
export { ErrorDisplaySystem } from "./debug/ErrorDisplaySystem.js";
export { EntityFactory } from "./factories/EntityFactory.js";
export { CleanupSystem } from "./systems/CleanupSystem.js";
export { NetworkClientSystem } from "./network/NetworkClientSystem.js";
export { NetworkIdentity } from "./network/NetworkIdentity.js";
export { StateMachine } from "./ai/StateMachine.js";
export { States } from "./ai/States.js";

// Componentes Genéricos & Utilitários
export { Tag } from "./components/Tag.js";
export { Lifetime } from "./components/Lifetime.js";
export { Script } from "./components/Script.js";
export { Time } from "./utils/Time.js";
export { Logger } from "./utils/Logger.js";
export { Vector3, Matrix4, Ray } from "./math/Math3D.js";

// Módulos Especializados 2D e 3D
import * as Engine2D from "./2d/index.js";
import * as Engine3D from "./3d/index.js";

export { Engine2D, Engine3D };
