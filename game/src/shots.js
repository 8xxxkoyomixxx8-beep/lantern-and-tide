// Screenshot scenes behind ?shot=start|play|end.
// start: the title over scene 1. play: scene 1 with three differences already
// found (rings visible, four still hidden, counter showing 4 left).
// end: the final scene cleared, on the victory screen.
import { SCREEN_CLEAR, SCREEN_TITLE, SCREEN_WON } from './render.js';

export function stageShot(name, world) {
  world.restartAll();
  if (name === 'play') {
    const diffs = world.diffs();
    for (const idx of [0, 1, 4]) {
      const d = diffs[idx];
      world.click(d.x, d.y);
    }
    world.state.elapsed = 52; world.state.timeLeft = 240 - 52;
    return { screen: 'play', best: 0 };
  }
  if (name === 'end') {
    // Clear scenes 1 and 2, then scene 3, ending on the won screen.
    for (let lvl = 0; lvl < 3; lvl += 1) {
      if (lvl > 0) world.loadLevel(lvl);
      for (const d of world.diffs()) world.click(d.x, d.y);
    }
    return { screen: SCREEN_WON, best: world.state.score };
  }
  void SCREEN_CLEAR;
  return { screen: SCREEN_TITLE, best: 0 };
}
