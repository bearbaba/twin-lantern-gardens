// Twin Lantern Gardens — shared layout, level table and scoring rules.
// One clear job: numbers every other module agrees on.

export const VIEW = { width: 1280, height: 720 };

// The two pictures. Panel-local coordinates in scenes.js run 0..560 x 0..440.
export const PANEL = { width: 560, height: 440, top: 150, leftX: 56, rightX: 664 };

export const LEVELS = [
  { name: "Lantern Park at Dawn", seconds: 120, hints: 3, tagline: "Warm up: seven changes hide in the morning park." },
  { name: "Harbor Market Morning", seconds: 110, hints: 3, tagline: "Eight changes among sails, crates and gulls." },
  { name: "Mountain Tea House", seconds: 100, hints: 2, tagline: "Nine quiet changes. Watch the steam and the cat." },
  { name: "Festival Night", seconds: 90, hints: 2, tagline: "Ten changes under fireworks. The final hunt." },
];

export const SCORE = {
  find: 100,          // base points for one difference
  comboStep: 25,      // extra per streak step, capped below
  comboCap: 6,
  wrongSeconds: 5,    // a wrong click costs time, not lives
  hintCost: 50,
  secondBonus: 5,     // per second left when a level is cleared
  cleanBonus: 250,    // no mistakes in the level
};

export const COLORS = {
  ink: "#17352b",
  paper: "#fff7e6",
  cream: "#ffeecb",
  accent: "#ffcf4d",
  found: "#2ee66b",
  foundDark: "#0d7a3e",
  danger: "#ff5a4e",
  hint: "#4dc9ff",
  panelEdge: "#0e2a21",
};

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
