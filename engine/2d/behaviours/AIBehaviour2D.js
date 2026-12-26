import { Script } from "../../components/Script.js";
import { Tag } from "../../components/Tag.js";
import { StateMachine } from "../../ai/StateMachine.js";
import { Transform2D } from "../components/Transform2D.js";
import { Velocity2D } from "../components/Velocity2D.js";

/**
 * Comportamento nativo de IA 2D baseado em máquina de estados.
 * Suporta modo aliado (`"ally"`: acompanha o player e opcionalmente intercepta inimigos)
 * e modo inimigo (`"enemy"`: patrulha/vigia e persegue alvos).
 */
export class AIBehaviour2D extends Script {
  /**
   * @param {object} [options={}]
   * @param {"ally"|"enemy"} [options.mode="enemy"]
   * @param {number} [options.speed=120]
   * @param {number} [options.detectionRadius=280]
   * @param {number} [options.stopDistance=36]
   * @param {number} [options.followDistance=75] Distância ideal que o aliado mantém do player
   * @param {number} [options.patrolRadius=90] Raio de patrulha quando sem alvo
   * @param {string[]} [options.targetTags] Tags alvo (padrão depende do mode)
   * @param {boolean} [options.engageEnemies=true] Se aliado deve interceptar inimigos próximos
   * @param {(self: import("../../core/Entity.js").Entity, target: import("../../core/Entity.js").Entity, distance: number, deltaTime: number) => void} [options.onTargetInRange=null]
   */
  constructor(options = {}) {
    super();
    this.mode = options.mode ?? "enemy";
    this.speed = options.speed ?? (this.mode === "ally" ? 145 : 110);
    this.detectionRadius = options.detectionRadius ?? 280;
    this.stopDistance = options.stopDistance ?? 36;
    this.followDistance = options.followDistance ?? 75;
    this.patrolRadius = options.patrolRadius ?? 90;
    this.targetTags = options.targetTags ?? (this.mode === "ally" ? ["enemy"] : ["player", "ally"]);
    this.engageEnemies = options.engageEnemies ?? true;
    this.onTargetInRange = options.onTargetInRange ?? null;

    this.originX = null;
    this.originY = null;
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
    const transform = this.entity?.getComponent(Transform2D);
    if (transform) {
      this.originX = transform.x;
      this.originY = transform.y;
    }
  }

  /**
   * Atualiza a IA 2D a cada frame.
   * @param {number} deltaTime
   * @returns {void}
   */
  update(deltaTime) {
    const transform = this.entity?.getComponent(Transform2D);
    const scene = this.entity?.scene;
    if (!transform || !scene) return;

    if (this.originX === null || this.originY === null) {
      this.originX = transform.x;
      this.originY = transform.y;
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
    if (this.patrolRadius <= 0) {
      this.#moveTowards(0, 0, 0, deltaTime, true);
      return;
    }

    this.patrolAngle += deltaTime * 0.9;
    const goalX = this.originX + Math.cos(this.patrolAngle) * this.patrolRadius;
    const goalY = this.originY + Math.sin(this.patrolAngle) * this.patrolRadius;
    this.#moveToPoint(goalX, goalY, this.speed * 0.55, 8, deltaTime);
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
    const leaderTransform = leader.getComponent(Transform2D);
    if (!leaderTransform) return;

    this.#moveToPoint(
      leaderTransform.x,
      leaderTransform.y,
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
    this.#moveToPoint(
      targetTransform.x,
      targetTransform.y,
      this.speed,
      this.stopDistance,
      deltaTime
    );

    if (distance <= this.stopDistance + 12 && typeof this.onTargetInRange === "function") {
      this.onTargetInRange(this.entity, target, distance, deltaTime);
    }
  }

  /**
   * @private
   */
  #findNearestByTags(tags, maxRadius) {
    const myTransform = this.entity.getComponent(Transform2D);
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

      const candidateTransform = candidate.getComponent(Transform2D);
      if (!candidateTransform) continue;

      const dist = Math.hypot(
        candidateTransform.x - myTransform.x,
        candidateTransform.y - myTransform.y
      );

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
  #moveToPoint(targetX, targetY, speed, stopDist, deltaTime) {
    const transform = this.entity.getComponent(Transform2D);
    if (!transform) return;

    const dx = targetX - transform.x;
    const dy = targetY - transform.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= stopDist || dist === 0) {
      this.#moveTowards(0, 0, 0, deltaTime, true);
      return;
    }

    this.#moveTowards(dx / dist, dy / dist, speed, deltaTime, false);
  }

  /**
   * @private
   */
  #moveTowards(dirX, dirY, speed, deltaTime, stop) {
    const transform = this.entity.getComponent(Transform2D);
    const velocity = this.entity.getComponent(Velocity2D);

    if (velocity) {
      if (stop) {
        velocity.vx *= 0.8;
        velocity.vy *= 0.8;
      } else {
        velocity.vx = dirX * speed;
        velocity.vy = dirY * speed;
      }
      return;
    }

    if (!stop && transform) {
      transform.x += dirX * speed * deltaTime;
      transform.y += dirY * speed * deltaTime;
    }
  }
}
