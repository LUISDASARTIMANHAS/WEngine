# Módulo 3D (WebGL Nativo)

O módulo 3D da WEngine fica em `engine/3d/` e utiliza **WebGL nativo** com shaders GLSL customizados, sem bibliotecas externas como Three.js.

## Importação recomendada

```js
import {
  initEngine,
  Transform3D,
  Mesh3D,
  Material3D,
  Light3D,
  Collider3D,
  Velocity3D,
  ParticleSystem3D,
  Skybox3D,
  RenderSystem3D,
  PhysicsSystem3D,
  CollisionSystem3D,
  Camera3D,
  OrbitControls3D,
  Raycaster3D,
  KeyboardMovement3D,
  AIBehaviour3D,
  Rotator3D,
  Floating3D,
  Vector3,
  Matrix4,
  Ray,
  OBJLoader3D,
} from "./engine/init.js";
```

## Componentes 3D (`engine/3d/components/`)

| Componente | Descrição |
| --- | --- |
| `Transform3D` | Posição, rotação e escala em 3D (`Vector3`). |
| `Mesh3D` | Geometria com vértices, normais, coordenadas UV e índices. Primitivas: `createCube`, `createPlane`, `createPyramid`, `createSphere`, `createCylinder` (com tampas), `createTorus`, `createParallelepiped` (`createBox`), `createPrism`, `createTriangle`, `createCircle`. |
| `Material3D` | Propriedades de superfície (cor especular, brilho `shininess`, textura `WebGLTexture`, `doubleSided`, geradores procedurais e 6 presets naturais: **água**, **terra**, **areia**, **grama**, **rocha** e **árvore**, além de `folhagem`). |
| `Light3D` | Fontes de iluminação: **direcional**, **ambiente** e **pontual** (com atenuação por alcance). |
| `Collider3D` | Volume de colisão AABB 3D (`getBounds(transform)`, `isStatic`, `isTrigger` para fluidos/eventos). |
| `Velocity3D` | Física básica por entidade: `velocity`, `acceleration`, `forces`, `mass`, `drag`, `useGravity`, `gravityScale`, `addForce()`, `setVelocity()`, `getSpeed()`. |
| `ParticleSystem3D` | Emissão de partículas 3D com gravidade, esvanecimento e explosões via `burst(point, count)`. |
| `Skybox3D` | Caixa de céu renderizada ao fundo da cena. |

### Presets e Builders padrão de materiais naturais (`Material3D` + `EntityFactory`)

A engine já registra automaticamente na `engine.entityFactory` os **6 materiais** naturais com malha, textura procedural, colisão (`Collider3D`) e física (`Velocity3D`, atrito, restituição, densidade e empuxo de fluido para água):

| Material | Chaves na `EntityFactory` | Física padrão | Textura procedural |
| --- | --- | --- | --- |
| Água | `"agua"` / `"water"` | Fluido (`isTrigger`, `buoyancy`, `fluidDrag`) | `createWaterTexture()` |
| Terra | `"terra"` / `"dirt"` | Sólido (`density: 1.6`, `friction: 0.85`, `restitution: 0.05`) | `createDirtTexture()` |
| Areia | `"areia"` / `"sand"` | Sólido (`density: 1.5`, `friction: 0.92`, `restitution: 0.02`) | `createSandTexture()` |
| Grama | `"grama"` / `"grass"` | Sólido (`density: 1.2`, `friction: 0.78`, `restitution: 0.08`) | `createGrassTexture()` |
| Rocha | `"rocha"` / `"rock"` | Sólido (`density: 2.7`, `friction: 0.65`, `restitution: 0.25`) | `createRockTexture()` |
| Árvore | `"arvore"` / `"tree"` | Tronco sólido (`density: 0.75`, `friction: 0.75`) + copa (`folhagem`) | `createTreeBarkTexture()` / `createFoliageTexture()` |

Exemplo de uso direto via `entityFactory` (já disponível por padrão ao iniciar a engine) ou `Material3D`:

```js
// Cria entidades completas com malha, material, colisão e física opcional
const blocoRocha = engine.entityFactory.create("rocha", { x: 0, y: 5, z: -4, size: 1.5, isStatic: false });
const lago = engine.entityFactory.create("agua", { x: 4, y: 0.4, z: -4, width: 4, height: 0.8, depth: 4 });
const arvore = engine.entityFactory.create("arvore", { x: -4, y: 0, z: -4 });

scene.addEntity(blocoRocha);
scene.addEntity(lago);
scene.addEntity(arvore);

// Ou apenas o componente Material3D em uma entidade existente:
entity.add(Material3D.createPreset("areia"));
const presets = Material3D.getPresetNames(); // ["agua", "terra", "areia", "grama", "rocha", "arvore"]
```

### Geração automática de terreno (`generateTerrain`)

A função `generateTerrain` (disponível também como `engine.generateTerrain(options)` e `scene.generateTerrain(options)`) gera terrenos procedurais completos usando os 6 materiais padrão (`agua`, `terra`, `areia`, `grama`, `rocha`, `arvore`) com colisão e física:

```js
// Dentro de Scene.start()
this.generateTerrain({
  width: 14,
  depth: 14,
  blockSize: 2,
  maxHeight: 5,
  waterLevel: 2,
  rockLevel: 4,
  treeChance: 0.1,
  seed: 42,
});
```

## Sistemas e renderização (`engine/3d/systems/`)

### `RenderSystem3D`
Renderiza a cena usando WebGL com shaders de vértice e fragmento **Blinn-Phong**:
- Transformações `uModelMatrix`, `uViewMatrix`, `uProjectionMatrix` e `uNormalMatrix`.
- Suporte a texturas UV (`uSampler` / `uUseTexture`).
- Iluminação direcional, ambiente e pontual com realce especular.

### `PhysicsSystem3D`
Executado automaticamente no `Engine.loop` quando `mode === "3d"`:
1. Atualiza componentes `Velocity3D` (gravidade, forças, aceleração, drag).
2. Integra velocidade na posição do `Transform3D` (ignora entidades com `collider.isStatic`).
3. Resolve colisões AABB contra entidades estáticas zerando a velocidade no eixo de menor penetração.

### `CollisionSystem3D`
Detecta e resolve colisões AABB entre entidades 3D com `Collider3D`.

### Atores e Formas Geométricas Padrão 3D (`EntityFactory`)

A `engine.entityFactory` registra por padrão os atores e as 6 formas geométricas 3D com `Mesh3D`, `Material3D`, `Collider3D` e `Velocity3D`:

- **Atores 3D:** `"player3d"` (e `"player"` no modo 3D), `"aliado3d"`/`"ally3d"` (com IA `AIBehaviour3D`), `"inimigo3d"`/`"enemy3d"` (sem IA), `"inimigo_ia3d"`/`"enemy_ai3d"` (com IA `AIBehaviour3D`).
- **Formas 3D:** `"cubo3d"`, `"triangulo3d"`, `"circulo3d"`, `"prisma3d"`, `"paralelepipedo3d"`, `"cilindro3d"` (também disponíveis em inglês e sem sufixo no modo `"3d"`).

```js
const aliado = engine.entityFactory.create("aliado3d", { x: 2, y: 1, z: 2 });
const inimigoSemIA = engine.entityFactory.create("inimigo3d", { x: -3, y: 1, z: 2 });
const inimigoComIA = engine.entityFactory.create("inimigo_ia3d", { x: 4, y: 1, z: -2 });
const prisma = engine.entityFactory.create("prisma3d", { x: 0, y: 2, z: 0 });
```

## Câmera e interação (`engine/3d/core/`)

- **`Camera3D`** — Câmera perspectiva (`fov`, `aspect`, `near`, `far`) com suporte a acompanhamento de alvo.
- **`OrbitControls3D`** — Controle orbital da câmera por mouse (arrastar para girar, scroll para zoom).
  ```js
  const orbitControls = new OrbitControls3D(engine.camera3D, canvas);
  ```
- **`Raycaster3D`** — Converte coordenadas de tela em um `Ray` 3D para seleção/clique em entidades com `Collider3D`.
  ```js
  raycaster.setFromCamera(mouseX, mouseY, canvas.width, canvas.height, engine.camera3D);
  const hits = raycaster.intersectScene(engine.currentScene);
  ```

## Comportamentos (`engine/3d/behaviours/`)

- **`KeyboardMovement3D`** — Movimenta a entidade no espaço 3D usando `InputSystem`.
- **`Rotator3D` e `Floating3D`** — Animações simples de rotação contínua e flutuação senoidal.

## Matemática e Loaders (`engine/math/` e `engine/3d/loaders/`)

- **`Math3D`** (`engine/math/Math3D.js`) — Implementação própria de `Vector3`, `Matrix4` e `Ray`.
- **`OBJLoader3D`** (`engine/3d/loaders/OBJLoader3D.js`) — Parser nativo de arquivos Wavefront `.obj` para importar malhas 3D criadas em ferramentas como o Blender.

## Exemplo mínimo 3D

```js
import { initEngine, OrbitControls3D } from "./engine/init.js";
import { register3DBuilders } from "./game3D/register3DBuilders.js";
import { TestScene3D } from "./game3D/scenes/TestScene3D.js";

const canvas = document.getElementById("gameCanvas3D");
const engine = initEngine(canvas, { mode: "3d", fov: 60 });

register3DBuilders(engine);
engine.setScene(new TestScene3D());
new OrbitControls3D(engine.camera3D, canvas);
engine.start();
```
