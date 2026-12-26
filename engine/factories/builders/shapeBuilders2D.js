import { Entity } from "../../core/Entity.js";
import { Transform2D } from "../../2d/components/Transform2D.js";
import { Sprite } from "../../2d/components/Sprite.js";
import { Collider2D } from "../../2d/components/Collider2D.js";
import { Velocity2D } from "../../2d/components/Velocity2D.js";

/**
 * Helper interno para construir formas geométricas 2D com colisão e física.
 * @param {string} defaultName
 * @param {"rect"|"circle"|"triangle"|"prism"|"cylinder"} spriteShape
 * @param {"aabb"|"circle"} colliderShape
 * @param {object} [options={}]
 * @returns {Entity}
 */
function buildShape2D(defaultName, spriteShape, colliderShape, options = {}) {
  const {
    name = defaultName,
    x = 0,
    y = 0,
    width = options.size ?? 48,
    height = options.size ?? 48,
    rotation = 0,
    color = "#38bdf8",
    strokeColor = null,
    isStatic = false,
    isTrigger = false,
    immovable = false,
    hasCollider = true,
    usePhysics = !isStatic,
    mass = 50,
    drag = 0.12,
    useGravity = false,
    gravityScale = 400,
    restitution = 0.25,
    friction = 0.6,
  } = options;

  const entity = new Entity(name);
  entity.add(new Transform2D(x, y, width, height, rotation));
  entity.add(new Sprite({ color, width, height, shape: spriteShape, strokeColor }));

  if (hasCollider) {
    entity.add(
      new Collider2D({
        width,
        height,
        radius: colliderShape === "circle" ? Math.min(width, height) / 2 : 0,
        shape: colliderShape,
        isStatic,
        isTrigger,
        immovable,
        mass,
        restitution,
        friction,
      })
    );
  }

  if (usePhysics && !isStatic) {
    entity.add(
      new Velocity2D({
        mass,
        drag,
        useGravity,
        gravityScale,
        restitution,
        friction,
      })
    );
  }

  return entity;
}

/**
 * Constrói um **cubo** (quadrado) 2D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildCube2D(options = {}) {
  const size = options.size ?? 48;
  return buildShape2D("Cubo2D", "rect", "aabb", {
    width: size,
    height: size,
    color: "#3b82f6",
    ...options,
  });
}

/**
 * Constrói um **triângulo** 2D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildTriangle2D(options = {}) {
  return buildShape2D("Triangulo2D", "triangle", "aabb", {
    width: 52,
    height: 48,
    color: "#f59e0b",
    ...options,
  });
}

/**
 * Constrói um **círculo** 2D com colisor circular e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildCircle2D(options = {}) {
  const diameter = options.radius ? options.radius * 2 : (options.size ?? 48);
  return buildShape2D("Circulo2D", "circle", "circle", {
    width: diameter,
    height: diameter,
    color: "#10b981",
    ...options,
  });
}

/**
 * Constrói um **prisma** 2D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildPrism2D(options = {}) {
  return buildShape2D("Prisma2D", "prism", "aabb", {
    width: 56,
    height: 46,
    color: "#a855f7",
    ...options,
  });
}

/**
 * Constrói um **paralelepípedo** (retângulo alongado) 2D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildParallelepiped2D(options = {}) {
  return buildShape2D("Paralelepipedo2D", "rect", "aabb", {
    width: 84,
    height: 42,
    color: "#06b6d4",
    ...options,
  });
}

/**
 * Constrói um **cilindro** 2D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildCylinder2D(options = {}) {
  return buildShape2D("Cilindro2D", "cylinder", "aabb", {
    width: 44,
    height: 68,
    color: "#ef4444",
    ...options,
  });
}

/**
 * Registra as formas geométricas 2D padrão na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerGeneric=false] Registra chaves sem sufixo (ex: "cubo", "circulo")
 * @returns {void}
 */
export function registerDefaultShapeBuilders2D(entityFactory, registerGeneric = false) {
  const entries = [
    [["cubo2d", "cube2d"], ["cubo", "cube"], buildCube2D],
    [["triangulo2d", "triangle2d"], ["triangulo", "triangle"], buildTriangle2D],
    [["circulo2d", "circle2d"], ["circulo", "circle"], buildCircle2D],
    [["prisma2d", "prism2d"], ["prisma", "prism"], buildPrism2D],
    [["paralelepipedo2d", "parallelepiped2d"], ["paralelepipedo", "parallelepiped"], buildParallelepiped2D],
    [["cilindro2d", "cylinder2d"], ["cilindro", "cylinder"], buildCylinder2D],
  ];

  for (const [explicitKeys, genericKeys, builder] of entries) {
    for (const key of explicitKeys) {
      entityFactory.register(key, builder);
    }
    if (registerGeneric) {
      for (const key of genericKeys) {
        entityFactory.register(key, builder);
      }
    }
  }
}
