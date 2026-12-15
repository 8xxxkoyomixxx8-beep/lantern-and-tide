// Boot and loop for Lantern & Tide. The clock ticks in real time while a scene
// is playing; clicks are tested against the world's differences; screens move
// title -> play -> clear -> next scene, with pause, time-up and victory.
// ?seed=N fixes the decorative stars/snow. ?shot=start|play|end stages a scene
// for screenshots and sets window.__shotReady when it has painted twice.
import { createWorld, EVENT_CLEAR, EVENT_FOUND, EVENT_MISS, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_PAUSE, createInput, inButton, toScene } from './input.js';
import { createRenderer, SCREEN_CLEAR, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'lantern-and-tide-best';
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);

function readBest() { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } }
function saveBest(v) { try { window.localStorage.setItem(BEST_KEY, String(v)); } catch { /* private mode */ } }

// Tiny WebAudio blips: a chime for a find, a low thud for a miss. No assets.
let audio = null;
function blip(found) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(); const g = audio.createGain();
    o.frequency.value = found ? 880 : 180; o.type = found ? 'sine' : 'square';
    g.gain.setValueAtTime(0.08, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.2);
  } catch { /* audio unavailable */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint); else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let last = performance.now();
  const announce = (m) => { status.textContent = m; };

  function finishIfNeeded() {
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
  }
  function startAll() { world.restartAll(); screen = SCREEN_PLAY; announce('Scene 1. Find 7 differences.'); }

  function handleClicks() {
    for (const c of input.takeClicks()) {
      if (screen !== SCREEN_PLAY) {
        if (inButton(renderer.draw.button, c.x, c.y)) {
          if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WON) startAll();
          else if (screen === SCREEN_CLEAR) { world.loadLevel(world.state.levelIndex + 1); screen = SCREEN_PLAY; }
        }
        continue;
      }
      const p = toScene(renderer.getLayout(), c.x, c.y);
      if (!p) continue;
      const ev = world.click(p.x, p.y);
      if (ev & EVENT_FOUND) { blip(true); announce(`Found: ${world.state.lastFoundLabel}. ${world.remaining()} left.`); }
      if (ev & EVENT_MISS) { blip(false); announce('Not a difference. Eight seconds lost.'); }
      if (ev & EVENT_CLEAR) {
        finishIfNeeded();
        screen = world.state.status === 'won' ? SCREEN_WON : SCREEN_CLEAR;
        announce(screen === SCREEN_WON ? `You win! Score ${world.state.score}.` : 'Scene clear!');
      } else if (ev & EVENT_OVER) { finishIfNeeded(); screen = SCREEN_OVER; announce('Time is up.'); }
    }
  }

  function handleActions() {
    const a = input.takeActions();
    if (a & ACTION_HINT && screen === SCREEN_PLAY) { const i = world.useHint(); if (i >= 0) announce('Hint: watch the pulsing ring.'); }
    if (a & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); return; }
    if (a & ACTION_PAUSE && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); return; }
    if (a & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WON) startAll();
      else if (screen === SCREEN_CLEAR) { world.loadLevel(world.state.levelIndex + 1); screen = SCREEN_PLAY; }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25); last = now;
    handleActions();
    handleClicks();
    if (screen === SCREEN_PLAY) {
      if (world.tick(dt) & EVENT_OVER) { finishIfNeeded(); screen = SCREEN_OVER; announce('Time is up.'); }
    }
    renderer.draw(world, screen, best);
  }
  announce('Lantern and Tide. Press Enter or click Start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot); else runGame();
