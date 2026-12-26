import { Transform3D } from "../3d/components/Transform3D.js";
import { Mesh3D } from "../3d/components/Mesh3D.js";
import { Material3D } from "../3d/components/Material3D.js";
import { Vector3 } from "../math/Math3D.js";

/**
 * IDs de blocos padrão do grid de terreno.
 */
export const BLOCK_IDS = Object.freeze({
  AIR: 0,
  AGUA: 1,
  TERRA: 2,
  AREIA: 3,
  GRAMA: 4,
  ROCHA: 5,
  MADEIRA: 6,
  FOLHAGEM: 7,
});

const FACE_DEFS = [
  // +Y (Top)
  {
    dir: [0, 1, 0],
    normal: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  },
  // -Y (Bottom)
  {
    dir: [0, -1, 0],
    normal: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
  // +X (Right)
  {
    dir: [1, 0, 0],
    normal: [1, 0, 0],
    corners: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
  },
  // -X (Left)
  {
    dir: [-1, 0, 0],
    normal: [-1, 0, 0],
    corners: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  },
  // +Z (Front)
  {
    dir: [0, 0, 1],
    normal: [0, 0, 1],
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
  // -Z (Back)
  {
    dir: [0, 0, -1],
    normal: [0, 0, -1],
    corners: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  },
];

const BLOCK_COLORS_2D = {
  [BLOCK_IDS.AGUA]: "rgba(45, 145, 235, 0.72)",
  [BLOCK_IDS.TERRA]: "#7a4e2d",
  [BLOCK_IDS.AREIA]: "#d8c07a",
  [BLOCK_IDS.GRAMA]: "#3c8c38",
  [BLOCK_IDS.ROCHA]: "#6e737b",
  [BLOCK_IDS.MADEIRA]: "#5c3b20",
  [BLOCK_IDS.FOLHAGEM]: "#2d6f32",
};

/**
 * Grid 3D de blocos estilo Minecraft organizado em Chunks com malhas mescladas (face culling).
 */
export class TerrainGrid3D {
  /**
   * @param {object} options
   * @param {number} options.nx Número de células em X
   * @param {number} options.ny Número de células em Y (altura)
   * @param {number} options.nz Número de células em Z
   * @param {number} options.blockSize Tamanho de cada célula no mundo
   * @param {number} options.minX Coordenada mínima em X
   * @param {number} options.minY Coordenada mínima em Y
   * @param {number} options.minZ Coordenada mínima em Z
   * @param {number} [options.chunkSize=16]
   */
  constructor({ nx, ny, nz, blockSize, minX, minY, minZ, chunkSize = 16 }) {
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.blockSize = blockSize;
    this.minX = minX;
    this.minY = minY;
    this.minZ = minZ;
    this.chunkSize = chunkSize;

    /** @type {Uint8Array} */
    this.cells = new Uint8Array(nx * ny * nz);

    /** @type {Map<number, Material3D>} */
    this.materials = new Map();

    /** @type {Map<string, { cx: number, cz: number, dirty: boolean, batches: Array<{ mesh: Mesh3D, material: Material3D, transform: Transform3D }> }>} */
    this.chunks = new Map();

    /** @type {Transform3D} */
    this.identityTransform = new Transform3D(0, 0, 0);

    this.#initMaterials();
    this.#initChunks();
  }

  #initMaterials() {
    this.materials.set(BLOCK_IDS.AGUA, Material3D.createWater());
    this.materials.set(BLOCK_IDS.TERRA, Material3D.createDirt());
    this.materials.set(BLOCK_IDS.AREIA, Material3D.createSand());
    this.materials.set(BLOCK_IDS.GRAMA, Material3D.createGrass());
    this.materials.set(BLOCK_IDS.ROCHA, Material3D.createRock());
    this.materials.set(BLOCK_IDS.MADEIRA, Material3D.createTree());
    this.materials.set(BLOCK_IDS.FOLHAGEM, Material3D.createFoliage());
  }

  #initChunks() {
    const chunksX = Math.ceil(this.nx / this.chunkSize);
    const chunksZ = Math.ceil(this.nz / this.chunkSize);
    for (let cx = 0; cx < chunksX; cx++) {
      for (let cz = 0; cz < chunksZ; cz++) {
        this.chunks.set(`${cx},${cz}`, {
          cx,
          cz,
          dirty: true,
          batches: [],
        });
      }
    }
  }

  #index(gx, gy, gz) {
    return (gx * this.nz + gz) * this.ny + gy;
  }

  isInside(gx, gy, gz) {
    return gx >= 0 && gx < this.nx && gy >= 0 && gy < this.ny && gz >= 0 && gz < this.nz;
  }

  getBlock(gx, gy, gz) {
    if (!this.isInside(gx, gy, gz)) return BLOCK_IDS.AIR;
    return this.cells[this.#index(gx, gy, gz)];
  }

  setBlock(gx, gy, gz, blockId, markDirty = true) {
    if (!this.isInside(gx, gy, gz)) return;
    this.cells[this.#index(gx, gy, gz)] = blockId;

    if (markDirty) {
      const cx = Math.floor(gx / this.chunkSize);
      const cz = Math.floor(gz / this.chunkSize);
      this.#markChunkDirty(cx, cz);
      if (gx % this.chunkSize === 0) this.#markChunkDirty(cx - 1, cz);
      if (gx % this.chunkSize === this.chunkSize - 1) this.#markChunkDirty(cx + 1, cz);
      if (gz % this.chunkSize === 0) this.#markChunkDirty(cx, cz - 1);
      if (gz % this.chunkSize === this.chunkSize - 1) this.#markChunkDirty(cx, cz + 1);
    }
  }

  #markChunkDirty(cx, cz) {
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (chunk) chunk.dirty = true;
  }

  worldToGrid(wx, wy, wz) {
    return {
      gx: Math.floor((wx - this.minX) / this.blockSize),
      gy: Math.floor((wy - this.minY) / this.blockSize),
      gz: Math.floor((wz - this.minZ) / this.blockSize),
    };
  }

  getBlockAtWorld(wx, wy, wz) {
    const { gx, gy, gz } = this.worldToGrid(wx, wy, wz);
    return this.getBlock(gx, gy, gz);
  }

  setBlockAtWorld(wx, wy, wz, blockId) {
    const { gx, gy, gz } = this.worldToGrid(wx, wy, wz);
    this.setBlock(gx, gy, gz, blockId, true);
  }

  /**
   * Retorna a coordenada Y do topo do bloco sólido mais alto na posição (wx, wz).
   * @param {number} wx
   * @param {number} wz
   * @returns {number|null}
   */
  getSurfaceY(wx, wz) {
    const gx = Math.floor((wx - this.minX) / this.blockSize);
    const gz = Math.floor((wz - this.minZ) / this.blockSize);
    if (gx < 0 || gx >= this.nx || gz < 0 || gz >= this.nz) return null;

    for (let gy = this.ny - 1; gy >= 0; gy--) {
      const id = this.getBlock(gx, gy, gz);
      if (id !== BLOCK_IDS.AIR && id !== BLOCK_IDS.AGUA) {
        return this.minY + (gy + 1) * this.blockSize;
      }
    }
    return null;
  }

  /**
   * Consulta O(1) por célula para todos os blocos que intersectam um AABB 3D.
   * @param {{ min: Vector3, max: Vector3 }} bounds
   * @returns {Array<{ id: number, isFluid: boolean, isSolid: boolean, bounds: { min: Vector3, max: Vector3 }, material: Material3D|null }>}
   */
  queryOverlappingBlocks(bounds) {
    const minGx = Math.max(0, Math.floor((bounds.min.x - this.minX) / this.blockSize));
    const maxGx = Math.min(this.nx - 1, Math.floor((bounds.max.x - this.minX) / this.blockSize));
    const minGy = Math.max(0, Math.floor((bounds.min.y - this.minY) / this.blockSize));
    const maxGy = Math.min(this.ny - 1, Math.floor((bounds.max.y - this.minY) / this.blockSize));
    const minGz = Math.max(0, Math.floor((bounds.min.z - this.minZ) / this.blockSize));
    const maxGz = Math.min(this.nz - 1, Math.floor((bounds.max.z - this.minZ) / this.blockSize));

    const results = [];
    const bs = this.blockSize;

    for (let gx = minGx; gx <= maxGx; gx++) {
      const bx0 = this.minX + gx * bs;
      for (let gz = minGz; gz <= maxGz; gz++) {
        const bz0 = this.minZ + gz * bs;
        for (let gy = minGy; gy <= maxGy; gy++) {
          const id = this.cells[this.#index(gx, gy, gz)];
          if (id === BLOCK_IDS.AIR) continue;

          const by0 = this.minY + gy * bs;
          const isFluid = id === BLOCK_IDS.AGUA;
          results.push({
            id,
            isFluid,
            isSolid: !isFluid,
            material: this.materials.get(id) || null,
            bounds: {
              min: new Vector3(bx0, by0, bz0),
              max: new Vector3(bx0 + bs, by0 + bs, bz0 + bs),
            },
          });
        }
      }
    }

    return results;
  }

  /**
   * Constrói todas as malhas de todos os chunks marcados como dirty.
   * @returns {void}
   */
  rebuildDirtyChunks() {
    for (const chunk of this.chunks.values()) {
      if (chunk.dirty) {
        this.#buildChunkMeshes(chunk);
        chunk.dirty = false;
      }
    }
  }

  /**
   * Retorna os lotes de malha prontos para renderização pelo RenderSystem3D.
   * @returns {Array<{ mesh: Mesh3D, material: Material3D, transform: Transform3D }>}
   */
  getRenderItems() {
    this.rebuildDirtyChunks();
    const items = [];
    for (const chunk of this.chunks.values()) {
      for (const batch of chunk.batches) {
        items.push(batch);
      }
    }
    return items;
  }

  #buildChunkMeshes(chunk) {
    const startGx = chunk.cx * this.chunkSize;
    const endGx = Math.min(this.nx, startGx + this.chunkSize);
    const startGz = chunk.cz * this.chunkSize;
    const endGz = Math.min(this.nz, startGz + this.chunkSize);
    const bs = this.blockSize;

    /** @type {Map<number, { vertices: number[], normals: number[], uvs: number[], indices: number[], vCount: number }>} */
    const buckets = new Map();
    const batches = [];

    const flushBucket = (blockId, bucket) => {
      if (bucket.indices.length === 0) return;
      const mesh = new Mesh3D({
        vertices: new Float32Array(bucket.vertices),
        normals: new Float32Array(bucket.normals),
        uvs: new Float32Array(bucket.uvs),
        indices: new Uint16Array(bucket.indices),
      });
      batches.push({
        mesh,
        material: this.materials.get(blockId),
        transform: this.identityTransform,
      });
    };

    const getBucket = (blockId) => {
      let b = buckets.get(blockId);
      if (!b) {
        b = { vertices: [], normals: [], uvs: [], indices: [], vCount: 0 };
        buckets.set(blockId, b);
      }
      if (b.vCount + 4 > 65000) {
        flushBucket(blockId, b);
        b = { vertices: [], normals: [], uvs: [], indices: [], vCount: 0 };
        buckets.set(blockId, b);
      }
      return b;
    };

    for (let gx = startGx; gx < endGx; gx++) {
      const wx = this.minX + gx * bs;
      for (let gz = startGz; gz < endGz; gz++) {
        const wz = this.minZ + gz * bs;
        for (let gy = 0; gy < this.ny; gy++) {
          const id = this.cells[this.#index(gx, gy, gz)];
          if (id === BLOCK_IDS.AIR) continue;

          const wy = this.minY + gy * bs;
          const isWater = id === BLOCK_IDS.AGUA;

          for (const face of FACE_DEFS) {
            const [dx, dy, dz] = face.dir;
            const neighbor = this.getBlock(gx + dx, gy + dy, gz + dz);

            // Face culling: esconde faces internas entre blocos sólidos (ou entre água e água)
            const neighborOpaque = neighbor !== BLOCK_IDS.AIR && neighbor !== BLOCK_IDS.AGUA;
            if (isWater) {
              if (neighbor !== BLOCK_IDS.AIR) continue;
            } else if (neighborOpaque) {
              continue;
            }

            const bucket = getBucket(id);
            const baseV = bucket.vCount;

            for (const c of face.corners) {
              bucket.vertices.push(wx + c[0] * bs, wy + c[1] * bs, wz + c[2] * bs);
              bucket.normals.push(face.normal[0], face.normal[1], face.normal[2]);
            }
            bucket.uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
            bucket.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
            bucket.vCount += 4;
          }
        }
      }
    }

    for (const [blockId, bucket] of buckets.entries()) {
      flushBucket(blockId, bucket);
    }

    chunk.batches = batches;
  }
}

/**
 * Grid 2D de blocos organizado em Chunks para renderização e colisão sem criar entidades por bloco.
 */
export class TerrainGrid2D {
  /**
   * @param {object} options
   * @param {number} options.nx
   * @param {number} options.ny
   * @param {number} options.blockSize
   * @param {number} options.minX
   * @param {number} options.minY
   * @param {number} [options.chunkSize=16]
   */
  constructor({ nx, ny, blockSize, minX, minY, chunkSize = 16 }) {
    this.nx = nx;
    this.ny = ny;
    this.blockSize = blockSize;
    this.minX = minX;
    this.minY = minY;
    this.chunkSize = chunkSize;

    /** @type {Uint8Array} */
    this.cells = new Uint8Array(nx * ny);
  }

  #index(gx, gy) {
    return gx * this.ny + gy;
  }

  isInside(gx, gy) {
    return gx >= 0 && gx < this.nx && gy >= 0 && gy < this.ny;
  }

  getBlock(gx, gy) {
    if (!this.isInside(gx, gy)) return BLOCK_IDS.AIR;
    return this.cells[this.#index(gx, gy)];
  }

  setBlock(gx, gy, blockId) {
    if (!this.isInside(gx, gy)) return;
    this.cells[this.#index(gx, gy)] = blockId;
  }

  getColor(blockId) {
    return BLOCK_COLORS_2D[blockId] || "#888888";
  }

  /**
   * Consulta O(1) por célula para blocos 2D que intersectam um AABB.
   * @param {{ x: number, y: number, width: number, height: number }} bounds
   */
  queryOverlappingBlocks(bounds) {
    const bs = this.blockSize;
    const minGx = Math.max(0, Math.floor((bounds.x - this.minX) / bs));
    const maxGx = Math.min(this.nx - 1, Math.floor((bounds.x + bounds.width - this.minX) / bs));
    const minGy = Math.max(0, Math.floor((bounds.y - this.minY) / bs));
    const maxGy = Math.min(this.ny - 1, Math.floor((bounds.y + bounds.height - this.minY) / bs));

    const results = [];
    for (let gx = minGx; gx <= maxGx; gx++) {
      const bx = this.minX + gx * bs;
      for (let gy = minGy; gy <= maxGy; gy++) {
        const id = this.cells[this.#index(gx, gy)];
        if (id === BLOCK_IDS.AIR) continue;
        const by = this.minY + gy * bs;
        const isFluid = id === BLOCK_IDS.AGUA;
        results.push({
          id,
          isFluid,
          isSolid: !isFluid,
          bounds: { x: bx, y: by, width: bs, height: bs },
        });
      }
    }
    return results;
  }
}
