// node uitest.js: el juego completo (armazón + juego) en el simulador de página: ganar en todos los mundos, perder por
// corazones y por tiempo, la pista, el reto diario, las medallas y que solo se escriben claves pinta.*
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('pinta'));
const st = () => H.GAME.dbg();
// borda toda la solución con la función de casilla del juego
const fillAll = () => st().sol.forEach((v, i) => v && H.GAME.cell(i, v));
function win(level) { H.play(level); fillAll(); return H.ended() && H.endTitle() }
for (const l of [1, 30, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { const t = win(l); chk(t && !/Casi|Sin|tiempo/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['pinta.p.Ana.max']) === 351, 'max avanza');
// el dibujo terminado sale en el texto final; en el final de mundo va en el título
H.play(32); fillAll(); chk(H.$('endSub').textContent.startsWith('¡' + st().name[0].toUpperCase()), 'nombre del dibujo: ' + H.$('endSub').textContent);
H.play(30); fillAll(); chk(H.endTitle() === '¡' + st().name[0].toUpperCase() + st().name.slice(1) + '!', 'jefe con nombre: ' + H.endTitle());
chk(JSON.parse(H.store['pinta.p.Ana.stars'])[32] === 3, 'tres estrellas sin fallos');
// tocar con el dedo: pointerdown sobre una casilla borda con la herramienta elegida
H.play(2); { const i = st().sol.findIndex(Boolean), board = H.$('board');
  board.dispatch('pointerdown', { target: { closest: () => ({ dataset: { i } }) } }); board.dispatch('pointerup', {});
  chk(st().cells[i] === st().sol[i], 'tocar borda');
  board.dispatch('click', { target: { closest: () => ({ dataset: { tool: 'x' } }) } });
  const e = st().sol.indexOf(0); board.dispatch('pointerdown', { target: { closest: () => ({ dataset: { i: e } }) } }); board.dispatch('pointerup', {});
  chk(st().cells[e] === -1 && st().lives === st().maxLives, 'tachar con la herramienta ✕') }
// arrastrar: borda una fila recta (el eje se fija con el primer movimiento) y se para en el primer fallo
H.play(4); { const s = st(), board = H.$('board'), at = i => ({ closest: () => ({ dataset: { i } }) }), w = s.w;
  const r = s.rows.findIndex(cl => cl.length === 1 && cl[0].n >= 3), a = s.sol.slice(r * w, r * w + w).findIndex(Boolean) + r * w;
  board.dispatch('pointerdown', { target: at(a) }); H.document.elementFromPoint = () => at(a + 1); board.dispatch('pointermove', {});
  H.document.elementFromPoint = () => at(a + w + 2); board.dispatch('pointermove', {}); // el dedo se desvía hacia abajo: sigue por la fila
  chk(s.cells[a] > 0 && s.cells[a + 1] > 0 && s.cells[a + 2] > 0 && s.cells[a + w] <= 0, 'arrastre recto');
  const end = r * w + w - 1; H.document.elementFromPoint = () => at(end); board.dispatch('pointermove', {}); board.dispatch('pointerup', {});
  chk(s.mistakes <= 1 && s.lives >= s.maxLives - 1, 'el arrastre se para en el primer fallo'); delete H.document.elementFromPoint }
// perder por fallos: bordar casillas vacías
H.play(190); { const s = st(); for (const i of s.sol.map((v, i) => v ? -1 : i).filter(i => i >= 0)) { if (H.ended()) break; H.GAME.cell(i, 1) }
  chk(H.endTitle() === '¡Ups! Sin vidas', 'perder por fallos: ' + H.endTitle()); chk(+H.store['pinta.p.Ana.max'] === 190, 'perder no avanza') }
// un fallo resta un corazón en el marcador y empeora las estrellas
H.play(3); { const s = st(); H.GAME.cell(s.sol.indexOf(0), 1); chk(H.$('lives').innerHTML.split('class="off').length - 1 === 1, 'corazón perdido');
  fillAll(); chk(H.ended() && JSON.parse(H.store['pinta.p.Ana.stars'])[3] === 2, 'un fallo = 2 estrellas') }
// perder por tiempo (mundo 6)
H.play(160); chk(st().seconds > 0, 'hay reloj'); H.tick(5000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// pista: gasta una y borda una casilla correcta
H.play(5); { const before = +H.$('hints').textContent, filled = st().cells.filter(v => v > 0).length; H.click('bAction');
  chk(+H.$('hints').textContent === before - 1 && st().cells.filter(v => v > 0).length === filled + 1 && st().cells.every((v, i) => v <= 0 || v === st().sol[i]), 'pista');
  while (+H.$('hints').textContent > 0) H.click('bAction'); chk(H.$('bAction').disabled, 'sin pistas, botón apagado') }
// reto diario y medallas
H.play(10, true); fillAll(); chk(JSON.parse(H.store['pinta.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['pinta.p.Ana.medals']).includes('first') && JSON.parse(H.store['pinta.p.Ana.medals']).includes('w10'), 'medallas');
chk(JSON.parse(H.store['pinta.p.Ana.stats']).cells > 0, 'estadística de casillas');
chk(Object.keys(H.store).every(k => (k.startsWith('pinta.') || k === 'juegos.current')), 'solo claves pinta.*: ' + Object.keys(H.store).filter(k => !(k.startsWith('pinta.') || k === 'juegos.current')));
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
