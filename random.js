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

export function createXoshiro(seed) {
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