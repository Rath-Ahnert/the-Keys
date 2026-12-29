# The Keys - variant analysis

400 self-play games per variant, search width K=5; probes 120 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| standard | heuristic | 60.8% | 39.3% | 0.0% | 3.2 / 3 | 63.2% | 73.0% / 27.0% | 83.3% | 27.5% | 4 |
| second-double | heuristic | 63.5% | 36.5% | 0.0% | 3.4 / 3 | 55.3% | 67.5% / 32.5% | 67.5% | 31.3% | 4 |
| second-double+alt | heuristic | 51.7% | 48.3% | 0.0% | 3.3 / 3 | 60.8% | 68.8% / 31.3% | 65.5% | 32.6% | 3 |
| small-3 | heuristic | 53.0% | 47.0% | 0.0% | 2.2 / 2 | 99.5% | 43.5% / 56.5% | 90.8% | 76.0% | 8 |
| small-4 | heuristic | 62.3% | 37.8% | 0.0% | 2.2 / 2 | 99.0% | 28.5% / 71.5% | 90.8% | 75.5% | 8 |
| small-3-fullhand | heuristic | 72.0% | 28.0% | 0.0% | 2.2 / 2 | 98.8% | 47.8% / 52.3% | 77.3% | 55.9% | 3 |
| small-3+alt | heuristic | 24.5% | 75.5% | 0.0% | 2.2 / 2 | 99.8% | 46.0% / 54.0% | 88.0% | 55.8% | 7 |

## standard

Rules 1.0.2 as written (ties: Yellow first). Agent: heuristic.

- **Seat bias: Yellow wins 60.8% vs Purple 39.3% (z = 4.3).**
- **Blitz: 63.2% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 83.3% of the time.**
- **Simple strategy holds up: 'rush' scores 56.0% against the strong agent.**

- Game length: R2: 28.7%, R3: 34.5%, R4: 26.3%, R5: 8.0%, R6: 2.3%, R7: 0.3%
- Ties in initiative: 21.2% of rounds. Same ship used for both orders: 40.6% of player-rounds.
- Order picks : 17.8%, 15.9%, 14.5%, 11.7%, 12.4%, 13.2%, 14.5%
- Winning order : 22.8%, 25.8%, 22.5%, 15.3%, 8.5%, 3.5%, 1.8%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (49.1%), 5+7 (18.8%), 3+7 (7.0%), 5+6 (6.1%), 3+5 (5.8%), 4+5 (5.1%)
- Winning ship: Sloop 28.5%, Frigate 22.8%, Pinnace 48.8%. Moves by ship: 28.5% / 24.4% / 47.1%.
- Captures per game 2.74 (Sloop/Frigate/Pinnace share 27.2% / 27.2% / 45.6%). Equilibrium mix entropy 0.91 bits.
- Starting with a ship on own treasure: 81.8% of setups, win rate 47.7%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 56.0% | 70.1% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 41.8% | 52.2% | Only values sinking ships (material); ignores both treasures. |
| turtle | 34.3% | 32.8% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 1.5% | 1.5% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 25.4% | 31.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 40.3% | 46.3% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## second-double

Order of play is first, second, second, first. Agent: heuristic.

- **Seat bias: Yellow wins 63.5% vs Purple 36.5% (z = 5.4).**
- **Blitz: 55.3% of games are over by round 3 (median 3).**
- **Simple strategy holds up: 'hunter' scores 45.5% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 47.8%.**

- Game length: R2: 25.8%, R3: 29.5%, R4: 31.5%, R5: 9.3%, R6: 4.0%
- Ties in initiative: 21.5% of rounds. Same ship used for both orders: 45.8% of player-rounds.
- Order picks : 16.6%, 16.3%, 14.6%, 11.8%, 14.5%, 11.5%, 14.7%
- Winning order : 19.3%, 33.8%, 13.5%, 13.3%, 5.0%, 8.8%, 6.5%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 5+7 (39.4%), 6+7 (15.5%), 3+5 (14.6%), 3+6 (5.4%), 5+6 (5.3%), 2+7 (4.6%)
- Winning ship: Sloop 23.8%, Frigate 20.0%, Pinnace 56.3%. Moves by ship: 22.7% / 20.1% / 57.2%.
- Captures per game 3.29 (Sloop/Frigate/Pinnace share 24.5% / 22.6% / 52.9%). Equilibrium mix entropy 0.90 bits.
- Starting with a ship on own treasure: 83.6% of setups, win rate 50.4%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 28.4% | 34.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 45.5% | 53.7% | Only values sinking ships (material); ignores both treasures. |
| turtle | 37.3% | 43.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 11.2% | 13.4% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 17.9% | 16.4% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 47.8% | 53.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## second-double+alt

First, second, second, first; and ties alternate. Agent: heuristic.

- **Blitz: 60.8% of games are over by round 3 (median 3).**
- **Simple strategy holds up: 'hunter' scores 52.2% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 47.0%.**

- Game length: R2: 25.5%, R3: 35.3%, R4: 28.0%, R5: 8.5%, R6: 2.8%
- Ties in initiative: 22.1% of rounds. Same ship used for both orders: 46.6% of player-rounds.
- Order picks : 16.8%, 16.2%, 14.4%, 11.6%, 15.0%, 11.6%, 14.5%
- Winning order : 16.0%, 29.0%, 15.8%, 13.5%, 7.8%, 10.8%, 7.2%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 5+7 (36.8%), 3+5 (17.1%), 6+7 (15.8%), 5+6 (5.1%), 2+7 (5.0%), 3+6 (4.6%)
- Winning ship: Sloop 23.8%, Frigate 18.5%, Pinnace 57.8%. Moves by ship: 23.2% / 19.4% / 57.5%.
- Captures per game 3.23 (Sloop/Frigate/Pinnace share 22.9% / 22.0% / 55.1%). Equilibrium mix entropy 0.89 bits.
- Starting with a ship on own treasure: 82.0% of setups, win rate 49.1%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 35.1% | 41.8% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 52.2% | 61.2% | Only values sinking ships (material); ignores both treasures. |
| turtle | 36.6% | 44.8% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 7.5% | 9.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 15.7% | 11.9% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 47.0% | 53.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-3

7x7 board, orders 1-4, three ships a side (1 capital + 2 pinnaces). Agent: heuristic.

- **Blitz: 99.5% of games are over by round 3 (median 2).**
- **Little bluffing: 76.0% of order choices have a single clearly best pair.**
- **Initiative decides: the winner resolved first in the final round 90.8% of the time.**
- **Simple strategy holds up: 'rush' scores 73.1% against the strong agent.**
- **Simple strategy holds up: 'hunter' scores 47.0% against the strong agent.**
- **Simple strategy holds up: 'turtle' scores 59.0% against the strong agent.**
- **Simple strategy holds up: 'highinit' scores 73.1% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 77.6%.**

- Game length: R1: 0.3%, R2: 77.3%, R3: 22.0%, R4: 0.5%
- Ties in initiative: 33.8% of rounds. Same ship used for both orders: 25.9% of player-rounds.
- Order picks : 27.2%, 26.3%, 23.7%, 22.8%
- Winning order : 62.0%, 26.5%, 9.0%, 2.5%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (48.9%), 2+4 (20.9%), 1+4 (18.6%), 2+3 (6.8%), 1+3 (3.8%), 1+2 (1.1%)
- Winning ship: Sloop 61.5%, Frigate 0.0%, Pinnace 38.5%. Moves by ship: 56.8% / 0.0% / 43.2%.
- Captures per game 1.20 (Sloop/Frigate/Pinnace share 51.6% / 0.0% / 48.4%). Equilibrium mix entropy 0.20 bits.
- Starting with a ship on own treasure: 60.4% of setups, win rate 45.8%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 73.1% | 68.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 47.0% | 65.7% | Only values sinking ships (material); ignores both treasures. |
| turtle | 59.0% | 80.6% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 2.2% | 1.5% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 73.1% | 88.1% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 77.6% | 89.6% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-4

7x7 board, orders 1-4, four ships a side (1 capital + 3 pinnaces). Agent: heuristic.

- **Seat bias: Yellow wins 62.3% vs Purple 37.8% (z = 4.9).**
- **Blitz: 99.0% of games are over by round 3 (median 2).**
- **Little bluffing: 75.5% of order choices have a single clearly best pair.**
- **Initiative decides: the winner resolved first in the final round 90.8% of the time.**
- **Simple strategy holds up: 'rush' scores 64.2% against the strong agent.**
- **Simple strategy holds up: 'hunter' scores 45.5% against the strong agent.**
- **Simple strategy holds up: 'highinit' scores 70.1% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 70.9%.**

- Game length: R1: 0.3%, R2: 77.8%, R3: 21.0%, R4: 1.0%
- Ties in initiative: 45.3% of rounds. Same ship used for both orders: 20.5% of player-rounds.
- Order picks : 27.2%, 26.9%, 23.1%, 22.8%
- Winning order : 59.3%, 29.3%, 10.8%, 0.8%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (46.5%), 2+4 (27.8%), 1+4 (17.6%), 2+3 (4.1%), 1+3 (3.9%), 1+2 (0.1%)
- Winning ship: Sloop 40.0%, Frigate 0.0%, Pinnace 60.0%. Moves by ship: 47.5% / 0.0% / 52.5%.
- Captures per game 1.35 (Sloop/Frigate/Pinnace share 57.1% / 0.0% / 42.9%). Equilibrium mix entropy 0.21 bits.
- Starting with a ship on own treasure: 81.3% of setups, win rate 46.8%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 64.2% | 79.1% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 45.5% | 50.7% | Only values sinking ships (material); ignores both treasures. |
| turtle | 36.6% | 59.7% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 5.2% | 7.5% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 70.1% | 91.0% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 70.9% | 95.5% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-3-fullhand

small-3, but all four orders are available every round. Agent: heuristic.

- **Seat bias: Yellow wins 72.0% vs Purple 28.0% (z = 8.8).**
- **Blitz: 98.8% of games are over by round 3 (median 2).**
- **Initiative decides: the winner resolved first in the final round 77.3% of the time.**

- Game length: R2: 78.0%, R3: 20.8%, R4: 1.3%
- Ties in initiative: 46.5% of rounds. Same ship used for both orders: 22.1% of player-rounds.
- Order picks : 27.1%, 27.2%, 24.4%, 21.3%
- Winning order : 49.5%, 28.2%, 19.5%, 2.8%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (59.6%), 2+4 (22.5%), 2+3 (9.8%), 1+3 (4.1%), 1+4 (3.6%), 1+2 (0.4%)
- Winning ship: Sloop 54.0%, Frigate 0.0%, Pinnace 46.0%. Moves by ship: 42.0% / 0.0% / 58.0%.
- Captures per game 1.82 (Sloop/Frigate/Pinnace share 31.4% / 0.0% / 68.6%). Equilibrium mix entropy 0.43 bits.
- Starting with a ship on own treasure: 63.5% of setups, win rate 58.7%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 37.3% | 62.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 37.3% | 61.2% | Only values sinking ships (material); ignores both treasures. |
| turtle | 34.3% | 40.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 8.2% | 9.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 14.2% | 13.4% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 41.0% | 53.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## small-3+alt

small-3 with ties alternating. Agent: heuristic.

- **Seat bias: Yellow wins 24.5% vs Purple 75.5% (z = -10.2).**
- **Blitz: 99.8% of games are over by round 3 (median 2).**
- **Initiative decides: the winner resolved first in the final round 88.0% of the time.**
- **Simple strategy holds up: 'rush' scores 60.4% against the strong agent.**
- **Simple strategy holds up: 'turtle' scores 47.0% against the strong agent.**
- **Simple strategy holds up: 'highinit' scores 53.7% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 62.7%.**

- Game length: R1: 0.5%, R2: 82.3%, R3: 17.0%, R4: 0.3%
- Ties in initiative: 32.8% of rounds. Same ship used for both orders: 26.4% of player-rounds.
- Order picks : 26.8%, 26.2%, 23.7%, 23.3%
- Winning order : 68.3%, 19.5%, 7.0%, 5.3%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 3+4 (38.5%), 1+4 (22.9%), 2+4 (17.6%), 1+3 (10.5%), 2+3 (9.0%), 1+2 (1.5%)
- Winning ship: Sloop 61.3%, Frigate 0.0%, Pinnace 38.8%. Moves by ship: 59.1% / 0.0% / 40.9%.
- Captures per game 1.13 (Sloop/Frigate/Pinnace share 55.6% / 0.0% / 44.4%). Equilibrium mix entropy 0.41 bits.
- Starting with a ship on own treasure: 60.6% of setups, win rate 46.0%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 60.4% | 28.4% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 41.8% | 26.9% | Only values sinking ships (material); ignores both treasures. |
| turtle | 47.0% | 46.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 4.5% | 4.5% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 53.7% | 26.9% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 62.7% | 59.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
