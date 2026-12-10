// Motor de Bordado Secreto: nonogramas (dibujos con números). Reglas, solucionador por líneas y generador, sin DOM (node test.js).
// Tablero: sol[i] = 0 vacío o color 1..3. cells[i] = 0 sin tocar, 1..3 bordado, -1 tachado, -2 fallo (tachado en rojo).
// Pista de una línea: [{ n, c }] (bloques de n casillas de color c). Dos bloques del mismo color llevan hueco entre medias;
// de colores distintos pueden ir pegados.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// ---------- pistas ----------
function lineClue(vals) {
  const out = []; let run = 0, c = 0;
  for (let i = 0; i <= vals.length; i++) { const v = i < vals.length ? vals[i] : 0;
    if (v && v === c) run++; else { if (run) out.push({ n: run, c }); run = v ? 1 : 0; c = v } }
  return out;
}
const rowOf = (pz, r) => Array.from({ length: pz.w }, (_, c) => pz.sol[r * pz.w + c]);
const colOf = (pz, c) => Array.from({ length: pz.h }, (_, r) => pz.sol[r * pz.w + c]);
function withClues(pz) {
  pz.rows = Array.from({ length: pz.h }, (_, r) => lineClue(rowOf(pz, r)));
  pz.cols = Array.from({ length: pz.w }, (_, c) => lineClue(colOf(pz, c)));
  pz.hideR = pz.hideR || pz.rows.map(() => false); pz.hideC = pz.hideC || pz.cols.map(() => false);
  return pz;
}

// ---------- solucionador por líneas ----------
// m = máscaras de la línea (bit 0 = puede estar vacía, bit c = puede ser del color c). Devuelve las máscaras
// reducidas a lo que permite alguna colocación de los bloques, o null si no cabe ninguna.
function solveLine(m, clue) {
  const n = m.length, k = clue.length, E = i => m[i] & 1;
  const bad = {}; // bad[c][i] = casillas de 0..i-1 que no admiten el color c
  for (const { c } of clue) if (!bad[c]) { const p = [0]; for (let i = 0; i < n; i++) p.push(p[i] + ((m[i] >> c) & 1 ? 0 : 1)); bad[c] = p }
  const fits = (c, s, e) => bad[c][e] - bad[c][s] === 0;
  // F[j][i]: las casillas 0..i-1 se explican con los j primeros bloques
  const F = Array.from({ length: k + 1 }, () => new Uint8Array(n + 1));
  F[0][0] = 1; for (let i = 1; i <= n; i++) F[0][i] = F[0][i - 1] && E(i - 1);
  for (let j = 1; j <= k; j++) { const { n: L, c } = clue[j - 1], same = j > 1 && clue[j - 2].c === c;
    for (let i = 0; i <= n; i++) { let v = i > 0 && F[j][i - 1] && E(i - 1); const s = i - L;
      if (!v && s >= 0 && fits(c, s, i)) v = same ? s >= 1 && E(s - 1) && F[j - 1][s - 1] : F[j - 1][s];
      F[j][i] = v ? 1 : 0 } }
  if (!F[k][n]) return null;
  // B[j][i]: las casillas i..n-1 se explican con los bloques j..k-1
  const B = Array.from({ length: k + 1 }, () => new Uint8Array(n + 2));
  B[k][n] = 1; for (let i = n - 1; i >= 0; i--) B[k][i] = B[k][i + 1] && E(i);
  for (let j = k - 1; j >= 0; j--) { const { n: L, c } = clue[j], same = j + 1 < k && clue[j + 1].c === c;
    for (let i = n; i >= 0; i--) { let v = i < n && B[j][i + 1] && E(i); const e = i + L;
      if (!v && e <= n && fits(c, i, e)) v = same ? e < n && E(e) && B[j + 1][e + 1] : B[j + 1][e];
      B[j][i] = v ? 1 : 0 } }
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) if (E(i)) for (let j = 0; j <= k; j++) if (F[j][i] && B[j][i + 1]) { out[i] |= 1; break }
  for (let j = 0; j < k; j++) { const { n: L, c } = clue[j], sp = j > 0 && clue[j - 1].c === c, sn = j + 1 < k && clue[j + 1].c === c;
    for (let s = 0; s + L <= n; s++) { const e = s + L; if (!fits(c, s, e)) continue;
      const left = sp ? s >= 1 && E(s - 1) && F[j][s - 1] : F[j][s], right = sn ? e < n && E(e) && B[j + 1][e + 1] : B[j + 1][e];
      if (left && right) for (let i = s; i < e; i++) out[i] |= 1 << c } }
  return m.map((x, i) => x & out[i]);
}
const ALL = colors => (1 << (colors + 1)) - 1;
// repasa filas y columnas (las de «?» no) hasta que nada cambia; passes limita el número de vueltas (para la pista)
function solveMasks(pz, masks, passes = 99) {
  const m = masks || new Array(pz.w * pz.h).fill(ALL(pz.colors));
  for (let p = 0, changed = true; changed && p < passes; p++) { changed = false;
    for (let r = 0; r < pz.h; r++) { if (pz.hideR[r]) continue;
      const idx = Array.from({ length: pz.w }, (_, c) => r * pz.w + c), res = solveLine(idx.map(i => m[i]), pz.rows[r]);
      if (!res) return null; idx.forEach((i, k) => { if (res[k] !== m[i]) { m[i] = res[k]; changed = true } }) }
    for (let c = 0; c < pz.w; c++) { if (pz.hideC[c]) continue;
      const idx = Array.from({ length: pz.h }, (_, r) => r * pz.w + c), res = solveLine(idx.map(i => m[i]), pz.cols[c]);
      if (!res) return null; idx.forEach((i, k) => { if (res[k] !== m[i]) { m[i] = res[k]; changed = true } }) } }
  return m;
}
// se resuelve solo con lógica de líneas (y por tanto tiene solución única) y coincide con el dibujo
const lineSolves = pz => { const m = solveMasks(pz); return !!m && m.every((x, i) => x === 1 << pz.sol[i]) };

// ---------- dibujos hechos a mano ('.' vacío, '#' color 1, 'o' color 2, '+' color 3) ----------
const PICS = [
  ['un corazón', '.#.#.|#####|#####|.###.|..#..'],
  ['una casita', '..#..|.###.|#####|#.#.#|#.###'],
  ['una seta', '.ooo.|ooooo|o.o.o|.###.|.###.'],
  ['una flecha', '..#..|.###.|#.#.#|..#..|..#..'],
  ['una taza', '..#.#..|.#.#...|######.|#####.#|#####.#|######.|.####..'],
  ['un gato', '#......#|##....##|########|#..##..#|########|###..###|.######.|..####..'],
  ['una estrella', '...#...|...#...|#######|.#####.|..###..|.##.##.|.#...#.'],
  ['un pino', '...o...|..ooo..|.ooooo.|..ooo..|.ooooo.|ooooooo|...#...|..###..'],
  ['un barco', '...#....|...##...|...###..|...####.|...#....|oooooooo|.oooooo.'],
  ['una casa', '...##...|..####..|.######.|########|.#....#.|.#.##.#.|.#.##.#.|.######.'],
  ['un pez', '...###..|.#####.#|##.#####|########|.#####.#|...###..'],
  ['una cereza', '...#...|..###..|.#.#.#.|.#...#.|ooo.ooo|ooo.ooo|.o...o.'],
  ['un paraguas', '....#....|..ooooo..|.ooooooo.|ooooooooo|o.o.#.o.o|....#....|....#....|..#.#....|...#.....'],
  ['una oveja', '...oooooo.|..oooooooo|##oooooooo|#.#ooooooo|####oooooo|.##ooooooo|...oooooo.|...#.#..#.|...#.#..#.|..##.##.##'],
  ['una mariposa', '##......##|###....###|####..####|#####.####|.###.####.|..#.##.#..|.####.###.|#####.####|####..####|.##....##.'],
  ['una tortuga', '...oooo...|..oo##oo..|.oo####oo.|.o##oo##o.|#oo####oo#|##o#oo#o##|.oooooooo.|..#....#..|.##....##.|..........'],
  ['un cohete', '....##....|...####...|...#oo#...|...####...|...#oo#...|..######..|.###..###.|.##....##.|...++++...|....++....'],
  ['una manzana', '.....#....|....#.....|..oo#ooo..|.oooooooo.|oo.ooooooo|o.oooooooo|oooooooooo|.oooooooo.|..oooooo..|...oo.oo..'],
  ['un búho', '.#......#.|.##....##.|.########.|#o.o##o.o#|#oo.##oo.#|.###oo###.|.########.|.##.##.##.|..######..|..#....#..'],
  ['un pato', '..###.....|.#####....|.##.##....|######....|..###.....|..####...#|.#########|.#########|..#######.|...#####..'],
  ['una tetera', '....#.....|...###....|.#######..|##.....###|#.#.#.#.##|#.......#.|##.....##.|.#######..|..#####...'],
  ['un conejo', '..#...#...|..#...#...|..##..#...|...#.#....|..#####...|.##.#.##..|.#######..|..#o#o#...|.#######..|#########.'],
  ['una campana', '....##....|...####...|..######..|..######..|..######..|.########.|.########.|##########|....##....'],
  ['un ancla', '....##....|...#..#...|....##....|..######..|....##....|....##....|#...##...#|##..##..##|.##.##.##.|..######..'],
  ['una casa con árbol', '.....#.....ooo.|....###...ooooo|...#####..ooooo|..#######.ooooo|.#########.ooo.|..#oo#oo#...#..|..#oo#oo#...#..|..#######...#..|..###.###...#..|+++++++++++++++'],
  ['Nube, la ovejita', '....oooooo..|..oooooooooo|.ooooooooooo|##oooooooooo|#.#ooooooooo|####oooooooo|.##ooooooooo|..oooooooooo|...ooooooooo|...#.#...#.#|...#.#...#.#|..##.#..##.#'],
  ['un velero', '......#.....|......##....|.....o###...|....oo####..|...ooo#####.|..oooo######|.ooooo#.....|......#.....|++++++++++++|.++++++++++.|..++++++++..|............'],
  ['un faro', '.....##.....|....####....|....#oo#....|...######...|....####....|....oooo....|....####....|...oooooo...|...######...|...oooooo...|..########..|++++++++++++'],
  ['un castillo', '#.#.#.....#.#.#|#####.....#####|#####.#.#.#####|.###.#####.###.|.###.#####.###.|.###.##.##.###.|.#############.|.#############.|.####.....####.|.###..ooo..###.|.###.ooooo.###.|.###.ooooo.###.|.###.ooooo.###.|###############|+++++++++++++++'],
  ['el Ventarrón', '.....#####.....|...##########..|..############.|.##############|.###.###.####.#|####.###.#####.|###############|##.#########.##|###.#######.###|####.......####|.##############|..############.|...##########..|..##..####..##.|.##.........##.'],
  ['una tarta', '......+........|......o........|.....###.......|....#####......|...#######.....|..ooooooooo....|..#########....|..#########....|..ooooooooo....|.###########...|.###########...|ooooooooooooo..|#############..|.###########...|...............'],
  ['una regadera', '.........#.....|........###....|.......#####...|......#######..|##....#######..|.##...#######..|..#####.#####..|...######.###..|....####..###..|....#######....|....#######....|....#######....|...#########...|...............|...............'],
  ['un gorro de lana', '....oo....|...oooo...|....##....|..######..|.########.|.##.##.##.|.########.|.##.##.##.|oooooooooo|oooooooooo'],
  ['una flor', '..o...o..|.ooo.ooo.|.ooo#ooo.|..o###o..|.ooo#ooo.|.ooo.ooo.|..o.#.o..|....#....|..###....'],
  ['un caracol', '.....oooo...|...oo....oo.|..o..ooo..o.|..o.o...o.o.|..o.o.o.o.o.|..o..o..o.o.|.#.o...oo.o.|##..oooo.o#.|############'],
  ['una pera', '....#....|....#oo..|...ooo...|..ooooo..|..ooooo..|.ooooooo.|ooooooooo|ooooooooo|.ooooooo.|..ooooo..'],
  ['una zanahoria', '.....#.#..|......##..|....#.#...|.....##...|....ooo...|....oooo..|...ooooo..|...oooo...|..ooooo...|..oooo....|.oooo.....|.oo.......'],
  ['un tulipán', '.o.o.o...|.ooooo...|.ooooo...|..ooo....|...#.....|...#..##.|.#.#.##..|.###.#...|...###...|...#.....|...#.....|...#.....'],
  ['una maceta', '..oo..oo..|.oooooooo.|.oo+oo+oo.|..oooooo..|....##....|..o.##.o..|...o##o...|.++++++++.|..++++++..|..++++++..'],
  ['una fresa', '....++....|..++++++..|.oooooooo.|oo#ooo#ooo|oooooooooo|oooo#ooo#o|.oooooooo.|.o#oooo#o.|..oooooo..|...o#oo...|....oo....'],
  ['un pingüino', '...####...|..######..|.##o##o##.|.###++###.|.##oooo##.|##oooooo##|##oooooo##|##oooooo##|.#oooooo#.|..oooooo..|..++..++..|.+++..+++.'],
  ['un cactus', '.....#.....|....###....|....###..#.|.#..###.###|###.###.###|###.###.###|###.######.|.######....|....###....|....###....|....###....|ooooooooooo|.ooooooooo.'],
  ['unas tijeras', '#.........#.|##.......##.|.##.....##..|..##...##...|...##.##....|....###.....|....###.....|...oo.oo....|.oooo.oooo..|oo.oo.oo.oo.|oo.oo.oo.oo.|.oo.....oo..'],
  ['una mariquita', '.....#.#.....|......#......|....#####....|...##o#o##...|..ooo###ooo..|.oo##o#o##oo.|.oo##o#o##oo.|oooooo#oooooo|oo##oo#oo##oo|oo##oo#oo##oo|.ooooo#ooooo.|..oooo#oooo..'],
  ['un árbol', '....oooo....|..oooooooo..|.oooooooooo.|oooooooooooo|oooooooooooo|.oooooooooo.|oooooooooooo|oooooooooooo|.oooooooooo.|..oooooooo..|.....##.....|.....##.....|....####....|...######...'],
  ['un oso', '.##.......##.|####.....####|####ooooo####|.ooooooooooo.|ooo#ooooo#ooo|ooooooooooooo|oooo#####oooo|ooooo###ooooo|.ooooo#ooooo.|..ooooooooo..|.ooooooooooo.|ooooooooooooo|ooo.ooooo.ooo'],
  ['un reloj', '....#####....|..##ooooo##..|.#oooo#oooo#.|.#oooo#oooo#.|#ooooo#ooooo#|#ooooo#ooooo#|#ooooo####oo#|#oooooooooooo|#ooooooooooo#|.#ooooooooo#.|.#ooooooooo#.|..##ooooo##..|....#####....'],
  ['una gallina', '...++........|..+##........|..####.......|.+#.##.......|++####.......|.+####....##.|..#####..###.|..##########.|..##########.|...########..|....######...|.....+..+....|....++.++....'],
  ['un molino', '##....#....##|###...#...###|.###..#..###.|..###.#.###..|...###.###...|....#####....|######o######|....#####....|....#####....|....#####....|...###o###...|...#######...|..####o####..|..###ooo###..|ooooooooooooo'],
  ['un elefante', '....######.....|..##########...|.############..|.##.#########..|#############..|#############.#|###.##########.|##..#########..|##..#########..|#...##.##..##..|#...##.##..##..|....##.##..##..'],
  ['una ballena', '..........#..#.|...........##..|..#######..##..|.#########.##..|###.#######....|###########....|############...|.###########...|..##########...|oooooooooooooo.'],
  ['un camión', '...............|#########......|#########.####.|#########.#o.#.|#########.#oo##|#########.#####|###############|###############|.++.....++.....|.++.....++.....'],
  ['un helado', '..ooo..|.ooooo.|ooooooo|.ooooo.|.#####.|..###..|..###..|...#...'],
  ['una sandía', 'oooooooo|oo.ooo.o|.oooooo.|.#oo.o#.|..####..'],
  ['un pollito', '..oooo..|.oooooo.|.o.oo##.|.oooooo.|oooooooo|oooooooo|.oooooo.|..#..#..'],
  ['un caramelo', '#..ooo..#|##ooooo##|###ooo###|##ooooo##|#..ooo..#'],
  ['una bellota', '...#...|.#####.|#######|.ooooo.|.ooooo.|.ooooo.|..ooo..|...o...'],
  ['un regalo', '..++..++..|...++++...|oooo##oooo|oooo##oooo|##########|oooo##oooo|oooo##oooo|oooo##oooo|oooo##oooo|oooo##oooo'],
  ['una casita de colores', '.....+.....|....+++....|...+++++...|..+++++++..|.+++++++++.|..ooooooo..|..o##o##o..|..o##o##o..|..ooooooo..|..ooo#ooo..|..ooo#ooo..'],
  ['un cucurucho', '..+++..|.+++++.|..+++..|.ooooo.|ooooooo|.ooooo.|.#####.|..###..|..###..|..###..|...#...|...#...'],
  ['un pájaro', '...........|....ooo....|...oo.oo...|..ooooooo++|.oooooooo..|#ooo##ooo..|##o####oo..|.ooooooo...|..o...o....|.++..++....'],
  ['un pez payaso', '..........|...+++....|..++o+++.#|.+++o++o##|+.++o++o##|++++o++o##|.+++o++o##|..++o+++.#|...+++....'],
  ['una caseta de perro', '....++....|...++++...|..++++++..|.++++++++.|++++++++++|.#########|.##oooo##.|.##o..o##.|.##o..o##.|##########'],
  ['un globo', '..oooo....|.oooooo...|oo+ooooo..|o++ooooo..|oooooooo..|oooooooo..|.oooooo...|..oooo....|...##.....|....#.....'],
  ['un tren', '.##............|.##.....#######|####....#oo#oo#|####....#oo#oo#|###############|###############|#+++#######+++#|+++++.....+++++|.+++.......+++.'],
];
// para validar y elegir: { name, w, h, colors, sol }
const PIC = PICS.map(([name, s]) => { const rows = s.split('|'), w = rows[0].length, h = rows.length;
  const sol = rows.join('').split('').map(ch => '.#o+'.indexOf(ch)); return { name, w, h, rows, colors: Math.max(...sol), sol } });
const solvableCache = {};
// el dibujo con a lo sumo `colors` colores (los de más se juntan con el último) y pistas calculadas
function picPuzzle(p, colors) { const k = Math.min(colors, p.colors); return withClues({ w: p.w, h: p.h, colors: k, sol: p.sol.map(v => Math.min(v, k)), name: p.name, pic: true }) }
function picOk(p, colors) { const key = p.name + colors; return solvableCache[key] ?? (solvableCache[key] = lineSolves(picPuzzle(p, colors))) }
// dibujos que quepan en n×n, los más grandes posibles y del color pedido
// (los de los jefes de la historia no salen en niveles normales; strict = sin dibujo del color pedido, null y se genera uno)
function picPool(n, colors, strict) {
  const ok = PIC.filter(p => Math.max(p.w, p.h) <= n && !Object.values(BOSS_PIC).includes(p.name) && picOk(p, colors)), best = q => q.reduce((a, p) => Math.max(a, Math.max(p.w, p.h)), 0);
  let pool = ok.filter(p => Math.min(p.colors, colors) === colors); if (!pool.length && !strict) pool = ok; if (!pool.length) return null;
  const top = best(pool), near = pool.filter(p => Math.max(p.w, p.h) >= top - 2);
  return strict && near.length < 2 ? null : near; // con un solo candidato se repetiría nivel tras nivel
}
function pickPicture(n, colors, turn, strict) { const near = picPool(n, colors, strict); return near && picPuzzle(near[turn % near.length], colors) }
// dibujo de cada nivel de la historia: de los que caben, el que lleva más tiempo sin salir en ese modo.
// Se recorre desde el nivel 1 y se guarda, así es determinista y no se repite en niveles cercanos.
const picMemo = {};
function picFor(l, mode) {
  const m = picMemo[mode] || (picMemo[mode] = { upto: 0, last: {}, at: {} });
  for (; m.upto < l; ) { const k = ++m.upto, p = levelSpec(k, mode);
    if (!p.picture || (p.boss && BOSS_PIC[p.world])) continue;
    const pool = picPool(p.n, p.colors, !p.boss); if (!pool) continue;
    const q = pool.reduce((a, b) => (m.last[b.name] ?? -1) < (m.last[a.name] ?? -1) ? b : a);
    m.last[q.name] = k; m.at[k] = q }
  return m.at[l] ? picPuzzle(m.at[l], levelSpec(l, mode).colors) : null;
}

// ---------- dibujos al azar: manchas suaves y simétricas ----------
function genPattern(w, h, colors, r) {
  const sym = ['h', 'h', 'v', 'hv', 'r'][Math.floor(r() * 5)];
  const src = (y, x) => { if (sym.includes('h')) x = Math.min(x, w - 1 - x); if (sym.includes('v')) y = Math.min(y, h - 1 - y);
    if (sym === 'r' && y * w + x > (h - 1 - y) * w + (w - 1 - x)) { y = h - 1 - y; x = w - 1 - x } return y * w + x };
  const smooth = (g, pick) => g.map((_, i) => { const y = Math.floor(i / w), x = i % w, around = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; around.push(yy < 0 || xx < 0 || yy >= h || xx >= w ? 0 : g[yy * w + xx]) }
    return pick(around, g[i]) });
  let g = Array.from({ length: w * h }, () => r() < .56 ? 1 : 0);
  for (let k = 0; k < 2; k++) g = smooth(g, a => a.filter(Boolean).length >= 5 ? 1 : 0);
  let col = Array.from({ length: w * h }, () => 1 + Math.floor(r() * colors));
  if (colors > 1) for (let k = 0; k < 2; k++) col = smooth(col, (a, me) => { let best = me, bn = 0;
    for (let c = 1; c <= colors; c++) { const n = a.filter(v => v === c).length; if (n > bn) { bn = n; best = c } } return best });
  const sol = g.map((_, i) => { const s = src(Math.floor(i / w), i % w); return g[s] ? col[s] : 0 });
  const fill = sol.filter(Boolean).length / sol.length;
  if (fill < .4 || fill > .75 || (colors > 1 && new Set(sol.filter(Boolean)).size < colors)) return null;
  return withClues({ w, h, colors, sol, pic: false });
}
const PATTERN_NAMES = ['un azulejo', 'una cenefa', 'un mosaico', 'una vidriera', 'un encaje', 'una celosía', 'un tapiz', 'un bordado',
  'una alfombra', 'un cojín', 'un mantel', 'una colcha', 'un pañuelo', 'una greca', 'un tapete'];  // 15: no divide a 7919·2, así niveles alternos también recorren todos
// tapa con «?» las pistas de algunas líneas mientras el dibujo siga saliendo solo con lógica
function hideClues(pz, count, r) {
  const lines = [...pz.rows.map((_, i) => ['R', i]), ...pz.cols.map((_, i) => ['C', i])];
  for (let i = lines.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lines[i], lines[j]] = [lines[j], lines[i]] }
  let hid = 0;
  for (const [t, i] of lines) { if (hid >= count) break; const H = t === 'R' ? pz.hideR : pz.hideC;
    H[i] = true; if (lineSolves(pz)) hid++; else H[i] = false }
  return hid;
}

// ---------- curva de dificultad ----------
// El mundo decide qué reglas hay; el modo cambia tamaño, corazones, pistas y segundos.
const WORLD_LEN = 30;
const MECH_AT = { big: 1, pictures: 2, twoColor: 3, hidden: 4, timer: 5, fewLives: 6, huge: 7, threeColor: 8, finale: 9 };
const MODE_TUNE = { facil: { bump: 0, lives: 5, hints: 5, sec: 3.5 }, medio: { bump: 1, lives: 4, hints: 3, sec: 2.8 }, dificil: { bump: 2, lives: 3, hints: 2, sec: 2.2 } };
const SIZE = [[5, 5], [6, 10], [7, 10], [6, 10], [8, 10], [7, 10], [8, 11], [12, 15], [9, 12], [11, 15]];
const BOSS = [7, 12, 12, 12, 12, 12, 12, 15, 12, 15];
const BOSS_PIC = { 1: 'Nube, la ovejita', 9: 'el Ventarrón' };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), k = (l - 1) % WORLD_LEN, boss = k === WORLD_LEN - 1, has = m => w >= MECH_AT[m];
  let n, colors, hidden, timer, picture;
  if (w < 10) {
    const [a, b] = SIZE[w]; n = boss ? BOSS[w] : a + Math.round((b - a) * k / 29) + (w ? M.bump : M.bump >> 1);
    if (!has('huge')) n = Math.min(n, boss ? 13 : 12);
    colors = w === 3 ? 2 : w === 8 ? (k % 3 === 2 ? 2 : 3) : w === 9 ? [2, 3, 3][k % 3] : has('twoColor') && k % 2 === 0 ? 2 : 1;
    hidden = w === 4 ? 2 + k % 3 : w === 9 ? 3 : has('hidden') && k % 2 === 1 ? 2 : 0;
    timer = w === 5 || w === 9 || (has('timer') && k % 3 === 0);
    picture = boss || (has('pictures') && k % 2 === 1);
  } else { const R = rng(l * 131 + 7); // sin fin: todo mezclado
    n = boss ? 15 : 10 + Math.floor(R() * 6); colors = 1 + Math.floor(R() * 3); hidden = R() < .5 ? 2 + Math.floor(R() * 3) : 0; timer = l % 3 === 0; picture = boss || l % 3 === 1 }
  return { n: Math.min(15, n), colors, hidden, timer, picture, boss, world: w,
    lives: Math.max(1, M.lives - (has('fewLives') ? 2 : 0)), hints: M.hints, sec: M.sec };
}
// tableros de los niveles anteriores del mismo mundo (solo con semilla de historia). En tableros pequeños hay
// pocos dibujos posibles y salían repetidos seguidos; se recuerdan para no repetirlos.
const solMemo = {};
function recentSols(l, mode) {
  const out = new Set();
  for (let j = l - 1; Math.floor((j - 1) / WORLD_LEN) === Math.floor((l - 1) / WORLD_LEN); j--)
    out.add(solMemo[j + '|' + mode] ?? makeLevel(j, mode, j * 7919).sol.join(''));
  return out;
}
function makeLevel(l, mode, seed) {
  const p = levelSpec(l, mode), r = rng(seed), story = seed === l * 7919;
  const named = p.boss && PIC.find(q => q.name === BOSS_PIC[p.world]); // jefes con dibujo propio de la historia
  let pz = named ? picPuzzle(named, p.colors) : p.picture ? picFor(l, mode) : null;
  const avoid = !pz && story && p.n <= 10 ? recentSols(l, mode) : null;
  for (let t = 0; !pz && t < 300; t++) { const g = genPattern(p.n, p.n, p.colors, r); if (g && lineSolves(g) && !(avoid && avoid.has(g.sol.join('')))) pz = g }
  if (!pz) pz = pickPicture(p.n, p.colors, l); // red de seguridad: siempre hay un dibujo comprobado que cabe
  if (story) solMemo[l + '|' + mode] = pz.sol.join('');
  if (!pz.pic) pz.name = PATTERN_NAMES[(seed >>> 0) % PATTERN_NAMES.length]; // por la semilla: niveles y días seguidos cambian de nombre
  pz.hidden = p.hidden ? hideClues(pz, p.hidden, r) : 0;
  return Object.assign(pz, { spec: p, cells: new Array(pz.w * pz.h).fill(0), lives: p.lives, maxLives: p.lives, hints: p.hints,
    mistakes: 0, hintsUsed: 0, seconds: p.timer ? Math.ceil(pz.w * pz.h * p.sec) + 20 : 0 });
}

// ---------- jugar ----------
// La función que usan la interfaz y las pruebas. tool = 'x' (tachar o quitar la cruz) o un color 1..3.
// Bordar donde no toca cuesta un corazón y la casilla se corrige sola (cruz roja, o su color de verdad).
function setCell(st, i, tool) {
  const v = st.cells[i];
  if (v > 0 || v === -2) return null;
  if (tool === 'x') { st.cells[i] = v === -1 ? 0 : -1; return v === -1 ? 'unmark' : 'mark' }
  if (v === -1) return null;
  if (st.sol[i] === tool) { st.cells[i] = tool; return 'fill' }
  st.cells[i] = st.sol[i] || -2; st.lives = Math.max(0, st.lives - 1); st.mistakes++; return 'miss';
}
const won = st => st.sol.every((s, i) => !s || st.cells[i] === s);
const lineDone = (st, row, k) => (row ? Array.from({ length: st.w }, (_, c) => k * st.w + c) : Array.from({ length: st.h }, (_, r) => r * st.w + k)).every(i => !st.sol[i] || st.cells[i] === st.sol[i]);
// casilla que la pista desvela: la primera que se deduce por lógica desde lo que ya hay; si no, cualquiera pendiente
function hintCell(st) {
  const known = st.cells.map((v, i) => v > 0 ? 1 << v : v === -2 || (v === -1 && !st.sol[i]) ? 1 : ALL(st.colors));
  const todo = m => m ? st.sol.findIndex((s, i) => s && st.cells[i] !== s && m[i] === 1 << s) : -1;
  let i = todo(solveMasks(st, known.slice(), 1)); if (i < 0) i = todo(solveMasks(st, known.slice()));
  return i >= 0 ? i : st.sol.findIndex((s, j) => s && st.cells[j] !== s);
}
function useHint(st) { if (!st.hints) return -1; const i = hintCell(st); if (i < 0) return -1; st.cells[i] = st.sol[i]; st.hints--; st.hintsUsed++; return i }
const starsFor = st => { const e = st.mistakes + st.hintsUsed; return e === 0 ? 3 : e <= 2 ? 2 : 1 };

if (typeof module !== 'undefined') module.exports = { rng, lineClue, withClues, solveLine, solveMasks, lineSolves, PIC, picPuzzle, picOk, pickPicture, genPattern, hideClues,
  levelSpec, makeLevel, setCell, won, lineDone, hintCell, useHint, starsFor, WORLD_LEN, MECH_AT, MODE_TUNE };
