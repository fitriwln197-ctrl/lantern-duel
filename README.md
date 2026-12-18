# Lantern Duel — Element Card Clash

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/fitriwln197-ctrl/lantern-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/fitriwln197-ctrl/lantern-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**Lantern Duel** is a complete trick-taking card game that plays offline in a desktop browser — no build step, no network, no external assets. You face three Lantern Keepers across a felt table lit by hanging lanterns. Each round names a **trump suit** — Ember, Tide, Leaf or Spark — and the rare **Wild Lantern** beats every card on the table. Win tricks to deal damage, chain streaks for bonus damage, and drop each Keeper's HP to zero before yours goes dark. Every card, emblem and chime is drawn and synthesized in code.

Entry for the [make.fun bounty “Make the best card game”](https://make.fun/bounty/best-card-game-20261218-0000).

## How to play

Serve the game and open it in a desktop browser:

```sh
node serve.ts
# game/ is on http://localhost:8080
```

| Control | Action |
|---|---|
| Click / tap a glowing card | Play it — lead a trick, or answer the Keeper's card |
| Hover / arrow keys | Preview the result: **✓ BEATS IT · N DMG** or **✗ LOSES** |
| Keys 1–7 | Play that card from your hand |
| Enter / Space | Start, next Keeper, play again, or play the highlighted card |
| M | Mute · R restart the match |

## The rules, in one breath

- Seven cards each. The trick winner leads the next trick.
- **Follow the led suit** if you can — illegal cards dim, legal cards glow. A Wild Lantern may always be played.
- Trump beats any other suit; a Wild Lantern (★15) beats trump. Higher value wins inside a suit.
- The trick winner deals damage: the value margin, plus **Ace Surge**, **Lantern Flare** and **streak** bonuses.
- Three Keepers, each sharper than the last: Pip probes loosely, Sable wins tricks cheaply, Nyx hoards trump and slams Aces. Clear all three to become Grand Champion; lose all your HP and the lantern goes dark.
- Best score persists in `localStorage`. The table scales to any window.

## What is inside

- **A complete duel:** title screen with a sample fan, a readable table (your hand face-up, the Keeper's backs fanned, trump panel, both HP bars, score and streak), round-clear, champion win and lantern-dark loss screens, instant Play Again.
- **Cards you can read at thumbnail size:** big corner ranks, suit emblems told apart by colour *and* shape — flame, droplet, leaf, bolt, lantern — and a suit name band on every card.
- **An opponent you can read and counter:** the Keeper leads with intent, answers with the cheapest winning card, trumps only when a trick is worth it, and dumps junk when beaten. The live preview badge tells you exactly what your answer will do before you commit.
- **Feel:** cards slide and flip onto the felt, the winning card glows with a ring burst and confetti, score and damage popups fly, the screen shakes when you are hurt, and every swish, flip and sting is procedural Web Audio with a mute toggle. Nothing loads from the network.

## Source layout

| File | One job |
|---|---|
| `game/src/config.js` | Suits, palette, Keepers, table geometry |
| `game/src/cards.js` | Deck, trick rules, damage maths, Keeper AI |
| `game/src/audio.js` | Procedural Web Audio SFX, mute |
| `game/src/fx.js` | Particles, popups, rings, screen shake |
| `game/src/game.js` | Match state and turn flow |
| `game/src/render.js` | Felt table, card painter, HUD, screens |
| `game/src/shots.js` | Deterministic staged scenes for screenshots |
| `game/src/main.js` | Canvas setup, mouse/touch/keyboard input, loop |

## Screenshots

The four screenshots in `screenshots/` are real renders of the game's own code, staged through `?shot=cover|title|win|lose` (see `shots.json`): the cover catches your Ace of Tide beating the Keeper's King mid-duel with streak and damage popups flying; then the title screen, the Grand Champion win, and the lantern-dark loss.

## License

MIT — see [LICENSE](LICENSE).
