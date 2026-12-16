// Screenshot presets (?shot=cover|harbor|hint|tea). Each preset puts the
// real game into a mid-hunt moment — found markers, several still hiding,
// the remaining counter — so the cover shows the game being played.

export function applyShotPreset(state, name, helpers) {
  const { startLevel, markFound } = helpers;
  if (name === "cover") {
    startLevel(0, true);
    [0, 2, 4, 5].forEach((i) => markFound(i, true));
    state.timeLeft = 74;
    state.score = 475;
    state.streak = 4;
    state.message = "Found: the duck's cap!  3 still hiding…";
    state.cursor = { x: 56 + 392, y: 150 + 330 };
  } else if (name === "harbor") {
    startLevel(1, true);
    state.score = 1250;
    [1, 2, 4].forEach((i) => markFound(i, true));
    state.timeLeft = 63;
    state.streak = 3;
    state.message = "Found: the umbrella colour!  5 still hiding…";
    state.cursor = { x: 664 + 398, y: 150 + 260 };
  } else if (name === "hint") {
    startLevel(3, true);
    state.score = 3400;
    [0, 1, 3, 4, 6, 7].forEach((i) => markFound(i, true));
    state.timeLeft = 18;
    state.streak = 2;
    state.hintsLeft = 1;
    state.hintSpot = 2;
    state.hintUntil = state.now + 1000;
    state.message = "Hint: inside the blue ring — 4 left!";
    state.cursor = { x: 56 + 280, y: 150 + 150 };
  } else if (name === "tea") {
    startLevel(2, true);
    state.score = 2180;
    [1, 3, 5, 6, 8].forEach((i) => markFound(i, true));
    state.timeLeft = 47;
    state.streak = 5;
    state.message = "Found: the cat's bell!  4 still hiding…";
    state.cursor = { x: 664 + 382, y: 150 + 250 };
  }
}
