# Core & ECS

Este documento descreve as classes centrais da WEngine localizadas em `engine/core/`, `engine/factories/`, `engine/input/InputSystem.js` e `engine/utils/`.

## Ponto de entrada único (`engine/init.js`)

```js
import {
  initEngine,
  Engine,
  Entity,
  Component,
  Scene,
  Time,
  Logger,
  InputSystem,
  EntityFactory,
  ErrorDisplaySystem,
  Engine2D,
  Engine3D,
} from "./engine/init.js";
```

---

## `Engine` (`engine/core/Engine.js`)

Controla o contexto gráfico (2D ou WebGL), os sistemas internos, o loop principal e a coleta de métricas.

### Construtor

```js
const engine = new Engine(canvas, {
  mode: "3d", // '2d' (padrão) ou '3d'
  fov: 60,    // usado pela Camera3D no modo '3d'
});
```

- Em `mode: "2d"`, inicializa `this.ctx` (`CanvasRenderingContext2D`) e `this.renderSystem`.
- Em `mode: "3d"`, inicializa `this.gl` (`WebGLRenderingContext`) e `this.renderSystem3D`.
- Sempre cria: `time`, `logger`, `camera` (`Camera2D`), `camera3D` (`Camera3D`), `collisionSystem` (`CollisionSystem2D`), `collisionSystem3D`, `physicsSystem3D`, `cleanupSystem`, `entityFactory`, `errorDisplaySystem` e `customSystems`.
- Conecta `this.logger.onLog` ao `errorDisplaySystem.addLog(entry)`.

### Métodos principais

| Método | Descrição |
| --- | --- |
| `setScene(scene)` | Define `currentScene`, vincula `scene.engine = this` e chama `scene.start()`. |
| `start()` | Inicia o loop principal via `requestAnimationFrame`. |
| `stop()` | Interrompe o loop principal (`isRunning = false`). |
| `registerSystem(system)` | Registra um sistema customizado (`process`/`update` e/ou `render`) no pipeline da engine. |
| `unregisterSystem(system)` | Remove um sistema customizado do pipeline. |
| `displayError(message, source, stack)` | Exibe um erro manualmente no painel `ErrorDisplaySystem`. |
| `getErrorDisplaySystem()` | Retorna a instância de `ErrorDisplaySystem`. |

### Propriedades úteis

- `engine.isRunning` — Indica se o loop está ativo.
- `engine.lastPerformanceMetrics` — Métricas do último frame (`fps`, `deltaTime`, `totalFrameMs`, tempos por sistema).
- `engine.onDebug = (eng) => {}` — Callback executado ao final de cada frame.

---

## `Scene` (`engine/core/Scene.js`)

Base para cenas do jogo. Subclasses devem sobrescrever `start()` para popular o mundo.

| Método | Descrição |
| --- | --- |
| `start()` | Chamado uma vez ao ativar a cena via `engine.setScene(scene)`. |
| `update(deltaTime)` | Atualiza todas as entidades da cena. |
| `addEntity(entity)` | Define `entity.scene = this` e adiciona a entidade à lista `this.entities`. |
| `getEntityByName(name)` | Retorna a primeira entidade com o nome informado ou `null`. |

```js
import { Scene } from "../engine/init.js";

export class MyScene extends Scene {
  constructor() {
    super("MyScene");
  }

  start() {
    const player = this.engine.entityFactory.create("player3d");
    this.addEntity(player);
  }
}
```

---

## `Entity` (`engine/core/Entity.js`)

Representa um objeto do mundo composto por componentes.

| Método | Descrição |
| --- | --- |
| `addComponent(component)` | Vincula `component.entity = this`, indexa no `componentMap` e chama `component.start()` se existir. |
| `add(component)` | Igual a `addComponent`, mas retorna `this` para encadeamento fluente. |
| `getComponent(ComponentClass)` | Retorna a instância do componente ou `null`. |
| `hasComponent(ComponentClass)` | Retorna `true` se a entidade possuir o componente. |
| `update(deltaTime)` | Chama `update(deltaTime)` de cada componente enquanto `active && !destroyed`. |
| `destroy()` | Marca a entidade como `destroyed = true` e `active = false` (removida no `CleanupSystem`). |

---

## `Component` (`engine/core/Component.js`)

Classe base para todos os componentes. Fornece a referência `this.entity` e ganchos opcionais de ciclo de vida (`start()`, `update(deltaTime)`).

---

## `EntityFactory` (`engine/factories/EntityFactory.js`)

Gerencia o registro e a criação de entidades reutilizáveis por nome.

| Método | Descrição |
| --- | --- |
| `register(type, builder)` | Registra uma função `(options) => Entity` para `type`. |
| `create(type, options = {})` | Executa o builder registrado e retorna a nova `Entity`. Lança erro se não registrado. |
| `has(type)` | Verifica se `type` está registrado. |
| `unregister(type)` | Remove o builder associado a `type`. |
| `getRegisteredTypes()` | Lista todos os tipos registrados. |

Builders prontos em `engine/factories/builders/`:
- **2D:** `buildPlayer`, `buildEnemy`, `buildWall`, `buildBullet`, `buildFactory`
- **3D:** `buildPlayer3D`, `buildCube3D`, `buildGround3D`, `buildLight3D`

---

## `InputSystem` (`engine/systems/InputSystem.js`)

Helper estático global para captura de teclado.

- Chame `InputSystem.init(logger)` **uma única vez** na inicialização do jogo.
- Registra tanto `event.code.toLowerCase()` (ex.: `"keyw"`) quanto `event.key.toLowerCase()` (ex.: `"w"`).
- `InputSystem.isKeyDown(key)` — Verifica se a tecla está pressionada (case-insensitive).
- `InputSystem.getPressedKeys()` — Retorna um array com todas as teclas atualmente pressionadas.
- `InputSystem.debugKeys()` — Imprime as teclas pressionadas no console.

---

## Utilitários (`engine/utils/`)

- **`Time`** — Calcula `deltaTime` e `fps` a cada frame.
- **`Logger`** — Logging estruturado com suporte a `info`, `warn`, `debug`, `debugThrottle` e callback `onLog`.
- **`Math3D`** — Matemática vetorial e matricial (`Vector3`, `Matrix4`, `Ray`). Ver [Módulo 3D](modulo-3d.md).
