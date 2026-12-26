# Arquitetura da WEngine

A WEngine segue uma arquitetura **ECS (Entity-Component-System)** leve, modular e executável diretamente no navegador via ES Modules — sem bundlers, compiladores ou dependências externas.

## Conceitos principais

1. **Entity (`engine/core/Entity.js`)** — Contêiner de dados e comportamentos. Armazena uma lista de componentes e um `Map` indexado pela classe do componente para acesso rápido (`getComponent`, `hasComponent`).
2. **Component (`engine/core/Component.js`)** — Blocos reutilizáveis de estado ou comportamento (ex.: `Transform3D`, `Mesh3D`, `Sprite`, `Health`). O ciclo de vida suporta `start()` (ao adicionar na entidade) e `update(deltaTime)` (a cada frame).
3. **Scene (`engine/core/Scene.js`)** — Gerencia a coleção de entidades de um estado do jogo (`start()`, `update(deltaTime)`, `addEntity()`, `getEntityByName()`).
4. **Systems (`engine/systems/`, `engine/2d/systems/`, `engine/3d/systems/`)** — Processam conjuntos de entidades com determinados componentes (renderização, física, colisão, dano, limpeza, minimapa).
5. **EntityFactory (`engine/factories/EntityFactory.js`)** — Registro de funções *builder* por string (ex.: `"player"`, `"cube3d"`), desacoplando a criação de entidades das cenas.

## Loop principal (`Engine.loop`)

A cada `requestAnimationFrame`, `Engine.loop(currentTime)` executa as etapas na seguinte ordem:

```mermaid
flowchart TD
    A["Time.update(currentTime) → deltaTime"] --> B["MinimapSystem.render (se modo 2D e minimapa ativo)"]
    B --> C["Scene.update(deltaTime)"]
    C --> D["PhysicsSystem3D.update (apenas modo 3D)"]
    D --> E["CollisionSystem.resolve / CollisionSystem3D.resolve"]
    E --> F["DamageSystem.process"]
    F --> G["Camera.update / Camera3D.update"]
    G --> H["RenderSystem.render / RenderSystem3D.render"]
    H --> I["CleanupSystem.process"]
    I --> J["onDebug(engine) + métricas de frame"]
```

Ao final de cada frame, a engine grava `engine.lastPerformanceMetrics` com os tempos (em `ms`) de cada etapa (`updateMs`, `physicsMs`, `collisionMs`, `damageMs`, `cameraMs`, `renderMs`, `cleanupMs`, `debugMs`, `totalFrameMs`), além de `fps`, `deltaTime`, `mode`, `sceneName` e `entityCount`.

## Organização do repositório

```text
WEngine/
├── engine/
│   ├── index.js              # Exports unificados (Core + namespaces Engine2D e Engine3D)
│   ├── info.json             # Metadados e versão atual (0.0.3)
│   ├── core/                 # Engine, Entity, Component, Scene, Camera, Camera3D, EngineConfig
│   ├── 2d/                   # Módulo modular 2D (Canvas)
│   │   ├── index.js          # Barrel export 2D
│   │   ├── behaviours/       # KeyboardMovement2D
│   │   ├── components/       # Transform2D, Sprite, Collider2D
│   │   ├── core/             # Camera2D
│   │   └── systems/          # RenderSystem2D, CollisionSystem2D
│   ├── 3d/                   # Módulo modular 3D (WebGL nativo)
│   │   ├── index.js          # Barrel export 3D
│   │   ├── behaviours/       # KeyboardMovement3D, Rotator3D
│   │   ├── components/       # Transform3D, Mesh3D, Material3D, Light3D, Collider3D,
│   │   │                     # ParticleSystem3D, Skybox3D, Velocity3D
│   │   ├── core/             # Camera3D, OrbitControls3D, Raycaster3D
│   │   ├── systems/          # RenderSystem3D, CollisionSystem3D, PhysicsSystem3D
│   │   └── utils/            # Math3D, OBJLoader3D
│   ├── ai/                   # EnemyAI, StateMachine, States
│   ├── behaviours/           # Comportamentos legados/base (KeyboardMovement, KeyboardMovement3D, KeyboardShooter)
│   ├── components/           # Componentes de gameplay e compatibilidade (Health, Damage, Weapon, etc.)
│   ├── factories/
│   │   ├── EntityFactory.js
│   │   └── builders/         # Builders 2D e 3D (buildPlayer, buildEnemy, buildCube3D, etc.)
│   ├── systems/              # Sistemas base (Cleanup, Damage, ErrorDisplay, Input, Minimap, NetworkClient,
│   │                         # Render/Render3D, Collision/Collision3D)
│   └── utils/                # Logger, Math3D, Time
├── gameDemo/                 # Demo jogável 2D Canvas
├── game3D/                   # Demo jogável 3D WebGL
├── docs/                     # Documentação completa do projeto
├── AGENTS.md                 # Instruções para agentes de IA
└── README.md                 # Visão geral e links rápidos
```

## Módulos novos (`2d/` / `3d/`) vs diretórios base

A engine passou por uma reorganização para separar claramente os módulos 2D e 3D:

- **Recomendado para novos códigos:** importe a base ECS de `engine/index.js`, APIs 2D de `engine/2d/index.js` e APIs 3D de `engine/3d/index.js`.
- **Compatibilidade existente:** `engine/components/`, `engine/systems/`, `engine/behaviours/` e `engine/core/Camera*.js` ainda são mantidos para preservar imports legados e builders/sistemas internos (por exemplo, `Engine.js` instancia `RenderSystem`, `RenderSystem3D`, `CollisionSystem` e `CollisionSystem3D` a partir de `engine/systems/`, e `PhysicsSystem3D` a partir de `engine/3d/systems/`).
- Ao corrigir ou evoluir um módulo, verifique sempre se existe cópia correspondente entre `engine/3d/` (ou `engine/2d/`) e os diretórios base para evitar divergências.
