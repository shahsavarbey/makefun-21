export const RARITIES = [
  { id: 'common', name: 'Common', color: '#7ed6a5', mult: 1 },
  { id: 'uncommon', name: 'Uncommon', color: '#1e9bff', mult: 2 },
  { id: 'rare', name: 'Rare', color: '#8b5cf6', mult: 4 },
  { id: 'epic', name: 'Epic', color: '#ff6bcd', mult: 8 },
  { id: 'legendary', name: 'Legendary', color: '#ffc21f', mult: 16 }
];

export const LAKES = [
  {
    id: 1,
    name: 'Sunspill Meadow',
    sub: 'Bright grassy shallows and gentle ripples',
    water: ['#4ade80', '#2dd4bf', '#0ea5e9'],
    sand: '#fef08a',
    accent: '#facc15',
    tree: '#15803d',
    hill: '#22c55e',
    unlock: 0,
    fishNote: 'Plentiful golden minnows and cheerful meadow swimmers.'
  },
  {
    id: 2,
    name: 'Coral Lagoon',
    sub: 'Vibrant neon reefs sparkling under tropical skies',
    water: ['#38bdf8', '#06b6d4', '#ec4899'],
    sand: '#fdf498',
    accent: '#f472b6',
    tree: '#0d9488',
    hill: '#06b6d4',
    unlock: 120,
    fishNote: 'Exotic reef dwellers glowing with pinks and cyans.'
  },
  {
    id: 3,
    name: 'Amber Canyon',
    sub: 'Warm desert waters cradled by golden rock walls',
    water: ['#2dd4bf', '#14b8a6', '#f97316'],
    sand: '#fed7aa',
    accent: '#fb923c',
    tree: '#b45309',
    hill: '#d97706',
    unlock: 300,
    fishNote: 'Sturdy copper fighters swimming in warm mineral springs.'
  },
  {
    id: 4,
    name: 'Violet Crystal',
    sub: 'Glimmering crystal caverns reflecting amethyst light',
    water: ['#c084fc', '#a855f7', '#7c3aed'],
    sand: '#e9d5ff',
    accent: '#d8b4fe',
    tree: '#7e22ce',
    hill: '#9333ea',
    unlock: 550,
    fishNote: 'Mystical glowing fish with shimmering prismatic scales.'
  },
  {
    id: 5,
    name: 'Rose Orchard',
    sub: 'Peaceful petal-strewn waters beneath blossoming trees',
    water: ['#f472b6', '#fb7185', '#e11d48'],
    sand: '#ffe4e6',
    accent: '#fda4af',
    tree: '#be123c',
    hill: '#f43f5e',
    unlock: 900,
    fileNote: 'Graceful floral beauties drifting through scented currents.',
    fishNote: 'Graceful floral beauties drifting through scented currents.'
  },
  {
    id: 6,
    name: 'Azure Falls',
    sub: 'Rushing sapphire pools fed by sunlit mountain springs',
    water: ['#60a5fa', '#3b82f6', '#1d4ed8'],
    sand: '#bfdbfe',
    accent: '#93c5fd',
    tree: '#1e40af',
    hill: '#2563eb',
    unlock: 1400,
    fishNote: 'Strong-willed cascade jumpers that love swift currents.'
  },
  {
    id: 7,
    name: 'Lime Mangrove',
    sub: 'Verdant tangled roots dripping with emerald life',
    water: ['#acc123', '#22c55e', '#0d9488'],
    sand: '#dcfce7',
    accent: '#4ade80',
    tree: '#166534',
    hill: '#15803d',
    unlock: 2100,
    fishNote: 'Cunning mangrove stalkers hidden in vibrant green shade.'
  },
  {
    id: 8,
    name: 'Magenta Carnival',
    sub: 'Dazzling celebratory waters bursting with colour and lights',
    water: ['#e879f9', '#d946ef', '#c026d3'],
    sand: '#fae8ff',
    accent: '#f0abfc',
    tree: '#a21caf',
    hill: '#c026d3',
    unlock: 3200,
    fishNote: 'The ultimate festival prize fish in dazzling magenta.'
  }
];

const LAKE_PALETTES = [
  ['#86efac', '#4ade80', '#22c55e', '#16a34a', '#facc15', '#fde047', '#38bdf8', '#0284c7', '#1e3a8a'],
  ['#67e8f9', '#22d3ee', '#06b6d4', '#f472b6', '#fb7185', '#e11d48', '#fef08a', '#fde047', '#818cf8'],
  ['#5eead4', '#2dd4bf', '#14b8a6', '#fb923c', '#f97316', '#ea580c', '#fef08a', '#fdba74', '#9a3412'],
  ['#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#e879f9', '#d946ef', '#f3e8ff', '#f5d0fe', '#581c87'],
  ['#fbcfe8', '#f472b6', '#fb7185', '#e11d48', '#fda4af', '#f43f5e', '#ffe4e6', '#ffe066', '#881337'],
  ['#93c5fd', '#60a5fa', '#3b82f6', '#2563eb', '#38bdf8', '#0284c7', '#bfdbfe', '#e0f2fe', '#1e3a8a'],
  ['#bef264', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#0d9488', '#dcfce7', '#6ee7b7', '#065f46'],
  ['#f0abfc', '#e879f9', '#d946ef', '#c026d3', '#fb7185', '#f43f5e', '#fae8ff', '#fdf498', '#701a75']
];

const LAKE_NAMES = [
  ['Sun Perch', 'Meadow Minnow', 'Clover Carp', 'Honey Trout', 'Daisy Dace', 'Rainbow Roach', 'Golden Tench', 'Prism Pike', 'Old Sunspill'],
  ['Coral Goby', 'Pink Sprat', 'Shell Snapper', 'Lagoon Lancet', 'Pearl Parrotfish', 'Reef Ribbon', 'Bubble Bass', 'Crown Angelfish', 'Queen of the Reef'],
  ['Canyon Chub', 'Amber Shiner', 'Dust Darter', 'Copper Catfish', 'Mesa Mullet', 'Ember Eel', 'Sandstone Sturgeon', 'Phoenix Perch', 'The Amber Leviathan'],
  ['Crystal Minnow', 'Violet Veiltail', 'Amethyst Arowana', 'Geode Gudgeon', 'Quartz Koi', 'Prism Tetra', 'Starfall Salmon', 'Aurora Oscar', 'The Violet Oracle'],
  ['Petal Platy', 'Blossom Barb', 'Rose Rasbora', 'Peach Gourami', 'Sakura Salmon', 'Velvet Betta', 'Moonpetal Molly', 'Empress Koi', 'The First Blossom'],
  ['Falls Fry', 'Azure Anchovy', 'Mist Mullet', 'Cascade Carp', 'Sapphire Smelt', 'Thunder Trout', 'Glacier Gar', 'Storm Sturgeon', 'The Falls King'],
  ['Lime Loach', 'Mangrove Molly', 'Fern Fin', 'Jade Jack', 'Canopy Catfish', 'Emerald Eel', 'Tangle Tetra', 'Verdant Viperfish', 'The Mangrove Mother'],
  ['Confetti Cod', 'Carnival Carp', 'Balloon Barb', 'Parade Perch', 'Firework Fish', 'Disco Dace', 'Rocket Roach', 'Grand Marshal Marlin', 'The Magenta Monarch']
];

const PATTERNS = ['stripes', 'spots', 'bands', 'stars', 'plain'];
const SHAPES = ['round', 'long', 'flat', 'spiky'];

const FLAVOURS = [
  'Swims in gentle ripples.', 'Loves the morning sun.', 'Glistens with bright scales.',
  'A very cheerful swimmer.', 'Darts quickly when startled.', 'Sips floating blossom petals.',
  'Radiates a warm golden glow.', 'Has a playful bubbly personality.', 'Proud guardian of the shallows.',
  'Proud ruler of the depths.', 'Shimmers with iridescent light.', 'Basks in warm sunbeams.'
];

export const SPECIES = [];
export const SPECIES_BY_ID = {};

for (let l = 0; l < LAKES.length; l++) {
  const lakeIdx = l + 1;
  const names = LAKE_NAMES[l];
  const palette = LAKE_PALETTES[l];

  for (let j = 0; j < 9; j++) {
    const name = names[j];
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    let rarityId = 'common';
    if (j >= 3 && j <= 4) rarityId = 'uncommon';
    else if (j >= 5 && j <= 6) rarityId = 'rare';
    else if (j === 7) rarityId = 'epic';
    else if (j === 8) rarityId = 'legendary';

    const rarityMult = RARITIES.find(r => r.id === rarityId).mult;
    const baseW = 0.2 + l * 0.4 + j * 0.15;
    const minW = Number((baseW * (1 + rarityMult * 0.1)).toFixed(2));
    const maxW = Number((minW * (1.8 + rarityMult * 0.4 + (j === 8 ? 2.5 : 0))).toFixed(2));
    const baseValue = Math.round(10 * (l + 1) * rarityMult * (1 + j * 0.25));
    const color = palette[j % palette.length];
    const accent = palette[(j + 4) % palette.length];
    const pattern = PATTERNS[(l + j) % PATTERNS.length];
    const shape = SHAPES[(l * 2 + j) % SHAPES.length];
    const fight = Number((0.6 + l * 0.15 + rarityMult * 0.12 + (j === 8 ? 0.8 : 0)).toFixed(2));
    const desc = FLAVOURS[(l * 3 + j) % FLAVOURS.length];

    const species = {
      id,
      name,
      lakeIdx,
      rarity: rarityId,
      minW,
      maxW,
      baseValue,
      color,
      accent,
      pattern,
      shape,
      fight,
      desc
    };

    SPECIES.push(species);
    SPECIES_BY_ID[id] = species;
  }
}

export function speciesForLake(lakeIdx) {
  return SPECIES.filter(s => s.lakeIdx === lakeIdx);
}

export const RODS = [
  { id: 'twig', name: 'Twig Rod', price: 0, power: 1.0, tensionSafe: 1.0, color: '#a16207', desc: 'A simple carved branch with a knotted string.' },
  { id: 'bamboo', name: 'Bamboo Rod', price: 90, power: 1.2, tensionSafe: 1.15, color: '#ca8a04', desc: 'Flexible green bamboo providing steady control.' },
  { id: 'fibreglass', name: 'Fibreglass Rod', price: 240, power: 1.45, tensionSafe: 1.3, color: '#0284c7', desc: 'Sturdy modern rod built for medium-sized catches.' },
  { id: 'carbon', name: 'Carbon Rod', price: 520, power: 1.75, tensionSafe: 1.5, color: '#334155', desc: 'Lightweight professional carbon fiber with rapid reel speed.' },
  { id: 'prism', name: 'Prism Rod', price: 1100, power: 2.1, tensionSafe: 1.75, color: '#c084fc', desc: 'Gleaming mystical rod woven with iridescent light.' },
  { id: 'sunspill', name: 'Sunspill Rod', price: 2400, power: 2.5, tensionSafe: 2.0, color: '#facc15', desc: 'Legendary golden rod blessed by the warmth of the lakes.' }
];

export const BAITS = [
  { id: 'worm', name: 'Worm', price: 0, biteBonus: 1.0, rarityBonus: 1.0, color: '#a16207', desc: 'Simple wriggling bait loved by every common fish.' },
  { id: 'corn', name: 'Corn', price: 40, biteBonus: 1.1, rarityBonus: 1.05, color: '#facc15', desc: 'Sweet golden kernels that attract grazing minnows.' },
  { id: 'cricket', name: 'Cricket', price: 90, biteBonus: 1.15, rarityBonus: 1.12, color: '#15803d', desc: 'Lively jumping insect irresistible to surface swimmers.' },
  { id: 'glow', name: 'Glow Grub', price: 180, biteBonus: 1.25, rarityBonus: 1.2, color: '#38bdf8', desc: 'Bio-luminescent grub that draws curious deep-water dwellers.' },
  { id: 'shrimp', name: 'Shrimp', price: 320, biteBonus: 1.35, rarityBonus: 1.3, color: '#fb7185', desc: 'Tasty pink morsel favored by premium reef fish.' },
  { id: 'starfruit', name: 'Starfruit', price: 550, biteBonus: 1.45, rarityBonus: 1.42, color: '#fde047', desc: 'Fragrant tropical slice that attracts rare beauties.' },
  { id: 'moonmoth', name: 'Moon Moth', price: 900, biteBonus: 1.6, rarityBonus: 1.6, color: '#c084fc', desc: 'Silvery winged delicacy sought by epic midnight fish.' },
  { id: 'rainbow', name: 'Rainbow Lure', price: 1500, power: 0, biteBonus: 1.8, rarityBonus: 2.0, color: '#f43f5e', desc: 'Dazzling magical lure designed for legendary monarchs.' }
];

export const BOATS = [
  { id: 'dock', name: 'Wooden Dock', price: 0, castsBonus: 0, luck: 1.0, color: '#b45309', desc: 'Firm wooden planks right by the shore.' },
  { id: 'rowboat', name: 'Rowboat', price: 200, castsBonus: 2, luck: 1.1, color: '#78350f', desc: 'Sturdy wooden rowboat letting you reach calmer deeper water.' },
  { id: 'dinghy', name: 'Sail Dinghy', price: 600, castsBonus: 5, luck: 1.25, color: '#0369a1', desc: 'Breezy sailing boat with extra casting freedom.' },
  { id: 'skiff', name: 'Rainbow Skiff', price: 1300, castsBonus: 9, luck: 1.45, color: '#db2777', desc: 'Colorful vibrant skiff blessed with exceptional fish luck.' },
  { id: 'yacht', name: 'Sunspill Yacht', price: 2800, castsBonus: 15, luck: 1.75, color: '#ca8a04', desc: 'Luxurious flagship vessel for master anglers of all lakes.' }
];

export const QUESTS = [
  { id: 'q1', name: 'First Splash', desc: 'Catch 5 fish in any lake', kind: 'catches', target: 5, reward: 35 },
  { id: 'q2', name: 'Morning Seeker', desc: 'Catch 15 fish', kind: 'catches', target: 15, reward: 80 },
  { id: 'q3', name: 'Heavy Haul', desc: 'Catch a total of 10 kg of fish', kind: 'weight', target: 10, reward: 120 },
  { id: 'q4', name: 'Reef Explorer', desc: 'Unlock Coral Lagoon (Lake 2)', kind: 'lakes', target: 2, reward: 150 },
  { id: 'q5', name: 'Rare Discovery', desc: 'Catch 3 Rare or better fish', kind: 'rare', target: 3, reward: 200 },
  { id: 'q6', name: 'Species Collector', desc: 'Register 15 different species in your log', kind: 'species', target: 15, reward: 300 },
  { id: 'q7', name: 'Coin Collector', desc: 'Earn a total of 1,000 coins', kind: 'coins', target: 1000, reward: 400 },
  { id: 'q8', name: 'Canyon Master', desc: 'Unlock Amber Canyon (Lake 3)', kind: 'lakes', target: 3, reward: 500 },
  { id: 'q9', name: 'Epic Encounter', desc: 'Catch an Epic fish', kind: 'rare', target: 1, reward: 600 },
  { id: 'q10', name: 'Day Tripper', desc: 'Complete 10 full fishing days', kind: 'day', target: 10, reward: 750 },
  { id: 'q11', name: 'Legendary Hunter', desc: 'Catch your very first Legendary fish', kind: 'legendary', target: 1, reward: 1200 },
  { id: 'q12', name: 'Grand Master', desc: 'Register all 72 species in your fish log', kind: 'species', target: 72, reward: 3000 }
];

export function pickSpecies(rng, lakeIdx, bait, phase, weather) {
  const list = speciesForLake(lakeIdx);
  const baitObj = BAITS.find(b => b.id === bait) || BAITS[0];

  const weights = list.map(s => {
    let baseWeight = 100;
    if (s.rarity === 'uncommon') baseWeight = 35;
    if (s.rarity === 'rare') baseWeight = 12;
    if (s.rarity === 'epic') baseWeight = 3;
    if (s.rarity === 'legendary') baseWeight = 0.6;

    if (s.rarity !== 'common') {
      baseWeight *= baitObj.rarityBonus;
    }
    if (phase && phase.id === 'night' && (s.rarity === 'rare' || s.rarity === 'epic')) {
      baseWeight *= 1.2;
    }
    if (weather && weather.id === 'rainbow' && s.rarity !== 'common') {
      baseWeight *= 1.3;
    }
    return Math.max(0.01, baseWeight);
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let r = rng() * totalWeight;
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r <= 0) return list[i];
  }
  return list[0];
}

export function rollWeight(rng, species) {
  const span = species.maxW - species.minW;
  const skew = Math.pow(rng(), 1.6);
  const w = species.minW + span * skew;
  return Number(w.toFixed(2));
}

export function valueFor(species, weight) {
  const rarityMult = RARITIES.find(r => r.id === species.rarity).mult;
  const ratio = weight / species.minW;
  const val = species.baseValue * Math.pow(ratio, 0.7) * (1 + (rarityMult - 1) * 0.2);
  return Math.max(1, Math.round(val));
}
