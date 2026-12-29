# The Keys - variant analysis

300 self-play games per variant, search width K=5; probes 40 games each.

| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |
|---|---|---|---|---|---|---|---|---|---|---|
| tie-alternate | heuristic | 50.3% | 49.7% | 0.0% | 2.5 / 2 | 90.7% | 93.7% / 6.3% | 99.0% | 27.0% | 4 |
| second-double+alt | heuristic | 72.7% | 27.3% | 0.0% | 2.7 / 3 | 88.3% | 89.0% / 11.0% | 72.7% | 26.8% | 4 |
| one-order+alt | heuristic | 47.7% | 52.3% | 0.0% | 4.0 / 4 | 33.0% | 87.3% / 12.7% | 88.7% | 32.7% | 4 |

## tie-alternate

Tie winner alternates each time a tie occurs. Agent: heuristic.

- **Blitz: 90.7% of games are over by round 3 (median 2).**
- **Initiative decides: the winner resolved first in the final round 99.0% of the time.**
- **One win condition dominates: treasure 93.7%, sinking 6.3%.**
- **Mixing barely matters: never-bluffing 'pure' play scores 50.0%.**

- Game length: R2: 61.3%, R3: 29.3%, R4: 7.3%, R5: 2.0%
- Ties in initiative: 26.9% of rounds. Same ship used for both orders: 43.6% of player-rounds.
- Order picks : 18.6%, 18.6%, 14.6%, 8.0%, 13.4%, 11.9%, 14.9%
- Winning order : 7.7%, 69.3%, 9.0%, 6.7%, 5.0%, 1.7%, 0.7%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 6+7 (35.5%), 3+5 (26.5%), 5+7 (15.2%), 3+7 (12.3%), 5+6 (5.2%), 4+7 (3.0%)
- Winning ship: Sloop 23.3%, Frigate 27.7%, Pinnace 49.0%. Moves by ship: 28.3% / 24.3% / 47.4%.
- Captures per game 1.45 (Sloop/Frigate/Pinnace share 21.7% / 18.7% / 59.7%). Equilibrium mix entropy 1.21 bits.
- Starting with a ship on own treasure: 82.8% of setups, win rate 49.9%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 38.9% | 44.4% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 40.7% | 48.1% | Only values sinking ships (material); ignores both treasures. |
| turtle | 42.6% | 59.3% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 0.0% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 25.9% | 3.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 50.0% | 59.3% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## second-double+alt

First, second, second, first; and ties alternate. Agent: heuristic.

- **Seat bias: Yellow wins 72.7% vs Purple 27.3% (z = 7.9).**
- **Blitz: 88.3% of games are over by round 3 (median 3).**
- **One win condition dominates: treasure 89.0%, sinking 11.0%.**
- **Simple strategy holds up: 'hunter' scores 50.0% against the strong agent.**

- Game length: R2: 45.7%, R3: 42.7%, R4: 9.3%, R5: 2.3%
- Ties in initiative: 16.6% of rounds. Same ship used for both orders: 45.6% of player-rounds.
- Order picks : 14.7%, 15.2%, 13.8%, 12.4%, 16.1%, 12.0%, 15.9%
- Winning order : 16.7%, 35.3%, 10.3%, 9.7%, 12.3%, 7.7%, 8.0%
- Unusable-order rate : 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%, 0.0%
- Round 1 pairs: 5+7 (20.0%), 3+5 (10.5%), 3+7 (10.5%), 6+7 (10.3%), 4+7 (9.8%), 5+6 (9.5%)
- Winning ship: Sloop 23.0%, Frigate 18.3%, Pinnace 58.7%. Moves by ship: 22.7% / 18.1% / 59.2%.
- Captures per game 2.36 (Sloop/Frigate/Pinnace share 22.0% / 19.7% / 58.3%). Equilibrium mix entropy 1.31 bits.
- Starting with a ship on own treasure: 82.2% of setups, win rate 48.9%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 35.2% | 59.3% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 50.0% | 74.1% | Only values sinking ships (material); ignores both treasures. |
| turtle | 31.5% | 55.6% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 14.8% | 18.5% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 35.2% | 40.7% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 40.7% | 63.0% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |

## one-order+alt

One order per piece, and ties alternate. Agent: heuristic.

- **Initiative decides: the winner resolved first in the final round 88.7% of the time.**
- **One win condition dominates: treasure 87.3%, sinking 12.7%.**
- **Simple strategy holds up: 'turtle' scores 46.3% against the strong agent.**
- **Mixing barely matters: never-bluffing 'pure' play scores 53.7%.**

- Game length: R3: 33.0%, R4: 41.0%, R5: 22.0%, R6: 3.7%, R7: 0.3%
- Ties in initiative: 17.6% of rounds. Same ship used for both orders: 0.0% of player-rounds.
- Order picks : 15.0%, 17.3%, 15.1%, 13.2%, 13.7%, 12.2%, 13.4%
- Winning order : 14.7%, 58.3%, 10.7%, 9.7%, 4.3%, 1.3%, 1.0%
- Unusable-order rate : 0.8%, 0.6%, 0.3%, 0.2%, 0.2%, 0.5%, 0.0%
- Round 1 pairs: 5+7 (23.5%), 3+7 (16.0%), 3+5 (14.2%), 2+5 (11.8%), 2+7 (10.8%), 2+3 (10.0%)
- Winning ship: Sloop 20.3%, Frigate 19.0%, Pinnace 60.7%. Moves by ship: 19.3% / 16.5% / 64.2%.
- Captures per game 3.49 (Sloop/Frigate/Pinnace share 15.1% / 14.8% / 70.1%). Equilibrium mix entropy 1.01 bits.
- Starting with a ship on own treasure: 82.3% of setups, win rate 50.6%.

| Probe strategy | Score vs strong agent | As Yellow | What it does |
|---|---|---|---|
| rush | 20.4% | 18.5% | Ignores defence: only values getting a piece to the enemy treasure. |
| hunter | 20.4% | 18.5% | Only values sinking ships (material); ignores both treasures. |
| turtle | 46.3% | 48.1% | Only values its own safety: material and keeping threats off its treasure and capital ships. |
| lowinit | 1.9% | 0.0% | Always plays its lowest-initiative pair (tries to go first every round). |
| highinit | 20.4% | 25.9% | Always plays its highest-initiative pair (always the long-range cards). |
| pure | 53.7% | 55.6% | Never mixes: always plays the single pair with the best average payoff. |
| random | 0.0% | 0.0% | Uniformly random legal play. |
