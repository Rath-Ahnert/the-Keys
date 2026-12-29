# The Keys - variant analysis

600 self-play games per variant, search width K=5; probes 200 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| one-order-per-piece | neural (gen 20) | 84.8% | 15.2% | 0.0% | 3.7 / 3 | 54.5% | 85.5% / 14.5% | 91.7% | 48.1% | 5 |

## one-order-per-piece

A piece may follow only one order per round. Agent: neural (gen 20).

- **Seat bias: Yellow wins 84.8% vs Purple 15.2% (z = 17.1).**
- **Blitz: 54.5% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 91.7% of the time.**
- **One win condition dominates: treasure 85.5%, sinking 14.5%.**
- **Mixing barely matters: never-bluffing 'pure' play scores 48.6%.**

- Game length: R3: 54.5%, R4: 28.8%, R5: 13.5%, R6: 2.2%, R7: 0.8%, R8: 0.2%
- Ties in initiative: 24.2% of rounds. Same ship used for both orders: 0.0% of player-rounds.
- Order picks : 15.2%, 16.0%, 13.4%, 14.7%, 13.5%, 13.4%, 13.8%
- Winning order : 12.7%, 64.5%, 14.3%, 3.3%, 3.7%, 0.8%, 0.7%
- Unusable-order rate : 0.4%, 0.0%, 0.2%, 0.2%, 0.3%, 0.3%, 0.5%
- Round 1 pairs: 4+6 (41.6%), 4+5 (24.7%), 3+4 (12.3%), 3+5 (7.2%), 5+6 (7.0%), 3+6 (4.1%)
- Winning ship: Sloop 19.8%, Frigate 13.8%, Pinnace 66.3%. Moves by ship: 20.0% / 14.7% / 65.3%.
- Captures per game 2.98 (Sloop/Frigate/Pinnace share 16.9% / 18.0% / 65.2%). Equilibrium mix entropy 0.57 bits.
- Starting with a ship on own treasure: 80.7% of setups, win rate 48.9%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 10.7% | 21.5% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 17.3% | 33.6% | Only values sinking ships (material); ignores both treasures. |
| turtle | 26.6% | 47.7% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.5% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 11.2% | 21.5% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 48.6% | 82.2% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
