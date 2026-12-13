import { VIEW, FONT, PALETTE, PHASES, SEASONS, WEATHERS, BUTTONS, lakeChipRect, shopTabRect, shopCardRect, panelRect, SCOPE_TEXT, clamp } from './config.js';
import { LAKES, SPECIES, SPECIES_BY_ID, RODS, BAITS, BOATS, QUESTS, speciesForLake } from './data.js';
import { currentLake, currentPhase, currentSeason, currentWeather, rodOf, baitOf, boatOf, logWorth, collectionCount } from './engine.js';

export function rr(ctx, x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function chip(ctx, x, y, w, h, fill, label, sub) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 4 : -5), 13, PALETTE.ink, 'center', 'bold');
  if (sub) {
    text(ctx, sub, x + w / 2, y + h / 2 + 11, 10, PALETTE.ink, 'center', 'normal');
  }
  ctx.restore();
}

export function button(ctx, rect, label, sub, fill = PALETTE.paper) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(23, 58, 77, 0.25)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 3;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  rr(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 8);
  ctx.stroke();

  const fontSize = rect.h > 60 ? 16 : 14;
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 5 : -5), fontSize, PALETTE.ink, 'center', 'bold');
  if (sub) {
    text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 12, 10, PALETTE.ink, 'center', 'normal');
  }
  ctx.restore();
}

export function wrapText(ctx, textStr, maxW, size) {
  ctx.save();
  ctx.font = `normal ${size}px ${FONT}`;
  const words = textStr.split(' ');
  const lines = [];
  let currentLine = words[0] || '';

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const width = ctx.measureText(currentLine + ' ' + word).width;
    if (width < maxW) {
      currentLine += ' ' + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  lines.push(currentLine);
  ctx.restore();
  return lines;
}

export function drawFish(ctx, x, y, size, fish, flip = false, angle = 0) {
  if (!fish) return;
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  ctx.scale(flip ? -1 : 1, 1);

  // Legendary / Epic glow
  const isEpicOrLeg = fish.rarity === 'epic' || fish.rarity === 'legendary';
  if (isEpicOrLeg) {
    ctx.shadowColor = fish.color || PALETTE.gold;
    ctx.shadowBlur = fish.rarity === 'legendary' ? 18 : 10;
  }

  // Proportions relative to size (size = body length):
  // body ellipse width size, height size*0.46 (round 0.58, long 0.34, flat 0.72, spiky 0.5)
  let hRatio = 0.46;
  if (fish.shape === 'round') hRatio = 0.58;
  else if (fish.shape === 'long') hRatio = 0.34;
  else if (fish.shape === 'flat') hRatio = 0.72;
  else if (fish.shape === 'spiky') hRatio = 0.5;

  const bw = size;
  const bh = size * hRatio;

  // Tail fan height max size*0.5 and tail length size*0.24 (base at +bw*0.5, extending to +bw*0.5+tailExt, fork notch at +bw*0.5+tailExt*0.4)
  const tailExt = size * 0.24;
  const tailH = size * 0.5;

  ctx.fillStyle = fish.accent || PALETTE.gold;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(bw * 0.5, 0);
  ctx.lineTo(bw * 0.5 + tailExt, -tailH * 0.5);
  ctx.lineTo(bw * 0.5 + tailExt * 0.4, 0);
  ctx.lineTo(bw * 0.5 + tailExt, tailH * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal fin lower (height size*0.12)
  const dorsalH = size * 0.12;
  ctx.beginPath();
  ctx.moveTo(-bw * 0.1, -bh * 0.5);
  ctx.lineTo(0, -bh * 0.5 - dorsalH);
  ctx.lineTo(bw * 0.15, -bh * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pectoral fin small ellipse size*0.22
  const pecSz = size * 0.22;
  ctx.beginPath();
  ctx.ellipse(-bw * 0.05, bh * 0.2, pecSz * 0.6, pecSz * 0.3, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body ellipse
  ctx.fillStyle = fish.color || PALETTE.blue;
  ctx.beginPath();
  ctx.ellipse(0, 0, bw * 0.5, bh * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly lighter ellipse lower half
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, bh * 0.12, bw * 0.4, bh * 0.35, 0, 0, Math.PI);
  ctx.fill();

  // Pattern clipped inside body ellipse
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, bw * 0.5, bh * 0.5, 0, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = fish.accent || PALETTE.gold;
  const pat = fish.pattern;
  if (pat === 'stripes') {
    for (let sx = -bw * 0.35; sx <= bw * 0.35; sx += bw * 0.2) {
      ctx.fillRect(sx, -bh * 0.6, bw * 0.08, bh * 1.2);
    }
  } else if (pat === 'spots') {
    ctx.beginPath();
    ctx.arc(-bw * 0.2, -bh * 0.15, bw * 0.08, 0, Math.PI * 2);
    ctx.arc(bw * 0.15, bh * 0.1, bw * 0.09, 0, Math.PI * 2);
    ctx.arc(-bw * 0.05, bh * 0.2, bw * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (pat === 'bands') {
    ctx.fillRect(-bw * 0.38, -bh * 0.6, bw * 0.22, bh * 1.2);
    ctx.fillRect(bw * 0.08, -bh * 0.6, bw * 0.22, bh * 1.2);
  } else if (pat === 'stars') {
    for (let st = -bw * 0.3; st <= bw * 0.3; st += bw * 0.25) {
      ctx.beginPath();
      ctx.arc(st, -bh * 0.2, Math.max(2, size * 0.03), 0, Math.PI * 2);
      ctx.arc(st + bw * 0.1, bh * 0.2, Math.max(2, size * 0.025), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Gill slit
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = Math.max(1.5, size * 0.015);
  ctx.beginPath();
  ctx.arc(-bw * 0.25, 0, bh * 0.35, Math.PI * 0.65, Math.PI * 1.35);
  ctx.stroke();

  // Eye radius size*0.055 near the head (-bw * 0.32)
  const eyeR = size * 0.055;
  const eyeX = -bw * 0.32;
  const eyeY = -bh * 0.18;

  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(eyeX - eyeR * 0.2, eyeY, eyeR * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(eyeX - eyeR * 0.3, eyeY - eyeR * 0.2, eyeR * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Mouth small arc at head tip (-bw * 0.45)
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = Math.max(2, size * 0.02);
  ctx.beginPath();
  ctx.arc(-bw * 0.45, bh * 0.05, bh * 0.15, Math.PI * 0.4, Math.PI);
  ctx.stroke();

  // Sparkles if epic or legendary
  if (isEpicOrLeg) {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(bw * 0.5, -bh * 0.5, Math.max(2, size * 0.03), 0, Math.PI * 2);
    ctx.arc(-bw * 0.4, -bh * 0.4, Math.max(2, size * 0.035), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawScene(ctx, game) {
  const lake = currentLake(game);
  const phase = currentPhase(game);
  const season = currentSeason(game);
  const weather = currentWeather(game);
  const animT = game.animT || 0;

  // 1. Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 400);
  const skyColors = phase.sky || ['#1e9bff', '#0fc9c0', '#fff8e7'];
  skyGrad.addColorStop(0, skyColors[0]);
  skyGrad.addColorStop(0.5, skyColors[1]);
  skyGrad.addColorStop(1, skyColors[2]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIEW.w, 400);

  // Sun / Moon
  if (phase.dark) {
    ctx.fillStyle = '#ffffff';
    for (let s = 0; s < 18; s++) {
      const sx = (s * 73 + Math.sin(s + animT * 0.1) * 30) % 1250;
      const sy = 30 + (s * 37) % 180;
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = phase.sun || '#e2e8f0';
    ctx.beginPath();
    ctx.arc(1000, 110, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0b5e8c';
    ctx.beginPath();
    ctx.arc(1012, 104, 32, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const sunX = phase.sunX * 1280;
    const sunY = phase.sunY * 400;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(animT * 0.15);
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.35)';
    ctx.lineWidth = 4;
    for (let r = 0; r < 8; r++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(0, 68);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = phase.sun || '#ffd93b';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Clouds behind banner (drawn before banner)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let c = 0; c < 5; c++) {
    const cx = ((c * 280 + animT * 12) % 1400) - 100;
    const cy = 60 + (c * 33) % 90;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.arc(cx + 35, cy - 10, 26, 0, Math.PI * 2);
    ctx.arc(cx + 70, cy, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Scenery grounding: rolling hill band + grassy shore strip (y ~330-410) so trees sit on land
  // Distant hills
  ctx.fillStyle = lake.hill || '#22c55e';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.bezierCurveTo(300, 260, 600, 310, 950, 280);
  ctx.bezierCurveTo(1100, 265, 1200, 300, 1280, 290);
  ctx.lineTo(1280, 410);
  ctx.lineTo(0, 410);
  ctx.closePath();
  ctx.fill();

  // Grassy shore strip (y 370..410)
  ctx.fillStyle = season.accent || '#1fd67a';
  ctx.beginPath();
  ctx.moveTo(0, 370);
  ctx.bezierCurveTo(400, 360, 800, 380, 1280, 365);
  ctx.lineTo(1280, 410);
  ctx.lineTo(0, 410);
  ctx.closePath();
  ctx.fill();

  // Trees: varied greens with 2-3 overlapping circles each, sitting on land (y ~350)
  const treeColor = lake.tree || '#15803d';
  const leafAccent = season.accent || '#1fd67a';
  for (let t = 0; t < 16; t++) {
    const tx = t * 82 + 25;
    const ty = 350 + (t % 3) * 10;
    // trunk
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tx - 6, ty - 10, 12, 45);
    // multi-circle canopy
    ctx.fillStyle = t % 2 === 0 ? treeColor : leafAccent;
    ctx.beginPath();
    ctx.arc(tx - 12, ty - 22, 18, 0, Math.PI * 2);
    ctx.arc(tx + 12, ty - 24, 16, 0, Math.PI * 2);
    ctx.arc(tx, ty - 38, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Special decorations per lake
  if (lake.id === 6) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (let w = 0; w < 6; w++) {
      const wx = 820 + w * 18 + Math.sin(animT * 5 + w) * 3;
      ctx.fillRect(wx, 280, 10, 130);
    }
  } else if (lake.id === 8) {
    const bColors = [PALETTE.red, PALETTE.gold, PALETTE.blue, PALETTE.pink, PALETTE.green];
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 280);
    ctx.lineTo(1280, 280);
    ctx.stroke();
    for (let b = 0; b < 24; b++) {
      ctx.fillStyle = bColors[b % bColors.length];
      ctx.beginPath();
      ctx.moveTo(b * 54, 280);
      ctx.lineTo(b * 54 + 27, 310);
      ctx.lineTo(b * 54 + 54, 280);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (lake.id === 4) {
    ctx.fillStyle = '#c084fc';
    ctx.strokeStyle = '#f3e8ff';
    ctx.lineWidth = 2;
    for (let cs = 0; cs < 8; cs++) {
      const csx = cs * 140 + 40;
      ctx.beginPath();
      ctx.moveTo(csx, 390);
      ctx.lineTo(csx + 15, 310);
      ctx.lineTo(csx + 30, 390);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // 2. Water starts below shore (y ~410)
  const waterGrad = ctx.createLinearGradient(0, 410, 0, 688);
  const wCols = lake.water || ['#4ade80', '#2dd4bf', '#0ea5e9'];
  waterGrad.addColorStop(0, wCols[0]);
  waterGrad.addColorStop(0.5, wCols[1]);
  waterGrad.addColorStop(1, wCols[2]);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 410, 1280, 278);

  // Animated wave arcs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 3;
  for (let wv = 0; wv < 4; wv++) {
    const wy = 440 + wv * 60;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 40) {
      const waveY = wy + Math.sin(animT * 3 + x * 0.02 + wv) * 8;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }

  // Sparkle glints
  ctx.fillStyle = '#ffffff';
  for (let g = 0; g < 12; g++) {
    const gx = (g * 105 + Math.sin(animT + g) * 50) % 1250;
    const gy = 450 + (g * 31) % 190;
    const gsz = 2 + Math.sin(animT * 4 + g) * 1.5;
    ctx.beginPath();
    ctx.arc(gx, gy, Math.max(1, gsz), 0, Math.PI * 2);
    ctx.fill();
  }

  // Underwater silhouettes
  const list = speciesForLake(lake.id);
  for (let sf = 0; sf < 3; sf++) {
    const sfx = (sf * 380 + animT * 35 + sf * 120) % 1200 + 40;
    const sfy = 480 + (sf * 55) % 150;
    const dummySpecies = list[sf % list.length];
    ctx.save();
    ctx.globalAlpha = 0.3;
    drawFish(ctx, sfx, sfy, 45, dummySpecies, sf % 2 === 0, Math.sin(animT + sf) * 0.15);
    ctx.restore();
  }

  // Lily pads & reeds
  for (let lp = 0; lp < 5; lp++) {
    const lpx = lp * 210 + 350;
    const lpy = 430 + (lp % 2) * 25;
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(lpx, lpy, 22, 12, 0.2, 0, Math.PI * 1.8);
    ctx.fill();
    ctx.fillStyle = PALETTE.pink;
    ctx.beginPath();
    ctx.arc(lpx + 6, lpy - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#166534';
  for (let rd = 0; rd < 6; rd++) {
    const rdx = rd < 3 ? rd * 12 + 10 : 1230 + (rd - 3) * 12;
    ctx.fillRect(rdx, 380, 5, 80);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(rdx + 2, 380, 6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#166534';
  }

  // 3. Dock + Angler at left (Angler ~120px tall on dock)
  ctx.fillStyle = '#78350f';
  ctx.fillRect(30, 460, 270, 32);
  ctx.fillStyle = '#572507';
  for (let p = 50; p < 300; p += 40) {
    ctx.fillRect(p, 460, 4, 32);
    ctx.fillRect(p + 20, 492, 14, 110);
  }

  // Angler (~1.35x scaled up: head, hat, jacket, scarf, boots readable), standing on dock, arms toward rod handle
  const anglerX = 170;
  const anglerY = 378;
  // Boots
  ctx.fillStyle = '#173a4d';
  ctx.fillRect(anglerX - 22, anglerY + 110, 18, 26);
  ctx.fillRect(anglerX + 4, anglerY + 110, 18, 26);
  // Legs/Body (teal jacket) scaled up ~1.35x
  ctx.fillStyle = PALETTE.teal;
  ctx.fillRect(anglerX - 30, anglerY + 42, 60, 72);
  // Scarf (orange)
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(anglerX - 27, anglerY + 30, 54, 14);
  // Head
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(anglerX, anglerY + 10, 27, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat
  ctx.fillStyle = '#facc15';
  ctx.fillRect(anglerX - 44, anglerY - 8, 88, 13);
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(anglerX - 32, anglerY - 16, 64, 10);
  ctx.beginPath();
  ctx.arc(anglerX, anglerY - 13, 30, Math.PI, Math.PI * 2);
  ctx.fill();

  // Rod and line: rod drawn 6px dark brown bending curve from hands to clear rod tip around (430,250) in fight mode
  const handX = 205;
  const handY = 350;
  const rodTipX = game.mode === 'fight' ? 430 : (game.mode === 'charging' ? 320 : 540);
  const rodTipY = game.mode === 'fight' ? 250 : (game.mode === 'charging' ? 370 : 455);

  ctx.strokeStyle = '#381404'; // dark brown
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(handX + 130, handY - 110, rodTipX, rodTipY);
  ctx.stroke();

  // Fishing line 2.5px white with dark shadow, taut straight from rod tip to fish mouth (head tip) in fight/caught, to bobber otherwise
  ctx.save();
  ctx.shadowColor = PALETTE.ink;
  ctx.shadowBlur = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rodTipX, rodTipY);
  if (game.mode === 'fight' && game.fish) {
    const fsize = clamp(140 + game.fish.weight * 24, 150, 240);
    // Fish head tip is at fx - fsize * 0.5 when scale(-1, 1) is active
    const mouthX = game.fish.x - fsize * 0.5;
    const mouthY = game.fish.y;
    ctx.lineTo(mouthX, mouthY);
  } else {
    ctx.lineTo(game.bobber.x, game.bobber.y);
  }
  ctx.stroke();
  ctx.restore();

  // Red/white bobber and splash rings under leaping fish / bobber
  if (game.mode === 'waiting' || game.mode === 'bite') {
    const bx = game.bobber.x;
    const by = game.bobber.y + Math.sin(animT * 6) * 4;
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath();
    ctx.arc(bx, by, 11, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.white;
    ctx.beginPath();
    ctx.arc(bx, by, 11, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    const ringR = (animT * 30) % 26 + 4;
    ctx.beginPath();
    ctx.arc(bx, by + 4, ringR, 0, Math.PI * 2);
    ctx.stroke();

    if (game.mode === 'bite') {
      ctx.fillStyle = PALETTE.gold;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      rr(ctx, bx - 18, by - 60, 36, 36, 18);
      ctx.fill();
      ctx.stroke();
      text(ctx, '!', bx, by - 34, 24, PALETTE.ink, 'center', 'bold');
    }
  }

  // 4. Fish in action (leaping fish size ~240 max)
  let activeFishVar = null;
  if (game.fish && (game.mode === 'fight' || game.mode === 'caught' || game.mode === 'escaped')) {
    const fish = game.fish;
    const leapOffset = game.mode === 'fight' ? Math.sin(animT * 4) * 30 : 0;
    const fx = fish.x;
    const fy = fish.y - leapOffset;
    const fsize = clamp(140 + fish.weight * 24, 150, 240);
    activeFishVar = { fish, fx, fy, fsize };

    // Draw fighting fish facing right/left appropriately (flip = false so head faces angler on left)
    drawFish(ctx, fx, fy, fsize, fish, false, Math.sin(animT * 3) * 0.25);
  }

  // 2-3 smaller jumping fish in background
  for (let jf = 0; jf < 2; jf++) {
    const jfx = 520 + jf * 300 + Math.sin(animT * 2 + jf) * 40;
    const jfy = 460 + Math.sin(animT * 5 + jf * 2) * 25;
    const dummyF = list[jf % list.length];
    drawFish(ctx, jfx, jfy, 50, dummyF, true, -0.4);
  }

  // 6. Splash under the leaping fish at water level: draw 3 white ellipse rings + 10 droplet dots arcing up, clearly visible. Also draw fish name plate AFTER the fish and banner floaters so it is always visible.
  if (activeFishVar) {
    const { fish, fx, fy, fsize } = activeFishVar;
    const waterLevelY = 410;

    ctx.save();
    // 3 white ellipse rings at water level under leaping fish
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.5;
    for (let rIdx = 1; rIdx <= 3; rIdx++) {
      const rx = 12 + rIdx * 10 + (animT * 20 * rIdx) % 25;
      const ry = rx * 0.35;
      ctx.beginPath();
      ctx.ellipse(fx, waterLevelY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 10 droplet dots arcing up
    ctx.fillStyle = '#ffffff';
    for (let d = 0; d < 10; d++) {
      const angle = Math.PI * 0.15 + (d / 9) * Math.PI * 0.7;
      const dist = 25 + (d * 7 + animT * 40) % 45;
      const dx = fx + Math.cos(angle) * dist * (d % 2 === 0 ? 1 : -1) * 0.8;
      const dy = waterLevelY - Math.sin(angle) * dist;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Fish name plate (still missing): directly above the fighting fish, a pill with rarity-colour background and white bold 17px text 'NAME · W kg · RARITY' (e.g. 'Crown Angelfish · 4.28 kg · EPIC'), width measured from text + padding, centred on fish x but clamped to x 150..800 so it never hides under banner/panel; draw it AFTER the fish and banner floaters so it is always visible.
    const plateText = `${fish.name.toUpperCase()} · ${fish.weight} KG · ${fish.rarity.toUpperCase()}`;
    ctx.save();
    ctx.font = `bold 17px ${FONT}`;
    const tw = ctx.measureText(plateText).width + 32;
    let plateX = fx - tw / 2;
    plateX = clamp(plateX, 150, 800);
    const plateY = Math.max(202, fy - fsize * 0.55 - 42);

    let rarityBg = fish.color || PALETTE.teal;
    if (fish.rarity === 'legendary') rarityBg = PALETTE.gold;
    else if (fish.rarity === 'epic') rarityBg = '#c084fc';
    else if (fish.rarity === 'rare') rarityBg = PALETTE.blue;

    ctx.fillStyle = rarityBg;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    rr(ctx, plateX, plateY, tw, 34, 10);
    ctx.fill();
    ctx.stroke();

    text(ctx, plateText, plateX + tw / 2, plateY + 23, 17, PALETTE.white, 'center', 'bold');
    ctx.restore();
  }

  // 5. Top HUD bar
  ctx.save();
  ctx.fillStyle = 'rgba(11, 94, 140, 0.9)';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(1280, 56);
  ctx.stroke();

  text(ctx, 'SUNSPILL LAKES', 20, 36, 22, PALETTE.gold, 'left', 'bold');

  const hudInfo = [
    `DAY ${game.day}`,
    phase.name,
    season.name,
    `${weather.icon} ${weather.name}`,
    `🪙 ${game.coins}`,
    `CAUGHT ${game.catches}`,
    `${game.totalWeight.toFixed(1)} KG`,
    `LOG 🪙${logWorth(game)}`
  ];

  let hx = 240;
  for (const info of hudInfo) {
    ctx.save();
    ctx.font = `bold 13px ${FONT}`;
    const iw = ctx.measureText(info).width + 18;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.5;
    rr(ctx, hx, 12, iw, 32, 8);
    ctx.fill();
    ctx.stroke();
    text(ctx, info, hx + iw / 2, 33, 13, PALETTE.white, 'center', 'bold');
    ctx.restore();
    hx += iw + 8;
  }
  ctx.restore();

  // 4. Lake banner: box width 460, sub on its own line at 13px, '9 species here · n/72 collected' appended or as second smaller line so nothing overflows
  ctx.save();
  ctx.fillStyle = 'rgba(255, 248, 231, 0.94)';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  const bannerW = 460;
  rr(ctx, 24, 68, bannerW, 76, 10);
  ctx.fill();
  ctx.stroke();

  text(ctx, lake.name, 38, 92, 17, PALETTE.ink, 'left', 'bold');
  text(ctx, lake.sub, 38, 114, 13, PALETTE.deep, 'left', 'normal');
  text(ctx, `9 species here · ${collectionCount(game)}/72 collected`, 38, 133, 11, '#64748b', 'left', 'normal');
  ctx.restore();

  // 7. Right panel
  const pr = panelRect();
  ctx.save();
  ctx.fillStyle = PALETTE.paper;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  rr(ctx, pr.x, pr.y, pr.w, pr.h, 12);
  ctx.fill();
  ctx.stroke();

  text(ctx, `DAY LOG — 🪙${logWorth(game)}`, pr.x + 16, pr.y + 32, 15, PALETTE.ink, 'left', 'bold');

  // 7. Day-log icons: draw mini drawFish (size 34) instead of plain circles
  const logEntries = (game.log || []).slice(0, 6);
  let ly = pr.y + 44;
  if (logEntries.length === 0) {
    text(ctx, 'No fish caught yet. Cast your line!', pr.x + 16, ly + 25, 12, '#64748b', 'left', 'normal');
  } else {
    for (const entry of logEntries) {
      ctx.fillStyle = 'rgba(23, 58, 77, 0.05)';
      ctx.fillRect(pr.x + 12, ly, pr.w - 24, 40);

      // Mini drawFish at size 34
      drawFish(ctx, pr.x + 32, ly + 20, 34, entry, false, 0);

      text(ctx, entry.name, pr.x + 60, ly + 18, 12, PALETTE.ink, 'left', 'bold');
      text(ctx, `${entry.weight}kg`, pr.x + 60, ly + 32, 11, PALETTE.deep, 'left', 'normal');
      text(ctx, `+🪙${entry.value}`, pr.x + pr.w - 24, ly + 26, 12, PALETTE.gold, 'right', 'bold');
      ly += 44;
    }
  }

  // Quests section in right panel
  const qy = pr.y + 336;
  text(ctx, 'QUESTS (NEXT 3)', pr.x + 16, qy, 14, PALETTE.ink, 'left', 'bold');

  const unfinishedQuests = QUESTS.filter(q => {
    const st = (game.questState || {})[q.id];
    return !st || !st.done;
  }).slice(0, 3);

  let qry = qy + 14;
  for (const q of unfinishedQuests) {
    const st = (game.questState || {})[q.id] || { progress: 0 };
    const progRatio = clamp(st.progress / q.target, 0, 1);

    text(ctx, q.name, pr.x + 16, qry + 13, 11, PALETTE.ink, 'left', 'bold');
    text(ctx, `+${q.reward}🪙`, pr.x + pr.w - 20, qry + 13, 11, PALETTE.gold, 'right', 'bold');

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(pr.x + 16, qry + 18, pr.w - 32, 7);
    ctx.fillStyle = PALETTE.green;
    ctx.fillRect(pr.x + 16, qry + 18, (pr.w - 32) * progRatio, 7);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.strokeRect(pr.x + 16, qry + 18, pr.w - 32, 7);

    qry += 32;
  }

  // Equipped lines
  const eqy = pr.y + pr.h - 38;
  const rod = rodOf(game);
  const bait = baitOf(game);
  const boat = boatOf(game);

  ctx.fillStyle = rod.color || PALETTE.ink;
  ctx.beginPath(); ctx.arc(pr.x + 20, eqy, 4, 0, Math.PI*2); ctx.fill();
  text(ctx, rod.name, pr.x + 30, eqy + 4, 10, PALETTE.ink, 'left', 'bold');

  ctx.fillStyle = bait.color || PALETTE.gold;
  ctx.beginPath(); ctx.arc(pr.x + 115, eqy, 4, 0, Math.PI*2); ctx.fill();
  text(ctx, bait.name, pr.x + 125, eqy + 4, 10, PALETTE.ink, 'left', 'bold');

  ctx.fillStyle = boat.color || PALETTE.blue;
  ctx.beginPath(); ctx.arc(pr.x + 210, eqy, 4, 0, Math.PI*2); ctx.fill();
  text(ctx, boat.name, pr.x + 220, eqy + 4, 10, PALETTE.ink, 'left', 'bold');

  ctx.restore();

  // 8. Bottom bar buttons
  button(ctx, BUTTONS.cast, game.mode === 'charging' ? `HOLD ${Math.round(game.castPower)}%` : (game.mode === 'bite' ? 'HOOK!' : (game.mode === 'fight' ? 'REEL!' : 'CAST')), game.castsLeft <= 0 ? 'NO CASTS' : `${game.castsLeft} LEFT`, game.mode === 'bite' ? PALETTE.red : PALETTE.paper);
  button(ctx, BUTTONS.bait, `BAIT: ${baitOf(game).name}`, 'CHANGE', PALETTE.paper);
  button(ctx, BUTTONS.lakePrev, '<', '', PALETTE.paper);

  const chipR = lakeChipRect();
  chip(ctx, chipR.x, chipR.y, chipR.w, chipR.h, PALETTE.paper, lake.name, `Unlock: ${lake.unlock}🪙`);

  button(ctx, BUTTONS.lakeNext, '>', '', PALETTE.paper);
  button(ctx, BUTTONS.shop, 'SHOP', 'UPGRADES', PALETTE.paper);
  button(ctx, BUTTONS.log, 'LOG', `${collectionCount(game)}/72`, PALETTE.paper);

  // 5. Tension/reel bars: tension bar y 548 h 20 x 300..700 with 'TENSION n%' INSIDE tension bar at its left (white bold 13px with dark outline/shadow), and 'REEL n%' inside reel bar; no label outside bars.
  if (game.mode === 'fight') {
    const tmX = 300;
    const tmY = 548;
    const tmW = 400;
    const tmH = 20;

    ctx.save();
    ctx.fillStyle = PALETTE.paper;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    rr(ctx, tmX, tmY, tmW, tmH, 5);
    ctx.fill();
    ctx.stroke();

    // Green safe zone 35-78% clearly visible
    const safeX = tmX + tmW * 0.35;
    const safeW = tmW * (0.78 - 0.35);
    ctx.fillStyle = 'rgba(31, 214, 122, 0.45)';
    ctx.fillRect(safeX, tmY, safeW, tmH);

    // Needle at tension
    const needleX = tmX + (clamp(game.tension, 0, 100) / 100) * tmW;
    ctx.fillStyle = PALETTE.red;
    ctx.fillRect(needleX - 3, tmY - 3, 6, tmH + 6);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(needleX - 3, tmY - 3, 6, tmH + 6);

    // 'TENSION n%' inside bar
    ctx.save();
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`TENSION ${Math.round(game.tension)}%`, tmX + 12, tmY + tmH / 2);
    ctx.restore();

    // Reel bar y 574 h 14 same x with 'REEL n%' inside
    const rpY = 574;
    const rpH = 14;
    ctx.fillStyle = PALETTE.paper;
    ctx.strokeRect(tmX, rpY, tmW, rpH);
    ctx.fillRect(tmX, rpY, tmW, rpH);
    ctx.fillStyle = PALETTE.blue;
    ctx.fillRect(tmX, rpY, tmW * (clamp(game.reelProgress, 0, 100) / 100), rpH);
    text(ctx, `REEL ${Math.round(game.reelProgress)}%`, tmX + tmW / 2, rpY + 11, 10, PALETTE.ink, 'center', 'bold');

    ctx.restore();
  } else if (game.mode === 'charging') {
    const tmX = 300;
    const tmY = 548;
    const tmW = 400;
    const tmH = 20;
    ctx.save();
    ctx.fillStyle = PALETTE.paper;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    rr(ctx, tmX, tmY, tmW, tmH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(tmX, tmY, tmW * (game.castPower / 100), tmH);

    ctx.save();
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillStyle = PALETTE.white;
    ctx.shadowColor = PALETTE.ink;
    ctx.shadowBlur = 4;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`CAST ${Math.round(game.castPower)}%`, tmX + 10, tmY + tmH / 2);
    ctx.restore();

    ctx.restore();
  }

  // Message pill above tension bar y ~512
  if (game.message) {
    ctx.save();
    ctx.font = `bold 13px ${FONT}`;
    const mw = ctx.measureText(game.message).width + 30;
    ctx.fillStyle = 'rgba(23, 58, 77, 0.9)';
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    rr(ctx, 500 - mw / 2, 510, mw, 28, 8);
    ctx.fill();
    ctx.stroke();
    text(ctx, game.message, 500, 528, 13, PALETTE.white, 'center', 'bold');
    ctx.restore();
  }

  // Banner big centre-top of scene when game.banner
  if (game.banner) {
    ctx.save();
    ctx.font = `bold 24px ${FONT}`;
    const bw = ctx.measureText(game.banner).width + 48;
    ctx.fillStyle = PALETTE.gold;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    rr(ctx, 640 - bw / 2, 145, bw, 46, 12);
    ctx.fill();
    ctx.stroke();
    text(ctx, game.banner, 640, 175, 22, PALETTE.ink, 'center', 'bold');
    ctx.restore();
  }

  // 9. Footer y688..720 dark teal: SCOPE_TEXT centred white 15px
  ctx.save();
  ctx.fillStyle = '#0b5e8c';
  ctx.fillRect(0, 688, 1280, 32);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 688);
  ctx.lineTo(1280, 688);
  ctx.stroke();

  text(ctx, SCOPE_TEXT, 640, 709, 13, PALETTE.white, 'center', 'normal');
  ctx.restore();

  // 10. Particles and floaters (9. Floaters: clamp floater x/y inside scene so text is never clipped by banner/panel)
  if (game.particles) {
    for (const p of game.particles) {
      ctx.fillStyle = p.color || PALETTE.gold;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size || 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (game.floaters) {
    for (const f of game.floaters) {
      const fx = clamp(f.x, 80, 900);
      const fy = clamp(f.y, 100, 650);
      text(ctx, f.text, fx, fy, 16, f.color || PALETTE.gold, 'center', 'bold');
    }
  }

  // 11. Screens over the scene
  if (game.screen === 'title') {
    ctx.fillStyle = 'rgba(11, 94, 140, 0.82)';
    ctx.fillRect(0, 0, 1280, 720);

    text(ctx, 'SUNSPILL LAKES', 640, 180, 56, PALETTE.gold, 'center', 'bold');
    text(ctx, 'A Bright Saturated Fishing Adventure', 640, 225, 20, PALETTE.white, 'center', 'normal');

    chip(ctx, 240, 270, 800, 48, PALETTE.paper, '8 LAKES · 72 SPECIES · 4 SEASONS · 6 RODS · 8 BAITS · 5 BOATS', 'Fish, collect, complete quests and unlock pristine waters!');

    button(ctx, BUTTONS.newGame, 'START FISHING', 'New Adventure', PALETTE.gold);
    button(ctx, BUTTONS.continueGame, 'CONTINUE', 'Resume saved game', PALETTE.paper);

    const howToLines = [
      '• Hold and release CAST button to set casting power',
      '• Press SPACE or click HOOK when fish bites',
      '• Hold REEL or SPACE to reel in; keep tension in the GREEN zone!'
    ];
    let hty = 610;
    for (const line of howToLines) {
      text(ctx, line, 640, hty, 14, PALETTE.white, 'center', 'normal');
      hty += 22;
    }

  } else if (game.screen === 'shop') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = PALETTE.paper;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    rr(ctx, 24, 64, 1232, 532, 14);
    ctx.fill();
    ctx.stroke();

    text(ctx, `LAKESIDE SHOP — 🪙${game.coins} · Log Worth 🪙${logWorth(game)}`, 54, 98, 20, PALETTE.ink, 'left', 'bold');

    const tabs = ['RODS', 'BAITS', 'BOATS'];
    const activeTab = game.shopTab || 'rods';
    for (let i = 0; i < 3; i++) {
      const tr = shopTabRect(i);
      const tabKey = ['rods', 'baits', 'boats'][i];
      const isActive = activeTab === tabKey;
      ctx.fillStyle = isActive ? PALETTE.teal : PALETTE.white;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.5;
      rr(ctx, tr.x, tr.y, tr.w, tr.h, 8);
      ctx.fill();
      ctx.stroke();
      text(ctx, tabs[i], tr.x + tr.w / 2, tr.y + 30, 15, isActive ? PALETTE.white : PALETTE.ink, 'center', 'bold');
    }

    let items = RODS;
    if (activeTab === 'baits') items = BAITS;
    else if (activeTab === 'boats') items = BOATS;

    for (let i = 0; i < Math.min(items.length, 8); i++) {
      const cr = shopCardRect(i);
      const item = items[i];
      const owned = activeTab === 'rods' ? (game.ownedRods || [])[i] : (activeTab === 'baits' ? (game.ownedBaits || [])[i] : (game.ownedBoats || [])[i]);
      const equipped = (activeTab === 'rods' && game.rodIdx === i) || (activeTab === 'baits' && game.baitIdx === i) || (activeTab === 'boats' && game.boatIdx === i);

      ctx.fillStyle = PALETTE.white;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      rr(ctx, cr.x, cr.y, cr.w, cr.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = item.color || PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(cr.x + 2, cr.y + 12);
      ctx.arcTo(cr.x + 2, cr.y + 2, cr.x + 12, cr.y + 2, 8);
      ctx.lineTo(cr.x + cr.w - 12, cr.y + 2);
      ctx.arcTo(cr.x + cr.w - 2, cr.y + 2, cr.x + cr.w - 2, cr.y + 12, 8);
      ctx.lineTo(cr.x + cr.w - 2, cr.y + 30);
      ctx.lineTo(cr.x + 2, cr.y + 30);
      ctx.closePath();
      ctx.fill();

      text(ctx, item.name, cr.x + 14, cr.y + 54, 15, PALETTE.ink, 'left', 'bold');

      const descLines = wrapText(ctx, item.desc, cr.w - 28, 11);
      let dY = cr.y + 74;
      for (const dl of descLines.slice(0, 2)) {
        text(ctx, dl, cr.x + 14, dY, 11, '#475569', 'left', 'normal');
        dY += 14;
      }

      let statStr = '';
      if (activeTab === 'rods') statStr = `Power: x${item.power} · Tension: x${item.tensionSafe}`;
      else if (activeTab === 'baits') statStr = `Bite: x${item.biteBonus} · Rare: x${item.rarityBonus}`;
      else if (activeTab === 'boats') statStr = `+${item.castsBonus} casts · Luck: x${item.luck}`;

      text(ctx, statStr, cr.x + 14, cr.y + 124, 11, PALETTE.deep, 'left', 'bold');

      ctx.fillStyle = equipped ? PALETTE.green : (owned ? PALETTE.teal : PALETTE.gold);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.5;
      rr(ctx, cr.x + 14, cr.y + 142, cr.w - 28, 36, 8);
      ctx.fill();
      ctx.stroke();

      const btnLabel = equipped ? 'EQUIPPED' : (owned ? 'OWNED — EQUIP' : `BUY 🪙${item.price}`);
      text(ctx, btnLabel, cr.x + cr.w / 2, cr.y + 165, 12, PALETTE.ink, 'center', 'bold');
    }

    button(ctx, BUTTONS.sell, 'SELL ALL', `🪙${logWorth(game)}`, PALETTE.gold);
    button(ctx, BUTTONS.close, 'BACK', 'Return to lake', PALETTE.paper);

  } else if (game.screen === 'log') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = PALETTE.paper;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    rr(ctx, 24, 64, 1232, 532, 14);
    ctx.fill();
    ctx.stroke();

    text(ctx, `CATCH LOG + COLLECTION — ${collectionCount(game)}/72 SPECIES`, 54, 98, 20, PALETTE.ink, 'left', 'bold');

    text(ctx, 'RECENT CATCHES', 54, 136, 14, PALETTE.ink, 'left', 'bold');
    const logList = (game.log || []).slice(0, 10);
    let lgy = 156;
    if (logList.length === 0) {
      text(ctx, 'No fish caught yet.', 54, lgy + 20, 12, '#64748b', 'left', 'normal');
    } else {
      for (const entry of logList) {
        ctx.fillStyle = 'rgba(23,58,77,0.04)';
        ctx.fillRect(54, lgy, 560, 32);

        drawFish(ctx, 72, lgy + 16, 26, entry, false, 0);

        text(ctx, entry.name, 95, lgy + 21, 12, PALETTE.ink, 'left', 'bold');
        text(ctx, `${entry.weight}kg`, 250, lgy + 21, 11, PALETTE.deep, 'left', 'normal');
        text(ctx, `🪙${entry.value}`, 330, lgy + 21, 12, PALETTE.gold, 'left', 'bold');
        text(ctx, entry.lakeName, 420, lgy + 21, 10, '#64748b', 'left', 'normal');
        lgy += 36;
      }
    }

    text(ctx, `${currentLake(game).name} COLLECTION (9 SPECIES)`, 640, 136, 14, PALETTE.ink, 'left', 'bold');
    const lakeSpecies = speciesForLake(currentLake(game).id);
    let cgridX = 640;
    let cgridY = 160;

    for (let s = 0; s < lakeSpecies.length; s++) {
      const sp = lakeSpecies[s];
      const count = (game.collection || {})[sp.id] || 0;
      const caught = count > 0;

      const col = s % 3;
      const row = Math.floor(s / 3);
      const cx = cgridX + col * 195;
      const cy = cgridY + row * 125;

      ctx.fillStyle = caught ? PALETTE.white : '#e2e8f0';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      rr(ctx, cx, cy, 185, 114, 10);
      ctx.fill();
      ctx.stroke();

      if (caught) {
        drawFish(ctx, cx + 32, cy + 30, 34, sp, false, 0);
        text(ctx, sp.name, cx + 58, cy + 28, 13, PALETTE.ink, 'left', 'bold');
        text(ctx, `Caught: ${count}`, cx + 58, cy + 46, 11, PALETTE.deep, 'left', 'normal');
        text(ctx, `Rarity: ${sp.rarity}`, cx + 14, cy + 86, 10, '#475569', 'left', 'normal');
        text(ctx, `Best: ${sp.minW}-${sp.maxW}kg`, cx + 14, cy + 102, 10, '#475569', 'left', 'normal');
      } else {
        text(ctx, '???', cx + 92, cy + 40, 20, '#94a3b8', 'center', 'bold');
        text(ctx, 'Uncaught', cx + 92, cy + 70, 11, '#64748b', 'center', 'normal');
      }
    }

    button(ctx, BUTTONS.close, 'BACK', 'Return to lake', PALETTE.paper);

  } else if (game.screen === 'summary') {
    // 8. Summary screen: daySummary.bestToday may be a string like 'Crown Angelfish 4.28 kg' or an object or null — render it correctly in all cases (never 'undefined'). Add a row of up to 6 mini fish icons from game.log (today's entries) with weights under the stats so the panel is not sparse.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = PALETTE.paper;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    rr(ctx, 320, 80, 640, 580, 14);
    ctx.fill();
    ctx.stroke();

    const sum = game.daySummary || { day: game.day, catchesToday: 0, weightToday: 0, worthToday: 0, bestToday: null, coins: game.coins, totalCatches: game.catches, species: collectionCount(game) };

    text(ctx, `DAY ${sum.day} SUMMARY`, 640, 130, 24, PALETTE.ink, 'center', 'bold');

    let bestStr = 'None';
    if (sum.bestToday) {
      if (typeof sum.bestToday === 'string') {
        bestStr = sum.bestToday;
      } else if (typeof sum.bestToday === 'object') {
        bestStr = `${sum.bestToday.name || 'Fish'} (${sum.bestToday.weight || 0} kg)`;
      }
    }

    const rows = [
      `Catches Today: ${sum.catchesToday}`,
      `Total Weight Today: ${sum.weightToday} kg`,
      `Fish Value Today: 🪙${sum.worthToday}`,
      `Best Catch: ${bestStr}`,
      `Total Coins: 🪙${sum.coins}`,
      `Total Catches: ${sum.totalCatches}`,
      `Species Collected: ${sum.species} / 72`
    ];

    let ry = 165;
    for (const r of rows) {
      ctx.fillStyle = 'rgba(23, 58, 77, 0.05)';
      ctx.fillRect(360, ry, 560, 32);
      text(ctx, r, 380, ry + 21, 13, PALETTE.ink, 'left', 'bold');
      ry += 36;
    }

    // Row of up to 6 mini fish icons from game.log (today's entries) with weights under stats
    const todayEntries = (game.log || []).slice(0, 6);
    if (todayEntries.length > 0) {
      text(ctx, "TODAY'S HIGHLIGHTS", 360, ry + 16, 12, PALETTE.ink, 'left', 'bold');
      let iconX = 390;
      let iconY = ry + 42;
      for (const entry of todayEntries) {
        drawFish(ctx, iconX, iconY, 32, entry, false, 0);
        text(ctx, `${entry.weight}kg`, iconX, iconY + 28, 10, PALETTE.deep, 'center', 'bold');
        iconX += 92;
      }
    }

    button(ctx, { x: 490, y: 586, w: 300, h: 54 }, 'NEXT DAY', 'Start next fishing day', PALETTE.gold);
  }
}
