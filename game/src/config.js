// Frostpine Lodge — level table and the catalogue of twelve named mutations.
// Each mutation knows where it lives in scene coordinates (560x520), how big
// its click target is, and the label the found-list shows once it is caught.

export const SCENE_W = 560;
export const SCENE_H = 520;

export const DIFFERENCES = [
  { id: 'moon',   x: 472, y: 78,  r: 42, label: 'Moon turned crescent' },
  { id: 'smoke',  x: 302, y: 160, r: 40, label: 'Chimney smoke thinned' },
  { id: 'window', x: 140, y: 362, r: 38, label: 'Left window went dark' },
  { id: 'wreath', x: 238, y: 376, r: 36, label: 'Wreath lost its bow' },
  { id: 'scarf',  x: 395, y: 390, r: 38, label: 'Snowman scarf recoloured' },
  { id: 'star',   x: 500, y: 146, r: 36, label: 'Pine-top star missing' },
  { id: 'owl',    x: 446, y: 294, r: 38, label: 'Owl flew away' },
  { id: 'sled',   x: 364, y: 434, r: 40, label: 'Sled repainted blue' },
  { id: 'bulb',   x: 210, y: 322, r: 34, label: 'One roof bulb out' },
  { id: 'axe',    x: 60,  y: 400, r: 38, label: 'Axe left the stump' },
  { id: 'deer',   x: 66,  y: 292, r: 38, label: 'Deer left the ridge' },
  { id: 'gift',   x: 302, y: 454, r: 36, label: 'Gift ribbon recoloured' },
];

export const LEVELS = [
  {
    name: 'Level 1 · Cabin Dusk',
    seconds: 150,
    hints: 3,
    diffs: ['moon', 'window', 'scarf', 'owl', 'sled', 'deer'],
    palette: {
      skyTop: '#232a5e', skyMid: '#5a4a8a', skyLow: '#e88a5a',
      farPeak: '#4a4a86', nearPeak: '#353a6e', snowCap: '#f4ecff',
      ground: '#e9eefb', groundShade: '#c3cfee', pond: '#9fc4e8',
      aurora: 0.16, starAlpha: 0.85, lampGlow: '#ffd98a',
    },
  },
  {
    name: 'Level 2 · First Light',
    seconds: 170,
    hints: 3,
    diffs: ['smoke', 'wreath', 'star', 'bulb', 'axe', 'gift', 'window', 'scarf'],
    palette: {
      skyTop: '#7fb2e0', skyMid: '#c9d9f2', skyLow: '#ffd9b0',
      farPeak: '#8fa8cc', nearPeak: '#6d87b4', snowCap: '#ffffff',
      ground: '#f6f9ff', groundShade: '#d3e0f4', pond: '#bcd9f2',
      aurora: 0.0, starAlpha: 0.12, lampGlow: '#ffe9b8',
    },
  },
  {
    name: 'Level 3 · Aurora Night',
    seconds: 190,
    hints: 4,
    diffs: ['moon', 'smoke', 'wreath', 'star', 'owl', 'bulb', 'axe', 'deer', 'gift', 'sled'],
    palette: {
      skyTop: '#06182e', skyMid: '#0d2f4a', skyLow: '#1d5c5e',
      farPeak: '#16324e', nearPeak: '#0e2438', snowCap: '#dff6ef',
      ground: '#dfeaf6', groundShade: '#a9c2dc', pond: '#7fb6c9',
      aurora: 0.85, starAlpha: 1.0, lampGlow: '#ffd98a',
    },
  },
];

export const SCORING = {
  basePerFind: 100,
  streakStep: 25,
  missPenaltySeconds: 5,
  hintCost: 40,
  timeBonusPerSecond: 2,
};
