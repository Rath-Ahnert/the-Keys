# The Keys - variant analysis

2000 self-play games per variant, search width K=5; probes 400 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| small-3 | neural (gen 24) | 75.3% | 24.7% | 0.0% | 2.9 / 3 | 90.6% | 76.7% / 23.3% | 81.0% | 84.9% | 5 |

## small-3

7x7 board, orders 1-4, three ships a side (1 capital + 2 pinnaces). Agent: neural (gen 24).

- **Seat bias: Yellow wins 75.3% vs Purple 24.7% (z = 22.6).**
- **Blitz: 90.6% of games are over by round 3 (median 3).**
- **Little bluffing: 84.9% of order choices have a single clearly best pair.**
- **Initiative decides: the winner resolved first in the final round 81.0% of the time.**
- **Mixing barely matters: never-bluffing 'pure' play scores 48.6%.**

- Game length: R2: 19.0%, R3: 71.7%, R4: 9.3%, R5: 0.1%
- Ties in initiative: 82.5% of rounds. Same ship used for both orders: 32.6% of player-rounds.
- Order picks : 30.8%, 28.2%, 20.9%, 20.1%
- Winning order : 14.6%, 70.5%, 4.2%, 10.7%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (97.5%), 1+4 (1.6%), 1+3 (0.9%), 2+4 (0.0%)
- Winning ship: Sloop 61.8%, Frigate 0.0%, Pinnace 38.3%. Moves by ship: 37.5% / 0.0% / 62.5%.
- Captures per game 2.74 (Sloop/Frigate/Pinnace share 12.1% / 0.0% / 87.9%). Equilibrium mix entropy 0.18 bits.
- Starting with a ship on own treasure: 88.2% of setups, win rate 48.9%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 7.2% | 14.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 5.8% | 11.1% | Only values sinking ships (material); ignores both treasures. |
| turtle | 6.0% | 10.1% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 17.1% | 14.0% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 48.6% | 71.5% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
