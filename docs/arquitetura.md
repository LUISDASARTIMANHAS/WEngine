# Arquitetura da WEngine

A WEngine segue uma arquitetura **ECS (Entity-Component-System)** leve, modular e executável diretamente no navegador via ES Modules — sem bundlers, compiladores ou dependências externas.

## Conceitos principais

1. **Ponto Único de API (`engine/init.js`)** — Interface única de comunicação da engine (`initEngine`, núcleo ECS, subsistemas e módulos 2D/3D). Jogos e demos importam tudo a partir deste único arquivo (`engine/index.js` reexporta `init.js` como alias).
2. **Entity (`engine/core/Entity.js`)** — Contêiner de dados e comportamentos. Armazena uma lista de componentes e um `Map` indexado pela classe do componente para acesso rápido (`getComponent`, `hasComponent`).
3. **Component (`engine/core/Component.js`)** — Blocos reutilizáveis de estado ou comportamento (ex.: `Transform3D`, `Mesh3D`, `Sprite`). O ciclo de vida suporta `start()` (ao adicionar na entidade) e `update(deltaTime)` (a cada frame).
4. **Scene (`engine/core/Scene.js`)** — Gerencia a coleção de entidades de um estado do jogo (`start()`, `update(deltaTime)`, `addEntity()`, `getEntityByName()`).
5. **Systems & Pipeline Plugável** — Sistemas internos (`RenderSystem2D`, `RenderSystem3D`, `CollisionSystem2D`, `CollisionSystem3D`, `PhysicsSystem3D`, `CleanupSystem`) e sistemas customizados do jogo registrados via `engine.registerSystem(system)`.
6. **EntityFactory (`engine/factories/EntityFactory.js`)** — Registro de funções *builder* por string (ex.: `"player"`, `"cube3D"`), desacoplando a criação de entidades das cenas.

## Loop principal (`Engine.loop`)

A cada `requestAnimationFrame`, `Engine.loop(currentTime)` executa as etapas na seguinte ordem:

```mermaid
flowchart TD
    A["Time.update(currentTime) -> deltaTime"] --> B["Scene.update(deltaTime)"]
    B --> C["PhysicsSystem3D.update (apenas modo 3D)"]
    C --> D["CollisionSystem2D.resolve / CollisionSystem3D.resolve"]
    D --> E["customSystems: process / update"]
    E --> F["Camera2D.update / Camera3D.update"]
    F --> G["RenderSystem2D.render / RenderSystem3D.render"]
    G --> H["customSystems: render"]
    H --> I["CleanupSystem.process"]
    I --> J["onDebug(engine) + métricas de frame"]
```

Ao final de cada frame, a engine grava `engine.lastPerformanceMetrics` com os tempos (em `ms`) de cada etapa (`updateMs`, `physicsMs`, `collisionMs`, `customSystemsMs`, `cameraMs`, `renderMs`, `cleanupMs`, `debugMs`, `totalFrameMs`), além de `fps`, `deltaTime`, `mode`, `sceneName` e `entityCount`.

## Organização do repositório

```text
WEngine/
├── engine/                   # Runtime puro da engine (agnóstico a gênero de jogo)
│   ├── init.js               # Ponto único de exportação da API (Interface de comunicação)
│   ├── index.js              # Alias de compatibilidade (reexporta init.js)
│   ├── info.json             # Metadados e versão atual (0.0.3)
│   ├── core/                 # Engine, Entity, Component, Scene, EngineConfig
│   ├── 2d/                   # Módulo autossuficiente 2D (Canvas)
│   │   ├── index.js          # Barrel export 2D
│   │   ├── behaviours/       # KeyboardMovement2D
│   │   ├── components/       # Transform2D, Sprite, Collider2D
│   │   ├── core/             # Camera2D
│   │   └── systems/          # RenderSystem2D, CollisionSystem2D
│   ├── 3d/                   # Módulo autossuficiente 3D (WebGL nativo)
│   │   ├── index.js          # Barrel export 3D
│   │   ├── behaviours/       # KeyboardMovement3D, Rotator3D (Rotator3D, Floating3D)
│   │   ├── components/       # Transform3D, Mesh3D, Material3D, Light3D, Collider3D,
│   │   │                     # ParticleSystem3D, Skybox3D, Velocity3D
│   │   ├── core/             # Camera3D, OrbitControls3D, Raycaster3D
│   │   ├── loaders/          # OBJLoader3D
│   │   └── systems/          # RenderSystem3D, CollisionSystem3D, PhysicsSystem3D
│   ├── ai/                   # StateMachine (IA genérica)
│   ├── components/           # Componentes genéricos (Tag, Lifetime, Script)
│   ├── debug/                # ErrorDisplaySystem
│   ├── factories/            # EntityFactory
│   ├── input/                # InputSystem
│   ├── math/                 # Math3D (Vector3, Matrix4, Ray)
│   ├── network/              # NetworkClientSystem, NetworkIdentity
│   ├── systems/              # CleanupSystem
│   └── utils/                # Logger, Time
├── gameDemo/                 # Demo jogável 2D Canvas (componentes, sistemas, IA e builders do jogo)
├── game3D/                   # Demo jogável 3D WebGL (builders e cena 3D)
├── docs/                     # Documentação completa do projeto
├── AGENTS.md                 # Instruções para agentes de IA
└── README.md                 # Visão geral e links rápidos
```

## Separação Runtime (`engine/`) vs Jogos (`gameDemo/` e `game3D/`)

- **Runtime agnóstico (`engine/`):** contém apenas núcleo ECS, renderização 2D/3D, física, colisão, input, matemática, rede e debug.
- **Lógica de jogo (`gameDemo/`, `game3D/`):** componentes específicos de gênero (`Health`, `Damage`, `Weapon`, `Projectile`, `Team`, `Spawner`), sistemas (`DamageSystem`, `MinimapSystem`), IA de inimigo (`EnemyAI`) e *builders* (`buildPlayer`, `buildCube3D`, etc.) ficam nos projetos de jogo/demo.
- **Ponto único de importação:** nos jogos e demos, importe sempre de `engine/init.js` em vez de importar subpastas internas de `engine/`.
