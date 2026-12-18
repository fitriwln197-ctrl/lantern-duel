// Deterministic staged scenes for the entry screenshots (?shot=cover etc).
// Every shot is a real render of the game's own code and state.
import { makeCard } from './cards.js';
import { AI_PLAY_POS, YOU_PLAY_POS } from './config.js';

function setHand(game, you, foe) {
  game.hand = you.map(([suit, value]) => makeCard(suit, value));
  game.foeHand = foe.map(([suit, value]) => makeCard(suit, value));
}

function place(game, suit, value, who, glow = 0) {
  const target = who === 'you' ? YOU_PLAY_POS : AI_PLAY_POS;
  game.played.push({
    card: makeCard(suit, value), who,
    x: target.x, y: target.y, tx: target.x, ty: target.y,
    flip: 1, glow, born: 0,
  });
}

export function stageShot(game, name) {
  game.pending = [];
  game.fx.particles = [];
  game.fx.popups = [];
  game.fx.rings = [];
  game.score = 1840;
  game.best = 3240;
  game.tricksWon = 5;
  game.tricksLost = 3;

  if (name === 'title') {
    game.screen = 'title';
    game.round = 0;
    game.trump = 'ember';
    game.playerHp = 42;
    game.foeHp = 30;
    game.streak = 0;
    setHand(game,
      [['ember', 14], ['tide', 9], ['leaf', 12], ['spark', 7], ['ember', 5], ['wild', 15], ['tide', 13]],
      [['spark', 10], ['leaf', 8], ['ember', 11], ['tide', 6], ['leaf', 14], ['spark', 4], ['ember', 9]]);
    game.played = [];
    game.message = '';
    return;
  }

  if (name === 'win' || name === 'lose') {
    game.round = 2;
    game.trump = 'spark';
    game.bestStreak = 4;
    game.streak = name === 'win' ? 4 : 0;
    game.playerHp = name === 'win' ? 26 : 0;
    game.foeHp = name === 'win' ? 0 : 18;
    game.score = name === 'win' ? 3240 : 1610;
    setHand(game,
      [['ember', 12], ['tide', 8], ['leaf', 10], ['spark', 14]],
      [['spark', 9], ['leaf', 11], ['tide', 7]]);
    game.leader = 'you';
    game.played = [];
    place(game, 'spark', 13, 'foe');
    place(game, 'wild', 15, 'you', 1);
    game.screen = name;
    game.phase = 'resolve';
    game.message = '';
    if (name === 'win') game.fx.confetti(640, 260, 70);
    return;
  }

  // Cover: mid-duel action. Keeper led the King of Tide, your Ace of Tide
  // is slamming down with a streak popup; both hands and HP bars visible.
  game.screen = 'play';
  game.phase = 'resolve';
  game.round = 1;
  game.trump = 'ember';
  game.playerHp = 31;
  game.foeHp = 19;
  game.streak = 3;
  game.bestStreak = 3;
  game.leader = 'foe';
  setHand(game,
    [['ember', 12], ['tide', 7], ['leaf', 14], ['spark', 10], ['wild', 15], ['leaf', 6]],
    [['spark', 11], ['leaf', 9], ['ember', 8], ['tide', 5], ['spark', 13]]);
  game.played = [];
  place(game, 'tide', 13, 'foe');
  place(game, 'tide', 14, 'you', 1);
  game.message = 'You win the trick! 8 damage · ACE SURGE +2 · STREAK x3 +3';
  game.fx.popup(YOU_PLAY_POS.x, 215, '+335', '#ffd94d', 44);
  game.fx.popup(AI_PLAY_POS.x, 215, '-8 HP', '#ff6b5e', 38);
  game.fx.burst(YOU_PLAY_POS.x, YOU_PLAY_POS.y, ['#ffd94d', '#43e08a', '#ffffff'], 46, 360);
  game.fx.ring(YOU_PLAY_POS.x, YOU_PLAY_POS.y, '#ffd94d', 150);
  // Age the effects a touch so the still frame catches them mid-flight.
  game.fx.update(0.22);
}
