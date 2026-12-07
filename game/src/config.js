// config.js — every tuned number and named thing in The Keeper's Last Light.
// One job: the facts the rest of the game reads, so a balance change is one edit.

// The canvas is drawn at this logical size and scaled to the window.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// Hotspot ids, in the order their labels are drawn.
export const HOTSPOTS = {
  lantern: 'lantern',
  gull: 'gull',
  chest: 'chest',
  clock: 'clock',
};

// Where Mara stands when a scene opens, and how fast she walks (px per second).
export const MARA_START_X = 300;
export const MARA_Y = 566;
export const WALK_SPEED = 170;

// How long Mara has before the fog: the tide clock's warning, in story hours.
export const FOG_HOURS = 2;

// The puzzle, as three beats: open the chest, fill the lantern, light it.
export const PUZZLE = {
  chestNeedsKey: true,
  lanternNeedsOil: true,
  lanternNeedsSpark: true,
};

// Inventory items, in the order they appear in the strip.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from Mara\u2019s pocket.' },
  fireflies: { id: 'fireflies', name: 'Firefly Jar', blurb: 'Three fireflies, blinking in turn.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, smelling of pine and rain.' },
};

// What each hotspot says, by story beat. The gull remembers what Mara has done.
export const LINES = {
  intro: 'Mara: The light went out at dawn. If it stays dark tonight, the ships won\u2019t see Gull Rock.',
  gullFirst: 'Salty: The lantern\u2019s dry, keeper. Oil\u2019s in the chest \u2014 and the chest takes your brass key.',
  gullAfterChest: 'Salty: Oil in hand! Pour it into the lantern, then give it a spark. My fireflies are restless.',
  gullAfterOil: 'Salty: The lantern\u2019s full. One spark from the jar and the whole rock will shine.',
  gullLit: 'Salty: The light is back! The ships will see us tonight, keeper!',
  chestLocked: 'Mara: Locked tight. The brass key should fit this.',
  chestOpen: 'Mara: The chest swings open \u2014 lamp oil, and a spare wick. The gull was right.',
  lanternDry: 'Mara: The great lantern is cold and dry. It needs oil first.',
  lanternFilled: 'Mara: Oil in. Now \u2014 a little light to wake a bigger one.',
  lanternLit: 'Mara: There. The beam is turning. Gull Rock is lit again.',
  clock: 'Mara: The tide clock says the fog comes at dusk. Two hours, maybe three.',
  lanternLocked: 'Mara: Too high to reach from here \u2014 the lamp room stairs are inside.',
  walkHint: 'Click a glowing hotspot to walk over and use it.',
};

// Colours of the dusk painting, top to bottom.
export const PALETTE = {
  skyTop: '#2b3a63',
  skyMid: '#7a5a7d',
  skyLow: '#e8956b',
  sunCore: '#ffd9a0',
  seaDeep: '#274b63',
  seaShallow: '#4a7d8c',
  rockDark: '#3a3340',
  rockLight: '#6b5a63',
  towerRed: '#b8452f',
  towerCream: '#f2e3c6',
  coat: '#2f6f6a',
  scarf: '#c93b2e',
  gold: '#e8b64c',
};
