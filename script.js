const $ = (s, e = document) => e.querySelector(s);
const G = s => s.split(' ').map(r => [...r].map(Number));
const A = G('2212 3332 1214 4130'), B = G('23112 42122 33323 24141 14330'), C = G('533244 334424 141242 341323 432444 235230'), P = G('1231 3112 3213 2330'), Q = G('21343 11212 41123 41324 33430');
const N = ['Up', 'Right', 'Down', 'Left'], D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const arrow = d => `<svg viewBox="0 0 24 24" style="transform:rotate(${d * 90}deg)" aria-hidden="true"><path d="M12 3 4 13h5v8h6v-8h5z" fill="currentColor"/></svg>`;
const bot = d => `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${d * 90}deg);color:#1F3F52"><path d="M12 1l5 6H7z" fill="#B3411A"/><rect x="4" y="8" width="16" height="14" rx="4" fill="currentColor"/><circle cx="9" cy="13" r="2" fill="#fff"/><circle cx="15" cy="13" r="2" fill="#fff"/></svg>`;
let S = { p: {}, t: {} }; try { S = JSON.parse(localStorage.np) || S } catch (e) { }
const save = () => { try { localStorage.np = JSON.stringify(S) } catch (e) { } };
const pop = (h, t) => { const d = $('#pop'); $('h2', d).textContent = h; $('p', d).textContent = t; if (!d.open) d.showModal() };
const el = (box, html = '') => { const e = document.createElement('div'); e.innerHTML = html; box.append(e); return e };
const click = (e, f) => e.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset; f(a, v, b); if (!b.isConnected) e.querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({ preventScroll: true }) };
const btn = (a, label, v = '', x = '') => `<button data-a="${a}" data-v="${v}" ${x}>${label}</button>`;
const say = (e, t) => $('.msg', e).textContent = t;
const ends = (i, n) => i == 0 ? ' start' : i == n * n - 1 ? ' end' : '';
const grid = (n, f, mark) => `<div class="grid" style="--n:${n}">${Array.from({ length: n * n }, (_, i) => { const [h, c = ''] = f(i); return `<button class="cell ${c}${mark ? ends(i, n) : ''}" data-a="cell" data-v="${i}" data-drop="${i}" aria-label="Row ${(i / n | 0) + 1} column ${i % n + 1} ${h.replace(/<[^>]*>/g, ' ')}">${h}</button>` }).join('')}</div>`;
const step1 = (i, d, k, n) => { const r = (i / n | 0) + D[d][0] * k, c = i % n + D[d][1] * k; return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c };

/* drag: drop sends a click with the target square; a plain tap clicks the button */
let dragged = false;
addEventListener('pointerdown', e => {
  const s = e.target.closest('[data-drag]'); if (!s) return; const x = e.clientX, y = e.clientY; let g;
  const mv = m => { if (!g && Math.hypot(m.clientX - x, m.clientY - y) > 8) { g = s.cloneNode(true); g.className = 'ghost btn'; document.body.append(g) } if (g) { g.style.left = m.clientX + 'px'; g.style.top = m.clientY + 'px' } };
  const up = u => {
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!g) return; g.remove(); dragged = true; setTimeout(() => dragged = false, 50);
    const t = u.type == 'pointerup' && document.elementFromPoint(u.clientX, u.clientY)?.closest('[data-drop]'); if (t && s.ondropped) s.ondropped(t.dataset.drop)
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up)
});
addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault() } }, true);
const drags = (e, f) => e.querySelectorAll('[data-drag]').forEach(s => s.ondropped = t => f(s.dataset.drag, +t));

/* hopping: a flying copy of the robot jumps square by square while the real one is hidden */
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function hop(gr, from, to, d, after = () => { }) {
  const c = gr.querySelectorAll('.cell'), n = Math.round(Math.sqrt(c.length)), a = c[from], z = c[to], k = Math.abs((to / n | 0) - (from / n | 0)) + Math.abs(to % n - from % n);
  if (calm() || !k) return after();
  const real = z.querySelector('svg'), g = document.createElement('div'); g.className = 'hopper'; g.innerHTML = bot(d);
  Object.assign(g.style, { left: a.offsetLeft + 'px', top: a.offsetTop + 'px', width: a.offsetWidth + 'px', height: a.offsetHeight + 'px' }); gr.append(g);
  if (real) real.style.visibility = 'hidden'; z.classList.add('landing');
  const dx = (z.offsetLeft - a.offsetLeft) / k, dy = (z.offsetTop - a.offsetTop) / k, at = (i, up = 0, sc = '1,1') => `translate(${dx * i}px,${dy * i - up}px) scale(${sc})`, fr = [{ transform: at(0) }];
  for (let i = 0; i < k; i++)fr.push({ transform: at(i + .5, a.offsetHeight * .45, '1.5,1.5') }, { transform: at(i + 1, 0, '1.2,.8') }, { transform: at(i + 1) });
  const ms = k * 380; g.animate(fr, { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(() => { g.remove(); if (real) real.style.visibility = ''; z.classList.remove('landing'); if (gr.isConnected) after() }, ms)
}

/* trail: a line through every landing square; the newest part draws itself */
function trailSvg(n, path, fresh) {
  const p = i => [(i % n + .5) * 100 / n, ((i / n | 0) + .5) * 100 / n];
  return `<svg class="trail" viewBox="0 0 100 100" aria-hidden="true" style="--w:${12 / n}">${path.slice(1).map((t, i) => { const [x, y] = p(path[i]), [u, v] = p(t), last = fresh && i == path.length - 2; return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" pathLength="1" ${last ? `class="fresh" style="animation-duration:${(Math.abs(x - u) + Math.abs(y - v)) * n / 100 * 380}ms"` : ''}/>` }).join('')}${path.map(i => `<circle cx="${p(i)[0]}" cy="${p(i)[1]}" r="${14 / n}"/>`).join('')}</svg>`
}

function confetti() {
  if (calm()) return; const d = $('#pop'), box = el(d.open ? d : document.body); box.className = 'confetti';
  for (let i = 0; i < 140; i++) {
    const c = el(box); c.style.left = Math.random() * 100 + 'vw'; c.style.background = ['#3A9BB8', '#B3411A', '#F2C14E', '#5BA85A', '#8E5BB5'][i % 5];
    c.animate([{ transform: 'translateY(-10vh) rotate(0)' }, { transform: `translate(${Math.random() * 160 - 80}px,110vh) rotate(${Math.random() * 1000}deg)` }], { duration: 1800 + Math.random() * 1800, delay: Math.random() * 600, fill: 'both', easing: 'ease-in' })
  }
  setTimeout(() => box.remove(), 4300)
}

/* random solvable n x n maze: walk a route from START to END first, then fill the other squares */
function randomMaze(n) {
  const max = Math.min(5, n - 1), rnd = a => a[Math.random() * a.length | 0];
  for (; ;) {
    const f = Array.from({ length: n * n }, () => 1 + (Math.random() * max | 0)), used = [0]; let at = 0;
    while (at != n * n - 1) {
      const opts = []; for (let d = 0; d < 4; d++)for (let k = 1; k <= max; k++) { const t = step1(at, d, k, n); if (t >= 0 && !used.includes(t)) opts.push([t, k]) }
      if (!opts.length) break; const [t, k] = rnd(opts); f[at] = k; at = t; used.push(t)
    }
    if (at == n * n - 1 && used.length > n) { f[at] = 0; return Array.from({ length: n }, (_, r) => f.slice(r * n, r * n + n)) }
  }
}

/* free hopping */
function walker(box, g, o = {}) {
  const n = g.length, f = g.flat(), e = el(box); let path = [0], guess, note = '', face = 2, busy = false, fresh = false;
  const here = () => path.at(-1), dest = d => step1(here(), d, f[here()], n), legal = () => [0, 1, 2, 3].filter(d => f[here()] && dest(d) >= 0 && !path.includes(dest(d)));
  function draw() {
    const k = f[here()]; e.innerHTML = `<div class="big" aria-live="polite">${k ? 'Move ' + k : 'END reached'}</div>` + grid(n, i => [`${i == here() ? `<span data-drag="bot">${bot(face)}</span>` : ''}<b>${f[i]}</b><small>${i == guess ? 'My guess' : i == 0 ? 'START' : !f[i] ? 'END' : path.includes(i) && i != here() ? path.indexOf(i) : ''}</small>`, i == here() ? 'here' : path.includes(i) ? 'seen' : ''], 1) +
      `<div class="row">${[3, 0, 2, 1].map(d => btn('go', arrow(d) + N[d], d)).join('')}</div><div class="row">${btn('undo', 'Undo last move', '', path.length < 2 ? 'disabled' : '')}${btn('clear', 'Clear')}</div><p class="msg" role="status">${note}</p>`; if (o.trail) $('.grid', e).insertAdjacentHTML('beforeend', trailSvg(n, path, fresh)); fresh = false; drags(e, (_, t) => to(t))
  }
  /* Stuck is only announced when the child tries to move on from the dead end */
  const stuck = () => { if (!f[here()] || legal().length) return false; pop('Stuck', 'There is no legal move from here. Press Undo last move and try another way.'); return true };
  function go(d) {
    if (busy || !f[here()] || stuck()) return; const from = here(), t = dest(d), k = f[from], hit = guess === t;
    if (t < 0) note = `${N[d]} ${k} leaves the grid. Try another direction.`; else if (path.includes(t)) note = 'You have been on that square. Try another way.';
    else { note = `You moved ${N[d].toLowerCase()} ${k}.` + (guess != null ? (guess == t ? ' Your guess was right.' : ' You landed away from your guess.') : ''); path.push(t); guess = null; face = d; busy = fresh = true }
    draw(); if (!busy) return; hop($('.grid', e), from, t, d, () => { busy = false; if (!f[t]) { pop('You reached END', `It took ${path.length - 1} moves.`); o.done?.() } if (hit) o.hit?.(); o.move?.(path, legal().length) })
  }
  function to(t) { if (busy || stuck()) return; const d = [0, 1, 2, 3].find(d => dest(d) == t); if (d != null) go(d); else { note = `That square is not exactly ${f[here()]} away in a straight line.`; draw() } }
  click(e, (a, v) => {
    if (busy) return; if (a == 'go') go(+v); else if (a == 'cell') { if (o.predict) { guess = +v; note = 'Guess marked. Now press a direction.'; draw() } else to(+v) }
    else if (a == 'undo') { path.pop(); guess = null; note = 'Back one move.'; draw(); o.undo?.() } else { path = [0]; guess = null; note = 'Cleared. You are at START.'; draw() }
  }); draw()
}

/* programming: one line per move */
function coder(box, g, o) {
  const n = g.length, f = g.flat(), fx = o.fixed || [], e = el(box); let lines = [...fx, ''], sel = fx.length, face = o.face ?? null, trail = [0], dir, busy = false, note = 'Tap or drag F and R into the highlighted line.';
  const reset = () => { trail = [0]; dir = face }; reset();
  function draw() {
    const pos = trail.at(-1); e.innerHTML = (o.lockFace ? `<p class="hand">Start facing ${N[face]}</p>` : `<div class="row"><b>At START, face:</b>${N.map((x, d) => btn('face', arrow(d) + x, d, `aria-pressed="${face == d}"`)).join('')}</div>`) +
      `<div class="two"><div><b>Number grid</b>${grid(n, i => [`<b>${f[i]}</b><small>${i == 0 ? 'START' : !f[i] ? 'END' : ''}</small>`, i == pos ? 'here' : ''], 1)}</div><div><b>Blank test grid</b>${grid(n, i => { const k = trail.indexOf(i); return [i == pos && dir != null ? bot(dir) : k > 0 ? String(k) : i == 0 ? '<small>START</small>' : i == n * n - 1 ? '<small>END</small>' : '', trail.includes(i) ? 'seen' : ''] }, 1)}</div></div>` +
      lines.map((l, i) => `<div class="line ${i == sel ? 'sel' : ''}" data-drop="${i}">${btn('sel', 'Line ' + (i + 1), i, i < fx.length ? 'disabled' : '')}<b>${[...l].join(' ') || 'empty'}</b>${i < fx.length ? '' : btn('del', 'Remove line', i)}</div>`).join('') +
      `<div class="row">${['F', 'R'].map(c => btn('add', 'Add ' + c, c, `data-drag="${c}"`)).join('')}${btn('back', 'Remove last letter')}${btn('line', 'Add line')}${btn('clear', 'Clear')}</div><div class="row">${btn('run', 'Run next line', '', 'class="alt"')}${btn('reset', 'Reset robot')}</div><p class="msg" role="status">${note}</p>`; drags(e, (c, t) => add(c, t))
  }
  function add(c, i = sel) { if (i < fx.length) return; if (lines[i] == null) return; lines[i] += c; sel = i; if (!o.keep || i < trail.length - 1) reset(); note = `Added ${c} to line ${i + 1}.`; draw() }
  function run() {
    const k = trail.length - 1, pos = trail.at(-1), l = lines[k], need = f[pos]; let err;
    if (face == null) err = 'Choose which way the robot faces at START.'; else if (!need) return; else if (!l) err = `Line ${k + 1} is empty. Add R to turn, then ${need} F.`;
    else {
      const m = l.match(/^(R*)(F+)$/), d = (dir + (m ? m[1].length : 0)) % 4, t = m ? step1(pos, d, m[2].length, n) : -1;
      if (!m) err = 'Turn first, then walk. Put every R before the F letters. Each line needs an F.'; else if (m[2].length != need) err = `You stand on ${need}, so the line needs ${need} F. It has ${m[2].length}.`;
      else if (t < 0) err = 'The robot leaves the grid. Check the turns.'; else if (trail.includes(t)) err = 'That square was used already. Choose a different move.';
      else if (o.want && l != o.want[k]) err = 'That is a legal move, but not the route on the worked example. Check page 4’s path: down, up, across, down.';
      else { trail.push(t); dir = d; note = `Line ${k + 1}: the robot faces ${N[d]} and lands on ${f[t]}.`; if (o.keep && f[t]) { if (lines.length < trail.length) lines.push(''); sel = trail.length - 1 } }
    }
    if (err) { note = err; draw(); pop('Not yet', err); return } draw(); busy = true; hop(e.querySelectorAll('.grid')[1], pos, trail.at(-1), dir, () => { busy = false; if (!f[trail.at(-1)]) o.done(lines.slice(0, trail.length - 1), face) })
  }
  click(e, (a, v) => {
    if (busy) return; if (a == 'run') return run(); if (a == 'add') return add(v);
    if (a == 'face') { face = +v; reset(); note = 'Robot facing ' + N[face] + '.' } else if (a == 'sel') { sel = +v; note = `Line ${sel + 1} chosen.` }
    else if (a == 'del') { lines.splice(+v, 1); if (lines.length == fx.length) lines.push(''); sel = lines.length - 1; reset(); note = 'Line removed.' }
    else if (a == 'back') { if (sel >= fx.length) lines[sel] = lines[sel].slice(0, -1); if (!o.keep || sel < trail.length - 1) reset(); note = 'Last letter removed.' }
    else if (a == 'line') { lines.push(''); sel = lines.length - 1; note = 'New line added.' } else if (a == 'clear') { lines = [...fx, '']; sel = fx.length; reset(); note = 'Program cleared.' } else if (a == 'reset') { reset(); note = 'Robot is back at START.' } else return; draw()
  }); draw()
}

/* child places every number */
function builder(box, g, done) {
  const f = g.flat(), n = g.length, e = el(box); let k = 0, note = '';
  function draw() { e.innerHTML = `<p class="hand">Add ${f[k]} to row ${(k / n | 0) + 1}, column ${k % n + 1}.</p>` + grid(n, i => [i < k ? `<b>${f[i]}</b>` : '', i == k ? 'next' : ''], 1) + `<div class="row">${[0, 1, 2, 3, 4, 5].map(v => btn('put', v, v, `data-drag="${v}"`)).join('')}</div><div class="row">${btn('back', 'Remove last number', '', k ? '' : 'disabled')}${btn('clear', 'Clear board')}</div><p class="msg" role="status">${note}</p>`; drags(e, (v, t) => put(+v, t)) }
  function put(v, t = k) { if (t != k || v != f[k]) { note = `Put ${f[k]} in the dashed square.`; return draw() } k++; note = `${v} added. ${f.length - k} to go.`; if (k == f.length) { e.remove(); pop('Board built', 'Now solve it.'); done() } else draw() }
  click(e, (a, v) => { if (a == 'put') put(+v); else if (a != 'cell') { k = a == 'back' ? k - 1 : 0; note = 'Removed.'; draw() } }); draw()
}

/* written and typed answers */
function write(box, key, q, done) {
  const e = el(box, `<div class="card"><label for="${key}"><b>${q}</b></label><textarea id="${key}" rows="3"></textarea>${btn('s', 'Save answer')}</div>`); const t = $('textarea', e); t.value = S.t[key] || '';
  click(e, () => { if (t.value.trim().length < 3) return pop('Write first', 'Write a few words, then save.'); S.t[key] = t.value; save(); if (done) done(); else pop('Saved', 'Your answer is saved.') })
}
const refGrid = (g, path) => `<div class="grid ref" style="--n:${g.length}" role="img" aria-label="Grid showing ${path.length - 1} moves">${g.flat().map((v, i) => { const k = path.indexOf(i); return `<div class="cell ${k < 0 ? '' : 'seen'}${ends(i, g.length)}"><b>${v}</b><small>${k == 0 ? 'START' : k > 0 ? 'Move ' + k : ''}</small></div>` }).join('')}${trailSvg(g.length, path)}</div>`;
function choose(box, q, opts, right, hint, done, path) { const e = el(box, `<div class="card ${path ? 'quiz' : ''}">${path ? refGrid(A, path) : ''}<div><b>${q}</b><div class="row">${opts.map((x, i) => btn('c', x, i)).join('')}</div></div></div>`); click(e, (a, v) => { if (+v == right) { pop('Correct', opts[right]); done() } else pop('Try again', hint) }) }
function typed(box, q, ok, hint, done) { const e = el(box, `<div class="card"><label><b>${q}</b><input autocomplete="off"></label>${btn('s', 'Check answer')}</div>`); click(e, () => { if (ok($('input', e).value.trim().toLowerCase())) { pop('Correct', 'Well done.'); done() } else pop('Try again', hint) }) }

/* small robot floor */
function toy(box, cmd, done) {
  const e = el(box); const home = cmd == 'F' ? 7 : 4; let pos = home, d = 0, c = 0; const draw = (m = '') => { e.innerHTML = grid(3, i => [i == pos ? bot(d) : '']) + `<div class="row">${btn('go', cmd == 'F' ? 'Give F' : 'Give R')}${btn('clear', 'Clear')}</div><p class="msg">${m}</p>` };
  click(e, a => { if (a == 'clear') { pos = home; d = 0; c = 0; return draw('Back to the start.') } if (a != 'go') return; const from = pos; if (cmd == 'F') { const t = step1(pos, d, 1, 3); if (t < 0) return draw('Edge of the floor. Press Clear.'); pos = t } else d = (d + 1) % 4; draw(cmd == 'F' ? 'F: the robot walked one square.' : 'R: same square, now facing ' + N[d] + '.'); hop($('.grid', e), from, pos, d, () => { if (++c == 2) done() }) }); draw()
}

/* visit every square */
function visit(box, done) {
  const e = el(box); let sh = new Set(), path = [], stage = 0;
  const near = (a, b) => Math.abs((a / 3 | 0) - (b / 3 | 0)) + Math.abs(a % 3 - b % 3) == 1, stuck = () => ![...Array(9).keys()].some(i => !path.includes(i) && near(i, path.at(-1)));
  function draw(m = '') {
    const next = [0, 2, 4, 6, 8].find(i => !sh.has(i)); e.innerHTML = `<p class="hand">${stage == 0 ? `Shade row ${(next / 3 | 0) + 1}, column ${next % 3 + 1}. Tap a shaded square to remove it.` : stage == 1 ? 'Tap START in row 1, column 1 (shaded). Then tap neighbours until all 9 are visited.' : 'Now tap row 1, column 2 (white) to start. Go as far as you can.'}</p>` +
      grid(3, i => { const k = path.indexOf(i); return [k < 0 ? '' : String(k + 1), (sh.has(i) ? 'shade ' : '') + (path.at(-1) == i ? 'here' : '')] }) + `<div class="row">${btn('back', 'Remove last')}${btn('clear', 'Clear')}</div><p class="msg">${m}</p>`
  }
  click(e, (a, v) => {
    const i = +v; if (a == 'cell' && stage == 2 && path.length > 1 && stuck()) { pop('Stuck', `You visited ${path.length} squares. Look at the colours.`); if (!e.done) { e.done = 1; done() } return } if (a == 'clear') { path = []; if (!stage) sh.clear(); return draw('Cleared.') } if (a == 'back') { stage ? path.pop() : sh.delete([...sh].at(-1)); return draw('Removed.') }
    if (!stage) { sh.has(i) ? sh.delete(i) : sh.add(i); if (sh.size == 5 && [...sh].every(x => x % 2 == 0)) { stage = 1; pop('Floor built', '5 shaded and 4 white squares. Now walk it.') } return draw(sh.has(i) ? 'Shaded.' : 'Shading removed.') }
    const s = stage - 1; if (!path.length ? i != s : (path.includes(i) || !near(i, path.at(-1)))) return draw(!path.length ? 'Start on the named square.' : 'Move one square up, down, left or right to a new square.');
    path.push(i); draw(`${path.length} of 9 visited.`);
    if (stage == 1 && path.length == 9) { stage = 2; path = []; pop('All 9 visited', 'Now try starting on white.'); draw() }
  }); draw()
}

/* step-by-step sections */
function flow(box, id, steps, next) {
  let i = Math.min(S.p[id] || 0, steps.length - 1);
  function show() {
    const got = S.p[id] || 0, [title, fn] = steps[i], last = i == steps.length - 1; box.innerHTML = `<div class="dots" aria-label="Checkpoints">${steps.map((_, k) => btn('j', (k < got ? '✓ ' : '') + (k + 1), k, `${k > got ? 'disabled' : ''} aria-pressed="${k == i}" aria-label="Step ${k + 1}${k < got ? ' complete' : ''}"`)).join('')}</div><h2>${title}</h2><div></div><div class="row">${btn('r', 'Restart step')}${btn('n', last ? 'Next: ' + next[0] : 'Next step', '', `class="alt" ${got > i ? '' : 'disabled'}`)}</div>`;
    const body = box.children[2]; fn(body, () => { if ((S.p[id] || 0) <= i) { S.p[id] = i + 1; save(); const q = $('[data-a=n]', box); q.disabled = false; const d = $('#pop'); if (d.open) $('p', d).textContent += ' Step complete.'; else pop('Step complete', 'Press Next to go on.') } else $('[data-a=n]', box).disabled = false });
    click(box.children[0], (a, v) => { i = +v; show() }); click(box.lastElementChild, a => { if (a == 'r') show(); else if (last) location.hash = next[1]; else { i++; show(); scrollTo(0, 0) } })
  }
  show()
}
const note = (b, t) => el(b, `<p class="card">${t}</p>`);
const chain = (box, parts) => { let k = 0; const go = () => { if (k < parts.length) parts[k++](box, go) }; go() };

const learn = [
  ['Move exactly your number', (b, done) => { note(b, 'You stand on START. The number under you is 2. Move 2 squares in one straight line: tap Down or Right.'); walker(b, A, { move: p => p.length > 1 && done() }) }],
  ['Only your landing square counts', (b, done) => { note(b, 'Move Down, then Up. On the first move you pass over a 3. You land on it after the second move.'); let asked; walker(b, A, { move: p => { if (!asked && p[1] == 8 && p[2] == 4) { asked = 1; choose(b, 'When does the 3 tell you how far to go?', ['When you pass over it', 'When you land on it'], 1, 'You only obey the number you stop on.', done, [0, 8, 4]) } } }) }],
  ['Stuck? Go back', (b, done) => { note(b, 'Move Right, then Down. Stay inside the grid and never return to a used square. When stuck, press Undo last move.'); let stuck; walker(b, A, { move: (p, l) => { if (!l && p.at(-1)) stuck = 1 }, undo: () => stuck && done() }) }],
  ['F means walk one square', (b, done) => { note(b, 'Press Give F two times. F F means two squares straight ahead.'); toy(b, 'F', done) }],
  ['R means turn right', (b, done) => { note(b, 'Press Give R two times. R turns a quarter turn clockwise and stays on the square. R R is a half turn.'); toy(b, 'R', done) }]];

const missions = [
  ['Mission 1: Walk the maze', (b, done) => { note(b, 'First try Down from START. Press Clear. Then try Right, then Down. Can you move from there? Now find END. Numbers on used squares show your landing order.'); walker(b, A, { done }) }],
  ['Play again: five by five', (b, done) => { note(b, 'Tap the square where you think you will land. Then press a direction. If the robot lands on your guess, you clear this step.'); walker(b, B, { predict: 1, hit: () => { pop('Correct guess', 'The robot landed on your square.'); done() } }) }],
  ['Mission 2: Be the programmer', (b, done) => { note(b, 'Lines 1 and 2 are written. Quick check comes first.'); choose(b, 'After move 2 you face up. For move 3, what do you need?', ['Turn right once, then 3 F', 'Turn right twice, then 3 F', 'Turn right once, then 1 F'], 0, 'Move 3 goes across to the right, on a square marked 3.', () => { if (b.q) return; b.q = 1; note(b, 'Finish lines 3 and 4. Press Run next line to test each one.'); coder(b, A, { fixed: ['FF', 'RRF'], face: 2, lockFace: 1, want: ['FF', 'RRF', 'RFFF', 'RFF'], done: () => chain(b, [(x, go) => choose(x, 'Facing after move 3?', N, 1, 'Turn right once from Up.', go, [0, 8, 4, 7]), x => choose(x, 'Facing after move 4?', N, 2, 'Turn right once from Right.', done, [0, 8, 4, 7, 15])]) }) }, [0, 8, 4]) }],
  ['Mission 3: Run it. Fix it.', (b, done) => {
    note(b, 'Work in a team. The programmer stays quiet, the robot follows exactly, and the tester checks each distance. Bug hunt: the robot faces RIGHT and runs F F. The programmer wanted it to go down.');
    const e = el(b); let d = 1, ran = 0, fixed = 0; const draw = () => { e.innerHTML = `<div class="row"><b>Start facing:</b>${[1, 2].map(k => btn('f', arrow(k) + N[k], k, `aria-pressed="${d == k}"`)).join('')}${btn('run', 'Run F F', '', 'class="alt"')}${btn('c', 'Clear')}</div>` + grid(3, i => [i == (ran ? (d == 1 ? 2 : 6) : 0) ? bot(d) : i == 6 ? '<small>Goal</small>' : '']) + `<p class="msg">${ran ? (d == 1 ? 'Landed 2 squares to the right.' : 'Landed 2 squares down.') : 'Robot is at START.'}</p>` };
    click(e, (a, v) => { if (a == 'f') { d = +v; ran = 0 } else if (a == 'c') { d = 1; ran = 0 } else if (a == 'run') ran = 1; else return; draw(); const landed = () => { if (a == 'run' && d == 1 && !b.q) { b.q = 1; pop('Wrong place', 'It went right, not down.'); write(b, 'q3', '3. What happened?') } if (a == 'run' && d == 2 && !fixed) { fixed = 1; pop('Bug fixed', 'Now it goes down the grid.'); write(b, 'q4', '4. What did you change?', () => { note(b, 'Run it again: reset both square and facing, check the whole program, then swap roles.'); done() }) } }; if (a == 'run') hop($('.grid', e), 0, d == 1 ? 2 : 6, d, landed) }); draw()
  }]];


const stages = b => { const s = el(b, '<p class="hand msg">1 Build</p>'); return t => s.firstChild.textContent = t };
const maze = (g, key, after) => (b, done) => { const st = stages(b); builder(b, g, () => { st('2 Solve'); coder(b, g, { face: key == 'r6' ? null : 2, lockFace: key != 'r6', done: (ls, f) => { if (b.q) return; b.q = 1; S[key] = { ls, f }; save(); pop('You reached END', 'Your program works. Now answer below.'); st('3 Answer'); after(b, done, ls) } }) }) };
const count = (b, done, ls) => typed(b, 'How many moves does your route have?', v => +v == ls.length, 'Count the lines you ran.', done);
const challenge = [
  ['Level 2: six by six', maze(C, 'r6', (b, done) => write(b, 'q5', '5. What did you notice when you tested?', done))],
  ['Fewer turns', (b, done) => {
    const r = S.r6; if (!r) return note(b, 'Solve Level 2 first.');
    /* turns needed from each start for the first move */
    let d = r.f; d = (d + (r.ls[0].match(/R*/)[0].length)) % 4; const rest = r.ls.join('').split('R').length - 1 - r.ls[0].match(/R*/)[0].length;
    note(b, `Keep your route. Its first move goes ${N[d]}. Your lines: ${r.ls.join(' / ')}`); let face = null; const e = el(b); const draw = () => e.innerHTML = `<p class="hand">Place the robot on START. First face it Up, then try other directions.</p><div class="row">${N.map((x, k) => btn('f', arrow(k) + x, k, `aria-pressed="${face == k}"`)).join('')}${btn('c', 'Remove robot')}</div><div class="big">${face == null ? '' : rest + (d - face + 4) % 4 + ' turns (R)'}</div>`;
    let up; click(e, (a, v) => { face = a == 'c' ? null : +v; draw(); if (face == 0 && !up) { up = 1; typed(b, 'Compared with facing Up, what is the most turns you can save?', v => v !== '' && +v == d, 'Try each direction and compare with Up.', done) } }); draw()
  }],
  ['6. Talk about it: two robots', (b, done) => {
    const st = stages(b), e = el(b); let a = 0, c = 0, ran = 0; const draw = () => { e.innerHTML = `<p class="hand">Add Robot A and Robot B to the middle square.</p>` + grid(3, i => { let h = ''; if (a && i == (ran ? 1 : 4)) h += 'A' + bot(0); if (c && i == (ran ? 5 : 4)) h += 'B' + bot(1); return [h] }) + `<div class="row">${btn('a', a ? 'Remove Robot A' : 'Add Robot A, facing up', '', 'data-drag="a"')}${btn('b', c ? 'Remove Robot B' : 'Add Robot B, facing right', '', 'data-drag="b"')}</div><div class="row">${btn('run', 'Give both F', '', a && c ? 'class="alt"' : 'disabled')}</div>`; drags(e, (v, t) => { if (t == 4) { v == 'a' ? a = 1 : c = 1; draw() } }) };
    click(e, k => { if (k == 'a') { a ^= 1; ran = 0 } else if (k == 'b') { c ^= 1; ran = 0 } else if (k == 'run') { ran = 1; st('3 Answer'); if (!b.q) { b.q = 1; choose(b, 'Will they land together?', ['Yes', 'No'], 1, 'Watch where A and B are now.', () => write(b, 'q6', 'Why are position and facing direction both part of a robot’s state?', done)) } } else return; if (a && c && !ran) st('2 Solve'); draw(); if (k == 'run') { const gr = $('.grid', e); hop(gr, 4, 1, 0); hop(gr, 4, 5, 1) } }); draw()
  }],
  ['7. Design a test', (b, done) => {
    const e = el(b); let p = null, d = null, cmd = null, guess = null, m = ''; const draw = () => { e.innerHTML = `<p class="hand">Add a robot: tap any square. Then choose its direction, one command and your prediction.</p>` + grid(3, i => [i === p ? bot(d ?? 0) : '']) + `<div class="row">${btn('rm', 'Remove robot')}</div><div class="row">${N.map((x, k) => btn('d', x, k, `aria-pressed="${d == k}"`)).join('')}</div><div class="row">${['F', 'R'].map(x => btn('c', x, x, `aria-pressed="${cmd == x}"`)).join('')}</div><div class="row">${['Same square, new direction', 'New square, same direction'].map((x, k) => btn('g', x, k, `aria-pressed="${guess === k}"`)).join('')}</div><div class="row">${btn('run', 'Run test', '', 'class="alt"')}</div><p class="msg">${m}</p>` };
    click(e, (a, v) => { let from = null; if (a == 'cell') p = +v; else if (a == 'rm') p = null; else if (a == 'd') d = +v; else if (a == 'c') cmd = v; else if (a == 'g') guess = +v; else { if (p == null || d == null || !cmd || guess == null) return pop('Almost', 'Add the robot, direction, command and prediction.'); const right = guess == (cmd == 'R' ? 0 : 1); if (cmd == 'F') { const t = step1(p, d, 1, 3); if (t < 0) { m = 'F would leave the floor. Move the robot.'; return draw() } from = p; p = t } else d = (d + 1) % 4; pop(right ? 'Prediction correct' : 'Look again', cmd == 'R' ? 'R: same square, new direction.' : 'F: new square, same direction.'); if (right && !b.q) { b.q = 1; write(b, 'q7', 'How would this test show that a classmate understands?', done) } } m = a == 'run' ? 'Test run.' : ''; draw(); if (from != null) hop($('.grid', e), from, p, d) }); draw()
  }],
  ['8. Visit every square', (b, done) => visit(b, () => typed(b, 'If you begin on white, what colour would the ninth square be?', v => v == 'white', 'Colours swap every step: white, shaded, white…', () => write(b, 'q8', '8. What does your count tell you?', done)))],
  ['9. Program the 4 × 4 maze', maze(P, 'r4', count)],
  ['10. Program the 5 × 5 maze', maze(Q, 'r5', count)]];

let timer;
function route() {
  clearInterval(timer); const h = location.hash.slice(1) || 'home', app = $('#app'); app.innerHTML = ''; $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', false);
  document.querySelectorAll('nav a').forEach(a => a.hash == '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (h == 'learn') flow(el(app), 'l', learn, ['Try It', 'try']); else if (h == 'missions') flow(el(app), 'm', missions, ['Challenge', 'challenge']); else if (h == 'challenge') flow(el(app), 'c', challenge, ['Home', 'home']);
  else if (h == 'try') {
    const top = el(app), s = el(app); let n = 5, size = 0, fr = 0, maze;
    const toggle = (a, names, on) => `<div class="row">${names.map((x, i) => btn(a, x, i, `aria-pressed="${i == on}"`)).join('')}</div>`;
    const play = (box, g) => fr ? coder(box, g, { keep: 1, done: ls => { pop('You reached END', `It took ${ls.length} lines.`); confetti() } }) : walker(box, g, { trail: 1, done: confetti });
    const go = () => {
      top.innerHTML = '<h1>Try It</h1>' + toggle('m', ['4 × 4 maze', 'N × N maze'], size) + toggle('mode', ['Arrows', 'F and R'], fr); s.innerHTML = ''; s.className = ''; if (!size) return play(s, A);
      const bar = el(s, `<label class="slider"><b></b><input type="range" min="3" max="8" value="${n}"></label><div class="row">${btn('new', 'New maze')}</div>`), board = el(s);
      const make = renew => { if (renew || !maze) maze = randomMaze(n); $('b', bar).textContent = `Size: ${n} × ${n}`; board.innerHTML = ''; board.className = n > 5 ? 'dense' : ''; play(board, maze) };
      $('input', bar).oninput = ev => { n = +ev.target.value; make(true) }; click(bar, () => make(true)); make()
    };
    click(top, (a, v) => { if (a == 'm') size = +v; else fr = +v; go() }); go();el(app, '<div class="row"><a class="btn alt" href="#missions">Next: Missions</a></div>')
  }
  else {
    el(app, `<h1>Number Puzzle</h1><p class="hand msg">The square under your feet tells you how far you must go.</p><div class="grid" style="--n:4" aria-label="A robot hopping from START to END">${A.flat().map((v, i) => `<div class="cell btn${ends(i, 4)}">${v}</div>`).join('')}<div id="bot">${bot(2)}</div></div><div class="cards">${[['learn', 'Learn', 'One rule at a time.'], ['try', 'Try It', 'Hop freely.'], ['missions', 'Missions', 'Walk, program and fix.'], ['challenge', 'Challenge', 'Build the boards and solve.']].map(c => `<a class="card" href="#${c[0]}"><h2>${c[1]}</h2>${c[2]}</a>`).join('')}</div><div class="row"><a class="btn alt" href="#learn">Next: Learn</a></div>`);
    const path = [[0, 0, 2], [0, 2, 0], [0, 1, 1], [3, 1, 2], [3, 3, 2]]; let k = 0; const hop = () => { const [x, y, d] = path[k++ % 5]; Object.assign($('#bot').style, { left: x * 25 + '%', top: y * 25 + '%' }); $('#bot svg').style.transform = `rotate(${d * 90}deg)`; if (!calm()) $('#bot').animate([{ translate: '0 0', scale: 1 }, { translate: '0 -35%', scale: 1.3 }, { translate: '0 0', scale: 1 }], 600) }; hop(); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setInterval(hop, 1200)
  }
  scrollTo(0, 0)
}
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
/* press effect: a ring that stays visible even when the button is redrawn */
addEventListener('click', ev => {
  const b = ev.target.closest('button,.btn'); if (!b || calm()) return; const q = b.getBoundingClientRect(), g = document.createElement('div'); g.className = 'ring';
  Object.assign(g.style, { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px', borderRadius: getComputedStyle(b).borderRadius });
  (b.closest('dialog') || document.body).append(g); setTimeout(() => g.remove(), 450)
}, true);
addEventListener('touchstart', () => { }, { passive: true });
addEventListener('hashchange', route); route();