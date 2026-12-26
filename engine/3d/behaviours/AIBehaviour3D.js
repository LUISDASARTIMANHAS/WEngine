import { Script } from "../../components/Script.js";
import { Tag } from "../../components/Tag.js";
import { StateMachine } from "../../ai/StateMachine.js";
import { Transform3D } from "../components/Transform3D.js";
import { Velocity3D } from "../components/Velocity3D.js";
import { Vector3 } from "../../math/Math3D.js";

/**
 * Comportamento nativo de IA 3D baseado em máquina de estados.
 * Suporta modo aliado (`"ally"`: acompanha o player e opcionalmente intercepta inimigos)
 * e modo inimigo (`"enemy"`: patrulha/vigia e persegue alvos no plano XZ).
 */
export class AIBehaviour3D extends Script {
  /**
   * @param {object} [options={}]
   * @param {"ally"|"enemy"} [options.mode="enemy"]
   * @param {number} [options.speed=4.5]
   * @param {number} [options.detectionRadius=14]
   * @param {number} [options.stopDistance=2.0]
   * @param {number} [options.followDistance=3.2] Distância ideal do aliado em relação ao player
   * @param {number} [options.patrolRadius=4.0] Raio de patrulha quando sem alvo
   * @param {string[]} [options.targetTags] Tags alvo (padrão depende do mode)
   * @param {boolean} [options.engageEnemies=true] Se aliado deve interceptar inimigos próximos
   * @param {(self: import("../../core/Entity.js").Entity, target: import("../../core/Entity.js").Entity, distance: number, deltaTime: number) => void} [options.onTargetInRange=null]
   */
  constructor(options = {}) {
    super();
    this.mode = options.mode ?? "enemy";
    this.speed = options.speed ?? (this.mode === "ally" ? 5.0 : 3.8);
    this.detectionRadius = options.detectionRadius ?? 14;
    this.stopDistance = options.stopDistance ?? 2.0;
    this.followDistance = options.followDistance ?? 3.2;
    this.patrolRadius = options.patrolRadius ?? 4.0;
    this.targetTags = options.targetTags ?? (this.mode === "ally" ? ["enemy"] : ["player", "ally"]);
    this.engageEnemies = options.engageEnemies ?? true;
    this.onTargetInRange = options.onTargetInRange ?? null;

    this.originX = null;
    this.originZ = null;
    this.patrolAngle = Math.random() * Math.PI * 2;
    this.stateMachine = new StateMachine("idle");

    this.#setupStates();
  }

  /**
   * @private
   */
  #setupStates() {
    this.stateMachine.addState("idle", {
      update: (dt) => this.#handleIdleOrPatrol(dt),
    });

    this.stateMachine.addState("follow", {
      update: (dt) => this.#handleFollowLeader(dt),
    });

    this.stateMachine.addState("chase", {
      update: (dt) => this.#handleChaseTarget(dt),
    });
  }

  start() {
    const transform = this.entity?.getComponent(Transform3D);
    if (transform) {
      this.originX = transform.position.x;
      this.originZ = transform.position.z;
    }
  }

  /**
   * Atualiza a IA 3D a cada frame.
   * @param {number} deltaTime
   * @returns {void}
   */
  update(deltaTime) {
    const transform = this.entity?.getComponent(Transform3D);
    const scene = this.entity?.scene;
    if (!transform || !scene) return;

    if (this.originX === null || this.originZ === null) {
      this.originX = transform.position.x;
      this.originZ = transform.position.z;
    }

    const nearestTarget = this.#findNearestByTags(this.targetTags, this.detectionRadius);

    if (this.mode === "ally") {
      if (this.engageEnemies && nearestTarget) {
        this.stateMachine.setState("chase");
      } else if (this.#findNearestByTags(["player"], Infinity)) {
        this.stateMachine.setState("follow");
      } else {
        this.stateMachine.setState("idle");
      }
    } else {
      this.stateMachine.setState(nearestTarget ? "chase" : "idle");
    }

    this.stateMachine.update(deltaTime);
  }

  /**
   * @private
   */
  #handleIdleOrPatrol(deltaTime) {
    if (this.patrolRadius <= 0) return;

    this.patrolAngle += deltaTime * 0.8;
    const goalX = this.originX + Math.cos(this.patrolAngle) * this.patrolRadius;
    const goalZ = this.originZ + Math.sin(this.patrolAngle) * this.patrolRadius;
    this.#moveToXZ(goalX, goalZ, this.speed * 0.55, 0.4, deltaTime);
  }

  /**
   * @private
   */
  #handleFollowLeader(deltaTime) {
    const leader = this.#findNearestByTags(["player"], Infinity);
    if (!leader) {
      this.#handleIdleOrPatrol(deltaTime);
      return;
    }
    const leaderTransform = leader.transform;
    this.#moveToXZ(
      leaderTransform.position.x,
      leaderTransform.position.z,
      this.speed,
      this.followDistance,
      deltaTime
    );
  }

  /**
   * @private
   */
  #handleChaseTarget(deltaTime) {
    const match = this.#findNearestByTags(this.targetTags, this.detectionRadius);
    if (!match) return;

    const { entity: target, transform: targetTransform, distance } = match;
    this.#moveToXZ(
      targetTransform.position.x,
      targetTransform.position.z,
      this.speed,
      this.stopDistance,
      deltaTime
    );

    if (distance <= this.stopDistance + 0.5 && typeof this.onTargetInRange === "function") {
      this.onTargetInRange(this.entity, target, distance, deltaTime);
    }
  }

  /**
   * @private
   */
  #findNearestByTags(tags, maxRadius) {
    const myTransform = this.entity.getComponent(Transform3D);
    const scene = this.entity.scene;
    if (!myTransform || !scene) return null;

    let best = null;
    let bestDist = maxRadius;

    for (const candidate of scene.entities) {
      if (candidate === this.entity || !candidate.active || candidate.destroyed) continue;

      const tagComp = candidate.getComponent(Tag);
      const matchesTag = tagComp && tags.includes(tagComp.value);
      const matchesName = !tagComp && tags.some((t) => candidate.name.toLowerCase().includes(t));
      if (!matchesTag && !matchesName) continue;

      const candidateTransform = candidate.getComponent(Transform3D);
      if (!candidateTransform) continue;

      const dx = candidateTransform.position.x - myTransform.position.x;
      const dz = candidateTransform.position.z - myTransform.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist <= bestDist) {
        bestDist = dist;
        best = { entity: candidate, transform: candidateTransform, distance: dist };
      }
    }

    return best;
  }

  /**
   * @private
   */
  #moveToXZ(targetX, targetZ, speed, stopDist, deltaTime) {
    const transform = this.entity.getComponent(Transform3D);
    if (!transform) return;

    const dx = targetX - transform.position.x;
    const dz = targetZ - transform.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= stopDist || dist === 0) {
      return;
    }

    const dirX = dx / dist;
    const dirZ = dz / dist;
    transform.rotation.y = Math.atan2(dirX, dirZ);

    const velocity = this.entity.getComponent(Velocity3D);
    if (velocity) {
      // Aplica força proporcional para respeitar gravidade, drag e colisões
      velocity.addForce(new Vector3(dirX * speed * 4, 0, dirZ * speed * 4));
      return;
    }

    transform.position.x += dirX * speed * deltaTime;
    transform.position.z += dirZ * speed * deltaTime;
  }
}
