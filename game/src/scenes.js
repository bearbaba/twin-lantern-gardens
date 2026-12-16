// The four hand-drawn scenes. Each painter draws the SAME picture for both
// panels; the only branches on `side` (0 = left, 1 = right) are the planted
// differences, and each level lists those spots so clicks can be judged.
// Coordinates are panel-local: 0..560 wide, 0..440 tall.

// Deterministic scatter (grass, stars, sparkle) so both panels match exactly.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function box(c, x, y, w, h, fill, r = 0) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function skyGradient(c, top, mid, bottom) {
  const g = c.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(0, 0, 560, 440);
}
function cloud(c, x, y, s, fill = "rgba(255,255,255,0.92)") {
  ellipse(c, x, y, 34 * s, 15 * s, fill);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function bird(c, x, y, s, stroke = "#33566b") {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.6 * s; c.lineCap = "round"; c.stroke();
}
function tree(c, x, y, s, leaf, leafDark) {
  box(c, x - 7 * s, y - 70 * s, 14 * s, 78 * s, "#6b4630", 6 * s);
  line(c, x, y - 55 * s, x - 34 * s, y - 92 * s, "#6b4630", 8 * s);
  line(c, x, y - 62 * s, x + 36 * s, y - 98 * s, "#6b4630", 8 * s);
  circle(c, x, y - 118 * s, 46 * s, leaf);
  circle(c, x - 40 * s, y - 92 * s, 34 * s, leafDark);
  circle(c, x + 42 * s, y - 94 * s, 36 * s, leaf);
  circle(c, x - 14 * s, y - 132 * s, 30 * s, leafDark);
  circle(c, x + 20 * s, y - 128 * s, 26 * s, leaf);
}
function hangingLantern(c, x, y, body, glow = true) {
  line(c, x, y - 26, x, y - 12, "#4a3527", 2.5);
  if (glow) circle(c, x, y + 8, 30, "rgba(255,214,120,0.35)");
  ellipse(c, x, y + 8, 17, 20, body);
  ellipse(c, x, y + 8, 9, 19, "rgba(255,255,255,0.28)");
  box(c, x - 9, y - 14, 18, 6, "#4a3527", 2);
  box(c, x - 9, y + 25, 18, 6, "#4a3527", 2);
  line(c, x, y + 31, x, y + 44, "#c93b3b", 3);
  circle(c, x, y + 47, 4, "#ffcf4d");
}
function flowerPatch(c, x, y, petal, seed) {
  const rnd = seeded(seed);
  for (let i = 0; i < 16; i++) {
    const fx = x + (rnd() - 0.5) * 86;
    const fy = y + (rnd() - 0.5) * 34;
    line(c, fx, fy + 12, fx, fy + 2, "#2f7d46", 2.5);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(c, fx + Math.cos(a) * 5.5, fy + Math.sin(a) * 5.5, 4.6, petal);
    }
    circle(c, fx, fy, 3.4, "#ffdf6b");
  }
}
function grassTufts(c, seed, y0, y1, color) {
  const rnd = seeded(seed);
  c.strokeStyle = color; c.lineWidth = 2.4; c.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 560, y = y0 + rnd() * (y1 - y0);
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x - 4, y - 9);
    c.moveTo(x + 3, y); c.lineTo(x + 4, y - 11);
    c.moveTo(x + 6, y); c.lineTo(x + 11, y - 8);
    c.stroke();
  }
}
function cat(c, x, y, s, body, collar) {
  ellipse(c, x, y, 26 * s, 17 * s, body);                       // body
  circle(c, x - 24 * s, y - 14 * s, 15 * s, body);              // head
  poly(c, [[x - 36 * s, y - 24 * s], [x - 33 * s, y - 40 * s], [x - 24 * s, y - 28 * s]], body);
  poly(c, [[x - 20 * s, y - 28 * s], [x - 13 * s, y - 41 * s], [x - 10 * s, y - 25 * s]], body);
  circle(c, x - 29 * s, y - 15 * s, 2.4 * s, "#20302a");
  circle(c, x - 19 * s, y - 15 * s, 2.4 * s, "#20302a");
  ellipse(c, x - 24 * s, y - 8 * s, 3 * s, 2.2 * s, "#e88ca0");
  if (collar) {
    c.beginPath(); c.arc(x - 22 * s, y - 4 * s, 11 * s, 0.25, Math.PI - 0.4);
    c.strokeStyle = collar; c.lineWidth = 5 * s; c.stroke();
    circle(c, x - 22 * s, y + 8 * s, 4.5 * s, "#ffcf4d");
  }
}

// ---------------------------------------------------------------- level 1
function paintPark(c, side) {
  skyGradient(c, "#8fd3f4", "#cdeffd", "#fff3cf");
  // DIFFERENCE: sun rays only on the left.
  if (side === 0) {
    c.strokeStyle = "#ffb84d"; c.lineWidth = 6; c.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      c.beginPath();
      c.moveTo(92 + Math.cos(a) * 44, 74 + Math.sin(a) * 44);
      c.lineTo(92 + Math.cos(a) * 60, 74 + Math.sin(a) * 60);
      c.stroke();
    }
  }
  circle(c, 92, 74, 36, "#ffd95e");
  circle(c, 92, 74, 29, "#ffe98a");
  circle(c, 81, 68, 3.4, "#b97a1e"); circle(c, 103, 68, 3.4, "#b97a1e");
  c.beginPath(); c.arc(92, 78, 13, 0.25, Math.PI - 0.25);
  c.strokeStyle = "#b97a1e"; c.lineWidth = 3.4; c.stroke();

  cloud(c, 238, 58, 0.9); cloud(c, 512, 108, 0.7);
  // DIFFERENCE: three birds left, two right.
  bird(c, 416, 52, 1); bird(c, 458, 70, 0.85);
  if (side === 0) bird(c, 492, 44, 0.75);

  ellipse(c, 90, 300, 230, 92, "#8fd07a");
  ellipse(c, 480, 296, 240, 98, "#7cc46c");
  box(c, 0, 300, 560, 140, "#69b95c");
  ellipse(c, 280, 306, 330, 34, "#79c46a");

  tree(c, 96, 318, 1.05, "#3f9e57", "#2f7d46");
  tree(c, 486, 312, 0.95, "#45a85e", "#33824a");
  tree(c, 392, 292, 0.62, "#54b96b", "#3f9e57");
  // DIFFERENCE: the lantern in the left tree changes colour.
  hangingLantern(c, 150, 176, side === 0 ? "#e84a4a" : "#1fb6a6");
  hangingLantern(c, 452, 196, "#ff9f43");
  hangingLantern(c, 60, 214, "#ffcf4d");

  // Kite with a bow tail. DIFFERENCE: tail bows 3 left, 2 right.
  line(c, 338, 118, 292, 268, "rgba(70,90,80,0.65)", 2);
  poly(c, [[338, 62], [374, 100], [338, 140], [302, 100]], "#ff7a59");
  poly(c, [[338, 62], [374, 100], [338, 100]], "#ffb84d");
  poly(c, [[338, 140], [302, 100], [338, 100]], "#e84a4a");
  const bows = side === 0 ? 3 : 2;
  for (let i = 0; i < bows; i++) {
    const bx = 338 - i * 7, by = 152 + i * 24;
    poly(c, [[bx, by], [bx - 13, by - 7], [bx - 13, by + 7]], "#4dc9ff");
    poly(c, [[bx, by], [bx + 13, by - 7], [bx + 13, by + 7]], "#2b7fd4");
  }

  // Winding path and bench.
  poly(c, [[238, 440], [292, 440], [286, 330], [262, 330]], "#f2ddae");
  poly(c, [[262, 330], [286, 330], [300, 300], [252, 300]], "#ecd29c");
  box(c, 216, 306, 128, 12, "#8a5a3b", 5);
  box(c, 216, 286, 128, 10, "#9c6a45", 5);
  box(c, 216, 272, 128, 10, "#9c6a45", 5);
  box(c, 228, 318, 12, 30, "#5d3d27", 3); box(c, 320, 318, 12, 30, "#5d3d27", 3);
  // DIFFERENCE: a book rests on the bench only on the left.
  if (side === 0) {
    box(c, 262, 292, 34, 14, "#2b7fd4", 3);
    box(c, 266, 295, 26, 8, "#ffffff", 2);
    line(c, 279, 295, 279, 303, "#bcd8f2", 2);
  }
  // Signpost (same both sides).
  box(c, 372, 300, 9, 62, "#6b4630", 3);
  box(c, 344, 282, 66, 24, "#a9744f", 5);
  poly(c, [[410, 282], [428, 294], [410, 306]], "#a9744f");
  circle(c, 362, 294, 6, "#ffcf4d"); line(c, 376, 294, 400, 294, "#5d3d27", 4);

  // Pond with ducks.
  ellipse(c, 128, 396, 118, 38, "#5fc4d8");
  ellipse(c, 128, 390, 104, 30, "#7fd6e8");
  c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 3;
  [70, 150, 196].forEach((x, i) => {
    c.beginPath(); c.arc(x, 392 + i * 8, 20, 0.2, Math.PI - 0.6); c.stroke();
  });
  const duck = (x, y, s, cap) => {
    ellipse(c, x, y, 26 * s, 16 * s, "#ffffff");
    poly(c, [[x - 24 * s, y - 4 * s], [x - 38 * s, y - 16 * s], [x - 18 * s, y + 4 * s]], "#e8f2f5");
    circle(c, x + 22 * s, y - 14 * s, 13 * s, "#ffffff");
    poly(c, [[x + 32 * s, y - 14 * s], [x + 48 * s, y - 9 * s], [x + 32 * s, y - 5 * s]], "#ff9f43");
    circle(c, x + 25 * s, y - 17 * s, 2.6 * s, "#20302a");
    ellipse(c, x - 2 * s, y - 2 * s, 15 * s, 9 * s, "#dceef2", -0.25);
    if (cap) { // DIFFERENCE: the front duck wears a cap only on the right.
      c.beginPath(); c.arc(x + 22 * s, y - 18 * s, 13 * s, Math.PI, Math.PI * 2);
      c.fillStyle = "#e84a4a"; c.fill();
      box(c, x + 30 * s, y - 20 * s, 18 * s, 5 * s, "#c93b3b", 2);
    }
  };
  duck(196, 378, 0.72, false);
  duck(112, 400, 1, side === 1);

  flowerPatch(c, 468, 372, side === 0 ? "#ff7ab6" : "#ffd93d", 41); // DIFFERENCE: petal colour
  flowerPatch(c, 330, 408, "#b388ff", 97);
  grassTufts(c, 7, 318, 436, "rgba(38,110,58,0.55)");
  cat(c, 414, 416, 0.8, "#f2a65a", null);
}

// ---------------------------------------------------------------- level 2
function paintHarbor(c, side) {
  skyGradient(c, "#7ec8f2", "#c9ecff", "#ffe9c4");
  circle(c, 66, 62, 30, "#ffd95e"); circle(c, 66, 62, 23, "#ffe98a");
  cloud(c, 196, 52, 0.85); cloud(c, 392, 84, 0.65);
  // DIFFERENCE: gulls 3 left, 2 right.
  bird(c, 104, 96, 0.9, "#2c5a78"); bird(c, 146, 76, 0.75, "#2c5a78");
  if (side === 0) bird(c, 84, 128, 0.65, "#2c5a78");

  // Sea.
  box(c, 0, 248, 560, 112, "#2e9db8");
  box(c, 0, 248, 560, 14, "#57c2d8");
  const rnd = seeded(23);
  c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 540, y = 272 + rnd() * 76;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 6, x + 26, y); c.stroke();
  }
  ellipse(c, 512, 258, 90, 26, "#8a97a3");

  // Lighthouse. DIFFERENCE: middle band colour.
  poly(c, [[488, 252], [496, 120], [528, 120], [536, 252]], "#ffffff");
  poly(c, [[492, 210], [494, 176], [530, 176], [532, 210]], side === 0 ? "#e84a4a" : "#1fb6a6");
  poly(c, [[496, 146], [497, 124], [527, 124], [528, 146]], "#e84a4a");
  box(c, 490, 104, 44, 20, "#33566b", 4);
  box(c, 500, 108, 24, 13, "#ffe98a", 3);
  poly(c, [[486, 104], [512, 78], [538, 104]], "#c93b3b");
  box(c, 504, 222, 16, 30, "#33566b", 6);

  // Big boat. DIFFERENCE: flag colour + sail emblem.
  poly(c, [[238, 300], [386, 300], [362, 338], [262, 338]], "#a9542f");
  box(c, 238, 288, 148, 14, "#c96f3f", 5);
  line(c, 312, 292, 312, 84, "#6b4630", 7);
  poly(c, [[320, 96], [320, 238], [396, 238]], "#ffffff");
  poly(c, [[304, 110], [304, 238], [238, 238]], "#fdf3da");
  if (side === 0) { circle(c, 348, 180, 21, "#ffb84d"); circle(c, 348, 180, 14, "#ffd95e"); }
  else {
    c.beginPath(); c.arc(348, 188, 22, Math.PI * 1.05, Math.PI * 1.95);
    c.strokeStyle = "#2b7fd4"; c.lineWidth = 9; c.stroke();
    c.beginPath(); c.arc(348, 172, 15, Math.PI * 1.05, Math.PI * 1.95);
    c.strokeStyle = "#57c2d8"; c.lineWidth = 8; c.stroke();
  }
  poly(c, [[312, 84], [352, 94], [312, 106]], side === 0 ? "#e84a4a" : "#2b7fd4");
  circle(c, 282, 318, 9, "#ffe98a"); circle(c, 314, 318, 9, "#ffe98a"); circle(c, 346, 318, 9, "#ffe98a");
  // Small boat.
  poly(c, [[96, 318], [196, 318], [178, 344], [114, 344]], "#2b7fd4");
  line(c, 146, 316, 146, 244, "#6b4630", 5);
  poly(c, [[152, 252], [152, 310], [196, 310]], "#ffffff");
  poly(c, [[140, 262], [140, 310], [104, 310]], "#ffd9d9");

  // Dock.
  box(c, 0, 356, 560, 84, "#b07a4a");
  for (let x = 0; x < 560; x += 56) line(c, x, 356, x, 440, "rgba(90,55,30,0.5)", 3);
  box(c, 0, 356, 560, 10, "#c98d58");

  // Market umbrella. DIFFERENCE: canopy colour.
  line(c, 128, 356, 128, 246, "#6b4630", 6);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(c, [[128, 246],
      [128 + Math.cos(a1) * 78, 246 + Math.sin(a1) * 44],
      [128 + Math.cos(a2) * 78, 246 + Math.sin(a2) * 44]],
      i % 2 === 0 ? (side === 0 ? "#e84a4a" : "#2b7fd4") : "#ffffff");
  }
  circle(c, 128, 202, 7, "#ffcf4d");
  box(c, 74, 330, 108, 28, "#8a5a3b", 4);

  // Crates of fruit. DIFFERENCE: apple colour.
  const crate = (x, y, fruit) => {
    box(c, x, y, 72, 44, "#a9744f", 4);
    line(c, x, y + 15, x + 72, y + 15, "#7d5433", 3);
    line(c, x, y + 30, x + 72, y + 30, "#7d5433", 3);
    [14, 36, 58].forEach((dx) => {
      circle(c, x + dx, y - 4, 12, fruit);
      line(c, x + dx, y - 15, x + dx + 4, y - 22, "#2f7d46", 3);
    });
  };
  crate(196, 356, side === 0 ? "#e84a4a" : "#7ac74f");
  crate(282, 372, "#ff9f43");

  // Fish sign. DIFFERENCE: the fish faces the other way.
  box(c, 392, 286, 9, 74, "#6b4630", 3);
  box(c, 356, 238, 84, 44, "#33566b", 8);
  const dir = side === 0 ? 1 : -1, fx = 398;
  ellipse(c, fx, 260, 24, 13, "#57c2d8");
  poly(c, [[fx - 22 * dir, 260], [fx - 38 * dir, 248], [fx - 38 * dir, 272]], "#2e9db8");
  circle(c, fx + 13 * dir, 256, 3.4, "#12303f");
  c.beginPath(); c.arc(fx + 4 * dir, 260, 9, -1.1, 1.1);
  c.strokeStyle = "#12303f"; c.lineWidth = 2.6; c.stroke();

  // Barrels + starfish. DIFFERENCE: starfish only on the left.
  const barrel = (x, y) => {
    box(c, x, y, 44, 58, "#9c6a45", 10);
    box(c, x - 2, y + 12, 48, 7, "#5d3d27", 3);
    box(c, x - 2, y + 38, 48, 7, "#5d3d27", 3);
  };
  barrel(452, 368); barrel(502, 380);
  if (side === 0) {
    c.save(); c.translate(424, 404); c.rotate(0.4);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 20 : 9, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = "#ff9f43"; c.fill(); c.restore();
    circle(c, 424, 404, 4, "#e84a4a");
  }
  cat(c, 52, 404, 0.85, "#5b6b7a", "#e84a4a");
}

// ---------------------------------------------------------------- level 3
function paintTeaHouse(c, side) {
  skyGradient(c, "#a8d8ea", "#e6f4e3", "#fdf6d8");
  circle(c, 500, 58, 26, "#ffd95e"); circle(c, 500, 58, 19, "#ffe98a");
  cloud(c, 110, 54, 0.8); cloud(c, 330, 40, 0.6);
  poly(c, [[0, 230], [130, 110], [270, 230]], "#7fa8a0");
  poly(c, [[104, 138], [130, 110], [158, 138], [142, 150], [128, 140], [116, 150]], "#ffffff");
  poly(c, [[300, 230], [440, 96], [560, 230]], "#6f9a90");
  poly(c, [[412, 124], [440, 96], [468, 124], [452, 136], [438, 126], [426, 136]], "#ffffff");
  box(c, 0, 300, 560, 140, "#7cb668");
  ellipse(c, 280, 308, 340, 36, "#8ac478");

  // Bamboo grove. DIFFERENCE: a new shoot only on the right.
  const bamboo = (x, h) => {
    box(c, x, 330 - h, 11, h, "#4e9e57", 5);
    for (let y = 330 - h + 34; y < 326; y += 38) box(c, x - 1, y, 13, 5, "#357a41", 2);
    ellipse(c, x - 16, 330 - h + 16, 20, 7, "#5cb56b", -0.6);
    ellipse(c, x + 24, 330 - h + 30, 20, 7, "#4e9e57", 0.6);
  };
  bamboo(30, 150); bamboo(58, 118);
  if (side === 1) bamboo(84, 64);

  // Pine with cones. DIFFERENCE: cones 3 left, 2 right.
  box(c, 478, 250, 14, 96, "#6b4630", 6);
  line(c, 485, 268, 428, 222, "#6b4630", 9);
  line(c, 485, 252, 536, 214, "#6b4630", 9);
  ellipse(c, 472, 196, 78, 34, "#2f7d46");
  ellipse(c, 440, 168, 58, 28, "#3f9e57");
  ellipse(c, 508, 166, 52, 26, "#357a41");
  const cone = (x, y) => {
    ellipse(c, x, y, 9, 14, "#8a5a3b");
    line(c, x - 7, y - 4, x + 7, y - 4, "#5d3d27", 2.5);
    line(c, x - 8, y + 3, x + 8, y + 3, "#5d3d27", 2.5);
  };
  cone(448, 214); cone(516, 206);
  if (side === 0) cone(482, 226);

  // Tea house.
  box(c, 168, 196, 224, 132, "#f7ead2", 6);
  box(c, 168, 196, 224, 14, "#e2cda6", 6);
  poly(c, [[138, 202], [280, 108], [422, 202], [392, 202], [280, 132], [168, 202]], "#4a5d75");
  poly(c, [[138, 202], [280, 108], [422, 202], [406, 202], [280, 122], [154, 202]], "#5d7595");
  // DIFFERENCE: gold roof ornament only on the left.
  if (side === 0) { circle(c, 280, 100, 13, "#ffcf4d"); circle(c, 280, 100, 7, "#ffe98a"); }
  else line(c, 280, 112, 280, 96, "#4a5d75", 6);
  // Window with curtain. DIFFERENCE: curtain colour.
  box(c, 190, 224, 62, 62, "#33566b", 5);
  box(c, 196, 230, 50, 50, "#bfe6f2", 3);
  poly(c, [[196, 230], [222, 230], [210, 280], [196, 280]], side === 0 ? "#e84a4a" : "#7a5fd0");
  poly(c, [[246, 230], [222, 230], [234, 280], [246, 280]], side === 0 ? "#c93b3b" : "#6448b8");
  line(c, 221, 230, 221, 280, "#33566b", 4);
  // Door.
  box(c, 300, 238, 54, 90, "#8a5a3b", 5);
  box(c, 308, 248, 38, 34, "#f2ddae", 3);
  line(c, 327, 248, 327, 282, "#8a5a3b", 3);
  circle(c, 344, 296, 4.5, "#ffcf4d");
  // Hanging scroll. DIFFERENCE: leaf emblem left, mountain right.
  box(c, 362, 214, 40, 74, "#fff7e6", 4);
  box(c, 358, 208, 48, 9, "#6b4630", 4);
  box(c, 358, 286, 48, 9, "#6b4630", 4);
  if (side === 0) {
    ellipse(c, 382, 246, 11, 20, "#3f9e57", 0.5);
    line(c, 374, 264, 390, 228, "#2f7d46", 3);
  } else {
    poly(c, [[368, 266], [382, 234], [396, 266]], "#5d7595");
    poly(c, [[376, 246], [382, 234], [388, 246]], "#ffffff");
  }
  box(c, 156, 326, 248, 14, "#a9744f", 5); // porch

  // Stone lantern. DIFFERENCE: lit only on the right.
  box(c, 86, 352, 14, 44, "#8a97a3", 4);
  box(c, 70, 392, 46, 12, "#75828e", 4);
  box(c, 72, 312, 42, 42, "#9fb0bc", 6);
  if (side === 1) circle(c, 93, 333, 34, "rgba(255,214,120,0.4)");
  box(c, 82, 322, 22, 22, side === 1 ? "#ffe98a" : "#5d6b76", 4);
  poly(c, [[62, 314], [93, 288], [124, 314]], "#75828e");
  circle(c, 93, 284, 7, "#8a97a3");

  // Low table: teapot + cups. DIFFERENCE: steam curls and cup count.
  box(c, 238, 356, 120, 12, "#8a5a3b", 5);
  box(c, 252, 368, 10, 26, "#6b4630", 3); box(c, 334, 368, 10, 26, "#6b4630", 3);
  ellipse(c, 282, 342, 26, 17, "#c93b3b");
  poly(c, [[304, 336], [326, 326], [306, 348]], "#c93b3b");
  c.beginPath(); c.arc(258, 340, 13, Math.PI * 0.5, Math.PI * 1.6);
  c.strokeStyle = "#c93b3b"; c.lineWidth = 6; c.stroke();
  circle(c, 282, 324, 7, "#8a2f2f");
  const steam = (x, y) => {
    c.beginPath(); c.moveTo(x, y);
    c.bezierCurveTo(x - 8, y - 14, x + 8, y - 24, x, y - 38);
    c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 4; c.lineCap = "round"; c.stroke();
  };
  steam(282, 314);
  if (side === 0) steam(268, 318);
  const cup = (x) => { box(c, x, 342, 22, 14, "#2b7fd4", 4); box(c, x + 3, 345, 16, 4, "#ffe9c4", 2); };
  cup(322);
  if (side === 1) cup(346);

  // Cat on the porch. DIFFERENCE: collar bell only on the left.
  cat(c, 438, 356, 1, "#f7f3ea", side === 0 ? "#e84a4a" : null);
  c.beginPath(); c.arc(466, 348, 20, -0.4, 1.5);
  c.strokeStyle = "#e8e0d0"; c.lineWidth = 9; c.lineCap = "round"; c.stroke();

  // Stepping stones and stream.
  ellipse(c, 330, 416, 30, 10, "#b9c6cf"); ellipse(c, 272, 430, 34, 10, "#a9bac4");
  ellipse(c, 150, 424, 88, 15, "#7fd6e8");
  flowerPatch(c, 500, 404, "#ff7ab6", 55);
  grassTufts(c, 31, 336, 436, "rgba(38,110,58,0.5)");
}

// ---------------------------------------------------------------- level 4
function paintFestival(c, side) {
  skyGradient(c, "#1b2447", "#33356b", "#5b3a6e");
  const rnd = seeded(99);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 560, y = rnd() * 230, r = 0.8 + rnd() * 1.8;
    circle(c, x, y, r, "rgba(255,246,200,0.9)");
  }
  // DIFFERENCE: crescent moon left, full moon right.
  circle(c, 84, 72, 34, "#ffeeb8");
  if (side === 0) circle(c, 102, 62, 30, "#232b52");
  else { circle(c, 72, 62, 6, "#ecd28f"); circle(c, 94, 84, 4.5, "#ecd28f"); }

  // Firework. DIFFERENCE: burst colour.
  const burst = (x, y, r, color, n) => {
    c.strokeStyle = color; c.lineWidth = 4; c.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      c.stroke();
      circle(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 3.6, "#fff3c4");
    }
    circle(c, x, y, 5, "#ffffff");
  };
  burst(452, 84, 52, side === 0 ? "#ff7ab6" : "#4dc9ff", 12);
  burst(268, 62, 34, "#ffcf4d", 10);
  burst(150, 140, 26, "#7ee08a", 9);

  // Rooftops silhouette.
  poly(c, [[0, 300], [0, 240], [90, 206], [180, 240], [180, 300]], "#2a2f57");
  poly(c, [[380, 300], [380, 236], [470, 200], [560, 236], [560, 300]], "#2a2f57");
  box(c, 0, 300, 560, 140, "#3a2f57");
  box(c, 0, 300, 560, 12, "#4a3a6e");
  [40, 96, 420, 500].forEach((x) => box(c, x, 252, 26, 30, "#ffe98a", 3));

  // String of lanterns. DIFFERENCE: the middle lantern's colour.
  c.beginPath(); c.moveTo(30, 108); c.quadraticCurveTo(280, 176, 530, 108);
  c.strokeStyle = "rgba(255,240,200,0.7)"; c.lineWidth = 2.5; c.stroke();
  const lanternColors = ["#e84a4a", "#ff9f43", "#ffcf4d", "#7ee08a", "#4dc9ff", "#ff7ab6", "#e84a4a"];
  for (let i = 0; i < 7; i++) {
    const t = 0.08 + i * 0.14;
    const x = (1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 280 + t * t * 530;
    const y = (1 - t) * (1 - t) * 108 + 2 * (1 - t) * t * 176 + t * t * 108;
    let color = lanternColors[i];
    if (i === 3) color = side === 0 ? "#7ee08a" : "#b388ff";
    hangingLantern(c, x, y + 16, color);
  }

  // Banner. DIFFERENCE: star emblem left, moon right.
  box(c, 224, 196, 112, 40, "#c93b3b", 8);
  box(c, 224, 196, 112, 8, "#ffcf4d", 4);
  if (side === 0) {
    c.save(); c.translate(280, 218); c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 15 : 6.5, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = "#ffcf4d"; c.fill(); c.restore();
  } else {
    circle(c, 280, 218, 14, "#ffeeb8");
    circle(c, 287, 212, 12, "#c93b3b");
  }
  circle(c, 242, 218, 5, "#ffeeb8"); circle(c, 318, 218, 5, "#ffeeb8");

  // Left stall. DIFFERENCE: awning colour.
  box(c, 52, 282, 132, 84, "#6e4a2f", 5);
  for (let i = 0; i < 6; i++) {
    box(c, 44 + i * 25, 248, 25, 38, i % 2 === 0 ? (side === 0 ? "#e84a4a" : "#1fb6a6") : "#fff3da", 3);
  }
  box(c, 64, 306, 108, 12, "#8a5a3b", 4);
  [82, 116, 150].forEach((x, i) => {
    circle(c, x, 296, 13, ["#ff9f43", "#ff7ab6", "#7ee08a"][i]);
    line(c, x, 309, x, 322, "#5d3d27", 3);
  });
  // Right stall with masks. DIFFERENCE: middle mask colour.
  box(c, 392, 282, 132, 84, "#6e4a2f", 5);
  for (let i = 0; i < 6; i++) box(c, 384 + i * 25, 248, 25, 38, i % 2 === 0 ? "#7a5fd0" : "#fff3da", 3);
  const mask = (x, color) => {
    ellipse(c, x, 318, 16, 20, color);
    circle(c, x - 6, 314, 3, "#2a2f57"); circle(c, x + 6, 314, 3, "#2a2f57");
    c.beginPath(); c.arc(x, 324, 7, 0.3, Math.PI - 0.3);
    c.strokeStyle = "#2a2f57"; c.lineWidth = 2.6; c.stroke();
  };
  mask(422, "#fff3da");
  mask(458, side === 0 ? "#ff7ab6" : "#4dc9ff");
  mask(494, "#ffcf4d");

  // Big drum. DIFFERENCE: dot pattern on the drum face.
  box(c, 356, 356, 84, 14, "#5d3d27", 4);
  line(c, 366, 370, 356, 404, "#5d3d27", 7); line(c, 430, 370, 440, 404, "#5d3d27", 7);
  circle(c, 398, 330, 40, "#c93b3b");
  circle(c, 398, 330, 32, "#f7ead2");
  const dots = side === 0 ? 8 : 5;
  for (let i = 0; i < dots; i++) {
    const a = (i / dots) * Math.PI * 2;
    circle(c, 398 + Math.cos(a) * 21, 330 + Math.sin(a) * 21, 4.6, "#c93b3b");
  }
  circle(c, 398, 330, 6, "#ffcf4d");
  line(c, 344, 300, 374, 322, "#a9744f", 6); circle(c, 342, 298, 7, "#f7ead2");
  line(c, 452, 300, 422, 322, "#a9744f", 6); circle(c, 454, 298, 7, "#f7ead2");

  // Child with a balloon. DIFFERENCE: round balloon left, star right.
  circle(c, 196, 356, 17, "#ffd9b3");
  poly(c, [[178, 348], [214, 348], [208, 330], [184, 330]], "#2a2f57");
  box(c, 180, 372, 32, 40, "#2b7fd4", 9);
  line(c, 208, 384, 238, 362, "#ffd9b3", 8);
  line(c, 238, 362, 252, 322, "rgba(255,255,255,0.8)", 2);
  if (side === 0) {
    ellipse(c, 256, 296, 24, 29, "#ff7ab6");
    ellipse(c, 247, 284, 8, 13, "rgba(255,255,255,0.45)", -0.4);
  } else {
    c.save(); c.translate(256, 296); c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 31 : 14, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.fillStyle = "#ffcf4d"; c.fill(); c.restore();
  }

  // Ground lantern. DIFFERENCE: lit only on the left.
  if (side === 0) circle(c, 316, 398, 36, "rgba(255,214,120,0.4)");
  box(c, 298, 382, 36, 34, side === 0 ? "#ffb84d" : "#8a7a9e", 9);
  box(c, 306, 374, 20, 9, "#4a3527", 3);
  line(c, 316, 416, 316, 430, "#c93b3b", 3);

  // Basin with a paper boat. DIFFERENCE: boat only on the right.
  ellipse(c, 84, 410, 52, 17, "#33566b");
  ellipse(c, 84, 404, 46, 13, "#57c2d8");
  if (side === 1) {
    poly(c, [[62, 402], [106, 402], [94, 412], [74, 412]], "#ffffff");
    poly(c, [[84, 402], [84, 380], [100, 402]], "#fdf3da");
    poly(c, [[84, 402], [84, 386], [70, 402]], "#ffd9d9");
  }
  cat(c, 516, 410, 0.8, "#3a3f63", "#ffcf4d");
}

// Difference spots per level: panel-local centre + generous click radius.
export const SCENES = [
  {
    paint: paintPark,
    diffs: [
      { x: 92, y: 74, r: 52, label: "the sun's rays" },
      { x: 470, y: 56, r: 44, label: "the third bird" },
      { x: 150, y: 184, r: 38, label: "the tree lantern's colour" },
      { x: 338, y: 168, r: 46, label: "the kite's tail bows" },
      { x: 279, y: 299, r: 36, label: "the book on the bench" },
      { x: 126, y: 392, r: 44, label: "the duck's cap" },
      { x: 468, y: 372, r: 48, label: "the flower colour" },
    ],
  },
  {
    paint: paintHarbor,
    diffs: [
      { x: 112, y: 98, r: 46, label: "the third gull" },
      { x: 512, y: 193, r: 44, label: "the lighthouse band" },
      { x: 348, y: 180, r: 50, label: "the sail emblem" },
      { x: 330, y: 94, r: 38, label: "the boat flag" },
      { x: 128, y: 228, r: 56, label: "the umbrella colour" },
      { x: 232, y: 356, r: 46, label: "the apple colour" },
      { x: 398, y: 260, r: 44, label: "the fish sign" },
      { x: 424, y: 404, r: 38, label: "the starfish" },
    ],
  },
  {
    paint: paintTeaHouse,
    diffs: [
      { x: 84, y: 286, r: 42, label: "the new bamboo shoot" },
      { x: 280, y: 100, r: 36, label: "the roof ornament" },
      { x: 482, y: 214, r: 46, label: "the pine cones" },
      { x: 221, y: 255, r: 44, label: "the curtain colour" },
      { x: 382, y: 250, r: 40, label: "the scroll emblem" },
      { x: 93, y: 330, r: 44, label: "the stone lantern's light" },
      { x: 282, y: 318, r: 44, label: "the teapot steam" },
      { x: 340, y: 348, r: 38, label: "the extra cup" },
      { x: 430, y: 352, r: 44, label: "the cat's bell" },
    ],
  },
  {
    paint: paintFestival,
    diffs: [
      { x: 84, y: 72, r: 46, label: "the moon's shape" },
      { x: 452, y: 84, r: 56, label: "the firework colour" },
      { x: 280, y: 150, r: 40, label: "the middle lantern" },
      { x: 280, y: 216, r: 42, label: "the banner emblem" },
      { x: 118, y: 266, r: 52, label: "the awning colour" },
      { x: 458, y: 318, r: 38, label: "the mask colour" },
      { x: 398, y: 330, r: 48, label: "the drum dots" },
      { x: 256, y: 296, r: 42, label: "the balloon shape" },
      { x: 316, y: 398, r: 40, label: "the ground lantern" },
      { x: 84, y: 398, r: 44, label: "the paper boat" },
    ],
  },
];
