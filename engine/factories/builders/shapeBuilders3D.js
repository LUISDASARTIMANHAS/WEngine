import { Entity } from "../../core/Entity.js";
import { Transform3D } from "../../3d/components/Transform3D.js";
import { Mesh3D } from "../../3d/components/Mesh3D.js";
import { Material3D } from "../../3d/components/Material3D.js";
import { Collider3D } from "../../3d/components/Collider3D.js";
import { Velocity3D } from "../../3d/components/Velocity3D.js";

/**
 * Helper interno para construir formas geométricas 3D com colisão e física.
 * @param {string} defaultName
 * @param {(dims: {width:number, height:number, depth:number, color:number[]}) => Mesh3D} meshFactory
 * @param {object} [options={}]
 * @returns {Entity}
 */
function buildShape3D(defaultName, meshFactory, options = {}) {
  const {
    name = defaultName,
    x = 0,
    y = 0.75,
    z = 0,
    size = null,
    width = size ?? 1.5,
    height = size ?? 1.5,
    depth = size ?? 1.5,
    color = [0.3, 0.65, 0.95, 1.0],
    isStatic = false,
    isTrigger = false,
    immovable = false,
    hasCollider = true,
    usePhysics = !isStatic,
    mass = null,
    drag = 0.22,
    useGravity = true,
    materialOverrides = {},
  } = options;

  const volume = Math.max(0.5, width * height * depth);
  const resolvedMass = mass ?? Math.max(25, volume * 15);

  const entity = new Entity(name);
  entity.add(new Transform3D(x, y, z));
  entity.add(meshFactory({ width, height, depth, color }));
  entity.add(new Material3D({ specular: [0.8, 0.8, 0.8], shininess: 48, ...materialOverrides }));

  if (hasCollider) {
    entity.add(new Collider3D({ width, height, depth, isStatic, isTrigger, immovable, mass: resolvedMass }));
  }

  if (usePhysics && !isStatic) {
    entity.add(new Velocity3D({ mass: resolvedMass, drag, useGravity }));
  }

  return entity;
}

/**
 * Constrói um **cubo** 3D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildCube3D(options = {}) {
  const size = options.size ?? 1.5;
  return buildShape3D(
    "Cubo3D",
    ({ width, color }) => Mesh3D.createCube(width, color),
    { width: size, height: size, depth: size, color: [0.25, 0.55, 0.95, 1.0], ...options }
  );
}

/**
 * Constrói um **triângulo** 3D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildTriangle3D(options = {}) {
  return buildShape3D(
    "Triangulo3D",
    ({ width, height, depth, color }) => Mesh3D.createTriangle(width, height, depth, color),
    { width: 1.6, height: 1.5, depth: 0.35, color: [1.0, 0.65, 0.15, 1.0], ...options }
  );
}

/**
 * Constrói um **círculo** 3D (disco sólido) com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildCircle3D(options = {}) {
  const radius = options.radius ?? 0.9;
  const thickness = options.thickness ?? 0.22;
  return buildShape3D(
    "Circulo3D",
    ({ color }) => Mesh3D.createCircle(radius, thickness, 24, color),
    { width: radius * 2, height: thickness, depth: radius * 2, color: [0.15, 0.85, 0.6, 1.0], ...options }
  );
}

/**
 * Constrói um **prisma** triangular 3D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildPrism3D(options = {}) {
  return buildShape3D(
    "Prisma3D",
    ({ width, height, depth, color }) => Mesh3D.createPrism(width, height, depth, color),
    { width: 1.5, height: 1.5, depth: 1.5, color: [0.7, 0.35, 0.95, 1.0], ...options }
  );
}

/**
 * Constrói um **paralelepípedo** 3D com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildParallelepiped3D(options = {}) {
  return buildShape3D(
    "Paralelepipedo3D",
    ({ width, height, depth, color }) => Mesh3D.createParallelepiped(width, height, depth, color),
    { width: 2.6, height: 1.2, depth: 1.3, color: [0.1, 0.78, 0.88, 1.0], ...options }
  );
}

/**
 * Constrói um **cilindro** 3D fechado com colisão e física.
 * @param {object} [options={}]
 * @returns {Entity}
 */
export function buildCylinder3D(options = {}) {
  const radius = options.radius ?? 0.75;
  const height = options.height ?? 2.0;
  return buildShape3D(
    "Cilindro3D",
    ({ color }) => Mesh3D.createCylinder(radius, height, 20, color),
    { width: radius * 2, height, depth: radius * 2, color: [0.92, 0.3, 0.3, 1.0], ...options }
  );
}

/**
 * Registra as formas geométricas 3D padrão na `EntityFactory`.
 * @param {import("../EntityFactory.js").EntityFactory} entityFactory
 * @param {boolean} [registerGeneric=false] Registra chaves sem sufixo (ex: "cubo", "circulo")
 * @returns {void}
 */
export function registerDefaultShapeBuilders3D(entityFactory, registerGeneric = false) {
  const entries = [
    [["cubo3d", "cube3d"], ["cubo", "cube"], buildCube3D],
    [["triangulo3d", "triangle3d"], ["triangulo", "triangle"], buildTriangle3D],
    [["circulo3d", "circle3d"], ["circulo", "circle"], buildCircle3D],
    [["prisma3d", "prism3d"], ["prisma", "prism"], buildPrism3D],
    [["paralelepipedo3d", "parallelepiped3d"], ["paralelepipedo", "parallelepiped"], buildParallelepiped3D],
    [["cilindro3d", "cylinder3d"], ["cilindro", "cylinder"], buildCylinder3D],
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
