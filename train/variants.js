/* Rules variants to compare. Each entry overrides fields of Keys.DEFAULT_VARIANT
 * (see src/engine.js for every switch, including replacement card sets via `cards`). */
'use strict';
module.exports = {
  'standard':        { desc: 'Rules 1.0.2 as written (ties: Yellow first)' },
  'tie-alternate':   { desc: 'Tie winner alternates each time a tie occurs', tieBreak: 'alternate' },
  'tie-prev-second': { desc: 'Ties go to whoever resolved second last round', tieBreak: 'prevSecond' },
  'tie-random':      { desc: 'Ties broken by coin flip', tieBreak: 'random' },
  'high-first':      { desc: 'Highest initiative sum resolves first', initiativeHigh: true },
  'one-order-per-piece': { desc: 'A piece may follow only one order per round', samePieceTwice: false },
  'one-order+alt':   { desc: 'One order per piece, and ties alternate', samePieceTwice: false, tieBreak: 'alternate' },
  'capital-treasure': { desc: 'Only Sloop/Frigate can take the treasure', pinnaceTreasure: false },
  'sink-either':     { desc: 'Sinking Sloop OR Frigate wins', sinkBoth: false },
  'optional-move':   { desc: 'An order may be discarded without moving', mustMove: false },
  'second-double':   { desc: 'Order of play is first, second, second, first', order: 'abba' },
  'second-double+alt': { desc: 'First, second, second, first; and ties alternate', order: 'abba', tieBreak: 'alternate' },
  'small-3':         { desc: '7x7 board, orders 1-4, three ships a side (1 capital + 2 pinnaces)', size: 7, numCards: 4, pieces: [1, 0, 1, 1, 0] },
  'small-4':         { desc: '7x7 board, orders 1-4, four ships a side (1 capital + 3 pinnaces)', size: 7, numCards: 4, pieces: [1, 0, 1, 1, 1] },
  'small-3-fullhand': { desc: 'small-3, but all four orders are available every round', size: 7, numCards: 4, pieces: [1, 0, 1, 1, 0], recover: 'always' },
  'small-3+alt':     { desc: 'small-3 with ties alternating', size: 7, numCards: 4, pieces: [1, 0, 1, 1, 0], tieBreak: 'alternate' },
};
