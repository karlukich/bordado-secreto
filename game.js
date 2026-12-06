// Bordado Secreto: tablero, toques y arrastre. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
let st, el, tool = 1, zoom = false, fitCs = 30, drag = null, over = false, token = 0;
const ZOOM_CS = 32, $ = id => document.getElementById(id);
const cap = s => s[0].toUpperCase() + s.slice(1);
const clue = (cl, hidden, c) => hidden ? '<b class="q">?</b>' : cl.length ? cl.map(x => `<b class="${c > 1 ? 'k' + x.c : ''}">${x.n}</b>`).join('') : '<b>0</b>';
const KIND = { 0: '', '-1': ' x', '-2': ' m', 1: ' f1', 2: ' f2', 3: ' f3' };

// tamaño de casilla que cabe entero en el tablero (los números ocupan sitio a la izquierda y arriba)
function fit(W, H) {
  const wide = Math.max(1, ...st.rows.map((cl, r) => st.hideR[r] ? 1 : cl.reduce((a, x) => a + String(x.n).length * .62 + (st.colors > 1 ? .9 : .55), 0)));
  const tall = Math.max(1, ...st.cols.map((cl, c) => st.hideC[c] ? 1 : cl.length));
  let cs = 40; for (let k = 0; k < 3; k++) { const f = Math.max(10, Math.min(16, cs * .5)); cs = Math.floor(Math.min((W - wide * f - 12) / st.w, (H - tall * f * (st.colors > 1 ? 1.35 : 1.15) - 12) / st.h)) }
  return Math.max(12, Math.min(44, cs));
}
function draw() {
  const g = $('pzWrap'), cs = zoom ? ZOOM_CS : fitCs, done = over;
  let h = '<div class="corner"></div>';
  for (let c = 0; c < st.w; c++) h += `<div class="cc${lineDone(st, false, c) ? ' ok' : ''}">${clue(st.cols[c], st.hideC[c], st.colors)}</div>`;
  for (let r = 0; r < st.h; r++) { h += `<div class="rc${lineDone(st, true, r) ? ' ok' : ''}">${clue(st.rows[r], st.hideR[r], st.colors)}</div>`;
    for (let c = 0; c < st.w; c++) { const i = r * st.w + c;
      h += `<i class="c${KIND[st.cells[i]]}${(c + 1) % 5 === 0 && c < st.w - 1 ? ' r5' : ''}${(r + 1) % 5 === 0 && r < st.h - 1 ? ' b5' : ''}" data-i="${i}"></i>` } }
  g.innerHTML = `<div class="pz${done ? ' won' : ''}" style="--cs:${cs}px;--w:${st.w};--h:${st.h}" role="grid" aria-label="Tablero de ${st.w} por ${st.h}">${h}</div>`;
}
function drawBar() {
  const b = $('pzBar'), tools = [...Array.from({ length: st.colors }, (_, k) => k + 1), 'x'];
  b.innerHTML = tools.map(t => `<button class="tool${tool === t ? ' on' : ''}" data-tool="${t}" aria-pressed="${tool === t}">` +
    (t === 'x' ? '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>Tachar' : `<span class="sw k${t}"></span>${st.colors > 1 ? '' : 'Bordar'}`) + '</button>').join('') +
    (fitCs < 26 ? `<button class="tool zoom${zoom ? ' on' : ''}" data-zoom="1" aria-pressed="${zoom}" aria-label="Lupa"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>${zoom ? '' : '<path d="M10 7v6M7 10h6"/>'}</svg></button>` : '');
}
function hud(lost) {
  const total = st.sol.filter(Boolean).length, done = st.sol.filter((s, i) => s && st.cells[i] === s).length;
  S.hud({ lives: st.lives, maxLives: st.maxLives, lost, progress: done / total, count: Math.round(100 * done / total) + '%', badge: st.hints, actionOff: !st.hints || over });
}
function finish() {
  over = true; draw(); hud(); S.sfx('clear'); if (st.pic) S.stat('pics');
  const tk = token, worldEnd = !S.daily && S.level % 30 === 0 && S.level <= 300, name = `¡${cap(st.name)}!`;
  const extra = st.mistakes + st.hintsUsed === 0 ? 'Sin fallos ni pistas.' : [st.mistakes && `${st.mistakes} ${st.mistakes === 1 ? 'fallo' : 'fallos'}`, st.hintsUsed && `${st.hintsUsed} ${st.hintsUsed === 1 ? 'pista' : 'pistas'}`].filter(Boolean).join(' y ') + '.';
  // un momento para ver el dibujo terminado antes de la ventana final; el armazón pisa sub al final de mundo, por eso ahí va en title
  setTimeout(() => tk === token && S.end(true, { stars: starsFor(st), ...(worldEnd ? { title: name } : { sub: `${name} ${extra}` }) }), S.reduce ? 200 : 900);
}
// la función de casilla que usan los toques, el arrastre y uitest.js. t = 'x' o un color.
function cell(i, t) {
  if (S.done || over) return null;
  const r = setCell(st, i, t); if (!r) return null;
  if (r === 'fill') { S.stat('cells'); S.buzz(5); const row = Math.floor(i / st.w), col = i % st.w; S.sfx(lineDone(st, true, row) || lineDone(st, false, col) ? 'pop' : 'tap') }
  else if (r === 'miss') { S.sfx('bump'); S.buzz([30, 40, 30]); S.shake(); drag = null }
  else S.sfx('soft');
  draw(); hud(r === 'miss');
  if (r === 'miss' && !st.lives) S.end(false, { why: 'lives', sub: 'Fíjate en las filas con números grandes y tacha lo que seguro va vacío.' });
  else if (won(st)) finish();
  return r;
}
// qué hace el arrastre: lo decide la primera casilla (bordar vacías, tachar vacías o quitar cruces)
function actionFor(i) { const v = st.cells[i]; return tool === 'x' ? (v === 0 ? 'x' : v === -1 ? 'ux' : null) : v === 0 ? tool : null }
const fits = (i, act) => act === 'ux' ? st.cells[i] === -1 : st.cells[i] === 0;
// casillas en línea recta desde donde empezó el dedo hasta j (por el eje en que más se ha movido)
function runTo(j) {
  const w = st.w, ar = Math.floor(drag.i / w), ac = drag.i % w, br = Math.floor(j / w), bc = j % w, out = [];
  if (!drag.axis && j !== drag.i) drag.axis = Math.abs(bc - ac) >= Math.abs(br - ar) ? 'h' : 'v'; // se fija con el primer movimiento
  if (drag.axis !== 'v') { const s = Math.sign(bc - ac); for (let c = ac; ; c += s) { out.push(ar * w + c); if (c === bc) break } }
  else { const s = Math.sign(br - ar); for (let r = ar; ; r += s) { out.push(r * w + ac); if (r === br) break } }
  return out;
}
function applyRun(j) {
  for (const i of runTo(j)) { if (!drag) return; if (drag.seen.has(i)) continue; drag.seen.add(i);
    if (fits(i, drag.act)) cell(i, drag.act === 'ux' ? 'x' : drag.act) }
}
const cellAt = e => { const t = e.target && e.target.closest && e.target.closest('[data-i]'); return t ? +t.dataset.i : -1 };
function down(e) {
  const i = cellAt(e); if (i < 0 || S.done || over) return;
  if (zoom) { drag = { i, x: e.clientX, y: e.clientY, tap: true }; return } // con lupa el dedo mueve el tablero; tocar borda
  e.preventDefault(); if (el.setPointerCapture && e.pointerId != null) try { el.setPointerCapture(e.pointerId) } catch {}
  const act = actionFor(i); if (!act) return S.sfx('soft');
  drag = { i, act, seen: new Set() }; applyRun(i);
}
function move(e) {
  if (!drag || drag.tap || !document.elementFromPoint) return;
  // en pantallas táctiles el evento sigue llegando a la primera casilla: se busca la que hay bajo el dedo
  const t = document.elementFromPoint(e.clientX, e.clientY), c = t && t.closest('[data-i]'); if (c) applyRun(+c.dataset.i);
}
function up(e) {
  if (drag && drag.tap && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) { const act = actionFor(drag.i); if (act) cell(drag.i, act === 'ux' ? 'x' : act) }
  drag = null;
}
function onClick(e) {
  const b = e.target && e.target.closest && e.target.closest('[data-tool],[data-zoom]'); if (!b) return;
  if (b.dataset.zoom) { zoom = !zoom; $('pzWrap').classList.toggle('zoom', zoom) } else tool = b.dataset.tool === 'x' ? 'x' : +b.dataset.tool;
  S.sfx('tap'); drawBar(); draw();
}
function hint() {
  if (S.done || over || !st.hints) return;
  const i = useHint(st); if (i < 0) return;
  S.sfx('pop'); S.buzz(10); draw(); hud(); if (won(st)) finish();
}

return {
  key: 'pinta', title: 'Bordado Secreto', logo: 'Bordado<br>Secreto', tagline: 'Borda los dibujos escondidos con números',
  worldLen: WORLD_LEN, dailyLevel: 139, firstTip: 'Los números dicen cuántas casillas seguidas hay que bordar en cada fila y columna. Toca o arrastra para bordar.',
  modeInfo: { facil: '5 corazones · 5 pistas', medio: '4 corazones · 3 pistas', dificil: '3 corazones · 2 pistas' },
  actionLabel: 'Pista',
  stats: [{ key: 'cells', label: 'casillas bordadas' }, { key: 'pics', label: 'dibujos de la abuela' }],
  medals: [
    { id: 'c1k', name: 'Mil puntadas', desc: 'Borda 1.000 casillas', ok: s => s.cells >= 1000 },
    { id: 'c10k', name: 'Manos de oro', desc: 'Borda 10.000 casillas', ok: s => s.cells >= 10000 },
    { id: 'p25', name: 'Álbum de la abuela', desc: 'Completa 25 dibujos de la abuela', ok: s => s.pics >= 25 },
    { id: 'p100', name: 'Tapiz entero', desc: 'Completa 100 dibujos de la abuela', ok: s => s.pics >= 100 },
  ],
  skins: [
    { id: 'lana', name: 'Lana', colors: ['#6741D9', '#E8590C', '#2B8A3E', '#F783AC', '#FFD43B'], need: null },
    { id: 'algodon', name: 'Algodón', colors: ['#4C6EF5', '#F06595', '#12B886', '#FFA94D', '#BAC8FF'], need: { stars: 30 } },
    { id: 'mar', name: 'Mar', colors: ['#1971C2', '#FF922B', '#0CA678', '#74C0FC', '#FFE066'], need: { stars: 100 } },
    { id: 'bosque', name: 'Bosque', colors: ['#2B8A3E', '#E67700', '#9C36B5', '#8CE99A', '#C08552'], need: { medal: 'd7' } },
    { id: 'caramelo', name: 'Caramelo', colors: ['#D6336C', '#1C7ED6', '#F59F00', '#FFA8A8', '#B197FC'], need: { medal: 'w5' } },
    { id: 'joyas', name: 'Joyas', colors: ['#C2255C', '#5F3DC4', '#0C8599', '#E03131', '#F08C00'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="-22 -22 44 44">${YARN(c)}</svg>`,
  build(ctx) {
    token++; st = makeLevel(ctx.level, ctx.mode, ctx.seed); el = ctx.el; tool = 1; zoom = false; drag = null; over = false;
    if (ctx.daily) st.hints = 3;
    // shortcut: el tamaño se calcula al empezar el nivel; si se gira el móvil, vale con reiniciar
    fitCs = fit((ctx.width || 360) - 10, (ctx.height || 520) - 64);
    el.innerHTML = '<div class="pz-bar" id="pzBar"></div><div class="pz-wrap" id="pzWrap"></div>';
    $('pzWrap').classList.remove('zoom');
    if (!el.pzBound) { el.pzBound = true; // el tablero no se recrea entre niveles: escuchas una sola vez
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', () => { drag = null }); el.addEventListener('click', onClick);
      el.addEventListener('contextmenu', e => e.preventDefault()) }
    drawBar(); draw(); hud();
    return { seconds: st.seconds };
  },
  action: hint, cell, dbg: () => st,
  skin(k) { if (el) k.colors.slice(0, 3).forEach((c, i) => el.style.setProperty('--p' + (i + 1), c)) },
  leave() { token++; drag = null },
};
})();
