# Lantern Duel — build log

- Bounty: Make the best card game (best-card-game-20261218-0000), $100 pot, 50 places.
- Concept: original trick-taking duel vs three Lantern Keepers. Four element
  suits (Ember/Tide/Leaf/Spark, told apart by colour and shape), a trump suit
  per round, Wild Lantern specials, follow-suit rule with glowing legal cards,
  live BEATS/LOSES preview, damage from trick margin + Ace Surge / Lantern
  Flare / streak bonuses, HP bars, score + best in localStorage.
- AI: leads with intent, cheapest winning answer, trumps only for valuable
  tricks, dumps junk when beaten; skill rises per Keeper (0.35 / 0.65 / 0.92).
- 100% offline: Canvas art, procedural Web Audio SFX + mute, no external URLs.
- Play-test: Playwright/Chromium headless 1280x720 — 4 staged screenshots,
  live mouse play through full tricks including AI turns, keyboard, mute,
  round-clear -> next Keeper, champion win -> Play Again, loss -> retry,
  narrow viewport. Zero console errors.
- v2 revision: damage rebalanced (a first build could kill the player inside
  six tricks; round 1 now clears naturally), effect tags moved into the
  message pill instead of overlapping the played cards, corner lanterns no
  longer cover the Keeper name / trump panel, title how-to line fits its panel.
