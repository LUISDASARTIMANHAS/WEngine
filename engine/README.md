# WEngine - Engine 2D e 3D WebGL

Este documento resume a estrutura interna da engine. A documentacao tecnica completa esta em [`docs/`](../docs/).

## Modulos

- `core/`: Engine, Entity, Component, Scene e cameras;
- `2d/`: transformacoes, sprites, colisao e renderizacao Canvas;
- `3d/`: transformacoes, malhas, materiais, luzes, fisica e renderizacao WebGL;
- `systems/`: sistemas compartilhados ou legados;
- `factories/`: fabrica de entidades e builders;
- `components/`, `behaviours/` e `ai/`: comportamento reutilizavel.

## Imports

O ponto de entrada principal e `engine/index.js`. Os modulos especializados podem ser importados por:

```js
import { Transform2D, Sprite } from "./2d/index.js";
import { Transform3D, Mesh3D } from "./3d/index.js";
```
