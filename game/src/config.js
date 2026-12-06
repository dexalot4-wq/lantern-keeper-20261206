// The Lantern Keeper — configuration: canvas size, palette, hotspot geometry,
// inventory item definitions. One job: the numbers and names the other modules
// share, so a layout change happens here and nowhere else.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The scene (the painted workshop) occupies the top of the canvas; the dialogue
// bar and the inventory strip sit below it, like a classic adventure game.
export const SCENE_HEIGHT = 648;
export const DIALOGUE_Y = 652;
export const DIALOGUE_HEIGHT = 64;
export const INVENTORY_Y = 724;
export const INVENTORY_HEIGHT = 68;

// Dusk starts at 17:40; every player action moves the clock five minutes on,
// and the sky outside the window darkens with it.
export const DAY_START_MINUTES = 17 * 60 + 40;
export const MINUTES_PER_ACTION = 5;
export const NIGHT_MINUTES = 18 * 60 + 30;

export const PALETTE = {
  wall: '#8a6a4f',
  wallDark: '#6e523c',
  floor: '#5d4128',
  floorLight: '#7a5736',
  wood: '#4a3220',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  glass: '#2c4a6b',
  rug: '#7d2e3d',
  rugTrim: '#c9a227',
  dialogueBg: '#1d1410',
  dialogueBorder: '#d9a441',
  inventoryBg: '#241a12',
  inventorySlot: '#3a2b1c',
  text: '#f3e6c8',
  textDim: '#cbb98f',
};

// Hotspots: the things in the scene a player can click. x/y/w/h are canvas
// pixels in the scene area. `verb` is the label the cursor shows on hover.
export const HOTSPOTS = [
  { id: 'lantern', label: 'Brass lantern', verb: 'Look at the lantern', x: 596, y: 168, w: 88, h: 142 },
  { id: 'drawer', label: 'Workbench drawer', verb: 'Open the drawer', x: 88, y: 484, w: 122, h: 62 },
  { id: 'cabinet', label: 'Tall cabinet', verb: 'Open the cabinet', x: 858, y: 196, w: 204, h: 364 },
  { id: 'coat', label: 'Old coat', verb: 'Search the coat', x: 788, y: 196, w: 66, h: 152 },
  { id: 'clock', label: 'Wall clock', verb: 'Read the clock', x: 466, y: 66, w: 108, h: 108 },
  { id: 'window', label: 'Window', verb: 'Look outside', x: 66, y: 76, w: 234, h: 304 },
  { id: 'door', label: 'Garden door', verb: 'Try the door', x: 1080, y: 276, w: 162, h: 284 },
  { id: 'milo', label: 'Milo the cat', verb: 'Talk to Milo', x: 588, y: 552, w: 146, h: 88 },
];

// The three puzzle hotspots carry a soft pulsing glint so a player (and a
// screenshot) can tell at a glance that they are usable.
export const GLINT_HOTSPOTS = ['lantern', 'drawer', 'cabinet'];

// Inventory items. `draw` names the little painted icon render.js draws.
export const ITEMS = {
  'brass-key': { name: 'Brass Key', draw: 'key', hint: 'Small, warm, cut like a gear.' },
  'oil-can': { name: 'Lamp Oil', draw: 'oil', hint: 'A squat can of lamp oil.' },
  'matches': { name: 'Matches', draw: 'matches', hint: 'A matchbox. Three matches left.' },
};

export const WIN_MINUTES_TARGET = 0; // the win overlay shows the clock instead
