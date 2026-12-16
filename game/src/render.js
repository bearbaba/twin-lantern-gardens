// Rendering: page frame, HUD with the remaining counter, both pictures,
// found markers, hint ring, particles and overlays. Pure drawing — the
// game state lives in main.js and is only read here.

import { VIEW, PANEL, LEVELS, COLORS, formatClock } from "./config.js";
import { SCENES } from "./scenes.js";

export const BUTTONS = [
  { id: "hint", x: 880, y: 622, w: 150, h: 52, label: "HINT" },
  { id: "pause", x: 1046, y: 622, w: 150, h: 52, label: "PAUSE" },
  { id: "restart", x: 880, y: 90, w: 150, h: 44, label: "RESTART" },
  { id: "sound", x: 1046, y: 90, w: 150, h: 44, label: "SOUND" },
];

function roundBox(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function text(c, str, x, y, size, fill, align = "left", weight = 800) {
  c.font = weight + " " + size + "px 'Trebuchet MS', 'Segoe UI', sans-serif";
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = fill;
  c.fillText(str, x, y);
}

function drawBackground(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, "#1d3a2f"); g.addColorStop(1, "#12261e");
  c.fillStyle = g; c.fillRect(0, 0, VIEW.width, VIEW.height);
  // Faint lantern dots so the frame itself feels like the garden at dusk.
  c.fillStyle = "rgba(255,207,77,0.10)";
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % VIEW.width, y = (i * 97) % VIEW.height;
    c.beginPath(); c.arc(x, y, 3 + (i % 4), 0, Math.PI * 2); c.fill();
  }
}

function drawHeader(c, s) {
  const level = LEVELS[s.levelIndex];
  text(c, "TWIN LANTERN GARDENS", 56, 42, 34, COLORS.cream);
  text(c, "Spot the difference — click either picture", 58, 76, 19, "#bfe3cf", "left", 600);
  text(c, "LEVEL " + (s.levelIndex + 1) + " / " + LEVELS.length + "   ·   " + level.name,
    58, 112, 22, COLORS.accent);

  // The counter the whole game is about: how many are still hiding.
  const left = s.diffs.length - s.found.size;
  const pulse = 1 + Math.sin(s.now / 260) * 0.03;
  roundBox(c, 560, 22, 300, 104, 22, left === 0 ? COLORS.foundDark : "#fff3da");
  c.save();
  c.translate(710, 62); c.scale(pulse, pulse);
  text(c, left + " LEFT", 0, 0, 58, left === 0 ? "#ffffff" : COLORS.ink, "center", 900);
  c.restore();
  text(c, s.found.size + " / " + s.diffs.length + " FOUND", 710, 106, 21,
    left === 0 ? "#d8ffe4" : "#7a5b21", "center", 800);

  // Score, streak and mistakes on the right of the counter.
  text(c, "SCORE " + s.score, 1196, 40, 26, COLORS.cream, "right");
  text(c, s.streak > 1 ? "STREAK ×" + s.streak + " — combo!" : "Combos pay extra",
    1196, 68, 17, s.streak > 1 ? COLORS.accent : "#9fc7ae", "right", 700);
}

function drawTimer(c, s) {
  const frac = Math.max(0, Math.min(1, s.timeLeft / s.levelSeconds));
  const danger = s.timeLeft <= 20 && s.mode === "playing";
  roundBox(c, 56, 604, 760, 26, 13, "rgba(255,255,255,0.14)");
  const w = Math.max(26, 760 * frac);
  roundBox(c, 56, 604, w, 26, 13, danger ? COLORS.danger : COLORS.accent);
  const label = "TIME " + formatClock(s.timeLeft);
  text(c, label, 72, 618, 19, danger ? "#ffffff" : COLORS.ink, "left", 900);
  if (danger) {
    text(c, "HURRY!", 800, 618, 19, COLORS.danger, "right", 900);
  }
}

function drawFooter(c, s) {
  // One dot per difference: green once found, hollow while it still hides.
  const total = s.diffs.length;
  const startX = 56, gap = 34;
  for (let i = 0; i < total; i++) {
    const x = startX + i * gap + 12, y = 664;
    c.beginPath(); c.arc(x, y, 11, 0, Math.PI * 2);
    if (s.found.has(i)) {
      c.fillStyle = COLORS.found; c.fill();
      c.beginPath();
      c.moveTo(x - 5, y); c.lineTo(x - 1.5, y + 4.5); c.lineTo(x + 6, y - 4.5);
      c.strokeStyle = "#0b3d20"; c.lineWidth = 3; c.lineCap = "round"; c.stroke();
    } else {
      c.strokeStyle = "rgba(255,243,218,0.65)"; c.lineWidth = 3; c.stroke();
      text(c, "?", x, y + 1, 15, "#ffeecb", "center", 900);
    }
  }
  text(c, s.message, 56, 698, 20, "#e8f6ec", "left", 700);
  text(c, "H hint · P pause · R restart · arrows+Enter",
    1196, 698, 15, "#9fc7ae", "right", 600);
}

function drawButtons(c, s) {
  for (const b of BUTTONS) {
    const hover = s.hoverButton === b.id;
    roundBox(c, b.x, b.y, b.w, b.h, 14, hover ? "#2c5c47" : "#214636");
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 14);
    c.strokeStyle = "rgba(255,238,203,0.5)"; c.lineWidth = 2; c.stroke();
    let label = b.label;
    if (b.id === "hint") label = "HINT  (" + s.hintsLeft + ")";
    if (b.id === "sound") label = s.muted ? "SOUND OFF" : "SOUND ON";
    if (b.id === "pause") label = s.mode === "paused" ? "RESUME" : "PAUSE";
    text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 20, COLORS.cream, "center", 800);
  }
}

function drawMarker(c, x, y, r, now, fresh) {
  const grow = fresh ? 1 + Math.max(0, 1 - fresh / 450) * 0.55 : 1;
  const rr = r * grow;
  c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2);
  c.strokeStyle = "rgba(10,40,24,0.55)"; c.lineWidth = 11; c.stroke();
  c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2);
  c.strokeStyle = COLORS.found; c.lineWidth = 6; c.stroke();
  c.beginPath(); c.arc(x, y, rr - 7, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2.5; c.stroke();
  // Check badge at the ring's shoulder.
  const bx = x + rr * 0.72, by = y - rr * 0.72;
  circleBadge(c, bx, by, 14, COLORS.foundDark);
  c.beginPath();
  c.moveTo(bx - 6, by); c.lineTo(bx - 2, by + 5); c.lineTo(bx + 7, by - 5);
  c.strokeStyle = "#ffffff"; c.lineWidth = 3.6; c.lineCap = "round"; c.stroke();
  void now;
}
function circleBadge(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  c.strokeStyle = "#ffffff"; c.lineWidth = 2.5; c.stroke();
}

function drawPanel(c, s, side) {
  const ox = side === 0 ? PANEL.leftX : PANEL.rightX;
  const oy = PANEL.top;
  // Frame with a soft shadow.
  roundBox(c, ox - 8, oy - 8 + 6, PANEL.width + 16, PANEL.height + 16, 20, "rgba(0,0,0,0.35)");
  roundBox(c, ox - 8, oy - 8, PANEL.width + 16, PANEL.height + 16, 20, COLORS.paper);
  c.save();
  c.beginPath(); c.roundRect(ox, oy, PANEL.width, PANEL.height, 13); c.clip();
  c.translate(ox, oy);
  SCENES[s.levelIndex].paint(c, side);

  // Revealed answers after time runs out.
  if (s.mode === "timeup") {
    s.diffs.forEach((d, i) => {
      if (s.found.has(i)) return;
      c.beginPath(); c.arc(d.x, d.y, d.r * 0.8, 0, Math.PI * 2);
      c.setLineDash([9, 7]); c.strokeStyle = COLORS.danger; c.lineWidth = 5; c.stroke();
      c.setLineDash([]);
    });
  }
  // Hint ring: a shrinking dashed circle around one hiding spot.
  if (s.hintSpot && s.now < s.hintUntil) {
    const d = s.diffs[s.hintSpot];
    const remain = (s.hintUntil - s.now) / 2600;
    const rr = d.r * (0.85 + remain * 0.9);
    c.beginPath(); c.arc(d.x, d.y, rr, 0, Math.PI * 2);
    c.setLineDash([12, 8]); c.lineDashOffset = -s.now / 40;
    c.strokeStyle = COLORS.hint; c.lineWidth = 6; c.stroke();
    c.setLineDash([]);
    circleBadge(c, d.x, d.y - rr, 15, "#1479b8");
    text(c, "!", d.x, d.y - rr + 1, 20, "#ffffff", "center", 900);
  }
  // Found markers on BOTH pictures, so the pair reads at a glance.
  s.diffs.forEach((d, i) => {
    if (!s.found.has(i)) return;
    const fresh = s.now - (s.foundAt[i] || 0);
    drawMarker(c, d.x, d.y, Math.min(44, d.r * 0.82), s.now, fresh < 450 ? fresh : 0);
  });
  // Wrong-click X.
  if (s.wrongMark && s.wrongMark.side === side && s.now - s.wrongMark.at < 650) {
    const { x, y } = s.wrongMark;
    c.strokeStyle = COLORS.danger; c.lineWidth = 8; c.lineCap = "round";
    c.beginPath();
    c.moveTo(x - 16, y - 16); c.lineTo(x + 16, y + 16);
    c.moveTo(x + 16, y - 16); c.lineTo(x - 16, y + 16);
    c.stroke();
  }
  c.restore();
  // Label pill tucked into the frame's top-left corner, clear of the header.
  roundBox(c, ox + 10, oy + 10, 104, 28, 14, "rgba(14,42,33,0.78)");
  text(c, side === 0 ? "PICTURE A" : "PICTURE B", ox + 62, oy + 25,
    16, "#ffeecb", "center", 800);
}

function drawParticles(c, s) {
  for (const p of s.particles) {
    const age = (s.now - p.born) / p.life;
    if (age >= 1) continue;
    const x = p.x + p.vx * age * 90;
    const y = p.y + p.vy * age * 90 + age * age * 60;
    c.globalAlpha = 1 - age;
    circleBadge(c, x, y, p.r * (1 - age * 0.5), p.color);
  }
  c.globalAlpha = 1;
  for (const pop of s.popups) {
    const age = (s.now - pop.born) / 1100;
    if (age >= 1) continue;
    c.globalAlpha = 1 - age * age;
    text(c, pop.str, pop.x, pop.y - age * 56, 30, pop.color, "center", 900);
  }
  c.globalAlpha = 1;
}

function drawMagnifier(c, s) {
  if (s.mode !== "playing" || !s.cursor) return;
  const { x, y } = s.cursor;
  c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2);
  c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2);
  c.strokeStyle = "rgba(23,53,43,0.6)"; c.lineWidth = 1.6; c.stroke();
  line2(c, x + 21, y + 21, x + 40, y + 40, "#fff7e6", 8);
  circleBadge(c, x, y, 3.5, COLORS.accent);
}
function line2(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}

function drawOverlay(c, s) {
  if (s.mode === "playing") return;
  c.fillStyle = "rgba(10,24,18,0.62)";
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  roundBox(c, 390, 196, 500, 330, 26, "#fff7e6");
  const cx = VIEW.width / 2;
  if (s.mode === "paused") {
    text(c, "PAUSED", cx, 272, 52, COLORS.ink, "center", 900);
    text(c, "The garden waits. Press P or RESUME.", cx, 330, 22, "#5d7268", "center", 700);
    text(c, (s.diffs.length - s.found.size) + " differences still hiding", cx, 392, 26, COLORS.foundDark, "center", 800);
  } else if (s.mode === "cleared" || s.mode === "finished") {
    const last = s.mode === "finished";
    text(c, last ? "GARDEN MASTER!" : "LEVEL CLEAR!", cx, 252, 50, COLORS.ink, "center", 900);
    // Stars from time left, mistakes and hints.
    for (let i = 0; i < 3; i++) {
      drawStar(c, cx - 64 + i * 64, 318, 27, i < s.stars ? "#ffb84d" : "#d9cdb2");
    }
    text(c, "Time bonus +" + s.lastBonus + "   ·   Score " + s.score, cx, 378, 24, "#5d7268", "center", 800);
    text(c, last ? "Every picture matched. Press R to play again."
                 : "Press Enter for " + LEVELS[s.levelIndex + 1].name,
      cx, 432, 22, COLORS.foundDark, "center", 800);
  } else if (s.mode === "timeup") {
    text(c, "TIME'S UP", cx, 262, 52, COLORS.danger, "center", 900);
    text(c, (s.diffs.length - s.found.size) + " differences were still hiding —", cx, 326, 23, "#5d7268", "center", 700);
    text(c, "they are circled in red behind this card.", cx, 358, 23, "#5d7268", "center", 700);
    text(c, "Press R to try this picture again.", cx, 428, 22, COLORS.foundDark, "center", 800);
  }
}
function drawStar(c, x, y, r, fill) {
  c.save(); c.translate(x, y); c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill(); c.restore();
}

export function drawGame(c, s) {
  drawBackground(c);
  drawHeader(c, s);
  drawPanel(c, s, 0);
  drawPanel(c, s, 1);
  drawTimer(c, s);
  drawFooter(c, s);
  drawButtons(c, s);
  drawParticles(c, s);
  drawMagnifier(c, s);
  drawOverlay(c, s);
}
