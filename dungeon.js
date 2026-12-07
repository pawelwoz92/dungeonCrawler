import { createXoshiro } from "./random.js";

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

function validateSeed(seed) {
  const isValid = Number.isInteger(seed) && seed >= 0 && seed < 2 ** 32;
  if (!isValid) throw new Error("Seed must be an unsigned 32-bit integer");
}


export const generateDungeon = (seed = Math.floor(Math.random() * 2 ** 32)) => {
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