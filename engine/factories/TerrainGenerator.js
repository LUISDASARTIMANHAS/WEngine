/**
 * Gerador procedural de terreno 2D e 3D usando os 6 materiais padrão da engine
 * (`agua`, `terra`, `areia`, `grama`, `rocha`, `arvore`) via `EntityFactory`.
 */

/**
 * Hash determinístico 2D para value noise.
 * @param {number} ix
 * @param {number} iz
 * @param {number} seed
 * @returns {number} Valor em [0, 1)
 */
function hash2D(ix, iz, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/**
 * Interpolação suave (smoothstep).
 * @param {number} t
 * @returns {number}
 */
function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

/**
 * Value noise 2D contínuo em [0, 1].
 * @param {number} x
 * @param {number} z
 * @param {number} seed
 * @returns {number}
 */
function valueNoise2D(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);

  const v00 = hash2D(ix, iz, seed);
  const v10 = hash2D(ix + 1, iz, seed);
  const v01 = hash2D(ix, iz + 1, seed);
  const v11 = hash2D(ix + 1, iz + 1, seed);

  const nx0 = v00 + (v10 - v00) * fx;
  const nx1 = v01 + (v11 - v01) * fx;
  return nx0 + (nx1 - nx0) * fz;
}

/**
 * Fractal Brownian Motion (2 oitavas) para relevo mais natural.
 * @param {number} x
 * @param {number} z
 * @param {number} seed
 * @param {number} scale
 * @returns {number} Valor em [0, 1]
 */
function fbm2D(x, z, seed, scale) {
  const n1 = valueNoise2D(x * scale, z * scale, seed);
  const n2 = valueNoise2D(x * scale * 2.1, z * scale * 2.1, seed + 97) * 0.4;
  return Math.min(1, Math.max(0, (n1 + n2) / 1.4));
}

/**
 * Gera terreno 3D procedural com os 6 materiais padrão da engine.
 * @param {import("../EntityFactory.js").EntityFactory} factory
 * @param {import("../../core/Scene.js").Scene} scene
 * @param {object} [options={}]
 * @returns {Array<import("../../core/Entity.js").Entity>} Entidades criadas
 */
function generateTerrain3D(factory, scene, options = {}) {
  const {
    width = 14,
    depth = 14,
    blockSize = 2,
    maxHeight = 5,
    waterLevel = 2,
    rockLevel = 4,
    noiseScale = 0.16,
    treeChance = 0.1,
    seed = 42,
    origin = { x: 0, y: 0, z: 0 },
  } = options;

  const created = [];
  const startX = (origin.x ?? 0) - ((width - 1) * blockSize) / 2;
  const baseY = origin.y ?? 0;
  const startZ = (origin.z ?? 0) - ((depth - 1) * blockSize) / 2;

  const heights = Array.from({ length: width }, (_, gx) =>
    Array.from({ length: depth }, (_, gz) => {
      const n = fbm2D(gx, gz, seed, noiseScale);
      return Math.max(1, Math.round(1 + n * (maxHeight - 1)));
    })
  );

  for (let gx = 0; gx < width; gx++) {
    for (let gz = 0; gz < depth; gz++) {
      const h = heights[gx][gz];
      const wx = startX + gx * blockSize;
      const wz = startZ + gz * blockSize;

      // Determina material da superfície conforme elevação
      let surfaceType = "grama";
      if (h < waterLevel) {
        surfaceType = "areia";
      } else if (h === waterLevel) {
        surfaceType = "areia";
      } else if (h >= rockLevel) {
        surfaceType = "rocha";
      }

      // Bloco de superfície
      const surfaceY = baseY + (h - 0.5) * blockSize;
      const surfaceBlock = factory.create(surfaceType, {
        name: `Terrain_${surfaceType}_${gx}_${gz}`,
        x: wx,
        y: surfaceY,
        z: wz,
        size: blockSize,
        isStatic: true,
      });
      scene.addEntity(surfaceBlock);
      created.push(surfaceBlock);

      // Camada de terra visível abaixo da superfície em desníveis
      const minNeighbor = Math.min(
        gx > 0 ? heights[gx - 1][gz] : h,
        gx < width - 1 ? heights[gx + 1][gz] : h,
        gz > 0 ? heights[gx][gz - 1] : h,
        gz < depth - 1 ? heights[gx][gz + 1] : h
      );

      for (let level = Math.max(1, minNeighbor); level < h; level++) {
        const subType = h >= rockLevel && level >= rockLevel - 1 ? "rocha" : "terra";
        const subBlock = factory.create(subType, {
          name: `Terrain_${subType}_${gx}_${level}_${gz}`,
          x: wx,
          y: baseY + (level - 0.5) * blockSize,
          z: wz,
          size: blockSize,
          isStatic: true,
        });
        scene.addEntity(subBlock);
        created.push(subBlock);
      }

      // Preenche depressões abaixo do nível da água com blocos de água (com empuxo)
      if (h < waterLevel) {
        const waterHeight = (waterLevel - h) * blockSize;
        const waterBlock = factory.create("agua", {
          name: `Terrain_agua_${gx}_${gz}`,
          x: wx,
          y: baseY + h * blockSize + waterHeight / 2,
          z: wz,
          width: blockSize,
          height: waterHeight,
          depth: blockSize,
        });
        scene.addEntity(waterBlock);
        created.push(waterBlock);
      }

      // Árvores procedurais sobre grama acima da água
      if (surfaceType === "grama" && hash2D(gx + 19, gz + 37, seed + 503) < treeChance) {
        const tree = factory.create("arvore", {
          name: `Terrain_arvore_${gx}_${gz}`,
          x: wx,
          y: baseY + h * blockSize,
          z: wz,
          trunkRadius: blockSize * 0.18,
          trunkHeight: blockSize * 1.4,
          crownRadius: blockSize * 0.65,
          scene,
        });
        scene.addEntity(tree);
        created.push(tree);
      }
    }
  }

  return created;
}

/**
 * Gera terreno 2D lateral procedural com os 6 materiais padrão da engine.
 * @param {import("../EntityFactory.js").EntityFactory} factory
 * @param {import("../../core/Scene.js").Scene} scene
 * @param {object} [options={}]
 * @returns {Array<import("../../core/Entity.js").Entity>} Entidades criadas
 */
function generateTerrain2D(factory, scene, options = {}) {
  const {
    columns = options.width ?? 20,
    blockSize = 48,
    maxHeight = 6,
    waterLevel = 2,
    rockLevel = 5,
    subsurfaceRows = 2,
    noiseScale = 0.2,
    treeChance = 0.15,
    seed = 42,
    origin = { x: 0, y: 480 },
  } = options;

  const created = [];
  const startX = origin.x ?? 0;
  const baseY = origin.y ?? 480;

  for (let gx = 0; gx < columns; gx++) {
    const n = fbm2D(gx, 0, seed, noiseScale);
    const h = Math.max(1, Math.round(1 + n * (maxHeight - 1)));
    const wx = startX + gx * blockSize;

    let surfaceType = "grama";
    if (h <= waterLevel) {
      surfaceType = "areia";
    } else if (h >= rockLevel) {
      surfaceType = "rocha";
    }

    const topY = baseY - h * blockSize;
    const surfaceBlock = factory.create(surfaceType, {
      name: `Terrain2D_${surfaceType}_${gx}`,
      x: wx,
      y: topY,
      size: blockSize,
      isStatic: true,
    });
    scene.addEntity(surfaceBlock);
    created.push(surfaceBlock);

    const depthCount = Math.min(h - 1 + subsurfaceRows, h + subsurfaceRows);
    for (let row = 1; row < depthCount; row++) {
      const subType = h >= rockLevel && row === 1 ? "rocha" : "terra";
      const subBlock = factory.create(subType, {
        name: `Terrain2D_${subType}_${gx}_${row}`,
        x: wx,
        y: topY + row * blockSize,
        size: blockSize,
        isStatic: true,
      });
      scene.addEntity(subBlock);
      created.push(subBlock);
    }

    if (h < waterLevel) {
      const waterHeight = (waterLevel - h) * blockSize;
      const waterBlock = factory.create("agua", {
        name: `Terrain2D_agua_${gx}`,
        x: wx,
        y: baseY - waterLevel * blockSize,
        width: blockSize,
        height: waterHeight,
      });
      scene.addEntity(waterBlock);
      created.push(waterBlock);
    }

    if (surfaceType === "grama" && hash2D(gx + 19, 7, seed + 503) < treeChance) {
      const trunkHeight = Math.round(blockSize * 1.25);
      const tree = factory.create("arvore", {
        name: `Terrain2D_arvore_${gx}`,
        x: wx + Math.round(blockSize * 0.25),
        y: topY - trunkHeight,
        trunkWidth: Math.round(blockSize * 0.5),
        trunkHeight,
        crownWidth: Math.round(blockSize * 1.25),
        crownHeight: Math.round(blockSize * 0.9),
        scene,
      });
      scene.addEntity(tree);
      created.push(tree);
    }
  }

  return created;
}

/**
 * Gera terreno automaticamente na cena utilizando os 6 materiais padrão da engine
 * (`agua`, `terra`, `areia`, `grama`, `rocha`, `arvore`).
 *
 * @param {import("../core/Engine.js").Engine} engine
 * @param {import("../core/Scene.js").Scene} [scene=engine.currentScene]
 * @param {object} [options={}]
 * @param {'2d'|'3d'} [options.mode=engine.mode]
 * @returns {Array<import("../core/Entity.js").Entity>}
 */
export function generateTerrain(engine, scene = engine?.currentScene, options = {}) {
  if (!engine?.entityFactory) {
    throw new Error("generateTerrain requer uma instância válida da Engine.");
  }
  if (!scene) {
    throw new Error("generateTerrain requer uma Scene válida (ou engine.currentScene definida).");
  }

  const mode = options.mode || engine.mode || "2d";
  if (mode === "3d") {
    return generateTerrain3D(engine.entityFactory, scene, options);
  }
  return generateTerrain2D(engine.entityFactory, scene, options);
}
