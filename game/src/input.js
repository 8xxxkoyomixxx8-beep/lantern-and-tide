// Input: pointer clicks are reported in canvas CSS pixels; keys queue actions.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HINT = 4;

export function createInput(canvas) {
  let actions = 0;
  const clicks = [];
  canvas.addEventListener('pointerdown', (ev) => {
    const r = canvas.getBoundingClientRect();
    clicks.push({ x: ev.clientX - r.left, y: ev.clientY - r.top });
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.code === 'Enter' || ev.code === 'Space') { actions |= ACTION_CONFIRM; ev.preventDefault(); }
    else if (ev.code === 'KeyP') actions |= ACTION_PAUSE;
    else if (ev.code === 'KeyH') actions |= ACTION_HINT;
  });
  return {
    takeActions() { const a = actions; actions = 0; return a; },
    takeClicks() { return clicks.splice(0, clicks.length); },
  };
}

// Map a canvas point to scene coordinates, or null when it misses both panels.
export function toScene(layout, x, y) {
  for (const panel of [layout.left, layout.right]) {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      return { x: (x - panel.x) / layout.scale, y: (y - panel.y) / layout.scale };
    }
  }
  return null;
}
export function inButton(button, x, y) {
  return !!button && x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}
