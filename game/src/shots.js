import { newGame, currentLake, currentPhase, currentSeason, currentWeather, rodOf, baitOf, boatOf, logWorth, collectionCount, startCharge, releaseCast, pressHook, updateGame, chooseLake, unlockLake, cycleBait, buyItem, sellAll, nextDay, serializeGame, deserializeGame, addFloater, burst } from './engine.js';
import { LAKES, SPECIES, SPECIES_BY_ID, speciesForLake, RODS, BAITS, BOATS, QUESTS, RARITIES } from './data.js';
import { PHASES, SEASONS, WEATHERS, PALETTE } from './config.js';

export function richGame(game) {
  game.day = 6;
  game.lakeIdx = 1; // Coral Lagoon
  game.seasonIdx = 1; // Summer
  game.phaseIdx = 2; // noon
  game.weatherIdx = 4; // Rainbow
  game.coins = 486;
  game.castsLeft = 8;
  game.castsToday = 6;
  game.catches = 47;
  game.catchesToday = 6;
  game.totalWeight = 128.4;
  game.bestWeight = 9.6;
  game.bestName = 'Queen of the Reef';
  game.coinsEarned = 2140;
  game.rodIdx = 2; // Fibreglass
  game.baitIdx = 3; // Glow Grub
  game.boatIdx = 1; // Rowboat
  game.ownedRods = [true, true, true, false, false, false];
  game.ownedBaits = [true, true, true, true, false, false, false, false];
  game.ownedBoats = [true, true, false, false, false];
  game.unlockedLakes = [true, true, true, true, false, false, false, false];
  game.visitedLakes = { 0: true, 1: true, 2: true, 3: true };
  game.animT = 2.4;
  game.mouse = { x: 0, y: 0 };

  // 8 Log entries built from real SPECIES (spread across lakes 0-3)
  const spreadSpeciesIds = [
    'coral-goby', 'queen-of-the-reef', 'sun-perch', 'old-sunspill',
    'canyon-chub', 'the-amber-leviathan', 'crystal-minnow', 'the-violet-oracle'
  ];
  game.log = spreadSpeciesIds.map((id, i) => {
    const sp = SPECIES_BY_ID[id] || SPECIES[i % SPECIES.length];
    const lakeObj = LAKES.find(l => l.id === sp.lakeIdx) || LAKES[0];
    const phaseObj = PHASES[i % PHASES.length];
    return {
      speciesId: sp.id,
      name: sp.name,
      weight: Number((1.5 + i * 0.8).toFixed(2)),
      value: sp.baseValue + i * 30,
      rarity: sp.rarity,
      color: sp.color,
      accent: sp.accent,
      pattern: sp.pattern,
      shape: sp.shape,
      lakeName: lakeObj.name,
      phaseName: phaseObj.name,
      day: Math.max(1, 6 - Math.floor(i / 2)),
      sold: i < 2
    };
  });

  // Collection: 23 species ids with counts 1-4
  game.collection = {};
  SPECIES.slice(0, 23).forEach((sp, idx) => {
    game.collection[sp.id] = (idx % 4) + 1;
  });

  // QuestState: several quests done, next ones partial
  game.questState = {};
  QUESTS.forEach((q, i) => {
    if (i < 6) {
      game.questState[q.id] = { progress: q.target, done: true };
    } else if (i === 6) {
      game.questState[q.id] = { progress: 650, done: false };
    } else {
      game.questState[q.id] = { progress: 1, done: false };
    }
  });

  // Particles: 46 deterministic confetti/splash drops
  game.particles = [];
  const paletteKeys = Object.values(PALETTE);
  for (let i = 0; i < 46; i++) {
    game.particles.push({
      x: (i * 173) % 920 + 10,
      y: 300 + (i * 97) % 320,
      vx: 0,
      vy: 0,
      color: paletteKeys[i % paletteKeys.length],
      t: 0.9,
      size: 3 + (i % 5)
    });
  }

  // Floaters a few
  game.floaters = [
    { x: 640, y: 210, text: '+186 in log if landed!', color: PALETTE.gold, t: 0.8 },
    { x: 430, y: 250, text: 'SURGE!', color: PALETTE.red, t: 0.6 }
  ];

  return game;
}

export function stageShot(name, game) {
  richGame(game);

  if (name === 'cover') {
    game.screen = 'lake';
    game.lakeIdx = 1; // Coral Lagoon
    game.mode = 'fight';
    const crownAngelfish = SPECIES_BY_ID['crown-angelfish'] || SPECIES[15];
    game.fish = {
      ...crownAngelfish,
      weight: 4.28,
      value: 186,
      rarity: 'epic',
      fight: 1.5,
      x: 640,
      y: 330,
      leap: 0.7
    };
    game.tension = 64;
    game.reelProgress = 57;
    game.fishStamina = 44;
    game.bobber = { x: 640, y: 452 };
    game.banner = 'EPIC FIGHT — KEEP TENSION IN THE GREEN!';
    game.message = 'Hold SPACE / mouse to reel — ease off on surges!';
    game.floaters = [
      { x: 640, y: 210, text: '+186 in log if landed!', color: PALETTE.gold, t: 0.8 },
      { x: 430, y: 250, text: 'SURGE!', color: PALETTE.red, t: 0.6 }
    ];

  } else if (name === 'shop') {
    game.screen = 'shop';
    game.shopTab = 'rods';
    game.coins = 486;
    game.mode = 'ready';
    game.message = 'Upgrades make rare fish landable — sell the log first!';
    game.fish = null;

  } else if (name === 'night') {
    richGame(game);
    game.screen = 'lake';
    game.lakeIdx = 3; // Violet Crystal
    game.phaseIdx = 4; // night
    game.weatherIdx = 0; // sunny/clear
    game.day = 9;
    game.catches = 83;
    game.coins = 912;
    game.mode = 'fight';
    const violetOracle = SPECIES_BY_ID['the-violet-oracle'] || SPECIES[35];
    game.fish = {
      ...violetOracle,
      weight: 11.4,
      value: 940,
      rarity: 'legendary',
      fight: 2.2,
      x: 620,
      y: 320,
      leap: 0.5
    };
    game.tension = 71;
    game.reelProgress = 73;
    game.fishStamina = 30;
    game.bobber = { x: 620, y: 452 };
    game.banner = 'LEGENDARY — THE VIOLET ORACLE!';
    game.message = 'It glows in the dark water...';
    game.floaters = [
      { x: 620, y: 210, text: '+940 in log if landed!', color: PALETTE.gold, t: 0.8 }
    ];
    // Populate log entries from lake 3 species
    const lake3Species = speciesForLake(4);
    game.log = lake3Species.map((sp, i) => ({
      speciesId: sp.id,
      name: sp.name,
      weight: Number((2.1 + i * 1.2).toFixed(2)),
      value: sp.baseValue + 50,
      rarity: sp.rarity,
      color: sp.color,
      accent: sp.accent,
      pattern: sp.pattern,
      shape: sp.shape,
      lakeName: 'Violet Crystal',
      phaseName: 'Night',
      day: 9,
      sold: i < 3
    }));

  } else if (name === 'summary') {
    game.screen = 'summary';
    game.daySummary = {
      day: 6,
      catchesToday: 6,
      weightToday: 18.72,
      worthToday: 642,
      bestToday: 'Crown Angelfish 4.28 kg',
      coins: 486,
      totalCatches: 47,
      species: 23
    };
    game.mode = 'ready';
    game.fish = null;
  }
}
