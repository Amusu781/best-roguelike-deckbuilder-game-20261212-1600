# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Amusu781/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Amusu781/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Tideledger — Play a Card, Move the Tide: 3 acts, 3 bosses, 45 cards, 14 relics.** A complete original roguelike deckbuilder: you are the harbour ledger-keeper and the storm has come to collect. Every one of the 45 cards carries a tide value, and playing it moves the visible Tide dial through Ebb, Slack, Flow and Flood — your card bonuses and the collectors' telegraphed intents both change with the phase (Flood makes enemies hit +2, Ebb makes them hit −2), so sequencing your hand to land the tide where you want it *is* the plan. Climb a branching room map per act (battle / elite / rest / shop / event / treasure / boss), draft 1 of 3 cards after fights, spend gold in the shop, heal or upgrade at rest sites, and settle accounts with 15 storm-debt collectors, 3 act bosses and 14 working relics. Statuses include Block, Brine (poison), Vulnerable, Weak and Strength; draw/discard/exhaust piles, energy, card upgrades, seeded runs (`?seed=`), a win screen with endless mode and a lose screen with run stats are all in.

## Run it

No build step and no network: serve the `game/` folder with any static server and open it in desktop Chrome, e.g.

```sh
python3 -m http.server --directory game 8000
# then open http://localhost:8000/
```

Controls: click a card to play it (click an enemy to target when asked), or use keys **1–9** to play cards, **E** / **Space** to end the turn, **Esc** to cancel targeting and **M** to mute. Add `?seed=anyword` for a deterministic run.

---
<sub>Entered on [make.fun](https://make.fun/?ref=8a2dzbnc&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
