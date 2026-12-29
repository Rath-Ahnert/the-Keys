# The Keys - variant analysis

2000 self-play games per variant, search width K=5; probes 400 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| small-4 | neural (gen 6) | 57.6% | 42.4% | 0.0% | 3.0 / 3 | 80.2% | 71.6% / 28.4% | 68.2% | 84.3% | 3 |

## small-4

7x7 board, orders 1-4, four ships a side (1 capital + 3 pinnaces). Agent: neural (gen 6).

- **Seat bias: Yellow wins 57.6% vs Purple 42.4% (z = 6.8).**
- **Blitz: 80.2% of games are over by round 3 (median 3).**
- **Little bluffing: 84.3% of order choices have a single clearly best pair.**

- Game length: R2: 18.8%, R3: 61.4%, R4: 18.8%, R5: 1.1%
- Ties in initiative: 83.7% of rounds. Same ship used for both orders: 27.7% of player-rounds.
- Order picks : 28.8%, 28.8%, 21.5%, 20.9%
- Winning order : 19.0%, 65.0%, 10.3%, 5.7%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (99.9%), 1+4 (0.1%), 2+4 (0.0%)
- Winning ship: Sloop 31.8%, Frigate 0.0%, Pinnace 68.2%. Moves by ship: 20.5% / 0.0% / 79.5%.
- Captures per game 3.17 (Sloop/Frigate/Pinnace share 18.9% / 0.0% / 81.1%). Equilibrium mix entropy 0.19 bits.
- Starting with a ship on own treasure: 92.8% of setups, win rate 51.3%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 11.6% | 20.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 13.0% | 24.6% | Only values sinking ships (material); ignores both treasures. |
| turtle | 15.2% | 29.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.2% | 0.5% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 28.0% | 25.6% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 45.7% | 51.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
