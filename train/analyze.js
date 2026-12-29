/* Balance / degenerate-strategy report for one or more rules variants.
 *
 *   node train/analyze.js [--variants standard,tie-alternate | all] [--games 600]
 *                         [--probeGames 200] [--agent auto|nn|heur] [--K 5] [--tag name]
 *
 * For each variant: strong-agent self-play statistics, then a set of deliberately
 * one-dimensional "probe" strategies played against the strong agent. A probe that
 * holds its own means the simple strategy is close to optimal - i.e. degenerate.
 * Writes reports/<variant>[-tag].json and reports/summary[-tag].md.
 */
'use strict';
const fs = require('fs'), path = require('path');
const Keys = require('../src/engine.js');
const { Pool } = require('./pool.js');
const { PROBES } = require('./agents.js');
const VARIANTS = require('./variants.js');

const args = {}; process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) args[a.slice(2)] = all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true; });
const names = !args.variants || args.variants === 'all' ? Object.keys(VARIANTS) : args.variants.split(',');
const GAMES = +(args.games || 600), PG = +(args.probeGames || 200), K = +(args.K || 5), tag = args.tag ? '-' + args.tag : '';
const outDir = path.join(__dirname, '..', 'reports'); fs.mkdirSync(outDir, { recursive: true });
const pct = x => (100 * x).toFixed(1) + '%';
const pairName = m => Keys.bitsOf(m).map(c => c + 1).join('+');

function summarise(games, R) {
  const NC = R.NCARDS;
  const n = games.length, s = { games: n };
  const w = [0, 0, 0], types = {}, rounds = [], hist = {};
  let firstWins = 0, decided = 0, ties = 0, totRounds = 0, ent = 0, entN = 0, pure = 0, selN = 0, caps = 0, same = 0, coverW = 0, coverN = 0;
  const pick = new Array(NC).fill(0), moved = new Array(NC).fill(0), passed = new Array(NC).fill(0), winCard = new Array(NC).fill(0);
  const winPiece = [0, 0, 0], capType = [0, 0, 0], pieceMoves = [0, 0, 0], r1 = {};
  for (const g of games) {
    const L = g.log; w[g.winner]++; types[g.winType] = (types[g.winType] || 0) + 1; rounds.push(g.rounds);
    hist[Math.min(g.rounds, 12)] = (hist[Math.min(g.rounds, 12)] || 0) + 1;
    totRounds += L.firsts.length; ties += L.ties;
    if (g.winner < 2) { decided++; if (L.lastFirst === g.winner) firstWins++; winCard[L.winCard]++; winPiece[L.winPiece]++; }
    for (const e of L.entropy) { ent += e; entN++; } pure += L.pure; selN += L.selRounds;
    for (const p of [0, 1]) { for (const m of L.pairs[p]) for (const c of Keys.bitsOf(m)) pick[c]++; const k = pairName(L.pairs[p][0]); r1[k] = (r1[k] || 0) + 1; }
    for (let c = 0; c < NC; c++) { moved[c] += L.cardMoves[c]; passed[c] += L.cardPass[c]; }
    for (let t = 0; t < 3; t++) { capType[t] += L.capByType[t]; pieceMoves[t] += L.pieceMoves[t]; }
    caps += L.captures[0] + L.captures[1]; same += L.samePieceBoth;
    for (const p of [0, 1]) if (L.setup[p].includes(R.TREASURE[p])) { coverN++; if (g.winner === p) coverW++; }
  }
  rounds.sort((a, b) => a - b);
  const tp = pick.reduce((a, b) => a + b, 0), tm = moved.reduce((a, b) => a + b, 0);
  s.yellow = w[0] / n; s.purple = w[1] / n; s.draw = w[2] / n;
  s.seatZ = (w[0] - w[1]) / Math.sqrt(Math.max(1, w[0] + w[1]));
  s.winTypes = Object.fromEntries(Object.entries(types).map(([k, v]) => [k, v / n]));
  s.roundsMean = rounds.reduce((a, b) => a + b, 0) / n; s.roundsMedian = rounds[n >> 1]; s.roundsP90 = rounds[Math.floor(n * 0.9)];
  s.roundsHist = hist; s.endBy3 = rounds.filter(r => r <= 3).length / n;
  s.firstInLastRoundWins = decided ? firstWins / decided : null;
  s.tieRate = ties / totRounds;
  s.mixEntropyBits = entN ? ent / entN : null; s.pureShare = selN ? pure / selN : null;
  s.cardPickShare = pick.map(x => x / tp); s.cardMoveShare = moved.map(x => x / tm); s.cardPassRate = passed.map((x, c) => x / Math.max(1, x + moved[c]));
  s.winCardShare = winCard.map(x => x / Math.max(1, decided)); s.winPieceShare = winPiece.map(x => x / Math.max(1, decided));
  s.capturesPerGame = caps / n; s.capTypeShare = capType.map(x => x / Math.max(1, caps)); s.pieceMoveShare = pieceMoves.map(x => x / tm);
  s.samePieceBothOrders = same / (totRounds * 2);
  s.round1Pairs = Object.entries(r1).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [k, v / (2 * n)]);
  s.treasureCovered = coverN ? { share: coverN / (2 * n), winRate: coverW / coverN } : { share: 0, winRate: null };
  return s;
}

function flags(s, probes) {
  const f = [];
  if (Math.abs(s.seatZ) > 2.6) f.push(`Seat bias: Yellow wins ${pct(s.yellow)} vs Purple ${pct(s.purple)} (z = ${s.seatZ.toFixed(1)}).`);
  if (s.endBy3 > 0.5) f.push(`Blitz: ${pct(s.endBy3)} of games are over by round 3 (median ${s.roundsMedian}).`);
  if (s.draw > 0.1) f.push(`Stalls: ${pct(s.draw)} of games hit the round cap.`);
  if (s.pureShare !== null && s.pureShare > 0.6) f.push(`Little bluffing: ${pct(s.pureShare)} of order choices have a single clearly best pair.`);
  if (s.firstInLastRoundWins > 0.75) f.push(`Initiative decides: the winner resolved first in the final round ${pct(s.firstInLastRoundWins)} of the time.`);
  const wt = s.winTypes; if ((wt.treasure || 0) > 0.85 || (wt.sink || 0) > 0.85) f.push(`One win condition dominates: treasure ${pct(wt.treasure || 0)}, sinking ${pct(wt.sink || 0)}.`);
  s.cardPickShare.forEach((x, c) => { const even = 1 / s.cardPickShare.length; if (x < even / 2) f.push(`Order ${c + 1} is rarely picked (${pct(x)}; even share is ${pct(even)}).`); if (x > even * 1.7) f.push(`Order ${c + 1} is picked very often (${pct(x)}).`); });
  for (const p of probes) if (p.score >= 0.45 && p.name !== 'pure') f.push(`Simple strategy holds up: '${p.name}' scores ${pct(p.score)} against the strong agent.`);
  const pure = probes.find(p => p.name === 'pure'); if (pure && pure.score >= 0.47) f.push(`Mixing barely matters: never-bluffing 'pure' play scores ${pct(pure.score)}.`);
  return f;
}

(async function main() {
  const pool = new Pool(args.workers ? +args.workers : undefined), all = [];
  for (const name of names) {
    if (!VARIANTS[name]) { console.error('unknown variant', name); continue; }
    const variant = Object.assign({}, VARIANTS[name]); const desc = variant.desc; delete variant.desc;
    const wfile = path.join(__dirname, '..', 'weights', name + '.json');
    const useNN = args.agent === 'nn' || ((args.agent || 'auto') === 'auto' && fs.existsSync(wfile));
    if (useNN && !fs.existsSync(wfile)) { console.error(`no weights for ${name}; run: node train/train.js --variant ${name}`); continue; }
    const weights = useNN ? JSON.parse(fs.readFileSync(wfile)) : undefined;
    const main = { type: useNN ? 'nn' : 'heur', weights, K, setup: 'eval', setupTemp: 0.08 };
    const t0 = Date.now();
    const games = await pool.run({ variant, agents: [main], games: GAMES, seed: 4242 });
    const s = summarise(games, Keys.makeRules(variant));
    const probes = [];
    for (const pn of Object.keys(PROBES)) {
      const res = await pool.run({ variant, agents: [{ type: pn, weights, K, setup: 'eval', setupTemp: 0.08 }, main], games: PG, alternate: true, seed: 99 + probes.length });
      let w = 0, d = 0, asY = 0, nY = 0; for (const g of res) { const pw = g.winner < 2 && ((g.winner === 0) !== g.swap); if (g.winner === 2) d++; else if (pw) w++; if (!g.swap) { nY++; if (pw) asY++; } }
      probes.push({ name: pn, desc: PROBES[pn], score: (w + d / 2) / res.length, asYellow: asY / nY, games: res.length });
    }
    const rep = { variant: name, desc, rules: Keys.makeRules(variant).v, agent: useNN ? `neural (gen ${weights.gen})` : 'heuristic', K, stats: s, probes };
    rep.flags = flags(s, probes);
    fs.writeFileSync(path.join(outDir, name + tag + '.json'), JSON.stringify(rep, null, 1));
    all.push(rep);
    console.log(`${name}: Y ${pct(s.yellow)} P ${pct(s.purple)} D ${pct(s.draw)} | rounds ${s.roundsMean.toFixed(1)} | ${rep.flags.length} flags | ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  pool.close();
  // ---- markdown
  let md = `# The Keys - variant analysis\n\n${GAMES} self-play games per variant, search width K=${K}; probes ${PG} games each.\n\n`;
  md += '| Variant | Agent | Yellow | Purple | Draw | Rounds (mean / median) | Over by R3 | Treasure / Sink | 1st-in-final-round wins | Pure choices | Flags |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
  for (const r of all) { const s = r.stats; md += `| ${r.variant} | ${r.agent} | ${pct(s.yellow)} | ${pct(s.purple)} | ${pct(s.draw)} | ${s.roundsMean.toFixed(1)} / ${s.roundsMedian} | ${pct(s.endBy3)} | ${pct(s.winTypes.treasure || 0)} / ${pct(s.winTypes.sink || 0)} | ${pct(s.firstInLastRoundWins || 0)} | ${s.pureShare === null ? '-' : pct(s.pureShare)} | ${r.flags.length} |\n`; }
  for (const r of all) {
    const s = r.stats;
    md += `\n## ${r.variant}\n\n${r.desc}. Agent: ${r.agent}.\n\n`;
    md += r.flags.length ? r.flags.map(f => `- **${f}**`).join('\n') + '\n\n' : 'No flags raised.\n\n';
    md += `- Game length: ${Object.entries(s.roundsHist).map(([k, v]) => `R${k}${k === '12' ? '+' : ''}: ${pct(v / s.games)}`).join(', ')}\n`;
    md += `- Ties in initiative: ${pct(s.tieRate)} of rounds. Same ship used for both orders: ${pct(s.samePieceBothOrders)} of player-rounds.\n`;
    md += `- Order picks : ${s.cardPickShare.map(pct).join(', ')}\n- Winning order : ${s.winCardShare.map(pct).join(', ')}\n`;
    md += `- Unusable-order rate : ${s.cardPassRate.map(pct).join(', ')}\n`;
    md += `- Round 1 pairs: ${s.round1Pairs.map(([k, v]) => `${k} (${pct(v)})`).join(', ')}\n`;
    md += `- Winning ship: Sloop ${pct(s.winPieceShare[0])}, Frigate ${pct(s.winPieceShare[1])}, Pinnace ${pct(s.winPieceShare[2])}. Moves by ship: ${s.pieceMoveShare.map(pct).join(' / ')}.\n`;
    md += `- Captures per game ${s.capturesPerGame.toFixed(2)} (Sloop/Frigate/Pinnace share ${s.capTypeShare.map(pct).join(' / ')}). Equilibrium mix entropy ${s.mixEntropyBits === null ? '-' : s.mixEntropyBits.toFixed(2)} bits.\n`;
    md += `- Starting with a ship on own treasure: ${pct(s.treasureCovered.share)} of setups, win rate ${s.treasureCovered.winRate === null ? '-' : pct(s.treasureCovered.winRate)}.\n\n`;
    md += '| Probe strategy | Score vs strong agent | As Yellow | What it does |\n|---|---|---|---|\n';
    for (const p of r.probes) md += `| ${p.name} | ${pct(p.score)} | ${pct(p.asYellow)} | ${p.desc} |\n`;
  }
  fs.writeFileSync(path.join(outDir, 'summary' + tag + '.md'), md);
  console.log('wrote reports/summary' + tag + '.md');
})();
