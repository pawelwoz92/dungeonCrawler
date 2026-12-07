import { Character } from "./character.js";

const game = document.getElementById("game");
const stepCount = document.getElementById("stepCountHUD");
const locationHUD = document.getElementById("locationHUD");
const healthHUD = document.getElementById("healthHUD");

// ROOM GENERATION
function carveRoom(map, startX, startY, width, height) {
  for (let y = startY; y < startY + height; y++) {
    for (let x = startX; x < startX + width; x++) {
      map[y][x] = "F";
    }
  }
}

// MAP GENERATIoN
function generateMap() {
  const map = [];
  for (let y = 0; y < 15; y++) {
    const row = [];

    for (let x = 0; x < 20; x++) {
      row.push("W");
    }
    map.push(row);
  }

  return map;
}

// ROOM GENERATION
function generateRooms(map, random) {
  let roomCounter = 0;
  let tryCounter = 0;
  const rooms = [];

  do {
    const roomWidth = Math.floor(random() * 5) + 4; // 4 - 8
    const roomHeight = Math.floor(random() * 4) + 3; // 3-6
    const maxStartX = map[0].length - roomWidth;
    const maxStartY = map.length - roomHeight;
    const startX = Math.floor(random() * (maxStartX + 1));
    const startY = Math.floor(random() * (maxStartY + 1));

    if (!isOverlapping(map, startX, startY, roomWidth, roomHeight)) {
      carveRoom(map, startX, startY, roomWidth, roomHeight);
      roomCounter++;
      rooms.push({
        x: startX,
        y: startY,
        width: roomWidth,
        height: roomHeight,
      });
    }
    tryCounter++;

    if (tryCounter >= 50) break;
  } while (roomCounter < 5);
  return rooms;
}

function getRoomTiles(room) {
  const roomTiles = [];
  for (let y = room.y; y < room.y + room.height; y++) {
    for (let x = room.x; x < room.x + room.width; x++) {
      roomTiles.push({ x, y });
    }
  }
  return roomTiles;
}

function placeEncounterWithSplice(monsters, room, random) {
  const roomTiles = getRoomTiles(room);
  if (monsters.length > roomTiles.length) {
    throw new Error("Not enough tiles to place encounter!");
  }
  monsters.forEach((monster) => {
    const tileIndex = Math.floor(roomTiles.length * random());
    const monsterTile = roomTiles[tileIndex];
    monster.x = monsterTile.x;
    monster.y = monsterTile.y;
    roomTiles.splice(tileIndex, 1);
  });
}

function placeEncounterWithSet(monsters, room, random) {
  if (monsters.length > room.width * room.height) {
    throw new Error("Not enough tiles to place encounter!");
  }
  const occupiedTiles = new Set();

  monsters.forEach((monster) => {
      let randomX;
      let randomY;
      let key;
    do {
    
      randomX = Math.floor(random() * room.width) + room.x;
      randomY = Math.floor(random() * room.height) + room.y;
      key = `${randomX},${randomY}`;
    } while (occupiedTiles.has(key));

    monster.x = randomX;
    monster.y = randomY;
    occupiedTiles.add(key);
  });
}

function placeEncounter(monsters, room, random){
  const roomTiles = getRoomTiles(room);
  if(roomTiles.length < monsters.length) throw new Error("Room is not big enough for this encounter pack!"); 
  let remaining = roomTiles.length;
  monsters.forEach((monster)=>{
    const monsterTileIndex = Math.floor(random() * remaining); // tutaj nei daje +1 bo indexy zaczynaja sie od 0 wiec zakres od 0 nam pasuje
    monster.x = roomTiles[monsterTileIndex].x;
    monster.y = roomTiles[monsterTileIndex].y;
    [roomTiles[monsterTileIndex], roomTiles[remaining-1]] = [roomTiles[remaining-1], roomTiles[monsterTileIndex]];
    remaining--;
  })
}

function createRandom(seed) {
  let state = seed;
  function random() {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  }
  return random;
}

function expandSeed(seed) {
  const random = createRandom(seed);
  const state = [];

  for (let i = 0; i < 4; i++) {
    state.push(random() * 2 ** 32);
  }

  return state;
}

function createXoshiro(seed) {
  const s = new Uint32Array(expandSeed(seed));

  function random() {
    const result = (rotateLeft(s[0] + s[3], 7) + s[0]) >>> 0;
    const t = (s[1] << 9) >>> 0;

    s[2] ^= s[0];
    s[3] ^= s[1];
    s[1] ^= s[2];
    s[0] ^= s[3];

    s[2] ^= t;
    s[3] = rotateLeft(s[3], 11);

    return result / 2 ** 32;
  }

  return random;
}

function rotateLeft(number, shift) {
  const left = number << shift;
  const right = number >>> (32 - shift);
  return (left | right) >>> 0;
}

// CALCULATING CORRIDORS - CONNECTING ROOM CENTRES
function calculateCentres(rooms) {
  const roomCentres = [];
  rooms.forEach((room) => {
    const center = {
      centerX: Math.floor(room.x + room.width / 2),
      centerY: Math.floor(room.y + room.height / 2),
    };
    roomCentres.push(center);
  });

  return roomCentres;
}

function drawCorridors(map, roomCentres) {
  for (let i = 0; i < roomCentres.length - 1; i++) {
    const xA = roomCentres[i].centerX;
    const xB = roomCentres[i + 1].centerX;
    const yA = roomCentres[i].centerY;
    const yB = roomCentres[i + 1].centerY;
    const minX = Math.min(xA, xB);
    const maxX = Math.max(xA, xB);
    const minY = Math.min(yA, yB);
    const maxY = Math.max(yA, yB);

    for (let x = minX; x <= maxX; x++) {
      map[yA][x] = "F";
    }

    for (let y = minY; y <= maxY; y++) {
      map[y][xB] = "F";
    }
  }
}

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

function getEnemyAt(enemies, x, y) {
  return enemies.find(enemy => {
    return enemy.x === x && enemy.y === y
    })};

// OVERLAPPING CHECK
function isOverlapping(map, startX, startY, roomWidth, roomHeight) {
  const minY = Math.max(0, startY - 1);
  const maxY = Math.min(map.length - 1, startY + roomHeight);

  const minX = Math.max(0, startX - 1);
  const maxX = Math.min(map[0].length - 1, startX + roomWidth);

  let overlapFound = false;

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (map[y][x] === "F") {
        overlapFound = true;
      }
    }
  }
  return overlapFound;
}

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

const generateDungeon = (seed = Math.floor(Math.random() * 2 ** 32)) => {
  validateSeed(seed);

  const map = generateMap();
  const random = createXoshiro(seed);
  const rooms = generateRooms(map, random);
  const roomCentres = calculateCentres(rooms);
  drawCorridors(map, roomCentres);
  map[roomCentres[roomCentres.length - 1].centerY][
    roomCentres[roomCentres.length - 1].centerX
  ] = "E";
  return {
    map,
    rooms,
    roomCentres,
    startX: roomCentres[0].centerX,
    startY: roomCentres[0].centerY,
    seed,
  };
};

const { map, rooms, roomCentres, startX, startY, seed } = generateDungeon();

function generateEncounter(random, startId = 0) {
  const howManyMonsters = Math.floor(random() * 3) + 1;
  const monsters = [];
  for (let i = 0; i < howManyMonsters; i++) {
    const monster = new Character(`${startId+i}`, "goblinWarrior");
    monsters.push(monster);
  }
  return monsters;
}

function generateDungeonEnemies(rooms, random) {
  const enemies = [];
  for(let i = 1; i < rooms.length - 1; i++){
    const enemiesEncounter = generateEncounter(random, enemies.length);
    placeEncounter(enemiesEncounter, rooms[i], random);
    enemies.push(...enemiesEncounter);
  }
  return enemies;
}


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

function validateSeed(seed) {
  const isValid = Number.isInteger(seed) && seed >= 0 && seed < 2 ** 32;
  if (!isValid) throw new Error("Seed must be an unsigned 32-bit integer");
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
