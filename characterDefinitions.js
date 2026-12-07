export const CHARACTER_DEFINITIONS = {
  player: {
    faction: "player",
    stats: {
      hpMax: 20,
      manaMax: 5,
      strength: 5,
      dexterity: 5,
      movementMax: 5,

      defence: {
        sharp: 0,
        blunt: 0,
        projectile: 0,
        magic: {
          earth: 0,
          water: 0,
          fire: 0,
          air: 0,
          death: 0,
        },
      },

      attack: {
        sharp: 0,
        blunt: 0,
        projectile: 0,
        magic: {
          earth: 0,
          water: 0,
          fire: 0,
          air: 0,
          death: 0,
        },
      },
    },
  },

  goblinWarrior: {
    faction: "goblins",
    stats: {
      hpMax: 20,
      manaMax: 0,
      strength: 5,
      dexterity: 7,
      movementMax: 4,

      defence: {
        sharp: 5,
        blunt: 5,
        projectile: 5,
        magic: {
          earth: 5,
          water: 0,
          fire: 0,
          air: 0,
          death: 0,
        },
      },

      attack: {
        sharp: 0,
        blunt: 10,
        projectile: 0,
        magic: {
          earth: 0,
          water: 0,
          fire: 0,
          air: 0,
          death: 0,
        },
      },
    },
  },

  skeleton: {
    faction: "undead",
    stats: {
      hpMax: 50,
      manaMax: 10,
      strength: 20,
      dexterity: 0,
      movementMax: 3,

      defence: {
        sharp: 20,
        blunt: 5,
        projectile: 50,
        magic: {
          earth: 10,
          water: 10,
          fire: 20,
          air: 20,
          death: 9999,
        },
      },

      attack: {
        sharp: 50,
        blunt: 0,
        projectile: 0,
        magic: {
          earth: 0,
          water: 0,
          fire: 0,
          air: 0,
          death: 10,
        },
      },
    },
  },
};