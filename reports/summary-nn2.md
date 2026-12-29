# The Keys - variant analysis

600 self-play games per variant, search width K=5; probes 200 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| standard | neural (gen 24) | 68.8% | 31.2% | 0.0% | 2.8 / 2 | 78.3% | 93.2% / 6.8% | 94.7% | 30.3% | 6 |

## standard

Rules 1.0.2 as written (ties: Yellow first). Agent: neural (gen 24).

- **Seat bias: Yellow wins 68.8% vs Purple 31.2% (z = 9.2).**
- **Blitz: 78.3% of games are over by round 3 (median 2).**
- **Initiative decides: the winner resolved first in the final round 94.7% of the time.**
- **One win condition dominates: treasure 93.2%, sinking 6.8%.**
- **Simple strategy holds up: 'turtle' scores 52.3% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 52.8%.**

- Game length: R2: 50.5%, R3: 27.8%, R4: 16.0%, R5: 4.7%, R6: 1.0%
- Ties in initiative: 26.8% of rounds. Same ship used for both orders: 38.0% of player-rounds.
- Order picks : 16.8%, 18.3%, 14.3%, 9.2%, 13.4%, 13.7%, 14.3%
- Winning order : 13.5%, 63.2%, 12.2%, 4.2%, 3.5%, 0.7%, 2.8%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (48.1%), 3+5 (19.4%), 5+7 (15.2%), 5+6 (6.8%), 4+5 (4.0%), 4+7 (3.2%)
- Winning ship: Sloop 24.3%, Frigate 22.7%, Pinnace 53.0%. Moves by ship: 24.3% / 20.7% / 55.0%.
- Captures per game 1.79 (Sloop/Frigate/Pinnace share 18.0% / 22.0% / 60.0%). Equilibrium mix entropy 0.93 bits.
- Starting with a ship on own treasure: 80.6% of setups, win rate 47.9%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 34.1% | 47.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 37.4% | 54.2% | Only values sinking ships (material); ignores both treasures. |
| turtle | 52.3% | 68.2% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 17.3% | 16.8% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 52.8% | 72.9% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
