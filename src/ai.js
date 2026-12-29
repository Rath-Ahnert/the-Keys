/* Evaluation (hand-written and neural), full-round search and the matrix-game
 * solver used for picking orders. See README for how they fit together. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.KeysAI = factory(root.Keys);
})(typeof self !== 'undefined' ? self : this, function (Keys) {
  'use strict';
  const { POP, encMove, PASS_TO } = Keys;

  function rng32(seed) {                                 // mulberry32
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // --- features
  // Fraction of p's possible next-round pairs with which one of p's pieces reaches `target`.
  function threat(S, p, target, onlyRound) {
    if (target < 0) return 0;
    const R = S.R, pairs = R.pairsOfHand[S.hand[p]], pos = S.pos, base = p * 5, NSQ = R.NSQ;
    const lim = onlyRound ? base + 2 : base + 5;
    if (!pairs.length) return 0;
    let n = 0;
    for (let k = 0; k < pairs.length; k++) {
      const tb = R.reach2[pairs[k]];
      for (let i = base; i < lim; i++) { const f = pos[i]; if (f >= 0 && tb[f * NSQ + target]) { n++; break; } }
    }
    return n / pairs.length;
  }
  const ND = 16;
  const _d = new Float32Array(ND);
  function dense(S, p, d) {
    const o = 1 - p, pos = S.pos, v = S.R.v, mb = p * 5, ob = o * 5, TREASURE = S.R.TREASURE;
    const rt = !v.pinnaceTreasure;
    d[0] = threat(S, p, TREASURE[o], rt); d[1] = threat(S, o, TREASURE[p], rt);
    d[2] = threat(S, p, pos[ob]); d[3] = threat(S, p, pos[ob + 1]);
    d[4] = threat(S, o, pos[mb]); d[5] = threat(S, o, pos[mb + 1]);
    let pm = 0, po = 0;
    for (let i = 2; i < 5; i++) { if (pos[mb + i] >= 0) pm++; if (pos[ob + i] >= 0) po++; }
    d[6] = pm / 3; d[7] = po / 3;
    d[8] = v.tieBreak === 'random' ? 0 : (S.tieOwner === p ? 1 : -1);
    d[9] = POP[S.hand[p]] / 7; d[10] = POP[S.hand[o]] / 7;
    d[11] = S.round / v.maxRounds;
    d[12] = pos[mb] >= 0 ? 1 : 0; d[13] = pos[mb + 1] >= 0 ? 1 : 0;
    d[14] = pos[ob] >= 0 ? 1 : 0; d[15] = pos[ob + 1] >= 0 ? 1 : 0;
    return d;
  }
  function cheb(a, b, n) { n = n || 9; return Math.max(Math.abs(((a / n) | 0) - ((b / n) | 0)), Math.abs(a % n - b % n)); }

  // Hand-written evaluation, value in (-1,1) for player p at the start of a round.
  function heuristicEval(S, p) {
    const d = dense(S, p, _d), o = 1 - p, pos = S.pos, both = S.R.v.sinkBoth;
    const sfM = d[12] + d[13], sfO = d[14] + d[15];
    const matM = d[6] * 3 + 3 * sfM - (both && sfM === 1 ? 2.5 : 0);
    const matO = d[7] * 3 + 3 * sfO - (both && sfO === 1 ? 2.5 : 0);
    const kOnOpp = both ? (sfO === 1 ? d[2] + d[3] : 0.2 * (d[2] + d[3])) : Math.max(d[2], d[3]);
    const kOnMe = both ? (sfM === 1 ? d[4] + d[5] : 0.2 * (d[4] + d[5])) : Math.max(d[4], d[5]);
    let adv = 0; const N = S.R.N, TREASURE = S.R.TREASURE;
    for (let i = 0; i < 5; i++) {
      if (pos[p * 5 + i] >= 0) adv += N - 1 - cheb(pos[p * 5 + i], TREASURE[o], N);
      if (pos[o * 5 + i] >= 0) adv -= N - 1 - cheb(pos[o * 5 + i], TREASURE[p], N);
    }
    return Math.tanh(0.25 * (matM - matO) + 1.0 * (d[0] - d[1]) + 0.8 * (kOnOpp - kOnMe) + 0.02 * adv + 0.03 * d[8]);
  }

  // --- neural net
  const NSPARSE = 500, NIN = NSPARSE + ND;
  const _idx = new Int16Array(32);
  // Sparse input indices (board is flipped so `p` always sits at the bottom). Returns count.
  function sparse(S, p, mirror, idx) {
    let n = 0; const pos = S.pos, o = 1 - p, N = S.R.N;   // boards smaller than 9x9 use the top-left of each plane
    for (let i = 0; i < 10; i++) {
      let s = pos[i]; if (s < 0) continue;
      let r = (s / N) | 0, c = s % N;
      if (p === 1) r = N - 1 - r;
      if (mirror) c = N - 1 - c;
      const t = i % 5, plane = (t > 2 ? 2 : t) + (((i >= 5) === (p === 1)) ? 0 : 3);
      idx[n++] = plane * 81 + r * 9 + c;
    }
    const hm = S.hand[p], ho = S.hand[o];
    for (let c = 0; c < 7; c++) { if (hm >> c & 1) idx[n++] = 486 + c; if (ho >> c & 1) idx[n++] = 493 + c; }
    return n;
  }

  const b64 = {
    enc(f32) {
      const u8 = new Uint8Array(f32.buffer, f32.byteOffset, f32.byteLength);
      if (typeof Buffer !== 'undefined') return Buffer.from(u8).toString('base64');
      let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return btoa(s);
    },
    dec(str) {
      let u8;
      if (typeof Buffer !== 'undefined') u8 = new Uint8Array(Buffer.from(str, 'base64'));
      else { const s = atob(str); u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); }
      return new Float32Array(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength));
    },
  };

  class Net {
    constructor(h1, h2) {
      this.h1 = h1 || 64; this.h2 = h2 || 32;
      const H1 = this.h1, H2 = this.h2;
      this.sizes = [NIN * H1, H1, H2 * H1, H2, H2, 1];
      this.nParams = this.sizes.reduce((a, b) => a + b, 0);
      this.w = new Float32Array(this.nParams);
      let o = 0; this.off = this.sizes.map(s => { const r = o; o += s; return r; });
      this.a1 = new Float32Array(H1); this.a2 = new Float32Array(H2);
    }
    randomize(rng) {
      const [oW1, , oW2, , oW3] = this.off, H1 = this.h1, H2 = this.h2, w = this.w;
      const g = () => (rng() + rng() + rng() + rng() - 2) * 1.7;
      for (let i = 0; i < NIN * H1; i++) w[oW1 + i] = g() * 0.2;
      for (let i = 0; i < H2 * H1; i++) w[oW2 + i] = g() * Math.sqrt(2 / H1);
      for (let i = 0; i < H2; i++) w[oW3 + i] = g() * 0.05;
      return this;
    }
    // idx: sparse input indices, n: count, d: dense inputs. Returns tanh output.
    forward(idx, n, d) {
      const [oW1, oB1, oW2, oB2, oW3, oB3] = this.off, H1 = this.h1, H2 = this.h2, w = this.w, a1 = this.a1, a2 = this.a2;
      for (let j = 0; j < H1; j++) a1[j] = w[oB1 + j];
      for (let k = 0; k < n; k++) { const b = oW1 + idx[k] * H1; for (let j = 0; j < H1; j++) a1[j] += w[b + j]; }
      for (let k = 0; k < ND; k++) { const x = d[k]; if (x === 0) continue; const b = oW1 + (NSPARSE + k) * H1; for (let j = 0; j < H1; j++) a1[j] += w[b + j] * x; }
      for (let j = 0; j < H1; j++) if (a1[j] < 0) a1[j] = 0;
      let out = w[oB3];
      for (let k = 0; k < H2; k++) {
        let s = w[oB2 + k]; const b = oW2 + k * H1;
        for (let j = 0; j < H1; j++) s += w[b + j] * a1[j];
        if (s < 0) s = 0; a2[k] = s; out += w[oW3 + k] * s;
      }
      return Math.tanh(out);
    }
    toJSON() { return { h1: this.h1, h2: this.h2, nin: NIN, data: b64.enc(this.w) }; }
    static fromJSON(j) {
      const n = new Net(j.h1, j.h2);
      if (j.nin !== NIN) throw new Error('weights were trained for a different input layout');
      n.w.set(b64.dec(j.data)); return n;
    }
  }
  function netEval(net) { return (S, p) => net.forward(_idx, sparse(S, p, false, _idx), dense(S, p, _d)); }

  // --- round search
  const WIN = 1.0, ZERO = () => 0;
  let nodes = 0, LOOK = true;
  /*
   * At the start of a round: is one side certain to win with its very first order?
   * That is the case when it holds a pair that resolves first whatever the opponent picks,
   * and a card of that pair takes the treasure or the last capital ship in one move.
   * Returns the winning player, or -1.
   */
  function forcedNext(S) {
    const R = S.R, v = R.v, pos = S.pos, hit = R.hit, NSQ = R.NSQ, hi = v.initiativeHigh;
    const owner = v.tieBreak === 'random' ? -1 : S.tieOwner;
    for (let p = 0; p < 2; p++) {
      const o = 1 - p, ps = R.pairsOfHand[S.hand[p]];
      const bound = hi ? R.maxSum[S.hand[o]] : R.minSum[S.hand[o]];
      const mine = hi ? R.maxSum[S.hand[p]] : R.minSum[S.hand[p]];
      if (hi ? (mine < bound || (mine === bound && owner !== p)) : (mine > bound || (mine === bound && owner !== p))) continue;
      const oppT = R.TREASURE[o], ob = o * 5;
      const k0 = pos[ob] >= 0 && (!v.sinkBoth || pos[ob + 1] < 0) ? pos[ob] : -1;
      const k1 = pos[ob + 1] >= 0 && (!v.sinkBoth || pos[ob] < 0) ? pos[ob + 1] : -1;
      let cardsOk = 0;                                     // cards that appear in a pair sure to go first
      for (let k = 0; k < ps.length; k++) {
        const sm = R.sum[ps[k]];
        if (hi ? (sm > bound || (sm === bound && owner === p)) : (sm < bound || (sm === bound && owner === p))) cardsOk |= ps[k];
      }
      for (let c = 0; c < R.NCARDS; c++) {
        if (!(cardsOk >> c & 1)) continue;
        const h = hit[c];
        for (let i = p * 5; i < p * 5 + 5; i++) {
          const f = pos[i]; if (f < 0) continue;
          if (h[f * NSQ + oppT] && (v.pinnaceTreasure || i % 5 < 2)) return p;
          if (k0 >= 0 && h[f * NSQ + k0]) return p;
          if (k1 >= 0 && h[f * NSQ + k1]) return p;
        }
      }
    }
    return -1;
  }
  /*
   * Search the rest of the current round. S must be in the resolve phase; it is mutated
   * during search and restored before returning. Value is from `persp`'s point of view.
   * K = how many non-capturing moves are kept per node (captures and wins are always kept).
   */
  function searchRound(S, persp, ev, K, noise, rng, allow) {
    const R = S.R, v = R.v, pos = S.pos, board = S.board, sel = S.sel, lastPiece = S.lastPiece;
    const targets = R.targets, hit = R.hit, NSQ = R.NSQ, N = R.N, NCARDS = R.NCARDS, TREASURE = R.TREASURE;
    const seq = R.turnSeq, first = S.first;
    let rootMove = -1, curEv = ev, curK = K;
    // near[p][sq]: from sq, an order p will hold next round reaches the enemy treasure in one move.
    // Used only for move ordering, so that quiet moves which set up next round are not pruned.
    const near = [0, 1].map(p => {
      const a = new Uint8Array(NSQ); let cs = 0;
      for (const m of R.pairsOfHand[S.hand[p]]) cs |= m;
      for (let c = 0; c < NCARDS; c++) if (cs >> c & 1) { const h = hit[c], T = TREASURE[1 - p]; for (let q = 0; q < NSQ; q++) if (h[q * NSQ + T]) a[q] = 1; }
      return a;
    });

    function attacked(sq, o, mask) {
      if (!mask) return 0;
      for (let c = 0; c < NCARDS; c++) {
        if (!(mask >> c & 1)) continue;
        const h = hit[c];
        for (let j = o * 5; j < o * 5 + 5; j++) { const f = pos[j]; if (f >= 0 && h[f * NSQ + sq]) return 1; }
      }
      return 0;
    }

    function rec(step, turn, alpha, beta, isRoot) {
      if (step >= 4) {
        nodes++;
        if (LOOK) { const f = forcedNext(S); if (f >= 0) return f === persp ? 0.96 : -0.96; }
        return 0.95 * curEv(S, persp);
      }
      const o = 1 - turn, base = turn * 5, ob = o * 5, oppT = TREASURE[o], maxing = turn === persp;
      const selMask = sel[turn], oppSel = sel[o];
      const win = (WIN - 0.005 * step) * (maxing ? 1 : -1);
      const list = [], passes = [];
      for (let c = 0; c < NCARDS; c++) {
        if (!(selMask >> c & 1)) continue;
        const other = selMask & ~(1 << c);
        let c2 = -1; for (let x = 0; x < NCARDS; x++) if (other >> x & 1) c2 = x;
        let any = false;
        for (let i = base; i < base + 5; i++) {
          const from = pos[i];
          if (from < 0) continue;
          if (!v.samePieceTwice && lastPiece[turn] === i) continue;
          const type = i % 5;
          const solo = v.sinkBoth && type < 2 && pos[base + 1 - type] < 0;
          const pv = type < 2 ? (solo ? 9 : 3) : 1;
          const ts = targets[c][from];
          let dFrom = -1;
          for (let k = 0; k < ts.length; k++) {
            const t = ts[k], b = board[t];
            if (b >= 0 && ((b >= 5) === (turn === 1))) continue;
            if (t === oppT) {
              if (!v.pinnaceTreasure && type >= 2) continue;
              if (isRoot) rootMove = encMove(c, i, t);
              return win;
            }
            any = true;
            let sc = 0;
            if (b >= 0) {
              const bt = b % 5;
              if (bt < 2) {
                if (!v.sinkBoth || pos[ob + 1 - bt] < 0) { if (isRoot) rootMove = encMove(c, i, t); return win; }
                sc += 100;
              } else sc += 40;
            }
            if (oppSel) {
              if (dFrom < 0) dFrom = attacked(from, o, oppSel);
              sc += (dFrom - attacked(t, o, oppSel)) * pv * 2;
            }
            sc += 0.3 * (cheb(from, oppT, N) - cheb(t, oppT, N));
            if (LOOK && (v.pinnaceTreasure || type < 2)) {
              const nr = near[turn];
              if (nr[t]) sc += 3;
              else if (c2 >= 0 && v.samePieceTwice) { const t2 = targets[c2][t]; for (let q = 0; q < t2.length; q++) if (nr[t2[q]]) { sc += 2; break; } }
            }
            if (c2 >= 0 && (v.samePieceTwice)) {
              const h2 = hit[c2];
              if (h2[t * NSQ + oppT] && (v.pinnaceTreasure || type < 2)) sc += 4;
              if (pos[ob] >= 0 && h2[t * NSQ + pos[ob]]) sc += 1.5;
              if (pos[ob + 1] >= 0 && h2[t * NSQ + pos[ob + 1]]) sc += 1.5;
            }
            list.push({ m: encMove(c, i, t), sc, cap: b >= 0 });
          }
        }
        if (!any || !v.mustMove) passes.push(encMove(c, 15, PASS_TO));
      }
      list.sort((a, b) => b.sc - a.sc);
      let best = maxing ? -Infinity : Infinity, quiet = 0;
      const total = list.length + passes.length;
      for (let q = 0; q < total; q++) {
        let m, probe = false;
        if (q < list.length) {
          const e = list[q];
          if (isRoot && allow && !allow.has(e.m)) continue;
          if (!e.cap) {
            if (quiet < curK) quiet++;
            // Pruned move, but everything tried so far loses by force: worth a cheap exact look.
            else if (LOOK && curEv !== ZERO && (maxing ? best <= -0.9 : best >= 0.9)) probe = true;
            else continue;
          }
          m = e.m;
        } else m = passes[q - list.length];
        const c = m >> 11, to = m & 127;
        let i = -1, from = -1, cap = -1, lp = lastPiece[turn];
        sel[turn] = selMask & ~(1 << c);
        if (to !== PASS_TO) {
          i = (m >> 7) & 15; from = pos[i]; cap = board[to];
          if (cap >= 0) pos[cap] = -1;
          board[from] = -1; board[to] = i; pos[i] = to; lastPiece[turn] = i;
        }
        const nxt = step < 3 && seq[step + 1] ? 1 - first : first;
        let val;
        if (probe) {
          const se = curEv, sk = curK; curEv = ZERO; curK = 99;
          val = rec(step + 1, nxt, -Infinity, Infinity, false);
          curEv = se; curK = sk;
          if (!(maxing ? val <= -0.9 : val >= 0.9)) val = rec(step + 1, nxt, alpha, beta, false);
        } else val = rec(step + 1, nxt, alpha, beta, false);
        if (isRoot && noise) val += (rng() - 0.5) * noise;
        if (to !== PASS_TO) {
          board[to] = cap; board[from] = i; pos[i] = from; lastPiece[turn] = lp;
          if (cap >= 0) pos[cap] = to;
        }
        sel[turn] = selMask;
        if (maxing) {
          if (val > best) { best = val; if (isRoot) rootMove = m; }
          if (best > alpha) alpha = best;
        } else {
          if (val < best) { best = val; if (isRoot) rootMove = m; }
          if (best < beta) beta = best;
        }
        if (alpha >= beta) break;
      }
      return best;
    }
    const value = rec(S.step, S.turn, -Infinity, Infinity, true);
    return { v: value, move: rootMove };
  }

  // Value (for persp) of the round if the sides commit pairs m0 (yellow) / m1 (purple).
  function cellValue(S, m0, m1, persp, ev, K) {
    const h0 = S.hand[0], h1 = S.hand[1], d0 = S.disc[0], d1 = S.disc[1], to = S.tieOwner, st = S.step, tu = S.turn, fi = S.first;
    let f = S.firstFor(m0, m1);
    const tie = S.R.sum[m0] === S.R.sum[m1], tb = S.R.v.tieBreak;
    S.commit(0, m0); S.commit(1, m1);
    let val = 0; const exact = LOOK && ev !== ZERO;
    const firsts = f < 0 ? [0, 1] : [f];
    for (const ff of firsts) {
      if (tb === 'prevSecond') S.tieOwner = 1 - ff;
      else if (tb === 'alternate' && tie) S.tieOwner = 1 - to;
      S.step = 0; S.turn = ff; S.first = ff; S.sel[0] = m0; S.sel[1] = m1;
      // Full-width pass that only knows wins and next-round forced wins; if it is decisive the cell is solved.
      const t = exact ? searchRound(S, persp, ZERO, 99).v : 0;
      val += t > 0.9 || t < -0.9 ? t : searchRound(S, persp, ev, K).v;
    }
    S.hand[0] = h0; S.hand[1] = h1; S.disc[0] = d0; S.disc[1] = d1; S.tieOwner = to; S.step = st; S.turn = tu; S.first = fi;
    S.sel[0] = 0; S.sel[1] = 0; S.picked[0] = 0; S.picked[1] = 0;
    return val / firsts.length;
  }

  // Incrementally builds the selection payoff matrix (rows = persp's pairs).
  class MatrixJob {
    constructor(S, persp, ev, K) {
      this.S = S.clone(); this.persp = persp; this.ev = ev; this.K = K;
      this.rows = S.selections(persp).slice(); this.cols = S.selections(1 - persp).slice();
      this.m = this.rows.length; this.n = this.cols.length;
      this.A = new Float64Array(this.m * this.n); this.k = 0; this.done = false;
    }
    // Work for at most `ms` milliseconds (Infinity = finish). Returns true when complete.
    run(ms) {
      const t0 = Date.now(), tot = this.m * this.n;
      while (this.k < tot) {
        const i = (this.k / this.n) | 0, j = this.k % this.n;
        const a = this.rows[i], b = this.cols[j];
        this.A[this.k] = this.persp === 0 ? cellValue(this.S, a, b, 0, this.ev, this.K) : cellValue(this.S, b, a, 1, this.ev, this.K);
        this.k++;
        if (ms !== Infinity && (this.k & 3) === 0 && Date.now() - t0 >= ms) break;
      }
      this.done = this.k >= tot;
      return this.done;
    }
    solve(iters) { return solveMatrix(this.A, this.m, this.n, iters); }
  }

  // Zero-sum matrix game via regret matching+. Row player maximises.
  function solveMatrix(A, m, n, iters) {
    iters = iters || 500;
    const rx = new Float64Array(m), ry = new Float64Array(n), sx = new Float64Array(m), sy = new Float64Array(n);
    const x = new Float64Array(m), y = new Float64Array(n), u = new Float64Array(m), w = new Float64Array(n);
    for (let t = 1; t <= iters; t++) {
      let tx = 0, ty = 0;
      for (let i = 0; i < m; i++) tx += rx[i];
      for (let j = 0; j < n; j++) ty += ry[j];
      for (let i = 0; i < m; i++) x[i] = tx > 0 ? rx[i] / tx : 1 / m;
      for (let j = 0; j < n; j++) y[j] = ty > 0 ? ry[j] / ty : 1 / n;
      w.fill(0); let val = 0;
      for (let i = 0; i < m; i++) {
        let s = 0; const xi = x[i], b = i * n;
        for (let j = 0; j < n; j++) { const a = A[b + j]; s += a * y[j]; w[j] += a * xi; }
        u[i] = s; val += xi * s;
      }
      for (let i = 0; i < m; i++) { rx[i] = Math.max(0, rx[i] + u[i] - val); sx[i] += t * x[i]; }
      for (let j = 0; j < n; j++) { ry[j] = Math.max(0, ry[j] + val - w[j]); sy[j] += t * y[j]; }
    }
    let tx = 0, ty = 0;
    for (let i = 0; i < m; i++) tx += sx[i];
    for (let j = 0; j < n; j++) ty += sy[j];
    let v = 0;
    for (let i = 0; i < m; i++) { sx[i] /= tx; }
    for (let j = 0; j < n; j++) { sy[j] /= ty; }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) v += sx[i] * A[i * n + j] * sy[j];
    return { x: sx, y: sy, v };
  }

  function sample(p, rng) {
    let r = rng(), i = 0;
    for (; i < p.length - 1; i++) { r -= p[i]; if (r < 0) break; }
    return i;
  }
  function entropy(p) { let h = 0; for (const q of p) if (q > 1e-9) h -= q * Math.log2(q); return h; }

  // --- setup
  function place(S, p, layout) {
    for (let i = 0; i < 5; i++) { const s = S.pos[p * 5 + i]; if (s >= 0) S.board[s] = -1; }
    for (let i = 0; i < 5; i++) { S.pos[p * 5 + i] = layout[i]; if (layout[i] >= 0) S.board[layout[i]] = p * 5 + i; }
  }
  // Pick a starting layout: score each against a sample of opposing layouts, soft-max sample.
  function chooseSetup(R, p, ev, rng, nSamples, temp) {
    const mine = R.setups[p], theirs = R.setups[1 - p];
    if (!ev) return mine[(rng() * mine.length) | 0];
    const S = new Keys.State(R, rng); S.round = 1;
    const opp = []; for (let k = 0; k < (nSamples || 8); k++) opp.push(theirs[(rng() * theirs.length) | 0]);
    const sc = new Float64Array(mine.length);
    for (const ol of opp) {
      place(S, 1 - p, ol);
      for (let i = 0; i < mine.length; i++) { place(S, p, mine[i]); sc[i] += ev(S, p) / opp.length; }
    }
    let mx = -Infinity; for (const s of sc) if (s > mx) mx = s;
    const T = temp || 0.03, pr = Array.from(sc, s => Math.exp((s - mx) / T));
    const tot = pr.reduce((a, b) => a + b, 0);
    return mine[sample(pr.map(q => q / tot), rng)];
  }

  // --- agents
  /*
   * opts: { ev, K, mix: 'nash'|'best'|'uniform', noise, eps, setup: 'eval'|'random' }
   *   select(S, p)  -> pair mask          move(S) -> encoded move        setup(R, p) -> layout
   */
  function makeAgent(opts) {
    const o = Object.assign({ ev: heuristicEval, K: 6, mix: 'nash', noise: 0, eps: 0, setup: 'eval', iters: 400, exact: true }, opts);
    const rng = o.rng || Math.random;
    return {
      opts: o,
      setup(R, p) { return o.setup === 'random' ? chooseSetup(R, p, null, rng) : chooseSetup(R, p, o.ev, rng, 8, o.setupTemp); },
      // Returns { mask, job, sol } so callers can inspect the equilibrium.
      selectInfo(S, p, job) {
        job = job || new MatrixJob(S, p, o.ev, o.K);
        job.run(Infinity);
        const sol = job.solve(o.iters);
        let i;
        if (o.eps && rng() < o.eps) i = (rng() * job.m) | 0;
        else if (o.mix === 'best') { i = 0; for (let k = 1; k < job.m; k++) if (rowMean(job, k) > rowMean(job, i)) i = k; }
        else if (o.mix === 'uniform') i = (rng() * job.m) | 0;
        else i = sample(sol.x, rng);
        return { mask: job.rows[i], job, sol };
      },
      select(S, p) { return this.selectInfo(S, p).mask; },
      move(S) {
        if (o.eps && rng() < o.eps) { const ms = S.moves(); return ms[(rng() * ms.length) | 0]; }
        let allow = null;
        if (LOOK && o.exact) {
          const me = S.turn, win = searchRound(S, me, ZERO, 99);
          if (win.v > 0.9) return win.move;                // a forced win this round or at the start of the next
          const ms = S.moves(), safe = [];                 // never pick a move that loses by force if another does not
          for (const m of ms) {
            const C = S.clone(); C.play(m);
            const lost = C.phase === 'over' ? C.winner === 1 - me
              : C.phase === 'select' ? forcedNext(C) === 1 - me : searchRound(C, me, ZERO, 99).v < -0.9;
            if (!lost) safe.push(m);
          }
          if (safe.length && safe.length < ms.length) allow = new Set(safe);
        }
        return searchRound(S, S.turn, o.ev, o.K, o.noise, rng, allow).move;
      },
    };
  }
  function rowMean(job, i) { let s = 0; for (let j = 0; j < job.n; j++) s += job.A[i * job.n + j]; return s / job.n; }

  return {
    rng32, threat, dense, heuristicEval, sparse, Net, netEval, NIN, ND, NSPARSE,
    searchRound, cellValue, MatrixJob, solveMatrix, sample, entropy, chooseSetup, place, makeAgent, cheb,
    nodeCount: () => nodes, forcedNext, setLookahead: x => { LOOK = !!x; },
  };
});
