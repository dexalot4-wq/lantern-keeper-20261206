// The Lantern Keeper — render: everything the player sees, painted on one
// 2D canvas with gradients and shapes (no image files, no network). The scene
// is a clockmaker's workshop at dusk: window, clock, workbench, cabinet, coat,
// rug, Milo the cat, and the brass lantern whose light changes the whole room.

import {
  CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_HEIGHT, DIALOGUE_Y, GLINT_HOTSPOTS,
  HOTSPOTS, INVENTORY_HEIGHT, INVENTORY_Y, PALETTE, SCENE_HEIGHT,
} from './config.js';
import { ITEMS } from './config.js';
import { clockText, darkness } from './state.js';
import { cursorLabel, hotspotAt } from './input.js';

/** Wrap text to lines that fit `maxWidth`, for the dialogue bar. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** A soft radial glow centred at (x, y). */
function glow(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 4, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** The whole frame: scene, dialogue bar, inventory strip, hover label. */
export function drawScene(ctx, state, hover, timeMs) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawWorkshop(ctx, state, timeMs);
  drawHotspotGlints(ctx, state, timeMs);
  drawHover(ctx, state, hover);
  drawDialogueBar(ctx, state);
  drawInventory(ctx, state, hover);
  if (hover && hover.x >= 0) drawCursorLabel(ctx, state, hover);
}

/** The painted workshop: wall, floor, window, clock, furniture, cat, lantern. */
function drawWorkshop(ctx, state, timeMs) {
  const dark = darkness(state);
  const lit = state.flags.lanternLit;

  // Wall: warm plaster that cools as night falls.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, shade(PALETTE.wall, -dark * 60));
  wall.addColorStop(1, shade(PALETTE.wallDark, -dark * 50));
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);

  // Wainscot line and skirting board.
  ctx.fillStyle = shade(PALETTE.wood, -dark * 40);
  ctx.fillRect(0, 520, CANVAS_WIDTH, 8);
  ctx.fillRect(0, 528, CANVAS_WIDTH, 20);

  // Floor: wooden planks with a soft sheen.
  const floor = ctx.createLinearGradient(0, 548, 0, SCENE_HEIGHT);
  floor.addColorStop(0, shade(PALETTE.floorLight, -dark * 45));
  floor.addColorStop(1, shade(PALETTE.floor, -dark * 45));
  ctx.fillStyle = floor;
  ctx.fillRect(0, 548, CANVAS_WIDTH, SCENE_HEIGHT - 548);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 566; y < SCENE_HEIGHT; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }

  drawWindow(ctx, dark, timeMs);
  drawWallClock(ctx, state);
  drawShelf(ctx, dark);
  drawWorkbench(ctx, state, dark);
  drawCabinet(ctx, state, dark);
  drawCoat(ctx, state, dark);
  drawDoor(ctx, state, dark);
  drawRug(ctx, dark);
  drawMilo(ctx, state, timeMs);
  drawLantern(ctx, state, timeMs);

  // Lantern light warms the whole room once it burns.
  if (lit) glow(ctx, 640, 260, 520, 'rgba(255,190,90,0.55)', 0.5);
  // Night darkens the room until the lantern is lit.
  if (dark > 0 && !lit) {
    ctx.fillStyle = `rgba(8,12,34,${(dark * 0.35).toFixed(2)})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  }
}

/** The window: a dusk sky that deepens with the clock, hills, stars, a moon. */
function drawWindow(ctx, dark, timeMs) {
  const x = 66;
  const y = 76;
  const w = 234;
  const h = 304;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  const top = mix('#e8975a', '#1c2b52', dark);
  const bottom = mix('#7d5a8a', '#0d1530', dark);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Stars fade in as dusk deepens.
  if (dark > 0.25) {
    ctx.fillStyle = '#ffffff';
    const stars = [[30, 30], [90, 60], [150, 24], [200, 80], [60, 110], [180, 130], [120, 90]];
    for (const [sx, sy] of stars) {
      ctx.globalAlpha = 0.4 + 0.6 * dark;
      ctx.fillRect(x + sx, y + sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  // A small moon.
  ctx.fillStyle = '#f5eeda';
  ctx.beginPath();
  ctx.arc(x + 185, y + 52, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(x + 178, y + 46, 14, 0, Math.PI * 2);
  ctx.fill();

  // Hills on the sill line.
  ctx.fillStyle = mix('#4a3a5e', '#0a1026', dark);
  ctx.beginPath();
  ctx.moveTo(x, y + h - 40);
  ctx.quadraticCurveTo(x + 80, y + h - 90, x + 150, y + h - 45);
  ctx.quadraticCurveTo(x + 200, y + h - 70, x + w, y + h - 38);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Window frame and crossbars, with a painted-wood sill.
  ctx.strokeStyle = '#3a2618';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x - 8, y + h, w + 16, 14);
}

/** The wall clock, its hands reading the game's own time. */
function drawWallClock(ctx, state) {
  const cx = 520;
  const cy = 120;
  const radius = 52;
  ctx.fillStyle = '#2e1f14';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1f14';
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(angle) * (radius - 8), cy - Math.cos(angle) * (radius - 8), i % 3 === 0 ? 3 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const hours = (state.minutes / 60) % 12;
  const minutes = state.minutes % 60;
  const hourAngle = ((hours + minutes / 60) / 12) * Math.PI * 2;
  const minuteAngle = (minutes / 60) * Math.PI * 2;
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourAngle) * 26, cy - Math.cos(hourAngle) * 26);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minuteAngle) * 40, cy - Math.cos(minuteAngle) * 40);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** A shelf of jars, books and a tiny potted plant. */
function drawShelf(ctx, dark) {
  ctx.fillStyle = shade('#5d4128', -dark * 40);
  ctx.fillRect(330, 196, 220, 12);
  const jars = ['#7fae7a', '#c98a4b', '#8a6fae', '#b85c5c'];
  jars.forEach((color, i) => {
    ctx.fillStyle = shade(color, -dark * 40);
    ctx.beginPath();
    ctx.ellipse(360 + i * 48, 176, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shade('#3a2b1c', -dark * 40);
    ctx.fillRect(350 + i * 48, 150, 20, 8);
  });
  // Books leaning on the right end.
  ctx.fillStyle = shade('#7d2e3d', -dark * 40);
  ctx.fillRect(520, 158, 12, 38);
  ctx.fillStyle = shade('#2e5d7d', -dark * 40);
  ctx.fillRect(534, 162, 12, 34);
}

/** The workbench with its drawer (open once the player has looked inside). */
function drawWorkbench(ctx, state, dark) {
  ctx.fillStyle = shade(PALETTE.wood, -dark * 40);
  ctx.fillRect(60, 470, 360, 18);
  ctx.fillStyle = shade('#3a2618', -dark * 40);
  ctx.fillRect(76, 488, 14, 72);
  ctx.fillRect(390, 488, 14, 72);
  // Drawer front; slides out when opened.
  const open = state.flags.drawerOpened ? 26 : 0;
  ctx.fillStyle = shade('#6e4a2f', -dark * 40);
  ctx.fillRect(88, 484, 122, 62);
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 3;
  ctx.strokeRect(88 + open * 0.4, 484, 122, 62);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(149 + open * 0.4, 515, 7, 0, Math.PI * 2);
  ctx.fill();
  // Tools resting on the bench: a hammer, a gear, a screwdriver.
  ctx.fillStyle = shade('#8a8f96', -dark * 40);
  ctx.fillRect(250, 452, 44, 10);
  ctx.fillRect(268, 462, 8, 22);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(340, 458, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.wood, -dark * 40);
  ctx.beginPath();
  ctx.arc(340, 458, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** The tall cabinet; its door stands ajar once unlocked with the brass key. */
function drawCabinet(ctx, state, dark) {
  ctx.fillStyle = shade('#4a3220', -dark * 40);
  ctx.fillRect(858, 196, 204, 364);
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 4;
  ctx.strokeRect(858, 196, 204, 364);
  if (state.flags.cabinetOpened) {
    // Open door, warm dark inside, empty shelves.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(872, 210, 176, 336);
    ctx.fillStyle = shade('#6e4a2f', -dark * 40);
    ctx.fillRect(872, 300, 176, 8);
    ctx.fillRect(872, 410, 176, 8);
    ctx.fillStyle = shade('#7a5736', -dark * 40);
    ctx.beginPath();
    ctx.moveTo(858, 196);
    ctx.lineTo(918, 220);
    ctx.lineTo(918, 540);
    ctx.lineTo(858, 560);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2e1f14';
    ctx.lineWidth = 3;
    ctx.strokeRect(872, 210, 176, 336);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1024, 380, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e1f14';
    ctx.beginPath();
    ctx.arc(1024, 380, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The old coat on its hook, with the matchbox pocket. */
function drawCoat(ctx, state, dark) {
  ctx.fillStyle = shade('#3a2b1c', -dark * 40);
  ctx.fillRect(818, 186, 8, 26);
  ctx.fillStyle = shade('#5d4a6e', -dark * 40);
  ctx.beginPath();
  ctx.moveTo(788, 210);
  ctx.quadraticCurveTo(778, 300, 792, 348);
  ctx.lineTo(846, 348);
  ctx.quadraticCurveTo(856, 290, 850, 210);
  ctx.closePath();
  ctx.fill();
  // Sleeves.
  ctx.fillStyle = shade('#52405f', -dark * 40);
  ctx.beginPath();
  ctx.moveTo(790, 224);
  ctx.quadraticCurveTo(772, 290, 782, 330);
  ctx.lineTo(796, 330);
  ctx.quadraticCurveTo(790, 280, 798, 232);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade('#3a2b1c', -dark * 40);
  ctx.fillRect(806, 300, 26, 18);
}

/** The garden door: shut until the lantern burns, then open onto fireflies. */
function drawDoor(ctx, state, dark) {
  const open = state.flags.lanternLit;
  ctx.fillStyle = shade('#4a3220', -dark * 40);
  ctx.fillRect(1080, 276, 162, 284);
  if (open) {
    const garden = ctx.createLinearGradient(0, 290, 0, 560);
    garden.addColorStop(0, '#1c2b52');
    garden.addColorStop(1, '#2e5d3a');
    ctx.fillStyle = garden;
    ctx.fillRect(1094, 290, 134, 256);
    ctx.fillStyle = '#f5eeda';
    const flies = [[1110, 330], [1160, 380], [1200, 320], [1130, 440], [1190, 480]];
    for (const [fx, fy] of flies) {
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(fx);
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = shade('#6e4a2f', -dark * 40);
    ctx.fillRect(1094, 290, 16, 256);
  } else {
    ctx.fillStyle = shade('#5d4128', -dark * 40);
    ctx.fillRect(1094, 290, 134, 256);
    ctx.strokeStyle = '#2e1f14';
    ctx.lineWidth = 3;
    ctx.strokeRect(1094, 290, 134, 256);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1206, 420, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The round rug Milo sleeps on. */
function drawRug(ctx, dark) {
  ctx.fillStyle = shade(PALETTE.rug, -dark * 40);
  ctx.beginPath();
  ctx.ellipse(660, 600, 170, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = shade(PALETTE.rugTrim, -dark * 40);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(660, 600, 148, 32, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(660, 600, 110, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** Milo the cat: curled asleep until the lantern burns, then sitting up. */
function drawMilo(ctx, state, timeMs) {
  const awake = state.flags.lanternLit;
  const x = 660;
  const y = 596;
  const breathe = Math.sin(timeMs / 600) * 2;
  ctx.fillStyle = '#c96f2e';
  if (!awake) {
    // Curled asleep: a round body, a tail wrapped around, one ear showing.
    ctx.beginPath();
    ctx.ellipse(x, y, 62, 30 + breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 18, y - 18, 30, 20, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 42, y - 32);
    ctx.lineTo(x - 30, y - 48);
    ctx.lineTo(x - 20, y - 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a8541f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 30, y + 8, 26, 0.4, Math.PI * 1.2);
    ctx.stroke();
    // Closed eye.
    ctx.strokeStyle = '#5d2e12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 22, y - 20, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    // A soft "Z" drifting up while he sleeps.
    ctx.fillStyle = 'rgba(243,230,200,0.85)';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', x + 34, y - 44 + Math.sin(timeMs / 900) * 4);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', x + 48, y - 58 + Math.sin(timeMs / 900 + 1) * 4);
  } else {
    // Sitting up, awake, tail curled beside him.
    ctx.beginPath();
    ctx.ellipse(x, y, 46, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 34, 26, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 58);
    ctx.lineTo(x - 22, y - 82);
    ctx.lineTo(x - 8, y - 62);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 62);
    ctx.lineTo(x + 20, y - 84);
    ctx.lineTo(x + 30, y - 58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a8541f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 44, y + 10);
    ctx.quadraticCurveTo(x + 78, y - 6, x + 66, y - 40);
    ctx.stroke();
    // Open green eyes and a pink nose.
    ctx.fillStyle = '#2e5d3a';
    ctx.beginPath();
    ctx.arc(x - 14, y - 40, 4, 0, Math.PI * 2);
    ctx.arc(x + 2, y - 40, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d96f7a';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 30);
    ctx.lineTo(x - 3, y - 30);
    ctx.lineTo(x - 6, y - 26);
    ctx.closePath();
    ctx.fill();
  }
}

/** The brass lantern, hanging by its chain; it glows and flickers when lit. */
function drawLantern(ctx, state, timeMs) {
  const cx = 640;
  const top = 168;
  const lit = state.flags.lanternLit;
  const oiled = state.flags.lanternOiled;
  // Chain from the ceiling beam.
  ctx.strokeStyle = '#2e1f14';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 40);
  ctx.lineTo(cx, top);
  ctx.stroke();
  // Warm halo while it burns, flickering gently.
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(timeMs / 130);
    glow(ctx, cx, top + 70, 200 * flicker, 'rgba(255,190,90,0.8)', 0.55 * flicker);
  }
  // Brass cap and base.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 34, top + 8);
  ctx.lineTo(cx + 34, top + 8);
  ctx.lineTo(cx + 24, top + 26);
  ctx.lineTo(cx - 24, top + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 40, top + 26, 80, 8);
  // Glass panels.
  const glass = ctx.createLinearGradient(cx - 34, 0, cx + 34, 0);
  glass.addColorStop(0, 'rgba(180,210,230,0.5)');
  glass.addColorStop(0.5, 'rgba(230,240,250,0.65)');
  glass.addColorStop(1, 'rgba(180,210,230,0.5)');
  ctx.fillStyle = glass;
  ctx.fillRect(cx - 34, top + 34, 68, 78);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 34, top + 34, 68, 78);
  ctx.beginPath();
  ctx.moveTo(cx, top + 34);
  ctx.lineTo(cx, top + 112);
  ctx.stroke();
  // The wick glistens once oiled; the flame dances once lit.
  if (oiled && !lit) {
    ctx.fillStyle = 'rgba(40,26,8,0.9)';
    ctx.fillRect(cx - 4, top + 86, 8, 26);
    ctx.fillStyle = 'rgba(255,220,120,0.5)';
    ctx.fillRect(cx - 4, top + 86, 3, 26);
  }
  if (lit) {
    const wobble = Math.sin(timeMs / 90) * 3;
    const flame = ctx.createLinearGradient(0, top + 112, 0, top + 44);
    flame.addColorStop(0, '#ff7a1a');
    flame.addColorStop(0.6, '#ffc23a');
    flame.addColorStop(1, '#fff3b0');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(cx + wobble, top + 112);
    ctx.quadraticCurveTo(cx - 18 + wobble, top + 82, cx + wobble, top + 46);
    ctx.quadraticCurveTo(cx + 18 + wobble, top + 82, cx + wobble, top + 112);
    ctx.fill();
  }
  // Base.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 40, top + 112, 80, 10);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 30, top + 122, 60, 8);
}

/** Pulsing glints on the puzzle hotspots so they read as usable at a glance. */
function drawHotspotGlints(ctx, state, timeMs) {
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 500);
  for (const id of GLINT_HOTSPOTS) {
    const spot = HOTSPOTS.find((s) => s.id === id);
    if (!spot) continue;
    if (id === 'lantern' && state.flags.lanternLit) continue;
    if (id === 'drawer' && state.flags.drawerOpened) continue;
    if (id === 'cabinet' && state.flags.cabinetOpened) continue;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    ctx.strokeStyle = `rgba(255,220,120,${(0.25 + 0.45 * pulse).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8);
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255,240,180,${(0.5 + 0.5 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx, spot.y + 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The dashed outline and label for the hotspot under the pointer. */
function drawHover(ctx, state, hover) {
  if (!hover || hover.x < 0) return;
  const spot = hotspotAt(hover.x, hover.y);
  if (!spot) return;
  ctx.strokeStyle = 'rgba(255,220,120,0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 5]);
  ctx.strokeRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12);
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(20,12,6,0.85)';
  ctx.font = 'bold 15px Georgia, serif';
  const label = spot.label;
  const width = ctx.measureText(label).width + 20;
  const lx = Math.min(Math.max(spot.x + spot.w / 2 - width / 2, 8), CANVAS_WIDTH - width - 8);
  const ly = Math.max(spot.y - 34, 8);
  ctx.fillRect(lx, ly, width, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, lx + 10, ly + 18);
}

/** The dialogue bar: speaker name and the current line, wrapped. */
function drawDialogueBar(ctx, state) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, DIALOGUE_Y + 1, CANVAS_WIDTH - 2, DIALOGUE_HEIGHT - 2);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${state.dialogue.speaker}:`, 24, DIALOGUE_Y + 24);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, CANVAS_WIDTH - 48);
  lines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, 24, DIALOGUE_Y + 46 + index * 20);
  });
}

/** The inventory strip: slots with painted icons, the selected one raised. */
function drawInventory(ctx, state, hover) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 26);
  ctx.fillText(clockText(state), CANVAS_WIDTH - 110, INVENTORY_Y + 26);
  const slotSize = 56;
  const gap = 10;
  const count = Math.max(state.inventory.length, 1);
  const totalWidth = count * slotSize + (count - 1) * gap;
  const startX = (CANVAS_WIDTH - totalWidth) / 2;
  if (state.inventory.length === 0) {
    ctx.strokeStyle = PALETTE.inventorySlot;
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, INVENTORY_Y + 6, slotSize, slotSize);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('empty — click around the workshop', startX + slotSize + 14, INVENTORY_Y + 40);
    return;
  }
  state.inventory.forEach((itemId, index) => {
    const item = ITEMS[itemId];
    const x = startX + index * (slotSize + gap);
    const y = INVENTORY_Y + 6;
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#5d4128' : PALETTE.inventorySlot;
    ctx.fillRect(x, y, slotSize, slotSize);
    ctx.strokeStyle = selected ? PALETTE.brass : '#6e523c';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(x, y, slotSize, slotSize);
    drawItemIcon(ctx, item.draw, x + slotSize / 2, y + slotSize / 2 - 4, 20);
    ctx.fillStyle = selected ? '#ffe9a8' : PALETTE.textDim;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, x + slotSize / 2, y + slotSize - 6);
    ctx.textAlign = 'left';
  });
}

/** The little painted icon for one inventory item. */
export function drawItemIcon(ctx, kind, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-size * 0.45, 0, size * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.2, 0);
    ctx.lineTo(size * 0.7, 0);
    ctx.stroke();
    ctx.fillRect(size * 0.42, 0, 5, size * 0.3);
    ctx.fillRect(size * 0.58, 0, 5, size * 0.22);
  } else if (kind === 'oil') {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(-size * 0.5, -size * 0.2, size, size * 0.7);
    ctx.fillStyle = '#6e7378';
    ctx.beginPath();
    ctx.moveTo(size * 0.4, -size * 0.2);
    ctx.lineTo(size * 0.85, -size * 0.6);
    ctx.lineTo(size * 0.95, -size * 0.45);
    ctx.lineTo(size * 0.5, -size * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-size * 0.2, -size * 0.45, size * 0.4, size * 0.25);
  } else if (kind === 'matches') {
    ctx.fillStyle = '#7d2e3d';
    ctx.fillRect(-size * 0.6, -size * 0.35, size * 1.2, size * 0.7);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(-size * 0.6, -size * 0.35, size * 1.2, size * 0.18);
    ctx.strokeStyle = '#f3e6c8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.1);
    ctx.lineTo(size * 0.3, size * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

/** The floating verb label that follows the pointer — the cursor that talks. */
function drawCursorLabel(ctx, state, hover) {
  const label = cursorLabel(state, hover.x, hover.y);
  if (!label) return;
  ctx.font = 'italic 15px Georgia, serif';
  const width = ctx.measureText(label).width + 20;
  let x = hover.x + 18;
  let y = hover.y + 18;
  if (x + width > CANVAS_WIDTH - 8) x = hover.x - width - 18;
  if (y + 30 > CANVAS_HEIGHT - 8) y = hover.y - 34;
  ctx.fillStyle = 'rgba(20,12,6,0.9)';
  ctx.fillRect(x, y, width, 28);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, 28);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 10, y + 19);
}

/** The title screen: the workshop behind a soft veil, the name, the goal. */
export function drawTitle(ctx, timeMs) {
  ctx.fillStyle = 'rgba(16,10,6,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Lantern Keeper', CANVAS_WIDTH / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A tiny point & click tale in a clockmaker’s workshop', CANVAS_WIDTH / 2, 296);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Dusk is falling. Light the brass lantern before night comes —', CANVAS_WIDTH / 2, 360);
  ctx.fillText('and mind what Milo the cat remembers.', CANVAS_WIDTH / 2, 388);
  const pulse = 0.6 + 0.4 * Math.sin(timeMs / 400);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', CANVAS_WIDTH / 2, 470);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** The win screen: the lit workshop behind a veil, the time, the invitation. */
export function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(16,10,6,0.5)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  // The lit lantern still shines through the veil, so the win reads as won.
  glow(ctx, 640, 240, 240, 'rgba(255,190,90,0.8)', 0.5);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The workshop glows again', CANVAS_WIDTH / 2, 320);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The lantern burns gold, Milo purrs, and the garden door stands open.', CANVAS_WIDTH / 2, 368);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Finished at ${clockText(state)} — ${state.actions} actions, every one of them yours.`, CANVAS_WIDTH / 2, 418);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('— Click to play again —', CANVAS_WIDTH / 2, 490);
  ctx.textAlign = 'left';
}

/** Mix two hex colours by t (0 = first, 1 = second). */
function mix(hexA, hexB, t) {
  const a = parse(hexA);
  const b = parse(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

/** Darken a hex colour by `amount` (0–255) on every channel. */
function shade(hex, amount) {
  const [r, g, b] = parse(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v + amount)));
  return `rgb(${clamp(r)},${clamp(g)},${clamp(b)})`;
}

function parse(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
