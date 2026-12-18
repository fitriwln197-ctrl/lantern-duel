// Match state and turn flow: deal, lead, follow, resolve, rounds, win/lose.
import { SUITS, KEEPERS, PLAYER_MAX_HP, HAND_CARD, AI_PLAY_POS, YOU_PLAY_POS } from './config.js';
import { buildDeck, dealHands, legalPlays, isLegal, trickWinner, trickDamage, aiChoose } from './cards.js';
import { Fx } from './fx.js';
import { sfx } from './audio.js';

export const BUTTONS = {
  start: { x: 490, y: 528, w: 300, h: 68, label: '▶  START DUEL' },
  again: { x: 490, y: 540, w: 300, h: 68, label: '↻  PLAY AGAIN' },
  next: { x: 490, y: 540, w: 300, h: 68, label: 'NEXT KEEPER ▶' },
  mute: { x: 1168, y: 14, w: 98, h: 40, label: 'SOUND' },
};

// Fanned hand geometry shared by the renderer and the input handler.
export function handLayout(count) {
  const spacing = count > 1 ? Math.min(104, 760 / (count - 1)) : 0;
  const startX = 640 - (spacing * (count - 1)) / 2;
  const cards = [];
  for (let i = 0; i < count; i++) {
    const mid = (count - 1) / 2;
    cards.push({
      x: startX + spacing * i,
      y: 618 + Math.abs(i - mid) * 7,
      rot: (i - mid) * 0.045,
      w: HAND_CARD.w,
      h: HAND_CARD.h,
    });
  }
  return cards;
}

export class Game {
  constructor() {
    this.fx = new Fx();
    this.screen = 'title'; // title | play | roundClear | win | lose
    this.phase = 'idle'; // deal | yourLead | yourFollow | aiTurn | resolve
    this.time = 0;
    this.pending = [];
    this.best = Number(localStorage.getItem('lantern-duel-best') || 0);
    this.resetMatch();
    this.screen = 'title';
    // A dressed table behind the title screen.
    this.dealRound(true);
    this.screen = 'title';
  }

  resetMatch() {
    this.round = 0;
    this.score = 0;
    this.playerHp = PLAYER_MAX_HP;
    this.tricksWon = 0;
    this.tricksLost = 0;
    this.bestStreak = 0;
  }

  keeper() { return KEEPERS[Math.min(this.round, KEEPERS.length - 1)]; }

  startMatch() {
    this.resetMatch();
    this.dealRound();
  }

  dealRound(forTitle = false) {
    const deck = buildDeck();
    const { you, foe } = dealHands(deck);
    this.hand = you;
    this.foeHand = foe;
    this.trump = SUITS[Math.floor(Math.random() * SUITS.length)].id;
    this.foeHp = this.keeper().hp;
    this.trick = 1;
    this.streak = 0;
    this.foeStreak = 0;
    this.leader = this.round % 2 === 0 ? 'you' : 'foe';
    this.played = []; // {card, who, x, y, tx, ty, flip, glow}
    this.hover = -1;
    this.cursor = 0;
    this.message = '';
    this.lastResult = null;
    this.screen = 'play';
    this.phase = 'deal';
    this.dealAt = this.time;
    if (!forTitle) sfx.deal();
    this.after(0.85, () => this.beginTrick());
  }

  after(delay, fn) {
    this.pending.push({ at: this.time + delay, fn });
  }

  beginTrick() {
    if (this.screen !== 'play') return;
    this.played = [];
    this.lastResult = null;
    if (!this.hand.length && !this.foeHand.length) {
      // Both alive but out of cards: fresh deal, HP and score carry over.
      this.message = 'Out of cards — new deal, same duel!';
      this.after(0.9, () => {
        const hp = this.foeHp;
        this.dealRound();
        this.foeHp = hp;
      });
      this.phase = 'resolve';
      return;
    }
    if (this.leader === 'you') {
      this.phase = 'yourLead';
      this.message = 'Your lead — pick a card to attack';
    } else {
      this.phase = 'aiTurn';
      this.message = `${this.keeper().name.split(' ')[0]} leads…`;
      this.after(0.75, () => this.aiPlay(null));
    }
  }

  ledCard() {
    const lead = this.played.find((p) => p.who === this.leader);
    return lead ? lead.card : null;
  }

  playable(card) {
    if (this.phase === 'yourLead') return true;
    if (this.phase === 'yourFollow') return isLegal(this.hand, card, this.ledCard());
    return false;
  }

  playFromHand(index) {
    if (this.screen !== 'play') return false;
    if (this.phase !== 'yourLead' && this.phase !== 'yourFollow') return false;
    const card = this.hand[index];
    if (!card) return false;
    if (!this.playable(card)) {
      sfx.denied();
      this.fx.popup(640, 500, `MUST FOLLOW ${this.ledCard().suit.toUpperCase()}!`, '#ff6b5e', 30);
      this.fx.shake(0.25);
      return false;
    }
    const layout = handLayout(this.hand.length)[index];
    this.hand.splice(index, 1);
    this.hover = -1;
    this.cursor = Math.max(0, Math.min(this.cursor, this.hand.length - 1));
    this.placeCard(card, 'you', layout.x, layout.y);
    sfx.play();
    if (this.phase === 'yourLead') {
      this.phase = 'aiTurn';
      this.message = `${this.keeper().name.split(' ')[0]} is thinking…`;
      this.after(0.85, () => this.aiPlay(card));
    } else {
      this.phase = 'resolve';
      this.after(0.55, () => this.resolveTrick());
    }
    return true;
  }

  aiPlay(ledCard) {
    if (this.screen !== 'play') return;
    const card = aiChoose(this.foeHand, ledCard, this.trump, this.keeper().skill);
    if (!card) { this.beginTrick(); return; }
    this.foeHand = this.foeHand.filter((c) => c.id !== card.id);
    this.placeCard(card, 'foe', 640, 150);
    sfx.flip();
    if (ledCard) {
      this.phase = 'resolve';
      this.after(0.65, () => this.resolveTrick());
    } else {
      this.phase = 'yourFollow';
      this.message = 'Beat that card — glowing cards can play';
    }
  }

  placeCard(card, who, fromX, fromY) {
    const target = who === 'you' ? YOU_PLAY_POS : AI_PLAY_POS;
    this.played.push({
      card, who,
      x: fromX, y: fromY, tx: target.x, ty: target.y,
      flip: who === 'foe' ? 0 : 1, glow: 0, born: this.time,
    });
  }

  resolveTrick() {
    const leadEntry = this.played.find((p) => p.who === this.leader);
    const followEntry = this.played.find((p) => p.who !== this.leader);
    if (!leadEntry || !followEntry) return;
    const winnerSide = trickWinner(leadEntry.card, followEntry.card, this.trump);
    const winner = winnerSide === 'lead' ? leadEntry : followEntry;
    const loser = winner === leadEntry ? followEntry : leadEntry;
    const youWon = winner.who === 'you';
    const streak = youWon ? this.streak + 1 : this.foeStreak + 1;
    const { dmg, tags } = trickDamage(winner.card, loser.card, streak);
    winner.glow = 1;

    if (youWon) {
      this.streak = streak;
      this.foeStreak = 0;
      this.bestStreak = Math.max(this.bestStreak, streak);
      this.tricksWon++;
      this.foeHp = Math.max(0, this.foeHp - dmg);
      const gained = winner.card.value * 10 + dmg * 15 + (streak >= 2 ? streak * 25 : 0);
      this.score += gained;
      this.message = `You win the trick! ${dmg} damage${tags.length ? ' · ' + tags.join(' · ') : ''}`;
      this.fx.popup(YOU_PLAY_POS.x, 215, `+${gained}`, '#ffd94d', 44);
      this.fx.popup(AI_PLAY_POS.x, 215, `-${dmg} HP`, '#ff6b5e', 38);
      this.fx.burst(YOU_PLAY_POS.x, YOU_PLAY_POS.y, ['#ffd94d', '#43e08a', '#ffffff'], 42, 360);
      this.fx.ring(YOU_PLAY_POS.x, YOU_PLAY_POS.y, '#ffd94d', 170);
      sfx.winTrick(streak);
    } else {
      this.foeStreak = streak;
      this.streak = 0;
      this.tricksLost++;
      this.playerHp = Math.max(0, this.playerHp - dmg);
      this.message = `Keeper wins the trick — you take ${dmg} damage${tags.length ? ' · ' + tags.join(' · ') : ''}`;
      this.fx.popup(YOU_PLAY_POS.x, 215, `-${dmg} HP`, '#ff6b5e', 38);
      this.fx.burst(YOU_PLAY_POS.x, YOU_PLAY_POS.y, ['#ff6b5e', '#ff5a3c', '#ffd94d'], 34, 300);
      this.fx.shake(0.55);
      sfx.loseTrick();
      sfx.hurt();
    }
    this.lastResult = { youWon, dmg, tags };
    this.leader = winner.who;
    this.trick++;
    this.phase = 'resolve';

    this.after(1.55, () => {
      if (this.foeHp <= 0) return this.roundCleared();
      if (this.playerHp <= 0) return this.gameOver();
      this.beginTrick();
    });
  }

  roundCleared() {
    const bonus = 500 + this.playerHp * 10;
    this.score += bonus;
    this.saveBest();
    if (this.round >= KEEPERS.length - 1) {
      this.screen = 'win';
      this.fx.confetti(640, 300, 140);
      sfx.champion();
    } else {
      this.screen = 'roundClear';
      this.playerHp = Math.min(PLAYER_MAX_HP, this.playerHp + 10);
      this.fx.confetti(640, 300, 100);
      sfx.roundWin();
    }
  }

  nextRound() {
    this.round++;
    this.dealRound();
  }

  gameOver() {
    this.screen = 'lose';
    this.saveBest();
    sfx.gameOver();
  }

  saveBest() {
    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem('lantern-duel-best', String(this.best));
    }
  }

  update(dt) {
    this.time += dt;
    this.fx.update(dt);
    const due = this.pending.filter((p) => p.at <= this.time);
    this.pending = this.pending.filter((p) => p.at > this.time);
    for (const p of due) p.fn();
    for (const entry of this.played) {
      const k = Math.min(1, dt * 7);
      entry.x += (entry.tx - entry.x) * k;
      entry.y += (entry.ty - entry.y) * k;
      if (entry.flip < 1) entry.flip = Math.min(1, entry.flip + dt * 2.6);
    }
  }
}

export { legalPlays };
