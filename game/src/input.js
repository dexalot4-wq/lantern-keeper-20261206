// The Lantern Keeper — input: mouse (and touch) handling for the canvas. It
// answers two questions the renderer asks every frame — what is under the
// pointer, and what verb should the cursor show — and it turns clicks into
// game actions. The canvas scales to the window, so pointer positions are
// mapped back into the game's own 1280×800 coordinates.

import { CANVAS_HEIGHT, CANVAS_WIDTH, HOTSPOTS, INVENTORY_HEIGHT, INVENTORY_Y } from './config.js';
import { ITEMS } from './config.js';

/** The hotspot under a canvas point, or null. Checked topmost-first. */
export function hotspotAt(x, y) {
  for (let index = HOTSPOTS.length - 1; index >= 0; index -= 1) {
    const spot = HOTSPOTS[index];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** The inventory slot index under a canvas point, or -1. */
export function inventorySlotAt(x, y, itemCount) {
  if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_HEIGHT) return -1;
  const slotSize = 56;
  const gap = 10;
  const totalWidth = itemCount * slotSize + (itemCount - 1) * gap;
  const startX = (CANVAS_WIDTH - totalWidth) / 2;
  for (let index = 0; index < itemCount; index += 1) {
    const slotX = startX + index * (slotSize + gap);
    if (x >= slotX && x <= slotX + slotSize) return index;
  }
  return -1;
}

/**
 * The label the cursor shows for the pointer's position: the hotspot's verb,
 * or "Use <item> on <hotspot>" when an item is held up, or an inventory hint.
 * Null when nothing here is clickable.
 */
export function cursorLabel(state, x, y) {
  const spot = hotspotAt(x, y);
  if (spot) {
    if (state.selectedItem) {
      const item = ITEMS[state.selectedItem];
      return `Use ${item.name} on ${spot.label.toLowerCase()}`;
    }
    return spot.verb;
  }
  const slot = inventorySlotAt(x, y, state.inventory.length);
  if (slot >= 0) {
    const item = ITEMS[state.inventory[slot]];
    return state.selectedItem === state.inventory[slot]
      ? `${item.name} — selected. Click a hotspot to use it.`
      : `${item.name} — click to pick it up.`;
  }
  return null;
}

/**
 * Wire the canvas up. `onHotspot` runs for hotspot clicks, `onInventory` for
 * inventory clicks, `onHover` for every pointer move. Returns a function that
 * removes the listeners again.
 */
export function attachInput(canvas, callbacks) {
  let hover = { x: -1, y: -1 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  function onMove(event) {
    hover = toCanvas(event);
    callbacks.onHover(hover.x, hover.y);
  }

  function onClick(event) {
    const point = toCanvas(event);
    callbacks.onClick(point.x, point.y);
  }

  function onLeave() {
    hover = { x: -1, y: -1 };
    callbacks.onHover(-1, -1);
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onClick);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.style.touchAction = 'none';

  return () => {
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerdown', onClick);
    canvas.removeEventListener('pointerleave', onLeave);
  };
}
