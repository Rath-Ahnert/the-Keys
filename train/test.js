/* Engine sanity checks: node train/test.js */
'use strict';
const assert = require('assert');
const Keys = require('../src/engine.js');
const AI = require('../src/ai.js');
const { playGame, randomAgent } = require('./play.js');

const R = Keys.makeRules();
// --- card geometry matches the printed cards (counts on an open board from the centre)
const centre = 40;
assert.deepStrictEqual(R.targets.map(t => t[centre].length), [8, 12, 12, 8, 8, 12, 8]);
assert.strictEqual(R.setups[0].length, 120);
assert.strictEqual(R.pairsOfHand[127].length, 21);
assert.strictEqual(R.pairsOfHand[1].length, 6);

// --- hand cycle: 7 -> 5 -> 3 -> 1 -> (forced + 1 recovered) -> 5 ...
{
  const rng = AI.rng32(1), S = new Keys.State(R, rng);
  S.setup(0, R.setups[0][0]); S.setup(1, R.setups[1][0]);
  const sizes = [];
  for (let r = 0; r < 8 && S.phase !== 'over'; r++) {
    sizes.push(Keys.POP[S.hand[0]]);
    const a = S.selections(0), b = S.selections(1);
    if (Keys.POP[S.hand[0]] === 1) assert.ok(a.every(m => m & S.hand[0]), 'forced card must be included');
    S.select(a[0], b[0]);
    while (S.phase === 'resolve') {
      const ms = S.moves().filter(m => Keys.isPass(m) || (Keys.mTo(m) !== Keys.TREASURE[1 - S.turn] && S.board[Keys.mTo(m)] < 0));
      S.play(ms[(rng() * ms.length) | 0]);
    }
    assert.strictEqual((S.hand[0] | S.disc[0]), 127);
    assert.strictEqual((S.hand[0] & S.disc[0]), 0);
  }
  assert.deepStrictEqual(sizes.slice(0, 7), [7, 5, 3, 1, 5, 3, 1]);
}
// --- initiative
{
  const S = new Keys.State(R);
  assert.strictEqual(S.firstFor(0b0000011, 0b1100000), 0);
  assert.strictEqual(S.firstFor(0b1100000, 0b0000011), 1);
  assert.strictEqual(S.firstFor(0b0001001, 0b0000110), 0, 'tie -> yellow');
}
// --- random fuzz: invariants hold, games terminate
{
  const rng = AI.rng32(7), ra = randomAgent(rng);
  const res = { 0: 0, 1: 0, 2: 0 }, types = {};
  let rounds = 0;
  for (let g = 0; g < 3000; g++) {
    const r = playGame(R, [ra, ra], rng);
    res[r.winner]++; types[r.winType] = (types[r.winType] || 0) + 1; rounds += r.rounds;
  }
  console.log('random vs random:', res, types, 'avg rounds', (rounds / 3000).toFixed(1));
}
// --- search does not corrupt state
{
  const rng = AI.rng32(3), S = new Keys.State(R, rng);
  S.setup(0, R.setups[0][5]); S.setup(1, R.setups[1][77]);
  const before = JSON.stringify([Array.from(S.pos), Array.from(S.board), S.hand, S.disc, S.sel]);
  const job = new AI.MatrixJob(S, 0, AI.heuristicEval, 6);
  const t0 = Date.now(); job.run(Infinity);
  const sol = job.solve();
  console.log('round-1 matrix 21x21 in', Date.now() - t0, 'ms; value', sol.v.toFixed(3), 'entropy', AI.entropy(sol.x).toFixed(2));
  assert.strictEqual(JSON.stringify([Array.from(job.S.pos), Array.from(job.S.board), job.S.hand, job.S.disc, job.S.sel]), before);
}
// --- matrix solver on rock-paper-scissors
{
  const s = AI.solveMatrix(Float64Array.from([0, -1, 1, 1, 0, -1, -1, 1, 0]), 3, 3, 2000);
  assert.ok(s.x.every(q => Math.abs(q - 1 / 3) < 0.02) && Math.abs(s.v) < 0.01);
}
// --- heuristic search agent vs random, and timing
{
  const rng = AI.rng32(11), h = AI.makeAgent({ rng, K: 5 }), ra = randomAgent(rng);
  let w = 0, t0 = Date.now();
  for (let g = 0; g < 40; g++) { const y = g % 2 === 0; const r = playGame(R, y ? [h, ra] : [ra, h], rng); if (r.winner === (y ? 0 : 1)) w++; }
  console.log('heuristic search vs random:', w, '/ 40 wins,', ((Date.now() - t0) / 40).toFixed(0), 'ms/game');
  assert.ok(w >= 36);
  t0 = Date.now(); let rounds = 0; const res = [0, 0, 0];
  for (let g = 0; g < 20; g++) { const r = playGame(R, [h, h], rng); rounds += r.rounds; res[r.winner]++; }
  console.log('self-play:', ((Date.now() - t0) / 20).toFixed(0), 'ms/game, avg rounds', rounds / 20, 'Y/P/draw', res);
}
console.log('all engine tests passed');
