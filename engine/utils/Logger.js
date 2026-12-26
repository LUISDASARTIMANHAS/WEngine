/**
 * Logger central da WEngine com controle granular por categoria e nível.
 */
export class Logger {
  /**
   * @param {LoggerOptions} [options={}]
   */
  constructor(options = {}) {
    /**
     * Ativa ou desativa todos os logs.
     * @type {boolean}
     */
    this.enabled = options.enabled ?? true;

    /**
     * Ativa ou desativa logs de debug.
     * @type {boolean}
     */
    this.debugEnabled = options.debugEnabled ?? true;

    /**
     * Prefixo padrão.
     * @type {string}
     */
    this.prefix = options.prefix ?? "WEngine";

    /**
     * Categorias permitidas (whitelist).
     * Se vazio, aceita todas exceto as presentes em `disabledCategories`.
     * @type {Set<string>}
     */
    this.allowedCategories = new Set(options.allowedCategories ?? []);

    /**
     * Categorias desativadas (blacklist).
     * Tem prioridade sobre `allowedCategories`.
     * @type {Set<string>}
     */
    this.disabledCategories = new Set(options.disabledCategories ?? []);

    /**
     * Controle por nível de log.
     * @type {{info:boolean, warn:boolean, error:boolean, debug:boolean}}
     */
    this.levels = {
      info: options.levels?.info ?? true,
      warn: options.levels?.warn ?? true,
      error: options.levels?.error ?? true,
      debug: options.levels?.debug ?? true,
    };

    /**
     * Categorias conhecidas registradas automaticamente ou pré-configuradas.
     * @type {Set<string>}
     */
    this.knownCategories = new Set([
      "engine",
      "scene",
      "entity",
      "factory",
      "collision",
      "physics",
      "input",
      "ai",
      "render",
      ...(options.allowedCategories ?? []),
      ...(options.disabledCategories ?? []),
    ]);

    /**
     * Chaves de throttle.
     * @type {Map<string, number>}
     */
    this.throttleMap = new Map();

    /**
     * Callback opcional para eventos de log.
     * @type {(entry: object) => void|null}
     */
    this.onLog = null;

    /**
     * Callback opcional disparado quando uma nova categoria ou estado muda.
     * @type {(() => void)|null}
     */
    this.onConfigChange = null;
  }

  /**
   * Emite um evento de log opcional.
   * @param {object} entry
   */
  emitLog(entry) {
    if (typeof this.onLog === "function") {
      try {
        this.onLog(entry);
      } catch (e) {
        console.warn("Logger onLog callback failed:", e);
      }
    }
  }

  /**
   * Registra uma categoria na lista de categorias conhecidas.
   * @param {string} category
   * @returns {void}
   */
  registerCategory(category) {
    if (!category || this.knownCategories.has(category)) return;
    this.knownCategories.add(category);
    this.onConfigChange?.();
  }

  /**
   * Verifica se pode logar a categoria e o nível.
   * @param {string} category
   * @param {"info"|"warn"|"error"|"debug"|null} [level=null]
   * @returns {boolean}
   */
  shouldLog(category, level = null) {
    this.registerCategory(category);
    if (!this.enabled) return false;
    if (level && !this.isLevelEnabled(level)) return false;
    if (this.disabledCategories.has(category)) return false;
    if (this.allowedCategories.size === 0) return true;
    return this.allowedCategories.has(category);
  }

  /**
   * Monta prefixo visual.
   * @param {string} level
   * @param {string} category
   * @returns {string}
   */
  formatPrefix(level, category) {
    return `[${this.prefix}][${level.toUpperCase()}][${category}]`;
  }

  /**
   * Log informativo.
   * @param {string} category
   * @param {string} message
   * @param {...any} details
   * @returns {void}
   */
  info(category, message, ...details) {
    if (!this.shouldLog(category, "info")) return;
    console.info(this.formatPrefix("info", category), message, ...details);
    this.emitLog({
      type: "info",
      category,
      message,
      details,
      timestamp: Date.now(),
    });
  }

  /**
   * Log de aviso.
   * @param {string} category
   * @param {string} message
   * @param {...any} details
   * @returns {void}
   */
  warn(category, message, ...details) {
    if (!this.shouldLog(category, "warn")) return;
    console.warn(this.formatPrefix("warn", category), message, ...details);
    this.emitLog({
      type: "warning",
      category,
      message,
      details,
      timestamp: Date.now(),
    });
  }

  /**
   * Log de erro.
   * @param {string} category
   * @param {string} message
   * @param {...any} details
   * @returns {void}
   */
  error(category, message, ...details) {
    if (!this.shouldLog(category, "error")) return;
    console.error(this.formatPrefix("error", category), message, ...details);
    this.emitLog({
      type: "error",
      category,
      message,
      details,
      timestamp: Date.now(),
    });
  }

  /**
   * Log de depuração.
   * @param {string} category
   * @param {string} message
   * @param {...any} details
   * @returns {void}
   */
  debug(category, message, ...details) {
    if (!this.debugEnabled) return;
    if (!this.shouldLog(category, "debug")) return;
    console.debug(this.formatPrefix("debug", category), message, ...details);
    this.emitLog({
      type: "debug",
      category,
      message,
      details,
      timestamp: Date.now(),
    });
  }

  /**
   * Log de debug com limitação por intervalo.
   * @param {string} key
   * @param {number} intervalMs
   * @param {string} category
   * @param {string} message
   * @param {...any} details
   * @returns {void}
   */
  debugThrottle(key, intervalMs, category, message, ...details) {
    if (!this.debugEnabled) return;
    if (!this.shouldLog(category, "debug")) return;

    const now = performance.now();
    const lastTime = this.throttleMap.get(key) ?? 0;

    if (now - lastTime < intervalMs) {
      return;
    }

    this.throttleMap.set(key, now);
    console.debug(this.formatPrefix("debug", category), message, ...details);
    this.emitLog({
      type: "debug",
      category,
      message,
      details,
      timestamp: Date.now(),
    });
  }

  /**
   * Ativa ou desativa o logger globalmente.
   * @param {boolean} enabled
   * @returns {void}
   */
  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    this.onConfigChange?.();
  }

  /**
   * Ativa ou desativa logs de debug.
   * @param {boolean} enabled
   * @returns {void}
   */
  setDebugEnabled(enabled) {
    this.debugEnabled = Boolean(enabled);
    this.levels.debug = this.debugEnabled;
    this.onConfigChange?.();
  }

  /**
   * Ativa ou desativa um nível específico de log (`info`, `warn`, `error`, `debug`).
   * @param {"info"|"warn"|"error"|"debug"} level
   * @param {boolean} enabled
   * @returns {void}
   */
  setLevelEnabled(level, enabled) {
    if (!(level in this.levels)) return;
    this.levels[level] = Boolean(enabled);
    if (level === "debug") {
      this.debugEnabled = Boolean(enabled);
    }
    this.onConfigChange?.();
  }

  /**
   * Verifica se um nível está habilitado.
   * @param {"info"|"warn"|"error"|"debug"} level
   * @returns {boolean}
   */
  isLevelEnabled(level) {
    if (level === "debug" && !this.debugEnabled) return false;
    return this.levels[level] ?? true;
  }

  /**
   * Desativa uma categoria específica (ex: `"collision"`).
   * @param {string} category
   * @returns {void}
   */
  disableCategory(category) {
    this.registerCategory(category);
    this.disabledCategories.add(category);
    this.onConfigChange?.();
  }

  /**
   * Reativa uma categoria específica.
   * @param {string} category
   * @returns {void}
   */
  enableCategory(category) {
    this.registerCategory(category);
    this.disabledCategories.delete(category);
    if (this.allowedCategories.size > 0) {
      this.allowedCategories.add(category);
    }
    this.onConfigChange?.();
  }

  /**
   * Define explicitamente se uma categoria está ativa.
   * @param {string} category
   * @param {boolean} enabled
   * @returns {void}
   */
  setCategoryEnabled(category, enabled) {
    if (enabled) {
      this.enableCategory(category);
    } else {
      this.disableCategory(category);
    }
  }

  /**
   * Alterna o estado ativo/inativo de uma categoria.
   * @param {string} category
   * @returns {boolean} Novo estado da categoria
   */
  toggleCategory(category) {
    const next = !this.isCategoryEnabled(category);
    this.setCategoryEnabled(category, next);
    return next;
  }

  /**
   * Verifica se uma categoria está ativa.
   * @param {string} category
   * @returns {boolean}
   */
  isCategoryEnabled(category) {
    if (!this.enabled) return false;
    if (this.disabledCategories.has(category)) return false;
    if (this.allowedCategories.size > 0 && !this.allowedCategories.has(category)) return false;
    return true;
  }

  /**
   * Define a lista de categorias desativadas (blacklist).
   * @param {string[]} categories
   * @returns {void}
   */
  setDisabledCategories(categories) {
    this.disabledCategories = new Set(categories);
    for (const c of categories) this.registerCategory(c);
    this.onConfigChange?.();
  }

  /**
   * Define as categorias permitidas (whitelist).
   * @param {string[]} categories
   * @returns {void}
   */
  setAllowedCategories(categories) {
    this.allowedCategories = new Set(categories);
    for (const c of categories) this.registerCategory(c);
    this.onConfigChange?.();
  }

  /**
   * Limpa os filtros de categorias (whitelist e blacklist).
   * @returns {void}
   */
  clearCategories() {
    this.allowedCategories.clear();
    this.disabledCategories.clear();
    this.onConfigChange?.();
  }

  /**
   * Retorna todas as categorias conhecidas em ordem alfabética.
   * @returns {string[]}
   */
  getCategories() {
    return Array.from(this.knownCategories).sort();
  }

  /**
   * Retorna um mapa `{ categoria: boolean }` com o estado atual de cada categoria.
   * @returns {Record<string, boolean>}
   */
  getCategoryStates() {
    const result = {};
    for (const category of this.getCategories()) {
      result[category] = this.isCategoryEnabled(category);
    }
    return result;
  }
}

/**
 * @typedef {Object} LoggerOptions
 * @property {boolean} [enabled]
 * @property {boolean} [debugEnabled]
 * @property {string} [prefix]
 * @property {string[]} [allowedCategories]
 * @property {string[]} [disabledCategories]
 * @property {{info?:boolean, warn?:boolean, error?:boolean, debug?:boolean}} [levels]
 */
