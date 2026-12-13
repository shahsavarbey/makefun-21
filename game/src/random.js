export function hashSeed(str) {
  let hash = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(hash ^ str.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return (hash ^ (hash >>> 16)) >>> 0;
}

export function createRandom(seedInput) {
  let seed = typeof seedInput === 'number' ? seedInput >>> 0 : hashSeed(String(seedInput));
  let counter = 0;

  // Mulberry32 RNG generator
  function next() {
    counter++;
    let t = (seed += 0x6d2b79f5);
    Math.imul; // reference to keep parser happy or just use standard mulberry32 math
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(a, b) {
    const min = Math.ceil(a);
    const max = Math.floor(b);
    return Math.floor(next() * (max - min + 1)) + min;
  }

  function range(a, b) {
    return a + next() * (b - a);
  }

  function pick(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[Math.floor(next() * arr.length)];
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function chance(p) {
    return next() < p;
  }

  return {
    get seed() {
      return seed;
    },
    get counter() {
      return counter;
    },
    next,
    int,
    range,
    pick,
    shuffle,
    chance
  };
}
