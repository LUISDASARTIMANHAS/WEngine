/**
 * Gerador procedural de terreno 2D e 3D usando os 6 materiais padrão da engine
 * (`agua`, `terra`, `areia`, `grama`, `rocha`, `arvore`) via `EntityFactory`.
 *
 * Regras padrão do heightmap da engine:
 * - Parâmetros obrigatórios: `x` e `y` (dimensões do mapa, mínimo 128x128).
 * - Alturas fixas do heightmap (`Z` acompanha o heightmap):
 *   - `-272`: oceano profundo por padrão
 *   - `0`: oceano (nível do mar)
 *   - `16` ou mais: terreno ou lagos por padrão
 *   - `272`: altura máxima
 */

import { Entity } from "../core/Entity.js";
import { Tag } from "../components/Tag.js";
import { Transform2D } from "../2d/components/Transform2D.js";
import { Collider2D } from "../2d/components/Collider2D.js";
import { Transform3D } from "../3d/components/Transform3D.js";
import { Collider3D } from "../3d/components/Collider3D.js";

export const TERRAIN_MIN_SIZE = 128;
export const HEIGHTMAP_MIN = -272;
export const HEIGHTMAP_SEA_LEVEL = 0;
export const HEIGHTMAP_LAND_LEVEL = 16;
export const HEIGHTMAP_MAX = 272;

/**
 * Valida os parâmetros obrigatórios `x` e `y` do mapa (mínimo 128x128).
 * @param {object} options
 * @returns {{ mapX: number, mapY: number }}
 */
function validateMapDimensions(options) {
  const mapX = options.x ?? options.X;
  const mapY = options.y ?? options.Y;

  if (typeof mapX !== "number" || !Number.isFinite(mapX) || typeof mapY !== "number" || !Number.isFinite(mapY)) {
    throw new Error("generateTerrain requer os parâmetros obrigatórios numéricos `x` e `y` (ex.: { x: 128, y: 128 }).");
  }

  if (mapX < TERRAIN_MIN_SIZE || mapY < TERRAIN_MIN_SIZE) {
    throw new Error(
      `generateTerrain requer mapa mínimo de ${TERRAIN_MIN_SIZE}x${TERRAIN_MIN_SIZE} (recebido: ${mapX}x${mapY}).`
    );
  }

  return { mapX, mapY };
}

/**
 * Limita a elevação ao intervalo fixo do heightmap [-272, 272].
 * @param {number} value
 * @returns {number}
 */
function clampHeightmap(value) {
  return Math.max(HEIGHTMAP_MIN, Math.min(HEIGHTMAP_MAX, value));
}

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
 * Ruído 3D leve para cavar cavernas subterrâneas naturais.
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {number} seed
 * @returns {number} Valor em [0, 1]
 */
function caveNoise3D(x, y, z, seed) {
  const a = valueNoise2D(x * 0.22 + y * 0.17, z * 0.22 - y * 0.13, seed + 313);
  const b = valueNoise2D(x * 0.19 - z * 0.15, y * 0.28, seed + 701);
  return (a + b) * 0.5;
}

/**
 * Cria 4 paredes invisíveis estáticas e um piso no limite inferior (-272) do terreno 3D.
 * @param {import("../core/Scene.js").Scene} scene
 * @param {object} bounds
 * @returns {Array<Entity>}
 */
function createTerrainBounds3D(scene, { minX, maxX, minZ, maxZ, minY, maxY, thickness }) {
  const totalWidth = maxX - minX;
  const totalDepth = maxZ - minZ;
  const wallHeight = maxY - minY;
  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const centerY = (minY + maxY) / 2;

  const specs = [
    {
      name: "Terrain3D_BoundWest",
      x: minX - thickness / 2,
      y: centerY,
      z: centerZ,
      width: thickness,
      height: wallHeight,
      depth: totalDepth + thickness * 2,
    },
    {
      name: "Terrain3D_BoundEast",
      x: maxX + thickness / 2,
      y: centerY,
      z: centerZ,
      width: thickness,
      height: wallHeight,
      depth: totalDepth + thickness * 2,
    },
    {
      name: "Terrain3D_BoundNorth",
      x: centerX,
      y: centerY,
      z: minZ - thickness / 2,
      width: totalWidth + thickness * 2,
      height: wallHeight,
      depth: thickness,
    },
    {
      name: "Terrain3D_BoundSouth",
      x: centerX,
      y: centerY,
      z: maxZ + thickness / 2,
      width: totalWidth + thickness * 2,
      height: wallHeight,
      depth: thickness,
    },
    {
      name: "Terrain3D_BoundFloor",
      x: centerX,
      y: minY - thickness / 2,
      z: centerZ,
      width: totalWidth + thickness * 2,
      height: thickness,
      depth: totalDepth + thickness * 2,
    },
  ];

  return specs.map((spec) => {
    const bound = new Entity(spec.name);
    bound.add(new Transform3D(spec.x, spec.y, spec.z));
    bound.add(new Collider3D({
      width: spec.width,
      height: spec.height,
      depth: spec.depth,
      isStatic: true,
    }));
    bound.add(new Tag("world_bound"));
    scene.addEntity(bound);
    return bound;
  });
}

/**
 * Cria 4 paredes invisíveis estáticas ao redor do terreno 2D para impedir que entidades saiam do mapa.
 * @param {import("../core/Scene.js").Scene} scene
 * @param {object} bounds
 * @returns {Array<Entity>}
 */
function createTerrainBounds2D(scene, { minX, maxX, minY, maxY, thickness }) {
  const totalWidth = maxX - minX;
  const totalHeight = maxY - minY;

  const specs = [
    {
      name: "Terrain2D_BoundLeft",
      x: minX - thickness,
      y: minY - thickness,
      width: thickness,
      height: totalHeight + thickness * 2,
    },
    {
      name: "Terrain2D_BoundRight",
      x: maxX,
      y: minY - thickness,
      width: thickness,
      height: totalHeight + thickness * 2,
    },
    {
      name: "Terrain2D_BoundTop",
      x: minX - thickness,
      y: minY - thickness,
      width: totalWidth + thickness * 2,
      height: thickness,
    },
    {
      name: "Terrain2D_BoundBottom",
      x: minX - thickness,
      y: maxY,
      width: totalWidth + thickness * 2,
      height: thickness,
    },
  ];

  return specs.map((spec) => {
    const bound = new Entity(spec.name);
    bound.add(new Transform2D(spec.x, spec.y, spec.width, spec.height));
    bound.add(new Collider2D({
      width: spec.width,
      height: spec.height,
      isStatic: true,
    }));
    bound.add(new Tag("world_bound"));
    scene.addEntity(bound);
    return bound;
  });
}

/**
 * Gera terreno 3D procedural com heightmap fixo em [-272, 0, 272] e dimensões obrigatórias X, Y (>= 128).
 * @param {import("./EntityFactory.js").EntityFactory} factory
 * @param {import("../core/Scene.js").Scene} scene
 * @param {object} options
 * @returns {Array<import("../core/Entity.js").Entity>} Entidades criadas
 */
function generateTerrain3D(factory, scene, options = {}) {
  const { mapX, mapY } = validateMapDimensions(options);
  const {
    blockSize = 32,
    rockLevel = 160,
    noiseScale = 0.14,
    treeChance = 0.1,
    seed = 42,
    origin = { x: 0, y: 0, z: 0 },
    worldBounds = true,
    boundThickness = Math.max(blockSize, 16),
    caves = true,
    caveThreshold = 0.68,
  } = options;

  const columnsX = Math.max(1, Math.floor(mapX / blockSize));
  const columnsZ = Math.max(1, Math.floor(mapY / blockSize));

  const created = [];
  const startX = (origin.x ?? 0) - ((columnsX - 1) * blockSize) / 2;
  const baseY = origin.y ?? 0;
  const startZ = (origin.z ?? 0) - ((columnsZ - 1) * blockSize) / 2;

  const heights = Array.from({ length: columnsX }, (_, gx) =>
    Array.from({ length: columnsZ }, (_, gz) => {
      const n = fbm2D(gx, gz, seed, noiseScale);
      const rawZ = HEIGHTMAP_MIN + n * (HEIGHTMAP_MAX - HEIGHTMAP_MIN);
      return clampHeightmap(Math.round(rawZ));
    })
  );

  for (let gx = 0; gx < columnsX; gx++) {
    for (let gz = 0; gz < columnsZ; gz++) {
      const zHeight = heights[gx][gz];
      const wx = startX + gx * blockSize;
      const wz = startZ + gz * blockSize;

      // Determina material da superfície conforme o heightmap fixo (-272, 0, 16+, 272)
      let surfaceType = "grama";
      if (zHeight < HEIGHTMAP_SEA_LEVEL) {
        surfaceType = zHeight <= -160 ? "rocha" : "areia";
      } else if (zHeight < HEIGHTMAP_LAND_LEVEL) {
        surfaceType = "areia";
      } else if (zHeight >= rockLevel) {
        surfaceType = "rocha";
      }

      // Bloco de superfície com topo em baseY + zHeight
      const surfaceCenterY = baseY + zHeight - blockSize / 2;
      const surfaceBlock = factory.create(surfaceType, {
        name: `Terrain_${surfaceType}_${gx}_${gz}`,
        x: wx,
        y: surfaceCenterY,
        z: wz,
        size: blockSize,
        isStatic: true,
      });
      scene.addEntity(surfaceBlock);
      created.push(surfaceBlock);

      // Subsolo maciço até -272 com cavernas naturais (faixas verticais mescladas)
      const surfaceBottom = zHeight - blockSize;
      if (surfaceBottom > HEIGHTMAP_MIN) {
        let spanBottom = null;
        let spanType = null;
        let spanIndex = 0;

        const flushSpan = (spanTop) => {
          if (spanBottom === null || spanTop <= spanBottom) return;
          const spanHeight = spanTop - spanBottom;
          const subBlock = factory.create(spanType, {
            name: `Terrain_${spanType}_${gx}_${spanIndex++}_${gz}`,
            x: wx,
            y: baseY + spanBottom + spanHeight / 2,
            z: wz,
            width: blockSize,
            height: spanHeight,
            depth: blockSize,
            isStatic: true,
          });
          scene.addEntity(subBlock);
          created.push(subBlock);
          spanBottom = null;
          spanType = null;
        };

        for (let sliceBottom = HEIGHTMAP_MIN, gy = 0; sliceBottom < surfaceBottom; sliceBottom += blockSize, gy++) {
          const sliceTop = Math.min(surfaceBottom, sliceBottom + blockSize);
          const isBedrock = sliceBottom <= HEIGHTMAP_MIN + blockSize;
          const isNearSurface = sliceTop >= surfaceBottom - blockSize;
          const isCave = caves && !isBedrock && !isNearSurface && caveNoise3D(gx, gy, gz, seed) > caveThreshold;

          if (isCave) {
            flushSpan(sliceBottom);
            continue;
          }

          const sliceType = sliceBottom < -64 || (zHeight >= rockLevel && sliceTop >= rockLevel - blockSize)
            ? "rocha"
            : "terra";

          if (spanBottom === null) {
            spanBottom = sliceBottom;
            spanType = sliceType;
          } else if (spanType !== sliceType) {
            flushSpan(sliceBottom);
            spanBottom = sliceBottom;
            spanType = sliceType;
          }
        }

        flushSpan(surfaceBottom);
      }

      // Oceano (0 até -272)
      if (zHeight < HEIGHTMAP_SEA_LEVEL) {
        const waterHeight = HEIGHTMAP_SEA_LEVEL - zHeight;
        const waterBlock = factory.create("agua", {
          name: `Terrain_agua_${gx}_${gz}`,
          x: wx,
          y: baseY + zHeight + waterHeight / 2,
          z: wz,
          width: blockSize,
          height: waterHeight,
          depth: blockSize,
        });
        scene.addEntity(waterBlock);
        created.push(waterBlock);
      }

      // Árvores procedurais sobre grama (>= 16)
      if (surfaceType === "grama" && zHeight >= HEIGHTMAP_LAND_LEVEL && hash2D(gx + 19, gz + 37, seed + 503) < treeChance) {
        const tree = factory.create("arvore", {
          name: `Terrain_arvore_${gx}_${gz}`,
          x: wx,
          y: baseY + zHeight,
          z: wz,
          trunkRadius: Math.min(blockSize * 0.18, 2.5),
          trunkHeight: Math.min(blockSize * 0.8, 12),
          crownRadius: Math.min(blockSize * 0.45, 7),
          scene,
        });
        scene.addEntity(tree);
        created.push(tree);
      }
    }
  }

  if (worldBounds) {
    const minX = (origin.x ?? 0) - mapX / 2;
    const maxX = (origin.x ?? 0) + mapX / 2;
    const minZ = (origin.z ?? 0) - mapY / 2;
    const maxZ = (origin.z ?? 0) + mapY / 2;
    const minY = baseY + HEIGHTMAP_MIN;
    const maxY = baseY + HEIGHTMAP_MAX + blockSize * 2;

    const centerGx = Math.min(columnsX - 1, Math.max(0, Math.floor(columnsX / 2)));
    const centerGz = Math.min(columnsZ - 1, Math.max(0, Math.floor(columnsZ / 2)));
    const centerSurfaceY = baseY + Math.max(HEIGHTMAP_SEA_LEVEL, heights[centerGx][centerGz]);

    scene.worldBounds = {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      respawn: {
        x: origin.x ?? 0,
        y: centerSurfaceY + 2,
        z: origin.z ?? 0,
      },
    };

    created.push(
      ...createTerrainBounds3D(scene, {
        minX,
        maxX,
        minZ,
        maxZ,
        minY,
        maxY,
        thickness: boundThickness,
      })
    );
  }

  return created;
}

/**
 * Gera terreno 2D lateral procedural com heightmap fixo em [-272, 0, 272] e dimensões obrigatórias X, Y (>= 128).
 * @param {import("./EntityFactory.js").EntityFactory} factory
 * @param {import("../core/Scene.js").Scene} scene
 * @param {object} options
 * @returns {Array<import("../core/Entity.js").Entity>} Entidades criadas
 */
function generateTerrain2D(factory, scene, options = {}) {
  const { mapX, mapY } = validateMapDimensions(options);
  const {
    blockSize = 32,
    rockLevel = 160,
    subsurfaceRows = 2,
    noiseScale = 0.18,
    treeChance = 0.15,
    seed = 42,
    origin = { x: 0, y: Math.round(mapY / 2) },
    worldBounds = true,
    boundThickness = Math.max(blockSize, 64),
    caves = true,
    caveThreshold = 0.68,
  } = options;

  const columns = Math.max(1, Math.floor(mapX / blockSize));
  const created = [];
  const startX = origin.x ?? 0;
  const baseY = origin.y ?? Math.round(mapY / 2);

  for (let gx = 0; gx < columns; gx++) {
    const n = fbm2D(gx, 0, seed, noiseScale);
    const zHeight = clampHeightmap(Math.round(HEIGHTMAP_MIN + n * (HEIGHTMAP_MAX - HEIGHTMAP_MIN)));
    const wx = startX + gx * blockSize;

    let surfaceType = "grama";
    if (zHeight < HEIGHTMAP_SEA_LEVEL) {
      surfaceType = zHeight <= -160 ? "rocha" : "areia";
    } else if (zHeight < HEIGHTMAP_LAND_LEVEL) {
      surfaceType = "areia";
    } else if (zHeight >= rockLevel) {
      surfaceType = "rocha";
    }

    const topY = baseY - zHeight;
    const surfaceBlock = factory.create(surfaceType, {
      name: `Terrain2D_${surfaceType}_${gx}`,
      x: wx,
      y: topY,
      size: blockSize,
      isStatic: true,
    });
    scene.addEntity(surfaceBlock);
    created.push(surfaceBlock);

    // Subsolo maciço 2D até -272 com cavernas naturais
    const maxBottomY = baseY - HEIGHTMAP_MIN;
    let spanTopY = null;
    let spanType = null;
    let spanIndex = 0;

    const flushSpan2D = (endY) => {
      if (spanTopY === null || endY <= spanTopY) return;
      const spanHeight = endY - spanTopY;
      const subBlock = factory.create(spanType, {
        name: `Terrain2D_${spanType}_${gx}_${spanIndex++}`,
        x: wx,
        y: spanTopY,
        width: blockSize,
        height: spanHeight,
        isStatic: true,
      });
      scene.addEntity(subBlock);
      created.push(subBlock);
      spanTopY = null;
      spanType = null;
    };

    for (let sliceY = topY + blockSize, gy = 1; sliceY < maxBottomY; sliceY += blockSize, gy++) {
      const sliceEndY = Math.min(maxBottomY, sliceY + blockSize);
      const isBedrock = sliceEndY >= maxBottomY - blockSize;
      const isNearSurface = gy <= subsurfaceRows;
      const isCave = caves && !isBedrock && !isNearSurface && caveNoise3D(gx, gy, 0, seed) > caveThreshold;

      if (isCave) {
        flushSpan2D(sliceY);
        continue;
      }

      const sliceType = sliceY > baseY + 64 || (zHeight >= rockLevel && gy === 1) ? "rocha" : "terra";
      if (spanTopY === null) {
        spanTopY = sliceY;
        spanType = sliceType;
      } else if (spanType !== sliceType) {
        flushSpan2D(sliceY);
        spanTopY = sliceY;
        spanType = sliceType;
      }
    }

    flushSpan2D(maxBottomY);

    if (zHeight < HEIGHTMAP_SEA_LEVEL) {
      const waterHeight = HEIGHTMAP_SEA_LEVEL - zHeight;
      const waterBlock = factory.create("agua", {
        name: `Terrain2D_agua_${gx}`,
        x: wx,
        y: baseY,
        width: blockSize,
        height: waterHeight,
      });
      scene.addEntity(waterBlock);
      created.push(waterBlock);
    }

    if (surfaceType === "grama" && zHeight >= HEIGHTMAP_LAND_LEVEL && hash2D(gx + 19, 7, seed + 503) < treeChance) {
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

  if (worldBounds) {
    const minX = startX;
    const maxX = startX + mapX;
    const minY = Math.min(baseY - HEIGHTMAP_MAX, baseY - Math.round(mapY / 2));
    const maxY = Math.max(baseY - HEIGHTMAP_MIN + subsurfaceRows * blockSize, baseY + Math.round(mapY / 2));

    scene.worldBounds = {
      minX,
      maxX,
      minY,
      maxY,
      respawn: {
        x: startX + Math.round(mapX / 2),
        y: baseY - HEIGHTMAP_LAND_LEVEL - blockSize,
      },
    };

    created.push(
      ...createTerrainBounds2D(scene, {
        minX,
        maxX,
        minY,
        maxY,
        thickness: boundThickness,
      })
    );
  }

  return created;
}

/**
 * Gera terreno automaticamente na cena utilizando os 6 materiais padrão da engine
 * (`agua`, `terra`, `areia`, `grama`, `rocha`, `arvore`), com heightmap fixo em [-272, 0, 272]
 * e parâmetros obrigatórios `x` e `y` (mínimo 128x128).
 *
 * @param {import("../core/Engine.js").Engine} engine
 * @param {import("../core/Scene.js").Scene} [scene=engine.currentScene]
 * @param {object} options
 * @param {number} options.x Largura obrigatória do mapa (mínimo 128)
 * @param {number} options.y Profundidade/altura obrigatória do mapa (mínimo 128)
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
