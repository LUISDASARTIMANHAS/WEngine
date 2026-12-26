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
| `Sprite` | `engine/2d/components/Sprite.js` | Representação visual 2D (`color`, dimensões opcionais). |
| `Collider2D` | `engine/2d/components/Collider2D.js` | Caixa de colisão AABB 2D (`new Collider2D(isStatic)` ou `new Collider2D(width, height, isStatic)`). |
| `KeyboardMovement2D` | `engine/2d/behaviours/KeyboardMovement2D.js` | Movimentação básica controlada via `InputSystem`. |

## Sistemas e câmera 2D

- **`Camera2D`** (`engine/2d/core/Camera2D.js`) — Câmera ortográfica 2D com largura/altura do viewport e acompanhamento de alvo.
- **`RenderSystem2D`** (`engine/2d/systems/RenderSystem2D.js`) — Desenha entidades com `Transform2D` e `Sprite` considerando a câmera.
- **`CollisionSystem2D`** (`engine/2d/systems/CollisionSystem2D.js`) — Detecta e resolve colisões AABB 2D.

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
