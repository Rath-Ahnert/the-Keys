/* Agent factory shared by training and analysis. A spec is plain JSON so it can cross worker threads.
 *   { type: 'heur' | 'nn' | 'random' | 'rush' | 'hunter' | 'turtle' | 'lowinit' | 'highinit' | 'pure',
 *     weights?, K?, eps?, mix?, setup? }
 */
'use strict';
const Keys = require('../src/engine.js');
const AI = require('../src/ai.js');
const { randomAgent } = require('./play.js');

const PROBES = {
  rush: 'Ignores defence: only values getting a piece to the enemy treasure.',
  hunter: 'Only values sinking ships (material); ignores both treasures.',
  turtle: 'Only values its own safety: material and keeping threats off its treasure and capital ships.',
  lowinit: 'Always plays its lowest-initiative pair (tries to go first every round).',
  highinit: 'Always plays its highest-initiative pair (always the long-range cards).',
  pure: 'Never mixes: always plays the single pair with the best average payoff.',
  random: 'Uniformly random legal play.',
};

function evRush(S, p) {
  const o = 1 - p; let best = 9;
  for (let i = 0; i < 5; i++) { const s = S.pos[p * 5 + i]; if (s >= 0) best = Math.min(best, AI.cheb(s, S.R.TREASURE[o], S.R.N)); }
  return Math.tanh(0.25 * (4 - best) + AI.threat(S, p, S.R.TREASURE[o]));
}
function evHunter(S, p) {
  const o = 1 - p, a = i => (S.pos[i] >= 0 ? 1 : 0); let m = 0;
  for (let i = 0; i < 5; i++) { const w = i < 2 ? 3 : 1; m += w * (a(p * 5 + i) - a(o * 5 + i)); }
  return Math.tanh(0.3 * m + 0.5 * (AI.threat(S, p, S.pos[o * 5]) + AI.threat(S, p, S.pos[o * 5 + 1])));
}
function evTurtle(S, p) {
  const o = 1 - p, a = i => (S.pos[i] >= 0 ? 1 : 0); let m = 0;
  for (let i = 0; i < 5; i++) { const w = i < 2 ? 3 : 1; m += w * (a(p * 5 + i) - a(o * 5 + i)); }
  return Math.tanh(0.3 * m - 1.2 * AI.threat(S, o, S.R.TREASURE[p]) - 0.5 * (AI.threat(S, o, S.pos[p * 5]) + AI.threat(S, o, S.pos[p * 5 + 1])));
}

function build(spec, rng) {
  const K = spec.K || 6, base = { rng, K, eps: spec.eps || 0, setup: spec.setup || 'eval', mix: spec.mix || 'nash', setupTemp: spec.setupTemp };
  switch (spec.type) {
    case 'random': return randomAgent(rng);
    case 'nn': return AI.makeAgent(Object.assign(base, { ev: AI.netEval(AI.Net.fromJSON(spec.weights)) }));
    case 'heur': return AI.makeAgent(base);
    case 'rush': return AI.makeAgent(Object.assign(base, { ev: evRush }));
    case 'hunter': return AI.makeAgent(Object.assign(base, { ev: evHunter }));
    case 'turtle': return AI.makeAgent(Object.assign(base, { ev: evTurtle }));
    case 'pure': {
      const inner = build(Object.assign({}, spec, { type: spec.weights ? 'nn' : 'heur', mix: 'best' }), rng);
      return inner;
    }
    case 'lowinit': case 'highinit': {
      const inner = build(Object.assign({}, spec, { type: spec.weights ? 'nn' : 'heur' }), rng);
      const sign = spec.type === 'lowinit' ? 1 : -1;
      return {
        setup: (R, p) => inner.setup(R, p), move: S => inner.move(S),
        select(S, p) {
          const sel = S.selections(p), sum = S.R.sum; let best = sel[0];
          for (const m of sel) if (sign * sum[m] < sign * sum[best]) best = m;
          return best;
        },
      };
    }
    default: throw new Error('unknown agent type ' + spec.type);
  }
}

module.exports = { build, PROBES };
