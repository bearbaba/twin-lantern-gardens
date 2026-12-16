// Twin Lantern Gardens — game state, input, timer and scoring.
// Click a difference in either picture (or steer the magnifier with the
// arrow keys and press Enter). Wrong clicks cost 5 seconds; hints ring one
// hiding spot; clearing a level banks a time bonus and opens the next set.

import { VIEW, PANEL, LEVELS, SCORE } from "./config.js";
import { SCENES } from "./scenes.js";
import { drawGame, BUTTONS } from "./render.js";
import { applyShotPreset } from "./shots.js";
import * as sound from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusLine = document.getElementById("status");

const state = {
  now: performance.now(),
  mode: "playing", // playing | paused | cleared | finished | timeup
  levelIndex: 0,
  diffs: [],
  found: new Set(),
  foundAt: {},
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  timeLeft: 0,
  levelSeconds: 1,
  message: "",
  cursor: null,
  hoverButton: null,
  hintSpot: null,
  hintUntil: 0,
  wrongMark: null,
  particles: [],
  popups: [],
  stars: 0,
  lastBonus: 0,
  muted: false,
  lastTickSecond: -1,
};

function announce(msg) { statusLine.textContent = msg; }

function startLevel(index, keepScore = false) {
  state.levelIndex = index;
  state.diffs = SCENES[index].diffs;
  state.found = new Set();
  state.foundAt = {};
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = LEVELS[index].hints;
  state.hintsUsed = 0;
  state.levelSeconds = LEVELS[index].seconds;
  state.timeLeft = LEVELS[index].seconds;
  state.mode = "playing";
  state.hintSpot = null;
  state.wrongMark = null;
  state.particles = [];
  state.popups = [];
  state.lastTickSecond = -1;
  if (!keepScore && index === 0) state.score = 0;
  state.message = LEVELS[index].tagline + "  Find " + state.diffs.length + " differences!";
  announce(state.message);
}

function remaining() { return state.diffs.length - state.found.size; }

function burst(x, y) {
  const colors = ["#2ee66b", "#ffcf4d", "#4dc9ff", "#ff7ab6", "#ffffff"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 0.5 + Math.random() * 0.9;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.35,
      r: 3 + Math.random() * 4, color: colors[i % colors.length],
      born: state.now, life: 750,
    });
  }
}

function markFound(i, silent = false) {
  if (state.found.has(i)) return;
  state.found.add(i);
  state.foundAt[i] = silent ? state.now - 1000 : state.now;
  if (silent) return;
  state.streak += 1;
  const points = SCORE.find + Math.min(state.streak - 1, SCORE.comboCap) * SCORE.comboStep;
  state.score += points;
  const d = state.diffs[i];
  burst(PANEL.leftX + d.x, PANEL.top + d.y);
  burst(PANEL.rightX + d.x, PANEL.top + d.y);
  state.popups.push({
    str: "+" + points, x: PANEL.leftX + d.x, y: PANEL.top + d.y - 30,
    color: "#2ee66b", born: state.now,
  });
  sound.playFind(state.streak);
  if (remaining() === 0) {
    clearLevel();
  } else {
    state.message = "Found: " + d.label + "!  " + remaining() +
      (remaining() === 1 ? " difference" : " differences") + " still hiding…";
    announce(state.message);
  }
}

function clearLevel() {
  const timeBonus = Math.ceil(state.timeLeft) * SCORE.secondBonus;
  const cleanBonus = state.mistakes === 0 ? SCORE.cleanBonus : 0;
  state.lastBonus = timeBonus + cleanBonus;
  state.score += state.lastBonus;
  state.stars = 1 +
    (state.timeLeft > state.levelSeconds * 0.3 ? 1 : 0) +
    (state.mistakes === 0 && state.hintsUsed === 0 ? 1 : 0);
  state.mode = state.levelIndex === LEVELS.length - 1 ? "finished" : "cleared";
  state.message = "All " + state.diffs.length + " found! Time bonus +" + timeBonus +
    (cleanBonus ? ", clean hunt +" + cleanBonus : "") + ".";
  announce(state.message);
  sound.playClear();
  for (let i = 0; i < 5; i++) {
    burst(240 + i * 200, 240 + (i % 2) * 160);
  }
}

function wrongClick(side, x, y) {
  state.mistakes += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - SCORE.wrongSeconds);
  state.wrongMark = { side, x, y, at: state.now };
  state.message = "Not there — that pair matches. −" + SCORE.wrongSeconds + " seconds!";
  announce(state.message);
  sound.playWrong();
}

function useHint() {
  if (state.mode !== "playing") return;
  if (state.hintsLeft <= 0) {
    state.message = "No hints left in this picture. Trust your eyes!";
    announce(state.message);
    return;
  }
  const hiding = state.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!hiding.length) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  state.hintSpot = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintUntil = state.now + 2600;
  state.message = "Hint: one difference hides inside the blue ring. (−" + SCORE.hintCost + ")";
  announce(state.message);
  sound.playHint();
}

function panelHit(px, py) {
  for (let side = 0; side < 2; side++) {
    const ox = side === 0 ? PANEL.leftX : PANEL.rightX;
    const x = px - ox, y = py - PANEL.top;
    if (x >= 0 && x <= PANEL.width && y >= 0 && y <= PANEL.height) return { side, x, y };
  }
  return null;
}

function guess(px, py) {
  if (state.mode !== "playing") return;
  const hit = panelHit(px, py);
  if (!hit) return;
  // Nearest unfound difference within its radius wins; an already-found
  // ring is a free click, never a mistake.
  let best = -1, bestDist = Infinity;
  state.diffs.forEach((d, i) => {
    const dist = Math.hypot(hit.x - d.x, hit.y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    if (state.found.has(best)) {
      state.message = "Already found: " + state.diffs[best].label + ". " + remaining() + " to go!";
      announce(state.message);
      sound.playClick();
    } else {
      markFound(best);
    }
  } else {
    wrongClick(hit.side, hit.x, hit.y);
  }
}

function pressButton(id) {
  sound.playClick();
  if (id === "hint") useHint();
  else if (id === "pause") togglePause();
  else if (id === "restart") startLevel(state.levelIndex, state.levelIndex > 0);
  else if (id === "sound") {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
  }
}

function togglePause() {
  if (state.mode === "playing") state.mode = "paused";
  else if (state.mode === "paused") state.mode = "playing";
}

function advance() {
  if (state.mode === "cleared") startLevel(state.levelIndex + 1, true);
  else if (state.mode === "finished" || state.mode === "timeup") startLevel(0);
}

// Canvas is letterboxed to the window; map pointer coords back to 1280x720.
function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const ox = rect.left + (rect.width - VIEW.width * scale) / 2;
  const oy = rect.top + (rect.height - VIEW.height * scale) / 2;
  return { x: (event.clientX - ox) / scale, y: (event.clientY - oy) / scale };
}

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener("resize", fitCanvas);
fitCanvas();

canvas.addEventListener("pointermove", (event) => {
  const p = toGameCoords(event);
  state.cursor = panelHit(p.x, p.y) ? p : null;
  const b = BUTTONS.find((btn) =>
    p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h);
  state.hoverButton = b ? b.id : null;
  canvas.style.cursor = b ? "pointer" : "crosshair";
});

canvas.addEventListener("pointerdown", (event) => {
  const p = toGameCoords(event);
  const b = BUTTONS.find((btn) =>
    p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h);
  if (b) { pressButton(b.id); return; }
  if (state.mode === "cleared" || state.mode === "finished" || state.mode === "timeup") {
    advance();
    return;
  }
  state.cursor = p;
  guess(p.x, p.y);
});

// Keyboard play: arrows steer the magnifier, Enter/Space marks a guess.
const keys = new Set();
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "r") startLevel(state.mode === "finished" ? 0 : state.levelIndex, state.levelIndex > 0);
  else if (key === "enter" || key === " ") {
    if (state.mode !== "playing") advance();
    else if (state.cursor) guess(state.cursor.x, state.cursor.y);
  } else keys.add(key);
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));

function steerMagnifier(dt) {
  if (state.mode !== "playing") return;
  const speed = 420 * dt;
  let dx = 0, dy = 0;
  if (keys.has("arrowleft") || keys.has("a")) dx -= speed;
  if (keys.has("arrowright") || keys.has("d")) dx += speed;
  if (keys.has("arrowup") || keys.has("w")) dy -= speed;
  if (keys.has("arrowdown") || keys.has("s")) dy += speed;
  if (!dx && !dy) return;
  if (!state.cursor) state.cursor = { x: PANEL.leftX + 280, y: PANEL.top + 220 };
  state.cursor.x = Math.max(PANEL.leftX, Math.min(PANEL.rightX + PANEL.width, state.cursor.x + dx));
  state.cursor.y = Math.max(PANEL.top, Math.min(PANEL.top + PANEL.height, state.cursor.y + dy));
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  state.now = now;
  steerMagnifier(dt);
  if (state.mode === "playing") {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      sound.playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = "timeup";
      state.message = "Time's up — the red rings show what was still hiding.";
      announce(state.message);
      sound.playTimeUp();
    }
  }
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  state.popups = state.popups.filter((p) => now - p.born < 1100);

  // Letterbox the 1280x720 stage into the window.
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0d1f18";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW.width * scale) / 2,
    (canvas.height - VIEW.height * scale) / 2);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}

startLevel(0);
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShotPreset(state, shot, { startLevel, markFound });
requestAnimationFrame(frame);
