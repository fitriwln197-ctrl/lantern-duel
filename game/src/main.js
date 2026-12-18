// Canvas setup, mouse / touch / keyboard input and the render loop.
import { W, H } from './config.js';
import { Game, handLayout, BUTTONS } from './game.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { setMuted, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = new Game();

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(game, shot);

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function cardAt(p) {
  const layout = handLayout(game.hand.length);
  for (let i = layout.length - 1; i >= 0; i--) {
    const slot = layout[i];
    if (Math.abs(p.x - slot.x) <= slot.w / 2 && Math.abs(p.y - slot.y) <= slot.h / 2 + 18) return i;
  }
  return -1;
}

function primaryAction() {
  if (game.screen === 'title' || game.screen === 'win' || game.screen === 'lose') {
    game.startMatch();
    sfx.deal();
  } else if (game.screen === 'roundClear') {
    game.nextRound();
  }
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  const index = cardAt(p);
  if (index !== game.hover) {
    game.hover = index;
    if (index >= 0) game.cursor = index;
  }
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  if (inRect(p, BUTTONS.mute)) {
    setMuted(!isMuted());
    if (!isMuted()) sfx.select();
    return;
  }
  if (game.screen === 'title' && inRect(p, BUTTONS.start)) return primaryAction();
  if ((game.screen === 'win' || game.screen === 'lose') && inRect(p, BUTTONS.again)) return primaryAction();
  if (game.screen === 'roundClear' && inRect(p, BUTTONS.next)) return primaryAction();
  if (game.screen !== 'play') return;
  const index = cardAt(p);
  if (index >= 0) {
    game.cursor = index;
    game.playFromHand(index);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (key === 'enter' || key === ' ') {
    if (game.screen !== 'play') { primaryAction(); event.preventDefault(); return; }
    if (game.phase === 'yourLead' || game.phase === 'yourFollow') game.playFromHand(game.cursor);
    event.preventDefault();
    return;
  }
  if (key === 'r' && game.screen !== 'title') { game.startMatch(); return; }
  if (game.screen !== 'play') return;
  if (key >= '1' && key <= '9') {
    const index = Number(key) - 1;
    if (index < game.hand.length) {
      game.cursor = index;
      game.playFromHand(index);
    }
  } else if (key === 'arrowleft' || key === 'a') {
    game.cursor = Math.max(0, game.cursor - 1);
    game.hover = game.cursor;
    sfx.select();
  } else if (key === 'arrowright' || key === 'd') {
    game.cursor = Math.min(game.hand.length - 1, game.cursor + 1);
    game.hover = game.cursor;
    sfx.select();
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) game.update(dt);
  else { game.time += dt; game.fx.update(dt * 0.35); }
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handle for headless play-tests.
window.__duel = { game, handLayout, BUTTONS };
