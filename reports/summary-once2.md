# The Keys - variant analysis

600 self-play games per variant, search width K=5; probes 200 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| one-order-per-piece | heuristic | 68.0% | 32.0% | 0.0% | 4.0 / 4 | 35.3% | 84.7% / 15.3% | 92.3% | 33.6% | 3 |

## one-order-per-piece

A piece may follow only one order per round. Agent: heuristic.

- **Seat bias: Yellow wins 68.0% vs Purple 32.0% (z = 8.8).**
- **Initiative decides: the winner resolved first in the final round 92.3% of the time.**
- **Mixing barely matters: never-bluffing 'pure' play scores 54.7%.**

- Game length: R3: 35.3%, R4: 39.3%, R5: 19.0%, R6: 5.3%, R7: 0.8%, R8: 0.2%
- Ties in initiative: 19.7% of rounds. Same ship used for both orders: 0.0% of player-rounds.
- Order picks : 14.9%, 17.1%, 15.3%, 12.8%, 13.8%, 12.5%, 13.6%
- Winning order : 18.7%, 55.7%, 12.0%, 7.2%, 3.3%, 1.2%, 2.0%
- Unusable-order rate : 0.6%, 0.1%, 0.1%, 0.5%, 0.6%, 0.6%, 0.3%
- Round 1 pairs: 5+7 (31.3%), 3+7 (17.9%), 3+5 (14.0%), 2+5 (10.9%), 2+7 (9.9%), 2+3 (8.3%)
- Winning ship: Sloop 19.5%, Frigate 18.7%, Pinnace 61.8%. Moves by ship: 20.3% / 15.9% / 63.8%.
- Captures per game 3.44 (Sloop/Frigate/Pinnace share 15.6% / 14.9% / 69.5%). Equilibrium mix entropy 0.90 bits.
- Starting with a ship on own treasure: 82.2% of setups, win rate 50.6%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 22.9% | 34.6% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 33.2% | 50.5% | Only values sinking ships (material); ignores both treasures. |
| turtle | 39.7% | 56.1% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 3.7% | 1.9% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 18.7% | 26.2% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 54.7% | 70.1% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
