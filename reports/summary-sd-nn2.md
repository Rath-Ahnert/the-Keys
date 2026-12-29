# The Keys - variant analysis

400 self-play games per variant, search width K=5; probes 100 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| second-double | neural (gen 24) | 75.8% | 24.3% | 0.0% | 3.0 / 3 | 76.0% | 93.5% / 6.5% | 76.0% | 28.5% | 5 |

## second-double

Order of play is first, second, second, first. Agent: neural (gen 24).

- **Seat bias: Yellow wins 75.8% vs Purple 24.3% (z = 10.3).**
- **Blitz: 76.0% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 76.0% of the time.**
- **One win condition dominates: treasure 93.5%, sinking 6.5%.**
- **Mixing barely matters: never-bluffing 'pure' play scores 49.0%.**

- Game length: R2: 24.8%, R3: 51.2%, R4: 19.8%, R5: 3.5%, R6: 0.8%
- Ties in initiative: 15.9% of rounds. Same ship used for both orders: 39.0% of player-rounds.
- Order picks : 13.7%, 16.2%, 14.6%, 14.2%, 14.7%, 11.6%, 15.0%
- Winning order : 11.3%, 42.8%, 16.0%, 4.5%, 7.8%, 6.0%, 11.8%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 4+5 (19.8%), 5+7 (12.5%), 1+2 (10.3%), 2+3 (8.6%), 4+7 (8.5%), 3+5 (7.6%)
- Winning ship: Sloop 22.3%, Frigate 16.0%, Pinnace 61.8%. Moves by ship: 21.1% / 15.0% / 63.9%.
- Captures per game 2.73 (Sloop/Frigate/Pinnace share 18.3% / 17.7% / 64.0%). Equilibrium mix entropy 1.07 bits.
- Starting with a ship on own treasure: 74.5% of setups, win rate 50.3%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 37.0% | 70.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 42.0% | 70.0% | Only values sinking ships (material); ignores both treasures. |
| turtle | 31.0% | 52.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 5.0% | 6.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 35.0% | 54.0% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 49.0% | 80.0% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
