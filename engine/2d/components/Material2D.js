import { Component } from "../../core/Component.js";
import { Material3D } from "../../3d/components/Material3D.js";

/**
 * Componente de Material 2D para definir textura procedural, transparência e propriedades físicas.
 */
export class Material2D extends Component {
  /**
   * @param {object} [options={}]
   * @param {string} [options.color="#ffffff"] Cor base CSS
   * @param {HTMLCanvasElement|HTMLImageElement|null} [options.texture=null] Textura 2D em canvas/imagem
   * @param {number} [options.alpha=1.0] Opacidade (0 a 1)
   * @param {number} [options.density=1.0] Densidade física do material
   * @param {number} [options.friction=0.7] Atrito de superfície (0 a 1)
   * @param {number} [options.restitution=0.1] Elasticidade/rebote na colisão (0 a 1)
   * @param {boolean} [options.isSolid=true] Indica se bloqueia passagem física
   * @param {boolean} [options.isFluid=false] Indica se aplica empuxo e arrasto de fluido
   * @param {number} [options.buoyancy=0] Força de empuxo vertical quando fluido
   * @param {number} [options.fluidDrag=0] Arrasto extra aplicado dentro do fluido (0 a 1)
   */
  constructor({
    color = "#ffffff",
    texture = null,
    alpha = 1.0,
    density = 1.0,
    friction = 0.7,
    restitution = 0.1,
    isSolid = true,
    isFluid = false,
    buoyancy = 0,
    fluidDrag = 0,
  } = {}) {
    super();
    this.color = color;
    this.texture = texture;
    this.alpha = alpha;
    this.density = density;
    this.friction = friction;
    this.restitution = restitution;
    this.isSolid = isSolid;
    this.isFluid = isFluid;
    this.buoyancy = buoyancy;
    this.fluidDrag = fluidDrag;
  }

  /** @returns {Material2D} */
  static createWater(overrides = {}) {
    return new Material2D({
      color: "#1a6fa8",
      texture: Material3D.createWaterTexture(128),
      alpha: 0.78,
      density: 1.0,
      friction: 0.05,
      restitution: 0.0,
      isSolid: false,
      isFluid: true,
      buoyancy: 620,
      fluidDrag: 0.12,
      ...overrides,
    });
  }

  /** @returns {Material2D} */
  static createDirt(overrides = {}) {
    return new Material2D({
      color: "#6e4728",
      texture: Material3D.createDirtTexture(128),
      density: 1.6,
      friction: 0.85,
      restitution: 0.05,
      ...overrides,
    });
  }

  /** @returns {Material2D} */
  static createSand(overrides = {}) {
    return new Material2D({
      color: "#e2c683",
      texture: Material3D.createSandTexture(128),
      density: 1.5,
      friction: 0.92,
      restitution: 0.02,
      ...overrides,
    });
  }

  /** @returns {Material2D} */
  static createGrass(overrides = {}) {
    return new Material2D({
      color: "#3b7a2f",
      texture: Material3D.createGrassTexture(128, "#3b7a2f", "#5ea24a"),
      density: 1.2,
      friction: 0.78,
      restitution: 0.08,
      ...overrides,
    });
  }

  /** @returns {Material2D} */
  static createRock(overrides = {}) {
    return new Material2D({
      color: "#7d8287",
      texture: Material3D.createRockTexture(128),
      density: 2.7,
      friction: 0.65,
      restitution: 0.25,
      ...overrides,
    });
  }

  /** @returns {Material2D} */
  static createTree(overrides = {}) {
    return new Material2D({
      color: "#6b4423",
      texture: Material3D.createTreeBarkTexture(128),
      density: 0.75,
      friction: 0.75,
      restitution: 0.12,
      ...overrides,
    });
  }

  /** @returns {Material2D} */
  static createFoliage(overrides = {}) {
    return new Material2D({
      color: "#2d6e2e",
      texture: Material3D.createFoliageTexture(128),
      density: 0.25,
      friction: 0.9,
      restitution: 0.0,
      isSolid: false,
      ...overrides,
    });
  }

  /**
   * Lista os 6 presets principais de materiais naturais suportados no 2D.
   * @returns {string[]}
   */
  static getPresetNames() {
    return ["agua", "terra", "areia", "grama", "rocha", "arvore"];
  }

  /**
   * Cria um `Material2D` a partir de um nome de preset (PT-BR ou EN).
   * @param {string} name
   * @param {object} [overrides={}]
   * @returns {Material2D}
   */
  static createPreset(name, overrides = {}) {
    const key = String(name || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    switch (key) {
      case "agua":
      case "water":
        return Material2D.createWater(overrides);
      case "terra":
      case "dirt":
        return Material2D.createDirt(overrides);
      case "areia":
      case "sand":
        return Material2D.createSand(overrides);
      case "grama":
      case "grass":
        return Material2D.createGrass(overrides);
      case "rocha":
      case "rock":
        return Material2D.createRock(overrides);
      case "arvore":
      case "tree":
      case "wood":
      case "bark":
        return Material2D.createTree(overrides);
      case "folhagem":
      case "foliage":
      case "leaves":
        return Material2D.createFoliage(overrides);
      default:
        throw new Error(`Material2D preset desconhecido: "${name}"`);
    }
  }
}
