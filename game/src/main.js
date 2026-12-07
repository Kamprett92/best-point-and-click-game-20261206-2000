// main.js — the game itself: loop, walking, and what each hotspot does.
// One job: wire the world, the interface and the input into a playable game.

import { VIEW_W, VIEW_H, LINES, MARA_START_X, MARA_Y, WALK_SPEED } from './config.js';
import { HOTSPOT_ANCHORS } from './world.js';
import { newState, hasItem, giveItem, say, lightLantern } from './state.js';
import { render } from './render.js';
import { hoverAt, cursorFor, toGameCoords, keyAction } from './input.js';
import { applyShot } from './shots.js';
import { playClick, playUnlock, playLight, playChirp, playPickup, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = newState();
let hover = null;
let last = performance.now();

// The canvas always draws at the logical size; CSS scales it to the window.
function resize() {
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
}
resize();
window.addEventListener('resize', resize);

/** Announce a line for screen readers, so the game is not silent to them. */
function announce(text) {
  status.textContent = text;
}

/** Mara walks to a spot, then the queued move runs when she arrives. */
let onArrive = null;
function walkTo(x, then) {
  state.walkTarget = Math.max(90, Math.min(VIEW_W - 90, x));
  state.facing = state.walkTarget >= state.maraX ? 1 : -1;
  state.walking = true;
  onArrive = then || null;
  playClick();
}

/** One frame: move Mara, then paint. */
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.walking && state.walkTarget !== null) {
    const dx = state.walkTarget - state.maraX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      state.maraX = state.walkTarget;
      state.walking = false;
      state.walkTarget = null;
      const done = onArrive;
      onArrive = null;
      if (done) done();
    } else {
      state.maraX += Math.sign(dx) * step;
    }
  }
  render(ctx, state, hover);
  requestAnimationFrame(frame);
}

/** What happens when Mara reaches a hotspot and uses it. */
function useHotspot(id) {
  if (id === 'gull') {
    state.metGull = true;
    playChirp();
    if (state.lanternLit) say(state, 'Salty', LINES.gullLit);
    else if (state.lanternOiled) say(state, 'Salty', LINES.gullAfterOil);
    else if (state.chestOpen) say(state, 'Salty', LINES.gullAfterChest);
    else say(state, 'Salty', LINES.gullFirst);
  } else if (id === 'chest') {
    if (state.chestOpen) {
      say(state, 'Mara', 'Mara: Empty now, except for the smell of pine oil.');
    } else if (!hasItem(state, 'key')) {
      say(state, 'Mara', LINES.chestLocked);
    } else {
      state.chestOpen = true;
      giveItem(state, 'oil');
      playUnlock();
      playPickup();
      say(state, 'Mara', LINES.chestOpen);
    }
  } else if (id === 'lantern') {
    if (state.lanternLit) {
      say(state, 'Mara', 'Mara: The beam is turning. Beautiful.');
    } else if (!state.lanternOiled) {
      if (hasItem(state, 'oil')) {
        // The oil goes in the first time Mara reaches the lantern with it.
        state.lanternOiled = true;
        playClick();
        say(state, 'Mara', LINES.lanternFilled);
      } else {
        say(state, 'Mara', LINES.lanternDry);
      }
    } else if (!hasItem(state, 'fireflies')) {
      say(state, 'Mara', 'Mara: The oil is in. It still needs a spark.');
    } else {
      lightLantern(state);
      playLight();
    }
  } else if (id === 'clock') {
    say(state, 'Mara', LINES.clock);
  }
  announce(state.dialogue);
}

/** A click on a hotspot: walk over first, then use it. */
function clickHotspot(id) {
  const anchor = HOTSPOT_ANCHORS[id];
  walkTo(anchor.x + (id === 'lantern' ? -120 : 0), () => useHotspot(id));
}

/** A click on an inventory pocket: select it, or say what it is. */
function clickItem(index) {
  const itemId = state.inventory[index];
  if (!itemId) return;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  playClick();
}

/** A click on open scene: Mara strolls there, nothing more. */
function clickScene(x) {
  walkTo(x, null);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  hover = hoverAt(state, p.x, p.y);
  canvas.style.cursor = cursorFor(hover);
});

canvas.addEventListener('pointerdown', (e) => {
  if (state.showTitle) {
    state.showTitle = false;
    playClick();
    return;
  }
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  const hit = hoverAt(state, p.x, p.y);
  if (hit.kind === 'hotspot') clickHotspot(hit.id);
  else if (hit.kind === 'item') clickItem(hit.index);
  else clickScene(p.x);
});

window.addEventListener('keydown', (e) => {
  const action = keyAction(e.key);
  if (!action) return;
  if (action.type === 'select') {
    const itemId = state.inventory[action.index];
    if (itemId) {
      state.selectedItem = itemId;
      playClick();
    }
  } else if (action.type === 'restart') {
    state = newState();
    state.showTitle = false;
    hover = null;
    announce(LINES.intro);
  } else if (action.type === 'mute') {
    toggleMute();
  } else if (action.type === 'clear') {
    state.selectedItem = null;
    say(state, 'Mara', LINES.walkHint);
  }
});

// A handle for play-testing: the live state, read-only from outside the game.
window.__keeperState = () => state;

// Screenshot presets (?shot=start|play|lantern|end&seed=1) set the scene before
// the first frame, so a screenshot is a real render of the game's own code.
applyShot(state, new URLSearchParams(window.location.search));
window.__shotReady = false;
requestAnimationFrame(frame);
// The first painted frame is the signal the screenshot script waits for.
requestAnimationFrame(() => {
  window.__shotReady = true;
});
