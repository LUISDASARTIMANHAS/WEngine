# ErrorDisplaySystem — Sistema de Exibição de Erros

O `ErrorDisplaySystem` (`engine/systems/ErrorDisplaySystem.js`) é um sistema nativo da WEngine que captura e exibe erros e logs em tempo real em um painel visual sobreposto à página.

> Esta documentação consolida e atualiza o guia originalmente em `engine/ERROR_DISPLAY_SYSTEM.md`.

## Recursos

- **Captura automática** de erros globais não tratados e promessas rejeitadas.
- **Integração com `Logger`**: o construtor de `Engine` conecta `this.logger.onLog` ao método `this.errorDisplaySystem.addLog(entry)`.
- **Painel visual** no canto inferior direito com borda vermelha (`#ff4444`), fundo escuro, timestamps e stack traces.
- **Limite configurável** de erros armazenados (`maxErrors`, padrão `10`).
- **Botão Clear** para limpar manualmente os registros exibidos.

## Como usar

### 1. Inicialização automática

Ao instanciar `Engine`, o `ErrorDisplaySystem` já é criado e ativado automaticamente:

```js
const canvas = document.getElementById("gameCanvas");
const engine = new Engine(canvas, { mode: "3d" });
```

### 2. Exibir erros manualmente via `Engine`

```js
// Formato básico
engine.displayError("Algo deu errado!");

// Com origem
engine.displayError("Erro ao carregar textura", "TextureLoader.js:42");

// Com stack trace completo
try {
  riskyOperation();
} catch (error) {
  engine.displayError(error.message, "MyScript.js:50", error.stack);
}
```

### 3. Acesso direto ao sistema

```js
const errorSystem = engine.getErrorDisplaySystem();

errorSystem.addError("Erro crítico!", "Module:Line");
errorSystem.maxErrors = 20;

const count = errorSystem.getErrorCount();
const allErrors = errorSystem.getAllErrors();

errorSystem.clearErrors();
errorSystem.destroy(); // remove o painel do DOM
```

## Boas práticas

1. Escreva mensagens descritivas explicando o contexto da falha.
2. Sempre informe `arquivo:linha` no parâmetro `source`.
3. Use `try/catch` em carregamento de assets, parsers (ex.: `OBJLoader3D`) e criação dinâmica de entidades.
4. Valide entradas antes de modificar componentes críticos.
