import { Component } from "../../core/Component.js";

/**
 * Gerador pseudo-aleatório determinístico (LCG) para texturas procedurais consistentes.
 * @param {number} seed
 * @returns {() => number}
 */
function createSeededRandom(seed = 1337) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/**
 * Componente de Material 3D para definir propriedades físicas/ópticas de superfícies WebGL.
 */
export class Material3D extends Component {
  /**
   * @param {object} options
   * @param {number[]} [options.color=[1.0, 1.0, 1.0, 1.0]] Cor base RGBA
   * @param {number[]} [options.specular=[1.0, 1.0, 1.0]] Cor especular RGB
   * @param {number} [options.shininess=32] Brilho especular (exp do Phong)
   * @param {HTMLImageElement|HTMLCanvasElement|WebGLTexture|null} [options.texture=null] Textura 2D
   * @param {boolean} [options.useTexture=false] Habilita mapeamento UV
   * @param {boolean} [options.wireframe=false] Renderiza apenas linhas
   * @param {boolean} [options.doubleSided=false] Desabilita culling de faces traseiras
   * @param {number} [options.density=1.0] Densidade física do material (para massa)
   * @param {number} [options.friction=0.7] Atrito de superfície (0 a 1)
   * @param {number} [options.restitution=0.1] Elasticidade/rebote na colisão (0 a 1)
   * @param {boolean} [options.isSolid=true] Indica se bloqueia passagem física
   * @param {boolean} [options.isFluid=false] Indica se aplica empuxo e arrasto de fluido
   * @param {number} [options.buoyancy=0] Força de empuxo vertical quando fluido
   * @param {number} [options.fluidDrag=0] Arrasto extra aplicado dentro do fluido (0 a 1)
   */
  constructor({
    color = [1.0, 1.0, 1.0, 1.0],
    specular = [1.0, 1.0, 1.0],
    shininess = 32,
    texture = null,
    useTexture = false,
    wireframe = false,
    doubleSided = false,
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
    this.specular = specular;
    this.shininess = shininess;
    this.texture = texture;
    this.useTexture = useTexture || Boolean(texture);
    this.wireframe = wireframe;
    this.doubleSided = doubleSided;
    this.density = density;
    this.friction = friction;
    this.restitution = restitution;
    this.isSolid = isSolid;
    this.isFluid = isFluid;
    this.buoyancy = buoyancy;
    this.fluidDrag = fluidDrag;
  }

  /**
   * Gera uma textura de padrão xadrez (Checkerboard) procedural em canvas.
   * @param {number} [size=256]
   * @param {string} [color1="#ffffff"]
   * @param {string} [color2="#3388ff"]
   * @returns {HTMLCanvasElement}
   */
  static createCheckerboardTexture(size = 256, color1 = "#ffffff", color2 = "#3388ff") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const tileSize = size / 8;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? color1 : color2;
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

    return canvas;
  }

  /**
   * Gera uma textura procedural de **água** com ondas e reflexos sutis.
   * @param {number} [size=256]
   * @param {string} [baseColor="#1a6fa8"]
   * @param {string} [rippleColor="#4ec2f0"]
   * @returns {HTMLCanvasElement}
   */
  static createWaterTexture(size = 256, baseColor = "#1a6fa8", rippleColor = "#4ec2f0") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(101);

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.5, "#2288cc");
    grad.addColorStop(1, baseColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Faixas de ondas senoidais
    ctx.strokeStyle = rippleColor;
    ctx.lineCap = "round";
    for (let i = 0; i < 18; i++) {
      const yBase = (i / 18) * size;
      ctx.globalAlpha = 0.16 + rand() * 0.22;
      ctx.lineWidth = 2 + rand() * 4;
      ctx.beginPath();
      const phase = rand() * Math.PI * 2;
      for (let x = 0; x <= size; x += 8) {
        const y = yBase + Math.sin((x / size) * Math.PI * 4 + phase) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Pontos de brilho especular (espuma/cáusticas)
    ctx.fillStyle = "#d9f6ff";
    for (let i = 0; i < 120; i++) {
      ctx.globalAlpha = 0.08 + rand() * 0.2;
      const x = rand() * size;
      const y = rand() * size;
      const rx = 2 + rand() * 8;
      const ry = 1 + rand() * 2.5;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    return canvas;
  }

  /**
   * Gera uma textura procedural de **terra** (solo com granulação e pedrinhas).
   * @param {number} [size=256]
   * @param {string} [color1="#6e4728"]
   * @param {string} [color2="#4d3019"]
   * @returns {HTMLCanvasElement}
   */
  static createDirtTexture(size = 256, color1 = "#6e4728", color2 = "#4d3019") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(202);

    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, size, size);

    // Manchas orgânicas de solo úmido/seco
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? color2 : "#855a36";
      ctx.globalAlpha = 0.14 + rand() * 0.22;
      const r = 4 + rand() * 14;
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pequenas pedras e torrões
    for (let i = 0; i < 260; i++) {
      const shade = rand();
      ctx.fillStyle = shade < 0.33 ? "#3a2210" : shade < 0.66 ? "#8f6b47" : "#5c3b20";
      ctx.globalAlpha = 0.35 + rand() * 0.45;
      const x = rand() * size;
      const y = rand() * size;
      const w = 1.5 + rand() * 3.5;
      const h = 1.5 + rand() * 3.0;
      ctx.fillRect(x, y, w, h);
    }

    ctx.globalAlpha = 1;
    return canvas;
  }

  /**
   * Gera uma textura procedural de **areia** com dunas suaves e granulação fina.
   * @param {number} [size=256]
   * @param {string} [color1="#e2c683"]
   * @param {string} [color2="#cfa95d"]
   * @returns {HTMLCanvasElement}
   */
  static createSandTexture(size = 256, color1 = "#e2c683", color2 = "#cfa95d") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(303);

    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, size, size);

    // Ondulações criadas pelo vento
    ctx.strokeStyle = color2;
    for (let i = 0; i < 16; i++) {
      const yBase = (i / 16) * size;
      ctx.globalAlpha = 0.28 + rand() * 0.2;
      ctx.lineWidth = 4 + rand() * 5;
      ctx.beginPath();
      const phase = rand() * Math.PI * 2;
      for (let x = 0; x <= size; x += 8) {
        const y = yBase + Math.sin((x / size) * Math.PI * 2 + phase) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Grãos finos claros e escuros
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = rand() > 0.45 ? "#f5e3b0" : "#b58e45";
      ctx.globalAlpha = 0.18 + rand() * 0.35;
      ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
    }

    ctx.globalAlpha = 1;
    return canvas;
  }

  /**
   * Gera uma textura de **grama** estilizada usando tons de verde.
   * @param {number} [size=512]
   * @param {string} [color1="#3b7a2f"]
   * @param {string} [color2="#5ea24a"]
   * @returns {HTMLCanvasElement}
   */
  static createGrassTexture(size = 512, color1 = "#3b7a2f", color2 = "#5ea24a") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(404);

    const tileSize = size / 16;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? color1 : color2;
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

    // Lâminas de grama
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(180,235,120,0.16)" : "rgba(25,65,20,0.14)";
      const x = rand() * size;
      const y = rand() * size;
      const w = 1 + rand() * 2;
      const h = 8 + rand() * 10;
      ctx.fillRect(x, y, w, h);
    }

    return canvas;
  }

  /**
   * Gera uma textura procedural de **rocha** (pedra/granito com rachaduras).
   * @param {number} [size=256]
   * @param {string} [color1="#7d8287"]
   * @param {string} [color2="#52565b"]
   * @returns {HTMLCanvasElement}
   */
  static createRockTexture(size = 256, color1 = "#7d8287", color2 = "#52565b") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(505);

    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, size, size);

    // Facetas e veios minerais
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = rand() > 0.5 ? color2 : "#9da3a8";
      ctx.globalAlpha = 0.2 + rand() * 0.28;
      const x = rand() * size;
      const y = rand() * size;
      const w = 10 + rand() * 28;
      const h = 6 + rand() * 20;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }

    // Rachaduras escuras
    ctx.strokeStyle = "#323538";
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.35 + rand() * 0.3;
      ctx.lineWidth = 1 + rand() * 2;
      ctx.beginPath();
      let x = rand() * size;
      let y = rand() * size;
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.5) * 44;
        y += (rand() - 0.5) * 44;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Granulação de pedra
    for (let i = 0; i < 350; i++) {
      ctx.fillStyle = rand() > 0.5 ? "#c5cbd0" : "#3a3d40";
      ctx.globalAlpha = 0.15 + rand() * 0.25;
      ctx.fillRect(rand() * size, rand() * size, 2, 2);
    }

    ctx.globalAlpha = 1;
    return canvas;
  }

  /**
   * Gera uma textura procedural de **casca de árvore** (tronco/madeira).
   * @param {number} [size=256]
   * @param {string} [color1="#6b4423"]
   * @param {string} [color2="#432814"]
   * @returns {HTMLCanvasElement}
   */
  static createTreeBarkTexture(size = 256, color1 = "#6b4423", color2 = "#432814") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(606);

    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, size, size);

    // Fibras e sulcos verticais da casca
    for (let x = 0; x < size; x += 6) {
      ctx.strokeStyle = rand() > 0.45 ? color2 : "#855730";
      ctx.globalAlpha = 0.35 + rand() * 0.45;
      ctx.lineWidth = 2 + rand() * 4;
      ctx.beginPath();
      ctx.moveTo(x + (rand() - 0.5) * 4, 0);
      for (let y = 0; y <= size; y += 16) {
        ctx.lineTo(x + (rand() - 0.5) * 6, y);
      }
      ctx.stroke();
    }

    // Nós discretos da madeira
    for (let i = 0; i < 6; i++) {
      const kx = rand() * size;
      const ky = rand() * size;
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#331c0d";
      ctx.beginPath();
      ctx.ellipse(kx, ky, 5 + rand() * 4, 10 + rand() * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    return canvas;
  }

  /**
   * Gera uma textura procedural de **folhagem** (copa de árvore).
   * @param {number} [size=256]
   * @param {string} [color1="#2d6e2e"]
   * @param {string} [color2="#4a9e3b"]
   * @returns {HTMLCanvasElement}
   */
  static createFoliageTexture(size = 256, color1 = "#2d6e2e", color2 = "#4a9e3b") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const rand = createSeededRandom(707);

    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 280; i++) {
      const pick = rand();
      ctx.fillStyle = pick < 0.45 ? color2 : pick < 0.8 ? "#1f4f21" : "#6cc24a";
      ctx.globalAlpha = 0.4 + rand() * 0.4;
      const x = rand() * size;
      const y = rand() * size;
      ctx.beginPath();
      ctx.ellipse(x, y, 5 + rand() * 8, 3 + rand() * 5, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    return canvas;
  }

  /**
   * Preset de material **água** (translúcido, reflexivo e fluido com empuxo).
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createWater(overrides = {}) {
    return new Material3D({
      color: [0.85, 0.96, 1.0, 0.78],
      specular: [0.95, 0.98, 1.0],
      shininess: 96,
      texture: Material3D.createWaterTexture(),
      useTexture: true,
      doubleSided: true,
      density: 1.0,
      friction: 0.05,
      restitution: 0.0,
      isSolid: false,
      isFluid: true,
      buoyancy: 13.5,
      fluidDrag: 0.12,
      ...overrides,
    });
  }

  /**
   * Preset de material **terra** (fosco, atrito alto).
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createDirt(overrides = {}) {
    return new Material3D({
      color: [1.0, 1.0, 1.0, 1.0],
      specular: [0.18, 0.14, 0.1],
      shininess: 8,
      texture: Material3D.createDirtTexture(),
      useTexture: true,
      density: 1.6,
      friction: 0.85,
      restitution: 0.05,
      ...overrides,
    });
  }

  /**
   * Preset de material **areia** (suave, alto atrito e baixa restituição).
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createSand(overrides = {}) {
    return new Material3D({
      color: [1.0, 1.0, 1.0, 1.0],
      specular: [0.28, 0.25, 0.18],
      shininess: 14,
      texture: Material3D.createSandTexture(),
      useTexture: true,
      density: 1.5,
      friction: 0.92,
      restitution: 0.02,
      ...overrides,
    });
  }

  /**
   * Preset de material **grama**.
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createGrass(overrides = {}) {
    return new Material3D({
      color: [1.0, 1.0, 1.0, 1.0],
      specular: [0.22, 0.28, 0.18],
      shininess: 12,
      texture: Material3D.createGrassTexture(256, "#3b7a2f", "#5ea24a"),
      useTexture: true,
      density: 1.2,
      friction: 0.78,
      restitution: 0.08,
      ...overrides,
    });
  }

  /**
   * Preset de material **rocha** (pedra natural densa e com leve rebote).
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createRock(overrides = {}) {
    return new Material3D({
      color: [1.0, 1.0, 1.0, 1.0],
      specular: [0.35, 0.35, 0.38],
      shininess: 18,
      texture: Material3D.createRockTexture(),
      useTexture: true,
      density: 2.7,
      friction: 0.65,
      restitution: 0.25,
      ...overrides,
    });
  }

  /**
   * Preset de material **árvore** (casca de tronco/madeira).
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createTree(overrides = {}) {
    return new Material3D({
      color: [1.0, 1.0, 1.0, 1.0],
      specular: [0.2, 0.15, 0.1],
      shininess: 10,
      texture: Material3D.createTreeBarkTexture(),
      useTexture: true,
      density: 0.75,
      friction: 0.75,
      restitution: 0.12,
      ...overrides,
    });
  }

  /**
   * Preset de material **folhagem** (copa de árvore).
   * @param {object} [overrides={}]
   * @returns {Material3D}
   */
  static createFoliage(overrides = {}) {
    return new Material3D({
      color: [1.0, 1.0, 1.0, 1.0],
      specular: [0.2, 0.3, 0.18],
      shininess: 14,
      texture: Material3D.createFoliageTexture(),
      useTexture: true,
      density: 0.25,
      friction: 0.9,
      restitution: 0.0,
      isSolid: false,
      ...overrides,
    });
  }

  /**
   * Lista os 6 presets principais de materiais naturais suportados.
   * @returns {string[]}
   */
  static getPresetNames() {
    return ["agua", "terra", "areia", "grama", "rocha", "arvore"];
  }

  /**
   * Cria um `Material3D` a partir de um nome de preset (PT-BR ou EN).
   * Suporta: `agua`/`water`, `terra`/`dirt`, `areia`/`sand`,
   * `grama`/`grass`, `rocha`/`rock`, `arvore`/`tree`/`wood`/`bark` e `folhagem`/`foliage`.
   * @param {string} name
   * @param {object} [overrides={}]
   * @returns {Material3D}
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
        return Material3D.createWater(overrides);
      case "terra":
      case "dirt":
        return Material3D.createDirt(overrides);
      case "areia":
      case "sand":
        return Material3D.createSand(overrides);
      case "grama":
      case "grass":
        return Material3D.createGrass(overrides);
      case "rocha":
      case "rock":
        return Material3D.createRock(overrides);
      case "arvore":
      case "tree":
      case "wood":
      case "bark":
        return Material3D.createTree(overrides);
      case "folhagem":
      case "foliage":
      case "leaves":
        return Material3D.createFoliage(overrides);
      default:
        throw new Error(`Material preset desconhecido: "${name}"`);
    }
  }
}
