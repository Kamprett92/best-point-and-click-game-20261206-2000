// input.js — mouse and keyboard: hover, click-to-walk, inventory, shortcuts.
// One job: turn a pointer or a key into a game move, and say what is hovered.

import { HOTSPOT_ANCHORS } from './world.js';
import { INVENTORY_BOXES } from './render.js';
import { VIEW_W, VIEW_H } from './config.js';

/** Is a point inside a box? The pockets and the hotspots both ask this. */
function insideBox(px, py, b) {
  return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
}

/** What the pointer rests on: a hotspot, an inventory pocket, or open scene. */
export function hoverAt(state, px, py) {
  for (const [id, a] of Object.entries(HOTSPOT_ANCHORS)) {
    const dx = px - a.x;
    const dy = py - a.y;
    if (dx * dx + dy * dy <= (a.r + 14) * (a.r + 14)) return { kind: 'hotspot', id };
  }
  for (let i = 0; i < INVENTORY_BOXES.length; i++) {
    if (insideBox(px, py, INVENTORY_BOXES[i])) return { kind: 'item', index: i };
  }
  return { kind: 'scene', x: px, y: py };
}

/** The cursor the pointer should wear over this hover. */
export function cursorFor(hover) {
  if (!hover) return 'default';
  if (hover.kind === 'hotspot' || hover.kind === 'item') return 'pointer';
  return 'default';
}

/** Convert a client pointer position to the game's logical coordinates. */
export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

/** The keys the game answers: 1-3 pick a pocket, R restarts, M mutes, Esc clears. */
export function keyAction(key) {
  if (key === '1' || key === '2' || key === '3') return { type: 'select', index: Number(key) - 1 };
  if (key === 'r' || key === 'R') return { type: 'restart' };
  if (key === 'm' || key === 'M') return { type: 'mute' };
  if (key === 'Escape') return { type: 'clear' };
  return null;
}
