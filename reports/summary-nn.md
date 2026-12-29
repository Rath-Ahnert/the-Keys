# The Keys - variant analysis

600 self-play games per variant, search width K=5; probes 200 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| standard | neural (gen 24) | 60.5% | 39.5% | 0.0% | 3.1 / 3 | 72.2% | 87.3% / 12.7% | 90.2% | 27.1% | 5 |

## standard

Rules 1.0.2 as written (ties: Yellow first). Agent: neural (gen 24).

- **Seat bias: Yellow wins 60.5% vs Purple 39.5% (z = 5.1).**
- **Blitz: 72.2% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 90.2% of the time.**
- **One win condition dominates: treasure 87.3%, sinking 12.7%.**
- **Mixing barely matters: never-bluffing 'pure' play scores 49.1%.**

- Game length: R2: 28.0%, R3: 44.2%, R4: 17.5%, R5: 9.2%, R6: 1.2%
- Ties in initiative: 22.1% of rounds. Same ship used for both orders: 38.0% of player-rounds.
- Order picks (1-7): 15.4%, 15.4%, 14.5%, 11.9%, 13.0%, 14.7%, 15.1%
- Winning order (1-7): 19.7%, 52.3%, 17.5%, 6.0%, 2.8%, 0.5%, 1.2%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (50.3%), 5+6 (13.3%), 5+7 (13.0%), 4+7 (7.9%), 3+5 (7.1%), 3+7 (2.8%)
- Winning ship: Sloop 25.8%, Frigate 26.8%, Pinnace 47.3%. Moves by ship: 23.9% / 24.0% / 52.1%.
- Captures per game 2.17 (Sloop/Frigate/Pinnace share 29.2% / 29.1% / 41.7%). Equilibrium mix entropy 0.95 bits.
- Starting with a ship on own treasure: 80.6% of setups, win rate 48.3%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 25.2% | 39.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 19.2% | 31.8% | Only values sinking ships (material); ignores both treasures. |
| turtle | 12.6% | 19.6% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.9% | 0.9% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 17.3% | 18.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 49.1% | 61.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
