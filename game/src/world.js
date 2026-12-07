// world.js — the painted scene: dusk sky, sea, Gull Rock and the lighthouse.
// One job: draw the world itself (no HUD, no character logic) onto the canvas.

import { PALETTE, VIEW_W, VIEW_H, MARA_Y } from './config.js';
import { makeRng, range } from './random.js';

// Fixed scenery, laid out once from a seed so every run paints the same rock.
const rng = makeRng(20261206);
const clouds = Array.from({ length: 7 }, () => ({
  x: range(rng, 0, VIEW_W),
  y: range(rng, 40, 190),
  w: range(rng, 120, 260),
  h: range(rng, 18, 34),
  drift: range(rng, 2, 6),
}));
const waveCrests = Array.from({ length: 26 }, (_, i) => ({
  x: range(rng, 0, VIEW_W),
  y: 470 + i * 9,
  len: range(rng, 40, 130),
  phase: range(rng, 0, Math.PI * 2),
}));
const grassTufts = Array.from({ length: 40 }, () => ({
  x: range(rng, 0, VIEW_W),
  y: range(rng, 600, 640),
  h: range(rng, 8, 18),
}));
const stars = Array.from({ length: 60 }, () => ({
  x: range(rng, 0, VIEW_W),
  y: range(rng, 0, 220),
  r: range(rng, 0.6, 1.8),
  twinkle: range(rng, 0, Math.PI * 2),
}));

/** The lighthouse tower: x of its centre, ground y, and the lantern room's box. */
export const TOWER = { x: 930, groundY: 560, topY: 150 };
export const LANTERN_ROOM = { x: 872, y: 96, w: 116, h: 62 };

/** The hotspots' painted anchors, for hover rings and walk targets. */
export const HOTSPOT_ANCHORS = {
  lantern: { x: 930, y: 120, r: 62 },
  gull: { x: 640, y: 452, r: 46 },
  chest: { x: 470, y: 556, r: 52 },
  clock: { x: 180, y: 470, r: 48 },
};

/** Paint the whole backdrop: sky, sun, sea, rock, tower, chest, clock, gull post. */
export function drawWorld(ctx, state) {
  drawSky(ctx, state.time);
  drawSea(ctx, state.time);
  drawRock(ctx);
  drawTower(ctx, state);
  drawChest(ctx, state);
  drawClockPost(ctx);
  drawGullPost(ctx, state);
  drawGrass(ctx);
}

/** Dusk gradient, low sun, drifting clouds and the first stars. */
function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 480);

  // Stars fading in as the light goes.
  for (const s of stars) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.6 + s.twinkle));
    ctx.globalAlpha = a * 0.7;
    ctx.fillStyle = '#ffe9c4';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The low sun, half sunk behind the sea haze.
  const sun = ctx.createRadialGradient(300, 430, 8, 300, 430, 130);
  sun.addColorStop(0, PALETTE.sunCore);
  sun.addColorStop(0.5, 'rgba(232, 149, 107, 0.55)');
  sun.addColorStop(1, 'rgba(232, 149, 107, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(140, 280, 320, 200);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(300, 430, 34, 0, Math.PI * 2);
  ctx.fill();

  // Clouds, warm underneath, drifting slowly with the wind.
  for (const c of clouds) {
    const x = ((c.x + t * c.drift) % (VIEW_W + 320)) - 160;
    ctx.fillStyle = 'rgba(242, 200, 170, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, c.y, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(90, 70, 110, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, c.y + 8, c.w / 2.4, c.h / 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two distant gulls, crossing the dusk on their way home.
  ctx.strokeStyle = 'rgba(30, 24, 44, 0.8)';
  ctx.lineWidth = 2.5;
  for (const [bx, by, flap] of [[820, 120, 0], [880, 150, 1]]) {
    const x = ((bx + t * 12) % (VIEW_W + 200)) - 100;
    const w = Math.sin(t * 5 + flap * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 12, by + w);
    ctx.quadraticCurveTo(x, by - 6, x, by);
    ctx.quadraticCurveTo(x, by - 6, x + 12, by + w);
    ctx.stroke();
  }
}

/** The sea: layered bands with travelling crest lines and a sun road. */
function drawSea(ctx, t) {
  const sea = ctx.createLinearGradient(0, 440, 0, 640);
  sea.addColorStop(0, PALETTE.seaShallow);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 440, VIEW_W, 200);

  // The sun's road on the water.
  ctx.fillStyle = 'rgba(255, 217, 160, 0.20)';
  ctx.beginPath();
  ctx.moveTo(230, 470);
  ctx.lineTo(370, 470);
  ctx.lineTo(430, 640);
  ctx.lineTo(170, 640);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(220, 235, 240, 0.35)';
  ctx.lineWidth = 2;
  for (const w of waveCrests) {
    const x = w.x + Math.sin(t * 0.7 + w.phase) * 14;
    ctx.beginPath();
    ctx.moveTo(x, w.y);
    ctx.quadraticCurveTo(x + w.len / 2, w.y - 5, x + w.len, w.y);
    ctx.stroke();
  }
}

/** Gull Rock: the island the lighthouse stands on, with a worn footpath. */
function drawRock(ctx) {
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(220, 590, 480, 610);
  ctx.quadraticCurveTo(760, 636, 980, 606);
  ctx.quadraticCurveTo(1150, 588, 1280, 612);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Lighter stone catching the last sun on the rock's edge.
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(220, 590, 480, 610);
  ctx.quadraticCurveTo(760, 636, 980, 606);
  ctx.quadraticCurveTo(1150, 588, 1280, 612);
  ctx.lineTo(1280, 628);
  ctx.quadraticCurveTo(1000, 622, 700, 646);
  ctx.quadraticCurveTo(380, 626, 0, 656);
  ctx.closePath();
  ctx.fill();

  // The footpath Mara walks, from the chest to the tower door.
  ctx.strokeStyle = '#8a6f5a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(150, 622);
  ctx.quadraticCurveTo(480, 606, 880, 612);
  ctx.stroke();
  ctx.strokeStyle = '#a8876d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(150, 622);
  ctx.quadraticCurveTo(480, 606, 880, 612);
  ctx.stroke();
}

/** The lighthouse: striped tower, gallery rail, and the lantern room. */
function drawTower(ctx, state) {
  const { x, groundY, topY } = TOWER;
  // Tower body, wider at the base, in red and cream bands.
  const bands = [
    [groundY, 470, PALETTE.towerRed],
    [470, 380, PALETTE.towerCream],
    [380, 300, PALETTE.towerRed],
    [300, 220, PALETTE.towerCream],
    [220, topY + 30, PALETTE.towerRed],
  ];
  for (const [y0, y1, colour] of bands) {
    const w0 = 118 - ((groundY - y0) / (groundY - topY)) * 26;
    const w1 = 118 - ((groundY - y1) / (groundY - topY)) * 26;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, y0);
    ctx.lineTo(x - w1 / 2, y1);
    ctx.lineTo(x + w1 / 2, y1);
    ctx.lineTo(x + w0 / 2, y0);
    ctx.closePath();
    ctx.fill();
  }
  // Shading on the tower's night side.
  ctx.fillStyle = 'rgba(40, 30, 60, 0.25)';
  ctx.beginPath();
  ctx.moveTo(x + 20, topY + 30);
  ctx.lineTo(x + 46, topY + 30);
  ctx.lineTo(x + 59, groundY);
  ctx.lineTo(x + 30, groundY);
  ctx.closePath();
  ctx.fill();

  // The door at the tower's foot.
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.moveTo(x - 18, groundY);
  ctx.lineTo(x - 14, groundY - 52);
  ctx.quadraticCurveTo(x, groundY - 64, x + 14, groundY - 52);
  ctx.lineTo(x + 18, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + 8, groundY - 26, 3, 0, Math.PI * 2);
  ctx.fill();

  // Gallery deck and rail above the tower.
  ctx.fillStyle = '#2c2530';
  ctx.fillRect(x - 62, topY + 18, 124, 12);
  ctx.strokeStyle = '#2c2530';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 58, topY + 18);
  ctx.lineTo(x - 58, topY - 6);
  ctx.moveTo(x + 58, topY + 18);
  ctx.lineTo(x + 58, topY - 6);
  ctx.lineTo(x - 58, topY - 6);
  ctx.closePath();
  ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 24, topY + 18);
    ctx.lineTo(x + i * 24, topY - 6);
    ctx.stroke();
  }

  // The lantern room: glass panes, and the lamp inside.
  const room = LANTERN_ROOM;
  ctx.fillStyle = '#20242e';
  ctx.fillRect(room.x - 6, room.y - 8, room.w + 12, 14);
  ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#3a4a5a';
  ctx.fillRect(room.x, room.y, room.w, room.h);
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 5;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(room.x + (room.w / 4) * i, room.y);
    ctx.lineTo(room.x + (room.w / 4) * i, room.y + room.h);
    ctx.stroke();
  }
  ctx.strokeRect(room.x, room.y, room.w, room.h);
  // The lamp: a warm core once lit, a cold coil before.
  ctx.fillStyle = state.lanternLit ? '#fff3c4' : '#5a6a7a';
  ctx.beginPath();
  ctx.arc(x, room.y + room.h / 2, state.lanternLit ? 13 : 9, 0, Math.PI * 2);
  ctx.fill();
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(x, room.y + 30, 6, x, room.y + 30, 90);
    glow.addColorStop(0, 'rgba(255, 240, 180, 0.85)');
    glow.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, room.y - 60, 180, 180);
  }
  // The cap and the little weather vane.
  ctx.fillStyle = '#8a2f22';
  ctx.beginPath();
  ctx.moveTo(room.x - 10, room.y - 8);
  ctx.lineTo(x, room.y - 34);
  ctx.lineTo(room.x + room.w + 10, room.y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c2530';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, room.y - 34);
  ctx.lineTo(x, room.y - 52);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, room.y - 54, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** The supply chest on the path: shut until the brass key opens it. */
function drawChest(ctx, state) {
  const cx = 470;
  const cy = 566;
  ctx.fillStyle = '#5a3d24';
  ctx.beginPath();
  ctx.roundRect(cx - 42, cy - 26, 84, 46, 6);
  ctx.fill();
  ctx.fillStyle = state.chestOpen ? '#7a5230' : '#6b4a2c';
  ctx.beginPath();
  if (state.chestOpen) {
    // Lid swung back, showing the oil can inside.
    ctx.moveTo(cx - 42, cy - 26);
    ctx.lineTo(cx - 52, cy - 58);
    ctx.lineTo(cx + 32, cy - 58);
    ctx.lineTo(cx + 42, cy - 26);
    ctx.closePath();
  } else {
    ctx.roundRect(cx - 42, cy - 46, 84, 24, [10, 10, 0, 0]);
  }
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy - 26);
  ctx.lineTo(cx + 42, cy - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 26);
  ctx.lineTo(cx, cy - 8);
  ctx.stroke();
  if (!state.chestOpen) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // The oil can, glinting inside the open chest.
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(cx - 10, cy - 24, 20, 18);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(cx + 8, cy - 30, 10, 8);
  }
}

/** The tide clock on its post, hands near the fog hour. */
function drawClockPost(ctx) {
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(180, 560);
  ctx.lineTo(180, 440);
  ctx.stroke();
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.arc(180, 424, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 3;
  ctx.stroke();
  // A painted wave for the tide mark, and hands at ten to dusk.
  ctx.strokeStyle = '#2f6f6a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(160, 436);
  ctx.quadraticCurveTo(170, 428, 180, 436);
  ctx.quadraticCurveTo(190, 444, 200, 436);
  ctx.stroke();
  ctx.strokeStyle = '#2c2530';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 424);
  ctx.lineTo(180, 402);
  ctx.moveTo(180, 424);
  ctx.lineTo(196, 430);
  ctx.stroke();
  ctx.fillStyle = '#c93b2e';
  ctx.beginPath();
  ctx.arc(180, 424, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** The signpost where Salty the gull perches and watches the sea. */
function drawGullPost(ctx, state) {
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(640, 560);
  ctx.lineTo(640, 452);
  ctx.stroke();
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(600, 470, 80, 20);
  ctx.fillStyle = '#2c2530';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', 640, 484);

  // Salty: white body, grey wing, orange beak, one bright eye.
  const bob = Math.sin(state.time * 1.4) * 2;
  const gx = 640;
  const gy = 452 + bob;
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.ellipse(gx, gy, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.ellipse(gx - 6, gy - 2, 18, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.arc(gx + 20, gy - 14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8873a';
  ctx.beginPath();
  ctx.moveTo(gx + 29, gy - 16);
  ctx.lineTo(gx + 42, gy - 12);
  ctx.lineTo(gx + 29, gy - 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.arc(gx + 23, gy - 17, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Thin legs gripping the post.
  ctx.strokeStyle = '#e8873a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx - 6, gy + 16);
  ctx.lineTo(gx - 6, gy + 24);
  ctx.moveTo(gx + 6, gy + 16);
  ctx.lineTo(gx + 6, gy + 24);
  ctx.stroke();
}

/** Grass tufts along the path's edge, catching the last light. */
function drawGrass(ctx) {
  ctx.strokeStyle = '#5a7d4a';
  ctx.lineWidth = 2;
  for (const g of grassTufts) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x - 4, g.y - g.h);
    ctx.moveTo(g.x + 3, g.y);
    ctx.lineTo(g.x + 5, g.y - g.h * 0.8);
    ctx.stroke();
  }
}

/** Mara, the keeper: teal coat, red scarf, hair in a bun, lantern in hand. */
export function drawMara(ctx, state) {
  const x = state.maraX;
  const y = MARA_Y;
  const bob = state.walking ? Math.abs(Math.sin(state.time * 9)) * 4 : Math.sin(state.time * 1.2) * 1.5;
  const dir = state.facing;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);

  // Soft shadow on the path.
  ctx.fillStyle = 'rgba(20, 16, 28, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coat: a long teal bell from shoulders to boots.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.quadraticCurveTo(-18, -10, -16, 0);
  ctx.lineTo(16, 0);
  ctx.quadraticCurveTo(18, -10, 14, -46);
  ctx.quadraticCurveTo(0, -54, -14, -46);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and belt.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(0, -34, 2.5, 0, Math.PI * 2);
  ctx.arc(0, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(-15, -14, 30, 5);

  // Head and hair bun.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(2, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.arc(0, -66, 11, Math.PI, Math.PI * 2);
  ctx.arc(8, -70, 5, 0, Math.PI * 2);
  ctx.fill();

  // The red scarf, its tail lifting in the sea wind.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-12, -52, 24, 7);
  const flutter = Math.sin(state.time * 3) * 3;
  ctx.beginPath();
  ctx.moveTo(-10, -50);
  ctx.quadraticCurveTo(-26, -46 + flutter, -30, -36 + flutter);
  ctx.lineTo(-22, -32 + flutter);
  ctx.quadraticCurveTo(-14, -42, -8, -46);
  ctx.closePath();
  ctx.fill();

  // Arm holding her little hand lantern, swinging as she walks.
  const swing = state.walking ? Math.sin(state.time * 9) * 6 : 0;
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -44);
  ctx.lineTo(22, -28 + swing);
  ctx.stroke();
  ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#8a6f4a';
  ctx.beginPath();
  ctx.roundRect(18, -26 + swing, 12, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#2c2530';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, -26 + swing, 12, 16);
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(24, -18 + swing, 2, 24, -18 + swing, 22);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.7)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, -42 + swing, 48, 48);
  }

  // Boots.
  ctx.fillStyle = '#2c2018';
  ctx.fillRect(-13, -4, 10, 6);
  ctx.fillRect(3, -4, 10, 6);

  ctx.restore();
}

/** The three fireflies from Mara's jar, circling the lantern once it is lit. */
export function drawFireflies(ctx, state) {
  if (!state.lanternLit) return;
  for (let i = 0; i < 3; i++) {
    const a = state.time * 0.9 + (i * Math.PI * 2) / 3;
    const x = 930 + Math.cos(a) * 70;
    const y = 120 + Math.sin(a * 1.3) * 26;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 14);
    glow.addColorStop(0, 'rgba(190, 255, 140, 0.9)');
    glow.addColorStop(1, 'rgba(190, 255, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 14, y - 14, 28, 28);
    ctx.fillStyle = '#d8ffb0';
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The beam, sweeping the dusk once the lantern is lit. */
export function drawBeam(ctx, state) {
  if (!state.lanternLit) return;
  const angle = -0.5 + Math.sin(state.time * 0.45) * 0.55;
  ctx.save();
  ctx.translate(930, 126);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, -560, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-560, -70);
  ctx.lineTo(-560, 70);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
