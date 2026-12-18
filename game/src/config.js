// Lantern Duel — palette, suits, table geometry and match tuning.
export const W = 1280;
export const H = 720;

export const SUITS = [
  { id: 'ember', name: 'EMBER', color: '#ff5a3c', dark: '#a8230f', soft: '#ffe3d9', glyph: 'flame' },
  { id: 'tide', name: 'TIDE', color: '#1e9be0', dark: '#0b5d8a', soft: '#d9f1ff', glyph: 'drop' },
  { id: 'leaf', name: 'LEAF', color: '#2fbf71', dark: '#147a43', soft: '#dcf7e7', glyph: 'leaf' },
  { id: 'spark', name: 'SPARK', color: '#f5b301', dark: '#9a6b00', soft: '#fff3cf', glyph: 'bolt' },
];
export const WILD = { id: 'wild', name: 'WILD LANTERN', color: '#ffd94d', dark: '#7a5200', soft: '#3a2a08', glyph: 'lantern' };

export const suitById = (id) => (id === 'wild' ? WILD : SUITS.find((s) => s.id === id));
export const rankLabel = (v) => (v === 15 ? '★' : v === 14 ? 'A' : v === 13 ? 'K' : v === 12 ? 'Q' : v === 11 ? 'J' : String(v));
export const rankName = (v) =>
  v === 15 ? 'Wild Lantern' : v === 14 ? 'Ace' : v === 13 ? 'King' : v === 12 ? 'Queen' : v === 11 ? 'Jack' : String(v);

export const HAND_SIZE = 7;
export const PLAYER_MAX_HP = 42;
export const KEEPERS = [
  { name: 'Pip the Lantern Keeper', hp: 30, skill: 0.35, hue: '#2fbf71' },
  { name: 'Sable the Card Sharp', hp: 42, skill: 0.65, hue: '#b06ee8' },
  { name: 'Nyx, Grand Keeper', hp: 56, skill: 0.92, hue: '#ff5a3c' },
];

export const COLORS = {
  feltDark: '#0b3d33',
  felt: '#11624f',
  feltLight: '#178a6b',
  gold: '#ffd94d',
  cream: '#fff8e7',
  ink: '#1d2433',
  panel: 'rgba(8, 32, 28, 0.82)',
  good: '#43e08a',
  bad: '#ff6b5e',
};

// Card sizes: hand cards stay readable, played cards are the table heroes.
export const HAND_CARD = { w: 118, h: 166 };
export const PLAY_CARD = { w: 168, h: 236 };
export const AI_PLAY_POS = { x: 468, y: 356 };
export const YOU_PLAY_POS = { x: 812, y: 356 };
