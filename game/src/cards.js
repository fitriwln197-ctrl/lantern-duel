// Deck building, trick rules, damage maths and the Keeper AI brain.
import { SUITS, HAND_SIZE } from './config.js';

let nextId = 1;
export function makeCard(suit, value) {
  return { id: nextId++, suit, value };
}

export function buildDeck(rng = Math.random) {
  const deck = [];
  for (const suit of SUITS) {
    for (let value = 2; value <= 14; value++) deck.push(makeCard(suit.id, value));
  }
  for (let i = 0; i < 4; i++) deck.push(makeCard('wild', 15));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dealHands(deck) {
  const you = [];
  const foe = [];
  for (let i = 0; i < HAND_SIZE; i++) {
    you.push(deck.pop());
    foe.push(deck.pop());
  }
  const bySuit = (a, b) => a.suit.localeCompare(b.suit) || a.value - b.value;
  you.sort(bySuit);
  foe.sort(bySuit);
  return { you, foe };
}

// Strength category inside one trick: wild > trump > led suit > off suit.
export function trickPower(card, ledSuit, trump) {
  if (card.suit === 'wild') return 400 + card.value;
  if (card.suit === trump) return 300 + card.value;
  if (card.suit === ledSuit) return 200 + card.value;
  return 100 + card.value;
}

// Who wins when `lead` was played first and `follow` answers it.
export function trickWinner(lead, follow, trump) {
  const a = trickPower(lead, lead.suit === 'wild' ? trump : lead.suit, trump);
  const b = trickPower(follow, lead.suit === 'wild' ? trump : lead.suit, trump);
  return b > a ? 'follow' : 'lead';
}

// Cards a follower may legally play: follow the led suit if able, wild always.
export function legalPlays(hand, ledCard) {
  if (!ledCard || ledCard.suit === 'wild') return hand.slice();
  const following = hand.filter((c) => c.suit === ledCard.suit || c.suit === 'wild');
  return following.length ? following : hand.slice();
}

export function isLegal(hand, card, ledCard) {
  return legalPlays(hand, ledCard).some((c) => c.id === card.id);
}

// Damage the trick winner deals: margin, plus Ace surge / Wild flare / streak.
export function trickDamage(winnerCard, loserCard, streak) {
  let dmg = 2 + Math.max(0, Math.min(6, winnerCard.value - loserCard.value));
  const tags = [];
  if (winnerCard.value === 14) { dmg += 2; tags.push('ACE SURGE +2'); }
  if (winnerCard.suit === 'wild') { dmg += 3; tags.push('LANTERN FLARE +3'); }
  if (streak >= 2) { dmg += streak; tags.push(`STREAK x${streak} +${streak}`); }
  return { dmg, tags };
}

// Preview for the player answering the Keeper's lead card.
export function previewPlay(card, ledCard, trump, streak) {
  if (!ledCard) return null;
  if (trickWinner(ledCard, card, trump) === 'follow') {
    return { wins: true, ...trickDamage(card, ledCard, streak) };
  }
  return { wins: false, dmg: 0, tags: [] };
}

const cheapest = (cards) => cards.slice().sort((a, b) => a.value - b.value)[0];
const priciest = (cards) => cards.slice().sort((a, b) => b.value - a.value)[0];

// The Keeper AI: leads with intent, answers with the cheapest winning card,
// trumps only when it is worth it, and dumps junk when a trick is lost.
// skill 0..1 is how often it plays the sharp move instead of a loose one.
export function aiChoose(hand, ledCard, trump, skill, rng = Math.random) {
  const legal = legalPlays(hand, ledCard);
  const sharp = rng() < skill;
  if (!legal.length) return null;

  if (!ledCard) {
    // Leading: probe with a mid card early, slam trump / Ace when sharp.
    const trumps = legal.filter((c) => c.suit === trump);
    const aces = legal.filter((c) => c.value === 14);
    if (sharp && aces.length && rng() < 0.7) return aces[0];
    if (sharp && trumps.length > 1 && rng() < 0.55) return priciest(trumps);
    const plain = legal.filter((c) => c.suit !== 'wild' && c.suit !== trump);
    const pool = plain.length ? plain : legal;
    const sorted = pool.slice().sort((a, b) => a.value - b.value);
    return sorted[Math.min(sorted.length - 1, 1 + Math.floor(rng() * 2))];
  }

  const winners = legal.filter((c) => trickWinner(ledCard, c, trump) === 'follow');
  const plainWinners = winners.filter((c) => c.suit !== 'wild' && c.suit !== trump);
  const trumpWinners = winners.filter((c) => c.suit === trump);
  const wildWinners = winners.filter((c) => c.suit === 'wild');

  if (winners.length && (sharp || rng() < 0.75)) {
    if (plainWinners.length) return cheapest(plainWinners);
    // Trump in only for a valuable trick, or when holding spare trump.
    if (trumpWinners.length && (ledCard.value >= 10 || trumpWinners.length > 1 || !sharp)) {
      return cheapest(trumpWinners);
    }
    if (wildWinners.length && ledCard.value >= 13) return wildWinners[0];
  }
  // Trick is lost (or not worth winning): shed the least useful card,
  // keeping trump, Aces and Wild Lanterns for later.
  const junk = legal.filter((c) => c.suit !== 'wild' && c.suit !== trump && c.value < 14);
  if (junk.length) return cheapest(junk);
  const nonWild = legal.filter((c) => c.suit !== 'wild');
  return cheapest(nonWild.length ? nonWild : legal);
}
