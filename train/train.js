/* Self-play training of the value network.
 *
 *   node train/train.js [--variant standard] [--gens 30] [--games 2000] [--K 4]
 *                       [--workers N] [--resume] [--lambda 0.5]
 *
 * Each generation: parallel self-play with the current network (search + equilibrium
 * mixing + a little exploration), then regression of the network onto a blend of the
 * final result and the search's own value for each round-start position.
 * Writes weights/<variant>.json (used by the game and by analyze.js) and a training log.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const Keys = require('../src/engine.js');
const AI = require('../src/ai.js');
const { Pool } = require('./pool.js');
const VARIANTS = require('./variants.js');

const args = {}; process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) args[a.slice(2)] = all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true; });
const vname = args.variant || 'standard';
if (!VARIANTS[vname]) { console.error('unknown variant', vname, '- see train/variants.js'); process.exit(1); }
const variant = Object.assign({}, VARIANTS[vname]); delete variant.desc;
const GENS = +(args.gens || 30), GAMES = +(args.games || 2000), K = +(args.K || 4), LAMBDA = +(args.lambda || 0.5);
const outDir = path.join(__dirname, '..', 'weights'); fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, vname + '.json'), logFile = path.join(outDir, vname + '.log.jsonl');

const R = Keys.makeRules(variant);
const rng = AI.rng32(+(args.seed || 12345));
let net = new AI.Net(64, 32).randomize(rng), gen0 = 0;
if (args.resume && fs.existsSync(outFile)) { const j = JSON.parse(fs.readFileSync(outFile)); net = AI.Net.fromJSON(j); gen0 = j.gen || 0; console.log('resuming from generation', gen0); }

// ---- Adam + backprop for AI.Net
const P = net.nParams, g = new Float32Array(P), m1 = new Float32Array(P), m2 = new Float32Array(P);
let adamT = 0;
const scratch = new Keys.State(R); const idx = new Int16Array(32), dn = new Float32Array(AI.ND);
const d1 = new Float32Array(net.h1), d2 = new Float32Array(net.h2);
function accumulate(s, persp, mirror) {
  scratch.pos.set(s.pos); scratch.hand[0] = s.hand[0]; scratch.hand[1] = s.hand[1]; scratch.tieOwner = s.tieOwner; scratch.round = s.round;
  const n = AI.sparse(scratch, persp, mirror, idx); AI.dense(scratch, persp, dn);
  const out = net.forward(idx, n, dn);
  let t = LAMBDA * s.z + (1 - LAMBDA) * Math.max(-1, Math.min(1, s.v / 0.95)); if (persp === 1) t = -t;
  const [oW1, oB1, oW2, oB2, oW3, oB3] = net.off, H1 = net.h1, H2 = net.h2, w = net.w, a1 = net.a1, a2 = net.a2;
  const dO = (out - t) * (1 - out * out);
  g[oB3] += dO; d1.fill(0);
  for (let k = 0; k < H2; k++) {
    g[oW3 + k] += dO * a2[k];
    const dk = a2[k] > 0 ? dO * w[oW3 + k] : 0; d2[k] = dk;
    if (dk === 0) continue;
    g[oB2 + k] += dk; const b = oW2 + k * H1;
    for (let j = 0; j < H1; j++) { g[b + j] += dk * a1[j]; d1[j] += dk * w[b + j]; }
  }
  for (let j = 0; j < H1; j++) if (a1[j] <= 0) d1[j] = 0;
  for (let j = 0; j < H1; j++) g[oB1 + j] += d1[j];
  for (let q = 0; q < n; q++) { const b = oW1 + idx[q] * H1; for (let j = 0; j < H1; j++) g[b + j] += d1[j]; }
  for (let q = 0; q < AI.ND; q++) { const x = dn[q]; if (x === 0) continue; const b = oW1 + (AI.NSPARSE + q) * H1; for (let j = 0; j < H1; j++) g[b + j] += d1[j] * x; }
  return (out - t) * (out - t);
}
function adamStep(lr, bs) {
  adamT++; const b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, adamT), c2 = 1 - Math.pow(b2, adamT), w = net.w;
  for (let i = 0; i < P; i++) {
    const gi = g[i] / bs + 1e-5 * w[i];
    m1[i] = b1 * m1[i] + (1 - b1) * gi; m2[i] = b2 * m2[i] + (1 - b2) * gi * gi;
    w[i] -= lr * (m1[i] / c1) / (Math.sqrt(m2[i] / c2) + 1e-8);
  }
  g.fill(0);
}
function fit(buffer, steps, lr) {
  const BS = 256; let loss = 0;
  for (let s = 0; s < steps; s++) {
    for (let b = 0; b < BS; b++) loss += accumulate(buffer[(rng() * buffer.length) | 0], rng() < 0.5 ? 0 : 1, rng() < 0.5);
    adamStep(lr, BS);
  }
  return loss / (steps * BS);
}

(async function main() {
  const pool = new Pool(args.workers ? +args.workers : undefined);
  console.log(`training '${vname}' | ${GENS} generations x ${GAMES} games | ${pool.n} workers | K=${K}`);
  let buffer = [], lastVs = null; const EVAL_EVERY = +(args.evalEvery || 3);
  const heur = { type: 'heur', K };
  for (let gen = gen0 + 1; gen <= gen0 + GENS; gen++) {
    const t0 = Date.now();
    // generation 1 of a fresh run bootstraps from the hand-written evaluator
    const self = (gen === 1) ? Object.assign({ eps: 0.08, setup: 'random' }, heur)
      : { type: 'nn', weights: net.toJSON(), K, eps: 0.06, setup: gen % 2 ? 'random' : 'eval', setupTemp: 0.08 };
    const games = await pool.run({ variant, agents: [self], games: GAMES, record: true, seed: gen * 31 + 5 });
    let ns = 0, rounds = 0; const res = [0, 0, 0];
    for (const gm of games) { for (const s of gm.samples) { buffer.push(s); ns++; } rounds += gm.rounds; res[gm.winner]++; }
    if (buffer.length > 400000) buffer = buffer.slice(buffer.length - 400000);
    const steps = Math.min(4000, Math.ceil(ns * 2 * (gen === 1 ? 8 : 3) / 256));
    const loss = fit(buffer, steps, gen < 4 ? 2e-3 : 1e-3);
    const j = net.toJSON(); j.gen = gen; j.variant = vname;
    // strength check against the hand-written evaluator (same search)
    if (gen % EVAL_EVERY === 0 || gen === gen0 + GENS) {
      const ev = await pool.run({ variant, agents: [{ type: 'nn', weights: j, K }, heur], games: 280, alternate: true, seed: gen * 977 });
      let w = 0, d = 0; for (const gm of ev) { if (gm.winner === 2) d++; else if ((gm.winner === 0) !== gm.swap) w++; }
      lastVs = (w + d / 2) / ev.length;
    }
    j.vsHeuristic = lastVs;
    fs.writeFileSync(outFile, JSON.stringify(j));
    const row = { gen, games: games.length, samples: ns, buffer: buffer.length, loss: +loss.toFixed(4), avgRounds: +(rounds / games.length).toFixed(2),
      yellow: +(res[0] / games.length).toFixed(3), draws: +(res[2] / games.length).toFixed(3), vsHeuristic: lastVs === null ? null : +lastVs.toFixed(3), secs: +((Date.now() - t0) / 1000).toFixed(1) };
    fs.appendFileSync(logFile, JSON.stringify(row) + '\n');
    console.log(JSON.stringify(row));
  }
  pool.close();
})();
