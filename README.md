# The Keys

A phone version of *The Keys*, a two-player abstract strategy game.

- Game design: Damon Stone (playtest rules 1.0.2)
- Development: Rath
- Interface art: [UI Pack - Adventure](https://kenney.nl/assets/ui-pack-adventure) by Kenney, CC0 (in `assets/ui`)

Play it here: https://rath-ahnert.github.io/the-Keys/

I built this to playtest the game on a phone, and to check the rules for balance problems by
having the computer play itself a lot.

## Playing

Open the link above, or clone the repo and open `index.html`. There is no build step. If your
browser is fussy about local files, serve the folder with `python -m http.server`.

You can play the computer on Easy, Medium or Hard, or pass one phone between two players. The
New game sheet has switches for the rules variants I've been testing: who wins initiative ties,
one order per ship, whether pinnaces can take the treasure, sinking either capital ship, optional
moves, highest initiative first, a 1st-2nd-2nd-1st order of play, and a small 7x7 game with
orders 1-4.

## What's in here

- `src/engine.js` is the rules. The page and all the training code use the same file.
- `src/ai.js` is the computer opponent: evaluation, search, and the solver for picking orders.
- `src/ui.js` and `index.html` are the page.
- `train/` has the self-play training, the analysis script, the list of variants and a test.
- `weights/` has the trained networks and training logs.
- `reports/` has the analysis output, a `summary-*.md` per run plus the raw numbers as JSON.

## How the computer plays

Orders are picked in secret at the same time, so there isn't one best pair to play. It's a
guessing game, and the right answer is a mix. Each round the computer:

1. looks at every combination of its pair and yours, plays out the rest of the round for each
   one, and scores where it ends up;
2. treats that table as a zero-sum matrix game, solves it with regret matching, and picks its
   pair at random from the resulting mix;
3. once orders are revealed, searches the remaining moves of the round.

Positions are scored either by a hand-written evaluator or by a small neural network trained on
self-play games. It also checks exactly whether either side can force a win at the start of the
next round, which matters a lot in this game.

## Running things

    node train/test.js
    node train/train.js --variant standard --gens 24 --games 1500
    node train/export.js standard
    node train/analyze.js --variants all --agent heur --games 600
    node train/analyze.js --variants standard --agent nn --tag nn

`train.js --resume` carries on from the saved weights. To train a variant, pass its name from
`train/variants.js`. `analyze.js --agent auto` uses a variant's own network if it has one.

`node train/export.js small-3 small-4 second-double one-order-per-piece` writes
`weights/variants.js`, which is what gives Hard a trained network for those variants on the page.

Besides the on/off switches there are a few more variant settings (see `DEFAULT_VARIANT` in
`src/engine.js`): `size` for the board side, `numCards` to use only orders 1..n, `pieces` for
which ships exist, `order` (`abab` or `abba`) and `recover` (`cycle` or `always`). With an even
number of cards the hand runs out exactly and all the discards come back, so with four cards
every second round's orders are forced.

## Reading the reports

Each summary has one row per variant and a detail section. It flags seat bias, games that are
over by round 3, games that hit the round cap, order choices where one pair is clearly best,
initiative deciding the game, one win condition dominating, and orders that are almost never or
almost always picked. It also plays a handful of deliberately simple strategies (rush the
treasure, hunt ships, turtle, always lowest initiative, always highest, never mix, random)
against the strong player. If one of those holds its own, that's a sign the game has a
degenerate line.

## Rules readings

The rules leave a few things open. The engine assumes:

- A ship can't move onto a friendly ship. An order with no legal move is discarded unused.
  Otherwise an order has to be carried out.
- Starting layouts are chosen in secret and revealed together.
- Nothing special happens in the Open Sea row or in a player's territory.
- A ship sitting on its own treasure doesn't protect it.
- A game that reaches round 60 is a draw. The simulations need a stop and it almost never happens.
