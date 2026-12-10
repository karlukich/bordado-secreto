// node test.js: cada nivel muestreado sale solo con lógica de líneas (solución única), sus pistas cuadran con el dibujo
// y se gana con setCell (la misma función que usa la interfaz). También las reglas de cada mundo y los tiempos.
const E = require('./engine.js'), W = require('./worlds.js');
let fails = 0, worst = 0, worstAt = '';
const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const levels = [...Array.from({ length: 50 }, (_, i) => 1 + i * 6), ...Array.from({ length: 10 }, (_, w) => w * 30 + 30), 301, 330, 450, 451, 600];
for (const mode of ['facil', 'medio', 'dificil'])
  for (const l of levels) {
    const t = Date.now(), st = E.makeLevel(l, mode, l * 7919), ms = Date.now() - t, at = `${mode} nivel ${l}`;
    if (ms > worst) { worst = ms; worstAt = `${at} (${st.w}×${st.h}, ${st.colors} colores)` }
    // las pistas que se ven son las del dibujo
    chk(st.rows.every((cl, r) => same(cl, E.lineClue(st.sol.slice(r * st.w, (r + 1) * st.w)))) && st.cols.every((cl, c) => same(cl, E.lineClue(st.sol.filter((_, i) => i % st.w === c)))), 'pistas ' + at);
    // solo con lógica de líneas (ignorando las «?») sale exactamente el dibujo: solución única sin adivinar
    chk(E.lineSolves(st), 'no sale por lógica ' + at);
    chk(st.w >= 5 && st.h >= 5 && Math.max(st.w, st.h) <= 15, 'tamaño ' + at);
    chk(st.colors === st.spec.colors || (st.pic && st.colors < st.spec.colors), 'colores ' + at);
    if (st.spec.boss) chk(st.pic, 'jefe con dibujo a mano ' + at);
    // ganar bordando la solución con setCell, sin fallos
    const s = E.makeLevel(l, mode, l * 7919);
    s.sol.forEach((v, i) => v && E.setCell(s, i, v));
    chk(E.won(s) && s.mistakes === 0 && s.lives === s.maxLives && E.starsFor(s) === 3, 'ganar ' + at);
  }
// determinista: misma semilla, mismo tablero; el reto diario con semillas de fecha
chk(same(E.makeLevel(77, 'medio', 5).sol, E.makeLevel(77, 'medio', 5).sol), 'determinista');
{ const daily = new Set(); // reto diario (nivel 139 en medio): un tablero nuevo cada día, no un dibujo repetido
  for (let d = 0; d < 30; d++) { const seed = 20260101 + d * 37, t = Date.now(), st = E.makeLevel(139, 'medio', seed), ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `diario semilla ${seed}` } chk(E.lineSolves(st) && !st.pic, 'diario ' + seed); daily.add(st.sol.join('')) }
  chk(daily.size >= 28, 'diarios distintos: ' + daily.size) }
// el Ventarrón y Nube solo salen como jefes; dos niveles de dibujo seguidos no repiten dibujo
for (let l = 1; l <= 330; l++) { const s = E.makeLevel(l, 'medio', l * 7919); if (!s.spec.boss) chk(!['el Ventarrón', 'Nube, la ovejita'].includes(s.name), 'dibujo de jefe en nivel normal ' + l);
  const n = E.makeLevel(l + 2, 'medio', (l + 2) * 7919); if (s.pic && n.pic && !s.spec.boss && !n.spec.boss && s.w === n.w) chk(s.name !== n.name, 'dibujo repetido ' + l) }
// sin repeticiones cercanas: el mismo dibujo no vuelve en 10 niveles y el mismo tablero generado no vuelve en el mismo mundo
for (const mode of ['facil', 'medio', 'dificil']) { const seen = {};
  for (let l = 1; l <= 300; l++) { const s = E.makeLevel(l, mode, l * 7919), k = s.pic ? s.name : s.sol.join(''), at = seen[k];
    if (at && !s.spec.boss) chk(s.pic ? l - at > 10 : Math.floor((l - 1) / 30) !== Math.floor((at - 1) / 30), `repetido cerca ${mode} ${l} (${s.name}, antes en ${at})`); seen[k] = l } }
// curva completa: tamaños por mundo y jefes con dibujo, en los 3 modos
for (const mode of ['facil', 'medio', 'dificil']) for (let l = 1; l <= 330; l++) { const p = E.levelSpec(l, mode);
  if (p.world < 7) chk(p.n <= (p.boss ? 13 : 12), `tapiz gigante antes de tiempo ${mode} ${l}`);
  if (p.world === 0) chk(p.n <= 7, `mundo 1 pequeño ${mode} ${l}`); }
// dibujos a mano
const okPics = E.PIC.filter(p => [1, 2, 3].some(c => c <= Math.max(1, p.colors) && E.picOk(p, c)));
chk(E.PIC.every(p => p.rows.every(r => r.length === p.w)), 'dibujos rectangulares');
chk(okPics.length >= 30, 'al menos 30 dibujos resolubles: ' + okPics.length);
chk(E.PIC.some(p => Math.max(p.w, p.h) === 5) && E.PIC.some(p => Math.max(p.w, p.h) === 15), 'tamaños de 5 a 15');

// ---------- reglas de cada mundo ----------
const spec = (w, k = 1, mode = 'facil') => E.levelSpec(w * 30 + k + 1, mode);
const lv = (w, k = 1, mode = 'facil') => E.makeLevel(w * 30 + k + 1, mode, (w * 30 + k + 1) * 7919);
// 1 lo básico: 5×5, un color, sin reloj ni «?»
{ const s = lv(0, 3); chk(s.w === 5 && s.colors === 1 && !s.seconds && !s.hidden, 'mundo 1 básico') }
// 2 tableros más grandes
chk(lv(1, 28).w >= 9 && Math.max(...Array.from({ length: 29 }, (_, k) => spec(0, k).n)) === 5, 'mundo 2 más grande');
// 3 dibujos de la abuela en niveles normales (antes solo en el jefe)
chk(lv(2, 1).pic && !spec(1, 1).picture && Array.from({ length: 29 }, (_, k) => spec(1, k).picture).every(x => !x), 'mundo 3 dibujos');
// 4 dos colores: bloques de distinto color pueden ir pegados, del mismo color no
{ const s = lv(3, 2); chk(s.colors === 2 && spec(2, 2).colors === 1, 'mundo 4 dos colores');
  chk(same(E.lineClue([1, 2, 2, 0, 2]), [{ n: 1, c: 1 }, { n: 2, c: 2 }, { n: 1, c: 2 }]), 'pista de colores');
  chk(same(E.solveLine([7, 7, 7], [{ n: 1, c: 1 }, { n: 2, c: 2 }]), [2, 4, 4]), 'colores distintos pegados');
  chk(E.solveLine([7, 7, 7], [{ n: 2, c: 2 }, { n: 1, c: 2 }]) === null, 'mismo color con hueco');
  chk(E.solveLine([7, 7], [{ n: 1, c: 2 }, { n: 1, c: 2 }]) === null, 'mismo color necesita hueco') }
// 5 números escondidos: hay «?» y aun así sale solo con lógica
{ const s = lv(4, 2); chk(s.hidden >= 1 && (s.hideR.some(Boolean) || s.hideC.some(Boolean)) && E.lineSolves(s) && !spec(3, 2).hidden, 'mundo 5 escondidos') }
// 6 reloj
{ const s = lv(5, 2); chk(s.seconds > 0 && !lv(4, 2).seconds, 'mundo 6 reloj') }
// 7 menos corazones
chk(spec(6).lives === spec(5).lives - 2 && spec(6, 1, 'dificil').lives >= 1, 'mundo 7 menos corazones');
// 8 tapices gigantes: hasta 15×15
chk(lv(7, 28).w === 15 && lv(7, 29).w === 15, 'mundo 8 gigantes');
// 9 tres colores
{ const s = lv(8, 0); chk(s.colors === 3 && spec(7, 0).colors <= 2, 'mundo 9 tres colores') }
// 10 todo junto: colores, «?», reloj y menos corazones a la vez
{ const s = lv(9, 0); chk(s.colors >= 2 && s.hidden >= 1 && s.seconds > 0 && s.maxLives < spec(0).lives && s.w >= 11, 'mundo 10 todo junto') }
// el jefe final es el Ventarrón y el del mundo 2 es Nube
chk(lv(9, 29).name === 'el Ventarrón' && lv(1, 29).name === 'Nube, la ovejita', 'jefes con nombre');
// fallos: bordar donde no toca quita un corazón y tacha la casilla; tachar no cuesta nada
{ const s = lv(0, 3), i = s.sol.indexOf(0), j = s.sol.findIndex(Boolean);
  chk(E.setCell(s, i, 1) === 'miss' && s.lives === s.maxLives - 1 && s.cells[i] === -2, 'fallo tacha');
  chk(E.setCell(s, i, 1) === null, 'casilla con fallo bloqueada');
  chk(E.setCell(s, j, 'x') === 'mark' && E.setCell(s, j, 1) === null && E.setCell(s, j, 'x') === 'unmark' && s.lives === s.maxLives - 1, 'tachar y destachar');
  const t = lv(3, 2), k = t.sol.findIndex(v => v === 2); E.setCell(t, k, 1); chk(t.cells[k] === 2, 'color equivocado se corrige'); }
// perder: sin corazones
{ const s = lv(6, 1, 'dificil'); for (const i of s.sol.map((v, i) => v ? -1 : i).filter(i => i >= 0)) { if (!s.lives) break; E.setCell(s, i, 1) } chk(s.lives === 0 && !E.won(s), 'perder sin corazones') }
// pista: desvela una casilla correcta y deducible; se acaban
{ const s = lv(2, 4, 'medio'); let n = 0; while (E.useHint(s) >= 0) n++; chk(n === 3 && s.hints === 0 && s.cells.every((v, i) => v <= 0 || v === s.sol[i]), 'pistas');
  const b = lv(5, 4); while (!E.won(b)) { b.hints = 1; E.useHint(b) } chk(b.mistakes === 0 && E.starsFor(b) === 1, 'pistas hasta ganar') }
// líneas terminadas (para apagar sus números)
{ const s = lv(0, 3); for (let c = 0; c < s.w; c++) if (s.sol[c]) E.setCell(s, c, s.sol[c]); chk(E.lineDone(s, true, 0), 'fila terminada') }
// historia: 11 entradas con todo lo necesario
chk(W.WORLD_DATA.length === 11 && W.WORLD_DATA.slice(0, 10).every(d => d.name && d.news && d.intro && d.mid && d.outro && d.decos.length === 4 && d.landmark[0] && d.scene()), 'historia');

for (let w = 0; w < 10; w++) { const p = spec(w, 1), b = spec(w, 29); console.log(`mundo ${w + 1}: ${W.WORLD_DATA[w].news} · ${p.n}×${p.n}${b.n !== p.n ? `, jefe ${b.n}×${b.n}` : ''}, ${p.colors} color(es), ${p.lives} corazones`, p.hidden ? '«?»' : '', p.timer ? 'reloj' : '', p.picture ? 'dibujo' : '') }
console.log(`dibujos a mano: ${E.PIC.length} (${okPics.length} resolubles por lógica)`);
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
