import { Camera2D } from "../2d/core/Camera2D.js";
import { RenderSystem2D } from "../2d/systems/RenderSystem2D.js";
import { PhysicsSystem2D } from "../2d/systems/PhysicsSystem2D.js";
import { CollisionSystem2D } from "../2d/systems/CollisionSystem2D.js";
import { ProjectileSystem2D } from "../2d/systems/ProjectileSystem2D.js";
import { Camera3D } from "../3d/core/Camera3D.js";
import { RenderSystem3D } from "../3d/systems/RenderSystem3D.js";
import { CollisionSystem3D } from "../3d/systems/CollisionSystem3D.js";
import { PhysicsSystem3D } from "../3d/systems/PhysicsSystem3D.js";
import { ProjectileSystem3D } from "../3d/systems/ProjectileSystem3D.js";
import { CleanupSystem } from "../systems/CleanupSystem.js";
import { Time } from "../utils/Time.js";
import { Logger } from "../utils/Logger.js";
import { EntityFactory } from "../factories/EntityFactory.js";
import { registerDefaultMaterialBuilders2D } from "../factories/builders/materialBuilders2D.js";
import { registerDefaultMaterialBuilders3D } from "../factories/builders/materialBuilders3D.js";
import { registerDefaultShapeBuilders2D } from "../factories/builders/shapeBuilders2D.js";
import { registerDefaultShapeBuilders3D } from "../factories/builders/shapeBuilders3D.js";
import { registerDefaultActorBuilders2D } from "../factories/builders/actorBuilders2D.js";
import { registerDefaultActorBuilders3D } from "../factories/builders/actorBuilders3D.js";
import { registerDefaultProjectileBuilders2D } from "../factories/builders/projectileBuilders2D.js";
import { registerDefaultProjectileBuilders3D } from "../factories/builders/projectileBuilders3D.js";
import { generateTerrain } from "../factories/TerrainGenerator.js";
import { ErrorDisplaySystem } from "../debug/ErrorDisplaySystem.js";
import { DisplaySystem } from "../debug/DisplaySystem.js";
import { Tag } from "../components/Tag.js";
import { Transform2D } from "../2d/components/Transform2D.js";
import { Velocity2D } from "../2d/components/Velocity2D.js";
import { Transform3D } from "../3d/components/Transform3D.js";
import { Velocity3D } from "../3d/components/Velocity3D.js";

/**
 * Núcleo principal da engine.
 */
export class Engine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options]
   * @param {'2d'|'3d'} [options.mode='2d'] Modo de renderização da engine
   */
  constructor(canvas, options = {}) {
    /**
     * Canvas principal.
     * @type {HTMLCanvasElement}
     */
    this.canvas = canvas;

    /**
     * Modo de operação ('2d' ou '3d').
     * @type {'2d'|'3d'}
     */
    this.mode = options.mode || "2d";

    /**
     * Contexto 2D (se modo 2d).
     * @type {CanvasRenderingContext2D|null}
     */
    this.ctx = null;

    /**
     * Contexto WebGL (se modo 3d).
     * @type {WebGLRenderingContext|null}
     */
    this.gl = null;

    if (this.mode === "3d") {
      this.gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!this.gl) {
        throw new Error("Não foi possível obter o contexto WebGL do canvas.");
      }
    } else {
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) {
        throw new Error("Não foi possível obter o contexto 2D do canvas.");
      }
    }

    /**
     * Cena atual.
     * @type {import("./Scene.js").Scene|null}
     */
    this.currentScene = null;

    /**
     * Sistemas customizados registrados pelo jogo (ex: DamageSystem, MinimapSystem).
     * @type {Array<{update?:Function, process?:Function, render?:Function}>}
     */
    this.customSystems = [];

    /**
     * Controle de execução.
     * @type {boolean}
     */
    this.isRunning = false;

    /**
     * Tempo da engine.
     * @type {Time}
     */
    this.time = new Time();

    /**
     * Métricas de performance do último frame.
     * @type {{mode:string,sceneName:string,entityCount:number,fps:number,deltaTime:number,totalFrameMs:number,updateMs:number,physicsMs:number,collisionMs:number,customSystemsMs:number,cameraMs:number,renderMs:number,cleanupMs:number,debugMs:number}|null}
     */
    this.lastPerformanceMetrics = null;

    /**
     * Logger central.
     * @type {Logger}
     */
    this.logger = new Logger({
      enabled: true,
      debugEnabled: true,
      prefix: "WEngine",
    });

    /**
     * Câmeras.
     */
    this.camera = new Camera2D();
    this.camera.width = canvas.width;
    this.camera.height = canvas.height;

    this.camera3D = new Camera3D({
      fov: options.fov || 60,
      aspect: canvas.width / (canvas.height || 1),
    });

    /**
     * Sistemas de renderização.
     */
    this.renderSystem = this.ctx ? new RenderSystem2D(this.ctx, this.camera) : null;
    this.renderSystem3D = this.gl ? new RenderSystem3D(this.gl, this.camera3D) : null;

    /**
     * Sistemas de colisão.
     */
    this.collisionSystem = new CollisionSystem2D();
    this.collisionSystem3D = new CollisionSystem3D();

    /**
     * Sistemas de física 2D e 3D.
     */
    this.physicsSystem2D = new PhysicsSystem2D();
    this.physicsSystem3D = new PhysicsSystem3D();

    /**
     * Sistemas nativos de projéteis/balas 2D e 3D.
     */
    this.projectileSystem2D = new ProjectileSystem2D();
    this.projectileSystem3D = new ProjectileSystem3D();

    /**
     * Sistema de limpeza.
     * @type {CleanupSystem}
     */
    this.cleanupSystem = new CleanupSystem();

    /**
     * Fábrica de entidades com os 6 materiais padrão (água, terra, areia, grama, rocha, árvore) pré-registrados para 2D e 3D.
     * @type {EntityFactory}
     */
    this.entityFactory = new EntityFactory(this.logger);
    registerDefaultMaterialBuilders3D(this.entityFactory);
    registerDefaultShapeBuilders2D(this.entityFactory, this.mode === "2d");
    registerDefaultActorBuilders2D(this.entityFactory, this.mode === "2d");
    registerDefaultShapeBuilders3D(this.entityFactory, this.mode === "3d");
    registerDefaultActorBuilders3D(this.entityFactory, this.mode === "3d");
    registerDefaultProjectileBuilders2D(this.entityFactory, this.mode !== "3d");
    registerDefaultProjectileBuilders3D(this.entityFactory, this.mode === "3d");
    registerDefaultMaterialBuilders2D(this.entityFactory, this.mode !== "3d");

    /**
     * Sistema de exibição de erros na tela.
     * @type {ErrorDisplaySystem}
     */
    this.errorDisplaySystem = new ErrorDisplaySystem();

    /**
     * Sistema padrão de exibição de HUD/telemetria na tela (coordenadas, FPS, entidades, velocidade, vida, dano).
     * @type {DisplaySystem}
     */
    this.displaySystem = new DisplaySystem({
      visible: options.showDisplay !== false && options.showCoordinates !== false,
    });
    this.errorDisplaySystem.setLogger(this.logger);

    this.logger.onLog = (entry) => {
      if (this.errorDisplaySystem) {
        this.errorDisplaySystem.addLog(entry);
      }
    };

    /**
     * Callback de debug.
     * @type {(engine: Engine) => void}
     */
    this.onDebug = () => {};

    this.logger.info("engine", "Engine inicializada.", {
      mode: this.mode,
      canvasWidth: this.canvas.width,
      canvasHeight: this.canvas.height,
    });
  }

  /**
   * Registra um sistema customizado no pipeline da engine.
   * @param {{update?:(scene:import("./Scene.js").Scene, deltaTime:number)=>void, process?:(scene:import("./Scene.js").Scene, deltaTime:number)=>void, render?:(scene:import("./Scene.js").Scene, camera:any)=>void}} system
   * @returns {void}
   */
  registerSystem(system) {
    if (system && !this.customSystems.includes(system)) {
      this.customSystems.push(system);
    }
  }

  /**
   * Remove um sistema customizado do pipeline da engine.
   * @param {object} system
   * @returns {void}
   */
  unregisterSystem(system) {
    this.customSystems = this.customSystems.filter((s) => s !== system);
  }

  /**
   * Gera terreno procedural na cena usando os 6 materiais padrão (água, terra, areia, grama, rocha, árvore).
   * Aceita `generateTerrain(options)` ou `generateTerrain(scene, options)`.
   * @param {import("./Scene.js").Scene|object} [sceneOrOptions]
   * @param {object} [options={}]
   * @returns {Array<import("./Entity.js").Entity>}
   */
  generateTerrain(sceneOrOptions, options = {}) {
    const isScene = sceneOrOptions && Array.isArray(sceneOrOptions.entities);
    const targetScene = isScene ? sceneOrOptions : this.currentScene;
    const terrainOptions = isScene ? options : (sceneOrOptions || {});
    return generateTerrain(this, targetScene, terrainOptions);
  }

  /**
   * Define a cena atual.
   * @param {import("./Scene.js").Scene} scene
   * @return {void}
   */
  setScene(scene) {
    this.currentScene = scene;
    scene.engine = this;

    this.logger.info("scene", "Cena definida.", {
      sceneName: scene.name,
    });

    scene.start();

    this.logger.debug("scene", "Cena iniciada.", {
      sceneName: scene.name,
    });
  }

  /**
   * Inicia o loop principal.
   * @return {void}
   */
  start() {
    if (this.isRunning) {
      this.logger.warn(
        "engine",
        "Tentativa de iniciar a engine já em execução.",
      );
      return;
    }

    if (!this.currentScene) {
      this.logger.warn("engine", "Tentativa de iniciar sem cena definida.");
      return;
    }

    this.isRunning = true;
    this.logger.info("engine", "Loop principal iniciado.");

    requestAnimationFrame(this.loop.bind(this));
  }

  /**
   * Para o loop principal.
   * @return {void}
   */
  stop() {
    if (!this.isRunning) {
      this.logger.warn("engine", "Tentativa de parar a engine já parada.");
      return;
    }

    this.isRunning = false;

    this.logger.info("engine", "Loop principal interrompido.");
  }

  /**
   * Loop principal.
   * @param {number} currentTime
   * @return {void}
   */
  loop(currentTime) {
    if (!this.isRunning || !this.currentScene) {
      return;
    }

    const frameStart = performance.now();
    const deltaTime = this.time.update(currentTime);

    const updateStart = performance.now();
    this.currentScene.update(deltaTime);
    const updateEnd = performance.now();

    const physicsStart = performance.now();
    if (this.mode === "3d") {
      this.physicsSystem3D.update(this.currentScene, deltaTime);
    } else {
      this.physicsSystem2D.update(this.currentScene, deltaTime);
    }
    const physicsEnd = performance.now();

    const collisionStart = performance.now();
    if (this.mode === "3d") {
      this.collisionSystem3D.resolve(this.currentScene);
      this.projectileSystem3D.update(this.currentScene, deltaTime);
    } else {
      this.collisionSystem.resolve(this.currentScene);
      this.projectileSystem2D.update(this.currentScene, deltaTime);
    }
    const collisionEnd = performance.now();

    this.#enforceWorldBounds(this.currentScene);

    const customSystemsStart = performance.now();
    for (const system of this.customSystems) {
      if (typeof system.process === "function") {
        system.process(this.currentScene, deltaTime);
      } else if (typeof system.update === "function") {
        system.update(this.currentScene, deltaTime);
      }
    }
    const customSystemsEnd = performance.now();

    const cameraStart = performance.now();
    if (this.mode === "3d") {
      this.camera3D.update();
    } else {
      this.camera.update();
    }
    const cameraEnd = performance.now();

    const renderStart = performance.now();
    if (this.mode === "3d" && this.renderSystem3D) {
      this.renderSystem3D.render(this.currentScene);
    } else if (this.renderSystem) {
      this.renderSystem.render(this.currentScene);
    }
    const activeCamera = this.mode === "3d" ? this.camera3D : this.camera;
    for (const system of this.customSystems) {
      if (typeof system.render === "function") {
        system.render(this.currentScene, activeCamera);
      }
    }
    const renderEnd = performance.now();

    const cleanupStart = performance.now();
    this.cleanupSystem.process(this.currentScene);
    const cleanupEnd = performance.now();

    const debugStart = performance.now();
    this.displaySystem?.update(this);
    this.onDebug(this);
    const debugEnd = performance.now();

    const frameEnd = performance.now();

    const metrics = {
      mode: this.mode,
      sceneName: this.currentScene.name,
      entityCount: this.currentScene.entities.length,
      fps: this.time.fps,
      deltaTime,
      totalFrameMs: Number((frameEnd - frameStart).toFixed(3)),
      updateMs: Number((updateEnd - updateStart).toFixed(3)),
      physicsMs: Number((physicsEnd - physicsStart).toFixed(3)),
      collisionMs: Number((collisionEnd - collisionStart).toFixed(3)),
      customSystemsMs: Number((customSystemsEnd - customSystemsStart).toFixed(3)),
      cameraMs: Number((cameraEnd - cameraStart).toFixed(3)),
      renderMs: Number((renderEnd - renderStart).toFixed(3)),
      cleanupMs: Number((cleanupEnd - cleanupStart).toFixed(3)),
      debugMs: Number((debugEnd - debugStart).toFixed(3)),
    };

    this.lastPerformanceMetrics = metrics;

    this.logger.debugThrottle(
      "engine-performance",
      2000,
      "engine",
      "Métricas de performance do frame.",
      metrics,
    );

    requestAnimationFrame(this.loop.bind(this));
  }

  /**
   * Adiciona um erro ao painel de exibição de erros.
   * @param {string} message - Mensagem de erro
   * @param {string} [source="Engine Error"] - Origem do erro
   * @param {string} [stack=""] - Stack trace do erro
   * @return {void}
   */
  displayError(message, source = "Engine Error", stack = "") {
    if (this.errorDisplaySystem) {
      this.errorDisplaySystem.addError(message, source, stack);
    }
  }

  /**
   * Retorna o sistema de exibição de erros.
   * @return {ErrorDisplaySystem}
   */
  getErrorDisplaySystem() {
    return this.errorDisplaySystem;
  }

  /**
   * Ativa ou desativa logs de uma categoria específica (ex: `"collision"`, `"entity"`, `"engine"`).
   * @param {string} category
   * @param {boolean} enabled
   * @returns {void}
   */
  setLogCategoryEnabled(category, enabled) {
    this.logger.setCategoryEnabled(category, enabled);
  }

  /**
   * Ativa ou desativa logs de um nível específico (`"info"`, `"warn"`, `"error"`, `"debug"`).
   * @param {"info"|"warn"|"error"|"debug"} level
   * @param {boolean} enabled
   * @returns {void}
   */
  setLogLevelEnabled(level, enabled) {
    this.logger.setLevelEnabled(level, enabled);
  }

  /**
   * Garante que o player não permaneça fora dos limites do mapa; se sair, retorna ao marco 0,0 do mapa.
   * @param {import("./Scene.js").Scene} scene
   * @private
   */
  #enforceWorldBounds(scene) {
    const bounds = scene?.worldBounds;
    if (!bounds || !bounds.respawn) return;

    const candidates = new Set();
    if (this.mode === "3d" && this.camera3D?.targetEntity) {
      candidates.add(this.camera3D.targetEntity);
    } else if (this.mode !== "3d" && this.camera?.target) {
      candidates.add(this.camera.target);
    }

    for (const entity of scene.entities) {
      if (!entity.active || entity.destroyed) continue;
      const tag = entity.getComponent?.(Tag);
      if (tag && tag.value === "player") {
        candidates.add(entity);
      }
    }

    const margin = 2;
    for (const entity of candidates) {
      if (this.mode === "3d") {
        const tr = entity.getComponent?.(Transform3D);
        if (!tr) continue;
        const p = tr.position;
        const outOfBounds =
          p.x < bounds.minX - margin ||
          p.x > bounds.maxX + margin ||
          p.z < bounds.minZ - margin ||
          p.z > bounds.maxZ + margin ||
          p.y < bounds.minY - margin ||
          p.y > bounds.maxY + margin;

        if (outOfBounds) {
          p.x = bounds.respawn.x;
          p.y = bounds.respawn.y;
          p.z = bounds.respawn.z;
          const vel = entity.getComponent?.(Velocity3D);
          if (vel?.velocity) {
            vel.velocity.set(0, 0, 0);
            vel.forces?.set(0, 0, 0);
          }
          this.logger.warn("engine", "Player fora do mapa 3D; reposicionado ao marco 0,0.", {
            entity: entity.name,
            respawn: bounds.respawn,
          });
        }
      } else {
        const tr = entity.getComponent?.(Transform2D);
        if (!tr) continue;
        const outOfBounds =
          tr.x < bounds.minX - margin ||
          tr.x > bounds.maxX + margin ||
          tr.y < bounds.minY - margin ||
          tr.y > bounds.maxY + margin;

        if (outOfBounds) {
          tr.x = bounds.respawn.x;
          tr.y = bounds.respawn.y;
          const vel = entity.getComponent?.(Velocity2D);
          if (vel) {
            vel.vx = 0;
            vel.vy = 0;
            vel.fx = 0;
            vel.fy = 0;
          }
          this.logger.warn("engine", "Player fora do mapa 2D; reposicionado ao marco 0,0.", {
            entity: entity.name,
            respawn: bounds.respawn,
          });
        }
      }
    }
  }

  /**
   * Exibe ou oculta o painel padrão do DisplaySystem na tela.
   * @param {boolean} visible
   * @returns {void}
   */
  setDisplayVisible(visible) {
    this.displaySystem?.setVisible(visible);
  }
}
