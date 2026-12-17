// Frostpine Lodge — game state, input, HUD and the deterministic ?shot=
// scenes used for screenshots. The pictures themselves live in scene.js;
// this file rings the differences the player has found in BOTH panels,
// counts how many remain, runs the clock, hints, streaks and misses.

import { LEVELS, DIFFERENCES, SCORING, SCENE_W, SCENE_H } from './config.js';
import { drawWinterScene } from './scene.js';
import { playFindSound, playMissSound, playHintSound, playWinFanfare, playLoseSound, toggleMute } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvasLeft = $('canvasLeft'), canvasRight = $('canvasRight');
const ctxLeft = canvasLeft.getContext('2d'), ctxRight = canvasRight.getContext('2d');
const byId = Object.fromEntries(DIFFERENCES.map((d) => [d.id, d]));

const state = {
  phase: 'title',            // title | playing | paused | won | lost
  levelIndex: 0,
  active: [],                // difference ids in play this level
  found: new Set(),
  score: 0,
  streak: 0,
  misses: 0,
  hintsLeft: 3,
  hintId: null,
  hintUntil: 0,
  secondsLeft: 0,
  totalSeconds: 1,
  lastTick: 0,
  missMarks: [],             // {x, y, side, until}
  popups: [],                // {x, y, text, until, tone}
  crosshair: { x: SCENE_W / 2, y: SCENE_H / 2, side: 'left', visible: false },
  startedAt: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return state.active.filter((id) => !state.found.has(id)); }

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.active = [...level().diffs];
  state.found = new Set();
  state.streak = 0;
  state.misses = 0;
  state.hintsLeft = level().hints;
  state.hintId = null;
  state.secondsLeft = level().seconds;
  state.totalSeconds = level().seconds;
  state.missMarks = [];
  state.popups = [];
  if (!keepScore) state.score = 0;
  state.phase = 'playing';
  state.startedAt = performance.now();
  $('titleOverlay').classList.remove('show');
  $('endOverlay').classList.remove('show');
  setMessage(`${level().name} — ${state.active.length} differences are hiding. Good hunting!`);
  refreshHud();
}

function setMessage(text) { $('message').textContent = text; }

function refreshHud() {
  $('levelLabel').textContent = level().name;
  $('foundValue').innerHTML = `${state.found.size}<span class="dim"> / ${state.active.length}</span>`;
  $('remainValue').textContent = String(remaining().length);
  $('scoreValue').textContent = String(state.score);
  $('streakValue').textContent = `×${state.streak}`;
  $('missesValue').innerHTML = state.misses === 0
    ? '<span class="clean">none</span>'
    : `<span class="miss">${'✕'.repeat(Math.min(state.misses, 6))}</span>`;
  const hintBtn = $('hintBtn');
  hintBtn.textContent = `Hint · ${state.hintsLeft} left`;
  hintBtn.disabled = state.hintsLeft <= 0 || state.phase !== 'playing';
  const strip = $('foundStrip');
  strip.innerHTML = '<span class="stripLabel">Found</span>';
  for (const id of state.active) {
    const chip = document.createElement('span');
    if (state.found.has(id)) {
      chip.className = 'chip';
      chip.textContent = `✓ ${byId[id].label}`;
    } else {
      chip.className = 'chip hiddenChip';
      chip.textContent = '? still hidden';
    }
    strip.appendChild(chip);
  }
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshTimer() {
  $('clockValue').textContent = formatClock(state.secondsLeft);
  const frac = Math.max(0, state.secondsLeft / state.totalSeconds);
  const fill = $('timerFill');
  fill.style.width = `${frac * 100}%`;
  fill.classList.toggle('low', state.secondsLeft <= 20);
}

function markFound(id, x, y) {
  state.found.add(id);
  state.streak += 1;
  const points = SCORING.basePerFind + (state.streak - 1) * SCORING.streakStep;
  state.score += points;
  if (state.hintId === id) state.hintId = null;
  state.popups.push({ x, y: y - 34, text: `+${points}`, until: performance.now() + 1400, tone: '#7dffb0' });
  playFindSound(state.streak);
  const left = remaining().length;
  setMessage(left === 0
    ? 'That was the last one!'
    : `✓ ${byId[id].label} — ${left} still hidden.`);
  refreshHud();
  if (left === 0) winLevel();
}

function markMiss(x, y, side) {
  state.misses += 1;
  state.streak = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - SCORING.missPenaltySeconds);
  state.missMarks.push({ x, y, side, until: performance.now() + 1100 });
  state.popups.push({ x, y: y - 30, text: `−${SCORING.missPenaltySeconds}s`, until: performance.now() + 1200, tone: '#ff8a8a' });
  playMissSound();
  const frame = side === 'left' ? $('frameLeft') : $('frameRight');
  frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake');
  setMessage(`✕ Not there — ${SCORING.missPenaltySeconds} seconds gone, streak broken. ${remaining().length} still hidden.`);
  refreshHud();
  refreshTimer();
  if (state.secondsLeft <= 0) loseLevel();
}

function guessAt(x, y, side) {
  if (state.phase !== 'playing') return;
  const hit = remaining()
    .map((id) => byId[id])
    .find((d) => Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) markFound(hit.id, hit.x, hit.y);
  else markMiss(x, y, side);
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const left = remaining();
  if (!left.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - SCORING.hintCost);
  state.hintId = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 3200;
  playHintSound();
  setMessage(`Hint: watch the golden ring (−${SCORING.hintCost} points). ${left.length} still hidden.`);
  refreshHud();
}

function starsForWin() {
  if (state.misses === 0 && state.secondsLeft > state.totalSeconds * 0.3) return 3;
  if (state.misses <= 3) return 2;
  return 1;
}

function winLevel() {
  state.phase = 'won';
  const bonus = Math.ceil(state.secondsLeft) * SCORING.timeBonusPerSecond;
  state.score += bonus;
  playWinFanfare();
  const stars = starsForWin();
  $('endKicker').textContent = `${level().name} complete`;
  $('endStars').innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
  $('endTitle').textContent = 'Every difference found!';
  $('endText').textContent =
    `All ${state.active.length} changes ringed with ${formatClock(state.secondsLeft)} to spare, ` +
    `${state.misses} miss${state.misses === 1 ? '' : 'es'}, time bonus +${bonus}.`;
  $('endScore').textContent = `Score ${state.score}`;
  const last = state.levelIndex >= LEVELS.length - 1;
  $('nextBtn').textContent = last ? 'Play again from Level 1' : `Start ${LEVELS[state.levelIndex + 1].name.split(' · ')[0]}`;
  $('endOverlay').classList.add('show');
  refreshHud();
}

function loseLevel() {
  state.phase = 'lost';
  playLoseSound();
  const left = remaining().length;
  $('endKicker').textContent = `${level().name} — time up`;
  $('endStars').innerHTML = '<span class="off">★★★</span>';
  $('endTitle').textContent = 'The snow covered the trail…';
  $('endText').textContent =
    `You found ${state.found.size} of ${state.active.length}; ${left} difference${left === 1 ? '' : 's'} ` +
    `stayed hidden. The golden rings now show where they were.`;
  $('endScore').textContent = `Score ${state.score}`;
  $('nextBtn').textContent = 'Try this level again';
  $('endOverlay').classList.add('show');
  refreshHud();
}

function drawMarkers(ctx, side, now) {
  for (const id of state.found) {
    const d = byId[id];
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 + 4, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#ff4757';
    ctx.beginPath(); ctx.arc(d.x + d.r * 0.58, d.y - d.r * 0.58, 11, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    const cx = d.x + d.r * 0.58, cy = d.y - d.r * 0.58;
    ctx.beginPath(); ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 1.4, cy + 4); ctx.lineTo(cx + 5.4, cy - 4.4); ctx.stroke();
  }
  if (state.phase === 'lost') {
    for (const id of remaining()) {
      const d = byId[id];
      ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3.4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  if (state.hintId && now < state.hintUntil && !state.found.has(state.hintId)) {
    const d = byId[state.hintId];
    const pulse = 1 + Math.sin(now / 160) * 0.14;
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,62,0.45)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse + 7, 0, 6.29); ctx.stroke();
  }
  for (const m of state.missMarks) {
    if (m.side !== side || now > m.until) continue;
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  if (side === 'left') {
    for (const p of state.popups) {
      if (now > p.until) continue;
      const rise = (p.until - now) / 1400;
      ctx.font = '800 25px "Avenir Next", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(10,16,48,0.85)';
      const y = p.y - (1 - rise) * 26;
      ctx.strokeText(p.text, p.x, y);
      ctx.fillStyle = p.tone; ctx.fillText(p.text, p.x, y);
    }
  }
  if (state.crosshair.visible && state.crosshair.side === side && state.phase === 'playing') {
    const { x, y } = state.crosshair;
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, 6.29); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
  }
  if (state.phase === 'paused') {
    ctx.fillStyle = 'rgba(8,12,38,0.62)'; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 42px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Paused', SCENE_W / 2, SCENE_H / 2);
    ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#c6d2f5';
    ctx.fillText('Press P to keep hunting', SCENE_W / 2, SCENE_H / 2 + 34);
  }
}

function render(now) {
  const t = now / 1000;
  drawWinterScene(ctxLeft, level().palette, new Set(), t);
  drawWinterScene(ctxRight, level().palette, new Set(state.active), t);
  drawMarkers(ctxLeft, 'left', now);
  drawMarkers(ctxRight, 'right', now);
}

function loop(now) {
  if (state.phase === 'playing') {
    const dt = Math.min(0.1, (now - state.lastTick) / 1000 || 0);
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; refreshTimer(); loseLevel(); }
    else refreshTimer();
  }
  state.lastTick = now;
  state.missMarks = state.missMarks.filter((m) => now < m.until);
  state.popups = state.popups.filter((p) => now < p.until);
  render(now);
  requestAnimationFrame(loop);
}

// Falling snow behind the boards.
const snowCanvas = $('snowfall'), snowCtx = snowCanvas.getContext('2d');
let flakes = [];
function sizeSnow() {
  snowCanvas.width = innerWidth; snowCanvas.height = innerHeight;
  flakes = Array.from({ length: 130 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: 1 + Math.random() * 2.6, v: 0.35 + Math.random() * 0.9, sway: Math.random() * 6.28,
  }));
}
addEventListener('resize', sizeSnow); sizeSnow();
(function snowLoop(now) {
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  snowCtx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const f of flakes) {
    f.y += f.v; f.x += Math.sin(now / 900 + f.sway) * 0.4;
    if (f.y > snowCanvas.height + 4) { f.y = -4; f.x = Math.random() * snowCanvas.width; }
    snowCtx.beginPath(); snowCtx.arc(f.x, f.y, f.r, 0, 6.29); snowCtx.fill();
  }
  requestAnimationFrame(snowLoop);
})(0);

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * SCENE_W,
    y: (event.clientY - rect.top) / rect.height * SCENE_H,
  };
}
for (const [canvas, side] of [[canvasLeft, 'left'], [canvasRight, 'right']]) {
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(event, canvas);
    guessAt(p.x, p.y, side);
  });
}

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'r' && state.phase !== 'title') startLevel(state.levelIndex, false);
  else if (key === 'p') togglePause();
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    state.crosshair.visible = true;
    const step = event.shiftKey ? 42 : 15;
    if (key === 'arrowleft') state.crosshair.x = Math.max(8, state.crosshair.x - step);
    if (key === 'arrowright') state.crosshair.x = Math.min(SCENE_W - 8, state.crosshair.x + step);
    if (key === 'arrowup') state.crosshair.y = Math.max(8, state.crosshair.y - step);
    if (key === 'arrowdown') state.crosshair.y = Math.min(SCENE_H - 8, state.crosshair.y + step);
  } else if (key === 'enter' && state.crosshair.visible) {
    guessAt(state.crosshair.x, state.crosshair.y, state.crosshair.side);
  } else if (key === 'tab') {
    state.crosshair.side = state.crosshair.side === 'left' ? 'right' : 'left';
    state.crosshair.visible = true;
  }
});

function togglePause() {
  if (state.phase === 'playing') { state.phase = 'paused'; $('pauseBtn').textContent = 'Resume'; }
  else if (state.phase === 'paused') { state.phase = 'playing'; $('pauseBtn').textContent = 'Pause'; }
  refreshHud();
}

$('hintBtn').addEventListener('click', useHint);
$('pauseBtn').addEventListener('click', togglePause);
$('restartBtn').addEventListener('click', () => startLevel(state.levelIndex, false));
$('muteBtn').addEventListener('click', (e) => { e.target.textContent = toggleMute() ? 'Sound off' : 'Sound on'; });
$('playBtn').addEventListener('click', () => startLevel(0, false));
$('nextBtn').addEventListener('click', () => {
  if (state.phase === 'lost') startLevel(state.levelIndex, false);
  else if (state.levelIndex >= LEVELS.length - 1) startLevel(0, false);
  else startLevel(state.levelIndex + 1, true);
});

// Deterministic screenshot scenes: ?shot=cover|title|aurora|win
function applyShot(shot) {
  if (shot === 'title') {
    startLevel(0, false);
    state.phase = 'title';
    $('titleOverlay').classList.add('show');
    setMessage('');
  } else if (shot === 'cover') {
    startLevel(1, false);                       // First Light, 8 differences
    state.found = new Set(['window', 'scarf', 'wreath']);
    state.score = 375; state.streak = 3; state.misses = 2;
    state.secondsLeft = 107; state.hintsLeft = 2;
    state.hintId = 'star'; state.hintUntil = performance.now() + 60000;
    state.missMarks = [{ x: 150, y: 150, side: 'right', until: performance.now() + 60000 }];
    setMessage('✓ Wreath lost its bow — 5 still hidden. Hint ring is showing…');
    refreshHud(); refreshTimer();
  } else if (shot === 'aurora') {
    startLevel(2, false);                       // Aurora Night, 10 differences
    state.found = new Set(['moon', 'owl']);
    state.score = 225; state.streak = 2; state.misses = 1;
    state.secondsLeft = 148;
    setMessage('✓ Owl flew away — 8 still hidden under the aurora.');
    refreshHud(); refreshTimer();
  } else if (shot === 'win') {
    startLevel(0, false);
    state.found = new Set(state.active);
    state.score = 950; state.streak = 6; state.misses = 1; state.secondsLeft = 74;
    refreshHud(); refreshTimer();
    winLevel();
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
else {
  startLevel(0, false);
  state.phase = 'title';
  $('titleOverlay').classList.add('show');
  setMessage('');
  refreshTimer();
}
requestAnimationFrame(loop);
