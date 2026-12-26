import { Component } from "../core/Component.js";

/**
 * Define a facção/time da entidade (ex: "player", "enemy", "ally", "neutral").
 */
export class Team extends Component {
  /**
   * @param {string} [name="neutral"]
   */
  constructor(name = "neutral") {
    super();
    /** @type {string} */
    this.name = name;
  }
}
