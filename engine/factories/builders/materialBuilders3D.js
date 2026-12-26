import { Entity } from "../../core/Entity.js";
import { Script } from "../../components/Script.js";
import { Transform3D } from "../../3d/components/Transform3D.js";
import { Mesh3D } from "../../3d/components/Mesh3D.js";
import { Material3D } from "../../3d/components/Material3D.js";
import { Collider3D } from "../../3d/components/Collider3D.js";
import { Velocity3D } from "../../3d/components/Velocity3D.js";

/**
 * Cria a malha 3D correspondente à forma solicitada.
 * @param {"cube"|"plane"|"sphere"|"cylinder"} shape
 * @param {number} width
 * @param {number} height
 * @param {number} depth
 * @returns {Mesh3D}
 */
function createMeshForShape(shape, width, height, depth) {
  switch (shape) {
    case "plane":
      return Mesh3D.createPlane(width, depth, [1.0, 1.0, 1.0, 1.0]);
    case "sphere":
      return Mesh3D.createSphere(Math.max(width, height, depth) / 2, 18, 18, [1.0, 1.0, 1.0, 1.0]);
    case "cylinder":
      return Mesh3D.createCylinder(Math.max(width, depth) / 2, height, 16, [1.0, 1.0, 1.0, 1.0]);
    case "cube":
    default:
      return Mesh3D.createCube(1, [1.0, 1.0, 1.0, 1.0]);
  }
}

/**
 * Constrói uma entidade 3D completa para um material natural padrão da engine
 * (malha, material com textura procedural, colisor e física opcional).
 * @param {string} presetName
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildMaterialEntity3D(presetName, options = {}) {
  const {
    name = `${presetName.charAt(0).toUpperCase()}${presetName.slice(1)}3D`,
    x = 0,
    y = 0,
    z = 0,
    size = null,
    width = size ?? 1,
    height = size ?? 1,
    depth = size ?? 1,
    shape = "cube",
    isStatic = true,
    usePhysics = !isStatic,
    hasCollider = true,
    useGravity = true,
    drag = 0.15,
    materialOverrides = {},
  } = options;

  const entity = new Entity(name);
  const scale = shape === "cube" ? [width, height, depth] : [1, 1, 1];

  entity.add(new Transform3D(x, y, z, 0, 0, 0, scale[0], scale[1], scale[2]));
  entity.add(createMeshForShape(shape, width, height, depth));

  const material = Material3D.createPreset(presetName, materialOverrides);
  entity.add(material);

  if (hasCollider) {
    const colliderSize = shape === "cube"
      ? { width: 1, height: 1, depth: 1 }
      : { width, height: shape === "plane" ? 0.1 : height, depth };

    entity.add(new Collider3D({
      ...colliderSize,
      isStatic,
      isTrigger: material.isFluid,
    }));
  }

  if (usePhysics && !isStatic) {
    const volume = Math.max(0.1, width * height * depth);
    entity.add(new Velocity3D({
      mass: material.density * volume * 40,
      drag,
      useGravity,
    }));
  }

  return entity;
}

/**
 * Constrói um bloco/volume de **água** 3D com empuxo e arrasto de fluido.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildWater3D(options = {}) {
  return buildMaterialEntity3D("agua", {
    name: "Agua3D",
    width: 4,
    height: 0.8,
    depth: 4,
    ...options,
  });
}

/**
 * Constrói um bloco de **terra** 3D com colisão e propriedades físicas.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildDirt3D(options = {}) {
  return buildMaterialEntity3D("terra", { name: "Terra3D", ...options });
}

/**
 * Constrói um bloco de **areia** 3D com colisão e alto atrito.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildSand3D(options = {}) {
  return buildMaterialEntity3D("areia", { name: "Areia3D", ...options });
}

/**
 * Constrói um bloco/terreno de **grama** 3D com colisão e propriedades físicas.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildGrass3D(options = {}) {
  return buildMaterialEntity3D("grama", { name: "Grama3D", ...options });
}

/**
 * Constrói uma **rocha** 3D com colisão, alta densidade e leve restituição.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildRock3D(options = {}) {
  return buildMaterialEntity3D("rocha", { name: "Rocha3D", ...options });
}

/**
 * Script interno que sincroniza a copa de folhagem com o tronco da árvore na cena.
 */
class TreeCrownSyncScript extends Script {
  constructor(crown, crownOffsetY, crownSpawned = false) {
    super();
    this.crown = crown;
    this.crownOffsetY = crownOffsetY;
    this.crownSpawned = crownSpawned;
  }

  update() {
    if (!this.crownSpawned && this.entity?.scene) {
      this.entity.scene.addEntity(this.crown);
      this.crownSpawned = true;
    }
    if (this.entity?.destroyed && !this.crown.destroyed) {
      this.crown.destroy();
      return;
    }
    const trunkTransform = this.entity?.getComponent(Transform3D);
    const crownTransform = this.crown.getComponent(Transform3D);
    if (trunkTransform && crownTransform) {
      crownTransform.position.set(
        trunkTransform.position.x,
        trunkTransform.position.y + this.crownOffsetY,
        trunkTransform.position.z
      );
    }
  }
}

/**
 * Constrói uma **árvore** 3D completa (tronco com colisão + copa de folhagem sincronizada na cena).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildTree3D(options = {}) {
  const {
    name = "Arvore3D",
    x = 0,
    y = 0,
    z = 0,
    trunkRadius = 0.45,
    trunkHeight = 3.0,
    crownRadius = 1.5,
    isStatic = true,
    usePhysics = !isStatic,
    hasCollider = true,
    scene = null,
    trunkOverrides = {},
    foliageOverrides = {},
  } = options;

  const trunk = new Entity(name);
  const trunkCenterY = y + trunkHeight / 2;
  trunk.add(new Transform3D(x, trunkCenterY, z));
  trunk.add(Mesh3D.createCylinder(trunkRadius, trunkHeight, 16, [1.0, 1.0, 1.0, 1.0]));

  const trunkMaterial = Material3D.createTree(trunkOverrides);
  trunk.add(trunkMaterial);

  if (hasCollider) {
    trunk.add(new Collider3D({
      width: trunkRadius * 2,
      height: trunkHeight,
      depth: trunkRadius * 2,
      isStatic,
    }));
  }

  if (usePhysics && !isStatic) {
    const volume = Math.PI * trunkRadius * trunkRadius * trunkHeight;
    trunk.add(new Velocity3D({
      mass: trunkMaterial.density * volume,
      drag: 0.15,
      useGravity: true,
    }));
  }

  const crownOffsetY = trunkHeight / 2 + crownRadius * 0.55;
  const crown = new Entity(`${name}_Copa`);
  crown.add(new Transform3D(x, trunkCenterY + crownOffsetY, z));
  crown.add(Mesh3D.createSphere(crownRadius, 18, 18, [1.0, 1.0, 1.0, 1.0]));
  crown.add(Material3D.createFoliage(foliageOverrides));

  let crownSpawned = false;
  if (scene) {
    scene.addEntity(crown);
    crownSpawned = true;
  }

  trunk.add(new TreeCrownSyncScript(crown, crownOffsetY, crownSpawned));

  return trunk;
}

/**
 * Registra os 6 materiais naturais padrão (PT-BR e EN) na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @returns {void}
 */
export function registerDefaultMaterialBuilders3D(entityFactory) {
  entityFactory.register("agua", buildWater3D);
  entityFactory.register("water", buildWater3D);

  entityFactory.register("terra", buildDirt3D);
  entityFactory.register("dirt", buildDirt3D);

  entityFactory.register("areia", buildSand3D);
  entityFactory.register("sand", buildSand3D);

  entityFactory.register("grama", buildGrass3D);
  entityFactory.register("grass", buildGrass3D);

  entityFactory.register("rocha", buildRock3D);
  entityFactory.register("rock", buildRock3D);

  entityFactory.register("arvore", buildTree3D);
  entityFactory.register("tree", buildTree3D);
}
