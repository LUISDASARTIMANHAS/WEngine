# Módulo 2D (Canvas)

A API 2D modular fica em `engine/2d/`, é exportada pelo ponto único [engine/init.js](../engine/init.js) e renderiza usando `CanvasRenderingContext2D`.

## Importação recomendada

```js
import {
  initEngine,
  Entity,
  Transform2D,
  Sprite,
  Collider2D,
  RenderSystem2D,
  CollisionSystem2D,
  Camera2D,
  KeyboardMovement2D,
} from "./engine/init.js";
```

> Os aliases `Transform`, `Collider`, `RenderSystem`, `CollisionSystem`, `Camera` e `KeyboardMovement` também são exportados diretamente por `engine/init.js` e `engine/2d/index.js`.

## Componentes e comportamentos 2D (`engine/2d/`)

| Classe | Caminho | Descrição |
| --- | --- | --- |
| `Transform2D` | `engine/2d/components/Transform2D.js` | Posição (`x`, `y`), dimensões (`width`, `height`), `rotation`, `scaleX` e `scaleY`. |
| `Sprite` | `engine/2d/components/Sprite.js` | Representação visual 2D (`color`, `shape`: `rect`, `circle`, `triangle`, `prism`, `cylinder`, dimensões opcionais). |
| `Material2D` | `engine/2d/components/Material2D.js` | Texturas procedurais e física dos 6 materiais naturais (**água**, **terra**, **areia**, **grama**, **rocha**, **árvore** + **folhagem**). |
| `Collider2D` | `engine/2d/components/Collider2D.js` | Colisor 2D AABB ou Circular (`shape: "aabb" \| "circle"`, `isStatic`, `isTrigger`, `restitution`, `friction`). |
| `Velocity2D` | `engine/2d/components/Velocity2D.js` | Física 2D por entidade: velocidade, forças, impulsos, massa, gravidade opcional, restituição, atrito e drag. |
| `KeyboardMovement2D` | `engine/2d/behaviours/KeyboardMovement2D.js` | Movimentação básica controlada via `InputSystem`. |
| `AIBehaviour2D` | `engine/2d/behaviours/AIBehaviour2D.js` | IA nativa com `StateMachine` para aliados (`mode: "ally"`) e inimigos (`mode: "enemy"`). |

## Sistemas e câmera 2D

- **`Camera2D`** (`engine/2d/core/Camera2D.js`) — Câmera ortográfica 2D com largura/altura do viewport e acompanhamento de alvo.
- **`RenderSystem2D`** (`engine/2d/systems/RenderSystem2D.js`) — Desenha entidades com `Transform2D` e `Sprite`/`Material2D` (cor sólida ou textura procedural com opacidade) considerando a câmera.
- **`PhysicsSystem2D`** (`engine/2d/systems/PhysicsSystem2D.js`) — Atualiza `Velocity2D`, resolve colisões com atrito e restituição de materiais sólidos e aplica empuxo/arrasto em fluidos (`agua`).
- **`CollisionSystem2D`** (`engine/2d/systems/CollisionSystem2D.js`) — Detecta e resolve colisões AABB e Círculo 2D (dinâmico-estático e dinâmico-dinâmico, restituição e `isTrigger`).

### Atores e Formas Geométricas Padrão 2D (`EntityFactory`)

A `engine.entityFactory` registra por padrão os atores e as 6 formas geométricas 2D com colisão e física integradas:

- **Atores 2D:** `"player2d"` (e `"player"` no modo 2D), `"aliado2d"`/`"ally2d"` (com IA `AIBehaviour2D`), `"inimigo2d"`/`"enemy2d"` (sem IA), `"inimigo_ia2d"`/`"enemy_ai2d"` (com IA `AIBehaviour2D`).
- **Formas 2D:** `"cubo2d"`, `"triangulo2d"`, `"circulo2d"`, `"prisma2d"`, `"paralelepipedo2d"`, `"cilindro2d"` (também disponíveis em inglês e sem sufixo no modo `"2d"`).

```js
const player = engine.entityFactory.create("player2d", { x: 100, y: 100 });
const aliado = engine.entityFactory.create("aliado2d", { x: 180, y: 120 });
const enemySemIA = engine.entityFactory.create("inimigo2d", { x: 320, y: 180 });
const enemyComIA = engine.entityFactory.create("inimigo_ia2d", { x: 420, y: 220 });
const circulo = engine.entityFactory.create("circulo2d", { x: 250, y: 300 });
```

### Materiais naturais padrão no 2D (`EntityFactory`)

Quando a engine é iniciada no modo `"2d"`, a `engine.entityFactory` já registra automaticamente os 6 materiais naturais (`"agua"`, `"terra"`, `"areia"`, `"grama"`, `"rocha"`, `"arvore"` — além dos sufixos `"*2D"`):

```js
const agua = engine.entityFactory.create("agua", { x: 100, y: 300, width: 160, height: 64 });
const rocha = engine.entityFactory.create("rocha", { x: 140, y: 60, size: 40, isStatic: false });
const arvore = engine.entityFactory.create("arvore", { x: 320, y: 240 });

scene.addEntity(agua);
scene.addEntity(rocha);
scene.addEntity(arvore);

// Ou gere um terreno 2D completo automaticamente:
scene.generateTerrain({
  columns: 20,
  blockSize: 48,
  maxHeight: 6,
  waterLevel: 2,
  rockLevel: 5,
  treeChance: 0.15,
  seed: 42,
});
```

## Subsistemas genéricos da engine

- **`Tag`**, **`Lifetime`**, **`Script`** (`engine/components/`) — Componentes genéricos reutilizáveis em 2D e 3D.
- **`StateMachine`** (`engine/ai/StateMachine.js`) — Máquina de estados genérica (`addState`, `setState`, `update`).
- **`CleanupSystem`** (`engine/systems/CleanupSystem.js`) — Remove entidades marcadas com `entity.destroy()`.
- **`NetworkClientSystem`** e **`NetworkIdentity`** (`engine/network/`) — Base para sincronização em rede.

## Exemplo de gameplay 2D (`gameDemo/`)

Mecânicas específicas de jogo ficam isoladas na pasta do projeto (`gameDemo/`) e são acopladas à engine via `engine.registerSystem(...)`:

- **Componentes:** `Health`, `Damage`, `Weapon`, `Projectile`, `Team`, `Spawner` (`gameDemo/components/`)
- **Comportamento & IA:** `KeyboardShooter` (`gameDemo/behaviours/`), `EnemyAI` (`gameDemo/ai/`)
- **Sistemas:** `DamageSystem`, `MinimapSystem` (`gameDemo/systems/`)

## Exemplo rápido de entidade 2D

```js
import { Entity, Transform2D, Sprite, Collider2D, KeyboardMovement2D } from "./engine/init.js";

const player = new Entity("Player")
  .add(new Transform2D(100, 100, 32, 32))
  .add(new Sprite("#4ade80"))
  .add(new Collider2D(false))
  .add(new KeyboardMovement2D({ speed: 200 }));
```
