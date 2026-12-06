// The Lantern Keeper — dialogue: every line the game can say, and Milo's
// memory. Milo is the workshop cat; what he says depends on what the player
// has already done, so talking to him twice is never the same line twice.

import { clockText } from './state.js';

/**
 * Milo's reply when the player talks to him. He remembers: whether the player
 * has found the key, oiled the lantern, or lit it changes what he says, and
 * once the lantern burns he purrs instead of nagging.
 */
export function miloLine(state) {
  const f = state.flags;
  if (f.lanternLit) return 'Milo stretches in the warm light. "There it is. Home again."';
  if (f.lanternOiled) return 'Milo sniffs the air. "Oil. Good. Now it needs a spark — the matches are in the old coat."';
  if (f.cabinetOpened) return 'Milo opens one eye. "Oil, at last. The lantern drinks it, you know."';
  if (f.drawerOpened) return 'Milo flicks an ear toward the cabinet. "A key. The cabinet keeps the oil, you know."';
  if (f.miloMet) return 'Milo yawns. "The dark is coming. The lantern, human. The lantern."';
  return 'Mrrp. The dark is coming, and the lantern is cold.';
}

/** Narration for looking at something that is not part of the puzzle chain. */
export function lookLine(state, hotspotId) {
  switch (hotspotId) {
    case 'clock':
      return `The clock reads ${clockText(state)}. Dusk is coming, minute by minute.`;
    case 'window':
      return 'Beyond the glass, the valley sinks into blue dusk. The first stars are out.';
    case 'door':
      return state.flags.lanternLit
        ? 'The garden door stands open. Fireflies drift in on the warm air.'
        : 'The door is shut fast. It only opens when the lantern burns.';
    case 'lantern':
      if (state.flags.lanternLit) return 'The lantern burns steady and gold, and the whole workshop glows.';
      if (state.flags.lanternOiled) return 'The wick glistens with oil. It needs a spark now — a match.';
      return 'A brass lantern, cold and dry. It needs oil before it will burn.';
    case 'drawer':
      return state.flags.drawerOpened
        ? 'The drawer hangs open, empty now but for a smell of cedar.'
        : 'The workbench drawer. Something small rattles inside when you nudge it.';
    case 'cabinet':
      if (state.flags.cabinetOpened) return 'The cabinet holds only dust and spare clock hands now.';
      return 'A tall cabinet, locked. The keyhole is shaped like a tiny gear.';
    case 'coat':
      return state.flags.coatSearched
        ? 'Only lint in the coat pockets now.'
        : 'An old coat on its hook, smelling of rain and pipe smoke.';
    default:
      return '';
  }
}

/** What the game says when the player tries an item on the wrong thing. */
export function wrongUseLine(itemId, hotspotId) {
  if (itemId === 'brass-key' && hotspotId !== 'cabinet') {
    return 'The little brass key fits nothing here. Its keyhole is shaped like a gear.';
  }
  if (itemId === 'oil-can' && hotspotId !== 'lantern') {
    return 'No — the oil belongs in the lantern, not here.';
  }
  if (itemId === 'matches' && hotspotId !== 'lantern') {
    return 'Striking a match here would only waste it. The lantern is what needs a spark.';
  }
  return 'That does not work here.';
}
