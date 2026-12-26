/**
 * Módulo Nativo 2D da WEngine.
 * Componentes, sistemas e comportamentos 2D isolados e organizados.
 */

export { Transform2D, Transform } from "./components/Transform2D.js";
export { Sprite } from "./components/Sprite.js";
export { Collider2D, Collider } from "./components/Collider2D.js";
export { Velocity2D } from "./components/Velocity2D.js";

export { RenderSystem2D, RenderSystem } from "./systems/RenderSystem2D.js";
export { PhysicsSystem2D } from "./systems/PhysicsSystem2D.js";
export { CollisionSystem2D, CollisionSystem } from "./systems/CollisionSystem2D.js";
export { ProjectileSystem2D } from "./systems/ProjectileSystem2D.js";

export { Camera2D, Camera } from "./core/Camera2D.js";
export { KeyboardMovement2D, KeyboardMovement } from "./behaviours/KeyboardMovement2D.js";
export { KeyboardShooter2D, KeyboardShooter } from "./behaviours/KeyboardShooter2D.js";
export { AIBehaviour2D } from "./behaviours/AIBehaviour2D.js";
