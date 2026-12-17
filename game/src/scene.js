// Frostpine Lodge — the winter scene, drawn entirely with canvas vectors.
// drawWinterScene(ctx, palette, mutations, t) paints one picture; the right
// panel passes the active mutation ids and those details change, everything
// else is pixel-identical, which is the whole game.

function seededStars(count) {
  const stars = [];
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < count; i++) stars.push({ x: rnd() * 560, y: rnd() * 240, r: 0.8 + rnd() * 1.7, tw: rnd() * 6.28 });
  return stars;
}
const STARS = seededStars(110);

function pineTree(ctx, x, baseY, h, tone, snow) {
  const w = h * 0.42;
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x - h * 0.035, baseY - h * 0.12, h * 0.07, h * 0.12);
  for (let i = 0; i < 4; i++) {
    const ty = baseY - h * 0.08 - i * h * 0.21;
    const tw = w * (1 - i * 0.2);
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, ty);
    ctx.quadraticCurveTo(x - tw * 0.18, ty - h * 0.16, x, ty - h * 0.3);
    ctx.quadraticCurveTo(x + tw * 0.18, ty - h * 0.16, x + tw / 2, ty);
    ctx.quadraticCurveTo(x, ty + h * 0.045, x - tw / 2, ty);
    ctx.fill();
    ctx.fillStyle = snow;
    ctx.beginPath();
    ctx.moveTo(x - tw * 0.3, ty - h * 0.1);
    ctx.quadraticCurveTo(x, ty - h * 0.045, x + tw * 0.3, ty - h * 0.1);
    ctx.quadraticCurveTo(x, ty - h * 0.005, x - tw * 0.3, ty - h * 0.1);
    ctx.fill();
  }
}

function drawSky(ctx, p, mut, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, p.skyTop); g.addColorStop(0.55, p.skyMid); g.addColorStop(1, p.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 560, 520);
  if (p.starAlpha > 0.05) {
    for (const st of STARS) {
      ctx.globalAlpha = p.starAlpha * (0.55 + 0.45 * Math.sin(t * 1.6 + st.tw));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (p.aurora > 0.02) {
    for (let band = 0; band < 3; band++) {
      ctx.globalAlpha = p.aurora * (0.32 - band * 0.08);
      ctx.fillStyle = band === 1 ? '#7ef0c1' : '#3fd9a4';
      ctx.beginPath();
      ctx.moveTo(-20, 70 + band * 34);
      for (let x = -20; x <= 580; x += 40) {
        ctx.lineTo(x, 70 + band * 34 + Math.sin(x / 95 + band * 1.7 + t * 0.25) * 26);
      }
      for (let x = 580; x >= -20; x -= 40) {
        ctx.lineTo(x, 128 + band * 34 + Math.sin(x / 95 + band * 1.7 + t * 0.25) * 26);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Moon, full on the left picture, crescent when mutated.
  const mx = 472, my = 78;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 86);
  glow.addColorStop(0, 'rgba(255,244,200,0.5)'); glow.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(mx, my, 86, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(mx, my, 33, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(214,196,150,0.55)';
  for (const [cx, cy, cr] of [[460, 66, 6], [484, 92, 4.5], [466, 96, 3.4]]) {
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.29); ctx.fill();
  }
  if (mut.has('moon')) {
    ctx.fillStyle = p.skyTop;
    ctx.beginPath(); ctx.arc(mx + 19, my - 8, 29, 0, 6.29); ctx.fill();
  }
}

function drawMountains(ctx, p) {
  const ridge = (base, peaks, tone) => {
    ctx.fillStyle = tone;
    ctx.beginPath(); ctx.moveTo(0, base);
    for (const [x, y] of peaks) ctx.lineTo(x, y);
    ctx.lineTo(560, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.snowCap;
    for (const [x, y] of peaks) {
      if (y > base - 60) continue;
      ctx.beginPath();
      ctx.moveTo(x - 26, y + 34); ctx.lineTo(x, y); ctx.lineTo(x + 26, y + 34);
      ctx.lineTo(x + 9, y + 26); ctx.lineTo(x, y + 36); ctx.lineTo(x - 11, y + 24);
      ctx.closePath(); ctx.fill();
    }
  };
  ridge(348, [[40, 210], [130, 150], [225, 225], [320, 140], [420, 220], [505, 165]], p.farPeak);
  ridge(372, [[-10, 300], [90, 238], [185, 312], [300, 245], [405, 318], [520, 262], [570, 310]], p.nearPeak);
}

function drawGround(ctx, p) {
  const g = ctx.createLinearGradient(0, 330, 0, 520);
  g.addColorStop(0, p.ground); g.addColorStop(1, p.groundShade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 352);
  ctx.quadraticCurveTo(140, 330, 300, 350);
  ctx.quadraticCurveTo(450, 368, 560, 348);
  ctx.lineTo(560, 520); ctx.lineTo(0, 520); ctx.closePath(); ctx.fill();
  // Frozen pond, bottom left, with skate scuffs and a moon streak.
  ctx.fillStyle = p.pond;
  ctx.beginPath(); ctx.ellipse(118, 494, 112, 21, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(118, 494, 112, 21, 0, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
  for (const [x1, y1, x2, y2] of [[40, 490, 120, 486], [70, 502, 190, 498], [95, 488, 150, 504]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 5, x2, y2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,244,200,0.35)';
  ctx.beginPath(); ctx.ellipse(168, 492, 26, 5, 0, 0, 6.29); ctx.fill();
  // Footprints from the cabin door toward the pond.
  ctx.fillStyle = 'rgba(120,140,190,0.55)';
  const steps = [[238, 472], [226, 486], [212, 496], [196, 506], [252, 482], [240, 494]];
  for (const [x, y] of steps) {
    ctx.beginPath(); ctx.ellipse(x, y, 5, 3, 0.5, 0, 6.29); ctx.fill();
  }
}

function drawDeer(ctx, p) {
  ctx.fillStyle = p.nearPeak;
  ctx.save(); ctx.translate(66, 292);
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, -0.08, 0, 6.29); ctx.fill();      // body
  ctx.beginPath(); ctx.ellipse(17, -11, 5.5, 7.5, 0.5, 0, 6.29); ctx.fill(); // neck+head
  ctx.fillRect(-13, 5, 3.4, 17); ctx.fillRect(9, 5, 3.4, 17);                 // legs
  ctx.strokeStyle = p.nearPeak; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {                                                   // antlers
    ctx.beginPath(); ctx.moveTo(19, -17);
    ctx.quadraticCurveTo(19 + s * 7, -27, 15 + s * 11, -31); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19 + s * 4, -23); ctx.lineTo(24 + s * 8, -27); ctx.stroke();
  }
  ctx.restore();
}

function windowPane(ctx, x, y, lit, glow) {
  ctx.fillStyle = '#3d2a18'; ctx.fillRect(x - 26, y - 32, 52, 64);
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 62);
    g.addColorStop(0, 'rgba(255,205,110,0.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62, 0, 6.29); ctx.fill();
    ctx.fillStyle = glow; ctx.fillRect(x - 21, y - 27, 42, 54);
    ctx.fillStyle = 'rgba(190,90,40,0.85)';
    ctx.beginPath(); ctx.moveTo(x - 21, y - 27); ctx.lineTo(x - 6, y - 27); ctx.lineTo(x - 13, y + 2); ctx.lineTo(x - 21, y + 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 21, y - 27); ctx.lineTo(x + 6, y - 27); ctx.lineTo(x + 13, y + 2); ctx.lineTo(x + 21, y + 2); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#22365e'; ctx.fillRect(x - 21, y - 27, 42, 54);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.moveTo(x - 16, y + 20); ctx.lineTo(x + 4, y - 24); ctx.lineTo(x + 13, y - 24); ctx.lineTo(x - 7, y + 20); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#3d2a18'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 27); ctx.lineTo(x, y + 27);
  ctx.moveTo(x - 21, y); ctx.lineTo(x + 21, y); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 29, y - 37, 58, 7); // snowy sill top
}

function drawCabin(ctx, p, mut, t) {
  // Smoke first, behind the roofline.
  const puffs = mut.has('smoke')
    ? [[300, 196, 13], [306, 176, 16]]
    : [[300, 198, 12], [307, 178, 15], [302, 156, 18], [314, 134, 21]];
  for (const [x, y, r] of puffs) {
    ctx.fillStyle = 'rgba(240,244,252,0.82)';
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.7 + y) * 2, y, r, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(200,212,235,0.5)';
    ctx.beginPath(); ctx.arc(x + r * 0.4, y + r * 0.35, r * 0.62, 0, 6.29); ctx.fill();
  }
  // Log walls.
  ctx.fillStyle = '#7a5230'; ctx.fillRect(96, 304, 228, 142);
  ctx.strokeStyle = 'rgba(60,38,18,0.65)'; ctx.lineWidth = 2;
  for (let y = 318; y < 446; y += 15) {
    ctx.beginPath(); ctx.moveTo(96, y); ctx.lineTo(324, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,170,0.16)'; ctx.fillRect(96, 304, 228, 26);
  for (const x of [96, 312]) { // corner posts with log ends
    ctx.fillStyle = '#5d3d20'; ctx.fillRect(x, 304, 12, 142);
    ctx.fillStyle = '#a87c4c';
    for (let y = 312; y < 442; y += 15) { ctx.beginPath(); ctx.arc(x + 6, y, 4.6, 0, 6.29); ctx.fill(); }
  }
  // Chimney.
  ctx.fillStyle = '#8a4a3c'; ctx.fillRect(286, 222, 30, 66);
  ctx.strokeStyle = 'rgba(70,32,24,0.6)'; ctx.lineWidth = 1.6;
  for (let y = 234; y < 286; y += 12) { ctx.beginPath(); ctx.moveTo(286, y); ctx.lineTo(316, y); ctx.stroke(); }
  ctx.fillStyle = '#ffffff'; ctx.fillRect(282, 214, 38, 10);
  // Roof: dark shingles under a thick snow blanket, icicles on the eave.
  ctx.fillStyle = '#4c3423';
  ctx.beginPath(); ctx.moveTo(66, 312); ctx.lineTo(210, 208); ctx.lineTo(354, 312); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(66, 312); ctx.lineTo(210, 208); ctx.lineTo(354, 312);
  ctx.lineTo(330, 312); ctx.lineTo(210, 226); ctx.lineTo(90, 312); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(210,226,248,0.9)';
  for (let i = 0; i < 9; i++) {
    const x = 84 + i * 31, len = 12 + ((i * 7) % 13);
    ctx.beginPath(); ctx.moveTo(x, 312); ctx.lineTo(x + 5, 312); ctx.lineTo(x + 2.5, 312 + len); ctx.closePath(); ctx.fill();
  }
  // Round attic window in the gable.
  ctx.fillStyle = '#3d2a18'; ctx.beginPath(); ctx.arc(210, 272, 17, 0, 6.29); ctx.fill();
  ctx.fillStyle = p.lampGlow; ctx.beginPath(); ctx.arc(210, 272, 13, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#3d2a18'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(197, 272); ctx.lineTo(223, 272); ctx.moveTo(210, 259); ctx.lineTo(210, 285); ctx.stroke();
  // String lights sagging along the eave; one bulb can be out.
  const bulbCols = ['#ff5a5a', '#ffc94d', '#5ad08a', '#5ab0ff', '#ff8ad4'];
  ctx.strokeStyle = 'rgba(30,30,50,0.8)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(78, 314);
  ctx.quadraticCurveTo(210, 340, 342, 314); ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const f = i / 10, x = 78 + f * 264;
    const y = 314 + Math.sin(f * Math.PI) * 13 + 4;
    const out = mut.has('bulb') && i === 5;
    if (!out) {
      const g = ctx.createRadialGradient(x, y, 1, x, y, 15);
      g.addColorStop(0, bulbCols[i % 5]); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.55; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 15, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = out ? '#3a3f52' : bulbCols[i % 5];
    ctx.beginPath(); ctx.arc(x, y, 4.6, 0, 6.29); ctx.fill();
  }
  // Windows and door.
  windowPane(ctx, 140, 362, !mut.has('window'), p.lampGlow);
  windowPane(ctx, 292, 362, true, p.lampGlow);
  ctx.fillStyle = '#503218'; ctx.fillRect(214, 330, 50, 116);
  ctx.strokeStyle = 'rgba(30,18,8,0.7)'; ctx.lineWidth = 2;
  for (let x = 226; x < 262; x += 12) { ctx.beginPath(); ctx.moveTo(x, 332); ctx.lineTo(x, 444); ctx.stroke(); }
  ctx.fillStyle = '#e8b84b'; ctx.beginPath(); ctx.arc(256, 392, 4.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(208, 322, 62, 9);
  // Wreath on the door, red bow unless mutated away.
  ctx.strokeStyle = '#2e7a4a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(238, 376, 19, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#d63b3b';
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283;
    ctx.beginPath(); ctx.arc(238 + Math.cos(a) * 19, 376 + Math.sin(a) * 19, 3.2, 0, 6.29); ctx.fill();
  }
  if (!mut.has('wreath')) {
    ctx.fillStyle = '#e04444';
    ctx.beginPath(); ctx.moveTo(238, 398); ctx.lineTo(222, 388); ctx.lineTo(224, 406); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(238, 398); ctx.lineTo(254, 388); ctx.lineTo(252, 406); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(238, 398, 4.6, 0, 6.29); ctx.fill();
  }
  // Porch lanterns flanking the door.
  for (const x of [202, 276]) {
    const g = ctx.createRadialGradient(x, 352, 2, x, 352, 30);
    g.addColorStop(0, 'rgba(255,205,110,0.65)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 352, 30, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2c2c3c'; ctx.fillRect(x - 6, 340, 12, 22);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 3.5, 344, 7, 13);
  }
}

function drawProps(ctx, p, mut) {
  // Woodpile with an axe in the chopping stump (left).
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      const x = 34 + i * 17 + row * 4, y = 446 - row * 16;
      ctx.fillStyle = '#8a6238'; ctx.fillRect(x, y - 13, 15, 13);
      ctx.fillStyle = '#d9b47e'; ctx.beginPath(); ctx.arc(x + 7.5, y - 6.5, 5.4, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#a87c4c'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x + 7.5, y - 6.5, 2.8, 0, 6.29); ctx.stroke();
    }
  }
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(58, 402, 34, 7, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#9a7040'; ctx.fillRect(48, 428, 26, 20);           // stump
  ctx.fillStyle = '#e2c28e'; ctx.beginPath(); ctx.ellipse(61, 428, 13, 4.6, 0, 0, 6.29); ctx.fill();
  if (!mut.has('axe')) {
    ctx.strokeStyle = '#c98d4e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(61, 426); ctx.lineTo(44, 388); ctx.stroke();
    ctx.fillStyle = '#9fb4c8';
    ctx.beginPath(); ctx.moveTo(44, 388); ctx.lineTo(58, 382); ctx.lineTo(62, 396); ctx.lineTo(50, 400); ctx.closePath(); ctx.fill();
  }
  // Sled leaning on the cabin's right wall.
  ctx.save(); ctx.translate(364, 434); ctx.rotate(-0.16);
  const sledTone = mut.has('sled') ? '#3a7bd6' : '#d63b3b';
  ctx.fillStyle = sledTone;
  for (let i = 0; i < 4; i++) ctx.fillRect(-26, -34 + i * 15, 52, 9);
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, 34); ctx.lineTo(26, 34);
  ctx.quadraticCurveTo(40, 34, 40, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, 34); ctx.lineTo(-20, 22); ctx.moveTo(18, 34); ctx.lineTo(18, 22); ctx.stroke();
  ctx.restore();
  // Gift boxes by the door step.
  const ribbon = mut.has('gift') ? '#3a7bd6' : '#e04444';
  ctx.fillStyle = '#2e8a6a'; ctx.fillRect(284, 438, 36, 30);
  ctx.fillStyle = ribbon; ctx.fillRect(298, 438, 8, 30); ctx.fillRect(284, 450, 36, 7);
  ctx.beginPath(); ctx.arc(296, 434, 6, 0, 6.29); ctx.arc(310, 434, 6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a4a9e'; ctx.fillRect(322, 450, 26, 20);
  ctx.fillStyle = '#ffc94d'; ctx.fillRect(332, 450, 6, 20);
  // Fence running off to the right.
  ctx.fillStyle = '#6b4a26';
  for (let i = 0; i < 4; i++) {
    const x = 452 + i * 30, y = 404 + i * 5;
    ctx.fillRect(x, y, 7, 44);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1.5, y - 5, 10, 6); ctx.fillStyle = '#6b4a26';
  }
  ctx.save(); ctx.translate(448, 420); ctx.rotate(0.055);
  ctx.fillRect(0, 0, 104, 6); ctx.fillRect(0, 18, 104, 6); ctx.restore();
}

function drawSnowman(ctx, mut) {
  const cx = 395;
  ctx.fillStyle = 'rgba(140,165,215,0.4)';
  ctx.beginPath(); ctx.ellipse(cx, 478, 52, 10, 0, 0, 6.29); ctx.fill();
  const ball = (cy, r) => {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.2, cx, cy, r * 1.15);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9d8f2');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill();
  };
  ball(442, 40); ball(392, 29); ball(352, 21);
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 26, 388); ctx.lineTo(cx - 58, 362);
  ctx.moveTo(cx - 46, 372); ctx.lineTo(cx - 58, 352); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 26, 388); ctx.lineTo(cx + 56, 368);
  ctx.moveTo(cx + 44, 376); ctx.lineTo(cx + 60, 360); ctx.stroke();
  ctx.fillStyle = '#22222e';
  for (const y of [386, 402, 436, 454]) { ctx.beginPath(); ctx.arc(cx, y, 3.6, 0, 6.29); ctx.fill(); }
  for (const dx of [-7, 7]) { ctx.beginPath(); ctx.arc(cx + dx, 348, 2.8, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = '#f07f2e';
  ctx.beginPath(); ctx.moveTo(cx, 354); ctx.lineTo(cx + 26, 358); ctx.lineTo(cx, 360); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#22222e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, 360, 9, 0.25, Math.PI - 0.7); ctx.stroke();
  // Top hat.
  ctx.fillStyle = '#2c2c3c';
  ctx.fillRect(cx - 24, 330, 48, 7);
  ctx.fillRect(cx - 15, 300, 30, 32);
  ctx.fillStyle = '#d63b3b'; ctx.fillRect(cx - 15, 322, 30, 8);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(cx, 300, 17, 5, 0, 0, 6.29); ctx.fill();
  // Scarf — the classic recolour.
  const scarf = mut.has('scarf') ? '#1f9e9a' : '#d63b3b';
  ctx.fillStyle = scarf;
  ctx.beginPath(); ctx.ellipse(cx, 372, 23, 9, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(cx + 8, 376, 13, 34);
  ctx.strokeStyle = scarf; ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(cx + 10 + i * 3.4, 410); ctx.lineTo(cx + 10 + i * 3.4, 418); ctx.stroke();
  }
}

function drawGrandPine(ctx, mut) {
  pineTree(ctx, 500, 478, 330, '#1e5c3e', 'rgba(255,255,255,0.92)');
  const cols = ['#ff5a5a', '#ffc94d', '#5ab0ff', '#ff8ad4', '#5ad08a'];
  const spots = [[478, 300], [516, 322], [492, 356], [528, 384], [466, 392], [506, 420], [482, 444], [530, 440], [500, 262]];
  spots.forEach(([x, y], i) => {
    ctx.fillStyle = cols[i % 5];
    ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 1.9, 0, 6.29); ctx.fill();
  });
  if (!mut.has('star')) {
    ctx.fillStyle = '#ffd23e';
    ctx.save(); ctx.translate(500, 140);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255,210,62,0.6)'); glow.addColorStop(1, 'rgba(255,210,62,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 17;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // Owl on a side branch, blinking; gone when mutated.
  if (!mut.has('owl')) {
    ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(478, 312); ctx.lineTo(430, 300); ctx.stroke();
    ctx.fillStyle = '#8a6238';
    ctx.beginPath(); ctx.ellipse(446, 282, 15, 19, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e8d3ac';
    ctx.beginPath(); ctx.ellipse(446, 290, 9.5, 12, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath(); ctx.moveTo(433, 268); ctx.lineTo(438, 256); ctx.lineTo(443, 267); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(459, 268); ctx.lineTo(454, 256); ctx.lineTo(449, 267); ctx.closePath(); ctx.fill();
    for (const dx of [-6, 6]) {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(446 + dx, 276, 5.6, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#22222e'; ctx.beginPath(); ctx.arc(446 + dx, 276, 2.9, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(447 + dx, 274.6, 1.1, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#f07f2e';
    ctx.beginPath(); ctx.moveTo(442, 283); ctx.lineTo(450, 283); ctx.lineTo(446, 289); ctx.closePath(); ctx.fill();
  }
}

export function drawWinterScene(ctx, palette, mutations, t) {
  const mut = mutations instanceof Set ? mutations : new Set(mutations);
  drawSky(ctx, palette, mut, t);
  drawMountains(ctx, palette);
  if (!mut.has('deer')) drawDeer(ctx, palette);
  pineTree(ctx, 36, 380, 130, '#26503e', 'rgba(255,255,255,0.85)');
  pineTree(ctx, 408, 372, 96, '#26503e', 'rgba(255,255,255,0.85)');
  drawGround(ctx, palette);
  drawCabin(ctx, palette, mut, t);
  drawProps(ctx, palette, mut);
  drawSnowman(ctx, mut);
  drawGrandPine(ctx, mut);
  // Gentle vignette so the picture reads as a framed print.
  const v = ctx.createRadialGradient(280, 260, 240, 280, 260, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,14,40,0.28)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 560, 520);
}
