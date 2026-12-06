// The Lantern Keeper — game state: one fresh object per playthrough, plus the
// small helpers that read and change it. Nothing here draws or listens; it only
// remembers what the player has done, so the NPC and the puzzle can react.

import { DAY_START_MINUTES } from './config.js';

/** A brand-new playthrough: dusk, a cold lantern, an empty inventory. */
export function newState() {
  return {
    minutes: DAY_START_MINUTES,
    inventory: [], // item ids, in the order they were picked up
    selectedItem: null, // the inventory item the player is holding up to use
    flags: {
      drawerOpened: false,
      cabinetOpened: false,
      coatSearched: false,
      lanternOiled: false,
      lanternLit: false,
      doorOpened: false,
      miloMet: false,
      won: false,
    },
    // What the dialogue bar shows right now.
    dialogue: {
      speaker: 'Narrator',
      text: 'Dusk settles over the workshop. The brass lantern hangs cold — light it before night falls.',
    },
    // How many actions the player has taken (the win screen reports it).
    actions: 0,
    // The last hotspot the player clicked, for the renderer's hover memory.
    lastClicked: null,
  };
}

/** True when the inventory holds the named item. */
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

/** Pick an item up (no duplicates). It is not auto-selected: the player picks
 * an item up again to use it, so a fresh pickup never gets "used" on the next
 * hotspot by accident. */
export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

/** Take an item out of the inventory (used up) and clear the selection. */
export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

/** Move the clock on and count the action, after anything the player does. */
export function advanceClock(state) {
  state.minutes += 5;
  state.actions += 1;
}

/** "5:40 PM" style clock text for the wall clock and the win screen. */
export function clockText(state) {
  const hours24 = Math.floor(state.minutes / 60) % 24;
  const minutes = state.minutes % 60;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  return `${hours12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** 0 at dusk start, 1 once night has fully fallen — drives the sky darkening. */
export function darkness(state) {
  const span = 50; // minutes from first dusk to full night
  const t = (state.minutes - DAY_START_MINUTES) / span;
  return Math.max(0, Math.min(1, t));
}

/** Replace the dialogue bar with a new line. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}
