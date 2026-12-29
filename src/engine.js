/* Rules engine. Shared by the page and the Node training/analysis scripts.
 *
 * Board: 9x9, square = row*9 + col. Row 0 is Purple's back row, row 8 is Yellow's.
 * Players: 0 = Yellow, 1 = Purple.
 * Pieces: index 0..4 Yellow, 5..9 Purple. Within a side: 0 Sloop, 1 Frigate, 2..4 Pinnace.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Keys = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const N = 9, NSQ = 81, NCARDS = 7, ALL = 127;
  const TREASURE = [8 * 9 + 4, 4];                       // [yellow's, purple's]
  const HOME = [[66, 67, 68, 75, 76, 77], [3, 4, 5, 12, 13, 14]];
  const PASS_TO = 127;

  function sym(list) {                                    // all sign combinations
    const out = [], seen = new Set();
    for (const [a, b] of list) for (const sa of [1, -1]) for (const sb of [1, -1]) {
      const k = (a * sa) + ',' + (b * sb);
      if (!seen.has(k)) { seen.add(k); out.push([a * sa, b * sb]); }
    }
    return out;
  }
  // Order cards as printed in rules 1.0.2. Offsets are [dRow, dCol]; all are symmetric.
  const DEFAULT_CARDS = [
    { init: 1, name: 'Drift',   offs: sym([[1, 0], [0, 1], [1, 1]]) },
    { init: 2, name: 'Tack',    offs: sym([[1, 1], [2, 2], [3, 3]]) },
    { init: 3, name: 'Run',     offs: sym([[1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3]]) },
    { init: 4, name: 'Jibe',    offs: sym([[1, 2], [2, 1]]) },
    { init: 5, name: 'Reach',   offs: sym([[1, 3], [3, 1]]) },
    { init: 6, name: 'Weave',   offs: sym([[1, 2], [2, 1], [1, 0], [0, 1]]) },
    { init: 7, name: 'Gale',    offs: sym([[2, 3], [3, 2]]) },
  ];

  const DEFAULT_VARIANT = {
    name: 'standard',
    tieBreak: 'yellow',      // yellow | purple | alternate | prevSecond | random
    initiativeHigh: false,   // true: highest initiative sum goes first
    sinkBoth: true,          // true: must sink Sloop AND Frigate; false: either one wins
    mustMove: true,          // false: a player may discard an order without moving
    samePieceTwice: true,    // false: a piece may follow only one order per round
    pinnaceTreasure: true,   // false: only Sloop/Frigate may enter the enemy treasure square
    maxRounds: 60,           // round cap -> draw (not in the rules; needed for simulation)
    cards: null,             // optional replacement card set (same shape as DEFAULT_CARDS)
    numCards: 7,             // use only the first n order cards
    size: 9,                 // board is size x size (odd); bays and treasure stay centred
    pieces: [1, 1, 1, 1, 1], // which ships each side has: [Sloop, Frigate, Pinnace, Pinnace, Pinnace]
    order: 'abab',           // abab: first, second, first, second.  abba: first, second, second, first
    recover: 'cycle',        // cycle: discards return when the hand runs out.  always: full hand every round
  };

  const POP = new Uint8Array(128);
  for (let i = 1; i < 128; i++) POP[i] = POP[i >> 1] + (i & 1);
  const bitsOf = m => { const o = []; for (let c = 0; c < NCARDS; c++) if (m >> c & 1) o.push(c); return o; };

  function makeRules(variant) {
    const v = Object.assign({}, DEFAULT_VARIANT, variant || {});
    const cards = (v.cards || DEFAULT_CARDS).slice(0, v.numCards);
    const N = v.size, NSQ = N * N, NCARDS = cards.length, ALL = (1 << NCARDS) - 1, mid = (N - 1) >> 1;
    const TREASURE = [(N - 1) * N + mid, mid];
    const HOME = [[], []];
    for (const r of [N - 2, N - 1]) for (let c = mid - 1; c <= mid + 1; c++) HOME[0].push(r * N + c);
    for (const r of [0, 1]) for (let c = mid - 1; c <= mid + 1; c++) HOME[1].push(r * N + c);
    const R = { v, cards, N, NSQ, NCARDS, ALL, TREASURE, HOME, PASS_TO, POP, bitsOf };
    R.turnSeq = v.order === 'abba' ? [0, 1, 1, 0] : [0, 1, 0, 1];   // 0 = first player, 1 = second
    R.init = cards.map(c => c.init);
    R.sum = new Int16Array(128);
    for (let m = 0; m < 128; m++) for (const c of bitsOf(m)) if (c < NCARDS) R.sum[m] += R.init[c];
    // targets[card][sq] -> Int8Array of destination squares
    R.targets = cards.map(c => {
      const per = [];
      for (let s = 0; s < NSQ; s++) {
        const r = (s / N) | 0, f = s % N, t = [];
        for (const [dr, dc] of c.offs) {
          const rr = r + dr, cc = f + dc;
          if (rr >= 0 && rr < N && cc >= 0 && cc < N) t.push(rr * N + cc);
        }
        per.push(Int8Array.from(t));
      }
      return per;
    });
    // hit[card][from*NSQ+to]
    R.hit = R.targets.map(per => {
      const h = new Uint8Array(NSQ * NSQ);
      for (let s = 0; s < NSQ; s++) for (const t of per[s]) h[s * NSQ + t] = 1;
      return h;
    });
    // reach2[pairMask][from*81+to]: one piece can get from->to this round holding that pair
    R.reach2 = new Array(128).fill(null);
    for (let a = 0; a < NCARDS; a++) for (let b = a + 1; b < NCARDS; b++) {
      const h = new Uint8Array(NSQ * NSQ);
      for (let s = 0; s < NSQ; s++) {
        for (const [x, y] of [[a, b], [b, a]]) for (const t of R.targets[x][s]) {
          h[s * NSQ + t] = 1;
          if (v.samePieceTwice) for (const u of R.targets[y][t]) h[s * NSQ + u] = 1;
        }
      }
      R.reach2[(1 << a) | (1 << b)] = h;
    }
    // Selections available at the start of a round given the hand (discard = complement).
    R.pairsOfHand = [];
    for (let m = 0; m < 128; m++) {
      // an empty hand means every discard comes back (only happens with an even number of cards)
      const out = [], bs = bitsOf((m & ALL) || ALL);
      if (m & ~ALL) { R.pairsOfHand.push(out); continue; }
      if (bs.length >= 2) {
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) out.push((1 << bs[i]) | (1 << bs[j]));
      } else if (bs.length === 1) {
        for (const c of bitsOf(ALL ^ m)) out.push(m | (1 << c));   // forced card + one recovered card
      }
      R.pairsOfHand.push(out);
    }
    // Lowest / highest initiative total a hand can produce (used to tell who can be sure of going first).
    R.minSum = new Int16Array(128); R.maxSum = new Int16Array(128);
    for (let m = 0; m < 128; m++) {
      let lo = 999, hi = -1;
      for (const q of R.pairsOfHand[m]) { if (R.sum[q] < lo) lo = R.sum[q]; if (R.sum[q] > hi) hi = R.sum[q]; }
      R.minSum[m] = lo; R.maxSum[m] = hi;
    }
    // All legal setups for a side: [sloopSq, frigateSq, p, p, p]; -1 = that ship is not in the game.
    // Pinnaces are interchangeable, so their squares are kept in increasing order.
    R.setups = [0, 1].map(p => {
      const out = [], H = HOME[p], cur = [-1, -1, -1, -1, -1];
      (function rec(i) {
        if (i === 5) { out.push(cur.slice()); return; }
        if (!v.pieces[i]) { cur[i] = -1; rec(i + 1); return; }
        for (const sq of H) {
          if (cur.indexOf(sq) >= 0 && cur.indexOf(sq) < i) continue;
          if (i > 2 && v.pieces[i - 1] && sq < cur[i - 1]) continue;
          cur[i] = sq; rec(i + 1);
        }
        cur[i] = -1;
      })(0);
      return out;
    });
    return R;
  }

  const encMove = (card, piece, to) => (card << 11) | (piece << 7) | to;
  const mCard = m => m >> 11, mPiece = m => (m >> 7) & 15, mTo = m => m & 127;
  const isPass = m => (m & 127) === PASS_TO;

  class State {
    constructor(R, rng) {
      this.R = R; this.rng = rng || Math.random;
      this.pos = new Int8Array(10).fill(-1);
      this.board = new Int8Array(R.NSQ).fill(-1);
      this.hand = [R.ALL, R.ALL]; this.disc = [0, 0];
      this.sel = [0, 0];           // cards still to resolve this round
      this.picked = [0, 0];        // cards chosen this round (for display)
      this.faceup = [0, 0];        // forced last card, shown face up during selection
      this.lastPiece = [-1, -1];
      this.phase = 'setup';        // setup | select | resolve | over
      this.round = 0; this.first = 0; this.step = 0; this.turn = -1;
      this.winner = -1;            // -1 none, 0, 1, 2 = draw (round cap)
      this.winType = null;         // 'treasure' | 'sink' | 'cap'
      this.tieOwner = R.v.tieBreak === 'purple' ? 1 : 0;
      this.wasTie = false; this.lastMove = null; this.ready = [false, false];
    }
    clone() {
      const s = new State(this.R, this.rng);
      s.pos.set(this.pos); s.board.set(this.board);
      s.hand = this.hand.slice(); s.disc = this.disc.slice(); s.sel = this.sel.slice();
      s.picked = this.picked.slice(); s.faceup = this.faceup.slice(); s.lastPiece = this.lastPiece.slice();
      s.phase = this.phase; s.round = this.round; s.first = this.first; s.step = this.step; s.turn = this.turn;
      s.winner = this.winner; s.winType = this.winType; s.tieOwner = this.tieOwner; s.wasTie = this.wasTie;
      s.lastMove = this.lastMove; s.ready = this.ready.slice();
      return s;
    }
    toJSON() {
      return { v: this.R.v, pos: Array.from(this.pos), hand: this.hand, disc: this.disc, sel: this.sel, picked: this.picked,
        faceup: this.faceup, lastPiece: this.lastPiece, phase: this.phase, round: this.round, first: this.first, step: this.step,
        turn: this.turn, winner: this.winner, winType: this.winType, tieOwner: this.tieOwner, wasTie: this.wasTie,
        lastMove: this.lastMove, ready: this.ready };
    }
    static fromJSON(j, rng) {
      const s = new State(makeRules(j.v), rng);
      s.pos.set(j.pos); for (let i = 0; i < 10; i++) if (j.pos[i] >= 0) s.board[j.pos[i]] = i;
      for (const k of ['hand', 'disc', 'sel', 'picked', 'faceup', 'lastPiece', 'ready']) s[k] = j[k].slice();
      for (const k of ['phase', 'round', 'first', 'step', 'turn', 'winner', 'winType', 'tieOwner', 'wasTie', 'lastMove']) s[k] = j[k];
      return s;
    }
    // ---- setup
    setup(p, layout) {
      for (let i = 0; i < 5; i++) {
        const idx = p * 5 + i;
        if (this.pos[idx] >= 0) this.board[this.pos[idx]] = -1;
      }
      for (let i = 0; i < 5; i++) { this.pos[p * 5 + i] = layout[i]; if (layout[i] >= 0) this.board[layout[i]] = p * 5 + i; }
      this.ready[p] = true;
      if (this.ready[0] && this.ready[1]) this.startRound();
    }
    startRound() {
      this.round++;
      if (this.round > this.R.v.maxRounds) { this.winner = 2; this.winType = 'cap'; this.phase = 'over'; this.turn = -1; return; }
      this.phase = 'select'; this.sel = [0, 0]; this.picked = [0, 0]; this.turn = -1; this.step = 0;
      this.lastPiece = [-1, -1];
      for (let p = 0; p < 2; p++) this.faceup[p] = POP[this.hand[p]] === 1 ? this.hand[p] : 0;
    }
    // ---- select
    selections(p) { return this.R.pairsOfHand[this.hand[p]]; }
    // Hand bookkeeping when a selection is committed.
    commit(p, mask) {
      if (this.R.v.recover === 'always') { /* the full hand is available every round */ }
      else if (POP[this.hand[p]] === 1) { this.hand[p] = (this.hand[p] | this.disc[p]) & ~mask; this.disc[p] = 0; }
      else if (this.hand[p] === 0) { this.hand[p] = this.R.ALL & ~mask; this.disc[p] = 0; }
      else this.hand[p] &= ~mask;
      this.sel[p] = mask; this.picked[p] = mask;
    }
    // Who resolves first for these two selections. Returns 0/1, or -1 for a coin flip.
    firstFor(m0, m1) {
      const R = this.R, s0 = R.sum[m0], s1 = R.sum[m1];
      if (s0 !== s1) return (s0 < s1) !== R.v.initiativeHigh ? 0 : 1;
      switch (R.v.tieBreak) {
        case 'purple': return 1;
        case 'alternate': case 'prevSecond': return this.tieOwner;
        case 'random': return -1;
        default: return 0;
      }
    }
    select(m0, m1) {
      let f = this.firstFor(m0, m1);
      this.wasTie = this.R.sum[m0] === this.R.sum[m1];
      if (f < 0) f = this.rng() < 0.5 ? 0 : 1;
      if (this.wasTie && this.R.v.tieBreak === 'alternate') this.tieOwner = 1 - this.tieOwner;
      this.commit(0, m0); this.commit(1, m1);
      this.first = f; this.turn = f; this.step = 0; this.phase = 'resolve';
    }
    // ---- resolve
    moves(out) {
      const R = this.R, p = this.turn, o = 1 - p, base = p * 5, res = out || [];
      res.length = 0;
      const oppT = R.TREASURE[o];
      for (let c = 0; c < R.NCARDS; c++) {
        if (!(this.sel[p] >> c & 1)) continue;
        let any = false;
        for (let i = base; i < base + 5; i++) {
          const from = this.pos[i];
          if (from < 0) continue;
          if (!R.v.samePieceTwice && this.lastPiece[p] === i) continue;
          const ts = R.targets[c][from];
          for (let k = 0; k < ts.length; k++) {
            const t = ts[k], b = this.board[t];
            if (b >= 0 && ((b >= 5) === (p === 1))) continue;           // own piece
            if (t === oppT && !R.v.pinnaceTreasure && (i % 5) >= 2) continue;
            res.push(encMove(c, i, t)); any = true;
          }
        }
        if (!any || !R.v.mustMove) res.push(encMove(c, 15, PASS_TO));
      }
      return res;
    }
    alive(i) { return this.pos[i] >= 0; }
    play(m) {
      const p = this.turn, o = 1 - p, c = mCard(m);
      this.sel[p] &= ~(1 << c); this.disc[p] |= 1 << c;
      if (isPass(m)) {
        this.lastMove = { p, card: c, pass: true };
      } else {
        const i = mPiece(m), to = mTo(m), from = this.pos[i], cap = this.board[to];
        if (cap >= 0) this.pos[cap] = -1;
        this.board[from] = -1; this.board[to] = i; this.pos[i] = to; this.lastPiece[p] = i;
        this.lastMove = { p, card: c, piece: i, from, to, cap };
        if (to === this.R.TREASURE[o]) { this.winner = p; this.winType = 'treasure'; }
        else if (cap >= 0 && (cap % 5) < 2) {
          const s = this.pos[o * 5] >= 0, f = this.pos[o * 5 + 1] >= 0;
          if (this.R.v.sinkBoth ? (!s && !f) : true) { this.winner = p; this.winType = 'sink'; }
        }
      }
      this.step++;
      if (this.winner >= 0) { this.phase = 'over'; this.turn = -1; return; }
      if (this.step >= 4) {
        if (this.R.v.tieBreak === 'prevSecond') this.tieOwner = 1 - this.first;
        this.startRound();
      } else this.turn = this.R.turnSeq[this.step] ? 1 - this.first : this.first;
    }
  }

  function newGame(variant, rng) { return new State(makeRules(variant), rng); }

  return {
    N, NSQ, NCARDS, ALL, TREASURE, HOME, PASS_TO, DEFAULT_CARDS, DEFAULT_VARIANT, POP, bitsOf,
    makeRules, State, newGame, encMove, mCard, mPiece, mTo, isPass,
    PIECE_NAMES: ['Sloop', 'Frigate', 'Pinnace', 'Pinnace', 'Pinnace'],
  };
});
