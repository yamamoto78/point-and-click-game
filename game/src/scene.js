// scene.js — paints the whole cliff-top scene on the canvas: dusk sky, storm sea,
// the lighthouse, the cottage, the sea-chest, the two keepers. All art is drawn in
// code; there are no image files. Positions are fixed so every render is identical.

import { WALK_Y } from './state.js';

/** Deterministic pseudo-random: the same seed draws the same stars every time. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 70 }, () => ({
  x: rand() * 1280,
  y: rand() * 300,
  r: 0.6 + rand() * 1.4,
  tw: rand() * Math.PI * 2,
}));
const TUFTS = Array.from({ length: 46 }, () => ({
  x: rand() * 1280,
  y: 640 + rand() * 66,
  h: 6 + rand() * 10,
}));
const GULLS = [
  { x: 300, y: 120, s: 1 },
  { x: 420, y: 90, s: 0.8 },
  { x: 640, y: 150, s: 1.1 },
];

// Hotspot anchors on the canvas (the puzzle module owns the hit boxes).
export const ANCHORS = {
  keyHook: { x: 296, y: 452 },
  seaChest: { x: 486, y: 596 },
  elias: { x: 905, y: 560 },
  lampRoom: { x: 1092, y: 168 },
  cottageDoor: { x: 210, y: 520 },
};

/** The whole painted scene, drawn every frame. `t` is seconds since boot. */
export function drawScene(ctx, state, t) {
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawCliff(ctx);
  drawCottage(ctx, state);
  drawSeaChest(ctx, state);
  drawLighthouse(ctx, state, t);
  drawElias(ctx, state, t);
  drawMara(ctx, state, t);
  drawPathDetails(ctx);
  if (state.lampLit) drawBeam(ctx, t);
}

/** Dusk gradient, stars, moon and slow storm clouds. */
function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, '#1d2447');
  sky.addColorStop(0.45, '#4a3a6b');
  sky.addColorStop(0.75, '#b45a3c');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 470);

  for (const s of STARS) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffeecf';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low moon, clear of the lighthouse roof.
  ctx.fillStyle = '#f7e8c4';
  ctx.beginPath();
  ctx.arc(928, 82, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5a4';
  ctx.beginPath();
  ctx.arc(940, 74, 26, 0, Math.PI * 2);
  ctx.fill();

  drawCloud(ctx, 180 + ((t * 4) % 1400) - 140, 78, 190, '#2c2f55', 0.9);
  drawCloud(ctx, 620 + ((t * 3) % 1200) - 120, 52, 150, '#33365e', 0.85);
  drawCloud(ctx, 900, 170, 220, '#3a2f52', 0.75);

  for (const g of GULLS) {
    const gx = g.x + Math.sin(t * 0.5 + g.x) * 12;
    const gy = g.y + Math.cos(t * 0.8 + g.x) * 6;
    ctx.strokeStyle = '#1c1c30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx - 8 * g.s, gy, 8 * g.s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(gx + 8 * g.s, gy, 8 * g.s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function drawCloud(ctx, x, y, w, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, 26, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w / 4, y + 10, w / 3, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w / 4, y + 8, w / 3.2, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** The storm sea with rolling wave lines and a distant ship. */
function drawSea(ctx, t) {
  const sea = ctx.createLinearGradient(0, 400, 0, 560);
  sea.addColorStop(0, '#5a4a6e');
  sea.addColorStop(0.4, '#2e3d5e');
  sea.addColorStop(1, '#1a2440');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 400, 1280, 160);

  ctx.strokeStyle = 'rgba(255, 210, 160, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 424 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.2 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Moon road on the water, under the moon.
  ctx.fillStyle = 'rgba(247, 232, 196, 0.16)';
  ctx.beginPath();
  ctx.moveTo(868, 410);
  ctx.lineTo(988, 410);
  ctx.lineTo(1038, 556);
  ctx.lineTo(818, 556);
  ctx.closePath();
  ctx.fill();

  // Distant ship, fighting the swell.
  const bob = Math.sin(t * 0.9) * 3;
  ctx.fillStyle = '#141428';
  ctx.beginPath();
  ctx.moveTo(180, 452 + bob);
  ctx.lineTo(268, 452 + bob);
  ctx.lineTo(252, 468 + bob);
  ctx.lineTo(196, 468 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(216, 428 + bob, 5, 26);
  ctx.fillRect(238, 436 + bob, 4, 18);
  ctx.fillStyle = '#f7e8c4';
  ctx.fillRect(224, 440 + bob, 4, 4);
}

/** The cliff ground, path and grass. */
function drawCliff(ctx) {
  const ground = ctx.createLinearGradient(0, 540, 0, 720);
  ground.addColorStop(0, '#4c5a3a');
  ground.addColorStop(0.35, '#3d4a30');
  ground.addColorStop(1, '#2a3322');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 540, 640, 556);
  ctx.quadraticCurveTo(960, 572, 1280, 552);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Worn dirt path.
  ctx.fillStyle = '#6b5a41';
  ctx.beginPath();
  ctx.moveTo(60, 720);
  ctx.quadraticCurveTo(400, 640, 760, 660);
  ctx.quadraticCurveTo(1040, 676, 1280, 650);
  ctx.lineTo(1280, 720);
  ctx.lineTo(60, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(120 + i * 100, 690 - (i % 3) * 12, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The keeper's stone cottage: warm window, door, and the key hook beside it. */
function drawCottage(ctx, state) {
  // Walls.
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(120, 430, 210, 150);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let y = 448; y < 570; y += 22) {
    ctx.beginPath();
    ctx.moveTo(120, y);
    ctx.lineTo(330, y);
    ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = '#5d3a2e';
  ctx.beginPath();
  ctx.moveTo(100, 434);
  ctx.lineTo(225, 356);
  ctx.lineTo(350, 434);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2d24';
  ctx.beginPath();
  ctx.moveTo(100, 434);
  ctx.lineTo(225, 356);
  ctx.lineTo(350, 434);
  ctx.lineTo(338, 434);
  ctx.lineTo(225, 372);
  ctx.lineTo(112, 434);
  ctx.closePath();
  ctx.fill();
  // Chimney with a lazy smoke curl.
  ctx.fillStyle = '#6e6258';
  ctx.fillRect(292, 372, 22, 44);
  ctx.fillStyle = 'rgba(230, 225, 210, 0.5)';
  ctx.beginPath();
  ctx.arc(303, 356, 7, 0, Math.PI * 2);
  ctx.arc(310, 342, 9, 0, Math.PI * 2);
  ctx.arc(318, 326, 11, 0, Math.PI * 2);
  ctx.fill();
  // Warm window.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(262, 470, 46, 52);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(267, 475, 36, 42);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(285, 475);
  ctx.lineTo(285, 517);
  ctx.moveTo(267, 496);
  ctx.lineTo(303, 496);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(150, 486, 56, 94);
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(156, 492, 44, 82);
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath();
  ctx.arc(194, 536, 4, 0, Math.PI * 2);
  ctx.fill();
  // The brass key hook beside the door — empty once the key is taken.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(296, 440);
  ctx.lineTo(296, 452);
  ctx.stroke();
  if (!state.hasKey) {
    ctx.strokeStyle = '#d8b25e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(296, 460, 7, 0.4, Math.PI * 1.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(296, 467);
    ctx.lineTo(296, 478);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(296, 482, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** The locked sea-chest, lid open once the key has turned. */
function drawSeaChest(ctx, state) {
  const x = 440;
  const y = 566;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x + 46, y + 34, 58, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x, y, 92, 34);
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(x + 4, y + 4, 84, 12);
  // Iron bands.
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(x + 12, y, 8, 34);
  ctx.fillRect(x + 72, y, 8, 34);
  if (state.chestOpen) {
    // Open lid, swung back.
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x + 92, y + 2);
    ctx.lineTo(x + 84, y - 34);
    ctx.lineTo(x + 8, y - 34);
    ctx.closePath();
    ctx.fill();
    // Warm glow from inside: oil and flint are gone once taken.
    if (state.hasOil && state.hasFlint) {
      ctx.fillStyle = 'rgba(255, 202, 106, 0.25)';
      ctx.fillRect(x + 8, y - 6, 76, 8);
    }
  } else {
    // Closed lid and brass lock.
    ctx.fillStyle = '#7d5230';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 92, y);
    ctx.lineTo(x + 84, y - 16);
    ctx.lineTo(x + 8, y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8b25e';
    ctx.fillRect(x + 40, y - 6, 12, 16);
    ctx.beginPath();
    ctx.arc(x + 46, y - 8, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The lighthouse: striped tower, gallery, lamp room — the scene's focal point. */
function drawLighthouse(ctx, state, t) {
  const x = 1030;
  const baseY = 600;
  // Rock plinth.
  ctx.fillStyle = '#55504a';
  ctx.beginPath();
  ctx.moveTo(x - 78, baseY);
  ctx.lineTo(x - 58, baseY - 46);
  ctx.lineTo(x + 58, baseY - 46);
  ctx.lineTo(x + 78, baseY);
  ctx.closePath();
  ctx.fill();
  // Tower, red and cream bands.
  const bands = ['#b8442e', '#f2e6cf', '#b8442e', '#f2e6cf', '#b8442e'];
  const topY = 210;
  const bandH = (baseY - 46 - topY) / bands.length;
  for (let i = 0; i < bands.length; i++) {
    const y0 = topY + i * bandH;
    const w0 = 96 - i * 7;
    const w1 = 96 - (i + 1) * 7;
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, y0);
    ctx.lineTo(x + w0 / 2, y0);
    ctx.lineTo(x + w1 / 2, y0 + bandH);
    ctx.lineTo(x - w1 / 2, y0 + bandH);
    ctx.closePath();
    ctx.fill();
  }
  // Shading on the tower's night side.
  ctx.fillStyle = 'rgba(20, 20, 50, 0.25)';
  ctx.beginPath();
  ctx.moveTo(x + 10, topY);
  ctx.lineTo(x + 48, topY);
  ctx.lineTo(x + 30, baseY - 46);
  ctx.lineTo(x + 10, baseY - 46);
  ctx.closePath();
  ctx.fill();
  // Gallery railing.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(x - 58, 196, 116, 8);
  for (let i = 0; i < 9; i++) ctx.fillRect(x - 54 + i * 13, 176, 3, 20);
  ctx.fillRect(x - 58, 174, 116, 4);
  // Lamp room.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(x - 44, 128, 88, 48);
  const lit = state.lampLit;
  const glow = lit ? 1 : 0.25;
  ctx.fillStyle = lit ? '#ffe9a8' : '#3d3a2e';
  ctx.fillRect(x - 36, 134, 72, 36);
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 12, 134);
  ctx.lineTo(x - 12, 170);
  ctx.moveTo(x + 12, 134);
  ctx.lineTo(x + 12, 170);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.moveTo(x - 50, 128);
  ctx.lineTo(x, 100);
  ctx.lineTo(x + 50, 128);
  ctx.closePath();
  ctx.fill();
  // Lamp glow halo once lit.
  if (lit) {
    const halo = ctx.createRadialGradient(x, 152, 8, x, 152, 130);
    halo.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    halo.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 130, 22, 260, 260);
  }
  void glow;
  void t;
}

/** Old Elias, the lighthouse's retired keeper, lantern in hand. */
function drawElias(ctx, state, t) {
  const x = 905;
  const y = WALK_Y;
  const sway = Math.sin(t * 0.8) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Long blue coat.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 62);
  ctx.quadraticCurveTo(x - 20, y - 20, x - 24, y);
  ctx.lineTo(x + 24, y);
  ctx.quadraticCurveTo(x + 20, y - 20, x + 16, y - 62);
  ctx.closePath();
  ctx.fill();
  // Shoulders and head.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.arc(x, y - 66, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 82, 12, 0, Math.PI * 2);
  ctx.fill();
  // White beard and cap.
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 76);
  ctx.quadraticCurveTo(x, y - 52, x + 10, y - 76);
  ctx.quadraticCurveTo(x, y - 68, x - 10, y - 76);
  ctx.fill();
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.arc(x, y - 88, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 13, y - 90, 26, 4);
  // Lantern arm, swinging gently, warm light.
  const lx = x + 26 + sway;
  const ly = y - 44;
  ctx.strokeStyle = '#2e4a6b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 56);
  ctx.lineTo(lx, ly);
  ctx.stroke();
  const halo = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 34);
  halo.addColorStop(0, 'rgba(255, 202, 106, 0.7)');
  halo.addColorStop(1, 'rgba(255, 202, 106, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, ly + 8, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 6, ly, 12, 16);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(lx - 4, ly + 3, 8, 10);
  void state;
}

/** Mara, the young keeper: red hooded coat, readable by silhouette. */
function drawMara(ctx, state, t) {
  const x = state.keeperX;
  const y = WALK_Y;
  const walking = state.walkTarget !== null;
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 1.4) * 0.8;
  const dir = state.keeperFacing;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, stepping when walking.
  const step = walking ? Math.sin(t * 9) * 7 : 0;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 26);
  ctx.lineTo(x - 6 + step, y);
  ctx.moveTo(x + 4, y - 26);
  ctx.lineTo(x + 6 - step, y);
  ctx.stroke();
  // Red coat.
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 58);
  ctx.quadraticCurveTo(x - 17, y - 22, x - 19, y - 24);
  ctx.lineTo(x + 19, y - 24);
  ctx.quadraticCurveTo(x + 17, y - 22, x + 13, y - 58);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#b83a2e';
  ctx.beginPath();
  ctx.arc(x, y - 66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x + dir * 4, y - 64, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(x + dir * 7, y - 66, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Satchel strap.
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 56);
  ctx.lineTo(x + 12, y - 30);
  ctx.stroke();
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(x + dir * 8 - 6, y - 34, 12, 10);
}

/** Grass tufts, pebbles and wildflowers along the path. */
function drawPathDetails(ctx) {
  ctx.strokeStyle = '#5a6b42';
  ctx.lineWidth = 2;
  for (const tuft of TUFTS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 3, tuft.y - tuft.h);
    ctx.moveTo(tuft.x + 3, tuft.y);
    ctx.lineTo(tuft.x + 5, tuft.y - tuft.h * 0.8);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a86a';
  for (const [fx, fy] of [[700, 640], [760, 668], [380, 652], [980, 640]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The lit lamp's beam, sweeping slowly over the sea. */
function drawBeam(ctx, t) {
  const x = 1092;
  const y = 152;
  const angle = -0.5 + 0.45 * Math.sin(t * 0.35);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(900, -90);
  ctx.lineTo(900, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Pulsing glint markers over hotspots the player can use right now. */
export function drawHotspotMarkers(ctx, hotspots, focusIndex, t) {
  hotspots.forEach((h, i) => {
    if (!h.visible) return;
    const pulse = 0.55 + 0.35 * Math.sin(t * 2.4 + i);
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = i === focusIndex ? 3 : 2;
    ctx.beginPath();
    ctx.arc(h.marker.x, h.marker.y, i === focusIndex ? 15 : 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(h.marker.x, h.marker.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}
