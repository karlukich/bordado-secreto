// Historia de Bordado Secreto: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const YARN = c => `<circle r="10" fill="${c}"/><path d="M-8 -5 q8 6 16 -1 M-9 2 q9 6 18 -1 M-4 -9 q-2 9 4 18" stroke="#fff" stroke-width="1.4" fill="none" opacity=".55"/><path d="M8 6 q8 6 12 0" stroke="${c}" stroke-width="2" fill="none"/>`;
const NEEDLE = `<path d="M-12 12 L12 -12" stroke="#ADB5BD" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="10" cy="-10" rx="2.6" ry="1.2" transform="rotate(-45 10 -10)" fill="none" stroke="#868E96" stroke-width="1.2"/><path d="M10 -10 q8 4 4 14 q-4 8 6 10" stroke="var(--t2)" stroke-width="1.6" fill="none"/>`;
const BUTTON = c => `<circle r="9" fill="${c}"/><circle r="6.5" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/><circle cx="-2.2" cy="-2.2" r="1.4" fill="#fff"/><circle cx="2.2" cy="-2.2" r="1.4" fill="#fff"/><circle cx="-2.2" cy="2.2" r="1.4" fill="#fff"/><circle cx="2.2" cy="2.2" r="1.4" fill="#fff"/>`;
const POPPY = c => `<path d="M0 14 V0" stroke="#2F9E44" stroke-width="2.2"/>${range(4, i => `<circle cx="${(Math.cos(i * 1.57) * 4.5).toFixed(1)}" cy="${(Math.sin(i * 1.57) * 4.5 - 3).toFixed(1)}" r="4.6" fill="${c}"/>`)}<circle cy="-3" r="2.4" fill="#2B2B2B"/>`;
const STITCH = c => `<path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
const PINE = c => `<path d="M0 -18 l12 22 h-24z" fill="${c}"/><rect x="-2" y="4" width="4" height="8" fill="#7A4E2D"/>`;
const dunes = (a, b) => `<path d="M0 116 Q90 86 190 108 T400 98 V160 H0Z" fill="${a}"/><path d="M0 136 Q130 114 250 134 T400 126 V160 H0Z" fill="${b}"/>`;
const SHEEP = s => `<g transform="${s}"><g fill="#fff">${range(6, i => `<circle cx="${-9 + (i % 3) * 9}" cy="${-4 + Math.floor(i / 3) * 7}" r="7"/>`)}</g><ellipse cx="-14" cy="-2" rx="5" ry="6" fill="#3B2F2F"/><path d="M-6 9 v7 M6 9 v7" stroke="#3B2F2F" stroke-width="2.5"/></g>`;

const WORLD_DATA = [
  { name: 'La Granja de Nube', c: '#69DB7C', theme: ['#8CE99A', '#FFA8A8', '#7048E8'], news: 'lo básico',
    intro: 'La abuela Rosa bordaba un tapiz enorme con los recuerdos del valle. Anoche, el Ventarrón sopló tan fuerte que deshizo las puntadas y se llevó los dibujos por los aires. Nube, la ovejita de la abuela, te presta su lana para volver a bordarlos. Los números de cada fila y columna dicen cuántas casillas seguidas hay que bordar. Toca una casilla para bordarla, o arrastra el dedo por una fila para bordar varias. Si bordas donde no toca, pierdes un corazón.',
    mid: 'Nube bala de alegría: «¡Mira, ya se ve lo que era!». En la valla del redil se ha quedado enganchado un hilo rojo que señala hacia el prado.',
    outro: 'La granja vuelve a tener sus dibujos. El hilo rojo cruza la cerca y se pierde entre amapolas…',
    tip: 'Con la herramienta ✕ puedes tachar las casillas que seguro que van vacías.',
    scene: () => dunes('var(--t1)', 'color-mix(in srgb, var(--t1) 70%, #1b4d1b)') + `<path d="M20 118 h360" stroke="#C08552" stroke-width="3"/>${range(9, i => `<rect x="${24 + i * 44}" y="104" width="4" height="22" fill="#C08552"/>`)}` + SHEEP('translate(110 100) scale(1.3)') + SHEEP('translate(280 108) scale(1)'),
    decos: [YARN('#FF8787'), POPPY('#FF6B6B'), BUTTON('#748FFC'), SHEEP('scale(.8)')],
    landmark: ['El redil', `<rect x="-20" y="-2" width="40" height="20" fill="#E8B96A"/><path d="M-24 0 L0 -18 L24 0z" fill="#C92A2A"/><rect x="-6" y="6" width="12" height="12" fill="#7A4E2D"/>`] },
  { name: 'El Prado de las Amapolas', c: '#FF6B6B', theme: ['#FFA8A8', '#FFD43B', '#2F9E44'], news: 'tableros más grandes',
    intro: 'En el prado, el viento ha estirado los dibujos: ahora tienen más filas y columnas. Empieza por los números más grandes, que casi siempre dejan casillas seguras. Las rayas gruesas marcan cada cinco casillas, para contar mejor.',
    mid: 'Un espantapájaros con bufanda de punto te saluda: «El Ventarrón pasó silbando hacia el taller de la abuela. Iba muy triste».',
    outro: 'Las amapolas se mecen. A lo lejos humea la chimenea del taller de la abuela Rosa.',
    tip: 'Busca las filas con números grandes: dicen casillas seguras.',
    scene: () => dunes('#8CE99A', '#51CF66') + range(18, i => `<g transform="translate(${(i * 53) % 400} ${118 + (i * 17) % 34}) scale(.9)">${POPPY('#FF6B6B')}</g>`),
    decos: [POPPY('#FF6B6B'), POPPY('#FFA94D'), YARN('#FFD43B'), STITCH('var(--t2)')],
    landmark: ['El espantapájaros', `<path d="M0 -10 V22 M-16 0 H16" stroke="#7A4E2D" stroke-width="3"/><circle cy="-14" r="7" fill="#FFE8CC"/><path d="M-9 -18 h18 l-4 -8 h-10z" fill="#E8B96A"/><path d="M-6 -7 h12 v4 h-12z" fill="var(--t1)"/>`] },
  { name: 'El Taller de la Abuela Rosa', c: '#E599F7', theme: ['#F3D9FA', '#F783AC', '#7A4E2D'], news: 'dibujos de la abuela',
    intro: 'La abuela Rosa guarda sus patrones en un cajón: gatos, casas, flores… Ahora muchos niveles esconden uno de sus dibujos. ¿Adivinarás qué es antes de terminar?',
    mid: 'La abuela te sirve chocolate caliente: «El Ventarrón no es malo, ¿sabes? Solo está solo y quiere que alguien se acuerde de él».',
    outro: 'En el cajón falta el patrón de los tintes. Hay que ir al río, donde se tiñe la lana.',
    tip: 'Algunos niveles esconden un dibujo de la abuela.',
    scene: () => `<rect x="0" y="120" width="400" height="40" fill="color-mix(in srgb, var(--t3) 60%, #fff)"/><rect x="40" y="30" width="90" height="70" rx="6" fill="#fff"/><path d="M50 40 h70 v50 h-70z" fill="var(--t2)" opacity=".5"/>${range(4, i => `<g transform="translate(${200 + i * 45} ${110})">${YARN(['#F783AC', '#748FFC', '#FFD43B', '#69DB7C'][i])}</g>`)}`,
    decos: [YARN('#F783AC'), NEEDLE, BUTTON('#FFD43B'), `<rect x="-12" y="-8" width="24" height="16" rx="3" fill="var(--t2)"/><path d="M-12 -2 h24" stroke="#fff" stroke-dasharray="3 2"/>`],
    landmark: ['La rueca', `<circle cy="-6" r="14" fill="none" stroke="#7A4E2D" stroke-width="3"/>${range(6, i => `<path d="M0 -6 L${(Math.cos(i * 1.05) * 14).toFixed(1)} ${(Math.sin(i * 1.05) * 14 - 6).toFixed(1)}" stroke="#7A4E2D" stroke-width="1.5"/>`)}<path d="M-12 18 L0 -6 L12 18" stroke="#7A4E2D" stroke-width="3" fill="none"/>`] },
  { name: 'El Río de los Tintes', c: '#4DABF7', theme: ['#A5D8FF', '#FF922B', '#1864AB'], news: 'dos colores',
    intro: 'En el río se tiñe la lana de dos colores. Cada número lleva su color. Dos bloques de colores distintos pueden ir pegados; si son del mismo color, siempre hay un hueco entre ellos. Elige el color en los botones de arriba antes de bordar: si bordas con el color equivocado, pierdes un corazón.',
    mid: 'Una nutria tintorera saca un ovillo del agua: «Este azul se le cayó al Ventarrón al cruzar el puente».',
    outro: 'Con la lana teñida sigues el rastro de hilo hacia un bosque cubierto de niebla.',
    tip: 'Cada número tiene su color. Cambia de color con los botones de arriba.',
    scene: () => dunes('#8CE99A', '#69DB7C') + `<path d="M0 132 Q100 118 200 134 T400 128 V160 H0Z" fill="var(--t1)"/>${range(3, i => `<path d="M${60 + i * 120} 142 q10 -4 20 0" stroke="#fff" stroke-width="2" fill="none"/>`)}`,
    decos: [YARN('#4DABF7'), YARN('#FF922B'), `<path d="M-10 0 q5 -6 10 0 t10 0" stroke="var(--t3)" stroke-width="2.5" fill="none"/>`, BUTTON('#FF922B')],
    landmark: ['El puente de piedra', `<path d="M-26 16 V4 Q0 -18 26 4 V16 H14 Q0 0 -14 16z" fill="#ADB5BD"/><path d="M-26 4 Q0 -18 26 4" stroke="#868E96" stroke-width="2" fill="none"/>`] },
  { name: 'El Bosque de la Niebla', c: '#20C997', theme: ['#96F2D7', '#CED4DA', '#0B7285'], news: 'números escondidos',
    intro: 'La niebla tapa algunos números y en su lugar verás «?». No pasa nada: con los demás números se puede resolver igual, sin adivinar nada.',
    mid: 'Un erizo con gafas te susurra: «Esta niebla son las lágrimas del Ventarrón. Cuando llora, todo se vuelve bruma».',
    outro: 'La niebla se levanta y suena una campana: hoy es lunes de mercado en el pueblo.',
    tip: 'Una fila o columna con «?» no tiene números: resuélvela con las líneas que la cruzan.',
    scene: () => `<path d="M0 128 Q200 110 400 128 V160 H0Z" fill="color-mix(in srgb, var(--t1) 50%, #0b3d2e)"/>` + range(9, i => `<g transform="translate(${20 + i * 46} ${108 - (i * 13) % 20}) scale(${1.6 + (i % 3) * .3})">${PINE(i % 2 ? 'var(--t3)' : 'color-mix(in srgb, var(--t3) 70%, #062a2e)')}</g>`) + `<rect y="70" width="400" height="30" fill="#fff" opacity=".35"/>`,
    decos: [PINE('var(--t3)'), `<text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" opacity=".8">?</text>`, `<ellipse rx="14" ry="5" fill="#fff" opacity=".5"/>`, YARN('#96F2D7')],
    landmark: ['El roble viejo', `<rect x="-4" y="0" width="8" height="18" fill="#7A4E2D"/><circle cx="-8" cy="-6" r="10" fill="var(--t3)"/><circle cx="8" cy="-6" r="10" fill="var(--t3)"/><circle cy="-14" r="11" fill="color-mix(in srgb, var(--t3) 80%, #fff)"/>`] },
  { name: 'El Mercado de los Lunes', c: '#FAB005', theme: ['#FFE066', '#FF8787', '#E8590C'], news: 'reloj',
    intro: 'En el mercado todo va deprisa: los puestos cierran a mediodía. Cada nivel tiene una cuenta atrás; termina el bordado antes de que llegue a cero.',
    mid: 'La señora del puesto de lanas te regala un dedal: «Para las prisas, el dedal. Para los nudos, paciencia».',
    outro: 'Un vendedor te cuenta que el Ventarrón vive en las cumbres. Toca subir.',
    tip: 'Hay cuenta atrás: termina antes de que llegue a cero.',
    scene: () => `<path d="M0 130 H400 V160 H0z" fill="#E8B96A"/>` + range(4, i => `<g transform="translate(${50 + i * 100} 84)"><path d="M-36 0 h72 l-6 -18 h-60z" fill="${['#FF8787', '#74C0FC', '#FFD43B', '#69DB7C'][i]}"/><rect x="-32" y="0" width="64" height="46" fill="#fff" opacity=".85"/><g transform="translate(-14 26)">${YARN('#F783AC')}</g><g transform="translate(14 26)">${YARN('#748FFC')}</g></g>`),
    decos: [YARN('#E8590C'), BUTTON('#FF8787'), `<circle r="10" fill="#fff"/><path d="M0 -6 V0 L4 3" stroke="#333" stroke-width="2" fill="none"/>`, NEEDLE],
    landmark: ['El puesto de lanas', `<path d="M-24 -4 h48 l-4 -14 h-40z" fill="#FF8787"/><rect x="-22" y="-4" width="44" height="22" fill="#fff"/><g transform="translate(-10 8) scale(.6)">${YARN('#748FFC')}</g><g transform="translate(10 8) scale(.6)">${YARN('#FFD43B')}</g>`] },
  { name: 'Las Cumbres del Viento', c: '#748FFC', theme: ['#BAC8FF', '#FFFFFF', '#364FC7'], news: 'menos corazones',
    intro: 'Arriba el viento sopla con fuerza y cuesta respirar: tienes dos corazones menos. Piensa cada puntada antes de darla.',
    mid: 'En el refugio encuentras dibujos del Ventarrón pegados en la pared. Todos son de gente con la que nunca pudo jugar.',
    outro: 'Las nubes se abren y aparece un castillo lleno de tapices viejos. Allí se esconde el Ventarrón.',
    tip: 'Hay menos corazones: tacha lo seguro antes de bordar.',
    scene: () => `<path d="M-20 140 L70 40 L130 100 L210 20 L300 110 L360 60 L430 140Z" fill="var(--t3)"/><path d="M70 40 L88 60 L52 60z M210 20 L232 46 L188 46z M360 60 L376 78 L344 78z" fill="#fff"/><path d="M0 140 H400 V160 H0z" fill="color-mix(in srgb, var(--t3) 60%, #fff)"/>` + range(3, i => `<path d="M${40 + i * 130} ${30 + i * 12} q20 -8 40 0 q-10 6 -24 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    decos: [`<path d="M-14 0 q8 -8 16 0 t14 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`, `<path d="M-14 12 L0 -12 L14 12z" fill="var(--t3)"/><path d="M0 -12 L5 -3 H-5z" fill="#fff"/>`, YARN('#748FFC'), STITCH('#fff')],
    landmark: ['El refugio', `<rect x="-16" y="0" width="32" height="18" fill="#C08552"/><path d="M-20 2 L0 -16 L20 2z" fill="#fff"/><rect x="-4" y="6" width="8" height="12" fill="#7A4E2D"/>`] },
  { name: 'El Castillo de los Tapices', c: '#9775FA', theme: ['#D0BFFF', '#FFD43B', '#5F3DC4'], news: 'tapices gigantes',
    intro: 'Los tapices del castillo son enormes: hasta quince filas. Si las casillas se ven pequeñas, toca la lupa (junto a los botones de arriba): con ella el dedo mueve el tapiz y cada toque borda una sola casilla.',
    mid: 'Por fin ves al Ventarrón: es una nubecita gris escondida tras una cortina. «Perdón», susurra. «Solo quería un dibujo para mí».',
    outro: 'El Ventarrón, más tranquilo, te lleva hasta el faro de la costa, donde guarda los hilos más bonitos.',
    tip: 'Toca la lupa para acercarte. Con la lupa, desliza para moverte y toca para bordar.',
    scene: () => dunes('color-mix(in srgb, var(--t1) 70%, #2b8a3e)', 'color-mix(in srgb, var(--t1) 50%, #1b4d1b)') + `<g fill="var(--t3)"><rect x="120" y="50" width="160" height="70"/>${range(8, i => `<rect x="${120 + i * 20}" y="42" width="12" height="10"/>`)}<rect x="96" y="30" width="34" height="90"/><rect x="270" y="30" width="34" height="90"/></g><path d="M92 30 L113 6 L134 30z M266 30 L287 6 L308 30z" fill="var(--t2)"/><path d="M185 120 v-30 a15 15 0 0 1 30 0 v30z" fill="#3B2F2F"/>`,
    decos: [`<rect x="-10" y="-14" width="20" height="26" fill="var(--t3)"/><path d="M-10 -14 h20 v8 l-10 -4 l-10 4z" fill="var(--t2)"/>`, `<path d="M0 -14 V14 M0 -14 l14 5 l-14 5" stroke="#7A4E2D" stroke-width="2" fill="var(--t2)"/>`, YARN('#9775FA'), BUTTON('#FFD43B')],
    landmark: ['La torre del castillo', `<rect x="-12" y="-16" width="24" height="34" fill="var(--t3)"/>${range(3, i => `<rect x="${-12 + i * 9}" y="-22" width="6" height="7" fill="var(--t3)"/>`)}<path d="M-4 18 v-10 a4 4 0 0 1 8 0 v10z" fill="#3B2F2F"/>`] },
  { name: 'El Faro de los Tres Hilos', c: '#FF922B', theme: ['#FFD8A8', '#4DABF7', '#E03131'], news: 'tres colores',
    intro: 'En el faro hay lana de tres colores. Las reglas son las de siempre: cada número con su color, y entre dos bloques del mismo color siempre queda un hueco.',
    mid: 'Desde lo alto del faro se ve todo el valle. Nube cuenta los dibujos recuperados: ¡ya casi están todos!',
    outro: 'Con los tres hilos, la abuela Rosa prepara la gran feria del bordado. Y tiene una sorpresa para el Ventarrón.',
    tip: 'Tres colores: cada número dice el suyo.',
    scene: () => `<rect y="120" width="400" height="40" fill="var(--t2)"/>${range(5, i => `<path d="M${i * 90} 132 q15 -6 30 0" stroke="#fff" stroke-width="2" fill="none"/>`)}<path d="M240 120 L250 40 H280 L290 120z" fill="#fff"/><path d="M243 96 H287 L289 108 H241z M247 64 H283 L285 76 H245z" fill="var(--t3)"/><rect x="248" y="26" width="34" height="16" fill="#FFD43B"/><path d="M244 26 L265 10 L286 26z" fill="var(--t3)"/>`,
    decos: [YARN('#E03131'), YARN('#4DABF7'), YARN('#FFD8A8'), `<path d="M-12 4 q12 -10 24 0 q-12 6 -24 0z" fill="#fff"/><path d="M0 4 v-12 l8 6z" fill="var(--t3)"/>`],
    landmark: ['El faro', `<path d="M-8 18 L-5 -14 H5 L8 18z" fill="#fff"/><path d="M-7 4 H7 L7.5 9 H-7.5z" fill="var(--t3)"/><rect x="-6" y="-22" width="12" height="8" fill="#FFD43B"/><path d="M-8 -22 L0 -30 L8 -22z" fill="var(--t3)"/>`] },
  { name: 'La Feria del Bordado', c: '#F06595', theme: ['#FCC2D7', '#FFD43B', '#4DABF7'], news: 'todo junto',
    intro: 'Todo el valle está de feria. Los últimos tapices lo mezclan todo: colores, números escondidos, reloj y tableros grandes. ¡Tú puedes!',
    mid: 'El Ventarrón infla las velas de los barquitos de la feria y todos aplauden. Es la primera vez que alguien le aplaude.',
    outro: 'El último dibujo del gran tapiz es… ¡el Ventarrón sonriendo! La abuela Rosa se lo regala y él, feliz, promete soplar solo para secar la ropa tendida. Nube y tú bailáis entre banderines. ¡Fin de la historia!',
    scene: () => dunes('#8CE99A', '#69DB7C') + `<path d="M120 120 L200 40 L280 120z" fill="#fff"/><path d="M200 40 L160 120 H180z M200 40 L220 120 H240z" fill="var(--t1)"/><path d="M0 30 Q100 60 200 30 T400 30" stroke="#868E96" fill="none"/>` + range(12, i => `<path d="M${i * 34 + 6} ${30 + Math.sin(i * .9) * 10} l8 14 l8 -14z" fill="${['#FF6B6B', '#FFD43B', '#4DABF7', '#69DB7C'][i % 4]}"/>`),
    decos: [`<path d="M-8 -10 l8 16 l8 -16z" fill="var(--t2)"/>`, `<path d="M-8 -10 l8 16 l8 -16z" fill="var(--t3)"/>`, YARN('#F06595'), BUTTON('#4DABF7')],
    landmark: ['La carpa de la feria', `<path d="M-24 18 L0 -18 L24 18z" fill="#fff"/><path d="M0 -18 L-10 18 H-2z M0 -18 L6 18 H14z" fill="var(--t1)"/><path d="M0 -18 v-8 l8 3 l-8 3" fill="var(--t2)" stroke="#868E96"/>`] },
  { name: 'Bordados sin Fin', c: '#F783AC', theme: ['#FFDEEB', '#9775FA', '#FFF3BF'],
    intro: 'El gran tapiz está terminado, pero a la abuela Rosa nunca le falta lana. Bordados sin fin, con todo mezclado.',
    scene: () => range(26, i => `<g transform="translate(${(i * 97) % 400} ${(i * 53) % 110 + 6}) scale(.5)">${STITCH(['#FF6B6B', '#FFD43B', '#4DABF7', '#69DB7C', '#fff'][i % 5])}</g>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [YARN('#F783AC'), YARN('#9775FA'), STITCH('#FFD43B'), BUTTON('#69DB7C')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Nube, la ovejita (estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g>` +
  `<g fill="#fff" stroke="#E9DDEF" stroke-width="1.5">${range(7, i => `<circle cx="${(Math.cos(i * .9) * 13).toFixed(1)}" cy="${(Math.sin(i * .9) * 10 + 2).toFixed(1)}" r="9"/>`)}<circle cy="2" r="12"/></g>` +
  `<path d="M-7 20 v6 M7 20 v6" stroke="#3B2F2F" stroke-width="3" stroke-linecap="round"/>` +
  `<ellipse cx="0" cy="-6" rx="9" ry="10" fill="#3B2F2F"/><ellipse cx="-11" cy="-9" rx="5" ry="2.6" fill="#3B2F2F" transform="rotate(-20 -11 -9)"/><ellipse cx="11" cy="-9" rx="5" ry="2.6" fill="#3B2F2F" transform="rotate(20 11 -9)"/>` +
  `<g fill="#fff">${range(3, i => `<circle cx="${-5 + i * 5}" cy="-15" r="4"/>`)}</g>` +
  `<circle cx="-3.5" cy="-6" r="1.8" fill="#fff"/><circle cx="3.5" cy="-6" r="1.8" fill="#fff"/><path d="M-3 0 q3 3 6 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
  `<circle cx="-7" cy="-1" r="2" fill="#FF8FAB" opacity=".8"/><circle cx="7" cy="-1" r="2" fill="#FF8FAB" opacity=".8"/>` +
  `<path d="M14 -2 q8 -4 10 4" stroke="#F783AC" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(26 6) scale(.45)">${YARN('#F783AC')}</g></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
