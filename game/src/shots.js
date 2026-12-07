// shots.js — screenshot presets: each ?shot= name sets one honest game state.
// One job: put the game into a real, reachable moment for the screenshot script.

import { LINES } from './config.js';
import { giveItem, say } from './state.js';

/**
 * Read the shot name from the page's query (?shot=start|play|lantern|end) and set
 * the state to that moment of play. With no ?shot= the game opens fresh, title
 * and all. Every preset is a state the player can reach by clicking: nothing
 * here is painted only for the camera.
 */
export function applyShot(state, query) {
  const shot = query.get('shot');
  if (!shot) return 'none';
  state.showTitle = shot === 'start';
  state.maraX = 300;
  // Each shot sits at a different moment of the evening, so the waves, the
  // fireflies and the beam never repeat exactly between screenshots.
  state.time = shot === 'lantern' ? 6 : shot === 'end' ? 11 : shot === 'play' ? 3 : 0;
  if (shot === 'start') {
    // The opening: title over the scene, key and fireflies in Mara's pockets.
    say(state, 'Mara', LINES.intro);
  } else if (shot === 'play') {
    // Mid-game: the chest is open, oil in hand, and Salty has advice.
    state.chestOpen = true;
    giveItem(state, 'oil');
    state.maraX = 520;
    state.facing = 1;
    say(state, 'Salty', LINES.gullAfterChest);
  } else if (shot === 'lantern') {
    // The lantern is full and waiting for its spark.
    state.chestOpen = true;
    giveItem(state, 'oil');
    state.lanternOiled = true;
    state.maraX = 800;
    state.facing = 1;
    say(state, 'Mara', LINES.lanternFilled);
  } else if (shot === 'end') {
    // The win: the beam is turning and the gull is cheering.
    state.chestOpen = true;
    giveItem(state, 'oil');
    state.lanternOiled = true;
    state.lanternLit = true;
    state.won = true;
    state.maraX = 760;
    state.facing = 1;
    say(state, 'Salty', LINES.gullLit);
  }
  return shot;
}
