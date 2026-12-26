# WEngine

Motor de jogo **2D (Canvas)** e **3D (WebGL nativo)** para navegador, desenvolvido em JavaScript puro com ES Modules, sem dependências externas ou ferramentas de build.

Atualmente na versão **0.0.3**, a WEngine oferece arquitetura **ECS (Entity-Component-System)** modular, com ponto único de entrada em `engine/init.js` e separação dedicada entre o runtime (`engine/2d/`, `engine/3d/`, `engine/core/`) e os projetos de demo (`gameDemo/`, `game3D/`).

---

## Principais recursos

- **Arquitetura ECS limpa:** `Engine`, `Scene`, `Entity`, `Component`, `EntityFactory` extensível por *builders* e `generateTerrain` (geração procedural 2D/3D com os 6 materiais padrão).
- **Renderização 2D (Canvas):** `Transform2D`, `Sprite` (retângulo, círculo, triângulo, prisma, cilindro), `Material2D`, `Collider2D` (AABB e Círculo), `Velocity2D`, `Camera2D`, `RenderSystem2D`, `PhysicsSystem2D`, `CollisionSystem2D` e `MinimapSystem`.
- **Renderização 3D (WebGL nativo):** shaders GLSL **Blinn-Phong** com luz direcional, ambiente e pontual (`Light3D`), suporte a texturas UV, texturas procedurais e 6 materiais naturais pré-registrados na engine (`água`, `terra`, `areia`, `grama`, `rocha`, `árvore`) com colisão e física (`Material3D`, `Collider3D`, `PhysicsSystem3D`, `EntityFactory`).
- **Primitivas e Builders padrão (2D e 3D):** `Mesh3D` (`createCube`, `createPlane`, `createPyramid`, `createSphere`, `createCylinder`, `createTorus`, `createParallelepiped`, `createPrism`, `createTriangle`, `createCircle`), parser `.obj` (`OBJLoader3D`) e builders pré-registrados na `EntityFactory` para `player`, `aliado` (com IA), `enemy` (sem IA), `enemy_ai` (com IA), `cubo`, `triangulo`, `circulo`, `prisma`, `paralelepipedo` e `cilindro` com colisão e física.
- **Física e colisão 3D:** `PhysicsSystem3D`, `Velocity3D` (gravidade, forças, massa, drag), `Collider3D` e `CollisionSystem3D`.
- **Câmera e interação 3D:** `Camera3D`, `OrbitControls3D` (mouse) e `Raycaster3D` (clique/seleção em cena).
- **Efeitos e ambiente:** `ParticleSystem3D` (com `burst()`), `Skybox3D`, `Rotator3D` e `Floating3D`.
- **Gameplay e IA (na demo `gameDemo/` + `StateMachine` no core):** `Health`, `Damage`, `Weapon`, `Projectile`, `Spawner`, `EnemyAI` e `StateMachine`.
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
├── engine/                   # Runtime puro da engine (agnóstico a gênero)
│   ├── init.js               # Ponto único de exportação da API (Core + Engine2D + Engine3D)
│   ├── index.js              # Alias de compatibilidade para init.js
│   ├── info.json             # Metadados (v0.0.3)
│   ├── core/                 # Engine, Entity, Component, Scene, EngineConfig
│   ├── 2d/                   # Módulo 2D autossuficiente (components, systems, core, behaviours)
│   ├── 3d/                   # Módulo 3D WebGL autossuficiente (components, systems, core, loaders, behaviours)
│   ├── ai/                   # StateMachine
│   ├── components/           # Componentes genéricos (Tag, Lifetime, Script)
│   ├── debug/                # ErrorDisplaySystem
│   ├── factories/            # EntityFactory
│   ├── input/                # InputSystem
│   ├── math/                 # Math3D (Vector3, Matrix4, Ray)
│   ├── network/              # NetworkClientSystem, NetworkIdentity
│   ├── systems/              # CleanupSystem
│   └── utils/                # Logger, Time
├── gameDemo/                 # Demo jogável 2D Canvas (builders, sistemas, componentes e IA do jogo)
├── game3D/                   # Demo jogável 3D WebGL (builders e cena 3D)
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
