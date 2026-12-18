// All Canvas painting: felt table, lanterns, cards, HUD and screens.
import { W, H, SUITS, COLORS, suitById, rankLabel, rankName, PLAYER_MAX_HP, HAND_CARD, PLAY_CARD } from './config.js';
import { previewPlay } from './cards.js';
import { handLayout, BUTTONS } from './game.js';
import { isMuted } from './audio.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Suit emblems drawn as bold shapes, told apart by colour AND silhouette.
export function drawGlyph(ctx, glyph, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (glyph === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.62, s * 0.55, 0, s * 0.95);
    ctx.bezierCurveTo(-s * 0.62, s * 0.55, -s * 0.75, -s * 0.25, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.15);
    ctx.bezierCurveTo(s * 0.38, s * 0.3, s * 0.3, s * 0.7, 0, s * 0.92);
    ctx.bezierCurveTo(-s * 0.3, s * 0.7, -s * 0.38, s * 0.3, 0, -s * 0.15);
    ctx.fill();
  } else if (glyph === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, s * 0.1, s * 0.72, s * 0.95, 0, s * 0.95);
    ctx.bezierCurveTo(-s * 0.72, s * 0.95, -s * 0.8, s * 0.1, 0, -s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.3, s * 0.35, s * 0.16, s * 0.34, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.75, s * 0.8);
    ctx.bezierCurveTo(-s * 0.8, -s * 0.55, s * 0.25, -s * 0.95, s * 0.85, -s * 0.85);
    ctx.bezierCurveTo(s * 0.8, s * 0.45, -s * 0.1, s * 0.85, -s * 0.75, s * 0.8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, s * 0.72);
    ctx.quadraticCurveTo(0, 0, s * 0.68, -s * 0.68);
    ctx.stroke();
  } else if (glyph === 'bolt') {
    ctx.beginPath();
    ctx.moveTo(s * 0.28, -s);
    ctx.lineTo(-s * 0.62, s * 0.18);
    ctx.lineTo(-s * 0.02, s * 0.18);
    ctx.lineTo(-s * 0.28, s);
    ctx.lineTo(s * 0.62, -s * 0.18);
    ctx.lineTo(s * 0.02, -s * 0.18);
    ctx.closePath();
    ctx.fill();
  } else { // lantern
    ctx.lineWidth = s * 0.14;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.92);
    ctx.lineTo(s * 0.3, -s * 0.92);
    ctx.moveTo(-s * 0.3, s * 0.92);
    ctx.lineTo(s * 0.3, s * 0.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.62, s * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(122,82,0,0.55)';
    for (const k of [-0.34, 0, 0.34]) {
      ctx.beginPath();
      ctx.ellipse(k * s, 0, s * 0.09, s * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// One face-up card centred at (x, y). opts: rot, lift, dim, glow, trumpTag.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitById(card.suit);
  const wild = card.suit === 'wild';
  ctx.save();
  ctx.translate(x, y - (opts.lift || 0));
  ctx.rotate(opts.rot || 0);
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = 34;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 7;
  }
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (wild) { grad.addColorStop(0, '#4a3408'); grad.addColorStop(1, '#241a04'); }
  else { grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, suit.soft); }
  rr(ctx, -w / 2, -h / 2, w, h, w * 0.11);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = Math.max(3, w * 0.035);
  ctx.strokeStyle = suit.color;
  ctx.stroke();
  rr(ctx, -w / 2 + w * 0.055, -h / 2 + w * 0.055, w * 0.89, h - w * 0.11, w * 0.08);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = wild ? 'rgba(255,217,77,0.65)' : suit.color + '88';
  ctx.stroke();

  // Corner rank + glyph, readable at thumbnail size.
  const corner = wild ? '#ffd94d' : suit.dark;
  text(ctx, rankLabel(card.value), -w / 2 + w * 0.17, -h / 2 + h * 0.115, w * 0.3, corner);
  drawGlyph(ctx, suit.glyph, -w / 2 + w * 0.17, -h / 2 + h * 0.26, w * 0.105, suit.color);
  ctx.save();
  ctx.translate(w / 2 - w * 0.17, h / 2 - h * 0.115);
  ctx.rotate(Math.PI);
  text(ctx, rankLabel(card.value), 0, 0, w * 0.3, corner);
  ctx.restore();

  // Big centre emblem in a suit-coloured medallion.
  const medR = w * 0.31;
  ctx.beginPath();
  ctx.arc(0, -h * 0.04, medR, 0, Math.PI * 2);
  ctx.fillStyle = wild ? '#ffd94d' : suit.color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = wild ? '#fff3cf' : suit.dark;
  ctx.stroke();
  drawGlyph(ctx, suit.glyph, 0, -h * 0.04, medR * 0.68, wild ? '#7a5200' : '#ffffff');
  if (card.value >= 11 && !wild) {
    text(ctx, rankName(card.value).toUpperCase(), 0, h * 0.24, w * 0.17, suit.dark);
  }
  // Suit name band along the bottom.
  rr(ctx, -w * 0.4, h * 0.335, w * 0.8, h * 0.115, h * 0.05);
  ctx.fillStyle = suit.color;
  ctx.fill();
  text(ctx, wild ? 'WILD ★' : suit.name, 0, h * 0.395, w * 0.155, wild ? '#241a04' : '#ffffff');

  if (opts.trumpTag) {
    rr(ctx, -w * 0.34, -h / 2 - h * 0.055, w * 0.68, h * 0.11, h * 0.05);
    ctx.fillStyle = '#ffd94d';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#7a5200';
    ctx.stroke();
    text(ctx, '★ TRUMP', 0, -h / 2, w * 0.15, '#5c3d00');
  }
  if (opts.dim) {
    rr(ctx, -w / 2, -h / 2, w, h, w * 0.11);
    ctx.fillStyle = 'rgba(10, 26, 24, 0.55)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#5b2a86');
  grad.addColorStop(1, '#2c1450');
  rr(ctx, -w / 2, -h / 2, w, h, w * 0.11);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffd94d';
  ctx.stroke();
  rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, w * 0.08);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,217,77,0.6)';
  ctx.stroke();
  drawGlyph(ctx, 'lantern', 0, 0, w * 0.3, '#ffd94d');
  ctx.restore();
}

function drawTable(ctx, time) {
  const bg = ctx.createRadialGradient(640, 330, 120, 640, 380, 900);
  bg.addColorStop(0, COLORS.feltLight);
  bg.addColorStop(0.55, COLORS.felt);
  bg.addColorStop(1, COLORS.feltDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // Wooden rim + felt oval.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(640, 372, 596, 318, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#6e4520';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(640, 372, 572, 296, 0, 0, Math.PI * 2);
  const felt = ctx.createRadialGradient(640, 330, 80, 640, 380, 640);
  felt.addColorStop(0, '#1a9473');
  felt.addColorStop(1, '#0d5745');
  ctx.fillStyle = felt;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,217,77,0.5)';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 372, 470, 228, 0, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.stroke();
  ctx.restore();
  // Hanging lanterns in the corners.
  for (const [lx, phase] of [[64, 0], [1216, 1.7]]) {
    const sway = Math.sin(time * 1.1 + phase) * 5;
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + sway, 52);
    ctx.stroke();
    const glow = ctx.createRadialGradient(lx + sway, 78, 4, lx + sway, 78, 74);
    glow.addColorStop(0, 'rgba(255, 201, 77, 0.5)');
    glow.addColorStop(1, 'rgba(255, 201, 77, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx + sway, 78, 74, 0, Math.PI * 2);
    ctx.fill();
    drawGlyph(ctx, 'lantern', lx + sway, 78, 30, '#ffb52e');
    ctx.restore();
  }
}

function hpBar(ctx, x, y, w, hp, max, color) {
  rr(ctx, x, y, w, 22, 11);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  const frac = Math.max(0, hp / max);
  if (frac > 0) {
    rr(ctx, x + 3, y + 3, (w - 6) * frac, 16, 8);
    ctx.fillStyle = frac < 0.3 ? '#ff6b5e' : color;
    ctx.fill();
  }
  text(ctx, `${hp} / ${max} HP`, x + w / 2, y + 11, 16, '#ffffff');
}

function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(6, 28, 24, 0.88)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(0, 58, W, 3);
  drawGlyph(ctx, 'lantern', 34, 29, 17, '#ffd94d');
  text(ctx, 'LANTERN DUEL', 58, 30, 25, '#ffd94d', 'left', 900);
  text(ctx, `ROUND ${game.round + 1} / 3`, 430, 30, 22, '#ffffff');
  text(ctx, `SCORE ${game.score}`, 650, 30, 24, '#ffffff');
  text(ctx, `BEST ${Math.max(game.best, game.score)}`, 862, 30, 20, '#bfe9d8');
  if (game.streak >= 2) text(ctx, `🔥 STREAK x${game.streak}`, 1015, 30, 21, '#ffb52e');
  const mute = BUTTONS.mute;
  rr(ctx, mute.x, mute.y, mute.w, mute.h, 12);
  ctx.fillStyle = isMuted() ? '#7a2d24' : '#14532d';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffd94d';
  ctx.stroke();
  text(ctx, isMuted() ? '🔇 OFF' : '🔊 ON', mute.x + mute.w / 2, mute.y + mute.h / 2 + 1, 17, '#ffffff');
}

function drawKeeper(ctx, game) {
  const keeper = game.keeper();
  // Keeper portrait medallion + HP, top-left.
  ctx.save();
  ctx.beginPath();
  ctx.arc(92, 128, 46, 0, Math.PI * 2);
  ctx.fillStyle = keeper.hue;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffd94d';
  ctx.stroke();
  ctx.clip();
  ctx.fillStyle = '#ffe0bd';
  ctx.beginPath();
  ctx.arc(92, 138, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1450';
  ctx.beginPath();
  ctx.arc(92, 116, 28, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(60, 112, 64, 10);
  ctx.fillStyle = '#1d2433';
  ctx.beginPath(); ctx.arc(82, 140, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(102, 140, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1d2433';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(92, 150, 10, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.restore();
  text(ctx, keeper.name.toUpperCase(), 152, 96, 21, '#ffffff', 'left', 900);
  hpBar(ctx, 152, 112, 252, game.foeHp, keeper.hp, '#ff8a5c');
  text(ctx, `Tricks won ${game.tricksLost}`, 152, 152, 17, '#bfe9d8', 'left');
  // Keeper's hand: fanned card backs, top centre.
  const n = game.foeHand.length;
  for (let i = 0; i < n; i++) {
    const mid = (n - 1) / 2;
    drawCardBack(ctx, 640 + (i - mid) * 58, 122 + Math.abs(i - mid) * 4, 74, 104, (i - mid) * 0.07);
  }
  if (n) text(ctx, `${n} CARDS`, 640, 196, 16, '#bfe9d8');
  // Trump lantern panel, top-right.
  const trump = suitById(game.trump);
  rr(ctx, 982, 76, 262, 118, 18);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = trump.color;
  ctx.stroke();
  drawGlyph(ctx, trump.glyph, 1032, 135, 34, trump.color);
  text(ctx, '★ TRUMP SUIT', 1078, 104, 18, '#ffd94d', 'left', 900);
  text(ctx, trump.name, 1078, 136, 34, '#ffffff', 'left', 900);
  text(ctx, 'beats every other suit', 1078, 168, 16, '#bfe9d8', 'left');
}

function drawPlayerBar(ctx, game) {
  text(ctx, 'YOU', 92, 548, 24, '#ffffff', 'left', 900);
  hpBar(ctx, 92, 566, 220, game.playerHp, PLAYER_MAX_HP, '#43e08a');
  text(ctx, `Tricks won ${game.tricksWon}`, 92, 606, 17, '#bfe9d8', 'left');
  if (game.streak >= 2) text(ctx, `🔥 x${game.streak}`, 92, 634, 22, '#ffb52e', 'left', 900);
}

function drawPlayed(ctx, game) {
  // Empty slots hint where the duel happens.
  if (!game.played.length && game.screen === 'play') {
    for (const [x, label] of [[468, 'KEEPER'], [812, 'YOU']]) {
      ctx.save();
      ctx.setLineDash([10, 8]);
      rr(ctx, x - PLAY_CARD.w / 2, 356 - PLAY_CARD.h / 2, PLAY_CARD.w, PLAY_CARD.h, 18);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.stroke();
      ctx.restore();
      text(ctx, label, x, 356, 22, 'rgba(255,255,255,0.55)');
    }
  }
  for (const entry of game.played) {
    const flipScale = entry.flip < 0.5 ? 1 - entry.flip * 2 : (entry.flip - 0.5) * 2;
    ctx.save();
    ctx.translate(entry.x, entry.y);
    ctx.scale(Math.max(0.06, flipScale), 1);
    ctx.translate(-entry.x, -entry.y);
    if (entry.flip < 0.5) {
      drawCardBack(ctx, entry.x, entry.y, PLAY_CARD.w, PLAY_CARD.h);
    } else {
      drawCard(ctx, entry.card, entry.x, entry.y, PLAY_CARD.w, PLAY_CARD.h, {
        glow: entry.glow ? '#ffd94d' : null,
        trumpTag: entry.card.suit === game.trump,
      });
    }
    ctx.restore();
    text(ctx, entry.who === 'you' ? 'YOUR CARD' : "KEEPER'S CARD", entry.tx, 356 - PLAY_CARD.h / 2 - 26, 18, '#ffffff');
  }
  if (game.played.length) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(640, 356, 37, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd94d';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#7a5200';
    ctx.stroke();
    text(ctx, 'VS', 640, 357, 30, '#5c3d00', 'center', 900);
    ctx.restore();
  }
}

function drawHand(ctx, game) {
  const layout = handLayout(game.hand.length);
  const led = game.ledCard();
  game.hand.forEach((card, i) => {
    const slot = layout[i];
    const playable = game.screen === 'play' && game.playable(card);
    const active = i === game.hover || i === game.cursor;
    const lift = active && playable ? 34 : 0;
    drawCard(ctx, card, slot.x, slot.y, slot.w, slot.h, {
      rot: slot.rot,
      lift,
      dim: game.screen === 'play' && (game.phase === 'yourLead' || game.phase === 'yourFollow') && !playable,
      glow: playable && active ? '#ffd94d' : playable && game.phase === 'yourFollow' ? 'rgba(67,224,138,0.9)' : null,
      trumpTag: card.suit === game.trump,
    });
    text(ctx, String(i + 1), slot.x, slot.y + slot.h / 2 - 12 - lift, 15, 'rgba(29,36,51,0.65)');
    // Live preview badge while answering the Keeper's lead.
    if (active && playable && game.phase === 'yourFollow' && led) {
      const preview = previewPlay(card, led, game.trump, game.streak + 1);
      const label = preview.wins ? `✓ BEATS IT · ${preview.dmg} DMG` : '✗ LOSES THIS TRICK';
      ctx.font = `900 21px ${FONT}`;
      const w = ctx.measureText(label).width + 34;
      const bx = Math.max(16, Math.min(W - w - 16, slot.x - w / 2));
      const by = slot.y - slot.h / 2 - lift - 58;
      rr(ctx, bx, by, w, 42, 21);
      ctx.fillStyle = preview.wins ? '#147a43' : '#a8230f';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      text(ctx, label, bx + w / 2, by + 22, 21, '#ffffff');
    }
  });
}

function drawMessage(ctx, game) {
  if (game.screen !== 'play' || !game.message) return;
  ctx.font = `800 24px ${FONT}`;
  const w = ctx.measureText(game.message).width + 48;
  rr(ctx, 640 - w / 2, 492, w, 44, 22);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,217,77,0.7)';
  ctx.stroke();
  text(ctx, game.message, 640, 515, 24, '#fff8e7');
}

function drawButton(ctx, btn, time) {
  const pulse = 1 + Math.sin(time * 3.2) * 0.02;
  ctx.save();
  ctx.translate(btn.x + btn.w / 2, btn.y + btn.h / 2);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = 'rgba(255, 181, 46, 0.65)';
  ctx.shadowBlur = 26;
  const grad = ctx.createLinearGradient(0, -btn.h / 2, 0, btn.h / 2);
  grad.addColorStop(0, '#ffd94d');
  grad.addColorStop(1, '#f59e0b');
  rr(ctx, -btn.w / 2, -btn.h / 2, btn.w, btn.h, 20);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7a5200';
  ctx.stroke();
  text(ctx, btn.label, 0, 2, 30, '#4a2f00', 'center', 900);
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 28);
  ctx.fillStyle = 'rgba(7, 34, 30, 0.93)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffd94d';
  ctx.stroke();
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(4, 24, 21, 0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 66, 800, 588);
  drawGlyph(ctx, 'lantern', 640, 138, 40, '#ffd94d');
  text(ctx, 'LANTERN DUEL', 640, 212, 72, '#ffd94d', 'center', 900);
  text(ctx, 'ELEMENT CARD CLASH', 640, 258, 27, '#ffffff', 'center', 900);
  // Sample fan: one card per suit plus the Wild Lantern.
  const samples = [
    { suit: 'ember', value: 14 }, { suit: 'tide', value: 12 },
    { suit: 'wild', value: 15 }, { suit: 'leaf', value: 13 }, { suit: 'spark', value: 11 },
  ];
  samples.forEach((card, i) => {
    drawCard(ctx, card, 640 + (i - 2) * 112, 372 + Math.abs(i - 2) * 9, 98, 138, {
      rot: (i - 2) * 0.09,
      glow: i === 2 ? '#ffd94d' : null,
    });
  });
  text(ctx, 'Beat the Keeper\u2019s card each trick — trump wins, Wild beats all!', 640, 472, 23, '#fff8e7');
  text(ctx, 'Click a card or press 1–7 · follow the led suit · win tricks, deal damage', 640, 502, 19, '#bfe9d8');
  drawButton(ctx, BUTTONS.start, game.time);
  if (game.best > 0) text(ctx, `BEST SCORE ${game.best}`, 640, 626, 19, '#ffd94d');
}

function drawEnd(ctx, game) {
  const win = game.screen === 'win';
  const clear = game.screen === 'roundClear';
  ctx.fillStyle = 'rgba(4, 24, 21, 0.62)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 96, 700, 528);
  if (win) {
    text(ctx, '🏆', 640, 196, 84, '#ffd94d');
    text(ctx, 'GRAND CHAMPION!', 640, 282, 58, '#ffd94d', 'center', 900);
    text(ctx, 'You outplayed all three Lantern Keepers.', 640, 332, 25, '#ffffff');
  } else if (clear) {
    text(ctx, '✦', 640, 196, 84, '#ffd94d');
    text(ctx, 'KEEPER DEFEATED!', 640, 282, 52, '#43e08a', 'center', 900);
    text(ctx, `${game.keeper().name} bows out. +10 HP restored.`, 640, 332, 25, '#ffffff');
  } else {
    drawGlyph(ctx, 'lantern', 640, 196, 46, '#8a94a6');
    text(ctx, 'THE LANTERN GOES DARK', 640, 282, 50, '#ff6b5e', 'center', 900);
    text(ctx, `${game.keeper().name} wins this duel. Shuffle up and retry!`, 640, 332, 25, '#ffffff');
  }
  text(ctx, `SCORE ${game.score}`, 640, 396, 44, '#ffffff', 'center', 900);
  text(ctx, `Tricks won ${game.tricksWon} · Best streak x${Math.max(1, game.bestStreak)} · Best score ${Math.max(game.best, game.score)}`, 640, 444, 22, '#bfe9d8');
  text(ctx, win ? 'Every lantern on the table burns for you.' : clear ? 'The next Keeper plays sharper…' : 'Tip: save trump and Wild Lanterns for big tricks.', 640, 486, 21, '#fff8e7');
  drawButton(ctx, clear ? BUTTONS.next : BUTTONS.again, game.time);
}

export function render(ctx, game) {
  const shake = game.fx.shakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawTable(ctx, game.time);
  drawKeeper(ctx, game);
  drawPlayed(ctx, game);
  drawPlayerBar(ctx, game);
  drawHand(ctx, game);
  drawMessage(ctx, game);
  drawHud(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game);
  if (game.screen === 'win' || game.screen === 'lose' || game.screen === 'roundClear') drawEnd(ctx, game);
  game.fx.draw(ctx);
  ctx.restore();
}

export { SUITS };
