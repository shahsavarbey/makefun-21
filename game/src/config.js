export const VIEW = { w: 1280, h: 720 };

export const FONT = "'Trebuchet MS', Verdana, sans-serif";

export const PALETTE = {
  ink: '#173a4d',
  paper: '#fff8e7',
  gold: '#ffc21f',
  red: '#ff4757',
  blue: '#1e9bff',
  green: '#1fd67a',
  purple: '#8b5cf6',
  pink: '#ff6bcd',
  orange: '#ff8a1e',
  teal: '#0fc9c0',
  white: '#ffffff',
  deep: '#0b5e8c'
};

export const PHASES = [
  {
    id: 'dawn',
    name: 'Dawn',
    sky: ['#ff8a1e', '#ff6bcd', '#8b5cf6'],
    sun: '#ffd93b',
    sunX: 0.2,
    sunY: 0.25,
    dark: false,
    biteBonus: 1.0
  },
  {
    id: 'morning',
    name: 'Morning',
    sky: ['#1e9bff', '#0fc9c0', '#fff8e7'],
    sun: '#ffd93b',
    sunX: 0.4,
    sunY: 0.15,
    dark: false,
    biteBonus: 1.1
  },
  {
    id: 'noon',
    name: 'Noon',
    sky: ['#0b5e8c', '#1e9bff', '#0fc9c0'],
    sun: '#ffd93b',
    sunX: 0.5,
    sunY: 0.1,
    dark: false,
    biteBonus: 1.2
  },
  {
    id: 'dusk',
    name: 'Dusk',
    sky: ['#ff8a1e', '#ff4757', '#8b5cf6'],
    sun: '#ffd93b',
    sunX: 0.8,
    sunY: 0.25,
    dark: false,
    biteBonus: 1.3
  },
  {
    id: 'night',
    name: 'Night',
    sky: ['#0b5e8c', '#173a4d', '#111827'],
    sun: '#e2e8f0',
    sunX: 0.75,
    sunY: 0.2,
    dark: true,
    biteBonus: 1.5
  }
];

export const SEASONS = [
  { id: 'spring', name: 'Spring', accent: '#1fd67a', leaf: '#ff6bcd' },
  { id: 'summer', name: 'Summer', accent: '#ffc21f', leaf: '#1e9bff' },
  { id: 'autumn', name: 'Autumn', accent: '#ff8a1e', leaf: '#ff4757' },
  { id: 'winter', name: 'Winter', accent: '#0fc9c0', leaf: '#ffffff' }
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☼', biteBonus: 1.0 },
  { id: 'breezy', name: 'Breezy', icon: '∿', biteBonus: 1.05 },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', biteBonus: 1.1 },
  { id: 'drizzle', name: 'Drizzle', icon: '⁄', biteBonus: 1.2 },
  { id: 'rainbow', name: 'Rainbow', icon: '∩', biteBonus: 1.4 },
  { id: 'misty', name: 'Misty', icon: '≡', biteBonus: 1.25 }
];

export const BUTTONS = {
  cast: { x: 24, y: 612, w: 190, h: 58, label: 'CAST' },
  bait: { x: 228, y: 612, w: 176, h: 58, label: 'BAIT' },
  lakePrev: { x: 418, y: 612, w: 52, h: 58, label: '<' },
  lakeNext: { x: 686, y: 612, w: 52, h: 58, label: '>' },
  shop: { x: 752, y: 612, w: 104, h: 58, label: 'SHOP' },
  log: { x: 868, y: 612, w: 104, h: 58, label: 'LOG' },
  close: { x: 1096, y: 612, w: 160, h: 58, label: 'BACK' },
  sell: { x: 900, y: 612, w: 180, h: 58, label: 'SELL ALL' },
  nextDay: { x: 490, y: 612, w: 300, h: 58, label: 'NEXT DAY' },
  newGame: { x: 490, y: 462, w: 300, h: 68, label: 'START FISHING' },
  continueGame: { x: 490, y: 544, w: 300, h: 56, label: 'CONTINUE' }
};

export function lakeChipRect() {
  return { x: 478, y: 612, w: 200, h: 58 };
}

export function shopTabRect(i) {
  return { x: 36 + i * 224, y: 104, w: 208, h: 48 };
}

export function shopCardRect(i) {
  return {
    x: 36 + (i % 4) * 310,
    y: 172 + Math.floor(i / 4) * 216,
    w: 290,
    h: 196
  };
}

export function panelRect() {
  return { x: 948, y: 64, w: 316, h: 532 };
}

export const SAVE_KEY = 'sunspill-save-v1';
export const BEST_KEY = 'sunspill-best-v1';

export const SCOPE_TEXT =
  '72 species · 8 lakes · 4 seasons · 5 day phases · 6 rods · 8 baits · 5 boats · 12 quests · shop + log + collection';

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
