import { Entity } from "../../core/Entity.js";
import { Script } from "../../components/Script.js";
import { Transform2D } from "../../2d/components/Transform2D.js";
import { Sprite } from "../../2d/components/Sprite.js";
import { Material2D } from "../../2d/components/Material2D.js";
import { Collider2D } from "../../2d/components/Collider2D.js";
import { Velocity2D } from "../../2d/components/Velocity2D.js";

/**
 * Constrói uma entidade 2D completa para um material natural padrão da engine
 * (Sprite + Material2D com textura procedural, colisor e física opcional).
 * @param {string} presetName
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildMaterialEntity2D(presetName, options = {}) {
  const {
    name = `${presetName.charAt(0).toUpperCase()}${presetName.slice(1)}2D`,
    x = 0,
    y = 0,
    size = null,
    width = size ?? 48,
    height = size ?? 48,
    isStatic = true,
    usePhysics = !isStatic,
    hasCollider = true,
    useGravity = true,
    drag = 0.05,
    materialOverrides = {},
  } = options;

  const entity = new Entity(name);
  entity.add(new Transform2D(x, y, width, height));

  const material = Material2D.createPreset(presetName, materialOverrides);
  entity.add(material);
  entity.add(new Sprite(material.color, width, height, material.texture));

  if (hasCollider) {
    entity.add(new Collider2D(width, height, isStatic, material.isFluid));
  }

  if (usePhysics && !isStatic) {
    const area = Math.max(1, (width * height) / 2304);
    entity.add(new Velocity2D({
      mass: material.density * area * 40,
      drag,
      useGravity,
    }));
  }

  return entity;
}

/**
 * Constrói um bloco/volume de **água** 2D com empuxo e arrasto de fluido.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildWater2D(options = {}) {
  return buildMaterialEntity2D("agua", {
    name: "Agua2D",
    width: 128,
    height: 64,
    ...options,
  });
}

/**
 * Constrói um bloco de **terra** 2D com colisão e propriedades físicas.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildDirt2D(options = {}) {
  return buildMaterialEntity2D("terra", { name: "Terra2D", ...options });
}

/**
 * Constrói um bloco de **areia** 2D com colisão e alto atrito.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildSand2D(options = {}) {
  return buildMaterialEntity2D("areia", { name: "Areia2D", ...options });
}

/**
 * Constrói um bloco de **grama** 2D com colisão e propriedades físicas.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildGrass2D(options = {}) {
  return buildMaterialEntity2D("grama", { name: "Grama2D", ...options });
}

/**
 * Constrói uma **rocha** 2D com colisão, alta densidade e leve restituição.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildRock2D(options = {}) {
  return buildMaterialEntity2D("rocha", { name: "Rocha2D", ...options });
}

/**
 * Script interno que sincroniza a copa 2D da árvore com o tronco na cena.
 */
class TreeCrownSync2DScript extends Script {
  constructor(crown, offsetX, offsetY, crownSpawned = false) {
    super();
    this.crown = crown;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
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
    const trunkTransform = this.entity?.getComponent(Transform2D);
    const crownTransform = this.crown.getComponent(Transform2D);
    if (trunkTransform && crownTransform) {
      crownTransform.x = trunkTransform.x + this.offsetX;
      crownTransform.y = trunkTransform.y + this.offsetY;
    }
  }
}

/**
 * Constrói uma **árvore** 2D completa (tronco com colisão + copa de folhagem sincronizada).
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildTree2D(options = {}) {
  const {
    name = "Arvore2D",
    x = 0,
    y = 0,
    trunkWidth = 24,
    trunkHeight = 64,
    crownWidth = 64,
    crownHeight = 48,
    isStatic = true,
    usePhysics = !isStatic,
    hasCollider = true,
    scene = null,
    trunkOverrides = {},
    foliageOverrides = {},
  } = options;

  const trunk = new Entity(name);
  trunk.add(new Transform2D(x, y, trunkWidth, trunkHeight));

  const trunkMaterial = Material2D.createTree(trunkOverrides);
  trunk.add(trunkMaterial);
  trunk.add(new Sprite(trunkMaterial.color, trunkWidth, trunkHeight, trunkMaterial.texture));

  if (hasCollider) {
    trunk.add(new Collider2D(trunkWidth, trunkHeight, isStatic, false));
  }

  if (usePhysics && !isStatic) {
    const area = Math.max(1, (trunkWidth * trunkHeight) / 2304);
    trunk.add(new Velocity2D({
      mass: trunkMaterial.density * area,
      drag: 0.05,
      useGravity: true,
    }));
  }

  const offsetX = (trunkWidth - crownWidth) / 2;
  const offsetY = -crownHeight + 8;

  const crown = new Entity(`${name}_Copa`);
  crown.add(new Transform2D(x + offsetX, y + offsetY, crownWidth, crownHeight));
  const foliageMaterial = Material2D.createFoliage(foliageOverrides);
  crown.add(foliageMaterial);
  crown.add(new Sprite(foliageMaterial.color, crownWidth, crownHeight, foliageMaterial.texture));

  let crownSpawned = false;
  if (scene) {
    scene.addEntity(crown);
    crownSpawned = true;
  }

  trunk.add(new TreeCrownSync2DScript(crown, offsetX, offsetY, crownSpawned));
  return trunk;
}

/**
 * Registra os 6 materiais naturais padrão 2D na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerBaseAliases=false] Se true, registra também `"agua"`, `"terra"`, etc.
 * @returns {void}
 */
export function registerDefaultMaterialBuilders2D(entityFactory, registerBaseAliases = false) {
  const pairs = [
    [["agua2D", "water2D", ...(registerBaseAliases ? ["agua", "water"] : [])], buildWater2D],
    [["terra2D", "dirt2D", ...(registerBaseAliases ? ["terra", "dirt"] : [])], buildDirt2D],
    [["areia2D", "sand2D", ...(registerBaseAliases ? ["areia", "sand"] : [])], buildSand2D],
    [["grama2D", "grass2D", ...(registerBaseAliases ? ["grama", "grass"] : [])], buildGrass2D],
    [["rocha2D", "rock2D", ...(registerBaseAliases ? ["rocha", "rock"] : [])], buildRock2D],
    [["arvore2D", "tree2D", ...(registerBaseAliases ? ["arvore", "tree"] : [])], buildTree2D],
  ];

  for (const [keys, builder] of pairs) {
    for (const key of keys) {
      entityFactory.register(key, builder);
    }
  }
}
