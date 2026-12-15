// Renderer for Lantern & Tide: every scene is drawn with canvas shapes, so the
// game needs no image assets. The left picture is the original; the right one
// carries the seven changes. Found differences get a ring on both pictures.
import { LEVELS, SCENE_H, SCENE_W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_OVER = 'over';
export const SCREEN_WON = 'won';

export function computeLayout(w, h) {
  const header = 64;
  const footer = 44;
  const gap = 28;
  const scale = Math.max(0.4, Math.min((w - gap - 32) / (SCENE_W * 2), (h - header - footer - 16) / SCENE_H));
  const pw = SCENE_W * scale;
  const ph = SCENE_H * scale;
  const x0 = (w - (pw * 2 + gap)) / 2;
  const y0 = header + Math.max(0, (h - header - footer - ph) / 2);
  return { scale, gap, left: { x: x0, y: y0, w: pw, h: ph }, right: { x: x0 + pw + gap, y: y0, w: pw, h: ph }, header };
}

function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rad; const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function lanternShape(ctx, x, y, colour) {
  ctx.strokeStyle = 'rgba(20,16,30,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 8); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, 13, 10, 0, 0, Math.PI * 2); ctx.fillStyle = colour; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
  rect(ctx, x - 5, y - 12, 10, 3, '#3a2c18'); rect(ctx, x - 5, y + 9, 10, 3, '#3a2c18');
}
function catShape(ctx, x, y, withHat) {
  circle(ctx, x, y + 12, 15, '#2e2a33'); circle(ctx, x, y - 4, 10, '#2e2a33');
  ctx.beginPath(); ctx.moveTo(x - 9, y - 10); ctx.lineTo(x - 4, y - 20); ctx.lineTo(x - 1, y - 10); ctx.closePath(); ctx.fillStyle = '#2e2a33'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 9, y - 10); ctx.lineTo(x + 4, y - 20); ctx.lineTo(x + 1, y - 10); ctx.closePath(); ctx.fill();
  circle(ctx, x - 4, y - 4, 1.6, '#ffd76a'); circle(ctx, x + 4, y - 4, 1.6, '#ffd76a');
  ctx.strokeStyle = '#2e2a33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 16, y + 14, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
  if (withHat) { ctx.beginPath(); ctx.moveTo(x - 8, y - 13); ctx.lineTo(x, y - 24); ctx.lineTo(x + 8, y - 13); ctx.closePath(); ctx.fillStyle = '#d64545'; ctx.fill(); circle(ctx, x, y - 24, 3, '#ffe9a8'); }
}
function fishKite(ctx, x, y, colour) {
  ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x, y - 13, x + 16, y); ctx.quadraticCurveTo(x, y + 13, x - 20, y); ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 16, y); ctx.lineTo(x + 26, y - 7); ctx.lineTo(x + 26, y + 7); ctx.closePath(); ctx.fill();
  circle(ctx, x - 11, y - 2, 2.2, '#ffffff');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 4, y + 10); ctx.quadraticCurveTo(x + 2, y + 22, x - 2, y + 30); ctx.stroke();
}

function drawLantern(ctx, side, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#171c3d'); g.addColorStop(0.7, '#2c2a55'); g.addColorStop(1, '#3d2f4f');
  rect(ctx, 0, 0, 400, 300, g);
  for (const s of state.decor.stars) circle(ctx, s.x, s.y, s.s, 'rgba(255,244,190,0.85)');
  // The bright star exists only in the original picture; it never reappears.
  if (side === 'left') star(ctx, 198, 34, 9, '#ffe97a');
  // Moon: full on the left, crescent on the right.
  circle(ctx, 338, 44, 24, '#f7ead0');
  if (side === 'right') circle(ctx, 350, 38, 21, '#1d2148');
  circle(ctx, 330, 50, 4, 'rgba(190,170,130,0.5)'); circle(ctx, 344, 58, 3, 'rgba(190,170,130,0.4)');
  // Rooftops
  rect(ctx, 0, 196, 400, 104, '#241f38');
  ctx.fillStyle = '#191527'; ctx.beginPath(); ctx.moveTo(0, 198); ctx.lineTo(70, 168); ctx.lineTo(140, 198); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(240, 198); ctx.lineTo(320, 164); ctx.lineTo(400, 198); ctx.closePath(); ctx.fill();
  // Lit windows (one goes dark on the right)
  for (const [wx, wy] of [[36, 214], [86, 226], [282, 218]]) rect(ctx, wx, wy, 14, 18, '#ffca6a');
  rect(ctx, 315, 171, 14, 18, side === 'left' ? '#ffca6a' : '#241f38');
  // Lantern string
  ctx.strokeStyle = 'rgba(230,220,255,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(8, 58); ctx.quadraticCurveTo(200, 104, 392, 60); ctx.stroke();
  const lanterns = [[40, 70, '#ff8c5a'], [92, 88, '#ffb84d'], [145, 80, '#ff6b81'], [200, 92, '#ffd76a'], [255, 82, '#7fd08c'], [310, 90, '#ff8c5a']];
  for (const [lx, ly, c] of lanterns) {
    let colour = c;
    if (lx === 92) colour = side === 'left' ? '#ffb84d' : '#4dc9d8';
    lanternShape(ctx, lx, ly, colour);
  }
  fishKite(ctx, 152, 118, side === 'left' ? '#e5533d' : '#3da35d');
  // Food stall
  rect(ctx, 232, 168, 84, 66, '#5a3b2a'); rect(ctx, 226, 156, 96, 14, '#b8452f');
  rect(ctx, 258, 136, 24, 24, '#f3e5c3');
  ctx.fillStyle = '#b8452f';
  if (side === 'left') circle(ctx, 270, 148, 7, '#b8452f'); else { ctx.save(); ctx.translate(270, 148); ctx.rotate(Math.PI / 4); rect(ctx, -6, -6, 12, 12, '#2f6db3'); ctx.restore(); }
  for (let i = 0; i < 3; i += 1) lanternShape(ctx, 244 + i * 28, 186, ['#ff8c5a', '#ffd76a', '#ff6b81'][i]);
  rect(ctx, 0, 262, 400, 38, '#171226');
  catShape(ctx, 64, 240, side === 'left');
  circle(ctx, 356, 252, 12, '#39406e'); rect(ctx, 344, 252, 24, 16, '#39406e');
}

function drawSeaside(ctx, side, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#aee3f5'); g.addColorStop(0.55, '#d9f2e4'); g.addColorStop(0.56, '#3f9db8'); g.addColorStop(0.78, '#2f86a3'); g.addColorStop(0.79, '#f2ddab'); g.addColorStop(1, '#ecd29a');
  rect(ctx, 0, 0, 400, 300, g);
  circle(ctx, 36, 44, 22, '#ffd94d');
  if (side === 'right') { circle(ctx, 29, 40, 2, '#7a5a12'); circle(ctx, 43, 40, 2, '#7a5a12'); ctx.strokeStyle = '#7a5a12'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(36, 47, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.strokeStyle = '#38606e'; ctx.lineWidth = 2;
  for (const [gx, gy] of [[150, 44], [258, 36]]) { ctx.beginPath(); ctx.arc(gx - 7, gy, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.arc(gx + 7, gy, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  if (side === 'left') { ctx.beginPath(); ctx.arc(201, 58, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.arc(215, 58, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  // Lighthouse
  ctx.beginPath(); ctx.moveTo(318, 168); ctx.lineTo(326, 76); ctx.lineTo(346, 76); ctx.lineTo(354, 168); ctx.closePath(); ctx.fillStyle = '#f7f3e8'; ctx.fill();
  rect(ctx, 324, 104, 24, 16, side === 'left' ? '#d64545' : '#2f6db3');
  rect(ctx, 322, 62, 28, 14, '#37414f'); circle(ctx, 336, 69, 5, '#ffe97a'); rect(ctx, 316, 52, 40, 8, '#d64545');
  rect(ctx, 292, 168, 88, 10, '#6b7c86');
  // Boat with the changing sail
  ctx.beginPath(); ctx.moveTo(84, 208); ctx.lineTo(156, 208); ctx.lineTo(146, 224); ctx.lineTo(94, 224); ctx.closePath(); ctx.fillStyle = '#8a5a2e'; ctx.fill();
  rect(ctx, 118, 158, 3, 50, '#5d4326');
  ctx.beginPath(); ctx.moveTo(121, 160); ctx.lineTo(121, 204); ctx.lineTo(150, 204); ctx.closePath(); ctx.fillStyle = side === 'left' ? '#ff7a59' : '#8b5fd6'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(118, 166); ctx.lineTo(118, 204); ctx.lineTo(94, 204); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
  // Beach flag, bucket, starfish
  if (side === 'left') { rect(ctx, 54, 74, 3, 42, '#7a5a12'); ctx.beginPath(); ctx.moveTo(57, 76); ctx.lineTo(76, 82); ctx.lineTo(57, 90); ctx.closePath(); ctx.fillStyle = '#d64545'; ctx.fill(); }
  else rect(ctx, 54, 74, 3, 42, '#7a5a12');
  star(ctx, 262, 224, 15, side === 'left' ? '#ff8c42' : '#c95fd6');
  if (side === 'left') { ctx.beginPath(); ctx.moveTo(156, 242); ctx.lineTo(180, 242); ctx.lineTo(176, 262); ctx.lineTo(160, 262); ctx.closePath(); ctx.fillStyle = '#2f9e6e'; ctx.fill(); rect(ctx, 154, 238, 28, 5, '#267d57'); }
  circle(ctx, 60, 262, 16, 'rgba(255,255,255,0.35)'); circle(ctx, 340, 258, 20, 'rgba(255,255,255,0.3)');
  void state;
}

function drawSnow(ctx, side, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#5f76a8'); g.addColorStop(0.62, '#93a8cc'); g.addColorStop(0.63, '#eef3fa'); g.addColorStop(1, '#ffffff');
  rect(ctx, 0, 0, 400, 300, g);
  circle(ctx, 352, 40, 19, '#f4f7ff');
  // Houses
  for (const [hx, hy, w, h, c] of [[44, 150, 92, 76, '#7a4b32'], [228, 158, 104, 68, '#5d6f8a']]) { rect(ctx, hx, hy, w, h, c); ctx.beginPath(); ctx.moveTo(hx - 8, hy); ctx.lineTo(hx + w / 2, hy - 30); ctx.lineTo(hx + w + 8, hy); ctx.closePath(); ctx.fillStyle = '#eef3fa'; ctx.fill(); }
  if (side === 'left') { circle(ctx, 66, 46, 9, 'rgba(255,255,255,0.75)'); circle(ctx, 76, 34, 12, 'rgba(255,255,255,0.6)'); circle(ctx, 88, 22, 15, 'rgba(255,255,255,0.45)'); }
  rect(ctx, 58, 104, 16, 22, '#5d4030');
  // Door + wreath
  rect(ctx, 98, 182, 22, 44, '#4a3220'); circle(ctx, 108, 204, 9, side === 'left' ? '#2f9e6e' : '#2f6db3'); circle(ctx, 108, 204, 3.5, '#d64545');
  rect(ctx, 244, 182, 16, 16, '#ffca6a');
  rect(ctx, 340, 180, 16, 16, side === 'left' ? '#ffca6a' : '#31405c'); if (side === 'left') rect(ctx, 346, 186, 4, 8, '#ff9d2e');
  // Snowman and its scarf
  circle(ctx, 196, 178, 17, '#ffffff'); circle(ctx, 196, 148, 12, '#ffffff'); circle(ctx, 192, 146, 1.8, '#222'); circle(ctx, 200, 146, 1.8, '#222');
  ctx.beginPath(); ctx.moveTo(196, 150); ctx.lineTo(208, 153); ctx.lineTo(196, 156); ctx.closePath(); ctx.fillStyle = '#ff8c42'; ctx.fill();
  if (side === 'left') { rect(ctx, 184, 158, 24, 6, '#d64545'); rect(ctx, 200, 158, 6, 16, '#d64545'); }
  // Pine with (or without) its star
  ctx.beginPath(); ctx.moveTo(322, 84); ctx.lineTo(296, 140); ctx.lineTo(348, 140); ctx.closePath(); ctx.fillStyle = '#2e6b4f'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(322, 110); ctx.lineTo(290, 176); ctx.lineTo(354, 176); ctx.closePath(); ctx.fill();
  rect(ctx, 318, 176, 8, 14, '#5d4326');
  if (side === 'left') star(ctx, 322, 78, 9, '#ffd94d');
  // Sled
  ctx.save(); ctx.translate(258, 232); ctx.rotate(-0.06); rect(ctx, -24, -6, 48, 7, side === 'left' ? '#d64545' : '#2f6db3'); rect(ctx, -20, 4, 40, 4, '#8a8f98'); rect(ctx, -18, -16, 5, 11, '#8a5a2e'); rect(ctx, 13, -16, 5, 11, '#8a5a2e'); ctx.restore();
  if (side === 'left') star(ctx, 36, 150, 8, '#ffffff');
  for (const f of state.decor.flakes) circle(ctx, f.x, f.y, f.s, 'rgba(255,255,255,0.8)');
}

const DRAW = { lantern: drawLantern, seaside: drawSeaside, snow: drawSnow };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let layout = computeLayout(960, 540);
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    layout = computeLayout(canvas.clientWidth, canvas.clientHeight);
  }
  resize();
  window.addEventListener('resize', resize);
  function drawPanel(panel, side, world) {
    ctx.save();
    ctx.beginPath(); ctx.rect(panel.x, panel.y, panel.w, panel.h); ctx.clip();
    ctx.translate(panel.x, panel.y); ctx.scale(layout.scale, layout.scale);
    DRAW[world.state.levelId](ctx, side, world.state);
    // Found rings + hint pulse, in scene coordinates.
    const diffs = world.diffs();
    diffs.forEach((d, i) => {
      if (world.state.found[i]) {
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2); ctx.strokeStyle = '#37e08b'; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
      } else if (world.state.hintIndex === i) {
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 9 + Math.sin(performance.now() / 180) * 3, 0, Math.PI * 2); ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3.5; ctx.stroke();
      }
    });
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(side === 'left' ? 'ORIGINAL' : 'FIND THE CHANGES', panel.x + panel.w / 2, panel.y - 8);
  }
  function draw(world, screen, best) {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rect(ctx, 0, 0, w, h, '#12101f');
    const st = world.state;
    const level = LEVELS[st.levelIndex];
    ctx.fillStyle = '#f5f1e6'; ctx.font = '700 20px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`Lantern & Tide — ${level.name}`, 16, 30);
    ctx.font = '500 14px system-ui, sans-serif'; ctx.fillStyle = '#cfc9bb';
    const remain = world.remaining();
    ctx.fillText(`Found ${DIFF_COUNT(st)} of 7   •   ${remain} left   •   Time ${Math.ceil(st.timeLeft)}s   •   Score ${st.score}   •   Mistakes ${st.mistakes}`, 16, 52);
    ctx.textAlign = 'right'; ctx.fillText(`Scene ${st.levelIndex + 1} / 3`, w - 16, 30);
    if (best) { ctx.fillStyle = '#9d97ad'; ctx.font = '500 12px system-ui, sans-serif'; ctx.fillText(`Best ${best}`, w - 16, 52); }
    drawPanel(layout.left, 'left', world);
    drawPanel(layout.right, 'right', world);
    ctx.fillStyle = '#bdb7c9'; ctx.font = '500 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    let footer = 'Click a difference in either picture. H = hint, P = pause, Enter = start / next.';
    if (st.lastFoundLabel && screen === SCREEN_PLAY) footer = `Found: ${st.lastFoundLabel}. ${remain} to go!`;
    ctx.fillText(footer, w / 2, layout.left.y + layout.left.h + 30);
    if (screen !== SCREEN_PLAY && screen !== SCREEN_PAUSED) {
      rect(ctx, 0, 0, w, h, 'rgba(10,8,20,0.62)');
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
      if (screen === SCREEN_TITLE) {
        ctx.font = '800 44px system-ui, sans-serif'; ctx.fillText('Lantern & Tide', w / 2, h / 2 - 58);
        ctx.font = '500 19px system-ui, sans-serif'; ctx.fillText('Spot the difference across three little worlds.', w / 2, h / 2 - 22);
        ctx.font = '500 16px system-ui, sans-serif'; ctx.fillText('Each scene hides 7 changes. Click them in either picture before time runs out.', w / 2, h / 2 + 8);
        ctx.fillText('Wrong clicks cost 8 seconds. Press Enter or click Start to play.', w / 2, h / 2 + 36);
      } else if (screen === SCREEN_CLEAR) {
        ctx.font = '800 36px system-ui, sans-serif'; ctx.fillText('Scene clear!', w / 2, h / 2 - 20);
        ctx.font = '500 17px system-ui, sans-serif'; ctx.fillText(`Score ${st.score}. Press Enter for the next scene.`, w / 2, h / 2 + 14);
      } else if (screen === SCREEN_WON) {
        ctx.font = '800 36px system-ui, sans-serif'; ctx.fillText('You found everything!', w / 2, h / 2 - 20);
        ctx.font = '500 17px system-ui, sans-serif'; ctx.fillText(`Final score ${st.score} with ${st.mistakes} mistakes. Press Enter to play again.`, w / 2, h / 2 + 14);
      } else if (screen === SCREEN_OVER) {
        ctx.font = '800 36px system-ui, sans-serif'; ctx.fillText('Time is up!', w / 2, h / 2 - 20);
        ctx.font = '500 17px system-ui, sans-serif'; ctx.fillText(`You found ${DIFF_COUNT(st)} of 7 in this scene. Score ${st.score}. Press Enter to retry.`, w / 2, h / 2 + 14);
      }
      // Start button (also clickable)
      const bw = 190; const bh = 46; const bx = w / 2 - bw / 2; const by = h / 2 + 58;
      ctx.fillStyle = '#e5533d'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillText(screen === SCREEN_TITLE ? 'Start' : screen === SCREEN_CLEAR ? 'Next scene' : 'Play again', w / 2, by + 29);
      draw.button = { x: bx, y: by, w: bw, h: bh };
    } else draw.button = null;
    if (screen === SCREEN_PAUSED) {
      rect(ctx, 0, 0, w, h, 'rgba(10,8,20,0.55)');
      ctx.fillStyle = '#fff'; ctx.font = '800 32px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Paused — press P to resume', w / 2, h / 2);
    }
  }
  function DIFF_COUNT(st) { return st.found.filter(Boolean).length; }
  return { draw, getLayout: () => layout, resize };
}
