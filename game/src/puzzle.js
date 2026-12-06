// The Lantern Keeper — puzzle logic: what happens when the player clicks a
// hotspot, with or without an inventory item held up to use on it. The chain
// is a small story, not "combine everything": the key opens the cabinet, the
// cabinet gives the oil, the oil feeds the lantern, the match lights it.

import { addItem, advanceClock, hasItem, removeItem, say } from './state.js';
import { lookLine, miloLine, wrongUseLine } from './dialogue.js';

/**
 * Resolve one click on a hotspot. `itemId` is the selected inventory item, or
 * null for a plain click. Returns a sound name for audio.js: 'click', 'pickup',
 * 'unlock', 'pour', 'light', 'win' or 'error'. The state is changed in place.
 */
export function resolveClick(state, hotspotId, itemId) {
  const f = state.flags;
  state.lastClicked = hotspotId;
  advanceClock(state);

  // The garden door opens on a plain click once the lantern burns, even when
  // the player is still holding an item up: the puzzle is solved, and no
  // selected match should stand between the player and the win.
  if (hotspotId === 'door' && f.lanternLit && !f.won) {
    f.doorOpened = true;
    f.won = true;
    say(state, 'Narrator', 'The lantern burns gold. The garden door swings open — and Milo trots out into the fireflies.');
    return 'win';
  }

  // Using an item on a hotspot always beats a plain look.
  if (itemId) return useItemOn(state, hotspotId, itemId);

  switch (hotspotId) {
    case 'drawer': {
      if (!f.drawerOpened) {
        f.drawerOpened = true;
        addItem(state, 'brass-key');
        say(state, 'Narrator', 'Inside the drawer: a small brass key, still warm from the day’s work.');
        return 'pickup';
      }
      say(state, 'Narrator', lookLine(state, 'drawer'));
      return 'click';
    }
    case 'cabinet': {
      if (!f.cabinetOpened) {
        if (hasItem(state, 'brass-key')) {
          f.cabinetOpened = true;
          addItem(state, 'oil-can');
          say(state, 'Narrator', 'The brass key turns with a soft click. Inside the cabinet: a squat can of lamp oil.');
          return 'unlock';
        }
        say(state, 'Narrator', lookLine(state, 'cabinet'));
        return 'error';
      }
      say(state, 'Narrator', lookLine(state, 'cabinet'));
      return 'click';
    }
    case 'coat': {
      if (!f.coatSearched) {
        f.coatSearched = true;
        addItem(state, 'matches');
        say(state, 'Narrator', 'A matchbox in the coat pocket. Three matches left — enough, if you are careful.');
        return 'pickup';
      }
      say(state, 'Narrator', lookLine(state, 'coat'));
      return 'click';
    }
    case 'lantern': {
      say(state, 'Narrator', lookLine(state, 'lantern'));
      return f.lanternLit ? 'win' : 'click';
    }
    case 'milo': {
      f.miloMet = true;
      say(state, 'Milo', miloLine(state));
      return 'click';
    }
    case 'door': {
      if (f.lanternLit && !f.doorOpened) {
        f.doorOpened = true;
        f.won = true;
        say(state, 'Narrator', 'The lantern burns gold. The garden door swings open — and Milo trots out into the fireflies.');
        return 'win';
      }
      say(state, 'Narrator', lookLine(state, 'door'));
      return f.lanternLit ? 'win' : 'error';
    }
    default: {
      say(state, 'Narrator', lookLine(state, hotspotId));
      return 'click';
    }
  }
}

/** Use the selected inventory item on a hotspot. */
function useItemOn(state, hotspotId, itemId) {
  const f = state.flags;

  if (itemId === 'brass-key' && hotspotId === 'cabinet' && !f.cabinetOpened) {
    f.cabinetOpened = true;
    addItem(state, 'oil-can');
    say(state, 'Narrator', 'The brass key turns with a soft click. Inside the cabinet: a squat can of lamp oil.');
    return 'unlock';
  }
  if (itemId === 'oil-can' && hotspotId === 'lantern' && !f.lanternOiled) {
    f.lanternOiled = true;
    removeItem(state, 'oil-can');
    say(state, 'Narrator', 'You tip the oil into the lantern. The wick drinks it in, dark and glistening.');
    return 'pour';
  }
  if (itemId === 'matches' && hotspotId === 'lantern') {
    if (!f.lanternOiled) {
      say(state, 'Narrator', 'The wick is dry — a match would only scorch it. Oil first.');
      return 'error';
    }
    if (!f.lanternLit) {
      f.lanternLit = true;
      state.selectedItem = null; // the match is spent; nothing stays selected
      say(state, 'Milo', 'The match flares — and the lantern catches, gold and warm. Milo purrs.');
      return 'light';
    }
    say(state, 'Narrator', 'The lantern already burns steady and gold.');
    return 'click';
  }

  // Right item, wrong place — or an item already spent — gets a gentle refusal.
  say(state, 'Narrator', wrongUseLine(itemId, hotspotId));
  return 'error';
}

/** True once the lantern burns and the garden door stands open. */
export function hasWon(state) {
  return state.flags.won;
}
