// ===================== El Colmado de Don Chepe — el juego =====================
const cv = document.getElementById('lienzo'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
const $ = s => document.querySelector(s);
const pesos = n => 'RD$' + Math.round(n).toLocaleString('en-US');
const rnd = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R = (x, y, w, h, c) => rr(ctx, x, y, w, h, c);

// ---------------------------------------------------------------- calendario y demanda
const DIAS = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'];
const dsem = () => (S.dia - 1) % 7, semana = () => Math.floor((S.dia - 1) / 7) + 1;
const esNocheDia = () => dsem() === 4 || dsem() === 5;                 // viernes y sábado: noche de colmadón
const quincena = () => dsem() === 4 && semana() % 2 === 0;             // viernes de quincena, cada dos semanas
const cierre = () => esNocheDia() ? 24 * 60 : dsem() === 6 ? 19 * 60 : 21 * 60;
const CURVA = {7: 2.2, 8: 2.8, 9: 1.5, 10: .8, 11: 1.9, 12: 2.5, 13: .9, 14: .6, 15: 1.2, 16: 1.8, 17: 2.5, 18: 2.9, 19: 2, 20: 1.3, 21: .8, 22: .6, 23: .5};
const NOCHE = {20: 3.3, 21: 4.1, 22: 4.7, 23: 5.3};
const MULT = [.8, .9, 1, 1, 1.15, 1.25, 1];
function periodo(h) { return h < 10 ? 'des' : h < 11 ? 'flojo' : h < 13 ? 'alm' : h < 15 ? 'flojo' : h < 17 ? 'mer' : h < 20 ? 'cena' : 'noche'; }
const NOM_PER = {des: 'Hora del desayuno', flojo: 'Hora floja', alm: 'Hora del almuerzo', mer: 'La merienda (salen de la escuela)', cena: 'Hora de la cena', noche: 'La noche'};
function tasa(h) {   // clientes por hora de juego
  const d = dsem(); let t = (S.noche && NOCHE[h]) || CURVA[h] || .4;
  t *= MULT[d]; if (d === 6) t *= h < 13 ? 1.3 : .7; if (quincena()) t *= 1.3;
  t *= .6 + S.fama * .14; if (Bachata.on && h >= 19) t *= S.mejoras.bocina ? 1.3 : 1.12;
  if (S.noche) t *= 1 + S.noches * .07;
  return t;
}

// ---------------------------------------------------------------- los clientes de siempre (con su cuenta en la libreta)
const FIJOS = {
  altagracia: {n: 'Doña Altagracia', L: {piel: '#7a4526', pelo: '#1b1210', ropa: '#e98ab0', flor: '#ffffff', prenda: 'bata', estilo: 'mono', rolos: true, zapato: 'chancleta', chancla: '#f2c230', rubor: true}, tipo: 'doña', honesto: .95, paga: .65, limite: 2500, ini: 350, hijo: 'Yoli, la hija de Doña Altagracia'},
  fefa: {n: 'Doña Fefa', L: {piel: '#c68642', pelo: '#3b2416', ropa: '#7cc0ea', flor: '#f2f2a0', prenda: 'bata', estilo: 'afro', panuelo: '#d72f2a', zapato: 'chancleta', chancla: '#e85d8a', rubor: true, lentes: true}, tipo: 'doña', chismosa: true, honesto: .85, paga: .45, limite: 1800, ini: 680, hijo: 'Junior, el nieto de Doña Fefa'},
  fello: {n: 'Fello el motoconchista', L: {piel: '#6b3f22', pelo: '#111111', ropa: '#f08a3a', prenda: 'camiseta', casco: '#d72f2a', pant: '#2c4a7a', zapato: 'tenis', estilo: 'rapado'}, tipo: 'motoconcho', honesto: .9, paga: .5, limite: 1500, ini: 240},
  tito: {n: 'Tito el de la esquina', L: {piel: '#8d5524', pelo: '#111111', ropa: '#f4f4f4', prenda: 'camisilla', gorra: '#1d1d1d', gorraLado: true, cadena: true, abajo: 'short', pant: '#2c4a7a', zapato: 'tenis', estilo: 'rapado'}, tipo: 'tiguere', honesto: .45, paga: .25, regatea: true, limite: 1000, ini: 1200},
  pancho: {n: 'Don Pancho', L: {piel: '#5a3416', pelo: '#1b1210', canas: true, ropa: '#f1ead6', prenda: 'chacabana', sombrero: true, bigote: true, estilo: 'calvo', pant: '#5a4632', zapato: 'zapato'}, tipo: 'viejo', honesto: 1, paga: .75, limite: 3000, ini: 0, hijo: 'Manolito, el nieto de Don Pancho'},
  mercedes: {n: 'Doña Mercedes', L: {piel: '#e0ac69', pelo: '#2a1a12', ropa: '#2f9e6f', prenda: 'vestido', estilo: 'largo', zapato: 'chancleta', rubor: true, lleva: 'celular'}, tipo: 'doña', delivery: true, honesto: .9, paga: .6, limite: 4000, ini: 0},
  cuco: {n: 'Cuco el borrachito', L: {piel: '#a0622d', pelo: '#4a2e1c', canas: true, ropa: '#d9d2c3', prenda: 'camisilla', barba: true, estilo: 'calvo', pant: '#5a4632', zapato: 'chancleta', lleva: 'botella', rubor: true}, tipo: 'borracho', honesto: .6, paga: .1, limite: 600, ini: 900},
};
const SP_FIJO = {}; for (const k in FIJOS) SP_FIJO[k] = persona(FIJOS[k].L);

// ---------------------------------------------------------------- estado
const fechaCorta = () => DIAS[dsem()].slice(0, 3) + ' ' + S.dia;
function nuevo() {
  const stock = {}; for (const k in PROD) stock[k] = PROD[k].ini;
  const cuentas = {}; for (const k in FIJOS) cuentas[k] = {saldo: FIJOS[k].ini, real: FIJOS[k].ini, hist: FIJOS[k].ini ? [{d: 'Antes', t: 'Lo que traía de la libreta vieja', m: FIJOS[k].ini, s: FIJOS[k].ini}] : []};
  return {ver: 3, dia: 1, caja: 3000, fama: 3, stock, cuentas, hora: 7 * 60, mejoras: {}, sonido: true, radio: false, luzPagada: true, noches: 0, mejor: 0, evento: null, perdidosFiao: 0};
}
let S = nuevo();
try { const g = localStorage.getItem('colmado-v3'); if (g) { const x = JSON.parse(g); if (x && x.ver === 3) { S = {...nuevo(), ...x}; for (const k in PROD) if (S.stock[k] == null) S.stock[k] = PROD[k].ini; } } } catch (e) {}
const guardar = () => { try { localStorage.setItem('colmado-v3', JSON.stringify(S)); } catch (e) {} };
let H0 = {}; // lo de hoy
const hoyNuevo = () => ({ventas: 0, ganancia: 0, perdidas: 0, propinas: 0, atendidos: 0, idos: 0, fiado: 0, abonado: 0, falsos: 0, strikes: 0});
const fiaoTotal = () => Object.values(S.cuentas).reduce((a, c) => a + Math.max(0, c.saldo), 0);

// ---------------------------------------------------------------- cómo habla la gente
const NUMS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
const LB = {0.25: 'un cuarto de libra de', 0.5: 'media libra de', 1: 'una libra de', 1.5: 'libra y media de', 2: 'dos libras de', 3: 'tres libras de'};
const HABLA = {pan: ['pan', 'panes'], huevo: ['huevo', 'huevos'], salami: 'salami', queso: 'queso de freír', platano: ['plátano', 'plátanos'], arroz: 'arroz', habich: 'habichuelas', azucar: 'azúcar',
  aceite: 'aceite', pastat: 'pasta de tomate', leche: 'leche en polvo', sazon: ['sobrecito de sazón', 'sobrecitos de sazón'], sopita: ['sopita', 'sopitas', 'f'], cafe: ['sobrecito de café', 'sobrecitos de café'],
  espag: ['paquete de espagueti', 'paquetes de espagueti'], sardina: ['lata de sardina', 'latas de sardina', 'f'], galleta: ['galletica', 'galleticas', 'f'], dulce: ['dulcito', 'dulcitos'],
  chocolate: ['chocolate', 'chocolates'], picadera: ['funda de platanitos', 'fundas de platanitos', 'f'], refresco: ['Cola Rial', 'Colas Rial', 'f'], malta: ['Malta Morenita', 'Maltas Morenita', 'f'],
  cerveza: ['Residente', 'Residentes', 'f'], ron: ['pote de Burgal', 'potes de Burgal'], hielo: ['funda de hielo', 'fundas de hielo', 'f'], cigarro: ['cigarrillo suelto', 'cigarrillos sueltos'],
  jabon: ['jabón de cuaba', 'jabones de cuaba'], cloro: ['cloro', 'cloros'], vela: ['vela', 'velas', 'f'], recarga: 'recarga'};
function frase(l) {
  const p = PROD[l.id], h = HABLA[l.id];
  if (p.tipo === 'lb') return `${LB[l.q] || l.q + ' libras de'} ${h}`;
  if (p.tipo === 'peso') return `${l.q} pesos de ${h}`;
  if (p.tipo === 'rec') return `una recarga de ${l.q}`;
  const [s, pl, gen] = h; let t = l.q === 1 ? `${gen === 'f' ? 'una' : 'un'} ${s}` : `${NUMS[l.q] || l.q} ${pl}`;
  if (l.id === 'platano') t += l.var === 'maduro' ? (l.q === 1 ? ' maduro' : ' maduros') : (l.q === 1 ? ' verde' : ' verdes');
  if (l.id === 'cerveza') t += l.q === 1 ? ' vestía de novia' : ' bien frías';
  return t;
}
// el papelito que manda la mamá (con su ortografía)
function papelito(l) {
  const p = PROD[l.id]; let t;
  if (p.tipo === 'lb') t = ({0.25: '1/4', 0.5: '1/2', 1: '1', 1.5: '1 y 1/2', 2: '2', 3: '3'}[l.q]) + ' livra ' + HABLA[l.id];
  else if (p.tipo === 'peso') t = l.q + ' de ' + HABLA[l.id];
  else t = l.q + ' ' + (l.q === 1 ? HABLA[l.id][0] : HABLA[l.id][1]) + (l.id === 'platano' ? (l.var === 'maduro' ? ' maduro' : ' berde') : '');
  return t.replace(/arroz/g, 'arros').replace(/huevo/g, 'uevo').replace(/habichuelas/g, 'abichuela').replace(/aceite/g, 'asite').replace(/azúcar/g, 'asucar')
    .replace(/plátano/g, 'platano').replace(/sobrecito/g, 'sobresito').replace(/sazón/g, 'sason').replace(/queso de freír/g, 'queso de freir').replace(/leche en polvo/g, 'leche');
}
const SALUDO = {doña: ['Ay, Chepe, mi amor, dame', 'Chepe, despáchame rapidito que dejé la habichuela en el fogón:', 'Buenas, Chepe. Dame', 'Mi hijo, ponme'],
  señor: ['Buenas, Chepe. Dame', 'Ey, mi hermano, dame', 'Saludos, Don Chepe. Ponme', 'Chepe, mi pana, despáchame'],
  viejo: ['Buenas, compai. Hágame el favor y me da', 'Saludos, Chepe. Deme', 'Bendiciones, Chepe. Póngame'],
  tiguere: ['Klk, manito. Dame', 'Loco, ponme', 'Ey, Chepe, tírame', 'Dímelo, Chepe. Dame'],
  joven: ['Buenas. Me da', 'Hola, Don Chepe. Dame', 'Chepe, dame'], motoconcho: ['Rápido, Chepe, que tengo un viaje: dame', 'Ey, Chepe, dame'],
  niño: ['Don Chepe, dice mi mamá que me dé', 'Pulpero, dice mi abuela que me venda'], escolar: ['Don Chepe, deme', 'Chepe, ¿me da'], borracho: ['Chepe… hip… dame']};
const BIEN = ['¡Eso e\' así!', '¡Al pelo!', '¡Ta to\'!', '¡Perfecto, mi hermano!', '¡Ojo de pulpero!'];
const MAL = ['¡Diantre!', '¡Qué vaina!', '¡Ay, mi madre!', '¡Se regó!', '¡Ño!'];
const GRACIAS = ['Dios te lo pague.', 'Gracias, mi amor.', 'Nos vemo\'.', 'Bendiciones, Chepe.', 'Ta to\'.', 'Que Dios te bendiga.'];
const BRAVO = ['Me voy donde el chino del frente…', '¡Qué lento tú ta\'!', 'Mejor voy al otro colmado.', '¡Ni que fuera el banco!', 'Ahí te quedas, Chepe.'];

// ---------------------------------------------------------------- pedidos según la hora (combos de verdad)
const C = (id, qs, v) => [id, qs, v];
const COMBOS = {
  des: [[C('pan', [2, 3, 4, 5, 6]), C('salami', [.25, .5]), C('huevo', [2, 3, 4])], [C('pan', [3, 4, 5]), C('queso', [.25, .5])],
    [C('platano', [3, 4, 5], 'verde'), C('salami', [.5, 1]), C('queso', [.25, .5])], [C('cafe', [1, 2]), C('azucar', [.5, 1]), C('leche', [25, 50])], [C('pan', [2, 4]), C('leche', [25]), C('huevo', [2])]],
  alm: [[C('arroz', [1, 2, 3]), C('habich', [.5, 1]), C('aceite', [25, 50]), C('sazon', [1, 2])], [C('espag', [1, 2]), C('pastat', [10, 25]), C('salami', [.5])],
    [C('arroz', [2]), C('platano', [2, 3], 'maduro'), C('aceite', [25])], [C('sopita', [2, 3, 4]), C('arroz', [1]), C('sazon', [1])], [C('sardina', [1]), C('platano', [3, 4], 'verde')], [C('habich', [1]), C('azucar', [1]), C('leche', [25])]],
  mer: [[C('dulce', [2, 3, 5]), C('galleta', [1, 2])], [C('refresco', [1]), C('picadera', [1])], [C('chocolate', [1]), C('galleta', [2])], [C('malta', [1]), C('pan', [2])], [C('dulce', [3]), C('refresco', [1])]],
  cena: [[C('pan', [4, 5, 6]), C('salami', [.5]), C('refresco', [1])], [C('huevo', [3, 4, 6]), C('pan', [3]), C('queso', [.5])], [C('espag', [1]), C('salami', [.5]), C('pastat', [25])],
    [C('malta', [2]), C('galleta', [2])], [C('cerveza', [1, 2]), C('hielo', [1])], [C('platano', [4], 'verde'), C('huevo', [4]), C('salami', [.5])]],
  noche: [[C('cerveza', [1, 2, 3, 4]), C('hielo', [1])], [C('ron', [1]), C('refresco', [2]), C('hielo', [2])], [C('cerveza', [2]), C('cigarro', [1, 2, 3])], [C('cigarro', [2]), C('picadera', [1])], [C('cerveza', [6]), C('hielo', [2])], [C('malta', [1]), C('pan', [2]), C('salami', [.25])]],
  flojo: [[C('jabon', [1, 2]), C('cloro', [1])], [C('recarga', [50, 100, 200])], [C('sopita', [3]), C('sazon', [2])], [C('cafe', [1]), C('azucar', [1])], [C('platano', [3], 'verde'), C('huevo', [3])], [C('vela', [2, 3])]],
};
function pedido(per, tipo) {
  if (tipo === 'niño' || tipo === 'escolar') { if (per === 'mer' || tipo === 'escolar') per = 'mer'; }
  if (tipo === 'tiguere' && per !== 'des' && Math.random() < .5) per = 'noche';
  let combo = rnd(COMBOS[per]).map(([id, qs, v]) => ({id, q: rnd(qs), var: v}));
  if (Math.random() < .25) { const [id, qs, v] = rnd(rnd(COMBOS.flojo)); if (!combo.some(l => l.id === id)) combo.push({id, q: rnd(qs), var: v}); }
  if (S.evento?.apagon && Math.random() < .5 && !combo.some(l => l.id === 'vela')) combo.push({id: 'vela', q: rnd([1, 2, 3])});
  if (per !== 'noche' && Math.random() < .12 && !combo.some(l => l.id === 'recarga')) combo.push({id: 'recarga', q: rnd([50, 100])});
  if (combo.length > 4) combo = combo.slice(0, 4);
  return combo.map(l => ({...l, hecho: false, nohay: false, servido: 0, precio: PROD[l.id].p}));
}
const precioLinea = l => l.nohay ? 0 : PROD[l.id].tipo === 'peso' || PROD[l.id].tipo === 'rec' ? l.q : Math.round(l.precio * l.q);
const total = c => c.lineas.reduce((a, l) => a + precioLinea(l), 0);
const lista = arr => arr.length > 1 ? arr.slice(0, -1).join(', ') + ' y ' + arr.at(-1) : arr[0];

// ---------------------------------------------------------------- crear clientes
const TIPOS_POR = {des: ['doña', 'doña', 'señor', 'niño', 'niña', 'escolar', 'viejo', 'motoconcho'], alm: ['doña', 'doña', 'doña', 'niño', 'niña', 'señor', 'viejo', 'joven'],
  mer: ['escolar', 'escolar', 'niño', 'niña', 'joven', 'doña', 'tiguere'], cena: ['doña', 'señor', 'señor', 'joven', 'tiguere', 'niño', 'viejo'],
  noche: ['tiguere', 'tiguere', 'tiguere', 'señor', 'señor', 'joven', 'motoconcho'], flojo: ['viejo', 'doña', 'joven', 'motoconcho', 'señor']};
const NOMBRES = {doña: ['Doña Cacha', 'Doña Nena', 'La señora Carmen', 'Doña Chea', 'Doña Mireya'], señor: ['Don Rafa', 'Bienve', 'El ingeniero', 'Ramón', 'Papito'], viejo: ['Don Chichí', 'Compai Ulises', 'Don Lalo'],
  tiguere: ['El Menor', 'Wilkin', 'Jhonny', 'El Flaco', 'Yeison'], joven: ['La muchacha del 3', 'El estudiante', 'Yokasta', 'Darwin'], motoconcho: ['Un motoconchista', 'Bolo', 'Cheo el del motor'],
  niño: ['Juanchi', 'Tavito', 'Luisito', 'Pedrito'], niña: ['La niña Yoli', 'Carmencita', 'Yuleisy'], escolar: ['Un muchachito de la escuela', 'Una niña de la escuela']};
let cola = [], saliendo = [], spawnAcc = 0;
function hacerCliente(tipo, extra = {}) {
  const L = extra.L || look(tipo === 'borracho' ? 'señor' : tipo);
  const c = {tipo, nombre: extra.nombre || rnd(NOMBRES[tipo] || ['Un cliente']), sp: extra.sp || persona(L), L, x: -30, tx: 0, pac: 100, lineas: [], napa: false, dir: 'lado', t: 0, humor: 0, burbuja: null, cara: 'serio', ...extra};
  c.nino = !!L.nino; return c;
}
function nuevoCliente() {
  const h = Math.floor(S.hora / 60), per = periodo(h);
  // los de siempre (con cuenta en la libreta)
  if (Math.random() < .32) { const libres = Object.keys(FIJOS).filter(k => !cola.some(c => c.fijo === k) && (k !== 'cuco' || h >= 16)); if (libres.length) return clienteFijo(rnd(libres), per); }
  // un niño mandado por una de las doñas (con papelito)
  if (Math.random() < .12) { const madre = rnd(['altagracia', 'fefa', 'pancho']); const c = hacerCliente(madre === 'altagracia' ? 'niña' : 'niño', {nombre: FIJOS[madre].hijo});
    c.lineas = pedido(per, 'niño'); c.nota = true; c.notaNapa = Math.random() < .5; c.L.lleva = 'papel'; c.cuenta = madre; c.modo = Math.random() < .55 ? 'fiao' : 'cash'; return c; }
  // el cobrador de la luz, una vez por semana (miércoles o jueves)
  if (!S.cobradorSemana && (dsem() === 2 || dsem() === 3) && h >= 10 && Math.random() < .25) { S.cobradorSemana = semana();
    return hacerCliente('señor', {nombre: 'El cobrador de la luz', L: {piel: '#a0622d', pelo: '#111111', ropa: '#f4f4f4', prenda: 'camisa', pant: '#1d2f5a', zapato: 'zapato', estilo: 'corto', lleva: 'carpeta', gorra: '#1d4f9c'}, esp: 'cobrador'}); }
  const tipo = rnd(TIPOS_POR[per]), c = hacerCliente(tipo);
  c.lineas = pedido(per, tipo); c.modo = 'cash'; if (c.nino && Math.random() < .5) { c.nota = true; c.notaNapa = Math.random() < .5; c.L.lleva = 'papel'; }
  if (tipo === 'tiguere' && Math.random() < .3) c.regatea = true;
  return c;
}
function clienteFijo(k, per) {
  const F = FIJOS[k], cu = S.cuentas[k], c = hacerCliente(F.tipo === 'borracho' ? 'señor' : F.tipo, {nombre: F.n, L: F.L, sp: SP_FIJO[k], fijo: k, cuenta: k});
  if (F.borracho) { c.esp = 'borracho'; return c; }
  // ¿viene a reclamar la cuenta?
  if (Math.abs(cu.saldo - cu.real) >= 5 && Math.random() < .55) { c.modo = 'disputa'; c.dice = cu.real; return c; }
  if (k === 'tito' && cu.saldo > 300 && Math.random() < .14) { c.modo = 'disputa'; c.dice = Math.max(0, cu.saldo - rnd([200, 300, 400])); c.miente = true; return c; }
  // ¿viene a abonar?
  const pagaHoy = F.paga * (quincena() ? 1.6 : dsem() === 4 ? 1.2 : .7);
  if (cu.saldo > 0 && Math.random() < pagaHoy * .45) { c.modo = 'abono'; c.abona = Math.min(cu.saldo, rnd([100, 200, 300, 500]) * (quincena() ? 2 : 1)); if (Math.random() < .25 * F.paga) c.abona = cu.saldo; return c; }
  // ¿pide prestado?
  if ((k === 'fello' || k === 'tito') && Math.random() < .12) { c.modo = 'prestamo'; c.pide = rnd([300, 500, 1000]); return c; }
  c.lineas = pedido(per, F.tipo); c.regatea = !!F.regatea && Math.random() < .5;
  c.modo = Math.random() < (1 - F.paga) * .7 ? 'fiao' : Math.random() < .25 ? 'parcial' : 'cash';
  return c;
}

// ---------------------------------------------------------------- sonido
let ac = null;
function son(f = 660, d = .07, t = 'square', v = .045) { if (!S.sonido) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  const o = ac.createOscillator(), g = ac.createGain(); o.type = t; o.frequency.value = f; g.gain.value = v; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} }
const tintineo = () => { son(988, .06); setTimeout(() => son(1319, .1), 60); };
const timbre = () => { for (let i = 0; i < 4; i++) setTimeout(() => son(i % 2 ? 1180 : 1320, .09, 'square', .035), i * 110); };
$('#bSon').onclick = () => { S.sonido = !S.sonido; $('#bSon').setAttribute('aria-pressed', S.sonido); son(); guardar(); };
$('#bRadio').onclick = () => { if (Bachata.on) Bachata.apagar(); else if (!(S.evento?.apagon && !S.mejoras.inversor && luzFuera)) Bachata.prender(); else aviso('Sin luz no hay radio… a menos que tengas inversor.');
  $('#bRadio').setAttribute('aria-pressed', Bachata.on); S.radio = Bachata.on; };

// ================================================================ LA ESCENA
let fondo = null, tramos = null, encima = null;
const repintar = () => { tramos = pintarTramos(S.stock); encima = pintarEncima(S.stock); for (const id in PROD) if (PROD[id].estante && tramos.lugares[PROD[id].estante]) { const [x, , w] = tramos.lugares[PROD[id].estante]; PROD[id].donde = clamp(x + w / 2, 124, 380); } };
const chepe = {sp: persona(LOOK_CHEPE), x: 300, tx: 300, t: 0, accion: null, cara: 'serio', burbuja: null};
const CHEPE_Y = 180, CLIENTE_Y = 268, ATENCION = 300;
const posFila = i => ATENCION - i * 40;
function dib2(img, x, yb, alpha = 1) { if (alpha < 1) ctx.globalAlpha = alpha; ctx.drawImage(img, Math.round(x) - SW2, yb - BASE * 2, SW2 * 2, SH2 * 2); ctx.globalAlpha = 1; }
let transeuntes = [], luzFuera = false, velaPrendida = false, parpadeo = 0;
const luzDia = () => { const h = S.hora / 60; return h < 18 ? 1 : clamp(1 - (h - 18) / 2.2, 0, 1); };

function dibujar(t) {
  if (!fondo) { fondo = pintarFondo(); repintar(); }
  const noche = S.hora >= 19 * 60;
  pintarCalle(noche, t, transeuntes, S.evento?.lluvia);
  ctx.drawImage(fondo, 0, 0); ctx.drawImage(tramos.c, 0, 0);
  // radio con sus notas cuando suena la bachata
  R(356, 27, 22, 12, '#6a4a32'); R(356, 27, 22, 1, '#8a6a4a'); R(358, 29, 7, 7, '#c9b48a'); for (let i = 0; i < 3; i++) R(359, 30 + i * 2, 5, 1, '#8a7a5a');
  R(367, 30, 9, 2, '#e8d27a'); R(368 + ((t * 2 | 0) % 3) * 2, 33, 2, 2, '#c4282a'); R(376, 18, 1, 9, '#9aa0a6');
  if (Bachata.on) for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1, nx = 366 + Math.sin(k * 6 + i) * 6 + i * 4, ny = 25 - k * 16; ctx.globalAlpha = 1 - k; R(nx, ny, 2, 2, '#2a1a12'); R(nx + 1, ny - 4, 1, 4, '#2a1a12'); R(nx + 2, ny - 4, 2, 1, '#2a1a12'); ctx.globalAlpha = 1; }
  // Don Chepe detrás del mostrador
  const andando = Math.abs(chepe.tx - chepe.x) > .5, parp = (t % 4) < .12;
  const img = andando ? chepe.sp.cuadro(chepe.tx > chepe.x ? 'lado' : 'izq', Math.floor(chepe.t * 7) % 4, chepe.cara) : chepe.sp.cuadro('frente', 0, chepe.cara, parp);
  dib2(img, chepe.x, CHEPE_Y + (andando ? 0 : Math.round(Math.sin(t * 2) * .5)));
  ctx.drawImage(encima, 0, 0);
  // aguja de la balanza
  { const v = mg && mg.tipo === 'balanza' ? mg.v : 0, a = -Math.PI / 2 - .9 + v * 1.8 * 1.6 / 1.6; ctx.strokeStyle = '#c4282a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(263, MOSTR_Y - 21); ctx.lineTo(263 + Math.cos(a) * 4, MOSTR_Y - 21 + Math.sin(a) * 4); ctx.stroke(); }
  // la esquina de enfrente: dominó de los viejos o los tígueres de la noche
  decorEsquina(t);
  // clientes: de atrás hacia delante
  for (const c of [...cola].reverse().concat(saliendo)) { if (c.telefono) continue;
    const anda = Math.abs(c.tx - c.x) > .5, f = anda ? Math.floor(c.t * 7) % 4 : 0;
    const cara = c.cara || 'serio', habla = c.burbuja && c.burbuja.hasta > performance.now() && (t * 6 | 0) % 2;
    const im = anda ? c.sp.cuadro(c.tx > c.x ? 'lado' : 'izq', f, cara) : c.sp.cuadro('frente', 0, habla ? 'habla' : cara, (t + c.x * .01) % 3.3 < .12);
    ctx.fillStyle = '#00000038'; ctx.fillRect(Math.round(c.x) - 13, CLIENTE_Y - 2, 26, 3);
    const bob = !anda && c.esp === 'borracho' ? Math.round(Math.sin(t * 2.2) * 2) : 0;
    ctx.save(); if (bob) { ctx.translate(c.x, CLIENTE_Y); ctx.rotate(bob * .02); ctx.translate(-c.x, -CLIENTE_Y); }
    dib2(im, c.x + bob, CLIENTE_Y); ctx.restore();
    // paciencia sobre la cabeza
    if (c.llegó && !c.saliendo) { const k = clamp(c.pac / 100, 0, 1), yb = CLIENTE_Y - (c.nino ? 66 : 84); R(c.x - 12, yb, 24, 3, '#00000088'); R(c.x - 12, yb, Math.round(24 * k), 3, k < .3 ? '#ff5a45' : k < .6 ? '#ffcf4a' : '#5fd38d');
      if (k < .3 && (t * 3 | 0) % 2) { R(c.x + 10, yb - 10, 2, 6, '#ff5a45'); R(c.x + 10, yb - 3, 2, 2, '#ff5a45'); } }
  }
  // luces: atardecer, noche, apagón con vela
  luces(t);
  if (mg) dibujarJuego(t);
  if (!abierto && !mg) { ctx.fillStyle = '#000a'; ctx.fillRect(0, 0, W, H); }
  globos();
}
function decorEsquina(t) {
  const h = S.hora / 60, d = dsem();
  const domino = (d === 6 && h >= 13) || (!S.noche && h >= 17 && h < 20 && d !== 4 && d !== 5);
  // cajas de cerveza y silla plástica
  R(454, 236, 22, 14, '#d0302a'); R(454, 236, 22, 2, '#e8584a'); for (let i = 0; i < 4; i++) R(456 + i * 5, 232, 3, 5, '#2f6b2a');
  R(454, 250, 22, 14, '#2f6fc4'); R(454, 250, 22, 2, '#5fa3e0');
  if (domino) { // mesa de dominó con dos viejos
    R(386, 226, 40, 3, '#e9e2cf'); R(390, 229, 2, 34, '#c9c2b0'); R(420, 229, 2, 34, '#c9c2b0');
    for (let i = 0; i < 6; i++) { R(392 + i * 5, 223, 4, 3, '#f8f6ee'); R(393 + i * 5, 224, 1, 1, '#1d1d1d'); }
    if (!decor.viejos) decor.viejos = [persona(look('viejo')), persona(look('viejo'))];
    dib2(decor.viejos[0].cuadro('lado', 0, 'serio'), 378, 268); dib2(decor.viejos[1].cuadro('izq', 0, (t % 6) < 1 ? 'feliz' : 'serio'), 434, 268);
    if (Math.random() < .004) son(1600, .02, 'square', .03);
  } else if (S.noche || (h >= 20 && d === 6)) { // los tígueres de la esquina con la fría en la mano
    if (!decor.tigueres) decor.tigueres = [persona({...look('tiguere'), lleva: 'botella'}), persona({...look('tiguere'), lleva: 'botella'})];
    dib2(decor.tigueres[0].cuadro('frente', 0, (t % 5) < 2 ? 'feliz' : 'habla'), 402, 266); dib2(decor.tigueres[1].cuadro('frente', 0, 'feliz', (t % 3) < .1), 462, 268);
  }
}
const decor = {};
function luces(t) {
  const h = S.hora / 60, apagon = S.evento?.apagon && luzFuera, conLuz = !apagon || S.mejoras.inversor;
  let osc = 0; if (h >= 17.5) osc = clamp((h - 17.5) / 2.5, 0, 1) * .78; if (apagon) osc = Math.max(osc, .6) + .28;
  if (S.noche && conLuz) { parpadeo -= .016; if (parpadeo <= 0 && Math.random() < .005) parpadeo = .4; if (parpadeo > 0 && (t * 30 | 0) % 2) osc += .3; }
  if (osc <= .01) return;
  const [lc, lg] = luzCanvas; lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H); lg.fillStyle = `rgba(6,8,30,${Math.min(.94, osc)})`; lg.fillRect(0, 0, W, H);
  lg.globalCompositeOperation = 'destination-out';
  const hueco = (x, y, r, a, sy = 1) => { lg.save(); lg.translate(x, y); lg.scale(1, sy); const g = lg.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .55})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = g; lg.fillRect(-r, -r, r * 2, r * 2); lg.restore(); };
  if (conLuz) { hueco(232, 40, 175, apagon ? .5 : .92, .9); hueco(422, 90, 62, apagon ? .25 : .85, 1.4); hueco(300, 230, 120, apagon ? .2 : .45, .5); }
  if (apagon && velaPrendida) hueco(315, MOSTR_Y - 10, 110, .92);
  if (h >= 18.5) hueco(76, 46, 46, .7);
  ctx.drawImage(lc, 0, 0);
  // tinte cálido del tubo y de la vela
  if (conLuz) { const g = ctx.createRadialGradient(232, 40, 10, 232, 40, 200); g.addColorStop(0, 'rgba(255,236,190,.10)'); g.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (apagon && velaPrendida) { const g = ctx.createRadialGradient(315, MOSTR_Y - 10, 4, 315, MOSTR_Y - 10, 110); g.addColorStop(0, 'rgba(255,180,90,.28)'); g.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    R(314, MOSTR_Y - 9, 3, 9, '#f4efe1'); R(315, MOSTR_Y - 12 + ((t * 12 | 0) % 2), 1, 3, '#ffcf4a'); }
}
const luzCanvas = mk(W, H);

// ---------------------------------------------------------------- globos de diálogo (HTML encima del lienzo, letra nítida)
function globos() {
  const capa = $('#globos'), ahora = performance.now(), quien = [...cola, ...saliendo].filter(c => c.burbuja && c.burbuja.hasta > ahora && !c.telefono);
  if (chepe.burbuja && chepe.burbuja.hasta > ahora) quien.push(chepe);
  const firma = quien.map(c => c.burbuja.t + (c === chepe ? 'c' : '') + Math.round(c.x)).join('|'); if (firma === capa.dataset.f) return; capa.dataset.f = firma;
  capa.innerHTML = quien.map(c => { const yb = c === chepe ? CHEPE_Y - 80 : CLIENTE_Y - (c.nino ? 72 : 90), x = clamp(c.x, 70, W - 70);
    return `<div class="globo${c === chepe ? ' chepe' : ''}" style="left:${x / W * 100}%;bottom:${(H - yb) / H * 100}%">${c.burbuja.t}</div>`; }).join('');
}
function decir(c, t, ms = 2800) { if (c) c.burbuja = {t, hasta: performance.now() + ms}; }
function chepeDice(t, cara = 'feliz') { chepe.burbuja = {t, hasta: performance.now() + 2200}; chepe.cara = cara; clearTimeout(chepe.tc); chepe.tc = setTimeout(() => chepe.cara = 'serio', 1600); }

// ================================================================ PANEL
let racha = 0, abierto = false, cerrando = false;
const actual = () => cola[0] && cola[0].llegó ? cola[0] : null;
function hud() {
  $('#hDia').textContent = DIAS[dsem()] + (quincena() ? ' DE QUINCENA' : '') + ' · DÍA ' + S.dia;
  const h = Math.floor(S.hora / 60) % 24, m = Math.floor(S.hora % 60), h12 = h % 12 || 12;
  $('#hHora').textContent = `${h12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  $('#hHora').parentElement.classList.toggle('noche', !!S.noche);
  $('#hCaja').textContent = pesos(S.caja); $('#hFiao').textContent = pesos(fiaoTotal());
  const f = Math.round(S.fama); $('#hFama').textContent = '★'.repeat(f) + '☆'.repeat(5 - f);
  $('#hPer').textContent = S.noche ? '🌙 NOCHE DE COLMADÓN' : NOM_PER[periodo(Math.floor(S.hora / 60))];
  $('#strikes').hidden = !S.noche; if (S.noche) $('#strikes').innerHTML = 'BRAVOS ' + Array.from({length: 5}, (_, i) => `<span class="${i < H0.strikes ? 'x' : ''}">✕</span>`).join('');
}
function pintarPanel() {
  const c = actual(); $('#bEsp').innerHTML = ''; $('#nota').hidden = true;
  const enFila = cola.filter(k => k !== c);
  $('#fila').innerHTML = enFila.length ? 'En fila: ' + enFila.map(k => `<span>${k.telefono ? '📞 ' : ''}${k.nombre.split(',')[0]}</span>`).join('') : '';
  if (!c) { $('#pTit').textContent = cerrando ? 'Cerrando…' : abierto ? 'Esperando clientes…' : 'El colmado está cerrado'; $('#pDice').textContent = abierto ? 'Cuando no hay nadie, el reloj corre más rápido.' : '';
    $('#lista').innerHTML = ''; $('#bCobrar').disabled = true; $('#bNapa').disabled = true; return; }
  $('#pTit').textContent = (c.telefono ? '📞 ' : '') + c.nombre + (c.cuenta && c.fijo ? ` · debe ${pesos(S.cuentas[c.cuenta].saldo)}` : '');
  $('#pDice').textContent = c.texto || '';
  if (c.esp || c.modo === 'abono' || c.modo === 'disputa' || c.modo === 'prestamo') { $('#lista').innerHTML = ''; $('#bCobrar').disabled = true; $('#bNapa').disabled = true; botonesEspeciales(c); return; }
  if (c.nota) { $('#nota').hidden = false; $('#nota').innerHTML = `<b>Papelito de la mamá:</b>` + c.lineas.map(l => `<div>${papelito(l)}</div>`).join('') + (c.modo === 'fiao' ? '<div>y que me lo apunte</div>' : '') + (c.notaNapa ? '<div>y la ñapa</div>' : ''); }
  $('#lista').innerHTML = c.lineas.map((l, i) => { const p = PROD[l.id];
    const det = p.tipo === 'lb' ? `${pesos(l.precio)} la libra` : p.tipo === 'peso' ? 'por peso' : p.tipo === 'rec' ? 'recarga' : `${pesos(l.precio)} c/u`;
    const nohay = !l.hecho && !l.nohay && S.stock[l.id] < l.q - 1e-9;
    return `<button type="button" class="linea${l.hecho ? ' hecha' : ''}${l.nohay ? ' nohay' : ''}" data-i="${i}" ${l.hecho || l.nohay || chepe.accion || mg ? 'disabled' : ''}>
      <img src="${icono(l.id)}" alt=""><span class="t">${frase(l).replace(/^./, s => s.toUpperCase())}<small>${det}${p.tipo === 'rec' ? '' : ` · quedan ${stockTxt(l.id)}`}${nohay ? ' · ¡NO ALCANZA!' : ''}</small></span>
      <span class="e">${l.nohay ? 'NO HAY' : l.hecho ? '✔' : JUEGO_TXT[p.juego] || 'TOMAR'}</span></button>`; }).join('');
  document.querySelectorAll('.linea[data-i]').forEach(b => b.onclick = () => servir(c, c.lineas[+b.dataset.i]));
  $('#bCobrar').disabled = !c.lineas.every(l => l.hecho || l.nohay) || chepe.accion || !!mg;
  $('#bNapa').disabled = c.napa;
  $('#racha').textContent = racha >= 2 ? `¡Racha x${racha}! Las propinas suben.` : '';
}
const JUEGO_TXT = {balanza: 'PESAR', chorro: 'ECHAR', cuchara: 'CUCHARA', cuchillo: 'CORTAR', huevos: 'HUEVOS', destapar: 'DESTAPAR', hielo: 'PICAR', contar: 'CONTAR', racimo: 'ARRANCAR', fria: 'BUSCAR', recarga: 'MARCAR'};
const stockTxt = id => { const p = PROD[id], s = S.stock[id]; return p.tipo === 'lb' ? `${s.toFixed(1)} lb` : p.tipo === 'peso' ? pesos(s) : `${Math.floor(s)}`; };

// ================================================================ DESPACHAR
function servir(c, l) {
  if (chepe.accion || mg) return;
  if (S.stock[l.id] < l.q - 1e-9) { l.nohay = true; chepeDice(`¡Se acabó ${HABLA[l.id] instanceof Array ? HABLA[l.id][0] : HABLA[l.id]}!`, 'triste'); c.pac -= 8; decir(c, rnd(['¿Y cuándo llega?', 'Ay, qué vaina.', 'Bueno, ¿qué se va a hacer?'])); pintarPanel(); return; }
  chepe.tx = PROD[l.id].donde; chepe.accion = {fase: 'ir', l, id: l.id, c}; son(520, .03); pintarPanel();
}
function llegarProducto() {
  const {l, id} = chepe.accion, j = PROD[id].juego;
  if (!j) { S.stock[id] -= l.q; l.hecho = true; l.servido = l.q; son(720, .05); chepe.accion = null; chepe.tx = ATENCION; if (PROD[id].estante) repintar(); pintarPanel(); return; }
  if (j === 'recarga') return recarga(l);
  empezarJuego(j, l, id);
}

// ================================================================ MINIJUEGOS (uno por producto; más cantidad = más difícil)
let mg = null;
const [MGC, mgx] = mk(120, 75), MGX = 120, MGY = 34;   // ventana del minijuego, dibujada a 2× como los personajes
const AYUDA = {balanza: 'Mantén apretado para echar con la pala. Suelta cuando la aguja llegue a la raya verde.', chorro: 'Mantén apretado para virar el galón: sale a borbotones. Suelta en la raya.',
  cuchara: 'Toca cuando la cuchara esté encima de la funda. Cada toque es una cucharada.', cuchillo: 'Toca para cortar justo en la raya roja: ni mermao ni de más.',
  huevos: 'Toca para soltar el huevo cuando la mano esté encima de la funda.', destapar: 'Toca cuando la fuerza esté en lo verde para destapar sin bañar a nadie.',
  hielo: '¡Toca rapidito para picar el hielo antes de que se acabe el tiempo!', contar: 'Los panes van cayendo en la funda: cuéntalos en tu mente y toca cuando estén completos. No hay contador.',
  racimo: 'La mano recorre el racimo: toca cuando esté sobre un plátano del color que pidieron.', fria: 'Toca las botellas con escarcha (las vestías de novia). Las calientes no sirven. Se mueven.'};
function empezarJuego(tipo, l, id) {
  const p = PROD[id], q = l.q, sf = .85 + Math.min(1.1, p.tipo === 'u' ? q * .12 : p.tipo === 'peso' ? q / 60 : q * .35);
  mg = {tipo, l, id, sf, t: 0, fin: false, down: false, x: 0, dx: 1, v: 0, hechos: 0, fallos: 0, perdida: 0, fx: {}};
  if (tipo === 'cuchara') mg.n = clamp(Math.round(q / 10), 2, 6);
  if (tipo === 'cuchillo') mg.meta = clamp(.22 + q * .45, .3, .92);
  if (tipo === 'huevos' || tipo === 'destapar') mg.n = q;
  if (tipo === 'hielo') { mg.n = 8 + q * 6; mg.tiempo = 3.5 + q; }
  if (tipo === 'contar') { mg.n = q; mg.salidos = 0; mg.prox = .7; mg.panes = []; }
  if (tipo === 'racimo') { mg.n = q; mg.quiere = l.var || 'verde'; mg.rac = Array.from({length: 10}, () => Math.random() < .5 ? 'verde' : 'maduro'); let k = 0; while (mg.rac.filter(x => x === mg.quiere).length < q + 2) mg.rac[k++] = mg.quiere; mg.cur = 0; mg.reloj = 0; }
  if (tipo === 'fria') { mg.n = q; const pf = S.evento?.apagon && luzFuera && !S.mejoras.inversor ? .2 : S.mejoras.nevera ? .75 : .5; mg.pf = pf; mg.cel = Array.from({length: 9}, () => Math.random() < pf); mg.cel[4] = true; mg.reloj = 0; }
  $('#ayuda').textContent = AYUDA[tipo]; pintarPanel();
}
function mgDown(sx, sy) {
  if (!mg || mg.fin) return; mg.down = true; const m = mg, t = m.tipo, mx = (sx - MGX) / 2, my = (sy - MGY) / 2;
  if (t === 'cuchara') { if (Math.abs(m.x) < .24) { m.hechos++; m.fx.flash = .2; son(700 + m.hechos * 40, .05); if (m.hechos >= m.n) acabar(true); }
    else { m.fallos++; m.perdida += Math.round(m.l.q * PROD[m.id].costo * .2); m.fx.mancha = (m.fx.mancha || 0) + 1; son(180, .1); chepeDice(rnd(MAL), 'triste'); } }
  else if (t === 'cuchillo') { const err = (m.x - m.meta) / m.meta; son(Math.abs(err) < .08 ? 1046 : 300, .08); acabar(Math.abs(err) <= .08, err); }
  else if (t === 'huevos') { if (!m.cae) m.cae = {x: m.x, y: 0}; }
  else if (t === 'destapar') { const v = m.v; if (v >= .55 && v <= .78) { m.hechos++; son(1500, .06, 'sawtooth', .03); chepeDice('¡Pssst!'); if (m.hechos >= m.n) acabar(true); }
    else if (v > .78) { m.hechos++; m.fallos++; m.perdida += 5; const c = actual(); if (c) { c.humor--; decir(c, '¡Me bañaste de refresco!'); c.cara = 'enojado'; } son(220, .15); if (m.hechos >= m.n) acabar(false); }
    else { son(160, .08); chepeDice('No abre…', 'serio'); } }
  else if (t === 'hielo') { m.hechos++; m.fx.golpe = .08; son(240 + Math.random() * 80, .03, 'square', .04); if (m.hechos >= m.n) acabar(true); }
  else if (t === 'contar') { const ok = m.salidos === m.n; m.err = (m.salidos - m.n) / m.n; son(ok ? 1046 : 300, .08); acabar(ok, m.err); }
  else if (t === 'racimo') { const i = m.cur; if (m.rac[i] === m.quiere) { m.rac[i] = null; m.hechos++; son(820, .05); if (m.hechos >= m.n) acabar(m.fallos === 0); }
    else if (m.rac[i]) { m.fallos++; const c = actual(); if (c) decir(c, m.quiere === 'verde' ? '¡Yo pedí verdes, Chepe!' : '¡Esos no, los maduros!'); if (c) c.pac -= 8; son(200, .1); } }
  else if (t === 'fria') { const col = Math.floor((mx - 18) / 30), fila = Math.floor((my - 10) / 18); if (col < 0 || col > 2 || fila < 0 || fila > 2) return; const i = fila * 3 + col;
    if (m.cel[i]) { m.hechos++; m.cel[i] = Math.random() < m.pf; son(900 + m.hechos * 50, .05); if (m.hechos >= m.n) acabar(m.fallos === 0); }
    else { m.fallos++; const c = actual(); if (c) { decir(c, '¡Esa ta\' caliente!'); c.pac -= 6; } son(200, .1); } }
}
function mgUp() { if (!mg || mg.fin) return; const was = mg.down; mg.down = false;
  if (was && (mg.tipo === 'balanza' || mg.tipo === 'chorro') && mg.v > 0) { const err = mg.v * 1.6 - 1; acabar(Math.abs(err) <= .06, err); } }
function mgUpdate(dt) {
  const m = mg; if (!m || m.fin) return; m.t += dt; const sf = m.sf;
  if (m.tipo === 'balanza' && m.down) { m.v = Math.min(1, m.v + dt * (.36 + m.v * .25) * sf); if (Math.random() < .3) son(260 + m.v * 600, .02, 'sine', .03); if (m.v >= 1) mgUp(); }
  if (m.tipo === 'chorro' && m.down) { const glu = .25 + .75 * Math.pow(Math.max(0, Math.sin(m.t * 9 * sf)), 2); m.v = Math.min(1, m.v + dt * .5 * sf * glu); if (glu > .9 && Math.random() < .2) son(140, .05, 'sine', .06); if (m.v >= 1) mgUp(); }
  if (m.tipo === 'cuchara' || m.tipo === 'huevos') { m.x += m.dx * dt * (1.6 + m.hechos * .12) * sf; if (m.x > 1) { m.x = 1; m.dx = -1; } if (m.x < -1) { m.x = -1; m.dx = 1; } }
  if (m.tipo === 'cuchillo') { m.x += m.dx * dt * .55 * sf; if (m.x > 1) { m.x = 1; m.dx = -1; } if (m.x < .05) { m.x = .05; m.dx = 1; } }
  if (m.tipo === 'destapar') { m.v += m.dx * dt * 1.4 * sf; if (m.v > 1) { m.v = 1; m.dx = -1; } if (m.v < 0) { m.v = 0; m.dx = 1; } }
  if (m.tipo === 'huevos' && m.cae) { m.cae.y += dt * 1.8; if (m.cae.y >= 1) { if (Math.abs(m.cae.x) < .2) { m.hechos++; son(880, .05); if (m.hechos >= m.n) acabar(m.fallos === 0); }
      else { m.fallos++; m.perdida += PROD.huevo.costo; S.stock.huevo = Math.max(0, S.stock.huevo - 1); chepeDice(rnd(['¡Se rompió!', '¡Diantre!']), 'triste'); son(150, .12); } m.cae = null; } }
  if (m.tipo === 'hielo') { m.tiempo -= dt; if (m.tiempo <= 0) { const c = actual(); if (c) c.pac -= 15; acabar(false); } }
  if (m.tipo === 'contar') { m.prox -= dt; if (m.prox <= 0 && m.salidos < m.n + 4) { m.salidos++; m.panes.push({x: 0}); son(500 + (m.salidos % 4) * 40, .03, 'triangle', .03); m.prox = Math.max(.22, .62 - m.salidos * .05) / sf; }
    for (const p of m.panes) p.x += dt * 140; m.panes = m.panes.filter(p => p.x < 80); if (m.salidos >= m.n + 4 && !m.panes.length) { m.err = 4 / m.n; acabar(false, m.err); } }
  if (m.tipo === 'racimo') { m.reloj += dt; const paso = .48 / sf; if (m.reloj > paso) { m.reloj = 0; do { m.cur = (m.cur + 1) % 10; } while (!m.rac[m.cur]); } }
  if (m.tipo === 'fria') { m.reloj += dt; if (m.reloj > 1.1 / sf) { m.reloj = 0; const a = Math.floor(Math.random() * 9), b = Math.floor(Math.random() * 9); [m.cel[a], m.cel[b]] = [m.cel[b], m.cel[a]]; if (!m.cel.some(Boolean)) m.cel[Math.floor(Math.random() * 9)] = true; } }
  for (const k of ['flash', 'golpe']) if (m.fx[k] > 0) m.fx[k] -= dt;
}
function acabar(perfecto, err = 0) {
  const m = mg; m.fin = true; const c = actual(), l = m.l, p = PROD[m.id];
  let q = l.q;
  if (m.tipo === 'balanza' || m.tipo === 'chorro' || m.tipo === 'cuchillo') q = l.q * (1 + err);
  if (m.tipo === 'contar') q = m.salidos;
  if (q > l.q) H0.perdidas += Math.round(p.costo * (q - l.q));
  if (err < -.12) { S.fama = Math.max(0, S.fama - .15); if (c) { c.pac -= 12; c.humor--; c.cara = 'enojado'; decir(c, m.tipo === 'contar' ? '¡Aquí faltan panes, Chepe!' : '¡Eso está mermao, Chepe!'); } }
  if (err > .12 && c) { decir(c, m.tipo === 'contar' ? '(Se llevó panes de más, calladito)' : '¡Upa! Eso es más de lo que pedí.'); c.cara = 'feliz'; }
  H0.perdidas += m.perdida;
  if (perfecto) { S.fama = Math.min(5, S.fama + .04); chepeDice(rnd(BIEN)); if (m.tipo === 'fria' && c) decir(c, '¡Vestía de novia! Así me gusta.'); } else if (c) c.imperfecto = true;
  if (!perfecto && Math.abs(err) <= .12 && err) chepeDice('Casi. Pasa.', 'serio');
  S.stock[m.id] = Math.max(0, S.stock[m.id] - Math.max(q, l.q * (m.tipo === 'contar' ? 1 : 0))); l.hecho = true; l.servido = q;
  setTimeout(() => { mg = null; chepe.accion = null; chepe.tx = ATENCION; $('#ayuda').textContent = 'Toca cada cosa del pedido para despacharla. Cuando esté todo, cobra.'; repintar(); pintarPanel(); hud(); }, 650);
}
function dibujarJuego(t) {
  const m = mg, g = mgx, r = (x, y, w, h, c) => rr(g, x, y, w, h, c), k = '#2a1c13', p = PROD[m.id];
  g.clearRect(0, 0, 120, 75); r(0, 0, 120, 75, '#2a1c13'); r(1, 1, 118, 73, '#f4efe1'); r(1, 1, 118, 9, '#e8dcc0');
  letras(g, frase(m.l).toUpperCase().slice(0, 29), 3, 3, k);
  const cx = 60, cy = 40;
  if (m.tipo === 'balanza') {
    g.strokeStyle = k; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy + 6, 22, Math.PI, 0); g.stroke();
    const ang = v => Math.PI + v * Math.PI, meta = 1 / 1.6; g.strokeStyle = '#4fbf7d'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy + 6, 19, ang(meta * .94), ang(meta * 1.06)); g.stroke();
    g.strokeStyle = '#c4282a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy + 6); g.lineTo(cx + Math.cos(ang(m.v)) * 18, cy + 6 + Math.sin(ang(m.v)) * 18); g.stroke();
    const col = m.id === 'arroz' ? '#f5f0e1' : m.id === 'habich' ? '#8e2a2a' : '#d9b27a'; r(cx - 12, cy + 12, 24, 8, '#f4f4f4'); r(cx - 11, cy + 20 - Math.round(7 * m.v), 22, Math.round(7 * m.v), col);
    if (m.down) for (let i = 0; i < 5; i++) r(cx - 2 + ((i * 7 + t * 40) % 5), cy - 16 + ((i * 11 + t * 90) % 26), 1, 1, col);
    r(cx - 6, cy - 22, 12, 4, '#9aa0a6'); r(cx + 6, cy - 21, 10, 2, '#5a3a22');
    letras(g, (m.v * 1.6 * m.l.q).toFixed(2) + ' LB', 84, 62, k);
    letras(g, m.down ? 'ECHANDO...' : 'MANTEN APRETADO', 4, 66, (t * 3 | 0) % 2 ? '#c4282a' : k);
  } else if (m.tipo === 'chorro') {
    g.save(); g.translate(cx - 28, cy - 6); g.rotate(m.down ? .5 : 0); r(-10, -14, 20, 26, '#f0c43c'); r(-10, -14, 20, 3, '#f6dc7a'); r(-10, -2, 20, 8, '#1c5fa8'); r(8, -18, 4, 5, '#1c5fa8'); g.restore();
    if (m.down) for (let i = 0; i < 8; i++) r(cx - 12 + i, cy - 14 + i * 3 + Math.round(Math.sin(t * 30 + i)), 2, 3, '#f0c43c');
    r(cx + 2, cy - 18, 18, 40, '#ffffff'); r(cx + 2, cy - 18, 18, 1, k); r(cx + 2, cy + 22, 18, 1, k); r(cx + 2, cy - 18, 1, 40, k); r(cx + 20, cy - 18, 1, 41, k);
    const h = Math.round(40 * Math.min(1, m.v)); r(cx + 3, cy + 22 - h, 17, h, '#f0c43c'); const ym = cy + 22 - Math.round(40 / 1.6); r(cx - 1, ym, 25, 1, '#c4282a'); r(cx - 1, ym - 2, 25, 5, '#5fd38d44');
    letras(g, pesos(m.v * 1.6 * m.l.q), 86, 40, k); letras(g, m.down ? 'GLU GLU GLU...' : 'MANTEN APRETADO', 4, 66, (t * 3 | 0) % 2 ? '#c4282a' : k);
  } else if (m.tipo === 'cuchara') {
    const col = m.id === 'leche' ? '#f1e6c0' : '#c42a25'; r(cx - 13, cy + 1, 26, 24, '#9aa0a6'); r(cx - 12, cy + 2, 24, 22, '#ffffff'); r(cx - 12, cy + 2, 24, 2, '#e3e6ea'); r(cx - 10, cy + 22 - m.hechos * 3, 20, m.hechos * 3, col);
    for (let i = 0; i < (m.fx.mancha || 0); i++) r(8 + i * 9, cy + 26, 7, 3, col);
    const sx = cx + m.x * 46; r(sx - 1, cy - 26, 2, 18, '#9aa0a6'); r(sx - 6, cy - 9, 12, 5, m.fx.flash > 0 ? col : '#c9ced6'); r(sx - 5, cy - 9, 10, 2, col);
    r(cx - 10, cy - 1, 20, 1, '#4fbf7d'); letras(g, `CUCHARADAS ${m.hechos}/${m.n}`, 30, 66, k);
  } else if (m.tipo === 'cuchillo') {
    const x0 = 10, L = 100, col = m.id === 'salami' ? '#a8322f' : '#f4ead0'; r(x0, cy - 4, L, 14, col); r(x0, cy - 4, L, 2, m.id === 'salami' ? '#c95a52' : '#fffbe8'); if (m.id === 'salami') for (let i = 6; i < L; i += 7) r(x0 + i, cy + 2, 2, 2, '#f2c9b8');
    r(x0 + Math.round(L * m.meta), cy - 12, 1, 26, '#c4282a'); letras(g, `${m.l.q} LB`, x0 + Math.round(L * m.meta) - 8, cy - 19, '#c4282a');
    const kx = x0 + Math.round(L * m.x); r(kx - 1, cy - 20, 3, 18, '#c9ced6'); r(kx, cy - 20, 1, 18, '#ffffff'); r(kx - 2, cy - 28, 5, 9, '#5a3a22'); letras(g, 'TOCA PARA CORTAR', 28, 66, k);
  } else if (m.tipo === 'huevos') {
    r(cx - 10, cy + 8, 20, 16, '#f4f4f4'); r(cx - 10, cy + 8, 20, 1, k); r(cx - 10, cy + 8, 1, 16, k); r(cx + 9, cy + 8, 1, 16, k); for (let i = 0; i < m.hechos; i++) r(cx - 8 + (i % 4) * 4, cy + 20 - Math.floor(i / 4) * 4, 3, 4, '#f2ead8');
    const hx = cx + m.x * 48; r(hx - 6, cy - 26, 12, 6, '#8d5524'); if (!m.cae) r(hx - 3, cy - 20, 6, 7, '#f2ead8');
    if (m.cae) { const ex = cx + m.cae.x * 48, ey = cy - 20 + m.cae.y * 34; r(ex - 3, ey, 6, 7, '#f2ead8'); }
    for (let i = 0; i < m.fallos; i++) { r(10 + i * 12, cy + 24, 8, 2, '#f2c230'); r(9 + i * 12, cy + 25, 10, 1, '#f2ead8'); }
    letras(g, `HUEVOS ${m.hechos}/${m.n}  ROTOS ${m.fallos}`, 14, 66, k);
  } else if (m.tipo === 'destapar') {
    const b = MARCA[m.id === 'malta' ? 'morenita' : 'colarial']; r(cx - 8, cy - 14, 16, 36, b.c); r(cx - 5, cy - 24, 10, 10, b.c); r(cx - 6, cy - 26, 12, 3, '#c9ced6'); r(cx - 8, cy - 4, 16, 10, b.l); r(cx - 5, cy - 14, 2, 30, '#ffffff33');
    const bx = cx + 28; r(bx, cy - 24, 9, 44, '#ddd'); r(bx, cy - 24 + 44 * .22, 9, 44 * .23, '#5fd38d'); r(bx, cy - 24, 9, 44 * .22, '#ff6b55'); r(bx - 2, cy - 24 + Math.round(44 * (1 - m.v)), 13, 2, k);
    letras(g, `BOTELLAS ${m.hechos}/${m.n}`, 30, 66, k);
  } else if (m.tipo === 'hielo') {
    const sh = m.fx.golpe > 0 ? 2 : 0, rest = 1 - m.hechos / m.n; r(cx - 20 + sh, cy - 8, Math.round(40 * Math.max(.2, rest)), 26, '#bfe6f7'); r(cx - 20 + sh, cy - 8, Math.round(40 * Math.max(.2, rest)), 3, '#ffffff');
    for (let i = 0; i < m.hechos; i++) r(cx + 24 + (i * 7) % 26, cy + 8 + ((i * 3) % 12), 3, 3, '#dff3fb');
    r(cx - 28, cy - 28, 3, 20, '#9aa0a6'); r(cx - 30, cy - 30, 7, 4, '#5a3a22');
    r(6, cy + 26, Math.round(108 * Math.max(0, m.tiempo) / (3.5 + m.l.q)), 3, m.tiempo < 1.3 ? '#ff6b55' : '#5fd38d'); letras(g, `¡PICA! ${m.hechos}/${m.n}`, 36, 66, k);
  } else if (m.tipo === 'contar') {
    r(4, cy + 4, 82, 3, '#8a5a35'); for (let x = 4; x < 86; x += 6) r(x + ((t * 30 | 0) % 6), cy + 5, 2, 1, '#5e3a20');
    for (const pn of m.panes) { r(6 + pn.x, cy - 3, 11, 7, '#e3b06a'); r(7 + pn.x, cy - 3, 9, 2, '#f2cf90'); r(11 + pn.x, cy - 2, 1, 5, '#c98d44'); }
    r(88, cy - 14, 26, 30, '#f4f4f4dd'); r(88, cy - 14, 26, 1, '#c9ced6'); r(88, cy - 14, 1, 30, '#c9ced6'); r(113, cy - 14, 1, 30, '#c9ced6');
    letras(g, `PIDIO ${m.n}`, 6, 14, k); letras(g, 'CUENTA EN TU MENTE...', 6, 22, '#6a5a4a'); letras(g, '¡TOCA CUANDO ESTEN!', 22, 66, (t * 3 | 0) % 2 ? '#c4282a' : k);
  } else if (m.tipo === 'racimo') {
    r(cx - 1, 12, 3, 52, '#7a6a3a');
    m.rac.forEach((cl, i) => { if (!cl) return; const fila = Math.floor(i / 2), der = i % 2, x = der ? cx + 3 : cx - 22, y = 14 + fila * 10;
      r(x, y, 19, 6, cl === 'verde' ? '#5f9a2f' : '#e9c23a'); r(x + 1, y, 16, 2, cl === 'verde' ? '#7cbf4a' : '#f6dc6a'); r(der ? x + 18 : x, y + 1, 1, 4, '#3a2a1a');
      if (i === m.cur) { r(x - 2, y - 2, 23, 1, '#c4282a'); r(x - 2, y + 7, 23, 1, '#c4282a'); r(x - 2, y - 2, 1, 10, '#c4282a'); r(x + 20, y - 2, 1, 10, '#c4282a'); } });
    letras(g, m.quiere === 'verde' ? 'VERDES' : 'MADUROS', 4, 14, m.quiere === 'verde' ? '#3f7a1f' : '#b8901a'); letras(g, `${m.hechos}/${m.n}`, 4, 22, k); letras(g, 'TOCA EN EL BUENO', 30, 66, k);
  } else if (m.tipo === 'fria') {
    r(12, 11, 96, 56, '#bfe3ee'); r(12, 11, 96, 1, '#ffffff'); for (let f = 0; f < 3; f++) r(12, 28 + f * 18, 96, 1, '#8fb8c6');
    for (let i = 0; i < 9; i++) { const x = 24 + (i % 3) * 30, y = 12 + Math.floor(i / 3) * 18, fr = m.cel[i], v = fr ? '#7fae86' : '#2f6b2a';
      r(x + 2, y, 4, 4, v); r(x + 3, y - 1, 2, 1, '#e8d27a'); r(x, y + 4, 8, 12, v); r(x, y + 8, 8, 4, '#f4f0e4'); r(x + 3, y + 9, 2, 2, '#c4282a');
      if (fr) { r(x - 1, y + 3, 1, 13, '#ffffff'); r(x + 8, y + 5, 1, 10, '#ffffff'); r(x, y + 15, 8, 1, '#ffffff'); r(x + 1, y + 5, 1, 2, '#ffffff'); r(x + 6, y + 13, 1, 1, '#ffffff'); if ((t * 4 + i) % 3 < 1) r(x + 9, y + 2, 1, 1, '#ffffff'); }
      else { r(x + 9, y + 2 + ((t * 5 + i | 0) % 3), 1, 2, '#ff8a6a'); r(x + 10, y + 5 + ((t * 5 + i | 0) % 3), 1, 2, '#ff8a6a'); } }
    letras(g, `${m.hechos}/${m.n}`, 2, 14, k); letras(g, 'LAS DE ESCARCHA', 32, 68, k);
  }
  ctx.drawImage(MGC, MGX, MGY, 240, 150);
}

// --- recarga: el cliente dicta el número, tú lo marcas de memoria ---
function recarga(l) {
  const c = actual(), num = (Math.random() < .5 ? '809' : rnd(['829', '849'])) + String(Math.floor(Math.random() * 1e7)).padStart(7, '0'), bonito = n => `${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6)}`;
  decir(c, `Al ${bonito(num)}, Chepe.`, 3200); $('#pDice').textContent = `«Ponle ${l.q} al ${bonito(num)}.»`; $('#ayuda').textContent = 'Memoriza el número: se borra en 3 segundos.';
  setTimeout(() => { $('#pDice').textContent = '«Ponle ' + l.q + ' a mi número, que ya te lo dije.»';
    let e = ''; abrir(`<h3>MARCA EL NÚMERO</h3><p>Recarga de ${pesos(l.q)}. ¿Cuál era el número?</p><div class="pant" id="pant">___-___-____</div>
      <div class="tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}</div><button class="btn gr" id="otraVez" type="button">«¿CUÁL ERA?» (TARDA)</button>`);
    const ver = () => { const s = (e + '__________').slice(0, 10); $('#pant').textContent = bonito(s); };
    document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; son(500, .03); if (k === '⌫') e = e.slice(0, -1); else if (k === 'OK') fin(); else if (e.length < 10) e += k; ver(); });
    $('#otraVez').onclick = () => { c.pac -= 15; cerrar(); decir(c, `¡${bonito(num)}! Ay, Chepe…`, 3200); setTimeout(() => recarga2(), 2600); };
    function recarga2() { abrirDeNuevo(); }
    function abrirDeNuevo() { e = ''; $('#modal').hidden = false; ver(); }
    function fin() { cerrar(); if (e === num) { chepeDice('¡Ya te llegó!'); decir(c, '¡Llegó! Gracias.'); S.fama = Math.min(5, S.fama + .03); }
      else { H0.perdidas += Math.round(l.q * PROD.recarga.costo); c.imperfecto = true; chepeDice('Ay… se fue a otro número.', 'triste'); decir(c, '¡A mí no me ha llegado nada!'); c.pac -= 10; S.fama = Math.max(0, S.fama - .1); }
      l.hecho = true; l.servido = l.q; chepe.accion = null; chepe.tx = ATENCION; $('#ayuda').textContent = 'Toca cada cosa del pedido para despacharla. Cuando esté todo, cobra.'; pintarPanel(); }
  }, 3000);
}

// tocar la escena
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (mg) { mgDown(x, y); return; }
  if (x >= 288 && x <= 312 && y >= MOSTR_Y - 8 && y <= MOSTR_Y + 3) return verLibreta();   // tocar la libreta en el mostrador
  if (S.evento?.apagon && luzFuera && !velaPrendida && x >= 240 && x <= 360 && y > MOSTR_Y - 40 && y < MOSTR_Y + 10) prenderVela();
});
window.addEventListener('pointerup', () => mgUp());
document.addEventListener('keydown', e => { if (mg && (e.key === ' ' || e.key === 'Enter') && !e.repeat && $('#modal').hidden) { e.preventDefault(); mgDown(-999, -999); } });
document.addEventListener('keyup', e => { if (mg && (e.key === ' ' || e.key === 'Enter')) mgUp(); });

$('#bNapa').onclick = () => { const c = actual(); if (!c || c.napa) return; c.napa = true; const id = S.stock.dulce > 0 ? 'dulce' : 'pan';
  if (S.stock[id] > 0) { S.stock[id]--; H0.perdidas += PROD[id].costo; } S.fama = Math.min(5, S.fama + (c.nino ? .2 : .1)); c.pac = Math.min(100, c.pac + 20); c.humor += 2; c.cara = 'feliz';
  decir(c, c.nino ? '¡Gracias, Don Chepe!' : '¡Ay, gracias, Chepe!'); son(1175, .1); pintarPanel(); hud(); };
$('#bLibreta').onclick = () => verLibreta();

// ================================================================ COBRAR: la cuenta de cabeza, el cambio, el fiao
$('#bCobrar').onclick = () => {
  const c = actual(); if (!c) return;
  if (c.regatea && !c.regateado) return regatear(c);
  let entrada = '';
  abrir(`<h3>SACA LA CUENTA</h3><p>De cabeza, como los pulperos de verdad.</p>
    <table class="tabla">${c.lineas.filter(l => !l.nohay).map(l => { const p = PROD[l.id]; return `<tr><td>${frase(l)}</td><td>${p.tipo === 'lb' ? pesos(l.precio) + '/lb' : p.tipo === 'peso' || p.tipo === 'rec' ? 'por peso' : pesos(l.precio) + ' c/u'}</td></tr>`; }).join('')}</table>
    <div class="pant" id="pant">RD$0</div>
    <div class="tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}</div>
    <button class="btn gr" id="lapiz" type="button">SACARLA CON LÁPIZ (TARDA)</button>`);
  const pant = $('#pant'), ver = () => pant.textContent = pesos(Number(entrada || 0));
  document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; son(500, .03);
    if (k === '⌫') entrada = entrada.slice(0, -1); else if (k === 'OK') return cuenta(Number(entrada || 0)); else if (entrada.length < 6) entrada += k; ver(); });
  $('#lapiz').onclick = () => { c.pac -= 25; c.lapiz = true; entrada = String(total(c)); ver(); };
};
function regatear(c) {
  c.regateado = true; const l = c.lineas.filter(l => !l.nohay && PROD[l.id].tipo !== 'peso' && PROD[l.id].tipo !== 'rec').sort((a, b) => precioLinea(b) - precioLinea(a))[0];
  if (!l) return $('#bCobrar').onclick();
  const p = PROD[l.id], pide = Math.round(l.precio * .8 / 5) * 5, medio = Math.round((l.precio + pide) / 2 / 5) * 5;
  decir(c, `¿A ${pesos(l.precio)}? ¡Déjamelo en ${pesos(pide)}, Chepe!`, 3500);
  abrir(`<h3>«AY, CHEPE, REBÁJAME»</h3><p>${c.nombre} quiere ${HABLA[l.id] instanceof Array ? HABLA[l.id][0] : HABLA[l.id]} a <b>${pesos(pide)}</b> en vez de ${pesos(l.precio)}${p.tipo === 'lb' ? ' la libra' : ''}. Te cuesta a ti ${pesos(p.costo)}.</p>
    <div class="acc"><button class="btn az" id="r1" type="button">TA BIEN, ${pesos(pide)}</button><button class="btn" id="r2" type="button">NI TÚ NI YO: ${pesos(medio)}</button><button class="btn ro" id="r3" type="button">ESE ES EL PRECIO</button></div>`);
  $('#r1').onclick = () => { l.precio = pide; S.fama = Math.min(5, S.fama + .05); decir(c, '¡Eso e\' un pulpero!'); c.cara = 'feliz'; cerrar(); $('#bCobrar').onclick(); };
  $('#r2').onclick = () => { if (Math.random() < .7) { l.precio = medio; decir(c, 'Bueno… ta bien.'); } else { decir(c, '¡Ay, no! Así no me conviene.'); c.pac -= 10; } cerrar(); $('#bCobrar').onclick(); };
  $('#r3').onclick = () => { c.pac -= 14; c.cara = 'enojado'; decir(c, 'Diablo, Chepe, tú sí eres duro.'); if (Math.random() < .3) { l.nohay = true; S.stock[l.id] += l.servido; decir(c, '¡Entonces no me lo llevo!'); } cerrar(); setTimeout(() => $('#bCobrar').onclick(), 300); };
}
function cuenta(dicho) {
  const c = actual(), real = total(c); cerrar();
  if (dicho < real) { H0.perdidas += real - dicho; c.imperfecto = true; aviso(`Cobraste ${pesos(dicho)} y eran ${pesos(real)}. Perdiste ${pesos(real - dicho)}.`); }
  else if (dicho > real) { S.fama = Math.max(0, S.fama - .35); c.humor -= 2; c.imperfecto = true; c.cara = 'enojado'; decir(c, `¿${pesos(dicho)}? ¡Eso no da así, Chepe!`); dicho = real; }
  else if (!c.lapiz) { chepeDice('¡Cuenta exacta!'); S.fama = Math.min(5, S.fama + .08); }
  const cobrado = Math.min(dicho, real);
  // ¿cómo paga?
  if (c.modo === 'fiao' && c.cuenta) return pedirFiao(c, cobrado, 0);
  if (c.telefono) return despedir(c, 'Fello se lo lleva en el motor y te trae el dinero.', cobrado);
  if (c.modo === 'parcial' && c.cuenta && cobrado > 150) { const da = Math.max(50, Math.floor(cobrado * rnd([.3, .4, .5]) / 50) * 50); return pedirFiao(c, cobrado, da); }
  if (!c.cuenta && !c.nino && Math.random() < .07) return fiaoExtrano(c, cobrado);
  pagoEfectivo(c, cobrado);
}
function pagoEfectivo(c, cobrado) {
  const billetes = [50, 100, 200, 500, 1000, 2000]; let b = billetes.find(x => x >= cobrado) || Math.ceil(cobrado / 1000) * 1000;
  if (Math.random() < .25 && billetes.indexOf(b) >= 0) b = billetes[Math.min(billetes.length - 1, billetes.indexOf(b) + 1)]; if (Math.random() < .12 && cobrado % 5 === 0) b = cobrado;
  if (cobrado <= 100 && Math.random() < .12) b = 2000;   // el que paga un chicle con un de dos mil
  const falso = b >= 500 && !c.yaRevisado && (c.tipo === 'tiguere' || !c.cuenta) && Math.random() < .1;
  if (b >= 500) return revisarBillete(c, cobrado, b, falso);
  cambio(c, cobrado, b);
}
function revisarBillete(c, cobrado, b, falso) {
  const color = {500: '#8a5aa8', 1000: '#c4282a', 2000: '#2f6fb5'}[b];
  abrir(`<h3>TE PAGA CON UN DE ${b.toLocaleString('en-US')}</h3><p>La cuenta es ${pesos(cobrado)}.${b === 2000 && cobrado <= 100 ? ' «¿No tienes más chiquito?» «No, Chepe, es lo que me dieron.»' : ''}</p>
    <div class="billete" style="--c:${color}"><b>${b.toLocaleString('en-US')}</b><span>BANCO CENTRAL · PESOS ORO</span><i id="marca"></i></div>
    <div class="acc"><button class="btn gr" id="mirar" type="button">MIRARLO A CONTRALUZ</button><button class="btn az" id="tomar" type="button">TOMARLO</button></div>`);
  $('#mirar').onclick = () => { c.pac -= 6; $('#marca').textContent = falso ? 'SIN MARCA DE AGUA · EL PAPEL SE SIENTE RARO' : 'MARCA DE AGUA ✔ HILO DE SEGURIDAD ✔';
    $('#marca').className = falso ? 'mal' : 'bien'; if (falso) { $('#tomar').textContent = 'TOMARLO IGUAL'; $('#mirar').outerHTML = '<button class="btn ro" id="rechazar" type="button">«ESTE BILLETE ES FALSO»</button>';
      $('#rechazar').onclick = () => { cerrar(); if (Math.random() < .5) { decir(c, 'Ay… ¿verdad? Toma este otro.'); c.yaRevisado = true; S.fama = Math.min(5, S.fama + .05); setTimeout(() => pagoEfectivo(c, cobrado), 500); }
        else { decir(c, '¡Yo no sé nada!'); c.cara = 'enojado'; for (const l of c.lineas) if (l.hecho) S.stock[l.id] += l.servido; repintar(); despedir(c, '(Se fue corriendo sin pagar)', 0, false, 0); } }; } };
  $('#tomar').onclick = () => { cerrar(); if (falso) H0.falsos += b; cambio(c, cobrado, b); };
}
function fiaoExtrano(c, cobrado) {
  abrir(`<h3>«¿ME LO FÍAS? YO VIVO AHÍ AL LADO»</h3><p>${c.nombre} no tiene cuenta en la libreta y quiere que le fíes ${pesos(cobrado)}. A lo mejor vuelve… a lo mejor no.</p>
    <div class="acc"><button class="btn az" id="si" type="button">FIARLE</button><button class="btn ro" id="no" type="button">«HOY NO SE FÍA, MAÑANA SÍ»</button></div>`);
  $('#si').onclick = () => { cerrar(); H0.fiado += cobrado; S.fama = Math.min(5, S.fama + .1); if (Math.random() < .45) S.porCobrarSueltos = (S.porCobrarSueltos || 0) + cobrado; else H0.perdidas += 0; S.sueltos = (S.sueltos || 0) + cobrado; despedir(c, 'Dios te lo pague, Chepe.', cobrado, true); };
  $('#no').onclick = () => { cerrar(); if (Math.random() < .6) { decir(c, 'Bueno… toma.'); pagoEfectivo(c, cobrado); } else { for (const l of c.lineas) if (l.hecho) S.stock[l.id] += l.servido; repintar(); S.fama = Math.max(0, S.fama - .1); despedir(c, '¿Y esa es la amistad?', 0, false, -1); } };
}
function cambio(c, cobrado, billete) {
  const debe = billete - cobrado; let dado = 0;
  if (!debe) return despedir(c, 'Ahí está exacto.', cobrado);
  abrir(`<h3>DALE EL CAMBIO</h3><p>Te paga con <b>${pesos(billete)}</b>. La cuenta es ${pesos(cobrado)}.</p>
    <div class="pant" id="cam">${pesos(0)}</div>
    <div class="mon">${[[1, '1'], [5, '5'], [10, '10'], [25, '25'], [50, '50', 1], [100, '100', 1], [200, '200', 1], [500, '500', 1]].map(([v, t, b]) => `<button type="button" class="${b ? 'bi' : ''}" data-v="${v}">${t}</button>`).join('')}</div>
    <div class="acc"><button class="btn gr" id="otra" type="button">CONTAR DE NUEVO</button><button class="btn" id="dar" type="button">ENTREGAR</button></div>
    ${debe % 5 ? `<button class="btn ro" id="menudo" type="button">«NO TENGO MENUDO» (UN DULCE POR LOS ${debe % 5} PESOS)</button>` : ''}`);
  const pint = () => $('#cam').textContent = pesos(dado);
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { dado += Number(b.dataset.v); son(1400, .03); pint(); });
  $('#otra').onclick = () => { dado = 0; pint(); };
  $('#dar').onclick = () => { cerrar();
    if (dado === debe) despedir(c, rnd(GRACIAS), cobrado);
    else if (dado > debe) { H0.perdidas += dado - debe; c.imperfecto = true; despedir(c, '(Se fue contento con lo de más)', cobrado); }
    else { S.fama = Math.max(0, S.fama - .35); c.imperfecto = true; c.cara = 'enojado'; despedir(c, `¡Me faltan ${pesos(debe - dado)}, Chepe!`, cobrado, false, -1); } };
  const m = $('#menudo'); if (m) m.onclick = () => { cerrar(); const resto = debe % 5; if (S.stock.dulce > 0) { S.stock.dulce--; H0.perdidas += PROD.dulce.costo; }
    despedir(c, c.nino ? '¡Un dulce! Bueno…' : rnd(['Ay, Chepe, siempre lo mismo con el menudo…', 'Bueno, dame el dulcito.']), cobrado + resto, false, c.nino ? 1 : 0); };
}
function despedir(c, texto, cobrado, fiado = false, reac = 1) {
  if (cobrado && !fiado) { S.caja += cobrado; H0.ventas += cobrado; tintineo(); }
  if (cobrado) H0.ganancia += c.lineas.filter(l => l.hecho).reduce((a, l) => a + Math.round((PROD[l.id].tipo === 'peso' || PROD[l.id].tipo === 'rec' ? l.q * (PROD[l.id].p - PROD[l.id].costo) : (l.precio - PROD[l.id].costo) * l.q)), 0);
  if (cobrado && !c.imperfecto && !c.lapiz && c.pac > 45) { racha++; const prop = Math.min(50, 10 * racha); S.caja += prop; H0.propinas += prop; if (racha >= 2) texto += ` (propina ${pesos(prop)})`; }
  else if (cobrado || reac < 0) racha = 0;
  S.mejor = Math.max(S.mejor, racha);
  if (reac > 0) { S.fama = Math.min(5, S.fama + .03); c.cara = 'feliz'; } if (reac < 0) S.fama = Math.max(0, S.fama - .2);
  H0.atendidos++; decir(c, texto); salir(c); hud(); guardar(); pintarPanel();
}
function salir(c) { c.saliendo = true; c.tx = -30; cola = cola.filter(x => x !== c); if (c.telefono) transeuntes.push({sp: SP_FIJO.fello, x: PUERTA.x - 20, d: 1, v: 55, moto: true, color: '#c4282a'}); else saliendo.push(c); cola.forEach((k, i) => k.tx = posFila(i)); }
function seVaBravo(c) {
  c.cara = 'enojado'; decir(c, rnd(BRAVO)); S.fama = Math.max(0, S.fama - .25); racha = 0; H0.idos++;
  if (c.esp === 'cobrador') { S.luzPagada = false; }
  for (const l of c.lineas) if (l.hecho) S.stock[l.id] += l.servido; repintar();
  if (S.noche) { H0.strikes++; son(110, .3, 'sawtooth', .06); if (H0.strikes >= 5) nochePerdida(); }
  salir(c); pintarPanel(); hud();
}

// ================================================================ LA LIBRETA DEL FIAO (cuentas vivas)
function hoja(k, extra = '') {
  const cu = S.cuentas[k];
  return `<div class="libreta"><div class="lhead">${FIJOS[k].n}<span>límite ${pesos(FIJOS[k].limite)}</span></div>
    ${cu.hist.slice(-7).map(h => `<div class="lrow"><span>${h.d}</span><span>${h.t}</span><span>${h.m >= 0 ? '+' : '−'}${Math.abs(h.m)}</span><span>${h.s}</span></div>`).join('') || '<div class="lrow vacia">Página en blanco</div>'}${extra}</div>`;
}
function escribirLibreta(k, movs, ok) {   // movs: [{t, m}] — el jugador escribe el nuevo saldo de cabeza
  const cu = S.cuentas[k], ant = cu.saldo, delta = movs.reduce((a, x) => a + x.m, 0), correcto = ant + delta; let e = '';
  const filas = movs.map(x => `<div class="lrow nueva"><span>${fechaCorta()}</span><span>${x.t}</span><span>${x.m >= 0 ? '+' : '−'}${Math.abs(x.m)}</span><span></span></div>`).join('');
  abrir(`<h3>APÚNTALO EN LA LIBRETA</h3><p>Escribe el <b>saldo nuevo</b>: lo que debía más lo que se lleva, menos lo que abona. Lo que escribas es lo que se le cobra después.</p>
    ${hoja(k, filas + `<div class="lrow saldo"><span></span><span>Saldo nuevo</span><span></span><span id="pant">___</span></div>`)}
    <div class="tec">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}</div>
    <button class="btn gr" id="lapiz2" type="button">SACARLA CON LÁPIZ (TARDA)</button>`);
  const ver = () => $('#pant').textContent = e || '___'; let conLapiz = false;
  document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const kk = b.dataset.k; son(500, .03);
    if (kk === '⌫') e = e.slice(0, -1); else if (kk === 'OK') fin(); else if (e.length < 6) e += kk; ver(); });
  $('#lapiz2').onclick = () => { conLapiz = true; e = String(correcto); ver(); const c = actual(); if (c) c.pac -= 20; };
  function fin() {
    const w = Number(e || 0); cerrar();
    for (const x of movs) cu.hist.push({d: fechaCorta(), t: x.t, m: x.m, s: '…'}); cu.hist.at(-1).s = w; cu.real += delta; cu.saldo = w;
    let nota = '';
    if (w === correcto) { if (!conLapiz) { chepeDice('Apuntao. Cuenta clara.'); S.fama = Math.min(5, S.fama + .05); } }
    else if (w > correcto && Math.random() < .65) { nota = 'pillado'; cu.saldo = correcto; cu.hist.at(-1).s = correcto; S.fama = Math.max(0, S.fama - .3); }
    else if (w < correcto) nota = 'menos';
    ok(nota, w, correcto);
  }
}
function pedirFiao(c, cobrado, abona) {
  const k = c.cuenta, cu = S.cuentas[k], F = FIJOS[k], quien = c.fijo ? c.nombre : FIJOS[k].n;
  const queda = cobrado - abona, pasaria = cu.saldo + queda > F.limite;
  decir(c, abona ? `Toma ${pesos(abona)}, y lo demás apúntamelo.` : c.nino ? 'Dice mi mamá que se lo apunte.' : 'Apúntamelo, Chepe, que el viernes te pago.', 3200);
  abrir(`<h3>${abona ? '«TE DOY UNA PARTE»' : '«APÚNTAMELO, CHEPE»'}</h3><p>${c.nino ? c.nombre + ' quiere que se lo apuntes a ' + FIJOS[k].n : quien + ' quiere que le fíes'} ${abona ? `lo que falta: compra ${pesos(cobrado)}, te da ${pesos(abona)} ahora` : pesos(cobrado)}.
    Debe ${pesos(cu.saldo)} y su límite es ${pesos(F.limite)}.${pasaria ? ' <b>Se pasaría del límite.</b>' : ''}</p>
    <div class="acc"><button class="btn az" id="fiar" type="button">ABRIR LA LIBRETA</button><button class="btn ro" id="nofiar" type="button">«HOY NO SE FÍA»</button></div>`);
  $('#fiar').onclick = () => { cerrar();
    const movs = [{t: c.lineas.filter(l => l.hecho).map(l => HABLA[l.id] instanceof Array ? HABLA[l.id][0] : HABLA[l.id]).slice(0, 3).join(', '), m: cobrado}]; if (abona) movs.push({t: 'Abonó', m: -abona});
    escribirLibreta(k, movs, (nota, w, correcto) => { if (abona) { S.caja += abona; H0.ventas += abona; tintineo(); }
      H0.fiado += queda; if (pasaria) S.fama = Math.min(5, S.fama + .05);
      if (nota === 'pillado') { c.cara = 'enojado'; return despedir(c, `¿Cómo que ${pesos(w)}? ¡Eso da ${pesos(correcto)}, Chepe!`, cobrado, true, -1); }
      despedir(c, nota === 'menos' ? '(Se fue callaíto: le apuntaste de menos)' : 'Dios te lo pague, Chepe.', cobrado, true); }); };
  $('#nofiar').onclick = () => { cerrar(); if (Math.random() < .35) { decir(c, 'Ta bien, ta bien… toma.'); pagoEfectivo(c, cobrado); return; }
    for (const l of c.lineas) if (l.hecho) S.stock[l.id] += l.servido; repintar(); S.fama = Math.max(0, S.fama - .2); c.cara = 'enojado'; despedir(c, '¿Y esa es la amistad, Chepe?', 0, false, -1); };
}
function verLibreta() {
  const ks = Object.keys(FIJOS);
  abrir(`<h3>LA LIBRETA DEL FIAO</h3><p>Fiao en la calle: <b>${pesos(fiaoTotal())}</b>. Toca un nombre para ver su página.</p>
    ${ks.map(k => `<div class="fila"><span class="n">${FIJOS[k].n}<small>${S.cuentas[k].hist.length} apuntes · límite ${pesos(FIJOS[k].limite)}</small></span><button class="mini" type="button" data-k="${k}">${pesos(S.cuentas[k].saldo)}</button></div>`).join('')}
    <button class="btn" id="cerrarL" type="button">CERRAR LA LIBRETA</button>`);
  document.querySelectorAll('.mini[data-k]').forEach(b => b.onclick = () => { abrir(`<h3>LA LIBRETA</h3>${hoja(b.dataset.k)}<button class="btn" id="volver" type="button">VOLVER</button>`); $('#volver').onclick = verLibreta; });
  $('#cerrarL').onclick = cerrar;
}

// ================================================================ CLIENTES ESPECIALES (abonos, reclamos, préstamos, el borracho, el cobrador)
function textoEspecial(c) {
  const cu = c.cuenta && S.cuentas[c.cuenta];
  if (c.esp === 'cobrador') return '«Buenas. Vengo a cobrar la luz del mes: RD$1,500. Si no paga, se la corto.»';
  if (c.esp === 'borracho') return rnd(['«Chepe, mi pana… dame una fría fiá, que mañana cobro… hip.»', '«♪ Ay, colmado de mi vida, tú eres mi único amor… ♪ Dame un trago, Chepe.»', '«¿Tú tienes una cervecita escondía ahí pa\' mí?»']);
  if (c.modo === 'abono') return `«Chepe, toma ${pesos(c.abona)} pa' la cuenta.»` + (c.abona === cu.saldo ? ' «¡Lo saldo todo!»' : '');
  if (c.modo === 'disputa') return `«Chepe, ¿cuánto te debo yo? Porque yo tengo que eran ${pesos(c.dice)}, no ${pesos(cu.saldo)}.»`;
  if (c.modo === 'prestamo') return `«Chepe, préstame ${pesos(c.pide)} hasta el viernes, por la Virgen.»`;
  return '';
}
function botonesEspeciales(c) {
  const b = (id, t, cl) => `<button class="btn ${cl}" type="button" id="${id}">${t}</button>`, cu = c.cuenta && S.cuentas[c.cuenta]; let h = '';
  if (c.esp === 'cobrador') h = b('e1', 'PAGAR LA LUZ', 'az') + b('e2', '«VUELVA MAÑANA»', 'ro');
  else if (c.esp === 'borracho') h = b('e1', 'DARLE UN CAFÉ', 'az') + b('e2', 'FIARLE UNA FRÍA', 'gr') + b('e3', '«VETE A DORMIR, CUCO»', 'ro');
  else if (c.modo === 'abono') h = b('e1', 'ABRIR LA LIBRETA', 'az');
  else if (c.modo === 'disputa') h = b('e0', 'VER SU PÁGINA', 'gr') + b('e1', `«TIENE RAZÓN»: ${pesos(c.dice)}`, 'az') + b('e2', '«LA LIBRETA NO MIENTE»', 'ro');
  else if (c.modo === 'prestamo') h = b('e1', `PRESTARLE ${pesos(c.pide)}`, 'az') + b('e2', '«NO TENGO, MI HERMANO»', 'ro');
  $('#bEsp').innerHTML = h;
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  if (c.esp === 'cobrador') { on('e1', () => { if (S.caja >= 1500) { S.caja -= 1500; S.luzPagada = true; decir(c, 'Gracias. Su luz está al día.'); } else { decir(c, '¿No le alcanza? Mañana se la corto.'); S.luzPagada = false; } terminarEspecial(c); });
    on('e2', () => { S.luzPagada = false; decir(c, 'Usted verá… mañana sin luz.'); terminarEspecial(c); }); }
  else if (c.esp === 'borracho') { on('e1', () => { if (S.stock.cafe > 0) S.stock.cafe--; H0.perdidas += PROD.cafe.costo; S.fama = Math.min(5, S.fama + .1); decir(c, 'Tú eres un santo, Chepe… hip.'); c.cara = 'feliz'; terminarEspecial(c); });
    on('e2', () => { cerrar(); S.stock.cerveza = Math.max(0, S.stock.cerveza - 1); escribirLibreta('cuco', [{t: 'Una fría', m: PROD.cerveza.p}], () => { decir(c, '¡Ese es mi pana! ♪'); c.cara = 'feliz'; terminarEspecial(c); }); });
    on('e3', () => { c.cara = 'enojado'; if (S.noche && Math.random() < .35) { H0.perdidas += PROD.cerveza.costo; S.stock.cerveza = Math.max(0, S.stock.cerveza - 1); son(90, .25, 'sawtooth', .06); decir(c, '¡CRASH! Ay… se me cayó… hip.'); } else decir(c, 'Ta bien, ta bien… hip.'); terminarEspecial(c); }); }
  else if (c.modo === 'abono') on('e1', () => escribirLibreta(c.cuenta, [{t: 'Abonó', m: -c.abona}], (nota, w, correcto) => { S.caja += c.abona; H0.abonado += c.abona; tintineo();
    if (nota === 'pillado') { c.cara = 'enojado'; decir(c, `¡Oye! Eso da ${pesos(correcto)}, no ${pesos(w)}.`); } else { decir(c, w <= 0 ? '¡Quedamos a mano! Ahora sí fíame otra vez.' : 'Ahí te va, Chepe. Dios te lo pague.'); c.cara = 'feliz'; }
    terminarEspecial(c); }));
  else if (c.modo === 'disputa') { on('e0', () => { abrir(`<h3>SU PÁGINA</h3>${hoja(c.cuenta)}<p>${c.nombre} dice que debe ${pesos(c.dice)}. La libreta dice ${pesos(cu.saldo)}.</p><button class="btn" id="vv" type="button">VOLVER</button>`); $('#vv').onclick = cerrar; });
    on('e1', () => { const dif = cu.saldo - c.dice; cu.hist.push({d: fechaCorta(), t: 'Corrección', m: -dif, s: c.dice}); cu.saldo = c.dice; if (c.miente) { H0.perdidas += dif; } else S.fama = Math.min(5, S.fama + .1); decir(c, 'Ahí sí. Así me gusta.'); c.cara = 'feliz'; terminarEspecial(c); });
    on('e2', () => { if (c.miente) { S.fama = Math.min(5, S.fama + .05); decir(c, 'Ehh… bueno, si tú lo dices… (lo pillaste)'); } else { S.fama = Math.max(0, S.fama - .5); c.cara = 'enojado'; decir(c, '¡Ladrón! ¡Me tienes apuntao de más!'); FIJOS[c.cuenta].paga *= .7; } terminarEspecial(c); }); }
  else if (c.modo === 'prestamo') { on('e1', () => { if (S.caja < c.pide) { aviso('No tienes eso en caja.'); return; } S.caja -= c.pide; escribirLibreta(c.cuenta, [{t: 'Préstamo', m: c.pide}], () => { decir(c, '¡Tú eres un hermano, Chepe!'); c.cara = 'feliz'; S.fama = Math.min(5, S.fama + .1); terminarEspecial(c); }); });
    on('e2', () => { decir(c, 'Ta bien… yo entiendo.'); c.cara = 'triste'; terminarEspecial(c); }); }
}
function terminarEspecial(c) { H0.atendidos++; salir(c); hud(); guardar(); pintarPanel(); }

// ================================================================ SITUACIONES DEL DÍA (tarjetas encima de la escena; el juego sigue)
let carta = null, cartasEnCola = [];
function decidir(texto, opciones, segs = 9, porDefecto = opciones.length - 1) {
  if (carta) { cartasEnCola.push([texto, opciones, segs, porDefecto]); return; }
  carta = {hasta: performance.now() + segs * 1000, porDefecto, opciones};
  $('#carta').innerHTML = `<p>${texto}</p><div class="acc">${opciones.map((o, i) => `<button class="btn ${o.cl || ''}" type="button" data-o="${i}">${o.t}</button>`).join('')}</div><div class="tiempo"><i></i></div>`;
  $('#carta').hidden = false; $('#carta i').style.animationDuration = segs + 's';
  document.querySelectorAll('#carta [data-o]').forEach(b => b.onclick = () => resolver(+b.dataset.o)); son(880, .06, 'triangle');
}
function resolver(i) { if (!carta) return; const o = carta.opciones[i]; carta = null; $('#carta').hidden = true; o.f(); if (cartasEnCola.length) setTimeout(() => decidir(...cartasEnCola.shift()), 400); }
function sucesos(dt) {
  const h = S.hora / 60;
  if (carta && performance.now() > carta.hasta) resolver(carta.porDefecto);
  if (carta || cerrando) return;
  const p = dt / 60;   // probabilidad por segundo real ~ p * tasa
  // el que se cuela en la fila
  if (cola.length >= 3 && Math.random() < p * 1.2) { const c = hacerCliente('tiguere'); c.lineas = pedido('noche', 'tiguere'); c.modo = 'cash'; c.colado = true; c.x = 60; cola.splice(1, 0, c); cola.forEach((k, i) => k.tx = posFila(i)); c.texto = dice(c);
    cola.slice(2).forEach(k => { decir(k, rnd(['¡Ey, ey! ¡Haga su fila!', '¡Diablo, qué fresco!', '¡Yo llegué primero!'])); k.cara = 'enojado'; });
    decidir(`<b>${c.nombre} se coló en la fila.</b> Los demás están que botan humo.`, [{t: '«¡HAGA SU FILA, JOVEN!»', cl: 'az', f: () => { cola = cola.filter(k => k !== c); cola.push(c); cola.forEach((k, i) => k.tx = posFila(i)); decir(c, 'Ta bien, ta bien…'); c.cara = 'enojado'; S.fama = Math.min(5, S.fama + .06); cola.forEach(k => { if (k !== c) k.cara = 'feliz'; }); pintarPanel(); }},
      {t: 'DÉJALO, QUE ES RÁPIDO', cl: 'gr', f: () => { cola.forEach(k => { if (k !== c) k.pac -= 15; }); S.fama = Math.max(0, S.fama - .06); }}]); }
  // discusión de pelota: Licey contra Águilas (o el que sea)
  const eq = cola.filter(k => k.L.equipo); if (eq.length >= 2 && new Set(eq.map(k => k.L.equipo)).size >= 2 && !H0.discusion && Math.random() < p * 4) { H0.discusion = true; const [a, b] = eq;
    decir(a, `¡El ${a.L.equipo} es el papá de los pollitos!`, 3200); setTimeout(() => decir(b, `¡Qué va! ¡Las ${b.L.equipo === 'Águilas' ? 'Águilas' : 'del ' + b.L.equipo} son las que mandan!`, 3200), 1400);
    decidir('<b>Se armó la discusión de pelota en la fila.</b> Si sigue, los demás se desesperan.', [{t: 'SUBIR LA BACHATA', cl: 'az', f: () => { if (!Bachata.on) $('#bRadio').onclick(); decir(a, '♪ ¡Esa e\' mi bachata! ♪'); a.cara = b.cara = 'feliz'; }},
      {t: '«¡AQUÍ NO SE DISCUTE DE PELOTA!»', cl: 'gr', f: () => { S.fama = Math.min(5, S.fama + .03); decir(b, 'Ta bien, Chepe…'); }}, {t: 'QUE SIGAN', cl: 'ro', f: () => { cola.forEach(k => k.pac -= 18); decir(a, '¡TÚ NO SABES NADA DE PELOTA!'); a.cara = b.cara = 'enojado'; }}], 8); }
  // el teléfono: pedido para delivery
  if (h >= 9 && h < 20 && Math.random() < p * .6 && !cola.some(k => k.telefono) && cola.length < 5) { timbre(); const k = rnd(['mercedes', 'altagracia', 'pancho']), F = FIJOS[k], lin = pedido(periodo(Math.floor(h)), 'doña');
    const tel = {telefono: true, nombre: `Pedido de ${F.n} (delivery)`, fijo: k, cuenta: k, lineas: lin, modo: Math.random() < .5 ? 'fiao' : 'cash', pac: 100, x: ATENCION, tx: ATENCION, llegó: false, L: {}, sp: SP_FIJO[k], tipo: 'doña'};
    tel.texto = `📞 «Chepe, es ${F.n}. Mándame con Fello ${lista(lin.map(frase))}.»`;
    decidir(`<b>¡Riiing! ${F.n} por teléfono:</b> «Chepe, mándame ${lista(lin.map(frase))} con el delivery.»`, [{t: 'ANOTAR EL PEDIDO', cl: 'az', f: () => { cola.push(tel); pintarPanel(); }},
      {t: '«AHORITA NO PUEDO»', cl: 'ro', f: () => { S.fama = Math.max(0, S.fama - .08); }}], 8); }
  // se va la luz
  if (!luzFuera && Math.random() < p * (S.noche ? .5 : .08)) { luzFuera = true; velaPrendida = false; S.evento = {...(S.evento || {}), apagon: true, hasta: S.hora + 50 + Math.random() * 70};
    if (Bachata.on && !S.mejoras.inversor) Bachata.apagar(); $('#bRadio').setAttribute('aria-pressed', Bachata.on); son(90, .4, 'sawtooth', .05);
    decidir(S.mejoras.inversor ? '<b>¡Se fue la luz!</b> El inversor aguanta las luces y la nevera.' : '<b>¡Se fue la luz!</b> La nevera se va calentando y no se ve nada. Toca la vela en el mostrador para prenderla.', S.mejoras.inversor ? [{t: '¡BENDITO INVERSOR!', cl: 'az', f: () => {}}] :
      [{t: 'PRENDER UNA VELA', cl: 'az', f: prenderVela}, {t: 'ASÍ MISMO', cl: 'gr', f: () => {}}], 8, 0); }
  if (luzFuera && S.evento?.hasta && S.hora > S.evento.hasta) { luzFuera = false; velaPrendida = false; S.evento.apagon = false; aviso('¡Llegó la luz! (Y el grito de todo el barrio: ¡LLEGÓÓÓ!)'); son(880, .1); setTimeout(() => son(1175, .15), 120); }
  // préstamo de la vecina: "¿me prestas la sal?" o mandar a cambiar
  if (h >= 8 && Math.random() < p * .15) { decidir('<b>La vecina de al lado:</b> «Chepe, ¿me cambias un de mil en sencillo? Es pa\' pagarle al motoconcho.»', [{t: 'CAMBIÁRSELO', cl: 'az', f: () => { S.fama = Math.min(5, S.fama + .05); chepeDice('Aquí tiene, vecina.'); }}, {t: '«NO TENGO SENCILLO»', cl: 'gr', f: () => {}}], 7); }
}
function prenderVela() { if (S.stock.vela <= 0) { aviso('¡No te quedan velas! Pide al camión.'); return; } S.stock.vela--; velaPrendida = true; chepeDice('Por lo menos se ve algo…', 'serio'); repintar(); }
function dice(c) {
  if (c.esp || c.modo === 'abono' || c.modo === 'disputa' || c.modo === 'prestamo') return textoEspecial(c);
  const t = c.lineas.map(frase), sal = rnd(SALUDO[c.nino ? (c.tipo === 'escolar' ? 'escolar' : 'niño') : c.tipo] || SALUDO.señor);
  if (c.nota) return '«Don Chepe, dice mi mamá que aquí está el papelito.» (Te da un papelito arrugado)';
  return `«${sal} ${lista(t)}${sal.endsWith('¿me da') ? '?' : '.'}»`;
}

// ================================================================ EL DÍA, LA NOCHE DE COLMADÓN Y EL CAMIÓN
function llegaCliente() {
  if (cerrando || cola.filter(c => !c.telefono).length >= (S.noche ? 7 : 5)) return;
  const c = nuevoCliente(); c.tx = posFila(cola.length); c.texto = dice(c); cola.push(c); son(523, .05, 'triangle');
}
function iniciarDia() {
  S.hora = 7 * 60; H0 = hoyNuevo(); cola = []; saliendo = []; racha = 0; cerrando = false; abierto = true; spawnAcc = 0; S.noche = false; luzFuera = false; velaPrendida = false; carta = null; cartasEnCola = []; $('#carta').hidden = true; decor.viejos = decor.tigueres = null;
  if (dsem() === 0) S.cobradorSemana = 0;
  const ev = [null, null, null, null, {t: 'LLUEVE', lluvia: true}, {t: 'CALOR', calor: true}];
  S.evento = S.dia > 1 ? rnd(ev) : null; if (!S.luzPagada) { S.evento = {t: 'TE CORTARON LA LUZ', apagon: true, hasta: 15 * 60}; luzFuera = true; S.luzPagada = true; }
  cartel(DIAS[dsem()] + (quincena() ? ' DE QUINCENA' : ''), `${S.dia === 1 ? 'Primer día' : 'Semana ' + semana()} · Abre a las 7:00 AM`, pista());
  hud(); pintarPanel(); guardar(); fondo = null;
}
function pista() {
  const d = dsem(); if (S.evento?.apagon) return 'Te cortaron la luz por no pagar: sin nevera ni radio hasta las 3.';
  if (quincena()) return 'Día de cobro: la gente viene a abonar el fiao y compra más. Ten la libreta lista.';
  if (d === 0) return 'Lunes flojo. Buen día para aprender sin presión.';
  if (d === 4 || d === 5) return 'Esta noche hay COLMADÓN: de 8 a 12 no para la gente. Ten cerveza y hielo.';
  if (d === 6) return 'Domingo: mañana movida y tarde de dominó.';
  if (S.evento?.lluvia) return 'Llueve: la gente compra café, sopita y velas.';
  return 'Ojo a las horas: desayuno (7-10), almuerzo (11-1), merienda (3-5) y cena (5-8).';
}
function cartel(t1, t2, t3, noche) {
  const el = $('#cartel'); el.innerHTML = `<b>${t1}</b><span>${t2}</span>${t3 ? `<small>${t3}</small>` : ''}`; el.className = 'cartel' + (noche ? ' noche' : ''); el.hidden = false;
  clearTimeout(el.t); el.t = setTimeout(() => el.hidden = true, noche ? 4200 : 3600);
}
function empezarNoche() {
  S.noche = true; H0.strikes = 0; son(70, .8, 'sawtooth', .06); setTimeout(() => son(55, 1, 'sawtooth', .06), 500);
  cartel('NOCHE DE COLMADÓN', `${DIAS[dsem()]} · 8:00 PM · Noche ${S.noches + 1}`, 'Aguanta hasta las 12. Si se te van 5 clientes bravos, se acabó la noche.', true);
  if (!Bachata.on && S.radio) Bachata.prender(); Bachata.volumen(.7); hud();
}
function nochePerdida() {
  cerrando = true; cola.forEach(c => { c.cara = 'enojado'; decir(c, rnd(BRAVO)); }); [...cola].forEach(salir); S.fama = Math.max(0, S.fama - .6);
  cartel('TE QUEDASTE SOLO', 'La gente se fue pa\'l otro colmado', 'Cerraste temprano. Mañana será otro día.', true);
}
function finDia() {
  abierto = false; Bachata.volumen(.55);
  let nocheTxt = '';
  if (S.noche && H0.strikes < 5) { S.noches++; const bono = 300 + S.noches * 100; S.caja += bono; nocheTxt = `<tr><td>Sobreviviste la noche ${S.noches}</td><td>+${pesos(bono)}</td></tr>`;
    cartel('12:00 AM', '¡SOBREVIVISTE EL COLMADÓN!', 'El barrio entero habla de tu colmado.', true); S.fama = Math.min(5, S.fama + .3); }
  S.noche = false;
  // billetes falsos que te devuelve el banco y la gente que se muda sin pagar
  let malas = '';
  if (H0.falsos) { malas += `<tr><td>Billete falso (te lo devolvió el banco)</td><td>−${pesos(H0.falsos)}</td></tr>`; }
  for (const k in FIJOS) { const cu = S.cuentas[k], F = FIJOS[k]; if (cu.saldo > F.limite * 1.4 && F.honesto < .7 && Math.random() < .12) { malas += `<tr><td>${F.n} se mudó sin pagar</td><td>−${pesos(cu.saldo)}</td></tr>`; S.perdidosFiao += cu.saldo; cu.hist.push({d: fechaCorta(), t: 'Se mudó…', m: -cu.saldo, s: 0}); cu.saldo = 0; cu.real = 0; } }
  if (S.sueltos && Math.random() < .3) { const v = S.sueltos; S.caja += Math.round(v * .5); malas += `<tr><td>Un fiao suelto pagó la mitad</td><td>+${pesos(v * .5)}</td></tr>`; S.sueltos = 0; }
  setTimeout(() => {
    abrir(`<h3>CERRAMOS · ${DIAS[dsem()]} (DÍA ${S.dia})</h3><table class="tabla">
      <tr><td>Clientes atendidos</td><td>${H0.atendidos}</td></tr><tr><td>Se fueron bravos</td><td>${H0.idos}</td></tr>
      <tr><td>Ventas cobradas</td><td>${pesos(H0.ventas)}</td></tr><tr><td>Ganancia por precio</td><td>${pesos(H0.ganancia)}</td></tr>
      <tr><td>Propinas por rachas</td><td>${pesos(H0.propinas)}</td></tr><tr><td>Regalado o mal cobrado</td><td>−${pesos(H0.perdidas)}</td></tr>
      <tr><td>Fiao apuntado hoy</td><td>${pesos(H0.fiado)}</td></tr><tr><td>Abonos cobrados</td><td>${pesos(H0.abonado)}</td></tr>${nocheTxt}${malas}
      <tr><td>Fiao en la calle</td><td>${pesos(fiaoTotal())}</td></tr><tr><td>Caja</td><td>${pesos(S.caja - H0.falsos)}</td></tr></table>
      <button class="btn az" id="camion" type="button">LLAMAR AL CAMIÓN DE LA DISTRIBUIDORA</button>`);
    S.caja -= H0.falsos; H0.falsos = 0; guardar();
    $('#camion').onclick = camion;
  }, S.noche === false && nocheTxt ? 2500 : 300);
}
const MEJORAS = {inversor: {n: 'Inversor con baterías', d: 'Cuando se va la luz, siguen las luces, la nevera y la radio.', p: 8000},
  bocina: {n: 'Bocina grande pa\' la bachata', d: 'De noche la música atrae más gente al colmado.', p: 5000},
  nevera: {n: 'Nevera nueva', d: 'Más cervezas vestidas de novia en el minijuego.', p: 12000}};
function camion() {
  const cats = [...new Set(Object.values(PROD).map(p => p.cat))];
  const dia = DIAS[(S.dia) % 7];
  abrir(`<h3>EL CAMIÓN DE LA DISTRIBUIDORA</h3><p>Caja: <b id="cc">${pesos(S.caja)}</b>. Mañana es <b>${dia}</b>${(S.dia % 7) === 4 || (S.dia % 7) === 5 ? ': noche de colmadón, ¡cerveza y hielo!' : '.'}</p>
    ${cats.map(cat => `<h4>${cat}</h4>` + Object.entries(PROD).filter(([, p]) => p.cat === cat && p.lote).map(([id, p]) => { const costo = Math.round(p.costo * p.lote);
      return `<div class="fila"><img src="${icono(id)}" alt=""><span class="n">${p.n}<small>Tienes ${stockTxt(id)} · lote ${p.tipo === 'peso' ? pesos(p.lote) : p.lote + (p.tipo === 'lb' ? ' lb' : ' u')} = ${pesos(costo)}</small></span><button class="mini" type="button" data-id="${id}" data-c="${costo}">COMPRAR</button></div>`; }).join('')).join('')}
    <h4>Mejoras para el colmado</h4>${Object.entries(MEJORAS).map(([id, m]) => `<div class="fila"><span class="n">${m.n}<small>${m.d}</small></span>${S.mejoras[id] ? '<b class="ya">✔ YA</b>' : `<button class="mini" type="button" data-m="${id}" data-c="${m.p}">${pesos(m.p)}</button>`}</div>`).join('')}
    <button class="btn" id="mañana" type="button">CERRAR Y DORMIR</button>`);
  document.querySelectorAll('.mini[data-id]').forEach(b => b.onclick = () => { const c = +b.dataset.c, id = b.dataset.id; if (S.caja < c) { aviso('No te alcanza. Cobra el fiao o vende más.'); return; }
    S.caja -= c; S.stock[id] += PROD[id].lote; $('#cc').textContent = pesos(S.caja); b.textContent = '✔ OTRO'; b.previousElementSibling.querySelector('small').textContent = `Tienes ${stockTxt(id)}`; tintineo(); hud(); guardar(); });
  document.querySelectorAll('.mini[data-m]').forEach(b => b.onclick = () => { const c = +b.dataset.c; if (S.caja < c) { aviso('Todavía no te alcanza.'); return; } S.caja -= c; S.mejoras[b.dataset.m] = true; b.outerHTML = '<b class="ya">✔ YA</b>'; $('#cc').textContent = pesos(S.caja); tintineo(); hud(); guardar(); });
  $('#mañana').onclick = () => { cerrar(); S.dia++; fondo = null; iniciarDia(); };
}

// ================================================================ utilidades de interfaz
function aviso(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000); }
function abrir(h) { $('#caja').innerHTML = h; $('#modal').hidden = false; const b = $('#caja').querySelector('button'); if (b) setTimeout(() => b.focus({preventScroll: true}), 30); }
function cerrar() { $('#modal').hidden = true; }

// ================================================================ BUCLE
let last = performance.now();
function bucle(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
  if (abierto && $('#modal').hidden && !mg) {
    const vacio = !cola.length && !saliendo.length, mps = S.noche ? 1.6 : vacio ? 8 : 2;      // minutos de juego por segundo real
    if (!cerrando) S.hora = Math.min(cierre(), S.hora + dt * mps);
    if (S.hora >= 20 * 60 && esNocheDia() && !S.noche && !cerrando) empezarNoche();
    if (S.hora >= cierre() && !cerrando) { cerrando = true; aviso(S.noche ? 'Son las 12: atiende a los que quedan y cierra.' : 'Hora de cerrar: atiende a los que quedan.'); }
    if (!cerrando) { spawnAcc += tasa(Math.floor(S.hora / 60) % 24) / 60 * mps * dt; if (spawnAcc > 1 || (vacio && spawnAcc > .35 && Math.random() < dt)) { spawnAcc = Math.max(0, spawnAcc - 1); llegaCliente(); } }
    for (const c of cola) if (c.llegó) { let v = (c === cola[0] ? 2.2 : 1.3) * (c.telefono ? .5 : 1) * (Bachata.on ? .9 : 1) * (luzFuera && !velaPrendida && !S.mejoras.inversor ? 1.25 : 1) * (c.nino ? 1.15 : 1) * (c.tipo === 'viejo' ? .8 : 1) * (S.noche ? 1.15 : 1) * (S.evento?.calor ? 1.1 : 1);
      if (chepe.accion?.c === c || (mg && c === cola[0])) v *= .35;
      c.pac -= dt * v; if (c.pac < 35 && c.cara !== 'enojado' && Math.random() < dt) c.cara = 'enojado';
      if (c.pac <= 0) { if (c === cola[0] && (mg || chepe.accion)) { c.pac = 1; continue; } seVaBravo(c); break; } }
    if (cerrando && !cola.length && !saliendo.length) finDia();
    sucesos(dt);
    if (Math.random() < dt / 4 && transeuntes.length < 2) { const moto = Math.random() < .4, d = Math.random() < .5 ? 1 : -1;
      transeuntes.push({sp: persona(look(moto ? 'motoconcho' : rnd(['doña', 'señor', 'joven', 'niño']))), x: d > 0 ? PUERTA.x - 20 : PUERTA.x + PUERTA.w + 20, d, v: moto ? 60 : 14, moto, color: rnd(['#c4282a', '#1d1d1d', '#2f6fc4'])}); }
    if ((S.hora | 0) % 5 === 0) hud();
  }
  for (const p of transeuntes) p.x += p.d * p.v * dt; transeuntes = transeuntes.filter(p => p.x > PUERTA.x - 30 && p.x < PUERTA.x + PUERTA.w + 30);
  // movimiento de los clientes
  for (const c of [...cola, ...saliendo]) {
    if (c.telefono) { if (c === cola[0] && !c.llegó) { c.llegó = true; timbre(); pintarPanel(); } continue; }
    const d = c.tx - c.x; if (Math.abs(d) > .5) { c.x += Math.sign(d) * Math.min(Math.abs(d), 46 * dt); c.t += dt; }
    else if (c === cola[0] && !c.llegó) { c.llegó = true; decir(c, (c.texto || '').length > 70 ? c.texto.slice(0, 66) + '…»' : c.texto, 3400); if (c.colado) decir(c, 'Klk, Chepe. Yo nada más quiero una cosita…'); pintarPanel(); son(660, .05, 'triangle');
      if (c.fijo && FIJOS[c.fijo].chismosa && Math.random() < .6) chisme(c); }
  }
  saliendo = saliendo.filter(c => c.x > -28);
  // Don Chepe
  { const d = chepe.tx - chepe.x; if (Math.abs(d) > .5) { chepe.x += Math.sign(d) * Math.min(Math.abs(d), 110 * dt); chepe.t += dt; }
    else if (chepe.accion?.fase === 'ir') { chepe.accion.fase = 'llegó'; llegarProducto(); } }
  mgUpdate(dt);
  dibujar(t);
  requestAnimationFrame(bucle);
}
function chisme(c) {
  decidir(`<b>Doña Fefa empezó con el chisme:</b> «Ay, Chepe, ¿tú supiste lo de la hija de Fulana? Que se juntó con el del motor rojo, y la mamá…»`,
    [{t: '«AJÁ… AJÁ…»', cl: 'az', f: () => { S.fama = Math.min(5, S.fama + .08); cola.forEach(k => { if (k !== c) k.pac -= 12; }); decir(c, '…y entonces la mamá le dijo…'); }},
      {t: '«DOÑA, QUE TENGO GENTE»', cl: 'gr', f: () => { S.fama = Math.max(0, S.fama - .05); c.cara = 'enojado'; decir(c, '¡Ay, perdón, el muy ocupado!'); }}], 9, 1);
}

// ================================================================ ARRANQUE
hud(); pintarPanel(); $('#bSon').setAttribute('aria-pressed', S.sonido);
abrir(`<h3>¡BIENVENIDO AL COLMADO DON CHEPE!</h3>
  <p>Tú eres Don Chepe, el pulpero del barrio. La gente hace fila y te pide en dominicano: toca cada cosa del pedido y despáchala con su minijuego (pesar, cortar el salami, echar aceite, contar panes, buscar la fría…).</p>
  <p>Saca la cuenta de cabeza, da el cambio justo y lleva la <b>libreta del fiao</b>: lo que apuntes es lo que se cobra. La semana tiene su ritmo: lunes flojo, viernes de quincena y, los viernes y sábados, la <b>noche de colmadón</b>.</p>
  <p>Prende la radio para la bachata 📻.</p>
  <div class="acc"><button class="btn" id="abrirC" type="button">${S.dia > 1 ? `SEGUIR (${DIAS[dsem()]}, DÍA ${S.dia})` : 'ABRIR EL COLMADO'}</button>${S.dia > 1 ? '<button class="btn gr" id="cero" type="button">EMPEZAR DE CERO</button>' : ''}</div>`);
$('#abrirC').onclick = () => { cerrar(); iniciarDia(); };
const z = $('#cero'); if (z) z.onclick = () => { S = nuevo(); guardar(); cerrar(); iniciarDia(); };
requestAnimationFrame(bucle);
window.__colmado = {acabar, cuenta, finDia, camion, get S() { return S; }, get mg() { return mg; }, get cola() { return cola; }, empezarJuego, mgDown, mgUp, PROD, nuevoCliente, llegaCliente, servir, actual, dibujar, empezarNoche, verLibreta, escribirLibreta, decidir, chepe}; // acceso de prueba
