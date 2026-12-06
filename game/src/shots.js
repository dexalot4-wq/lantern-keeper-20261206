// The Lantern Keeper — screenshot scenes behind ?shot=start|play|puzzle|end.
// Each one plays the real game forward from a fresh state, using the same
// resolveClick the player uses, so every frame is what a short game really
// looks like — and the same seed always gives the same frame.

import { resolveClick } from './puzzle.js';

/**
 * Stage the named scene on a fresh game object and return the screen to draw
 * and the hover position that shows the cursor label (or null).
 * - start: the title screen over the painted workshop.
 * - play: mid-game — key and oil collected, matches in hand, Milo talking.
 * - puzzle: the lantern oiled, a match selected, ready to light it.
 * - end: the lantern lit, the win screen over the glowing workshop.
 */
export function stageShot(name, game) {
  game.reset();
  if (name === 'play') {
    resolveClick(game.state, 'drawer', null);
    resolveClick(game.state, 'cabinet', null);
    resolveClick(game.state, 'coat', null);
    resolveClick(game.state, 'milo', null);
    game.screen = 'play';
    game.hover = { x: 640, y: 230 }; // over the lantern: "Look at the lantern"
    return;
  }
  if (name === 'puzzle') {
    resolveClick(game.state, 'drawer', null);
    resolveClick(game.state, 'cabinet', null);
    resolveClick(game.state, 'coat', null);
    resolveClick(game.state, 'lantern', 'oil-can');
    game.state.selectedItem = 'matches';
    game.screen = 'play';
    game.hover = { x: 640, y: 230 }; // over the lantern: "Use Matches on brass lantern"
    return;
  }
  if (name === 'end') {
    resolveClick(game.state, 'drawer', null);
    resolveClick(game.state, 'cabinet', null);
    resolveClick(game.state, 'coat', null);
    resolveClick(game.state, 'lantern', 'oil-can');
    resolveClick(game.state, 'lantern', 'matches');
    resolveClick(game.state, 'door', null);
    game.screen = 'win';
    game.hover = { x: -1, y: -1 };
    return;
  }
  // Anything else is the title screen.
  game.screen = 'title';
  game.hover = { x: -1, y: -1 };
}
