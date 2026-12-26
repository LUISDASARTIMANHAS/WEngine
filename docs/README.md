# Documentação da WEngine

Bem-vindo à documentação oficial da **WEngine** (v0.0.3), um motor de jogos 2D (Canvas) e 3D (WebGL nativo) para navegador, desenvolvido em JavaScript puro com ES Modules e sem dependências externas.

## Índice

| Documento | Descrição |
| --- | --- |
| [Arquitetura](arquitetura.md) | Visão geral da arquitetura ECS, loop principal da engine, separação de módulos (`2d/` vs `3d/` vs legado) e mapa completo do repositório. |
| [Core & ECS](core-ecs.md) | Referência de `Engine`, `Entity`, `Scene`, `Component`, `EntityFactory`, `InputSystem`, `Time` e `Logger`. |
| [Módulo 2D](modulo-2d.md) | Componentes, sistemas, câmera, minimapa, gameplay (vida, dano, armas, projéteis) e IA em `engine/2d/` e módulos base. |
| [Módulo 3D (WebGL)](modulo-3d.md) | Renderização WebGL nativa, iluminação Blinn-Phong, primitivas `Mesh3D`, `Material3D`, física (`PhysicsSystem3D` / `Velocity3D`), colisão, `Camera3D`, `OrbitControls3D`, `Raycaster3D`, partículas, skybox e `OBJLoader3D`. |
| [Demos e Guias](demos-e-guias.md) | Como executar as demos localmente, criar novas cenas 2D/3D, registrar builders personalizados e resolver problemas comuns. |
| [ErrorDisplaySystem](error-display-system.md) | Painel visual de captura de erros em tempo real, integração com `Logger` e boas práticas de debugging. |

## Links rápidos

- Repositório: <https://github.com/LUISDASARTIMANHAS/WEngine>
- Playground online: <https://luisdasartimanhas.github.io/WEngine/>
- Demo 2D: <https://luisdasartimanhas.github.io/WEngine/gameDemo/>
- Demo 3D: <https://luisdasartimanhas.github.io/WEngine/game3D/>
- Guia para agentes de IA: [`../AGENTS.md`](../AGENTS.md)
