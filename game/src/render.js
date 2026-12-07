// render.js — everything drawn over the world: hotspots, dialogue, inventory, titles.
// One job: the interface the player reads and clicks, painted on top of the scene.

import { VIEW_W, VIEW_H, ITEMS } from './config.js';
import { HOTSPOT_ANCHORS } from './world.js';
import { drawWorld, drawMara, drawBeam, drawFireflies } from './world.js';

// Hotspot labels, in the order they are offered to the player.
const HOTSPOT_LABELS = {
  lantern: 'The Great Lantern',
  gull: 'Salty the Gull',
  chest: 'The Supply Chest',
  clock: 'The Tide Clock',
};

// The inventory strip's boxes, left to right, drawn fresh each frame.
export const INVENTORY_BOXES = [
  { x: 470, y: 656, w: 92, h: 52 },
  { x: 576, y: 656, w: 92, h: 52 },
  { x: 682, y: 656, w: 92, h: 52 },
];

/** One frame: world, beam, Mara, hotspots, dialogue, inventory, title, win banner. */
export function render(ctx, state, hover) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawWorld(ctx, state);
  drawBeam(ctx, state);
  drawMara(ctx, state);
  drawFireflies(ctx, state);
  drawHotspots(ctx, state, hover);
  drawDialogue(ctx, state);
  drawInventory(ctx, state, hover);
  if (state.showTitle) drawTitle(ctx, state);
  if (state.won) drawWinBanner(ctx, state);
}

/** The glowing rings and labels over each hotspot; the hovered one answers back. */
function drawHotspots(ctx, state, hover) {
  for (const [id, anchor] of Object.entries(HOTSPOT_ANCHORS)) {
    const isHover = hover && hover.kind === 'hotspot' && hover.id === id;
    const pulse = 1 + Math.sin(state.time * 2.4 + anchor.x) * 0.08;
    const r = anchor.r * pulse;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.55;
    ctx.strokeStyle = isHover ? '#ffe9a8' : '#f2e3c6';
    ctx.lineWidth = isHover ? 4 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A small gold dot marks the exact spot to click.
    ctx.fillStyle = isHover ? '#ffe9a8' : '#e8b64c';
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y, isHover ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // The label rides above the ring; the hovered one is bold and bright.
    ctx.font = isHover ? 'bold 17px Georgia, serif' : '15px Georgia, serif';
    ctx.textAlign = 'center';
    const label = HOTSPOT_LABELS[id];
    const w = ctx.measureText(label).width + 22;
    const lx = anchor.x - w / 2;
    const ly = anchor.y - anchor.r - 34;
    ctx.fillStyle = isHover ? 'rgba(30, 24, 44, 0.92)' : 'rgba(30, 24, 44, 0.72)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = isHover ? '#ffe9a8' : '#f2e3c6';
    ctx.fillText(label, anchor.x, ly + 18);
  }
}

/** The dialogue line: speaker's name, then their words, on a parchment strip. */
function drawDialogue(ctx, state) {
  const x = 90;
  const y = 580;
  const w = VIEW_W - 180;
  const h = 52;
  ctx.fillStyle = 'rgba(24, 20, 38, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(state.dialogueSpeaker, x + 18, y + 21);
  ctx.fillStyle = '#f2e3c6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(state.dialogue, x + 18, y + 42, w - 36);
}

/** The inventory strip: a labelled row of pockets holding Mara's objects. */
function drawInventory(ctx, state, hover) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e3c6';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('POCKETS', 470, 648);

  for (let i = 0; i < INVENTORY_BOXES.length; i++) {
    const box = INVENTORY_BOXES[i];
    const itemId = state.inventory[i];
    const isSelected = itemId && state.selectedItem === itemId;
    const isHover = hover && hover.kind === 'item' && hover.index === i;
    ctx.fillStyle = isSelected ? 'rgba(232, 182, 76, 0.35)' : 'rgba(24, 20, 38, 0.82)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffe9a8' : isHover ? '#f2e3c6' : '#8a7a5a';
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.stroke();
    if (!itemId) {
      ctx.fillStyle = 'rgba(242, 227, 198, 0.35)';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', box.x + box.w / 2, box.y + 30);
      continue;
    }
    drawItemIcon(ctx, itemId, box.x + 16, box.y + 10);
    const item = ITEMS[itemId];
    ctx.fillStyle = '#f2e3c6';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, box.x + box.w / 2, box.y + 46);
  }
  // A hint for the selected object, so a click never feels wasted.
  if (state.selectedItem) {
    ctx.fillStyle = '#e8b64c';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${ITEMS[state.selectedItem].name} selected \u2014 click a hotspot to use it.`, 790, 688);
  }
}

/** The little painted icon for one inventory object. */
function drawItemIcon(ctx, itemId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(8, 8, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, 13);
    ctx.lineTo(28, 27);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 21);
    ctx.lineTo(27, 16);
    ctx.moveTo(25, 24);
    ctx.lineTo(30, 19);
    ctx.stroke();
  } else if (itemId === 'fireflies') {
    ctx.fillStyle = 'rgba(120, 160, 190, 0.9)';
    ctx.beginPath();
    ctx.roundRect(2, 2, 26, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#d8ffb0';
    for (const [fx, fy] of [[10, 12], [19, 9], [16, 19]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.roundRect(4, 10, 22, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#8a8f98';
    ctx.fillRect(22, 4, 8, 8);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(12, 18, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The title card: the game's name over the upper scene, leaving the dialogue
 *  and pockets strips below it fully visible, so the cover still shows the game. */
function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20, 16, 34, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 574);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Keeper\u2019s Last Light', VIEW_W / 2, 210);
  ctx.fillStyle = '#f2e3c6';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A point and click tale from Gull Rock', VIEW_W / 2, 252);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('The lantern is dark and the fog is coming. Help Mara relight it before nightfall.', VIEW_W / 2, 300);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 17px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('Click anywhere to begin', VIEW_W / 2, 352);
  ctx.globalAlpha = 1;
}

/** The win banner: the beam is turning, and the ships are safe tonight. */
function drawWinBanner(ctx, state) {
  ctx.textAlign = 'center';
  const w = 560;
  // Shifted left so it never covers the lantern's hotspot label.
  const x = (VIEW_W - w) / 2 - 120;
  ctx.fillStyle = 'rgba(24, 20, 38, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, 60, w, 64, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('The light is back!', x + w / 2, 88);
  ctx.fillStyle = '#f2e3c6';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Gull Rock shines again \u2014 press R to play once more.', x + w / 2, 112);
}
