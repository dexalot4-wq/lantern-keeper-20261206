// The Lantern Keeper — main loop: owns the canvas, the screens (title, play,
// win), the wiring between input, puzzle and render, and the ?shot= staging
// the screenshots use. The game itself lives in the other modules; this file
// only runs it.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { newState } from './state.js';
import { resolveClick } from './puzzle.js';
import { drawScene, drawTitle, drawWin } from './render.js';
import { attachInput, cursorLabel, hotspotAt, inventorySlotAt } from './input.js';
import { playSound, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

/** Everything one playthrough needs, in one object the shot stager can reset. */
const game = {
  state: newState(),
  screen: 'title',
  hover: { x: -1, y: -1 },
  reset() {
    this.state = newState();
    this.screen = 'play';
    this.hover = { x: -1, y: -1 };
  },
};

/** Read the dialogue bar aloud for screen readers. */
function announce() {
  const line = game.state.dialogue;
  statusLine.textContent = `${line.speaker}: ${line.text}`;
}

function canvasCursor(x, y) {
  if (game.screen !== 'play') return 'pointer';
  return cursorLabel(game.state, x, y) ? 'pointer' : 'default';
}

attachInput(canvas, {
  onHover(x, y) {
    game.hover = { x, y };
    canvas.style.cursor = canvasCursor(x, y);
  },
  onClick(x, y) {
    if (game.screen === 'title') {
      game.screen = 'play';
      playSound('click');
      return;
    }
    if (game.screen === 'win') {
      game.reset();
      game.screen = 'title';
      playSound('click');
      return;
    }
    const state = game.state;
    // Inventory first: pick an item up (or put it back down).
    const slot = inventorySlotAt(x, y, state.inventory.length);
    if (slot >= 0) {
      const itemId = state.inventory[slot];
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      playSound('click');
      return;
    }
    // Then the scene: a hotspot click, with the selected item if one is held.
    const spot = hotspotAt(x, y);
    if (spot) {
      const sound = resolveClick(state, spot.id, state.selectedItem);
      playSound(sound);
      announce();
      // Lighting the lantern switches to the win screen once the door opens.
      if (state.flags.won) game.screen = 'win';
    }
  },
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    const muted = toggleMute();
    game.state.dialogue = {
      speaker: 'Narrator',
      text: muted ? 'Sound off. The workshop is quiet but for the clock.' : 'Sound on.',
    };
    announce();
  }
  if ((event.key === 'r' || event.key === 'R') && game.screen === 'win') {
    game.reset();
    game.screen = 'title';
  }
  if (event.key === 'Escape' && game.state.selectedItem) {
    game.state.selectedItem = null;
  }
});

function resize() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}

window.addEventListener('resize', resize);
resize();

let shotStaged = false;
let shotReady = false;

function frame(timeMs) {
  if (shotName && !shotStaged) {
    stageShot(shotName, game);
    shotStaged = true;
    announce();
  }
  if (game.screen === 'title') {
    drawScene(ctx, game.state, { x: -1, y: -1 }, timeMs);
    drawTitle(ctx, timeMs);
  } else if (game.screen === 'win') {
    drawScene(ctx, game.state, { x: -1, y: -1 }, timeMs);
    drawWin(ctx, game.state);
  } else {
    drawScene(ctx, game.state, game.hover, timeMs);
  }
  if (shotName && !shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
