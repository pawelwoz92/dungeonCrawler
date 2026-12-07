import { Character } from "./character.js";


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

export function getEnemyAt(enemies, x, y) {
  return enemies.find(enemy => {
    return enemy.x === x && enemy.y === y
    })};

function generateEncounter(random, startId = 0) {
  const howManyMonsters = Math.floor(random() * 3) + 1;
  const monsters = [];
  for (let i = 0; i < howManyMonsters; i++) {
    const monster = new Character(`${startId+i}`, "goblinWarrior");
    monsters.push(monster);
  }
  return monsters;
}

export function generateDungeonEnemies(rooms, random) {
  const enemies = [];
  for(let i = 1; i < rooms.length - 1; i++){
    const enemiesEncounter = generateEncounter(random, enemies.length);
    placeEncounter(enemiesEncounter, rooms[i], random);
    enemies.push(...enemiesEncounter);
  }
  return enemies;
}
