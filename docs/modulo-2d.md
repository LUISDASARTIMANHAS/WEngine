# Módulo 2D (Canvas)

A API 2D modular fica em `engine/2d/` e renderiza usando o contexto `CanvasRenderingContext2D`.

## Importação recomendada

```js
import { Engine, InputSystem } from "./engine/index.js";
import {
  Transform2D,
  Sprite,
  Collider2D,
  RenderSystem2D,
  CollisionSystem2D,
  Camera2D,
  KeyboardMovement2D,
} from "./engine/2d/index.js";
```

> Os exports `Transform`, `Collider`, `RenderSystem`, `CollisionSystem`, `Camera` e `KeyboardMovement` também são disponibilizados como aliases em `engine/2d/index.js` para compatibilidade.

## Componentes e comportamentos 2D (`engine/2d/`)

| Classe | Caminho | Descrição |
| --- | --- | --- |
| `Transform2D` | `engine/2d/components/Transform2D.js` | Posição (`x`, `y`), rotação e escala no plano 2D. |
| `Sprite` | `engine/2d/components/Sprite.js` | Representação visual 2D (cor/dimensões/renderização no canvas). |
| `Collider2D` | `engine/2d/components/Collider2D.js` | Caixa de colisão AABB 2D para resolução pelo `CollisionSystem2D`. |
| `KeyboardMovement2D` | `engine/2d/behaviours/KeyboardMovement2D.js` | Movimentação básica controlada via `InputSystem`. |

## Sistemas e câmera 2D

- **`Camera2D`** (`engine/2d/core/Camera2D.js`) — Câmera ortográfica 2D com largura/altura do viewport e acompanhamento de alvo.
- **`RenderSystem2D`** (`engine/2d/systems/RenderSystem2D.js`) — Desenha entidades com `Transform2D` e `Sprite` considerando a câmera.
- **`CollisionSystem2D`** (`engine/2d/systems/CollisionSystem2D.js`) — Detecta e resolve colisões AABB 2D.
- **`MinimapSystem`** (`engine/systems/MinimapSystem.js`) — Renderiza um minimapa em um segundo `<canvas>` configurado via `engine.setMinimap(canvas, options)`.

## Componentes de gameplay e IA (`engine/components/` e `engine/ai/`)

Usados principalmente pela demo 2D (`gameDemo/`) e reutilizáveis em projetos próprios:

- **Combate e vida:** `Health`, `Damage`, `Weapon`, `Projectile`, `Team`
- **Ciclo de vida e utilitários:** `Lifetime`, `Spawner`, `Tag`, `Script`, `NetworkIdentity`
- **Comportamento de tiro:** `engine/behaviours/KeyboardShooter.js`
- **IA:**
  - `engine/ai/EnemyAI.js` — Script de perseguição e ataque à distância contra a entidade `"Player"`. Opções: `speed`, `detectionRadius`, `stopDistance`, `attackRadius`.
  - `engine/ai/StateMachine.js` — Máquina de estados genérica (`addState`, `setState`, `update`).
  - `engine/ai/States.js` — Definições auxiliares de estados.
- **Sistemas auxiliares:**
  - `engine/systems/DamageSystem.js` — Processa aplicação de dano.
  - `engine/systems/CleanupSystem.js` — Remove entidades marcadas com `entity.destroy()`.
  - `engine/systems/NetworkClientSystem.js` — Base para integração de cliente em rede.

## Exemplo rápido de entidade 2D

```js
import { Entity } from "./engine/index.js";
import { Transform2D, Sprite, Collider2D, KeyboardMovement2D } from "./engine/2d/index.js";

const player = new Entity("Player")
  .add(new Transform2D(100, 100))
  .add(new Sprite(32, 32, "#4ade80"))
  .add(new Collider2D(32, 32))
  .add(new KeyboardMovement2D(200));
```
