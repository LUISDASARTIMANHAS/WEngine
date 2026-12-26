# Demos e Guias Práticos

## Executando as demos localmente

A WEngine usa ES Modules nativos no navegador. Por causa das regras de CORS, é recomendável servir a raiz do repositório com um servidor HTTP local (em vez de abrir os arquivos via `file://`).

Com Python:
```bash
python -m http.server 8000
```

Ou com Node (`npx`):
```bash
npx serve .
```

Depois, acesse no navegador:
- **Demo 2D:** `http://localhost:8000/gameDemo/`
- **Demo 3D:** `http://localhost:8000/game3D/`

### Versões publicadas (GitHub Pages)
- Playground: <https://luisdasartimanhas.github.io/WEngine/>
- Demo 2D: <https://luisdasartimanhas.github.io/WEngine/gameDemo/>
- Demo 3D: <https://luisdasartimanhas.github.io/WEngine/game3D/>

---

## O que cada demo mostra

### `gameDemo/` (2D Canvas)
- Inicialização via `initEngine(canvas)` (modo padrão `"2d"`) e registro dos sistemas do jogo (`DamageSystem`, `MinimapSystem`) com `engine.registerSystem(...)`.
- Registro de builders 2D (`player`, `enemy`, `wall`, `bullet`, `factory`) via `registerDemoBuilders(engine)`.
- HUD de debug com FPS, total de entidades, posição e HP do jogador via `engine.onDebug`.

### `game3D/` (3D WebGL)
- Inicialização de `Engine(canvas, { mode: "3d", fov: 60 })` com redimensionamento responsivo do canvas.
- Registro de builders 3D (`cube3d`, `player3d`, `ground3d`, `light3d`) via `register3DBuilders(engine)`.
- `OrbitControls3D` para orbitar e dar zoom na câmera.
- `Raycaster3D` integrado ao evento de clique para disparar explosões com `ParticleSystem3D.burst(...)`.
- Painel visual de teclas pressionadas (`InputSystem.getPressedKeys()`) e métricas de frame (`totalFrameMs`, `renderMs`, `updateMs`).

---

## Como criar um novo builder

Builders são funções puras que recebem `options` e retornam uma `Entity` configurada.

```js
// game3D/builders/buildCoin3D.js
import { Entity, Transform3D, Mesh3D, Collider3D, Rotator3D } from "../../engine/init.js";

export function buildCoin3D(options = {}) {
  const { position = { x: 0, y: 1, z: 0 } } = options;

  return new Entity(options.name || "Coin3D")
    .add(new Transform3D(position.x, position.y, position.z))
    .add(Mesh3D.createCylinder(0.4, 0.1, 16, [1.0, 0.84, 0.0, 1.0]))
    .add(new Collider3D({ x: 0.8, y: 0.2, z: 0.8 }))
    .add(new Rotator3D(0, 2.0, 0));
}
```

Registre o builder no início do jogo:

```js
engine.entityFactory.register("coin3d", buildCoin3D);
```

E instancie em qualquer cena:

```js
const coin = this.engine.entityFactory.create("coin3d", {
  position: { x: 3, y: 1, z: -2 },
});
this.addEntity(coin);
```

---

## Resolução de problemas comuns

- **Erro de módulo ES / CORS ao abrir `index.html`:** sirva o projeto via HTTP local (`python -m http.server` ou `npx serve`).
- **Contexto WebGL indisponível:** verifique se o navegador suporta WebGL e se a aceleração de hardware está ativada.
- **Builder não registrado:** confirme se a função de registro (`registerDemoBuilders` / `register3DBuilders`) é chamada **antes** de `engine.setScene(scene)`.
- **Erros em runtime não aparecem no jogo:** verifique o painel `ErrorDisplaySystem` no canto inferior direito ou o console do navegador.
