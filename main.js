import { Character } from "./character.js";
import { createXoshiro } from "./random.js";
import { generateDungeon } from "./dungeon.js";
import { generateDungeonEnemies, getEnemyAt } from "./encounters.js"

const game = document.getElementById("game");
const stepCount = document.getElementById("stepCountHUD");
const locationHUD = document.getElementById("locationHUD");
const healthHUD = document.getElementById("healthHUD");

let gameState = "playing";
let steps = 0;

// CREATE PLAYER
function createPlayer(x, y) {
  const character = new Character("AZOTH", "player");
  character.x = x;
  character.y = y;
  return character;
}

// COLLISION CHECK

const isWalkable = (map, x, y) => {
  if (x < 0 || x >= map[0].length || y < 0 || y >= map.length) return false;
  return map[y][x] !== "W";
};

const getWalkableNeighbours = (map, x, y) => {
  const neighbours = [
    { x: x, y: y - 1 },
    { x: x, y: y + 1 },
    { x: x - 1, y: y },
    { x: x + 1, y: y },
  ];
  return neighbours.filter((cell) => isWalkable(map, cell.x, cell.y));
};

function getFieldId(map, x, y) {
  return y * map[0].length + x;
}

const isExitReachable = (map, startX, startY) => {
  const queue = [];
  const visited = new Set();

  queue.push({ x: startX, y: startY });
  visited.add(getFieldId(map, startX, startY));

  while (queue.length !== 0) {
    if (map[queue[0].y][queue[0].x] === "E") return true;
    const current = queue.shift();
    const currentNeighbours = getWalkableNeighbours(map, current.x, current.y);
    currentNeighbours.forEach((neighbour) => {
      const neighbourId = getFieldId(map, neighbour.x, neighbour.y);
      if (!visited.has(neighbourId)) {
        visited.add(neighbourId);
        queue.push(neighbour);
      }
    });
  }
  return false;
};


// RENDER GAME

function render() {
  game.innerHTML = "";
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const tile = document.createElement("div");
      tile.classList.add("tile");

      switch (map[y][x]) {
        case "F":
          tile.classList.add("floor");
          break;
        case "W":
          tile.classList.add("wall");
          break;
        case "E":
          tile.classList.add("exit");
          break;
      }

      if (player.x === x && player.y === y) tile.classList.add("player");
      if(enemies.some(enemy => {
        return enemy.x === x && enemy.y === y;

      })){
        tile.classList.add("enemy");
      };
      game.appendChild(tile);
    }
  }
}

//RESET GAME
function resetGame() {
  steps = 0;
  player = createPlayer(startX, startY);
  gameState = "playing";
}

// EXIT CHECK
const checkExit = () => {
  return map[player.y][player.x] === "E";
};
function updateGame() {
  updateHud();
  if (checkExit()) {
    game.textContent = "YOU WIN MF!";
    gameState = "won";
    return;
  }

  render();
}

function updateHud() {
  stepCount.textContent = steps;
  locationHUD.textContent = `${player.x}, ${player.y}`;
  healthHUD.textContent = `${player.hpCurrent}, ${player.hpMax}`;
}

//CONTROLS AND MOVEMENT



function tryMovePlayer(dx, dy){
  const newX = player.x + dx;
  const newY = player.y + dy;

  if(!isWalkable(map, newX, newY)) return;

  const enemy = getEnemyAt(enemies, newX, newY);
  if(enemy){
    console.log(enemy);
    return;
  }

    player.x = newX;
    player.y = newY;
    steps++;

}

document.addEventListener("keydown", function (event) {
  if (event.key === "r") resetGame();
  if (gameState !== "playing") return;
  if (event.key === "w") {
   tryMovePlayer(0, -1);
  }
  if (event.key === "s") {
    tryMovePlayer(0 , 1);
  }
  if (event.key === "a") {
    tryMovePlayer(-1, 0);
  }
  if (event.key === "d") {
    tryMovePlayer(1,0);
  }
  updateGame();
});


const { map, rooms, roomCentres, startX, startY, seed } = generateDungeon();



const encounterRandom = createXoshiro(seed);
const enemies = generateDungeonEnemies(rooms, encounterRandom);
console.table(enemies);

console.log("Dungeon seed:", seed);

let player = createPlayer(startX, startY);

game.style.gridTemplateColumns = `repeat(${map[0].length}, 64px)`;
game.style.gridTemplateRows = `repeat(${map.length}, 64px)`;

updateHud();
render();

function testDeterminism(seed) {
  const dungeonA = JSON.stringify(generateDungeon(seed));
  const dungeonB = JSON.stringify(generateDungeon(seed));
  return dungeonA === dungeonB;
}

function testDungeonGenerator(iterations) {
  const result = {
    correct: 0,
    fail: 0,
    ratio: 0,
    roomDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    },
  };
  for (let i = 0; i < iterations; i++) {
    const { map, rooms, startX, startY } = generateDungeon();
    result.roomDistribution[rooms.length]++;
    if (isExitReachable(map, startX, startY)) {
      result.correct++;
    } else {
      result.fail++;
    }
  }
  result.ratio = result.correct / iterations;
  return result;
}


// console.log(testDungeonGenerator(1000));

//DEBUG

// function testCharacterTypes() {
//   const types = [
//     "goblinWarrior",
//     "skeleton",
//     "dragon",
//     "toString",
//     "goblinWarrior",
//   ];

//   types.forEach((type) => {
//     try {
//       const character = new Character(3, type);
//       console.log(character);
//     } catch (error) {
//       console.log(error.message);
//     }
//     console.log("Program continues");
//   });
// }

// const operations = [
//   { method: "takeDamage", amount: 5, expectedHp: 15, expectedError: false },
//   { method: "takeDamage", amount: -10, expectedHp: 15, expectedError: true },
//   { method: "takeDamage", amount: NaN, expectedHp: 15, expectedError: true },
//   { method: "heal", amount: -10, expectedHp: 15, expectedError: true },
//   { method: "heal", amount: "5", expectedHp: 15, expectedError: true },
//   { method: "heal", amount: Infinity, expectedHp: 15, expectedError: true },
//   { method: "heal", amount: 100, expectedHp: 20, expectedError: false },
//   { method: "takeDamage", amount: 100, expectedHp: 0, expectedError: false },
//   { method: "heal", amount: 10, expectedHp: 0, expectedError: false },
// ];

// const goblin = new Character(1, "goblinWarrior");

// operations.forEach((operation) => {
//   let errorOccurred = false;

//   try {
//     goblin[operation.method](operation.amount);
//   } catch (error) {
//     console.log(error.message);
//     errorOccurred = true;
//   }
//   console.log(goblin.hpCurrent);
//   const hpMatches = goblin.hpCurrent === operation.expectedHp;
//   const errorMatches = errorOccurred === operation.expectedError;

//   console.log(
//     operation.method,
//     operation.amount,
//     hpMatches && errorMatches ? "PASS" : "FAIL",
//   );
// });

// const encounterRandom = createXoshiro(seed);
// const encounter = generateEncounter(encounterRandom);

// // console.log(encounter);

// // placeEncounterWithFisherYates(encounter, rooms[1], encounterRandom);

// // console.table(encounter);

// const testRoom = {
//   x: 2,
//   y: 2,
//   width: 10,
//   height: 10
// };

// const testEncounter = [];
// for(let i = 0; i<100; i++){
//   const mob = new Character(`${i}`, "goblinWarrior");
//   testEncounter.push(mob);
// }

// try{
// placeEncounter(testEncounter, testRoom, encounterRandom);
// } catch(error){
//   console.log(error.message);
// }
// console.table(testEncounter);

// const positionChanged = testEncounter.some(element => {
//   return element.x !== 0 || element.y !== 0;
// })
// console.log(positionChanged);

// function benchmarkPlacement(placementFunction, monsters, room, random, iterations){
//   const start = performance.now();
//   for(let i=0; i<iterations; i++)
// {  placementFunction(monsters, room, random);}
//   const end = performance.now();
//  const duration = end - start;
//  return duration;
// }

// const spliceDuration = benchmarkPlacement(
//   placeEncounterWithSplice,
//   testEncounter,
//   testRoom,
//   createXoshiro(12345),
//   100000
// );

// const fisherYatesDuration = benchmarkPlacement(
//   placeEncounter,
//   testEncounter,
//   testRoom,
//   createXoshiro(12345),
//   100000
// );

// const setDuration = benchmarkPlacement(
//   placeEncounterWithSet,
//   testEncounter,
//   testRoom,
//   createXoshiro(12345),
//   100000
// );

// console.log(`${spliceDuration} - Splice`);
// console.log(`${fisherYatesDuration} - Fisher`);
// console.log(`${setDuration} - Set`);
