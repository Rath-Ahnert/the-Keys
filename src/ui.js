/* Phone UI. Rules come from engine.js, the opponent from ai.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const NAMES = ['Yellow', 'Purple'], CSSCOL = ['var(--yellow)', 'var(--purple)'];
  const PN = ['Sloop', 'Frigate', 'Pinnace', 'Pinnace', 'Pinnace'];
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  // Rules as written (what the standard network was trained on) and what the New game sheet starts with.
  const STD_V = { tieBreak: 'yellow', samePieceTwice: true, pinnaceTreasure: true, sinkBoth: true, mustMove: true, initiativeHigh: false, order: 'abab', game: 'std' };
  const DEF_V = { tieBreak: 'yellow', samePieceTwice: true, pinnaceTreasure: true, sinkBoth: true, mustMove: true, initiativeHigh: false, order: 'abab', game: 'std' };
  const GAMES = {
    std: { size: 9, numCards: 7, pieces: [1, 1, 1, 1, 1] },
    s3: { size: 7, numCards: 4, pieces: [1, 0, 1, 1, 0] },
    s4: { size: 7, numCards: 4, pieces: [1, 0, 1, 1, 1] },
  };
  const rulesOf = v => { const o = Object.assign({}, v, GAMES[v.game] || GAMES.std); delete o.game; return o; };
  // Which trained network (if any) knows these rules.
  function weightsFor(v) {
    const d = Object.keys(STD_V).filter(k => v[k] !== STD_V[k]).join(',');
    if (d === '') return window.KEYS_WEIGHTS;
    const W = window.KEYS_W || {};
    return d === 'samePieceTwice' ? W['one-order-per-piece'] : d === 'order' ? W['second-double'] : d === 'game' ? W[v.game === 's3' ? 'small-3' : 'small-4'] : undefined;
  }
  let cfg = { mode: 'hard', side: 0, v: Object.assign({}, DEF_V), opt: { undo: true, danger: false } };
  let S = null, R = null, human = [true, false], ai = null, token = 0;
  let ui = {}, hist = [], marks = new Map(), noClick = 0;

  // --- art
  const HULL = '<path d="M3 16h18l-3 5H6z"/>';
  const ART = [
    HULL + '<path d="M11.4 3h1.2v13h-1.2z"/><path d="M13.2 3.5l6.3 11h-6.3z"/><path d="M10.8 5.5L5 14.5h5.8z"/>',
    HULL + '<path d="M6 4h1v12H6zM11.5 2h1v14h-1zM17 4h1v12h-1z"/><path d="M4 5h5v3.6H4zM3.6 9.6h5.8v4.6H3.6zM9.5 3h5v4h-5zM9 8h6v6.2H9zM15 5h5v3.6h-5zM14.6 9.6h5.8v4.6h-5.8z" opacity=".92"/>',
    '<path d="M4 16h16l-3 4.5H7z"/><path d="M11.4 5h1.2v11h-1.2z"/><path d="M13.2 6l5.3 8.5h-5.3z"/><path d="M10.8 9L7.5 14.5h3.3z"/>',
  ];
  const pieceHTML = (i, cls) => {
    const t = i % 5, p = i >= 5 ? 1 : 0;
    return `<span class="piece ${t < 2 ? 'round' : 'sq'} ${p ? 'p' : 'y'} ${cls || ''}"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">${ART[Math.min(t, 2)]}</svg></span>`;
  };
  const chestHTML = p => `<svg class="chest" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3z" fill="${p ? '#8a2be2' : '#e09b00'}"/><path d="M3 12h18v8H3z" fill="${p ? '#6a1fb3' : '#b97a00'}"/><path d="M10.5 10h3v4.5h-3z" fill="#fff"/></svg>`;
  function cardSVG(c, p) {
    const col = p ? '#8a2be2' : '#e9a800';
    let s = `<svg viewBox="0 0 7 7" aria-hidden="true"><rect width="7" height="7" fill="#cfe6ee"/>`;
    for (const [dr, dc] of Keys.DEFAULT_CARDS[c].offs) s += `<rect x="${3 + dc}" y="${3 + dr}" width="1" height="1" fill="${col}"/>`;
    s += `<rect x="3" y="3" width="1" height="1" fill="#0d1e2c"/>`;
    for (let k = 1; k < 7; k++) s += `<path d="M${k} 0V7M0 ${k}H7" stroke="#5d8797" stroke-width=".06"/>`;
    s += `<text x="3.5" y="3.56" font-size=".95" font-weight="700" font-family="sans-serif" fill="#fff" text-anchor="middle" dominant-baseline="central">${Keys.DEFAULT_CARDS[c].init}</text></svg>`;
    return s;
  }

  // --- game flow
  function makeAI(side) {
    const A = KeysAI; let o;
    if (cfg.mode === 'easy') o = { K: 3, mix: 'uniform', noise: 0.5, setup: 'random', exact: false };
    else if (cfg.mode === 'medium') o = { K: 4 };
    else {
      o = { K: 6 };
      const w = weightsFor(cfg.v);
      if (w) { try { o.ev = A.netEval(A.Net.fromJSON(w)); } catch (e) {} }
    }
    return { side, agent: A.makeAgent(o), job: null };
  }
  const defaultLayout = p => {                             // capital ships at the back, pinnaces in front
    const H = R.HOME[p], back = p === 0 ? H.slice(3) : H.slice(0, 3), front = p === 0 ? H.slice(0, 3) : H.slice(3);
    const cap = [back[0], back[2]], pin = front.slice();
    return R.v.pieces.map((on, i) => !on ? -1 : i < 2 ? cap.shift() : pin.shift());
  };
  const bottom = () => (cfg.mode === 'hot' ? 0 : (human[0] ? 0 : 1));

  function newGame() {
    token++;
    R = Keys.makeRules(rulesOf(cfg.v)); S = new Keys.State(R);
    if (cfg.mode === 'hot') { human = [true, true]; ai = null; }
    else { const side = cfg.side === 2 ? (Math.random() < 0.5 ? 0 : 1) : cfg.side; human = [side === 0, side === 1]; ai = makeAI(1 - side); }
    ui = { stage: 'setup', who: human[0] ? 0 : 1, layout: [defaultLayout(0), defaultLayout(1)], swap: null, pick: [], pending: [null, null], actCard: null, actPiece: null, ask: null, pv: null, note: '' };
    hist = []; hide('ovOver'); render();
  }
  function confirmSetup() {
    if (cfg.mode === 'hot' && ui.who === 0) {
      ui.who = 1; ui.swap = null;
      return cover('Pass the phone to Purple', 'Purple arranges their ships in secret.', render);
    }
    for (const p of [0, 1]) S.setup(p, human[p] ? ui.layout[p] : ai.agent.setup(R, p));
    if (cfg.mode === 'hot') return cover('Both fleets are set', 'Put the phone where you can both see it. Yellow picks orders first.', beginRound);
    beginRound();
  }
  function beginRound() {
    ui.pending = [null, null]; ui.actCard = null; ui.actPiece = null; ui.ask = null; ui.pv = null;
    if (cfg.mode === 'hot') hist = [];
    ui.stage = 'select'; ui.who = human[0] ? 0 : 1;
    ui.pick = Keys.bitsOf(S.faceup[ui.who]);
    if (ai) { ai.job = new KeysAI.MatrixJob(S, ai.side, ai.agent.opts.ev, ai.agent.opts.K); pump(token); }
    save(); render();
  }
  function pump(tk) {
    if (tk !== token || !ai || !ai.job) return;
    if (ai.job.run(14)) { if (ui.stage === 'wait') finishSelect(); }
    else {
      const bar = $('prog'); if (bar) bar.style.width = progress() + '%';
      setTimeout(() => pump(tk), 0);
    }
  }
  const progress = () => (ai && ai.job ? Math.round(100 * ai.job.k / (ai.job.m * ai.job.n)) : 0);
  function lockOrders() {
    if (ui.pick.length !== 2) return;
    ui.pending[ui.who] = (1 << ui.pick[0]) | (1 << ui.pick[1]); ui.pv = null;
    if (cfg.mode === 'hot' && ui.who === 0) {
      ui.who = 1; ui.pick = Keys.bitsOf(S.faceup[1]);
      return cover('Pass the phone to Purple', 'Yellow has locked in their orders. Purple, pick yours.', render);
    }
    finishSelect();
  }
  function finishSelect() {
    if (ai) {
      if (!ai.job.done) { ui.stage = 'wait'; return render(); }
      ui.pending[ai.side] = ai.agent.selectInfo(S, ai.side, ai.job).mask; ai.job = null;
    }
    const [m0, m1] = ui.pending;
    S.select(m0, m1);
    const f = S.first, sums = [R.sum[m0], R.sum[m1]];
    ui.note = `${NAMES[f]} goes first` + (sums[0] === sums[1] ? ` (tied at ${sums[0]})` : ` (${sums[f]} against ${sums[1 - f]})`) + '.';
    ui.stage = 'resolve';
    if (cfg.mode === 'hot') return cover('Orders revealed', ui.note, nextTurn);
    nextTurn();
  }
  function nextTurn() {
    save();
    ui.actCard = null; ui.actPiece = null; ui.ask = null;
    if (S.phase === 'over') { ui.stage = 'over'; render(); return showOver(); }
    if (S.phase === 'select') return beginRound();
    if (human[S.turn]) {
      const left = Keys.bitsOf(S.sel[S.turn]);
      if (left.length === 1) ui.actCard = left[0];
    } else { const tk = token; setTimeout(() => { if (tk === token) aiMove(); }, 850); }
    render();
  }
  function describe(lm) {
    const who = human[lm.p] && cfg.mode !== 'hot' ? 'You' : NAMES[lm.p];
    if (lm.pass) return `${who} discarded order ${R.init[lm.card]} unused.`;
    let s = `${who} moved a ${PN[lm.piece % 5]} with order ${R.init[lm.card]}`;
    if (lm.cap >= 0) s += ` and sank ${human[1 - lm.p] && cfg.mode !== 'hot' ? 'your' : 'the'} ${PN[lm.cap % 5]}`;
    return s + '.';
  }
  function aiMove() {
    if (S.phase !== 'resolve' || human[S.turn]) return;
    S.play(ai.agent.move(S)); ui.note = describe(S.lastMove); ui.fresh = true; nextTurn();
  }
  function play(m) {
    if (cfg.opt.undo) {
      if (cfg.mode === 'hot') hist = [];                   // pass and play: only until the other captain replies
      hist.push({ j: JSON.parse(JSON.stringify(S.toJSON())), note: ui.note });
    }
    S.play(m); ui.note = describe(S.lastMove); ui.fresh = true; nextTurn();
  }
  function undo() {
    const h = hist.pop(); if (!h) return;
    token++; if (ai) ai.job = null;
    S = Keys.State.fromJSON(h.j); R = S.R;
    hide('ovOver');
    ui.stage = 'resolve'; ui.pending = [null, null]; ui.pick = []; ui.pv = null; ui.note = 'Move taken back.';
    nextTurn();
  }
  // Moves open to the captain whose turn it is; with an order tapped, only that order's.
  function myMoves() { return S.moves().filter(m => ui.actCard === null || Keys.mCard(m) === ui.actCard); }

  // --- input
  function tapCard(p, c) {
    if (ui.stage === 'select' && p === ui.who) {
      if (S.faceup[p] >> c & 1) return;
      const ok = S.selections(p).some(m => m >> c & 1);
      if (!ok) return;
      const at = ui.pick.indexOf(c);
      if (at >= 0) ui.pick.splice(at, 1);
      else {
        ui.pick.push(c);
        if (ui.pick.length > 2) { const drop = ui.pick.findIndex(x => !(S.faceup[p] >> x & 1)); ui.pick.splice(drop, 1); }
      }
      render();
    } else if (ui.stage === 'resolve' && S.phase === 'resolve' && p === S.turn && human[p] && (S.sel[p] >> c & 1)) {
      ui.actCard = ui.actCard === c && Keys.POP[S.sel[p]] > 1 ? null : c; ui.ask = null;
      if (ui.actPiece !== null && !myMoves().some(x => Keys.mPiece(x) === ui.actPiece && !Keys.isPass(x))) ui.actPiece = null;
      render();
    }
  }
  function tapCell(sq) {
    if (ui.stage === 'setup') {
      if (!R.HOME[ui.who].includes(sq)) return;
      if (ui.swap === null) ui.swap = sq;
      else {
        const a = ui.swap, L = ui.layout[ui.who];
        ui.layout[ui.who] = L.map(x => x === a ? sq : x === sq ? a : x); ui.swap = null;
      }
      return render();
    }
    if (ui.stage === 'select') {
      const b = S.board[sq];
      ui.pv = (b >= 0 && ((b >= 5 ? 1 : 0) === ui.who) && ui.pv !== sq) ? sq : null;
      return render();
    }
    if (ui.stage !== 'resolve' || S.phase !== 'resolve' || !human[S.turn]) return;
    const ms = myMoves().filter(x => !Keys.isPass(x)), b = S.board[sq];
    if (ui.actPiece !== null) {
      const hit = ms.filter(x => Keys.mPiece(x) === ui.actPiece && Keys.mTo(x) === sq);
      if (hit.length === 1) return play(hit[0]);
      if (hit.length > 1) { ui.ask = hit; return render(); }   // both orders reach it
    }
    ui.ask = null;
    ui.actPiece = b >= 0 && b !== ui.actPiece && ms.some(x => Keys.mPiece(x) === b) ? b : null;
    render();
  }
  function act() {
    if (ui.stage === 'setup') return confirmSetup();
    if (ui.stage === 'select') return lockOrders();
    if (ui.stage === 'resolve' && S.phase === 'resolve' && human[S.turn]) { const ps = myMoves().filter(Keys.isPass); if (ps.length === 1) play(ps[0]); }
  }

  // --- render
  const TINT = ['#ecdfae', '#ddd0e8'], PAPER = '#e9dfc8';
  let tint = PAPER;
  function setTint() {
    const split = ui.stage === 'select' || ui.stage === 'wait';
    const p = split || ui.stage === 'over' ? -1 : S.phase === 'resolve' ? S.turn : ui.who;
    let col = p === 0 || p === 1 ? TINT[p] : PAPER;
    if (split) {
      const r = $('board').getBoundingClientRect(), y = Math.round(r.top + r.height / 2) || '50%', b = bottom();
      col = `linear-gradient(${TINT[1 - b]} ${y}px, ${TINT[b]} ${y}px)`;
    }
    if (col === tint) return;
    const w = $('wipe'); document.body.style.background = tint; w.style.background = tint = col;
    if (!w.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = split ? 'inset(0 50% 0 50%)' : p === bottom() ? 'inset(100% 0 0 0)' : p < 0 ? 'inset(0 50% 0 50%)' : 'inset(0 0 100% 0)';
    w.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'ease-out' });
  }
  function render() {
    const a = document.activeElement, d = a && a.dataset;
    const keep = !d ? null : d.sq !== undefined ? `.cell[data-sq="${d.sq}"]` : d.c !== undefined ? `.card[data-p="${d.p}"][data-c="${d.c}"]` : null;
    $('roundTag').textContent = S.round ? 'Round ' + S.round : 'Setup';
    renderBoard(); const b = bottom();
    renderStrip($('stripTop'), 1 - b); renderStrip($('stripBot'), b);
    renderStatus(); setTint(); ui.fresh = false;
    if (keep) { const el = document.querySelector(keep); if (el && !el.disabled) el.focus(); }
  }
  // Squares the other fleet's revealed orders can still reach.
  function dangerSquares() {
    const out = new Set();
    if (!cfg.opt.danger || ui.stage !== 'resolve' || S.phase !== 'resolve') return out;
    const e = cfg.mode === 'hot' ? 1 - S.turn : ai.side;
    for (let i = e * 5; i < e * 5 + 5; i++) {
      if (S.pos[i] < 0 || (!R.v.samePieceTwice && S.lastPiece[e] === i)) continue;
      for (const c of Keys.bitsOf(S.sel[e])) for (const t of R.targets[c][S.pos[i]]) { const b = S.board[t]; if (!(b >= 0 && (b >= 5 ? 1 : 0) === e)) out.add(t); }
    }
    return out;
  }
  function renderBoard() {
    const flip = bottom() === 1, el = $('board'); let h = '';
    const tg = new Map(), can = new Set(), danger = dangerSquares();   // tg: square -> orders that reach it
    const mark = (t, c) => { if (!tg.has(t)) tg.set(t, []); tg.get(t).push(c); };
    if (ui.stage === 'resolve' && S.phase === 'resolve' && human[S.turn]) {
      for (const m of myMoves()) {
        if (Keys.isPass(m)) continue;
        can.add(Keys.mPiece(m));
        if (Keys.mPiece(m) === ui.actPiece) mark(Keys.mTo(m), Keys.mCard(m));
      }
    } else if (ui.stage === 'select' && ui.pv !== null) {
      for (const c of ui.pick) for (const t of R.targets[c][ui.pv]) { const b = S.board[t]; if (!(b >= 0 && ((b >= 5 ? 1 : 0) === ui.who))) mark(t, c); }
    }
    marks = tg;
    const lm = ui.stage === 'setup' ? null : S.lastMove;
    const N = R.N; el.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    for (let d = 0; d < R.NSQ; d++) {
      const sq = flip ? R.NSQ - 1 - d : d, r = (sq / N) | 0;
      let cls = 'cell', inner = '', occ = -1, say = `row ${r + 1} column ${sq % N + 1}`;
      if (r === (N - 1) / 2) { cls += ' open'; say += ', open sea'; }
      if (R.HOME[0].includes(sq)) cls += ' hy'; else if (R.HOME[1].includes(sq)) cls += ' hp';
      if (ui.stage === 'setup') { const k = ui.layout[ui.who].indexOf(sq); if (k >= 0) occ = ui.who * 5 + k; }
      else occ = S.board[sq];
      const tp = sq === R.TREASURE[0] ? 0 : sq === R.TREASURE[1] ? 1 : -1;
      if (tp >= 0) { inner += chestHTML(tp); say += `, ${NAMES[tp]} treasure`; }
      if (occ >= 0) {
        say += `, ${NAMES[occ >= 5 ? 1 : 0]} ${PN[occ % 5]}`;
        cls += ' occ'; let pc = '';
        if (ui.stage === 'setup' ? ui.swap === sq : (ui.actPiece === occ || ui.pv === sq)) pc = 'sel';
        else if (can.has(occ) && ui.actPiece === null) pc = 'can';
        inner += pieceHTML(occ, pc);
      } else if (ui.stage === 'setup' && ui.swap === sq) cls += ' to';
      if (lm && !lm.pass) { if (lm.from === sq) cls += ' from'; if (lm.to === sq) cls += ' to'; }
      if (danger.has(sq)) { cls += ' danger'; say += ', in enemy reach'; }
      if (tg.has(sq)) {
        const nums = tg.get(sq).map(c => R.init[c]).sort((x, y) => x - y);
        const kind = tp >= 0 && tp !== (ui.stage === 'select' ? ui.who : S.turn) ? ' win' : occ >= 0 ? ' cap' : '';
        cls += ' tgt'; inner += `<i class="mk${kind}${nums.length > 1 ? ' two' : ''}"><b>${nums.join('·')}</b></i>`;
        say += `, order ${nums.join(' or ')} moves here` + (kind === ' win' ? ' and takes the treasure' : kind ? ' and sinks it' : '');
      }
      h += `<button class="${cls}" data-sq="${sq}" aria-label="${say}">${inner}</button>`;
    }
    el.innerHTML = h;
    if (ui.fresh && lm && !lm.pass && !matchMedia('(prefers-reduced-motion: reduce)').matches) {   // slide the ship from where it was
      const a = el.querySelector(`[data-sq="${lm.from}"]`), b = el.querySelector(`[data-sq="${lm.to}"]`), pc = b && b.querySelector('.piece');
      if (a && pc && pc.animate) {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        pc.style.zIndex = 6;
        pc.animate([{ transform: `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.7,.3,1)' })
          .onfinish = () => { pc.style.zIndex = ''; };
      }
    }
  }
  function renderStrip(el, p) {
    const sel = ui.stage === 'select' && ui.who === p, inPlay = S.phase === 'resolve' || S.phase === 'over';
    const label = cfg.mode === 'hot' ? NAMES[p] : `${NAMES[p]}, ${human[p] ? 'you' : 'computer'}`;
    let meta = '', pill = '';
    if (inPlay && S.picked[p]) {
      const cs = Keys.bitsOf(S.picked[p]).map(c => R.init[c]);
      meta = `${cs.join(' + ')} = ${R.sum[S.picked[p]]}`; pill = `<span class="meta">${S.first === p ? 'moves 1st' : 'moves 2nd'}</span>`;
    } else if (S.phase === 'select') meta = `${Keys.POP[S.hand[p]] || R.NCARDS} in hand`;
    const sunk = [0, 1, 2, 3, 4].filter(i => S.round && R.v.pieces[i] && S.pos[p * 5 + i] < 0).length;
    let h = `<div class="who"><b>${label}</b>${pill}<span class="meta">${meta}</span><span class="sp"></span><span class="meta">${sunk ? sunk + ' sunk' : ''}</span></div><div class="cards">`;
    const avail = new Set(); if (S.phase === 'select') for (const m of S.selections(p)) for (const c of Keys.bitsOf(m)) avail.add(c);
    for (let c = 0; c < R.NCARDS; c++) {
      let cls = 'card', dis = true, say = `Order ${R.init[c]}`;
      if (ui.stage === 'setup') { /* all in hand */ }
      else if (inPlay) {
        if (S.picked[p] >> c & 1) {
          if (S.sel[p] >> c & 1) { cls += (ui.actCard === c && S.turn === p ? ' live' : ' picked'); dis = !(S.turn === p && human[p]); }
          else { cls += ' used'; say += ', carried out'; }
        } else if (S.hand[p] && !(S.hand[p] >> c & 1)) { cls += ' disc'; say += ', discarded'; }
      } else {
        if (S.faceup[p] >> c & 1) cls += ' picked forced';
        else if (!avail.has(c)) { cls += ' disc'; say += ', discarded'; }
        else if (sel) { dis = false; if (ui.pick.includes(c)) cls += ' picked'; }
      }
      if (/ picked| live/.test(cls)) say += ', selected';
      h += `<button class="${cls}" data-p="${p}" data-c="${c}" ${dis ? 'disabled' : ''} aria-label="${say}">${cardSVG(c, p)}</button>`;
    }
    el.innerHTML = h + '</div>';
    el.classList.toggle('active', sel || (S.phase === 'resolve' && S.turn === p));
  }
  function renderStatus() {
    const msg = $('msg'), b = $('bAct'); let t = '', sub = '', btn = '', en = true, bar = false, ask = '';
    const me = cfg.mode === 'hot' ? NAMES[ui.who] + ': ' : '';
    if (ui.stage === 'setup') { t = me + 'Arrange your fleet in the home bay.'; sub = 'Drag a ship to another bay square, or tap two squares to swap them. The chest is your treasure.'; btn = 'Set sail'; }
    else if (ui.stage === 'select') {
      t = me + (S.faceup[ui.who] ? 'Your last card is played. Pick one more from the rest.' : 'Pick 2 orders for this round.');
      sub = ui.note; btn = 'Lock in'; en = ui.pick.length === 2;
    } else if (ui.stage === 'wait') { t = 'The computer is choosing its orders...'; bar = true; }
    else if (ui.stage === 'resolve' && S.phase === 'resolve') {
      sub = ui.note;
      if (!human[S.turn]) t = `${NAMES[S.turn]} is moving...`;
      else {
        const who = cfg.mode === 'hot' ? NAMES[S.turn] + ': ' : '';
        const ms = myMoves(), real = ms.filter(m => !Keys.isPass(m)), ps = ms.filter(Keys.isPass);
        const one = ps.length === 1 ? ' ' + R.init[Keys.mCard(ps[0])] : '';
        if (ui.ask) {
          t = who + 'Both orders reach that square. Which one?';
          ask = ui.ask.map(m => `<button class="btn" data-m="${m}">Order ${R.init[Keys.mCard(m)]}</button>`).join('');
        } else if (!real.length) {
          t = who + (ps.length > 1 ? 'Neither order has a legal move. Tap the one to discard first.' : `Order${one} has no legal move.`);
          if (one) btn = 'Discard order' + one;
        } else {
          t = who + (ui.actPiece !== null ? 'Tap a marked square to move there.'
            : ui.actCard === null ? 'Tap a ship to see where your orders take it.' : `Order ${R.init[ui.actCard]}: tap a ship.`);
          if (ui.actPiece !== null && ui.actCard === null) sub = 'The number on a square is the order that reaches it.';
          if (one) btn = (R.v.mustMove ? 'Discard order' : 'Skip order') + one;
          else if (ps.length > 1) sub = 'To skip an order, tap its card first.';
        }
      }
    } else if (ui.stage === 'over') { t = overTitle(); sub = ui.note; }
    msg.innerHTML = esc(t) + (sub ? `<small>${esc(sub)}</small>` : '') + (bar ? `<span class="bar"><i id="prog" style="width:${progress()}%"></i></span>` : '');
    $('askBox').innerHTML = ask;
    b.hidden = !btn; b.textContent = btn; b.disabled = !en;
    $('bUndo').hidden = !cfg.opt.undo; $('bUndo').disabled = !(hist.length && ui.stage !== 'setup');
  }
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function overTitle() {
    if (S.winner === 2) return 'Draw';
    if (cfg.mode === 'hot') return NAMES[S.winner] + ' wins';
    return human[S.winner] ? 'You win' : 'You lose';
  }
  function showOver() {
    $('overTitle').textContent = overTitle();
    const w = NAMES[S.winner];
    $('overText').textContent = S.winType === 'treasure' ? `${w} captured the treasure in round ${S.round}.`
      : S.winType === 'sink' ? `${w} sank ${!R.v.pieces[1] ? 'the Sloop' : cfg.v.sinkBoth ? 'both the Sloop and the Frigate' : 'a capital ship'} in round ${S.round}.`
      : 'Nobody broke through in 60 rounds.';
    const tk = token; setTimeout(() => { if (tk === token) show('ovOver'); }, 700);
  }

  // --- overlays, settings
  let back = null;
  const show = id => {
    if (!document.querySelector('.overlay.on')) back = document.activeElement;
    $(id).classList.add('on'); const f = $(id).querySelector('.x, .btn.primary'); if (f) f.focus();
  };
  const hide = id => {
    if (!$(id).classList.contains('on')) return;
    $(id).classList.remove('on'); if (back && back.isConnected) back.focus(); back = null;
  };
  const DISMISS = ['ovRules', 'ovNew', 'ovOver'];              // sheets that close on Escape or a tap outside
  let coverNext = null;
  function cover(title, text, next) { $('coverTitle').textContent = title; $('coverText').textContent = text; coverNext = next; show('ovCover'); render(); }
  function seg(id, val, on) {
    const el = $(id); const paint = () => el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === String(val())));
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { on(b.dataset.v); paint(); syncNew(); } }); return paint;
  }
  let paintMode, paintSide;
  function syncNew() {
    $('sideBox').style.display = cfg.mode === 'hot' ? 'none' : '';
    $('aiNote').textContent = cfg.mode === 'hard'
      ? (weightsFor(readV()) ? 'Hard uses the self-play trained evaluator.' : 'Hard uses the hand-written evaluator here: no network has been trained for this mix of rules.')
      : cfg.mode === 'hot' ? 'Two players share this phone. Orders are picked in secret, one after the other.' : '';
  }
  function readV() {
    return { tieBreak: $('vTie').value, samePieceTwice: !$('vOnce').checked, pinnaceTreasure: $('vPinn').checked, sinkBoth: $('vBoth').checked, mustMove: $('vMust').checked, initiativeHigh: $('vHigh').checked, order: $('vOrder').value, game: $('vGame').value };
  }
  function openNew() {
    $('vTie').value = cfg.v.tieBreak; $('vOnce').checked = !cfg.v.samePieceTwice; $('vPinn').checked = cfg.v.pinnaceTreasure;
    $('vOrder').value = cfg.v.order; $('vGame').value = cfg.v.game;
    $('vBoth').checked = cfg.v.sinkBoth; $('vMust').checked = cfg.v.mustMove; $('vHigh').checked = cfg.v.initiativeHigh;
    $('oUndo').checked = cfg.opt.undo; $('oDanger').checked = cfg.opt.danger;
    paintMode(); paintSide(); syncNew(); show('ovNew');
  }

  // --- persistence
  function snapshot() { return { cfg, human, S: S && S.phase !== 'setup' ? S.toJSON() : null }; }
  function save() { store.set('keys.cfg', cfg); store.set('keys.game', snapshot()); }
  function restore(d) {
    if (d && d.cfg) cfg = Object.assign(cfg, d.cfg, { v: Object.assign({}, DEF_V, d.cfg.v) });
    if (!d || !d.S || d.S.phase === 'over' || cfg.mode === 'hot' && d.S.phase === 'select') return false;
    try {
      S = Keys.State.fromJSON(d.S); R = S.R; human = d.human; token++;
      ai = cfg.mode === 'hot' ? null : makeAI(human[0] ? 1 : 0);
      ui = { stage: 'resolve', who: 0, layout: [defaultLayout(0), defaultLayout(1)], swap: null, pick: [], pending: [null, null], actCard: null, actPiece: null, ask: null, pv: null, note: '' };
      hist = [];
      if (S.phase === 'select') beginRound(); else nextTurn();
      return true;
    } catch (e) { return false; }
  }

  // --- pointer extras: hover or press-and-hold shows which order reaches a square; drag swaps ships during setup
  function wirePointer() {
    const board = $('board'); let drag = null, hold = 0;
    const cellAt = e => { const c = e.target.closest && e.target.closest('.cell'); return c ? +c.dataset.sq : -1; };
    const light = sq => {
      const cs = marks.get(sq) || [], p = ui.stage === 'select' ? ui.who : S.turn;
      document.querySelectorAll('.card.hov').forEach(c => c.classList.remove('hov'));
      for (const c of cs) { const el = document.querySelector(`.card[data-p="${p}"][data-c="${c}"]`); if (el) el.classList.add('hov'); }
    };
    board.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') light(cellAt(e)); });
    board.addEventListener('pointerleave', () => light(-1));
    board.addEventListener('focusin', e => light(cellAt(e)));
    board.addEventListener('pointerdown', e => {
      const sq = cellAt(e); if (sq < 0) return;
      if (ui.stage === 'setup' && ui.layout[ui.who].includes(sq)) drag = { sq, x: e.clientX, y: e.clientY, id: e.pointerId, ghost: null, src: null };
      else if (e.pointerType !== 'mouse' && marks.has(sq)) hold = setTimeout(() => { light(sq); noClick = Infinity; }, 350);
    });
    addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.ghost) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        drag.src = board.querySelector(`[data-sq="${drag.sq}"] .piece`); if (!drag.src) { drag = null; return; }
        const r = drag.src.getBoundingClientRect(); drag.w = r.width;
        drag.ghost = drag.src.cloneNode(true); drag.ghost.classList.add('ghost');
        drag.ghost.style.width = drag.ghost.style.height = r.width + 'px';
        document.body.appendChild(drag.ghost); drag.src.style.opacity = .3;
      }
      drag.ghost.style.left = e.clientX - drag.w / 2 + 'px'; drag.ghost.style.top = e.clientY - drag.w / 2 + 'px';
    });
    const end = (e, drop) => {
      clearTimeout(hold); if (noClick === Infinity) { noClick = Date.now(); light(-1); }
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null; if (!d.ghost) return;
      d.ghost.remove(); noClick = Date.now(); ui.swap = null;
      const t = drop && document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest('.cell'), sq = c ? +c.dataset.sq : -1;
      if (sq >= 0 && sq !== d.sq && R.HOME[ui.who].includes(sq)) ui.layout[ui.who] = ui.layout[ui.who].map(x => x === d.sq ? sq : x === sq ? d.sq : x);
      render();
    };
    addEventListener('pointerup', e => end(e, true)); addEventListener('pointercancel', e => end(e, false));
  }

  // --- boot
  function fit() {
    const w = $('boardWrap'), side = Math.floor(Math.min(w.clientWidth, w.clientHeight - 56));
    if (side > 0) $('board').style.width = side + 'px';
  }
  function boot(hot) {
    paintMode = seg('segMode', () => cfg.mode, v => { cfg.mode = v; });
    paintSide = seg('segSide', () => cfg.side, v => { cfg.side = +v; });
    for (const id of ['vTie', 'vOnce', 'vPinn', 'vBoth', 'vMust', 'vHigh', 'vOrder', 'vGame']) $(id).addEventListener('change', syncNew);
    $('board').addEventListener('click', e => { const c = e.target.closest('.cell'); if (c && Date.now() - noClick > 400) tapCell(+c.dataset.sq); });
    wirePointer();
    $('askBox').addEventListener('click', e => { const b = e.target.closest('button'); if (b) play(+b.dataset.m); });
    $('bUndo').addEventListener('click', undo);
    for (const [id, k] of [['oUndo', 'undo'], ['oDanger', 'danger']]) $(id).addEventListener('change', () => {
      cfg.opt[k] = $(id).checked; if (!cfg.opt.undo) hist = [];
      store.set('keys.cfg', cfg); if (S.phase !== 'setup') store.set('keys.game', snapshot()); render();
    });
    for (const id of DISMISS) $(id).addEventListener('click', e => { if (e.target === $(id) || e.target.closest('.x')) hide(id); });
    addEventListener('keydown', e => { if (e.key === 'Escape') { const id = DISMISS.find(x => $(x).classList.contains('on')); if (id) hide(id); } });
    $('jump').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $(b.dataset.go).scrollIntoView({ block: 'start' }); });
    for (const id of ['stripTop', 'stripBot']) $(id).addEventListener('click', e => { const c = e.target.closest('.card'); if (c && !c.disabled) tapCard(+c.dataset.p, +c.dataset.c); });
    $('bAct').addEventListener('click', act);
    $('bNew').addEventListener('click', openNew); $('bCancelNew').addEventListener('click', () => hide('ovNew'));
    $('bStart').addEventListener('click', () => { cfg.v = readV(); store.set('keys.cfg', cfg); hide('ovNew'); newGame(); });
    $('bRules').addEventListener('click', () => show('ovRules')); $('bCloseRules').addEventListener('click', () => hide('ovRules'));
    $('bCover').addEventListener('click', () => { hide('ovCover'); const n = coverNext; coverNext = null; if (n) n(); });
    $('bAgain').addEventListener('click', newGame); $('bSeeBoard').addEventListener('click', () => hide('ovOver'));
    addEventListener('resize', () => { fit(); if (S) setTint(); });
    const saved = (hot && hot.S !== undefined) ? hot : store.get('keys.game');
    const c0 = store.get('keys.cfg'); if (c0) cfg = Object.assign(cfg, c0, { v: Object.assign({}, DEF_V, c0.v) });
    // Settings version 3: start from the rules as written. Rules and any unfinished game saved by earlier versions are reset once.
    const old = store.get('keys.ver') !== 3;
    if (old) { cfg.v = Object.assign({}, DEF_V); store.set('keys.ver', 3); store.set('keys.cfg', cfg); }
    const ok = !old && restore(saved);
    if (!ok) newGame();
    $('legend').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(c => `<span class="card">${cardSVG(c, 0)}</span>`).join('');
    fit(); requestAnimationFrame(fit);
  }
  boot({});
})();
