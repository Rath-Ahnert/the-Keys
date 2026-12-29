/* Worker-thread pool that plays batches of games in parallel. */
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads');
const os = require('os');

if (!isMainThread) {
  const Keys = require('../src/engine.js');
  const AI = require('../src/ai.js');
  const { playGame } = require('./play.js');
  const { build } = require('./agents.js');
  parentPort.on('message', job => {
    const rng = AI.rng32(job.seed);
    const R = Keys.makeRules(job.variant);
    const a = build(job.agents[0], rng);
    const same = job.agents.length === 1;
    const b = same ? a : build(job.agents[1], rng);
    const out = [];
    for (let g = 0; g < job.games; g++) {
      // seat 0 = agents[0]. When swapping, agents[0] plays Purple.
      const swap = !same && job.alternate && (g % 2 === 1);
      const r = playGame(R, swap ? [b, a] : [a, b], rng, { record: job.record });
      r.swap = swap;
      out.push(r);
    }
    parentPort.postMessage(out);
  });
} else {
  class Pool {
    constructor(n) {
      this.n = n || Math.max(1, os.cpus().length - 2);
      this.workers = []; for (let i = 0; i < this.n; i++) this.workers.push(new Worker(__filename));
    }
    // job: { variant, agents: [spec] | [specA, specB], games, record, alternate, seed } -> array of game results
    async run(job) {
      const per = Math.ceil(job.games / this.n);
      const parts = await Promise.all(this.workers.map((w, i) => new Promise((res, rej) => {
        const games = Math.min(per, job.games - i * per);
        if (games <= 0) return res([]);
        const ok = m => { w.off('error', bad); res(m); }, bad = e => { w.off('message', ok); rej(e); };
        w.once('message', ok); w.once('error', bad);
        w.postMessage(Object.assign({}, job, { games: games + (job.alternate && games % 2 ? 1 : 0), seed: (job.seed || 1) * 7919 + i * 104729 + 17 }));
      })));
      return [].concat(...parts);
    }
    close() { for (const w of this.workers) w.terminate(); }
  }
  module.exports = { Pool };
}
