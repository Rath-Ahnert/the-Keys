# The Keys - variant analysis

1000 self-play games per variant, search width K=5; probes 200 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| small-3 | neural (gen 24) | 44.2% | 55.8% | 0.0% | 2.9 / 3 | 91.9% | 82.2% / 17.8% | 55.9% | 84.3% | 4 |
| small-4 | neural (gen 24) | 59.8% | 40.2% | 0.0% | 3.1 / 3 | 76.9% | 63.1% / 36.9% | 76.5% | 83.9% | 5 |
| small-3-fullhand | neural (gen 24) | 47.0% | 53.0% | 0.0% | 2.4 / 2 | 94.7% | 66.0% / 34.0% | 46.1% | 42.3% | 1 |
| small-3+alt | neural (gen 24) | 33.6% | 66.4% | 0.0% | 2.3 / 2 | 100.0% | 29.5% / 70.5% | 94.0% | 92.4% | 5 |

## small-3

7x7 board, orders 1-4, three ships a side (1 capital + 2 pinnaces). Agent: neural (gen 24).

- **Seat bias: Yellow wins 44.2% vs Purple 55.8% (z = -3.7).**
- **Blitz: 91.9% of games are over by round 3 (median 3).**
- **Little bluffing: 84.3% of order choices have a single clearly best pair.**
- **Mixing barely matters: never-bluffing 'pure' play scores 50.5%.**

- Game length: R2: 14.6%, R3: 77.3%, R4: 8.0%, R5: 0.1%
- Ties in initiative: 85.7% of rounds. Same ship used for both orders: 26.4% of player-rounds.
- Order picks : 29.7%, 28.1%, 22.7%, 19.4%
- Winning order : 18.0%, 54.2%, 26.8%, 1.0%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (100.0%), 2+4 (0.1%)
- Winning ship: Sloop 66.4%, Frigate 0.0%, Pinnace 33.6%. Moves by ship: 42.6% / 0.0% / 57.4%.
- Captures per game 2.78 (Sloop/Frigate/Pinnace share 7.6% / 0.0% / 92.4%). Equilibrium mix entropy 0.21 bits.
- Starting with a ship on own treasure: 89.2% of setups, win rate 52.0%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 10.7% | 10.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 18.7% | 24.3% | Only values sinking ships (material); ignores both treasures. |
| turtle | 25.2% | 31.8% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 29.4% | 9.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 50.5% | 48.6% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-4

7x7 board, orders 1-4, four ships a side (1 capital + 3 pinnaces). Agent: neural (gen 24).

- **Seat bias: Yellow wins 59.8% vs Purple 40.2% (z = 6.2).**
- **Blitz: 76.9% of games are over by round 3 (median 3).**
- **Little bluffing: 83.9% of order choices have a single clearly best pair.**
- **Initiative decides: the winner resolved first in the final round 76.5% of the time.**
- **Mixing barely matters: never-bluffing 'pure' play scores 51.4%.**

- Game length: R2: 17.1%, R3: 59.8%, R4: 20.6%, R5: 2.5%
- Ties in initiative: 82.3% of rounds. Same ship used for both orders: 27.6% of player-rounds.
- Order picks : 28.6%, 27.9%, 22.5%, 21.1%
- Winning order : 18.0%, 60.4%, 18.0%, 3.6%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (100.0%)
- Winning ship: Sloop 44.0%, Frigate 0.0%, Pinnace 56.0%. Moves by ship: 22.2% / 0.0% / 77.8%.
- Captures per game 3.62 (Sloop/Frigate/Pinnace share 16.6% / 0.0% / 83.4%). Equilibrium mix entropy 0.23 bits.
- Starting with a ship on own treasure: 96.1% of setups, win rate 50.8%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 16.4% | 15.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 23.4% | 30.8% | Only values sinking ships (material); ignores both treasures. |
| turtle | 19.2% | 24.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 19.2% | 15.0% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 51.4% | 62.6% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-3-fullhand

small-3, but all four orders are available every round. Agent: neural (gen 24).

- **Blitz: 94.7% of games are over by round 3 (median 2).**

- Game length: R2: 62.4%, R3: 32.3%, R4: 5.2%, R5: 0.1%
- Ties in initiative: 42.1% of rounds. Same ship used for both orders: 34.1% of player-rounds.
- Order picks : 26.2%, 28.9%, 24.0%, 20.9%
- Winning order : 24.6%, 44.7%, 22.3%, 8.4%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (49.6%), 2+4 (27.0%), 1+3 (8.5%), 2+3 (8.2%), 1+4 (5.0%), 1+2 (1.8%)
- Winning ship: Sloop 38.9%, Frigate 0.0%, Pinnace 61.1%. Moves by ship: 36.7% / 0.0% / 63.3%.
- Captures per game 2.14 (Sloop/Frigate/Pinnace share 17.8% / 0.0% / 82.2%). Equilibrium mix entropy 0.61 bits.
- Starting with a ship on own treasure: 83.9% of setups, win rate 49.7%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 14.0% | 22.4% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 22.9% | 34.6% | Only values sinking ships (material); ignores both treasures. |
| turtle | 19.2% | 26.2% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 8.9% | 15.9% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 13.1% | 3.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 45.3% | 40.2% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-3+alt

small-3 with ties alternating. Agent: neural (gen 24).

- **Seat bias: Yellow wins 33.6% vs Purple 66.4% (z = -10.4).**
- **Blitz: 100.0% of games are over by round 3 (median 2).**
- **Little bluffing: 92.4% of order choices have a single clearly best pair.**
- **Initiative decides: the winner resolved first in the final round 94.0% of the time.**
- **Mixing barely matters: never-bluffing 'pure' play scores 54.2%.**

- Game length: R2: 66.5%, R3: 33.5%
- Ties in initiative: 93.0% of rounds. Same ship used for both orders: 10.3% of player-rounds.
- Order picks : 28.4%, 26.5%, 23.3%, 21.9%
- Winning order : 10.1%, 86.2%, 0.0%, 3.7%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (99.9%), 2+4 (0.1%), 1+2 (0.1%)
- Winning ship: Sloop 86.8%, Frigate 0.0%, Pinnace 13.2%. Moves by ship: 33.4% / 0.0% / 66.6%.
- Captures per game 3.56 (Sloop/Frigate/Pinnace share 19.9% / 0.0% / 80.1%). Equilibrium mix entropy 0.08 bits.
- Starting with a ship on own treasure: 84.6% of setups, win rate 50.5%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 0.9% | 1.9% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 0.9% | 0.9% | Only values sinking ships (material); ignores both treasures. |
| turtle | 2.3% | 1.9% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 39.7% | 8.4% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 54.2% | 37.4% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
