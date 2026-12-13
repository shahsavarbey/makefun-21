import { PHASES, SEASONS, WEATHERS, clamp } from './config.js';
import { LAKES, SPECIES, SPECIES_BY_ID, RODS, BAITS, BOATS, QUESTS, pickSpecies, rollWeight, valueFor } from './data.js';
import { createRandom } from './random.js';

export function newGame(seed = 'sunspill-default') {
  const rng = createRandom(seed);
  return {
    screen: 'title', // 'title'|'lake'|'shop'|'log'|'summary'
    seed,
    rng,
    animT: 0,
    mouse: { x: 0, y: 0 },
    day: 1,
    lakeIdx: 0,
    seasonIdx: 0,
    phaseIdx: 2, // noon
    weatherIdx: 0,
    coins: 60,
    castsLeft: 14,
    castsToday: 0,
    catches: 0,
    catchesToday: 0,
    totalWeight: 0,
    bestWeight: 0,
    bestName: '',
    coinsEarned: 0,
    rodIdx: 0,
    baitIdx: 0,
    boatIdx: 0,
    ownedRods: [true, false, false, false, false, false],
    ownedBaits: [true, false, false, false, false, false, false, false],
    ownedBoats: [true, false, false, false, false],
    unlockedLakes: [true, false, false, false, false, false, false, false],
    visitedLakes: { 0: true },
    log: [], // entries {speciesId, name, weight, value, rarity, color, accent, pattern, shape, lakeName, phaseName, day, sold}
    collection: {}, // speciesId -> count
    questState: {}, // questId -> {progress, done}
    mode: 'ready', // 'ready'|'charging'|'waiting'|'bite'|'fight'|'caught'|'escaped'
    castPower: 0,
    castDir: 1,
    bobber: { x: 560, y: 470 },
    biteTimer: 0,
    biteWindow: 0,
    fish: null,
    tension: 0,
    reelProgress: 0,
    fishStamina: 100,
    surgeT: 0,
    snapT: 0,
    caughtT: 0,
    message: '',
    banner: '',
    shopTab: 'rods',
    particles: [],
    floaters: [],
    lastCatch: null,
    daySummary: null
  };
}

export function currentLake(game) {
  return LAKES[game.lakeIdx] || LAKES[0];
}

export function currentPhase(game) {
  return PHASES[game.phaseIdx] || PHASES[2];
}

export function currentSeason(game) {
  return SEASONS[game.seasonIdx] || SEASONS[0];
}

export function currentWeather(game) {
  return WEATHERS[game.weatherIdx] || WEATHERS[0];
}

export function rodOf(game) {
  return RODS[game.rodIdx] || RODS[0];
}

export function baitOf(game) {
  return BAITS[game.baitIdx] || BAITS[0];
}

export function boatOf(game) {
  return BOATS[game.boatIdx] || BOATS[0];
}

export function logWorth(game) {
  if (!game || !game.log) return 0;
  return game.log.reduce((sum, entry) => sum + (entry.sold ? 0 : (entry.value || 0)), 0);
}

export function collectionCount(game) {
  if (!game || !game.collection) return 0;
  return Object.keys(game.collection).length;
}

export function addFloater(game, x, y, text, color = '#ffc21f') {
  if (!game) return;
  if (!game.floaters) game.floaters = [];
  game.floaters.push({ x, y, text, color, t: 1.2 });
}

export function burst(game, x, y, color = '#ffc21f', n = 16) {
  if (!game) return;
  if (!game.particles) game.particles = [];
  for (let i = 0; i < n; i++) {
    const angle = game.rng.range(0, Math.PI * 2);
    const speed = game.rng.range(40, 180);
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      color,
      t: game.rng.range(0.6, 1.2),
      size: game.rng.range(3, 7)
    });
  }
}

export function startCharge(game) {
  if (!game) return;
  if (game.mode === 'ready' && game.castsLeft > 0) {
    game.mode = 'charging';
    game.castPower = 0;
    game.castDir = 1;
    game.message = 'Hold space or click to set casting power...';
  } else if (game.castsLeft <= 0) {
    game.message = 'No casts left today! End the day to continue.';
  }
}

export function releaseCast(game) {
  if (!game || game.mode !== 'charging') return;
  game.mode = 'waiting';
  game.castsLeft--;
  game.castsToday++;
  const cp = clamp(game.castPower, 0, 100);
  game.bobber.x = clamp(340 + cp * 5.2, 200, 1080);
  game.bobber.y = 452 + (cp % 17);
  const bait = baitOf(game);
  const weather = currentWeather(game);
  const biteDiv = (1 + (bait.biteBonus || 1) - 1) * (1 + (weather.biteBonus || 1) - 1) * 0.5 + 1;
  game.biteTimer = game.rng.range(1.1, 3.6) / biteDiv;
  burst(game, game.bobber.x, game.bobber.y, '#38bdf8', 12);
  game.message = 'Waiting for a bite...';
}

export function pressHook(game) {
  if (!game) return;
  if (game.mode === 'bite') {
    const lake = currentLake(game);
    const bait = baitOf(game);
    const phase = currentPhase(game);
    const weather = currentWeather(game);
    const species = pickSpecies(game.rng.next, lake.id, bait.id, phase, weather);
    const weight = rollWeight(game.rng.next, species);
    const value = valueFor(species, weight);
    game.fish = {
      ...species,
      weight,
      value,
      x: game.bobber.x,
      y: game.bobber.y,
      leap: 0
    };
    game.mode = 'fight';
    game.tension = 35;
    game.reelProgress = 8;
    game.fishStamina = 100;
    game.surgeT = game.rng.range(1.2, 2.4);
    game.snapT = 0;
    game.banner = 'HOOKED!';
    game.message = 'Reel carefully! Keep tension in the green zone (35 - 78).';
    burst(game, game.bobber.x, game.bobber.y, '#ffc21f', 20);
  } else if (game.mode === 'waiting') {
    game.mode = 'ready';
    game.message = 'Too soon — the fish darted away!';
    game.banner = '';
  }
}

export function updateGame(game, dt, holding = false) {
  if (!game) return;
  game.animT += dt;

  // Update particles
  if (game.particles) {
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.t -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt; // gravity
      if (p.t <= 0) {
        game.particles.splice(i, 1);
      }
    }
  }

  // Update floaters
  if (game.floaters) {
    for (let i = game.floaters.length - 1; i >= 0; i--) {
      const f = game.floaters[i];
      f.t -= dt;
      f.y -= 25 * dt;
      if (f.t <= 0) {
        game.floaters.splice(i, 1);
      }
    }
  }

  if (game.mode === 'charging') {
    game.castPower += game.castDir * dt * 95;
    if (game.castPower >= 100) {
      game.castPower = 100;
      game.castDir = -1;
    } else if (game.castPower <= 0) {
      game.castPower = 0;
      game.castDir = 1;
    }
  } else if (game.mode === 'waiting') {
    game.biteTimer -= dt;
    if (game.biteTimer <= 0) {
      game.mode = 'bite';
      game.biteWindow = 0.95;
      game.banner = 'BITE! Press SPACE!';
      game.message = 'Quick! Hook the fish!';
      burst(game, game.bobber.x, game.bobber.y, '#ff4757', 18);
    }
  } else if (game.mode === 'bite') {
    game.biteWindow -= dt;
    if (game.biteWindow <= 0) {
      game.mode = 'ready';
      game.banner = '';
      game.message = 'It slipped away... cast again!';
    }
  } else if (game.mode === 'fight' && game.fish) {
    const fish = game.fish;
    const rod = rodOf(game);
    fish.leap = Math.sin(game.animT * 8) * 12;

    game.surgeT -= dt;
    if (game.surgeT <= 0) {
      game.tension += 10 + fish.fight * 7;
      game.surgeT = game.rng.range(1.4, 2.6) / Math.max(0.5, fish.fight);
      addFloater(game, fish.x, fish.y - 20, 'SURGE!', '#ff4757');
    }

    if (holding) {
      game.tension += dt * (26 + fish.fight * 10);
      const inSafe = game.tension >= 35 && game.tension <= 78;
      const rate = inSafe ? 15 : 8;
      game.reelProgress += dt * rod.power * rate;
      game.fishStamina -= dt * 9;
    } else {
      game.tension -= dt * 30;
      game.reelProgress -= dt * 2.2;
      if (game.reelProgress < 0) game.reelProgress = 0;
    }

    game.tension = clamp(game.tension, 0, 100);

    if (game.tension >= 96) {
      game.snapT += dt;
    } else {
      game.snapT = Math.max(0, game.snapT - dt * 1.5);
    }

    if (game.snapT > 0.55) {
      game.mode = 'escaped';
      game.caughtT = 1.6;
      game.banner = 'LINE SNAPPED!';
      game.message = 'The line broke under extreme tension!';
      burst(game, fish.x, fish.y, '#ff4757', 25);
    } else if (game.reelProgress >= 100 || game.fishStamina <= 0) {
      landCatch(game);
    }
  } else if (game.mode === 'caught' || game.mode === 'escaped') {
    game.caughtT -= dt;
    if (game.caughtT <= 0) {
      game.mode = 'ready';
      game.fish = null;
      game.banner = '';
      if (game.castsLeft <= 0) {
        endDay(game);
      }
    }
  }
}

export function landCatch(game) {
  if (!game || !game.fish) return;
  const fish = game.fish;
  const lake = currentLake(game);
  const phase = currentPhase(game);

  const entry = {
    speciesId: fish.id,
    name: fish.name,
    weight: fish.weight,
    value: fish.value,
    rarity: fish.rarity,
    color: fish.color,
    accent: fish.accent,
    pattern: fish.pattern,
    shape: fish.shape,
    lakeName: lake.name,
    phaseName: phase.name,
    day: game.day,
    sold: false
  };

  game.log.unshift(entry);
  game.catches++;
  game.catchesToday++;
  game.totalWeight = Number((game.totalWeight + fish.weight).toFixed(2));

  if (fish.weight > game.bestWeight) {
    game.bestWeight = fish.weight;
    game.bestName = fish.name;
  }

  if (!game.collection[fish.id]) {
    game.collection[fish.id] = 0;
  }
  game.collection[fish.id]++;

  game.lastCatch = entry;
  game.mode = 'caught';
  game.caughtT = 2.6;
  game.banner = `CAUGHT! ${fish.name} ${fish.weight} kg`;
  game.message = `Added to log! Worth ${fish.value} coins.`;
  addFloater(game, fish.x, fish.y - 30, `+${fish.value} coins`, '#ffc21f');
  burst(game, fish.x, fish.y, fish.color, 30);

  // Advance phase every 4 catchesToday
  game.phaseIdx = (2 + Math.floor(game.catchesToday / 4)) % 5;

  checkQuests(game);
}

export function checkQuests(game) {
  if (!game) return;
  if (!game.questState) game.questState = {};

  const rareCount = game.log.filter(e => ['rare', 'epic', 'legendary'].includes(e.rarity)).length;
  const epicCount = game.log.filter(e => e.rarity === 'epic').length;
  const legendaryCount = game.log.filter(e => e.rarity === 'legendary').length;
  const lakesVisitedCount = Object.keys(game.visitedLakes || {}).length;
  const specCount = collectionCount(game);

  for (const q of QUESTS) {
    let st = game.questState[q.id];
    if (!st) {
      st = { progress: 0, done: false };
      game.questState[q.id] = st;
    }
    if (st.done) continue;

    let currentProg = 0;
    if (q.kind === 'catches') currentProg = game.catches;
    else if (q.kind === 'weight') currentProg = Math.floor(game.totalWeight);
    else if (q.kind === 'rare') currentProg = q.id === 'q9' ? epicCount : rareCount;
    else if (q.kind === 'species') currentProg = specCount;
    else if (q.kind === 'coins') currentProg = game.coins + game.coinsEarn0 || game.coinsEarned; // total earned roughly or coins + logWorth
    else if (q.kind === 'lakes') currentProg = lakesVisitedCount;
    else if (q.kind === 'legendary') currentProg = legendaryCount;
    else if (q.kind === 'day') currentProg = game.day;

    st.progress = currentProg;

    if (currentProg >= q.target) {
      st.done = true;
      game.coins += q.reward;
      game.coinsEarned += q.reward;
      game.banner = `QUEST COMPLETE: ${q.name}!`;
      game.message = `Quest complete: ${q.name} (+${q.reward} coins)`;
      addFloater(game, 640, 200, `+${q.reward} Coins!`, '#ffc21f');
      burst(game, 640, 240, '#ffc21f', 40);
    }
  }
}

export function chooseLake(game, dir) {
  if (!game) return false;
  if (game.mode === 'fight') return false;

  const maxLakes = LAKES.length;
  let idx = game.lakeIdx;
  for (let step = 0; step < maxLakes; step++) {
    idx = (idx + dir + maxLakes) % maxLakes;
    if (game.unlockedLakes && game.unlockedLakes[idx]) {
      game.lakeIdx = idx;
      if (!game.visitedLakes) game.visitedLakes = {};
      game.visitedLakes[idx] = true;
      game.weatherIdx = game.rng.int(0, WEATHERS.length - 1);
      if (game.mode !== 'fight') {
        game.mode = 'ready';
        game.fish = null;
      }
      const lake = currentLake(game);
      game.message = `Arrived at ${lake.name}. ${lake.sub}`;
      return true;
    }
  }
  return false;
}

export function unlockLake(game, i) {
  if (!game || i < 0 || i >= LAKES.length) return false;
  const lake = LAKES[i];
  if (game.unlockedLakes && game.unlockedLakes[i]) {
    game.lakeIdx = i;
    if (!game.visitedLakes) game.visitedLakes = {};
    game.visitedLakes[i] = true;
    game.weatherIdx = game.rng.int(0, WEATHERS.length - 1);
    game.mode = 'ready';
    game.message = `Switched to ${lake.name}.`;
    return true;
  }

  if (game.coins >= lake.unlock) {
    game.coins -= lake.unlock;
    if (!game.unlockedLakes) game.unlockedLakes = {};
    game.unlockedLakes[i] = true;
    game.lakeIdx = i;
    if (!game.visitedLakes) game.visitedLakes = {};
    game.visitedLakes[i] = true;
    game.weatherIdx = game.rng.int(0, WEATHERS.length - 1);
    game.mode = 'ready';
    game.message = `Unlocked and traveled to ${lake.name}!`;
    burst(game, 640, 360, '#ffc21f', 30);
    checkQuests(game);
    return true;
  } else {
    game.message = `Need ${lake.unlock} coins to unlock ${lake.name}`;
    return false;
  }
}

export function cycleBait(game) {
  if (!game) return;
  const owned = game.ownedBaits || [true];
  const maxB = BAITS.length;
  let idx = game.baitIdx;
  for (let s = 0; s < maxB; s++) {
    idx = (idx + 1) % maxB;
    if (owned[idx]) {
      game.baitIdx = idx;
      const bait = baitOf(game);
      game.message = `Equipped bait: ${bait.name}`;
      break;
    }
  }
}

export function buyItem(game, kind, i) {
  if (!game) return false;
  if (kind === 'rods') {
    if (i < 0 || i >= RODS.length) return false;
    const item = RODS[i];
    const owned = game.ownedRods || [];
    if (owned[i]) {
      game.rodIdx = i;
      game.message = `Equipped ${item.name}.`;
      return true;
    }
    if (game.coins >= item.price) {
      game.coins -= item.price;
      owned[i] = true;
      game.ownedRods = owned;
      game.rodIdx = i;
      game.message = `Purchased and equipped ${item.name}!`;
      burst(game, 640, 360, item.color, 25);
      return true;
    } else {
      game.message = `Need ${item.price - game.coins} more coins for ${item.name}`;
      return false;
    }
  } else if (kind === 'baits') {
    if (i < 0 || i >= BAITS.length) return false;
    const item = BAITS[i];
    const owned = game.ownedBaits || [];
    if (owned[i]) {
      game.baitIdx = i;
      game.message = `Equipped bait: ${item.name}.`;
      return true;
    }
    if (game.coins >= item.price) {
      game.coins -= item.price;
      owned[i] = true;
      game.ownedBaits = owned;
      game.baitIdx = i;
      game.message = `Purchased and equipped ${item.name}!`;
      burst(game, 640, 360, item.color, 25);
      return true;
    } else {
      game.message = `Need ${item.price - game.coins} more coins for ${item.name}`;
      return false;
    }
  } else if (kind === 'boats') {
    if (i < 0 || i >= BOATS.length) return false;
    const item = BOATS[i];
    const owned = game.ownedBoats || [];
    if (owned[i]) {
      game.boatIdx = i;
      game.message = `Boarded ${item.name}.`;
      return true;
    }
    if (game.coins >= item.price) {
      game.coins -= item.price;
      owned[i] = true;
      game.ownedBoats = owned;
      game.boatIdx = i;
      game.message = `Purchased and boarded ${item.name}!`;
      burst(game, 640, 360, item.color, 30);
      return true;
    } else {
      game.message = `Need ${item.price - game.coins} more coins for ${item.name}`;
      return false;
    }
  }
  return false;
}

export function sellAll(game) {
  if (!game || !game.log) return 0;
  let sum = 0;
  for (const entry of game.log) {
    if (!entry.sold) {
      entry.sold = true;
      sum += entry.value || 0;
    }
  }
  if (sum > 0) {
    game.coins += sum;
    game.coinsEarned += sum;
    game.message = `Sold fish for ${sum} coins!`;
    addFloater(game, 640, 300, `+${sum} Coins`, '#ffc21f');
    burst(game, 640, 320, '#ffc21f', 25);
    checkQuests(game);
  } else {
    game.message = 'No unsold fish in log.';
  }
  return sum;
}

export function endDay(game) {
  if (!game) return;
  game.screen = 'summary';
  const todayLog = game.log.filter(e => e.day === game.day);
  const weightToday = Number(todayLog.reduce((acc, e) => acc + (e.weight || 0), 0).toFixed(2));
  const worthToday = todayLog.reduce((acc, e) => acc + (e.value || 0), 0);

  let bestToday = null;
  let maxW = -1;
  for (const e of todayLog) {
    if (e.weight > maxW) {
      maxW = e.weight;
      bestToday = { name: e.name, weight: e.weight };
    }
  }

  game.daySummary = {
    day: game.day,
    catchesToday: game.catchesToday,
    weightToday,
    worthToday,
    bestToday,
    coins: game.coins,
    totalCatches: game.catches,
    species: collectionCount(game)
  };
  game.banner = `DAY ${game.day} COMPLETE`;
  game.message = `Summary ready. Press Next Day to continue.`;
}

export function nextDay(game) {
  if (!game) return;
  game.day++;
  game.seasonIdx = Math.floor((game.day - 1) / 3) % 4;
  game.phaseIdx = 2; // noon
  game.weatherIdx = game.rng.int(0, WEATHERS.length - 1);
  const boat = boatOf(game);
  game.castsLeft = 14 + (boat.castsBonus || 0);
  game.castsToday = 0;
  game.catchesToday = 0;
  game.mode = 'ready';
  game.fish = null;
  game.screen = 'lake';
  const season = currentSeason(game);
  const weather = currentWeather(game);
  game.banner = `DAY ${game.day}`;
  game.message = `${season.name} season · ${weather.name} weather (${weather.icon})`;
}

export function serializeGame(game) {
  if (!game) return null;
  try {
    const copy = { ...game };
    delete copy.rng;
    delete copy.particles;
    delete copy.floaters;
    copy.rngSeed = game.rng ? game.rng.seed : 'sunspill-default';
    copy.rngCounter = game.rng ? game.rng.counter : 0;
    return JSON.stringify(copy);
  } catch (e) {
    return null;
  }
}

export function deserializeGame(str) {
  if (!str) return null;
  try {
    const data = JSON.parse(str);
    const game = newGame(data.rngSeed || data.seed || 'sunspill-default');
    Object.assign(game, data);
    if (data.rngCounter && typeof data.rngCounter === 'number') {
      const target = Math.min(100000, data.rngCounter);
      for (let i = 0; i < target; i++) {
        game.rng.next();
      }
    }
    game.particles = [];
    game.floaters = [];
    return game;
  } catch (e) {
    return null;
  }
}
