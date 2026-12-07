import { CHARACTER_DEFINITIONS } from "./characterDefinitions.js";

export class Character {

  #stats;

  constructor(id, type) {

   
    if(!Object.hasOwn(CHARACTER_DEFINITIONS, type)) 
      throw new Error(`Unknown character type: ${type}`);
     const definition = CHARACTER_DEFINITIONS[type];

    this.id = id;
    this.type = type;
    this.faction = definition.faction;
    this.level = 1;
    this.x = 0;
    this.y = 0;

    this.status = {
      attitude: "hostile",
      effects: [],
    };

    this.#stats = {
      ...structuredClone(definition.stats),
      hpCurrent: definition.stats.hpMax,
      manaCurrent: definition.stats.manaMax,
      movementCurrent: definition.stats.movementMax,
    };
  }

  #isInvalidAmount(input){
    return !Number.isFinite(input) || input < 0;
  }
  isAlive(){
    return this.#stats.hpCurrent > 0;
  }
  takeDamage(damage) {
  
    if(this.#isInvalidAmount(damage)) throw new Error("Invalid DAMAGE");
      if(!this.isAlive()) return;
    this.#stats.hpCurrent = Math.max(0, this.#stats.hpCurrent-damage);
   
  }
  heal(amount) {
    
    if(this.#isInvalidAmount(amount)) throw new Error("Invalid HEAL AMOUNT");
    if(!this.isAlive()) return;
    this.#stats.hpCurrent = Math.min(this.#stats.hpMax, this.#stats.hpCurrent + amount);
  }
  get hpCurrent() {
    return this.#stats.hpCurrent;
  }
  get hpMax() {
    return this.#stats.hpMax;
  }
}

