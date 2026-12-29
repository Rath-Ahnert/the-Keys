/* Plays one full game between two agents and records everything the analysis needs. */
'use strict';
const Keys = require('../src/engine.js');
const AI = require('../src/ai.js');

/*
 * agents: [yellowAgent, purpleAgent] (see AI.makeAgent, or any object with setup/select/move).
 * If both entries are the same agent and it has selectInfo, one payoff matrix is shared.
 * Returns { winner, winType, rounds, samples[], log{} }.
 */
function playGame(R, agents, rng, opt) {
  opt = opt || {};
  const S = new Keys.State(R, rng);
  const lay = [agents[0].setup(R, 0), agents[1].setup(R, 1)];
  S.setup(0, lay[0]); S.setup(1, lay[1]);
  const shared = agents[0] === agents[1] && agents[0].selectInfo;
  const samples = [];
  const log = {
    setup: lay, pairs: [[], []], firsts: [], ties: 0, entropy: [], pure: 0, selRounds: 0,
    cardMoves: new Array(7).fill(0), cardPass: new Array(7).fill(0), captures: [0, 0], capByType: [0, 0, 0],
    pieceMoves: [0, 0, 0], winCard: -1, winPiece: -1, lastFirst: -1, samePieceBoth: 0, valueTrace: [],
  };
  while (S.phase !== 'over') {
    if (S.phase === 'select') {
      let m0, m1, v = null;
      const snap = opt.record ? { pos: Array.from(S.pos), hand: S.hand.slice(), tieOwner: S.tieOwner, round: S.round } : null;
      if (shared) {
        const info = agents[0].selectInfo(S, 0);
        m0 = info.mask;
        const eps = agents[0].opts.eps;
        m1 = info.job.cols[(eps && rng() < eps) ? (rng() * info.job.n) | 0 : AI.sample(info.sol.y, rng)];
        v = info.sol.v;
        log.entropy.push(AI.entropy(info.sol.x), AI.entropy(info.sol.y));
        if (Math.max(...info.sol.x) > 0.95) log.pure++;
        if (Math.max(...info.sol.y) > 0.95) log.pure++;
        log.selRounds += 2;
      } else {
        for (const p of [0, 1]) {
          const a = agents[p];
          if (a.selectInfo) {
            const info = a.selectInfo(S, p);
            if (p === 0) { m0 = info.mask; v = info.sol.v; } else m1 = info.mask;
            log.entropy.push(AI.entropy(info.sol.x)); if (Math.max(...info.sol.x) > 0.95) log.pure++; log.selRounds++;
          } else if (p === 0) m0 = a.select(S, 0); else m1 = a.select(S, 1);
        }
      }
      if (snap) { snap.v = v; samples.push(snap); }
      if (v !== null) log.valueTrace.push(v);
      log.pairs[0].push(m0); log.pairs[1].push(m1);
      S.select(m0, m1);
      log.firsts.push(S.first); if (S.wasTie) log.ties++;
      log.lastFirst = S.first;
      log._rp = [-1, -1];
    } else {
      const p = S.turn, m = agents[p].move(S);
      const c = Keys.mCard(m);
      if (Keys.isPass(m)) log.cardPass[c]++;
      else {
        const pc = Keys.mPiece(m), t = Math.min(pc % 5, 2);
        log.cardMoves[c]++; log.pieceMoves[t]++;
        if (log._rp[p] === pc) log.samePieceBoth++;
        log._rp[p] = pc;
      }
      S.play(m);
      const lm = S.lastMove;
      if (lm.cap >= 0) { log.captures[p]++; log.capByType[Math.min(lm.cap % 5, 2)]++; }
      if (S.phase === 'over' && S.winner < 2) { log.winCard = c; log.winPiece = Math.min(lm.piece % 5, 2); }
    }
  }
  delete log._rp;
  const z = S.winner === 0 ? 1 : S.winner === 1 ? -1 : 0;
  for (const s of samples) s.z = z;
  log.piecesLeft = [0, 1].map(p => [0, 1, 2, 3, 4].filter(i => S.pos[p * 5 + i] >= 0).length);
  return { winner: S.winner, winType: S.winType, rounds: S.round - (S.winType === 'cap' ? 1 : 0), samples, log };
}

// Uniformly random legal play (engine fuzzing / weakest baseline).
function randomAgent(rng) {
  return {
    setup: (R, p) => R.setups[p][(rng() * R.setups[p].length) | 0],
    select: (S, p) => { const s = S.selections(p); return s[(rng() * s.length) | 0]; },
    move: S => { const m = S.moves(); return m[(rng() * m.length) | 0]; },
  };
}

module.exports = { playGame, randomAgent };
