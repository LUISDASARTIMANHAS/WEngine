# WEngine

Motor de jogo **2D (Canvas)** e **3D (WebGL nativo)** para navegador, desenvolvido em JavaScript puro com ES Modules, sem dependências externas ou ferramentas de build.

Atualmente na versão **0.0.3**, a WEngine oferece arquitetura **ECS (Entity-Component-System)** modular com separação dedicada entre os módulos `engine/2d/` e `engine/3d/`.

---

## Principais recursos

- **Arquitetura ECS limpa:** `Engine`, `Scene`, `Entity`, `Component` e `EntityFactory` extensível por *builders*.
- **Renderização 2D (Canvas):** `Transform2D`, `Sprite`, `Collider2D`, `Camera2D`, `RenderSystem2D`, `CollisionSystem2D` e `MinimapSystem`.
- **Renderização 3D (WebGL nativo):** shaders GLSL **Blinn-Phong** com luz direcional, ambiente e pontual (`Light3D`), suporte a texturas UV e texturas procedurais (`Material3D`).
- **Primitivas 3D e modelos:** `Mesh3D` (cubo, plano, esfera, cilindro, toro) e parser nativo Wavefront `.obj` (`OBJLoader3D`).
- **Física e colisão 3D:** `PhysicsSystem3D`, `Velocity3D` (gravidade, forças, massa, drag), `Collider3D` e `CollisionSystem3D`.
- **Câmera e interação 3D:** `Camera3D`, `OrbitControls3D` (mouse) e `Raycaster3D` (clique/seleção em cena).
- **Efeitos e ambiente:** `ParticleSystem3D` (com `burst()`), `Skybox3D`, `Rotator3D` e `Floating3D`.
- **Gameplay e IA (base 2D):** `Health`, `Damage`, `Weapon`, `Projectile`, `Spawner`, `EnemyAI` e `StateMachine`.
- **Ferramentas de debug:** `ErrorDisplaySystem` (painel visual automático de erros e logs), `Logger`, métricas por frame (`engine.lastPerformanceMetrics`) e `InputSystem`.

---

## Documentação

Toda a documentação detalhada do projeto está organizada na pasta [`docs/`](docs/README.md):

- [Índice da documentação](docs/README.md)
- [Arquitetura e loop principal](docs/arquitetura.md)
- [Core & ECS](docs/core-ecs.md)
- [Módulo 2D](docs/modulo-2d.md)
- [Módulo 3D (WebGL)](docs/modulo-3d.md)
- [Demos e guias práticos](docs/demos-e-guias.md)
- [ErrorDisplaySystem](docs/error-display-system.md)

Guia para agentes de IA: [`AGENTS.md`](AGENTS.md).

---

## Estrutura do projeto

```txt
WEngine/
├── engine/
│   ├── index.js              # Exports unificados (Core + Engine2D + Engine3D)
│   ├── info.json             # Metadados (v0.0.3)
│   ├── core/                 # Engine, Entity, Component, Scene, Camera, Camera3D, EngineConfig
│   ├── 2d/                   # Módulo 2D modular (components, systems, core, behaviours)
│   ├── 3d/                   # Módulo 3D modular WebGL (components, systems, core, behaviours, utils)
│   ├── ai/                   # EnemyAI, StateMachine, States
│   ├── behaviours/           # Comportamentos base/compatibilidade
│   ├── components/           # Componentes de gameplay e compatibilidade
│   ├── factories/            # EntityFactory e builders/ (2D e 3D)
│   ├── systems/              # Sistemas base (Input, Cleanup, Damage, Minimap, ErrorDisplay, etc.)
│   └── utils/                # Logger, Math3D, Time
├── gameDemo/                 # Demo jogável 2D Canvas
├── game3D/                   # Demo jogável 3D WebGL
├── docs/                     # Documentação completa do projeto
├── AGENTS.md                 # Instruções para agentes de IA
└── README.md
```

---

## Como executar localmente

Como o projeto usa ES Modules nativos, sirva a raiz com um servidor HTTP local:

```bash
python -m http.server 8000
# ou
npx serve .
```

Acesse:
- Demo 2D: `http://localhost:8000/gameDemo/`
- Demo 3D: `http://localhost:8000/game3D/`

---

## Teste em tempo real

A WEngine possui versões publicadas para teste direto no navegador:

- **Playground:** https://luisdasartimanhas.github.io/WEngine/

| Demonstração | Caminho | Link online | Descrição |
| --- | --- | --- | --- |
| **Game Demo 2D** | `gameDemo/` | https://luisdasartimanhas.github.io/WEngine/gameDemo/ | Demonstração do sistema 2D Canvas com ECS, minimapa e combate |
| **Game 3D** | `game3D/` | https://luisdasartimanhas.github.io/WEngine/game3D/ | Demonstração 3D WebGL nativa com câmera orbital, raycaster e partículas |
