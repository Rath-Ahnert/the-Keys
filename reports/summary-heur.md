# The Keys - variant analysis

400 self-play games per variant, search width K=5; probes 120 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| standard | heuristic | 65.0% | 35.0% | 0.0% | 3.3 / 3 | 61.3% | 73.3% / 26.8% | 81.0% | 27.6% | 4 |
| tie-alternate | heuristic | 52.0% | 48.0% | 0.0% | 3.3 / 3 | 64.8% | 73.0% / 27.0% | 87.5% | 26.0% | 4 |
| tie-prev-second | heuristic | 48.5% | 51.5% | 0.0% | 3.3 / 3 | 65.3% | 74.0% / 26.0% | 89.3% | 25.3% | 4 |
| tie-random | heuristic | 52.8% | 47.3% | 0.0% | 3.3 / 3 | 60.8% | 69.5% / 30.5% | 84.8% | 36.1% | 4 |
| high-first | heuristic | 61.5% | 38.5% | 0.0% | 3.2 / 3 | 64.0% | 77.3% / 22.8% | 86.5% | 31.3% | 3 |
| one-order-per-piece | heuristic | 54.5% | 45.5% | 0.0% | 4.3 / 4 | 23.3% | 74.5% / 25.5% | 86.3% | 34.7% | 2 |
| one-order+alt | heuristic | 49.0% | 51.0% | 0.0% | 4.1 / 4 | 30.5% | 74.3% / 25.8% | 88.8% | 29.9% | 2 |
| capital-treasure | heuristic | 62.3% | 37.8% | 0.0% | 3.1 / 3 | 68.3% | 59.0% / 41.0% | 83.5% | 27.9% | 6 |
| sink-either | heuristic | 80.3% | 19.8% | 0.0% | 2.2 / 2 | 97.8% | 18.0% / 82.0% | 89.8% | 27.0% | 6 |
| optional-move | heuristic | 57.5% | 42.5% | 0.0% | 3.3 / 3 | 58.8% | 77.8% / 22.3% | 82.3% | 26.3% | 5 |

## standard

Rules 1.0.2 as written (ties: Yellow first). Agent: heuristic.

- **Seat bias: Yellow wins 65.0% vs Purple 35.0% (z = 6.0).**
- **Blitz: 61.3% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 81.0% of the time.**
- **Simple strategy holds up: 'rush' scores 60.8% against the strong agent.**

- Game length: R2: 26.5%, R3: 34.8%, R4: 26.3%, R5: 10.3%, R6: 2.3%
- Ties in initiative: 21.7% of rounds. Same ship used for both orders: 40.9% of player-rounds.
- Order picks (1-7): 18.3%, 16.1%, 14.4%, 11.6%, 12.3%, 13.0%, 14.3%
- Winning order (1-7): 21.8%, 28.5%, 20.5%, 15.0%, 9.5%, 2.3%, 2.5%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (47.6%), 5+7 (19.1%), 3+7 (8.1%), 5+6 (7.4%), 3+5 (6.1%), 4+5 (3.4%)
- Winning ship: Sloop 26.8%, Frigate 23.8%, Pinnace 49.5%. Moves by ship: 27.9% / 23.1% / 49.1%.
- Captures per game 2.76 (Sloop/Frigate/Pinnace share 28.4% / 26.1% / 45.5%). Equilibrium mix entropy 0.90 bits.
- Starting with a ship on own treasure: 80.9% of setups, win rate 48.4%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 60.8% | 73.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 35.8% | 46.7% | Only values sinking ships (material); ignores both treasures. |
| turtle | 35.8% | 38.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 2.5% | 5.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 23.3% | 33.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 46.7% | 58.3% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## tie-alternate

Tie winner alternates each time a tie occurs. Agent: heuristic.

- **Blitz: 64.8% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 87.5% of the time.**
- **Simple strategy holds up: 'rush' scores 62.5% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 48.3%.**

- Game length: R2: 20.5%, R3: 44.3%, R4: 23.5%, R5: 9.8%, R6: 2.0%
- Ties in initiative: 21.8% of rounds. Same ship used for both orders: 40.2% of player-rounds.
- Order picks (1-7): 17.4%, 16.2%, 14.8%, 11.6%, 12.7%, 12.8%, 14.6%
- Winning order (1-7): 21.5%, 29.3%, 19.0%, 15.0%, 10.3%, 2.8%, 2.3%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (42.3%), 5+7 (19.4%), 3+7 (10.6%), 5+6 (8.0%), 3+5 (7.0%), 4+7 (3.1%)
- Winning ship: Sloop 23.5%, Frigate 23.0%, Pinnace 53.5%. Moves by ship: 27.2% / 24.3% / 48.5%.
- Captures per game 2.83 (Sloop/Frigate/Pinnace share 29.0% / 24.3% / 46.6%). Equilibrium mix entropy 0.95 bits.
- Starting with a ship on own treasure: 80.4% of setups, win rate 49.1%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 62.5% | 66.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 34.2% | 40.0% | Only values sinking ships (material); ignores both treasures. |
| turtle | 33.3% | 35.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 2.5% | 3.3% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 18.3% | 16.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 48.3% | 46.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## tie-prev-second

Ties go to whoever resolved second last round. Agent: heuristic.

- **Blitz: 65.3% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 89.3% of the time.**
- **Simple strategy holds up: 'rush' scores 63.3% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 53.3%.**

- Game length: R2: 19.8%, R3: 45.5%, R4: 23.8%, R5: 9.0%, R6: 2.0%
- Ties in initiative: 24.6% of rounds. Same ship used for both orders: 39.9% of player-rounds.
- Order picks (1-7): 17.1%, 16.5%, 14.7%, 11.6%, 12.5%, 12.9%, 14.6%
- Winning order (1-7): 19.8%, 30.0%, 19.3%, 15.8%, 10.3%, 2.5%, 2.5%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (48.6%), 5+7 (15.8%), 3+7 (8.6%), 5+6 (8.1%), 3+5 (5.8%), 4+7 (3.9%)
- Winning ship: Sloop 26.3%, Frigate 17.3%, Pinnace 56.5%. Moves by ship: 27.7% / 23.1% / 49.2%.
- Captures per game 2.70 (Sloop/Frigate/Pinnace share 28.9% / 28.2% / 42.9%). Equilibrium mix entropy 0.94 bits.
- Starting with a ship on own treasure: 81.1% of setups, win rate 49.3%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 63.3% | 55.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 35.0% | 36.7% | Only values sinking ships (material); ignores both treasures. |
| turtle | 35.0% | 45.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 4.2% | 6.7% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 28.3% | 23.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 53.3% | 46.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## tie-random

Ties broken by coin flip. Agent: heuristic.

- **Blitz: 60.8% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 84.8% of the time.**
- **Simple strategy holds up: 'rush' scores 53.3% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 48.3%.**

- Game length: R2: 19.8%, R3: 41.0%, R4: 30.5%, R5: 7.2%, R6: 1.0%, R7: 0.5%
- Ties in initiative: 35.6% of rounds. Same ship used for both orders: 42.3% of player-rounds.
- Order picks (1-7): 18.3%, 16.2%, 14.2%, 11.6%, 12.0%, 13.5%, 14.1%
- Winning order (1-7): 19.0%, 29.0%, 16.3%, 15.0%, 12.5%, 5.0%, 3.3%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (55.1%), 5+7 (15.4%), 5+6 (8.0%), 3+7 (5.9%), 4+5 (4.9%), 3+5 (2.8%)
- Winning ship: Sloop 22.0%, Frigate 24.5%, Pinnace 53.5%. Moves by ship: 28.8% / 24.1% / 47.2%.
- Captures per game 2.73 (Sloop/Frigate/Pinnace share 29.3% / 26.6% / 44.1%). Equilibrium mix entropy 0.72 bits.
- Starting with a ship on own treasure: 81.3% of setups, win rate 49.1%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 53.3% | 56.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 42.5% | 43.3% | Only values sinking ships (material); ignores both treasures. |
| turtle | 34.2% | 36.7% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 4.2% | 5.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 17.5% | 16.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 48.3% | 50.0% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## high-first

Highest initiative sum resolves first. Agent: heuristic.

- **Seat bias: Yellow wins 61.5% vs Purple 38.5% (z = 4.6).**
- **Blitz: 64.0% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 86.5% of the time.**

- Game length: R2: 28.7%, R3: 35.3%, R4: 26.8%, R5: 8.3%, R6: 1.0%
- Ties in initiative: 20.2% of rounds. Same ship used for both orders: 35.0% of player-rounds.
- Order picks (1-7): 9.4%, 14.3%, 12.9%, 12.2%, 15.3%, 16.9%, 18.9%
- Winning order (1-7): 4.0%, 4.3%, 6.0%, 15.5%, 12.3%, 24.5%, 33.5%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 2+3 (21.1%), 1+2 (17.1%), 2+5 (16.5%), 3+5 (11.3%), 2+4 (8.8%), 3+7 (6.3%)
- Winning ship: Sloop 27.8%, Frigate 22.5%, Pinnace 49.8%. Moves by ship: 25.5% / 22.6% / 51.9%.
- Captures per game 2.52 (Sloop/Frigate/Pinnace share 24.4% / 24.2% / 51.4%). Equilibrium mix entropy 1.06 bits.
- Starting with a ship on own treasure: 81.1% of setups, win rate 51.0%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 31.7% | 40.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 28.3% | 40.0% | Only values sinking ships (material); ignores both treasures. |
| turtle | 33.3% | 35.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 22.5% | 20.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 5.0% | 5.0% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 35.8% | 46.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## one-order-per-piece

A piece may follow only one order per round. Agent: heuristic.

- **Initiative decides: the winner resolved first in the final round 86.3% of the time.**
- **Mixing barely matters: never-bluffing 'pure' play scores 50.0%.**

- Game length: R3: 23.3%, R4: 41.3%, R5: 25.3%, R6: 7.2%, R7: 2.5%, R8: 0.5%
- Ties in initiative: 18.1% of rounds. Same ship used for both orders: 0.0% of player-rounds.
- Order picks (1-7): 16.6%, 16.8%, 15.6%, 13.0%, 13.5%, 11.8%, 12.8%
- Winning order (1-7): 20.0%, 33.8%, 17.3%, 12.5%, 8.0%, 3.8%, 4.8%
- Unusable-order rate (1-7): 1.7%, 0.6%, 1.0%, 1.1%, 1.1%, 2.1%, 0.5%
- Round 1 pairs: 5+7 (31.6%), 3+7 (18.1%), 3+5 (12.9%), 2+5 (11.6%), 2+7 (9.5%), 2+3 (7.8%)
- Winning ship: Sloop 19.3%, Frigate 16.5%, Pinnace 64.3%. Moves by ship: 19.3% / 17.1% / 63.6%.
- Captures per game 3.92 (Sloop/Frigate/Pinnace share 17.3% / 16.3% / 66.4%). Equilibrium mix entropy 0.82 bits.
- Starting with a ship on own treasure: 82.0% of setups, win rate 48.8%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 34.2% | 40.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 16.7% | 25.0% | Only values sinking ships (material); ignores both treasures. |
| turtle | 34.2% | 35.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 13.3% | 13.3% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 28.3% | 33.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 50.0% | 56.7% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## one-order+alt

One order per piece, and ties alternate. Agent: heuristic.

- **Initiative decides: the winner resolved first in the final round 88.8% of the time.**
- **Mixing barely matters: never-bluffing 'pure' play scores 47.5%.**

- Game length: R3: 30.5%, R4: 37.5%, R5: 23.5%, R6: 7.5%, R7: 1.0%
- Ties in initiative: 15.3% of rounds. Same ship used for both orders: 0.0% of player-rounds.
- Order picks (1-7): 17.0%, 16.9%, 15.5%, 12.7%, 13.5%, 11.6%, 12.7%
- Winning order (1-7): 19.3%, 40.3%, 13.0%, 14.0%, 6.3%, 3.5%, 3.8%
- Unusable-order rate (1-7): 0.7%, 0.3%, 0.7%, 0.4%, 0.5%, 0.3%, 0.1%
- Round 1 pairs: 5+7 (23.5%), 3+7 (17.9%), 2+5 (13.9%), 2+7 (12.1%), 3+5 (11.5%), 2+3 (8.6%)
- Winning ship: Sloop 17.3%, Frigate 16.3%, Pinnace 66.5%. Moves by ship: 19.0% / 16.7% / 64.3%.
- Captures per game 3.50 (Sloop/Frigate/Pinnace share 19.2% / 17.0% / 63.8%). Equilibrium mix entropy 0.99 bits.
- Starting with a ship on own treasure: 81.3% of setups, win rate 49.2%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 35.0% | 30.0% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 17.5% | 20.0% | Only values sinking ships (material); ignores both treasures. |
| turtle | 34.2% | 38.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 13.3% | 13.3% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 26.7% | 28.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 47.5% | 50.0% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## capital-treasure

Only Sloop/Frigate can take the treasure. Agent: heuristic.

- **Seat bias: Yellow wins 62.3% vs Purple 37.8% (z = 4.9).**
- **Blitz: 68.3% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 83.5% of the time.**
- **Simple strategy holds up: 'rush' scores 47.5% against the strong agent.**
- **Simple strategy holds up: 'turtle' scores 45.8% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 50.0%.**

- Game length: R2: 31.3%, R3: 37.0%, R4: 25.3%, R5: 6.5%
- Ties in initiative: 22.3% of rounds. Same ship used for both orders: 41.2% of player-rounds.
- Order picks (1-7): 18.5%, 16.0%, 14.7%, 12.1%, 12.3%, 12.0%, 14.4%
- Winning order (1-7): 21.8%, 31.3%, 25.0%, 13.8%, 5.5%, 2.0%, 0.8%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (33.1%), 5+7 (21.8%), 4+5 (8.8%), 4+7 (8.4%), 3+7 (8.3%), 3+5 (6.3%)
- Winning ship: Sloop 42.5%, Frigate 36.3%, Pinnace 21.3%. Moves by ship: 40.1% / 35.2% / 24.7%.
- Captures per game 2.30 (Sloop/Frigate/Pinnace share 37.2% / 35.1% / 27.6%). Equilibrium mix entropy 0.98 bits.
- Starting with a ship on own treasure: 82.1% of setups, win rate 49.3%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 47.5% | 61.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 44.2% | 58.3% | Only values sinking ships (material); ignores both treasures. |
| turtle | 45.8% | 55.0% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.8% | 1.7% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 24.2% | 23.3% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 50.0% | 58.3% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## sink-either

Sinking Sloop OR Frigate wins. Agent: heuristic.

- **Seat bias: Yellow wins 80.3% vs Purple 19.8% (z = 12.1).**
- **Blitz: 97.8% of games are over by round 3 (median 2).**
- **Initiative decides: the winner resolved first in the final round 89.8% of the time.**
- **Order 4 is rarely picked (4.8%; even share is 14.3%).**
- **Simple strategy holds up: 'hunter' scores 47.5% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 55.0%.**

- Game length: R1: 0.5%, R2: 84.5%, R3: 12.8%, R4: 2.3%
- Ties in initiative: 39.7% of rounds. Same ship used for both orders: 34.4% of player-rounds.
- Order picks (1-7): 21.8%, 19.2%, 11.1%, 4.8%, 10.1%, 14.0%, 19.0%
- Winning order (1-7): 41.3%, 36.8%, 13.5%, 3.3%, 3.5%, 0.5%, 1.3%
- Unusable-order rate (1-7): 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (48.0%), 5+7 (15.3%), 3+7 (10.4%), 3+5 (7.4%), 5+6 (6.1%), 4+7 (3.5%)
- Winning ship: Sloop 27.8%, Frigate 22.8%, Pinnace 49.5%. Moves by ship: 35.5% / 24.8% / 39.7%.
- Captures per game 1.17 (Sloop/Frigate/Pinnace share 42.5% / 31.4% / 26.1%). Equilibrium mix entropy 0.91 bits.
- Starting with a ship on own treasure: 80.3% of setups, win rate 51.1%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 38.3% | 63.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 47.5% | 85.0% | Only values sinking ships (material); ignores both treasures. |
| turtle | 44.2% | 58.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 13.3% | 21.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 55.0% | 83.3% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## optional-move

An order may be discarded without moving. Agent: heuristic.

- **Seat bias: Yellow wins 57.5% vs Purple 42.5% (z = 3.0).**
- **Blitz: 58.8% of games are over by round 3 (median 3).**
- **Initiative decides: the winner resolved first in the final round 82.3% of the time.**
- **Simple strategy holds up: 'rush' scores 53.3% against the strong agent.**
- **Simple strategy holds up: 'hunter' scores 45.8% against the strong agent.**

- Game length: R2: 22.3%, R3: 36.5%, R4: 29.5%, R5: 9.8%, R6: 2.0%
- Ties in initiative: 20.4% of rounds. Same ship used for both orders: 39.2% of player-rounds.
- Order picks (1-7): 17.6%, 15.8%, 14.4%, 11.9%, 12.8%, 13.2%, 14.3%
- Winning order (1-7): 20.8%, 28.5%, 19.0%, 14.0%, 11.8%, 3.0%, 3.0%
- Unusable-order rate (1-7): 1.6%, 0.4%, 0.0%, 1.8%, 0.5%, 1.6%, 1.1%
- Round 1 pairs: 6+7 (48.6%), 5+7 (18.1%), 3+7 (8.0%), 5+6 (6.3%), 4+5 (4.5%), 4+7 (4.5%)
- Winning ship: Sloop 26.0%, Frigate 23.8%, Pinnace 50.2%. Moves by ship: 26.9% / 24.3% / 48.8%.
- Captures per game 2.80 (Sloop/Frigate/Pinnace share 27.5% / 26.4% / 46.1%). Equilibrium mix entropy 0.90 bits.
- Starting with a ship on own treasure: 79.6% of setups, win rate 49.8%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 53.3% | 66.7% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 45.8% | 56.7% | Only values sinking ships (material); ignores both treasures. |
| turtle | 27.5% | 31.7% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 2.5% | 5.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 27.5% | 36.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 46.7% | 60.0% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
