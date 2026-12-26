import { Scene, Entity, Transform3D, Mesh3D, Light3D, Material3D, Skybox3D, ParticleSystem3D, Rotator3D, Floating3D, Collider3D, Health, Team, Weapon, KeyboardShooter3D } from "../../engine/init.js";

/**
 * Cena de Teste 3D WebGL para a WEngine demonstrando o novo ecossistema 3D.
 */
export class TestScene3D extends Scene {
  constructor() {
    super("TestScene3D");
  }

  start() {
    const factory = this.engine.entityFactory;

    // 1. Skybox 3D
    const skyboxEntity = new Entity("Skybox");
    skyboxEntity.add(new Skybox3D({
      topColor: [0.12, 0.18, 0.35, 1.0],
      bottomColor: [0.05, 0.05, 0.1, 1.0],
      size: 3000,
    }));
    this.addEntity(skyboxEntity);

    // 2. Luz Direcional do Sol + Luz Pontual Dinâmica
    const light = factory.create("light3d", {
      name: "SunLight",
      direction: [-0.6, -1.0, -0.4],
      color: [1.0, 0.95, 0.85],
      intensity: 1.2,
    });
    this.addEntity(light);

    // Luz Pontual brilhante no centro
    const pointLight = new Entity("PointLightCenter");
    pointLight.add(new Transform3D(0, 3, 0));
    pointLight.add(new Light3D({
      type: "point",
      color: [0.2, 0.8, 1.0],
      intensity: 2.0,
      range: 25,
    }));
    this.addEntity(pointLight);

    // 3. Chão 3D com Textura de Grama
    const ground = new Entity("GrassGround");
    ground.add(new Transform3D(0, 0, 0));
    ground.add(Mesh3D.createPlane(50, 50, [1.0, 1.0, 1.0, 1.0]));
    ground.add(Material3D.createGrass({
      texture: Material3D.createGrassTexture(512, "#2f6a2b", "#4e8a3f"),
      doubleSided: true,
    }));
    ground.add(new Collider3D({ width: 50, height: 0.1, depth: 50, isStatic: true }));
    this.addEntity(ground);

    // 3.1 Amostra dos 6 materiais padrão da engine (com colisão e física integradas)
    const blockSpecs = [
      { type: "terra", name: "Bloco_Terra", x: -7.5, y: 0.9, z: -6 },
      { type: "areia", name: "Bloco_Areia", x: -4.5, y: 0.9, z: -6 },
      { type: "grama", name: "Bloco_Grama", x: -1.5, y: 0.9, z: -6 },
      { type: "rocha", name: "Bloco_Rocha", x: 1.5, y: 0.9, z: -6 },
    ];

    for (const spec of blockSpecs) {
      this.addEntity(factory.create(spec.type, {
        name: spec.name,
        x: spec.x,
        y: spec.y,
        z: spec.z,
        size: 1.8,
      }));
    }

    // Bloco dinâmico de rocha caindo sobre o bloco de rocha estático (testa gravidade + rebote)
    this.addEntity(factory.create("rocha", {
      name: "Rocha_Dinamica",
      x: 1.5,
      y: 6.5,
      z: -6,
      size: 1.1,
      isStatic: false,
    }));

    // Volume de água com empuxo/arrasto de fluido + bloco de madeira (árvore) flutuando
    this.addEntity(factory.create("agua", {
      name: "Lago_Agua",
      x: 5.5,
      y: 0.45,
      z: -6,
      width: 4.0,
      height: 0.9,
      depth: 4.0,
    }));

    this.addEntity(factory.create("terra", {
      name: "Tronco_Flutuante",
      x: 5.5,
      y: 3.2,
      z: -6,
      size: 0.9,
      isStatic: false,
      materialOverrides: Material3D.createTree(),
    }));

    // Árvore completa padrão da engine (tronco com colisão + copa sincronizada)
    this.addEntity(factory.create("arvore", {
      name: "Arvore_Padrao",
      x: 10.5,
      y: 0,
      z: -6,
      scene: this,
    }));

    // 3.2 Terreno procedural automático de 1024x1024 usando os 6 materiais padrão
    // (parâmetros obrigatórios x, y >= 128; heightmap fixo em [-272, 0, 272])
    const terrainEntities = this.generateTerrain({
      x: 1024,
      y: 1024,
      blockSize: 32,
      noiseScale: 0.12,
      treeChance: 0.1,
      seed: 108,
      origin: { x: 0, y: 0, z: -542 },
    });

    // Encontra um bloco de terreno firme (>= 0, preferencialmente >= 16) próximo ao centro do mapa para spawn
    let spawnX = 16;
    let spawnZ = -526;
    let spawnGroundY = -272;
    let bestScore = Infinity;

    for (const ent of terrainEntities) {
      if (!ent.name.startsWith("Terrain_grama_") && !ent.name.startsWith("Terrain_areia_") && !ent.name.startsWith("Terrain_rocha_")) {
        continue;
      }
      const tr = ent.getComponent(Transform3D);
      const col = ent.getComponent(Collider3D);
      if (!tr || !col || col.isTrigger) continue;
      const b = col.getBounds(tr);
      if (b.max.y < 16) continue;
      const dist = Math.hypot(tr.position.x - 0, tr.position.z - (-542));
      if (dist < bestScore) {
        bestScore = dist;
        spawnX = tr.position.x;
        spawnZ = tr.position.z;
        spawnGroundY = b.max.y;
      }
    }

    if (spawnGroundY === -272) {
      spawnGroundY = 16;
    }

    // 4. Jogador 3D, Aliado (com IA) e Inimigos (sem IA e com IA) dentro do mapa
    const player = factory.create("player3d", {
      name: "Player3D",
      x: spawnX,
      y: spawnGroundY + 1.0,
      z: spawnZ,
      color: [0.95, 0.25, 0.35, 1.0],
    });
    player
      .add(new Health(100))
      .add(new Team("player"))
      .add(new Weapon({ damage: 25, fireRate: 0.25, projectileSpeed: 36 }))
      .add(new KeyboardShooter3D({ fireKeys: ["f", "keyf", "enter"] }));
    this.addEntity(player);

    this.addEntity(
      factory.create("aliado3d", {
        name: "Aliado3D_Padrao",
        x: spawnX + 3,
        y: spawnGroundY + 1.0,
        z: spawnZ + 2,
      })
        .add(new Health(80))
        .add(new Team("player"))
    );

    this.addEntity(
      factory.create("inimigo3d", {
        name: "Enemy3D_SemIA",
        x: spawnX - 5,
        y: spawnGroundY + 1.0,
        z: spawnZ - 3,
      })
        .add(new Health(50))
        .add(new Team("enemy"))
    );

    this.addEntity(
      factory.create("inimigo_ia3d", {
        name: "Enemy3D_ComIA",
        x: spawnX + 6,
        y: spawnGroundY + 1.0,
        z: spawnZ - 4,
      })
        .add(new Health(60))
        .add(new Team("enemy"))
    );

    // 4.1 Amostra das 6 formas geométricas padrão 3D (com colisão e física)
    const standardShapes3D = [
      { type: "cubo3d", x: -7.5, y: 2.5, z: 3 },
      { type: "triangulo3d", x: -5.0, y: 2.5, z: 3 },
      { type: "circulo3d", x: -2.5, y: 2.5, z: 3 },
      { type: "prisma3d", x: 0.0, y: 2.5, z: 1.5 },
      { type: "paralelepipedo3d", x: 3.0, y: 2.5, z: 1.5 },
      { type: "cilindro3d", x: 6.5, y: 2.5, z: 1.5 },
    ];

    for (const spec of standardShapes3D) {
      this.addEntity(factory.create(spec.type, {
        x: spec.x,
        y: spec.y,
        z: spec.z,
      }));
    }

    if (this.engine?.camera3D) {
      this.engine.camera3D.far = 3000;
      this.engine.camera3D.targetEntity = player;
    }

    // 5. Novas Primitivas 3D: Esferas, Cilindros, Torus e Cubos
    const shapes = [
      () => Mesh3D.createSphere(1.0, 20, 20, [0.2, 0.8, 0.4, 1.0]),
      () => Mesh3D.createCylinder(0.8, 2.0, 20, [0.9, 0.3, 0.3, 1.0]),
      () => Mesh3D.createTorus(1.0, 0.35, 16, 24, [0.9, 0.8, 0.1, 1.0]),
      () => Mesh3D.createCube(1.5, [0.3, 0.6, 0.95, 1.0]),
    ];

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const radius = 9 + (i % 3) * 3;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const obj = new Entity(`Shape_${i}`);
      obj.add(new Transform3D(x, 1.2, z));
      obj.add(shapes[i % shapes.length]());
      obj.add(new Collider3D({ width: 1.5, height: 1.5, depth: 1.5, isStatic: true }));

      obj.add(new Material3D({
        specular: [0.9, 0.9, 0.9],
        shininess: 64,
      }));

      if (i % 2 === 0) {
        obj.add(new Rotator3D(0.4, 1.2, 0.3));
        obj.add(new Floating3D(0.5, 2.0));
      } else {
        obj.add(new Rotator3D(0, 0.9, 0));
      }

      this.addEntity(obj);
    }

    // 6. Emissor de Partículas 3D (Efeito de Brilho / Partículas)
    const particleEntity = new Entity("ParticleFX");
    const ps = new ParticleSystem3D({
      maxParticles: 150,
      startColor: [0.2, 0.9, 1.0, 1.0],
      endColor: [0.8, 0.2, 1.0, 0.0],
      particleSize: 0.35,
      speed: 4.0,
    });
    particleEntity.add(ps);
    this.addEntity(particleEntity);
  }
}
