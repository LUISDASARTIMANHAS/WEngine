# Módulo 3D (WebGL Nativo)

O módulo 3D da WEngine fica em `engine/3d/` e utiliza **WebGL nativo** com shaders GLSL customizados, sem bibliotecas externas como Three.js.

## Importação recomendada

```js
import { Engine, InputSystem } from "./engine/index.js";
import {
  Transform3D,
  Mesh3D,
  Material3D,
  Light3D,
  Collider3D,
  ParticleSystem3D,
  Skybox3D,
  RenderSystem3D,
  CollisionSystem3D,
  Camera3D,
  OrbitControls3D,
  Raycaster3D,
  KeyboardMovement3D,
  Rotator3D,
  Floating3D,
  Vector3,
  Matrix4,
  Ray,
  OBJLoader3D,
} from "./engine/3d/index.js";
```

> `Velocity3D` (`engine/3d/components/Velocity3D.js`) e `PhysicsSystem3D` (`engine/3d/systems/PhysicsSystem3D.js`) podem ser importados diretamente por seus caminhos enquanto não são reexportados no barrel `engine/3d/index.js`.

## Componentes 3D (`engine/3d/components/`)

| Componente | Descrição |
| --- | --- |
| `Transform3D` | Posição, rotação e escala em 3D (`Vector3`). |
| `Mesh3D` | Geometria com vértices, normais, coordenadas UV e índices. Primitivas: `createCube`, `createPlane`, `createSphere`, `createCylinder`, `createTorus`. |
| `Material3D` | Propriedades de superfície (cor especular, brilho `shininess`, textura `WebGLTexture` e gerador procedural `createCheckerboardTexture()`). |
| `Light3D` | Fontes de iluminação: **direcional**, **ambiente** e **pontual** (com atenuação por alcance). |
| `Collider3D` | Volume de colisão AABB 3D (`getBounds(transform)`, `isStatic`). |
| `Velocity3D` | Física básica por entidade: `velocity`, `acceleration`, `forces`, `mass`, `drag`, `useGravity`, `gravityScale`, `addForce()`, `setVelocity()`, `getSpeed()`. |
| `ParticleSystem3D` | Emissão de partículas 3D com gravidade, esvanecimento e explosões via `burst(point, count)`. |
| `Skybox3D` | Caixa de céu renderizada ao fundo da cena. |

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

## Utilitários (`engine/3d/utils/`)

- **`Math3D`** — Implementação própria de `Vector3`, `Matrix4` e `Ray`.
- **`OBJLoader3D`** — Parser nativo de arquivos Wavefront `.obj` para importar malhas 3D criadas em ferramentas como o Blender.

## Exemplo mínimo 3D

```js
import { Engine, InputSystem } from "./engine/index.js";
import { OrbitControls3D } from "./engine/3d/index.js";
import { register3DBuilders } from "./game3D/register3DBuilders.js";
import { TestScene3D } from "./game3D/scenes/TestScene3D.js";

InputSystem.init();
const canvas = document.getElementById("gameCanvas3D");
const engine = new Engine(canvas, { mode: "3d", fov: 60 });

register3DBuilders(engine);
engine.setScene(new TestScene3D());
new OrbitControls3D(engine.camera3D, canvas);
engine.start();
```
