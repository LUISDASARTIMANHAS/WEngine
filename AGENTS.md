# WEngine AI Agent Instructions

## Project overview

- WEngine (v0.0.3) is a lightweight browser-based **2D (Canvas)** and **3D (native WebGL)** game engine written in plain JavaScript ES modules with zero external dependencies.
- There is no Node.js build system, bundler, or package scripts; files run directly in the browser via ES modules.
- The repository contains:
  - `engine/` — engine core, modular `engine/2d/` and `engine/3d/` namespaces, AI helpers, factories/builders, and legacy/shared root modules.
  - `gameDemo/` — playable 2D Canvas demo.
  - `game3D/` — playable 3D WebGL demo.
  - `docs/` — full project documentation (Portuguese).

## Key entry points

- Unified engine exports: `engine/index.js` (exports core ECS + `Engine2D` and `Engine3D` namespaces)
- 2D barrel exports: `engine/2d/index.js`
- 3D barrel exports: `engine/3d/index.js`
- Engine core & main loop: `engine/core/Engine.js`
- Scene / Entity / Component: `engine/core/Scene.js`, `engine/core/Entity.js`, `engine/core/Component.js`
- Entity factory & builders: `engine/factories/EntityFactory.js` and `engine/factories/builders/`
- Input & error overlay: `engine/systems/InputSystem.js`, `engine/systems/ErrorDisplaySystem.js`
- 3D rendering, physics & math:
  - `engine/3d/systems/RenderSystem3D.js`, `engine/3d/systems/PhysicsSystem3D.js`, `engine/3d/systems/CollisionSystem3D.js`
  - `engine/3d/components/Velocity3D.js`, `engine/3d/core/Camera3D.js`, `engine/3d/core/OrbitControls3D.js`, `engine/3d/core/Raycaster3D.js`
  - `engine/3d/utils/Math3D.js`, `engine/3d/utils/OBJLoader3D.js`
- 2D demo: `gameDemo/index.html`, `gameDemo/main.js`, `gameDemo/registerDemoBuilders.js`, `gameDemo/scenes/TestScene.js`
- 3D demo: `game3D/index.html`, `game3D/main.js`, `game3D/register3DBuilders.js`, `game3D/scenes/TestScene3D.js`

## Architecture and conventions

- Pattern: **ECS (Entity-Component-System)**.
  - `Entity` stores components and invokes `component.start()` on attach and `component.update(deltaTime)` each frame.
  - `Scene` subclasses implement `start()` and populate entities via `this.addEntity(...)`.
  - `Engine.loop` runs in order: `MinimapSystem` (2D) -> `Scene.update` -> `PhysicsSystem3D.update` (3D) -> `CollisionSystem`/`CollisionSystem3D` -> `DamageSystem` -> `Camera`/`Camera3D` -> `RenderSystem`/`RenderSystem3D` -> `CleanupSystem` -> `onDebug` & `lastPerformanceMetrics`.
- **Module separation (important):**
  - Prefer importing new 2D code from `engine/2d/index.js` and new 3D code from `engine/3d/index.js`.
  - Note that `engine/core/Engine.js` currently imports `RenderSystem`, `RenderSystem3D`, `CollisionSystem`, and `CollisionSystem3D` from `engine/systems/`, and `PhysicsSystem3D` from `engine/3d/systems/`. Always check whether a file exists in both `engine/{2d,3d}/` and the root legacy folders (`engine/components/`, `engine/systems/`, `engine/behaviours/`, `engine/core/`) before modifying it.
- `EntityFactory` registers builder functions by string key (registered before `engine.setScene(...)` in `registerDemoBuilders.js` and `register3DBuilders.js`).
- `InputSystem` is a static global keyboard helper: call `InputSystem.init()` once, then use `InputSystem.isKeyDown(key)`.
- `ErrorDisplaySystem` is instantiated automatically by `Engine` and wired to `Logger.onLog`.

## Development guidance for AI agents

- Prefer clean, modular changes that preserve the engine's readable design and zero-dependency browser ES module model.
- Use JSDoc annotations consistent with existing files when adding or updating classes and methods.
- Place new 2D features under `engine/2d/`, new 3D features under `engine/3d/`, reusable entity builders under `engine/factories/builders/`, and demo scene logic under `gameDemo/scenes/` or `game3D/scenes/`.
- Keep `docs/`, `README.md`, and `AGENTS.md` aligned when adding major modules, systems, or builders.

## Running the demos

- Serve the repo root with a simple HTTP server to avoid ES module CORS issues (e.g. `python -m http.server 8000` or `npx serve .`).
- Open `/gameDemo/` for the 2D demo or `/game3D/` for the 3D WebGL demo.

## Documentation

- Primary documentation index: `docs/README.md`
  - `docs/arquitetura.md`, `docs/core-ecs.md`, `docs/modulo-2d.md`, `docs/modulo-3d.md`, `docs/demos-e-guias.md`, `docs/error-display-system.md`
- Project overview: `README.md`
- Detailed 3D module notes: `engine/README.md`
