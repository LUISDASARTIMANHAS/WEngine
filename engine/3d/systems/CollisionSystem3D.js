import { Transform3D } from "../components/Transform3D.js";
import { Collider3D } from "../components/Collider3D.js";
import { Velocity3D } from "../components/Velocity3D.js";
import { Material3D } from "../components/Material3D.js";

/**
 * Sistema de Detecção e Resolução de Colisão 3D (AABB) com física baseada em peso/massa.
 */
export class CollisionSystem3D {
  /**
   * Processa detecção e resolução de colisão AABB no espaço 3D para a cena.
   * @param {import("../../../engine/core/Scene.js").Scene} scene
   * @returns {void}
   */
  resolve(scene) {
    const colliders = [];

    for (const entity of scene.entities) {
      if (!entity.active || entity.destroyed) continue;

      const transform = entity.getComponent(Transform3D);
      const collider = entity.getComponent(Collider3D);

      if (transform && collider) {
        colliders.push({
          entity,
          transform,
          collider,
          velocity: entity.getComponent(Velocity3D),
          material: entity.getComponent(Material3D),
        });
      }
    }

    const count = colliders.length;

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = colliders[i];
        const b = colliders[j];

        if (a.collider.isStatic && b.collider.isStatic) continue;
        if (a.collider.isTrigger || b.collider.isTrigger) continue;

        const boundsA = a.collider.getBounds(a.transform);
        const boundsB = b.collider.getBounds(b.transform);

        if (this.intersects(boundsA, boundsB)) {
          this.resolveOverlap(a, b, boundsA, boundsB);
        }
      }
    }
  }

  /**
   * Testa intersecção entre 2 caixas delimitadoras AABB 3D.
   */
  intersects(a, b) {
    return (
      a.min.x <= b.max.x &&
      a.max.x >= b.min.x &&
      a.min.y <= b.max.y &&
      a.max.y >= b.min.y &&
      a.min.z <= b.max.z &&
      a.max.z >= b.min.z
    );
  }

  /**
   * Resolve a penetração separando os objetos 3D proporcionalmente ao peso/massa
   * e aplicando impulso e atrito.
   */
  resolveOverlap(a, b, boundsA, boundsB) {
    const overlapX = Math.min(boundsA.max.x - boundsB.min.x, boundsB.max.x - boundsA.min.x);
    const overlapY = Math.min(boundsA.max.y - boundsB.min.y, boundsB.max.y - boundsA.min.y);
    const overlapZ = Math.min(boundsA.max.z - boundsB.min.z, boundsB.max.z - boundsA.min.z);

    let nx = 0;
    let ny = 0;
    let nz = 0;
    let penetration = 0;

    if (overlapX <= overlapY && overlapX <= overlapZ) {
      nx = a.transform.position.x < b.transform.position.x ? -1 : 1;
      penetration = overlapX;
    } else if (overlapY <= overlapX && overlapY <= overlapZ) {
      ny = a.transform.position.y < b.transform.position.y ? -1 : 1;
      penetration = overlapY;
    } else {
      nz = a.transform.position.z < b.transform.position.z ? -1 : 1;
      penetration = overlapZ;
    }

    const massInfoA = this.#getMassInfo(a.collider, a.velocity, a.material);
    const massInfoB = this.#getMassInfo(b.collider, b.velocity, b.material);

    let invMassA = massInfoA.invMass;
    let invMassB = massInfoB.invMass;

    const vAx = a.velocity && invMassA > 0 ? a.velocity.velocity.x : 0;
    const vAy = a.velocity && invMassA > 0 ? a.velocity.velocity.y : 0;
    const vAz = a.velocity && invMassA > 0 ? a.velocity.velocity.z : 0;
    const vBx = b.velocity && invMassB > 0 ? b.velocity.velocity.x : 0;
    const vBy = b.velocity && invMassB > 0 ? b.velocity.velocity.y : 0;
    const vBz = b.velocity && invMassB > 0 ? b.velocity.velocity.z : 0;

    const rvx = vAx - vBx;
    const rvy = vAy - vBy;
    const rvz = vAz - vBz;
    const velAlongNormal = rvx * nx + rvy * ny + rvz * nz;

    // Resistência horizontal pelo peso (empurrar objetos pesados no chão exige força)
    if (invMassA > 0 && invMassB > 0 && ny === 0) {
      const approachSpeed = Math.max(0, -velAlongNormal);
      if (massInfoB.mass >= massInfoA.mass * 4) {
        const pushForce = massInfoA.mass * Math.max(approachSpeed, 1);
        const frictionB = b.material?.friction ?? b.collider.friction ?? 0.6;
        const requiredForce = massInfoB.mass * (b.collider.pushResistance ?? (0.5 + frictionB)) * 3.0;
        if (pushForce < requiredForce) {
          invMassB = 0;
        }
      } else if (massInfoA.mass >= massInfoB.mass * 4) {
        const pushForce = massInfoB.mass * Math.max(approachSpeed, 1);
        const frictionA = a.material?.friction ?? a.collider.friction ?? 0.6;
        const requiredForce = massInfoA.mass * (a.collider.pushResistance ?? (0.5 + frictionA)) * 3.0;
        if (pushForce < requiredForce) {
          invMassA = 0;
        }
      }
    }

    const invMassSum = invMassA + invMassB;
    if (invMassSum === 0) return;

    const ratioA = invMassA / invMassSum;
    const ratioB = invMassB / invMassSum;

    a.transform.position.x += nx * penetration * ratioA;
    a.transform.position.y += ny * penetration * ratioA;
    a.transform.position.z += nz * penetration * ratioA;

    b.transform.position.x -= nx * penetration * ratioB;
    b.transform.position.y -= ny * penetration * ratioB;
    b.transform.position.z -= nz * penetration * ratioB;

    if (velAlongNormal > 0) return;

    const restitution = Math.min(
      a.material?.restitution ?? a.collider.restitution ?? 0.1,
      b.material?.restitution ?? b.collider.restitution ?? 0.1
    );

    const impulseMag = (-(1 + restitution) * velAlongNormal) / invMassSum;
    const impulseX = impulseMag * nx;
    const impulseY = impulseMag * ny;
    const impulseZ = impulseMag * nz;

    if (a.velocity && invMassA > 0) {
      a.velocity.velocity.x += impulseX * invMassA;
      a.velocity.velocity.y += impulseY * invMassA;
      a.velocity.velocity.z += impulseZ * invMassA;
    }

    if (b.velocity && invMassB > 0) {
      b.velocity.velocity.x -= impulseX * invMassB;
      b.velocity.velocity.y -= impulseY * invMassB;
      b.velocity.velocity.z -= impulseZ * invMassB;
    }

    // Atrito ao apoiar em cima de outro objeto
    if (ny !== 0) {
      const friction = Math.max(
        a.material?.friction ?? a.collider.friction ?? 0.5,
        b.material?.friction ?? b.collider.friction ?? 0.5
      );
      const damping = Math.max(0, 1 - friction * 0.2);
      if (a.velocity && ny > 0 && invMassA > 0) {
        a.velocity.velocity.x *= damping;
        a.velocity.velocity.z *= damping;
      }
      if (b.velocity && ny < 0 && invMassB > 0) {
        b.velocity.velocity.x *= damping;
        b.velocity.velocity.z *= damping;
      }
    }
  }

  /**
   * Calcula massa e massa inversa efetiva da entidade 3D.
   * @private
   */
  #getMassInfo(collider, velocity, material) {
    if (collider.isStatic || collider.immovable) {
      return { mass: Infinity, invMass: 0 };
    }
    const rawMass = velocity?.mass ?? collider.mass ?? material?.density ?? 1;
    const mass = Math.max(rawMass, 0.01);
    if (!Number.isFinite(mass) || mass >= 500) {
      return { mass, invMass: 0 };
    }
    return { mass, invMass: 1 / mass };
  }
}
