// state.js — the whole game state in one plain object, and the moves that change it.
// One job: what is true about the story right now (flags, inventory, dialogue).

import { ITEMS, LINES } from './config.js';

/** A fresh game: Mara at the path, key and fireflies already in her pocket. */
export function newState() {
  return {
    // Where Mara stands, and where she is walking to (null when still).
    maraX: 300,
    walkTarget: null,
    facing: 1,
    walking: false,
    // Story flags, in puzzle order.
    chestOpen: false,
    lanternOiled: false,
    lanternLit: false,
    metGull: false,
    won: false,
    // The inventory strip, left to right.
    inventory: [ITEMS.key.id, ITEMS.fireflies.id],
    selectedItem: null,
    // The dialogue line shown at the bottom of the screen.
    dialogue: LINES.intro,
    dialogueSpeaker: 'Mara',
    // Title card over the scene until the first click.
    showTitle: true,
    // Seconds since the scene opened (drives the waves and the fireflies).
    time: 0,
  };
}

/** Does the inventory hold this item? */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Add an item once; returns true when it was new. */
export function giveItem(state, id) {
  if (hasItem(state, id)) return false;
  state.inventory.push(id);
  return true;
}

/** Take an item out of the inventory; returns true when it was held. */
export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at < 0) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
  return true;
}

/** Say a line, naming who speaks it. */
export function say(state, speaker, line) {
  state.dialogueSpeaker = speaker;
  state.dialogue = line;
}

/** The win: the lantern is lit and the beam is turning. */
export function lightLantern(state) {
  state.lanternLit = true;
  state.won = true;
  say(state, 'Mara', LINES.lanternLit);
}

/** Which beat of the puzzle the story is on: start, chest, oil, or lit. */
export function storyBeat(state) {
  if (state.lanternLit) return 'lit';
  if (state.lanternOiled) return 'oil';
  if (state.chestOpen) return 'chest';
  return 'start';
}
