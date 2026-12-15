// World logic for Lantern & Tide: three hand-built scenes, seven differences each.
// A difference lives at a fixed scene point; clicking either picture within its
// radius finds it. Wrong clicks cost time, hints cost points, clearing all
// seven differences in a scene advances to the next scene.
import { DIFFS_PER_LEVEL, HINT_COST, LEVELS, MISTAKE_PENALTY, TIME_LIMIT } from './config.js';
import { createRandom } from './random.js';

export const EVENT_FOUND = 1;
export const EVENT_MISS = 2;
export const EVENT_CLEAR = 4;
export const EVENT_OVER = 8;

const DIFFS = {
  lantern: [
    { x: 338, y: 44, r: 28, label: 'The moon changed shape' },
    { x: 92, y: 88, r: 20, label: 'One lantern changed colour' },
    { x: 198, y: 34, r: 17, label: 'A bright star vanished' },
    { x: 64, y: 240, r: 24, label: 'The cat lost its hat' },
    { x: 270, y: 148, r: 22, label: 'The stall sign changed' },
    { x: 152, y: 118, r: 21, label: 'The fish kite changed colour' },
    { x: 322, y: 180, r: 19, label: 'A window went dark' },
  ],
  seaside: [
    { x: 332, y: 92, r: 24, label: 'The lighthouse stripe changed' },
    { x: 118, y: 188, r: 26, label: 'A sail changed colour' },
    { x: 208, y: 58, r: 18, label: 'A gull flew away' },
    { x: 56, y: 96, r: 20, label: 'A beach flag vanished' },
    { x: 262, y: 224, r: 22, label: 'A starfish changed colour' },
    { x: 168, y: 250, r: 20, label: 'A bucket disappeared' },
    { x: 36, y: 44, r: 22, label: 'The sun gained a face' },
  ],
  snow: [
    { x: 70, y: 52, r: 22, label: 'A chimney lost its smoke' },
    { x: 196, y: 150, r: 24, label: 'The snowman lost its scarf' },
    { x: 322, y: 96, r: 20, label: 'A pine lost its star' },
    { x: 108, y: 204, r: 20, label: 'A door wreath changed colour' },
    { x: 258, y: 232, r: 22, label: 'A sled changed colour' },
    { x: 36, y: 150, r: 17, label: 'A falling snowflake vanished' },
    { x: 348, y: 196, r: 19, label: 'A window candle went out' },
  ],
};

function makeDecor(seed, levelId) {
  const rand = createRandom(seed * 7919 + levelId.length * 131 + 17);
  const stars = [];
  for (let i = 0; i < 42; i += 1) stars.push({ x: rand() * 400, y: rand() * 130, s: 0.8 + rand() * 1.8 });
  const flakes = [];
  for (let i = 0; i < 36; i += 1) flakes.push({ x: rand() * 400, y: rand() * 290, s: 1 + rand() * 2.4 });
  return { stars, flakes };
}

export function createWorld(seed = 1) {
  const state = {
    seed,
    levelIndex: 0,
    levelId: LEVELS[0].id,
    found: [],
    mistakes: 0,
    hints: 0,
    score: 0,
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    status: 'playing', // playing | clear | over | won
    lastFoundLabel: '',
    hintIndex: -1,
    decor: null,
  };
  function loadLevel(index) {
    state.levelIndex = index;
    state.levelId = LEVELS[index].id;
    state.found = new Array(DIFFS_PER_LEVEL).fill(false);
    state.timeLeft = TIME_LIMIT;
    state.elapsed = 0;
    state.hintIndex = -1;
    state.lastFoundLabel = '';
    state.status = 'playing';
    state.decor = makeDecor(seed + index * 101, state.levelId);
  }
  loadLevel(0);
  return {
    state,
    diffs() { return DIFFS[state.levelId]; },
    remaining() { return state.found.filter((f) => !f).length; },
    loadLevel,
    restartAll() { state.score = 0; state.mistakes = 0; state.hints = 0; loadLevel(0); },
    // Advance the clock; returns EVENT_OVER when time runs out mid-scene.
    tick(dt) {
      if (state.status !== 'playing') return 0;
      state.elapsed += dt;
      state.timeLeft = Math.max(0, TIME_LIMIT - state.elapsed);
      if (state.timeLeft <= 0) { state.status = 'over'; return EVENT_OVER; }
      return 0;
    },
    // A click in scene coordinates (same point on either picture).
    click(x, y) {
      if (state.status !== 'playing') return 0;
      const list = DIFFS[state.levelId];
      for (let i = 0; i < list.length; i += 1) {
        if (state.found[i]) continue;
        const d = list[i];
        if ((x - d.x) ** 2 + (y - d.y) ** 2 <= d.r * d.r) {
          state.found[i] = true;
          state.lastFoundLabel = d.label;
          state.score += 100 + Math.round(state.timeLeft / 4);
          if (state.found.every(Boolean)) {
            state.score += 150;
            state.status = state.levelIndex >= LEVELS.length - 1 ? 'won' : 'clear';
            return EVENT_FOUND | EVENT_CLEAR;
          }
          return EVENT_FOUND;
        }
      }
      state.mistakes += 1;
      state.elapsed += MISTAKE_PENALTY;
      state.timeLeft = Math.max(0, TIME_LIMIT - state.elapsed);
      if (state.timeLeft <= 0) { state.status = 'over'; return EVENT_MISS | EVENT_OVER; }
      return EVENT_MISS;
    },
    useHint() {
      if (state.status !== 'playing') return -1;
      const idx = state.found.findIndex((f) => !f);
      if (idx === -1) return -1;
      state.hintIndex = idx;
      state.hints += 1;
      state.score = Math.max(0, state.score - HINT_COST);
      return idx;
    },
  };
}

export function diffsFor(levelId) { return DIFFS[levelId]; }
