// ===================== ARTE — pixel art HD del Colmado Don Chepe (480×270) =====================
// Todo se dibuja por código: escena, empaques de marcas (parodias), personajes y luces.
const W = 480, H = 270;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const tono = (h, k) => { const [r, g, b] = rgb(h); return k >= 0 ? hex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k) : hex(r * (1 + k), g * (1 + k), b * (1 + k)); };
const rr = (g, x, y, w, h, c) => { if (w > 0 && h > 0) { g.fillStyle = c; g.fillRect(x, y, w, h); } };
let semilla = 11; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

// ---------- fuente bitmap 3×5 (letreros y cartulinas) ----------
const GL = {
  A:[2,5,7,5,5],B:[6,5,6,5,6],C:[3,4,4,4,3],D:[6,5,5,5,6],E:[7,4,6,4,7],F:[7,4,6,4,4],G:[3,4,5,5,3],H:[5,5,7,5,5],I:[7,2,2,2,7],J:[1,1,1,5,2],
  K:[5,5,6,5,5],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[6,5,5,5,5],O:[2,5,5,5,2],P:[6,5,6,4,4],Q:[2,5,5,6,3],R:[6,5,6,5,5],S:[3,4,2,1,6],T:[7,2,2,2,2],
  U:[5,5,5,5,7],V:[5,5,5,5,2],W:[5,5,7,7,5],X:[5,5,2,5,5],Y:[5,5,2,2,2],Z:[7,1,2,4,7],0:[7,5,5,5,7],1:[2,6,2,2,7],2:[6,1,2,4,7],3:[6,1,2,1,6],
  4:[5,5,7,1,1],5:[7,4,6,1,6],6:[3,4,6,5,2],7:[7,1,2,2,2],8:[2,5,2,5,2],9:[2,5,3,1,6],'-':[0,0,7,0,0],'.':[0,0,0,0,2],':':[0,2,0,2,0],
  ' ':[0,0,0,0,0],'!':[2,2,2,0,2],'¡':[2,0,2,2,2],'?':[6,1,2,0,2],'¿':[2,0,2,4,3],"'":[2,2,0,0,0],'$':[3,6,2,3,6],',':[0,0,0,2,4],'/':[1,1,2,4,4],
  '+':[0,2,7,2,0],'Ñ':[7,0,6,5,5],'#':[5,7,5,7,5],'%':[5,1,2,4,5],'·':[0,0,2,0,0],
};
const anchoTxt = s => s.length * 4 - 1;
function letras(g, s, x, y, col) {
  g.fillStyle = col; const t = s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ');
  for (let i = 0; i < t.length; i++) { const gl = GL[t[i]] || GL['?']; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r] & (4 >> c)) g.fillRect(x + i * 4 + c, y + r, 1, 1); }
}

// ---------- contorno automático: un pixel oscuro alrededor de cada figura ----------
function contorno(c, col = '#22150d') {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a), [R, G, B] = rgb(col);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (a[i + 3]) continue;
    if ((x > 0 && a[i - 1]) || (x < w - 1 && a[i + 7]) || (y > 0 && a[i - w * 4 + 3]) || (y < h - 1 && a[i + w * 4 + 3])) { o[i] = R; o[i + 1] = G; o[i + 2] = B; o[i + 3] = 255; } }
  g.putImageData(new ImageData(o, w, h), 0, 0); return c;
}

// =====================================================================================
// MARCAS (parodias con colores parecidos a las de verdad) y sus empaques
// =====================================================================================
const MARCA = {
  nidito:    {t:'tarro', c:'#f1c232', l:'#1d4f9c', a:'#ffffff', tapa:'#c9ced6', nom:'NIDITO'},
  cuaquer:   {t:'tarro', c:'#d9e4f0', l:'#c8302c', a:'#1d4f9c', tapa:'#c8302c', nom:'CUAQUER'},
  clorito:   {t:'botellaG', c:'#f4f4f4', l:'#1f6fc4', a:'#ffffff', tapa:'#1f6fc4', nom:'CLORITO'},
  aze:       {t:'funda', c:'#1f5fbf', l:'#f2c230', a:'#d72f2a', nom:'AZE'},
  papel:     {t:'rollo', c:'#f7f5ef', l:'#8fc0e8', a:'#ffffff', nom:'SUAVE'},
  magui:     {t:'caja', c:'#f6c51b', l:'#d4282a', a:'#ffffff', nom:'MAGUI'},
  ranchito:  {t:'caja', c:'#e0512b', l:'#f7d64a', a:'#2f8c3a', nom:'RANCHITO'},
  santomingo:{t:'funda', c:'#c41f28', l:'#f4c63d', a:'#3a1d10', nom:'SANTO MINGO'},
  embajado:  {t:'caja', c:'#7a2416', l:'#e9b83a', a:'#2f8c3a', nom:'EMBAJADO'},
  princesita:{t:'cajaL', c:'#1e5cb3', l:'#f4d03f', a:'#d4282a', nom:'PRINCESITA'},
  victoriana:{t:'lata', c:'#c42a25', l:'#2f8c3a', a:'#f7e9c8', nom:'VICTORIANA'},
  marinera:  {t:'lataP', c:'#2b6cb0', l:'#f1f1f1', a:'#d4282a', nom:'MARINERA'},
  goyita:    {t:'lata', c:'#f1e6c9', l:'#9a2a24', a:'#2a4f9c', nom:'GOYITA'},
  crisolito: {t:'botellaG', c:'#f0c43c', l:'#1c5fa8', a:'#e23a2a', tapa:'#e23a2a', nom:'CRISOLITO'},
  baldin:    {t:'frasco', c:'#f6f0d8', l:'#2f8c3a', a:'#d4282a', tapa:'#2f8c3a', nom:'BALDIN'},
  burgal:    {t:'botellaR', c:'#8a4a1c', l:'#f2d27a', a:'#2a2a2a', tapa:'#c9a14a', malla:true, nom:'BURGAL'},
  barcelito: {t:'botellaR', c:'#b5651d', l:'#f4f0e4', a:'#1d3f7a', tapa:'#1d3f7a', nom:'BARCELITO'},
  morenita:  {t:'botella', c:'#3a2414', l:'#f2c230', a:'#c4282a', tapa:'#c4282a', nom:'MORENITA'},
  colarial:  {t:'botella', c:'#3a1e12', l:'#d72f2a', a:'#ffffff', tapa:'#d72f2a', nom:'COLA RIAL'},
  contri:    {t:'botella', c:'#e8512b', l:'#ffffff', a:'#2f8c3a', tapa:'#f2c230', nom:'CONTRI'},
  residente: {t:'botella', c:'#2f6b2a', l:'#f4f0e4', a:'#c4282a', tapa:'#e8d27a', nom:'RESIDENTE'},
  sodita:    {t:'cajaL', c:'#f4f0e4', l:'#1d4f9c', a:'#d72f2a', nom:'SODITA'},
  nasional:  {t:'cajetilla', c:'#f4f4f4', l:'#c4282a', a:'#1d1d1d', nom:'NASIONAL'},
  lavandero: {t:'barra', c:'#d9b25a', l:'#2f6b2a', a:'#ffffff', nom:'LAVANDERO'},
  vela:      {t:'velas', c:'#f6f2e6', l:'#c4282a', a:'#ffffff', nom:'VELAS'},
  pila:      {t:'pila', c:'#1d1d1d', l:'#d72f2a', a:'#f2c230', nom:'IVEREDI'},
  fosforo:   {t:'fosforo', c:'#2b6cb0', l:'#f2c230', a:'#d72f2a', nom:'CARIBE'},
  platanito: {t:'fundaC', c:'#2f8c3a', l:'#f2c230', a:'#d72f2a', nom:'PLATANITOS'},
  chicharron:{t:'fundaC', c:'#c4282a', l:'#f2c230', a:'#ffffff', nom:'CHICHARRON'},
  agua:      {t:'botellon', c:'#7cc0ea', l:'#1d4f9c', a:'#ffffff', nom:'PLANETA AZULITO'},
  sazonl:    {t:'sobre', c:'#e0512b', l:'#f7d64a', a:'#2f8c3a', nom:'RANCHITO'},
  cafe:      {t:'sobre', c:'#c41f28', l:'#f4c63d', a:'#3a1d10', nom:'SANTO MINGO'},
};
// dimensiones de cada tipo de empaque
const DIM = {tarro:[8,11], botellaG:[7,19], funda:[8,12], rollo:[6,7], caja:[8,11], cajaL:[7,14], lata:[6,8], lataP:[9,4], frasco:[7,9],
  botellaR:[7,20], botella:[5,15], cajetilla:[5,7], barra:[9,4], velas:[7,10], pila:[3,7], fosforo:[6,4], fundaC:[8,13], botellon:[12,18], sobre:[5,6]};

// dibuja un empaque con la base en (x, yb). Devuelve el ancho.
function empaque(g, x, yb, id) {
  const m = MARCA[id], [w, h] = DIM[m.t], y = yb - h, c = m.c, l = m.l, a = m.a, hi = tono(c, .35), sh = tono(c, -.25);
  const P = (px, py, col) => rr(g, x + px, y + py, 1, 1, col), Rr = (px, py, pw, ph, col) => rr(g, x + px, y + py, pw, ph, col);
  switch (m.t) {
    case 'tarro': Rr(0, 2, 8, 9, c); Rr(0, 0, 8, 2, m.tapa); Rr(0, 1, 8, 1, tono(m.tapa, -.2)); Rr(0, 4, 8, 4, l); Rr(3, 5, 2, 2, a); Rr(1, 2, 1, 8, hi); Rr(7, 2, 1, 9, sh); Rr(1, 4, 1, 4, tono(l, .3)); break;
    case 'botellaG': Rr(2, 0, 3, 2, m.tapa); Rr(2, 2, 3, 3, c); Rr(1, 5, 5, 1, c); Rr(0, 6, 7, 13, c); Rr(0, 9, 7, 7, l); Rr(2, 11, 3, 3, a); Rr(1, 6, 1, 13, hi); Rr(6, 6, 1, 13, sh); Rr(1, 9, 1, 7, tono(l, .3)); break;
    case 'botellaR': Rr(2, 0, 3, 3, m.tapa); Rr(2, 3, 3, 4, c); Rr(1, 7, 5, 1, c); Rr(0, 8, 7, 12, c); Rr(0, 11, 7, 6, l); Rr(1, 13, 5, 1, a); Rr(1, 8, 1, 12, hi); Rr(6, 8, 1, 12, sh);
      if (m.malla) for (let yy = 8; yy < 20; yy++) for (let xx = (yy % 2); xx < 7; xx += 2) if (yy < 11 || yy > 16) P(xx, yy, '#d8b46a'); break;
    case 'botella': Rr(1, 0, 3, 1, m.tapa); Rr(1, 1, 3, 4, c); Rr(0, 5, 5, 10, c); Rr(0, 8, 5, 4, l); Rr(2, 9, 1, 2, a); Rr(1, 1, 1, 3, hi); Rr(1, 5, 1, 3, hi); Rr(1, 12, 1, 3, hi); Rr(4, 5, 1, 10, sh); break;
    case 'funda': Rr(0, 1, 8, 11, c); for (let i = 0; i < 8; i += 2) P(i, 0, l); Rr(0, 1, 8, 1, l); Rr(1, 4, 6, 4, l); Rr(3, 5, 2, 2, a); Rr(7, 2, 1, 10, sh); Rr(0, 11, 8, 1, sh); break;
    case 'fundaC': Rr(0, 1, 8, 12, c); for (let i = 0; i < 8; i += 2) P(i, 0, tono(c, -.3)); Rr(0, 1, 8, 2, tono(c, -.3)); Rr(1, 5, 6, 4, l); Rr(2, 6, 4, 2, a); Rr(1, 3, 1, 9, hi); Rr(7, 3, 1, 10, sh); break;
    case 'rollo': Rr(0, 0, 6, 7, c); Rr(0, 2, 6, 2, l); Rr(5, 0, 1, 7, tono(c, -.15)); break;
    case 'caja': Rr(0, 0, 8, 11, c); Rr(0, 0, 8, 1, hi); Rr(7, 0, 1, 11, sh); Rr(1, 3, 6, 5, l); Rr(2, 4, 4, 3, a); Rr(3, 5, 2, 1, l); break;
    case 'cajaL': Rr(0, 0, 7, 14, c); Rr(0, 0, 7, 1, hi); Rr(6, 0, 1, 14, sh); Rr(1, 3, 5, 7, l); Rr(2, 5, 3, 3, a); Rr(1, 11, 5, 2, tono(l, -.2)); break;
    case 'lata': Rr(0, 0, 6, 8, '#b8bec6'); Rr(0, 1, 6, 6, c); Rr(0, 3, 6, 3, l); Rr(2, 3, 2, 2, a); Rr(1, 1, 1, 6, hi); Rr(5, 1, 1, 6, sh); break;
    case 'lataP': Rr(1, 0, 7, 1, '#c9ced6'); Rr(0, 1, 9, 3, c); Rr(0, 2, 9, 1, l); Rr(3, 1, 3, 1, a); Rr(8, 1, 1, 3, sh); break;
    case 'frasco': Rr(1, 0, 5, 2, m.tapa); Rr(0, 2, 7, 7, '#e3eef0'); Rr(1, 3, 5, 6, c); Rr(0, 4, 7, 3, l); Rr(3, 5, 1, 1, a); Rr(1, 2, 1, 2, '#ffffff'); Rr(6, 2, 1, 7, '#b9c6c9'); break;
    case 'cajetilla': Rr(0, 0, 5, 7, c); Rr(0, 0, 5, 3, l); P(2, 3, l); Rr(1, 5, 3, 1, a); Rr(4, 0, 1, 7, tono(c, -.2)); break;
    case 'barra': Rr(0, 0, 9, 4, c); Rr(0, 0, 9, 1, hi); Rr(2, 1, 5, 2, l); Rr(8, 0, 1, 4, sh); break;
    case 'velas': for (let i = 0; i < 3; i++) { Rr(i * 2 + 1, 0, 1, 2, '#3a2a1a'); Rr(i * 2, 2, 2, 8, c); } Rr(0, 5, 7, 2, l); break;
    case 'pila': Rr(1, 0, 1, 1, '#c9ced6'); Rr(0, 1, 3, 6, c); Rr(0, 2, 3, 2, l); Rr(0, 5, 3, 1, a); break;
    case 'fosforo': Rr(0, 0, 6, 4, c); Rr(1, 1, 4, 2, l); P(2, 1, a); break;
    case 'botellon': Rr(4, 0, 4, 2, l); Rr(3, 2, 6, 2, c); Rr(0, 4, 12, 14, c); Rr(0, 8, 12, 4, l); Rr(4, 9, 4, 2, a); Rr(1, 4, 1, 14, tono(c, .45)); Rr(11, 4, 1, 14, tono(c, -.2)); Rr(0, 14, 12, 1, tono(c, -.15)); break;
    case 'sobre': Rr(0, 0, 5, 6, c); Rr(0, 0, 5, 1, tono(c, -.3)); Rr(1, 2, 3, 2, l); P(2, 2, a); break;
  }
  return w;
}

// =====================================================================================
// PRODUCTOS: lo que se vende, dónde está (x de Chepe) y cómo se sirve
// =====================================================================================
// tipo: lb (por libra) · peso (dame X pesos de…) · u (unidades) · rec (recarga)
// p = precio en RD$ (por libra o por unidad); costo = lo que te cuesta a ti; donde = x hacia la que camina Chepe
const PROD = {
  pan:      {n:'Pan de agua', tipo:'u', p:5, costo:3, ini:60, lote:60, donde:215, juego:'contar', cat:'Panadería'},
  huevo:    {n:'Huevo', tipo:'u', p:10, costo:7, ini:60, lote:30, donde:237, juego:'huevos', cat:'Nevera'},
  salami:   {n:'Salami Induvaca', tipo:'lb', p:180, costo:130, ini:8, lote:6, donde:331, juego:'cuchillo', cat:'Nevera'},
  queso:    {n:'Queso de freír', tipo:'lb', p:220, costo:160, ini:6, lote:5, donde:331, juego:'cuchillo', cat:'Nevera'},
  platano:  {n:'Plátano', tipo:'u', p:15, costo:9, ini:40, lote:40, donde:387, juego:'racimo', cat:'Víveres'},
  arroz:    {n:'Arroz La Garcita', tipo:'lb', p:45, costo:34, ini:60, lote:50, donde:163, juego:'balanza', cat:'Granos'},
  habich:   {n:'Habichuelas rojas', tipo:'lb', p:70, costo:52, ini:30, lote:25, donde:178, juego:'balanza', cat:'Granos'},
  azucar:   {n:'Azúcar crema', tipo:'lb', p:40, costo:30, ini:40, lote:50, donde:193, juego:'balanza', cat:'Granos'},
  aceite:   {n:'Aceite Crisolito', tipo:'peso', p:1, costo:.7, ini:1500, lote:1000, donde:370, juego:'chorro', cat:'Despensa'},
  pastat:   {n:'Pasta de tomate Victoriana', tipo:'peso', p:1, costo:.6, ini:600, lote:500, donde:386, juego:'cuchara', cat:'Despensa'},
  leche:    {n:'Leche Nidito', tipo:'peso', p:1, costo:.7, ini:800, lote:500, donde:402, juego:'cuchara', cat:'Despensa'},
  sazon:    {n:'Sazón Ranchito', tipo:'u', p:10, costo:6, ini:30, lote:30, donde:170, estante:'ranchito', cat:'Despensa'},
  sopita:   {n:'Sopita Magui', tipo:'u', p:5, costo:3, ini:50, lote:50, donde:150, estante:'magui', cat:'Despensa'},
  cafe:     {n:'Café Santo Mingo', tipo:'u', p:25, costo:17, ini:30, lote:30, donde:196, estante:'santomingo', cat:'Despensa'},
  espag:    {n:'Espagueti Princesita', tipo:'u', p:40, costo:29, ini:20, lote:20, donde:256, estante:'princesita', cat:'Despensa'},
  sardina:  {n:'Sardina Marinera', tipo:'u', p:65, costo:45, ini:15, lote:24, donde:150, estante:'marinera', cat:'Despensa'},
  galleta:  {n:'Galleta Sodita', tipo:'u', p:10, costo:6, ini:30, lote:40, donde:330, estante:'sodita', cat:'Picadera'},
  dulce:    {n:'Dulce', tipo:'u', p:5, costo:2, ini:80, lote:100, donde:351, cat:'Picadera'},
  chocolate:{n:'Chocolate Embajadó', tipo:'u', p:30, costo:20, ini:15, lote:20, donde:226, estante:'embajado', cat:'Despensa'},
  picadera: {n:'Platanitos', tipo:'u', p:25, costo:15, ini:20, lote:30, donde:276, estante:'platanito', cat:'Picadera'},
  refresco: {n:'Cola Rial', tipo:'u', p:35, costo:24, ini:24, lote:24, donde:410, juego:'destapar', cat:'Bebidas'},
  malta:    {n:'Malta Morenita', tipo:'u', p:40, costo:28, ini:18, lote:24, donde:418, juego:'destapar', cat:'Bebidas'},
  cerveza:  {n:'Cerveza Residente', tipo:'u', p:150, costo:110, ini:36, lote:24, donde:430, juego:'fria', cat:'Bebidas'},
  ron:      {n:'Ron Burgal', tipo:'u', p:350, costo:260, ini:6, lote:6, donde:200, estante:'burgal', cat:'Bebidas'},
  hielo:    {n:'Funda de hielo', tipo:'u', p:30, costo:12, ini:25, lote:25, donde:449, juego:'hielo', cat:'Bebidas'},
  cigarro:  {n:'Cigarrillo Nasional', tipo:'u', p:15, costo:10, ini:60, lote:100, donde:422, cat:'Varios'},
  jabon:    {n:'Jabón Lavandero', tipo:'u', p:30, costo:20, ini:15, lote:24, donde:340, estante:'lavandero', cat:'Limpieza'},
  cloro:    {n:'Cloro Clorito', tipo:'u', p:45, costo:30, ini:10, lote:12, donde:186, estante:'clorito', cat:'Limpieza'},
  vela:     {n:'Vela', tipo:'u', p:10, costo:5, ini:20, lote:40, donde:356, estante:'vela', cat:'Varios'},
  recarga:  {n:'Recarga', tipo:'rec', p:1, costo:.95, ini:99999, lote:0, donde:414, juego:'recarga', cat:'Varios'},
};

// =====================================================================================
// PERSONAJES (frente y de lado, con caras y ropa)
// =====================================================================================
const PIEL = ['#8d5524', '#a0622d', '#6b3f22', '#c68642', '#5a3416', '#b07444', '#e0ac69', '#7a4526'];
const PELO = ['#1b1210', '#2a1a12', '#3b2416', '#111111', '#4a2e1c'];
const SW2 = 28, SH2 = 46, BASE = 44; // lienzo del sprite; los pies tocan la fila BASE

function persona(L) {
  const cache = new Map();
  return { L, cuadro(vista = 'frente', paso = 0, cara = 'serio', parp = false) {
    const k = vista + paso + cara + parp; let c = cache.get(k); if (c) return c;
    const [cv, g] = mk(SW2, SH2); (vista === 'frente' ? frente : lado)(g, L, paso, cara, parp);
    if (vista === 'izq') { const [c2, g2] = mk(SW2, SH2); g2.translate(SW2, 0); g2.scale(-1, 1); g2.drawImage(cv, 0, 0); c = contorno(c2); }
    else c = contorno(cv);
    cache.set(k, c); return c; } };
}
function medidas(L) { return L.nino ? {cab: 10, tor: 8, pier: 7} : {cab: 11, tor: 12, pier: 10}; }

function frente(g, L, paso, cara, parp) {
  const {cab, tor, pier} = medidas(L), cx = 14, alto = cab + (L.nino ? 0 : 1) + tor + pier + 2, top = BASE - alto;
  const sk = L.piel, skS = tono(sk, -.18), skH = tono(sk, .12), hc = L.pelo, ropa = L.ropa, rS = tono(ropa, -.2), rH = tono(ropa, .2);
  const r = (x, y, w, h, c) => rr(g, x, y, w, h, c), p = (x, y, c) => rr(g, x, y, 1, 1, c);
  const x0 = cx - 5, ey = top + 5;
  const ty = top + cab + (L.nino ? 0 : 1), tw = L.barriga ? 14 : L.nino ? 10 : 12, tx = cx - tw / 2, ly = ty + tor;
  // ---- piernas y zapatos ----
  const falda = L.prenda === 'vestido' || L.prenda === 'bata' || L.abajo === 'falda';
  const pc = L.pant || '#2d3a55', pS = tono(pc, -.2);
  if (falda) { const fc = L.abajo === 'falda' ? pc : ropa, fl = L.nino ? 4 : 6;
    r(cx - 5, ly, 4, pier, sk); r(cx + 1, ly, 4, pier, sk); r(cx - 4, ly, 1, pier, skH);
    r(tx - 1, ly, tw + 2, fl, fc); r(tx - 2, ly + fl - 2, tw + 4, 2, fc); r(tx + tw, ly, 1, fl, tono(fc, -.2));
    if (L.prenda === 'bata') for (let yy = ly; yy < ly + fl; yy += 3) for (let xx = tx - 1 + (yy % 2) * 2; xx < tx + tw + 1; xx += 4) p(xx, yy + 1, L.flor || '#f7f1e3'); }
  else if (L.abajo === 'short') { r(cx - 5, ly, 10, 4, pc); r(cx - 5, ly + 4, 4, pier - 4, sk); r(cx + 1, ly + 4, 4, pier - 4, sk); r(cx - 1, ly + 1, 2, 3, pS); }
  else { r(cx - 5, ly, 10, 2, pc); r(cx - 5, ly + 2, 4, pier - 2, pc); r(cx + 1, ly + 2, 4, pier - 2, pc); r(cx + 4, ly + 2, 1, pier - 2, pS); r(cx - 2, ly + 2, 1, pier - 2, pS); r(cx - 5, ly, 10, 1, L.correa || tono(pc, -.35)); }
  const yz = ly + pier, zap = L.zapato || 'tenis';
  if (zap === 'chancleta') { r(cx - 6, yz, 5, 2, sk); r(cx + 1, yz, 5, 2, sk); r(cx - 6, yz + 1, 5, 1, L.chancla || '#2f8fd6'); r(cx + 1, yz + 1, 5, 1, L.chancla || '#2f8fd6'); p(cx - 4, yz, L.chancla || '#2f8fd6'); p(cx + 3, yz, L.chancla || '#2f8fd6'); }
  else if (zap === 'tenis') { r(cx - 6, yz, 5, 2, '#f2f2f2'); r(cx + 1, yz, 5, 2, '#f2f2f2'); r(cx - 6, yz + 1, 5, 1, '#9aa3ad'); r(cx + 1, yz + 1, 5, 1, '#9aa3ad'); p(cx - 4, yz, L.tenisc || '#d72f2a'); p(cx + 3, yz, L.tenisc || '#d72f2a'); }
  else { r(cx - 6, yz, 5, 2, '#2a1d17'); r(cx + 1, yz, 5, 2, '#2a1d17'); p(cx - 5, yz, '#4a3a30'); p(cx + 2, yz, '#4a3a30'); }
  // ---- torso ----
  const pr = L.prenda || 'camiseta';
  r(tx, ty, tw, tor, ropa); r(tx + tw - 1, ty, 1, tor, rS); r(tx, ty, 1, tor, rH);
  if (L.rayas) for (let yy = ty + 1; yy < ty + tor; yy += 2) r(tx, yy, tw, 1, L.rayas);
  if (pr === 'camisilla') { r(tx + 2, ty, tw - 4, 3, sk); r(tx + 3, ty + 3, tw - 6, 1, sk); r(tx + 1, ty, 1, 3, ropa); r(tx + tw - 2, ty, 1, 3, ropa); }
  else if (pr === 'polo' || pr === 'camisa' || pr === 'uniforme' || pr === 'chacabana') { r(cx - 1, ty, 2, 2, sk); p(cx - 3, ty, rH); p(cx - 2, ty + 1, rH); p(cx + 2, ty, rH); p(cx + 1, ty + 1, rH);
    for (let yy = ty + 3; yy < ty + tor - 1; yy += 3) p(cx, yy, tono(ropa, -.35));
    if (pr === 'chacabana') { r(tx + 2, ty + 2, 1, tor - 2, rS); r(tx + tw - 3, ty + 2, 1, tor - 2, rS); r(tx + 1, ty + tor - 4, 3, 1, rS); r(tx + tw - 4, ty + tor - 4, 3, 1, rS); } }
  else { r(cx - 2, ty, 4, 1, sk); r(cx - 1, ty + 1, 2, 1, sk); }
  if (L.numero) { letras(g, L.numero, cx - 3, ty + 3, L.numc || '#ffffff'); }
  if (L.cadena) { p(cx - 3, ty + 1, '#f2c230'); p(cx - 2, ty + 2, '#f2c230'); p(cx - 1, ty + 3, '#f2c230'); p(cx, ty + 3, '#f2c230'); p(cx + 1, ty + 2, '#f2c230'); p(cx + 2, ty + 1, '#f2c230'); p(cx - 1, ty + 4, '#ffe58a'); }
  if (L.delantal) { r(tx + 2, ty + 3, tw - 4, tor - 3, L.delantal); r(tx + 2, ty + 3, tw - 4, 1, tono(L.delantal, -.2)); r(cx - 2, ty + 6, 4, 2, tono(L.delantal, -.12)); }
  if (L.barriga) { r(tx + 3, ty + tor - 3, tw - 6, 1, rS); }
  // ---- brazos ----
  const manga = pr === 'camisilla' ? 0 : pr === 'camisa' || pr === 'uniformeL' ? tor - 2 : 4;
  for (const [ax, lado] of [[tx - 3, -1], [tx + tw, 1]]) {
    const arriba = L.brazo === 'arriba' && lado === 1;
    if (arriba) { r(ax, ty - 8, 3, 9, sk); r(ax, ty - 1, 3, manga ? 3 : 0, ropa); r(ax, ty - 10, 3, 2, skH); continue; }
    r(ax, ty, 3, tor, sk); if (manga) r(ax, ty, 3, manga, ropa); if (manga) r(lado < 0 ? ax : ax + 2, ty, 1, manga, lado < 0 ? rH : rS);
    r(ax, ty + tor, 3, 1, skS); p(lado < 0 ? ax + 2 : ax, ty + tor - 1, skS);
  }
  if (L.lleva) { const lx = tx + tw, ly2 = ty + tor - 3; if (L.lleva === 'botella') { r(lx + 3, ly2 - 7, 3, 9, '#5a3416'); r(lx + 4, ly2 - 9, 1, 2, '#5a3416'); r(lx + 3, ly2 - 4, 3, 2, '#f2d27a'); }
    else if (L.lleva === 'funda') { r(lx + 2, ly2, 6, 7, '#f4f4f4cc'); r(lx + 3, ly2 - 1, 1, 2, '#dadada'); } else if (L.lleva === 'papel') { r(lx + 2, ly2 - 4, 5, 6, '#fffdf2'); r(lx + 3, ly2 - 3, 3, 1, '#4a6ab0'); r(lx + 3, ly2 - 1, 3, 1, '#4a6ab0'); }
    else if (L.lleva === 'carpeta') { r(lx + 2, ly2 - 3, 6, 8, '#3b6db3'); r(lx + 3, ly2 - 2, 4, 6, '#f4f4f4'); } else if (L.lleva === 'celular') { r(lx + 2, ly2 - 2, 3, 5, '#1d1d1d'); p(lx + 3, ly2 - 1, '#7cc0ea'); } }
  // ---- cuello y cabeza ----
  if (!L.nino) r(cx - 1, top + cab, 2, 1, skS);
  r(x0, top, 10, cab, sk); p(x0, top, '#0000'); g.clearRect(x0, top, 1, 1); g.clearRect(x0 + 9, top, 1, 1); g.clearRect(x0, top + cab - 1, 1, 1); g.clearRect(x0 + 9, top + cab - 1, 1, 1);
  r(x0 + 9, top + 1, 1, cab - 2, skS); r(x0 + 1, top + cab - 1, 8, 1, skS); r(x0 + 1, top + 1, 1, 3, skH);
  r(x0 - 1, ey, 1, 2, skS); r(x0 + 10, ey, 1, 2, skS); // orejas
  // ojos y cejas
  const ojo = '#1a120d', cej = L.canas ? '#9a9590' : hc;
  if (parp) { r(cx - 3, ey + 1, 2, 1, skS); r(cx + 1, ey + 1, 2, 1, skS); }
  else { p(cx - 3, ey, '#ffffff'); p(cx - 2, ey, ojo); p(cx - 2, ey + 1, ojo); p(cx - 3, ey + 1, tono(sk, -.1)); p(cx + 2, ey, '#ffffff'); p(cx + 1, ey, ojo); p(cx + 1, ey + 1, ojo); p(cx + 2, ey + 1, tono(sk, -.1)); }
  if (cara === 'enojado') { p(cx - 3, ey - 2, cej); p(cx - 2, ey - 1, cej); p(cx + 2, ey - 2, cej); p(cx + 1, ey - 1, cej); }
  else if (cara === 'triste') { p(cx - 3, ey - 1, cej); p(cx - 2, ey - 2, cej); p(cx + 2, ey - 1, cej); p(cx + 1, ey - 2, cej); }
  else { r(cx - 3, ey - 2, 2, 1, cej); r(cx + 1, ey - 2, 2, 1, cej); }
  p(cx, ey + 2, skS); p(cx - 1, ey + 3, skS); // nariz
  const boca = '#5a2018', my = ey + 4;
  if (cara === 'feliz') { r(cx - 2, my, 4, 1, boca); p(cx - 3, my - 1, boca); p(cx + 2, my - 1, boca); }
  else if (cara === 'enojado') { r(cx - 2, my, 4, 1, boca); p(cx - 3, my + 1, boca); p(cx + 2, my + 1, boca); }
  else if (cara === 'habla') { r(cx - 1, my - 1, 3, 2, boca); p(cx, my, '#c94a4a'); }
  else if (cara === 'triste') { r(cx - 1, my, 3, 1, boca); p(cx - 2, my + 1, boca); p(cx + 2, my + 1, boca); }
  else r(cx - 1, my, 3, 1, boca);
  if (L.rubor || L.nino) { p(cx - 4, ey + 3, tono(sk, .25)); p(cx + 3, ey + 3, tono(sk, .25)); }
  if (cara === 'enojado') { p(cx - 4, ey + 3, '#c9472f'); p(cx + 3, ey + 3, '#c9472f'); }
  if (L.bigote) { r(cx - 3, my - 1, 6, 1, L.canas ? '#b9b4ae' : hc); p(cx - 3, my, L.canas ? '#b9b4ae' : hc); p(cx + 2, my, L.canas ? '#b9b4ae' : hc); }
  if (L.barba) { r(x0 + 1, my - 1, 1, 3, hc); r(x0 + 8, my - 1, 1, 3, hc); r(x0 + 2, top + cab - 2, 6, 2, hc); r(cx - 1, my, 3, 1, boca); }
  if (L.lapiz) { r(x0 + 10, ey - 2, 1, 4, '#f2c230'); p(x0 + 10, ey - 3, '#f6b6b6'); p(x0 + 11, ey + 2, '#3a2a1a'); }
  if (L.lentes) { r(cx - 4, ey - 1, 3, 3, '#1d1d1d'); r(cx + 1, ey - 1, 3, 3, '#1d1d1d'); p(cx - 3, ey, '#7a96b0'); p(cx + 2, ey, '#7a96b0'); p(cx - 1, ey, '#1d1d1d'); p(cx, ey, '#1d1d1d'); }
  // ---- pelo / sombreros ----
  pelo(g, L, x0, top, cab, hc);
}
function pelo(g, L, x0, top, cab, hc) {
  const r = (x, y, w, h, c) => rr(g, x, y, w, h, c), p = (x, y, c) => rr(g, x, y, 1, 1, c), hH = tono(hc, .22), est = L.estilo;
  const base = L.canas ? '#8f8a85' : hc;
  if (est === 'calvo') { r(x0 - 1, top + 3, 2, 3, base); r(x0 + 9, top + 3, 2, 3, base); p(x0 + 2, top + 1, tono(L.piel, .25)); }
  else if (est === 'afro') { r(x0 - 2, top - 3, 14, 6, base); r(x0 - 1, top - 4, 12, 1, base); r(x0 - 2, top + 3, 2, 3, base); r(x0 + 10, top + 3, 2, 3, base); for (let i = 0; i < 6; i++) p(x0 - 1 + i * 2, top - 3 + (i % 2), hH); }
  else if (est === 'largo' || est === 'cola') { r(x0 - 1, top - 1, 12, 3, base); r(x0 - 1, top + 2, 2, est === 'largo' ? 12 : 4, base); r(x0 + 9, top + 2, 2, est === 'largo' ? 12 : 4, base); r(x0 + 1, top - 1, 4, 1, hH); if (est === 'cola') r(x0 + 10, top + 1, 2, 6, base); }
  else if (est === 'mono') { r(x0 - 1, top - 1, 12, 3, base); r(x0 - 1, top + 2, 2, 2, base); r(x0 + 9, top + 2, 2, 2, base); r(x0 + 3, top - 4, 4, 3, base); p(x0 + 4, top - 4, hH); }
  else if (est === 'monitos') { r(x0 - 1, top - 1, 12, 3, base); r(x0 - 3, top - 3, 4, 4, base); r(x0 + 9, top - 3, 4, 4, base); r(x0 - 1, top + 1, 2, 1, L.lazo || '#e85d8a'); r(x0 + 9, top + 1, 2, 1, L.lazo || '#e85d8a'); r(x0 + 4, top - 1, 1, 2, tono(L.piel, -.1)); }
  else if (est === 'rapado') { r(x0, top, 10, 2, tono(base, .1)); r(x0 - 1, top + 1, 1, 3, base); r(x0 + 10, top + 1, 1, 3, base); }
  else { r(x0 - 1, top - 1, 12, 3, base); r(x0 - 1, top + 2, 2, 3, base); r(x0 + 9, top + 2, 2, 2, base); r(x0 + 1, top - 1, 5, 1, hH); p(x0 + 6, top + 2, base); }
  if (L.gorra) { const gc = L.gorra; r(x0 - 1, top - 2, 12, 4, gc); r(x0 - 1, top + 1, 12, 1, tono(gc, -.25)); r(x0 + (L.gorraLado ? 7 : -3), top + 1, 6, 2, tono(gc, -.12)); p(x0 + 4, top - 1, tono(gc, .35)); }
  if (L.sombrero) { r(x0 - 4, top + 1, 18, 2, '#d9b86a'); r(x0, top - 4, 10, 5, '#e6c77a'); r(x0, top - 1, 10, 1, '#8a3a2a'); p(x0 + 2, top - 3, '#f2dc9a'); }
  if (L.casco) { r(x0 - 2, top - 3, 14, 8, L.casco); r(x0 - 2, top + 4, 14, 1, tono(L.casco, -.3)); r(x0, top + 1, 10, 2, '#2a3a4a'); p(x0 + 1, top - 2, tono(L.casco, .4)); }
  if (L.rolos) { const cs = ['#f08aaa', '#7cc0ea', '#f2c230', '#9be08a']; for (let i = 0; i < 4; i++) { r(x0 - 1 + i * 3, top - 3, 3, 2, cs[i]); p(x0 + i * 3, top - 3, '#ffffff'); }
    if (L.panuelo) { r(x0 - 1, top - 1, 12, 2, L.panuelo); p(x0 - 2, top + 1, L.panuelo); } }
  if (L.panuelo && !L.rolos) { r(x0 - 1, top - 2, 12, 4, L.panuelo); r(x0 - 1, top + 1, 12, 1, tono(L.panuelo, -.2)); p(x0 + 10, top + 2, L.panuelo); p(x0 + 11, top + 3, L.panuelo); }
}
// de lado (caminando a la derecha); los pasos 0..3
function lado(g, L, paso, cara) {
  const {cab, tor, pier} = medidas(L), cx = 14, alto = cab + (L.nino ? 0 : 1) + tor + pier + 2, top = BASE - alto;
  const sk = L.piel, skS = tono(sk, -.18), hc = L.canas ? '#8f8a85' : L.pelo, ropa = L.ropa, rS = tono(ropa, -.2);
  const r = (x, y, w, h, c) => rr(g, x, y, w, h, c), p = (x, y, c) => rr(g, x, y, 1, 1, c);
  const ty = top + cab + (L.nino ? 0 : 1), ly = ty + tor, tw = L.barriga ? 10 : 8, tx = cx - 4;
  const sw = [0, 2, 0, -2][paso % 4], pc = L.pant || '#2d3a55';
  const falda = L.prenda === 'vestido' || L.prenda === 'bata' || L.abajo === 'falda';
  // piernas: una adelante y otra atrás
  for (const [d, k] of [[-sw, -.15], [sw, 0]]) { const lx = cx - 2 + d; const col = falda || L.abajo === 'short' ? sk : pc;
    r(lx, ly, 4, pier, tono(col, k)); if (L.abajo === 'short') r(lx, ly, 4, 4, tono(pc, k));
    r(lx, ly + pier, 6, 2, L.zapato === 'chancleta' ? sk : L.zapato === 'zapato' ? '#2a1d17' : '#f2f2f2'); if (L.zapato === 'chancleta') r(lx, ly + pier + 1, 6, 1, L.chancla || '#2f8fd6'); }
  if (falda) { const fc = L.abajo === 'falda' ? pc : ropa; r(tx - 1, ly, tw + 2, L.nino ? 4 : 6, fc); }
  else if (L.abajo !== 'short') r(tx, ly, tw, 2, pc);
  r(tx, ty, tw, tor, ropa); r(tx, ty, 1, tor, rS); if (L.rayas) for (let yy = ty + 1; yy < ty + tor; yy += 2) r(tx, yy, tw, 1, L.rayas);
  if (L.barriga) r(tx + tw - 1, ty + 4, 2, tor - 5, ropa);
  if (L.delantal) r(tx + tw - 2, ty + 3, 2, tor - 3, L.delantal);
  // brazo que se balancea
  const ax = cx - 1 - sw / 2; r(ax, ty + 1, 3, tor - 1, L.prenda === 'camisilla' ? sk : ropa); r(ax, ty + 1 + (L.prenda === 'camisilla' ? 0 : 4), 3, tor - 5, L.prenda === 'camisa' ? ropa : sk); r(ax, ty + tor, 3, 1, skS);
  if (!L.nino) r(cx - 1, top + cab, 3, 1, skS);
  // cabeza de perfil
  const x0 = cx - 4; r(x0, top, 9, cab, sk); g.clearRect(x0, top, 1, 1); g.clearRect(x0 + 8, top, 1, 1); g.clearRect(x0, top + cab - 1, 1, 1);
  r(x0 + 9, top + 5, 1, 2, sk); // nariz
  const ey = top + 5; p(x0 + 6, ey, '#1a120d'); p(x0 + 6, ey + 1, '#1a120d'); p(x0 + 7, ey, '#ffffff'); r(x0 + 6, ey - 2, 2, 1, L.canas ? '#9a9590' : hc);
  r(x0 + 6, ey + 4, 2, 1, cara === 'feliz' ? '#5a2018' : tono(sk, -.3)); p(x0 + 2, ey + 1, skS); p(x0 + 2, ey + 2, skS);
  if (L.bigote) r(x0 + 6, ey + 3, 3, 1, L.canas ? '#b9b4ae' : hc);
  if (L.barba) r(x0 + 3, ey + 3, 5, 3, hc);
  // pelo de perfil
  const e = L.estilo;
  if (e === 'calvo') r(x0, top + 3, 3, 3, hc);
  else if (e === 'afro') { r(x0 - 2, top - 3, 11, 6, hc); r(x0 - 2, top + 3, 5, 4, hc); }
  else if (e === 'largo' || e === 'cola') { r(x0 - 1, top - 1, 10, 3, hc); r(x0 - 1, top + 2, 4, e === 'largo' ? 12 : 3, hc); if (e === 'cola') r(x0 - 3, top + 2, 3, 6, hc); }
  else if (e === 'mono') { r(x0 - 1, top - 1, 10, 3, hc); r(x0 - 1, top + 2, 4, 3, hc); r(x0 - 3, top - 2, 4, 4, hc); }
  else if (e === 'monitos') { r(x0 - 1, top - 1, 10, 3, hc); r(x0 - 3, top - 3, 4, 4, hc); r(x0 - 1, top + 1, 2, 1, L.lazo || '#e85d8a'); }
  else { r(x0 - 1, top - 1, 10, 3, hc); r(x0 - 1, top + 2, 4, 3, hc); }
  if (L.gorra) { r(x0 - 1, top - 2, 10, 4, L.gorra); r(x0 + (L.gorraLado ? -4 : 7), top + 1, 5, 2, tono(L.gorra, -.15)); }
  if (L.sombrero) { r(x0 - 4, top + 1, 17, 2, '#d9b86a'); r(x0, top - 4, 9, 5, '#e6c77a'); r(x0, top - 1, 9, 1, '#8a3a2a'); }
  if (L.casco) { r(x0 - 2, top - 3, 12, 8, L.casco); r(x0 + 5, top + 1, 5, 3, '#2a3a4a'); }
  if (L.rolos) { const cs = ['#f08aaa', '#7cc0ea', '#f2c230']; for (let i = 0; i < 3; i++) r(x0 + i * 3, top - 3, 3, 2, cs[i]); }
  if (L.panuelo && !L.rolos) r(x0 - 1, top - 2, 10, 4, L.panuelo);
  if (L.lapiz) r(x0 + 2, ey - 3, 1, 4, '#f2c230');
}

// ---------- generador de looks dominicanos ----------
const ROPAS = ['#e85d3f', '#2f9e6f', '#f2b134', '#3a7bd5', '#c94f8a', '#e9e2cf', '#7b5cc9', '#3fa7a0', '#f4f4f4', '#d6453a', '#1f4fa8', '#f08a3a'];
const PANTS = ['#2d3a55', '#3b3f4a', '#2c4a7a', '#5a4632', '#1f2a3a', '#6b6f78', '#b59a6a'];
const pick = a => a[Math.floor(Math.random() * a.length)];
function look(tipo) {
  const L = {piel: pick(PIEL), pelo: pick(PELO), ropa: pick(ROPAS), pant: pick(PANTS), zapato: pick(['tenis', 'tenis', 'chancleta', 'zapato']), estilo: pick(['corto', 'corto', 'rapado', 'afro', 'calvo'])};
  switch (tipo) {
    case 'doña': Object.assign(L, {prenda: pick(['bata', 'bata', 'vestido', 'camiseta']), ropa: pick(['#e98ab0', '#7cc0ea', '#f2c230', '#9be08a', '#f08a3a', '#c9a0e8']), flor: pick(['#ffffff', '#f2f2a0', '#ff9db0']),
      estilo: pick(['mono', 'cola', 'largo', 'afro', 'corto']), rolos: Math.random() < .45, panuelo: Math.random() < .35 ? pick(['#d72f2a', '#2f6fc4', '#f2c230', '#2f9e6f']) : null, zapato: 'chancleta', chancla: pick(['#2f8fd6', '#e85d8a', '#f2c230']), rubor: true}); if (L.prenda === 'camiseta') L.abajo = 'falda'; break;
    case 'niño': Object.assign(L, {nino: true, estilo: pick(['rapado', 'corto', 'afro']), abajo: 'short', zapato: pick(['chancleta', 'tenis']), lleva: Math.random() < .5 ? 'papel' : null}); break;
    case 'niña': Object.assign(L, {nino: true, estilo: 'monitos', lazo: pick(['#e85d8a', '#f2c230', '#7cc0ea', '#ffffff']), prenda: pick(['vestido', 'camiseta']), abajo: 'falda', pant: pick(['#1f2a5a', '#e85d8a']), zapato: 'chancleta', lleva: Math.random() < .5 ? 'papel' : null}); break;
    case 'escolar': Object.assign(L, {nino: true, prenda: 'uniforme', ropa: '#a9d3f0', pant: '#1f2a5a', estilo: pick(['rapado', 'monitos', 'corto']), lazo: '#ffffff', zapato: 'zapato', abajo: Math.random() < .5 ? 'falda' : null}); break;
    case 'tiguere': Object.assign(L, {prenda: pick(['camisilla', 'camiseta']), ropa: pick(['#f4f4f4', '#1d1d1d', '#d6453a', '#2f9e6f']), gorra: Math.random() < .7 ? pick(['#1d1d1d', '#d72f2a', '#1f4fa8', '#f4f4f4']) : null, gorraLado: Math.random() < .5, cadena: true, abajo: Math.random() < .5 ? 'short' : null, pant: pick(['#2c4a7a', '#1d1d1d', '#6b6f78']), estilo: 'rapado', zapato: 'tenis'}); break;
    case 'motoconcho': Object.assign(L, {prenda: 'camiseta', ropa: pick(['#f2c230', '#f08a3a', '#2f9e6f']), casco: Math.random() < .6 ? pick(['#d72f2a', '#1d1d1d', '#f4f4f4']) : null, gorra: null, zapato: 'tenis'}); break;
    case 'viejo': Object.assign(L, {prenda: pick(['chacabana', 'camisa', 'polo']), ropa: pick(['#f1ead6', '#e9e2cf', '#a9c7e0', '#d9c8a0']), canas: true, bigote: Math.random() < .6, sombrero: Math.random() < .5, estilo: pick(['calvo', 'corto']), zapato: 'zapato', pant: pick(['#5a4632', '#3b3f4a', '#b59a6a'])}); break;
    case 'señor': Object.assign(L, {prenda: pick(['polo', 'camisa', 'camiseta']), bigote: Math.random() < .35, barba: Math.random() < .2, barriga: Math.random() < .3, gorra: Math.random() < .25 ? pick(['#1f4fa8', '#d72f2a', '#2f9e6f']) : null}); break;
    case 'joven': Object.assign(L, {prenda: pick(['camiseta', 'polo']), estilo: pick(['largo', 'cola', 'afro', 'corto', 'rapado']), lleva: Math.random() < .4 ? 'celular' : null}); if (/largo|cola/.test(L.estilo)) Object.assign(L, {rubor: true, abajo: Math.random() < .4 ? 'falda' : null}); break;
  }
  if (Math.random() < .25 && !L.nino && !L.casco) Object.assign(L, pick([{prenda: 'camiseta', ropa: '#1f4fa8', numero: '7', numc: '#ffffff', equipo: 'Licey'}, {prenda: 'camiseta', ropa: '#f2c230', numero: '1', numc: '#1d1d1d', equipo: 'Águilas'},
    {prenda: 'camiseta', ropa: '#d72f2a', numero: '9', numc: '#ffffff', equipo: 'Escogido'}, {prenda: 'camiseta', ropa: '#1d6b3a', numero: '5', numc: '#f2c230', equipo: 'Estrellas'}]));
  return L;
}
const LOOK_CHEPE = {piel: '#8d5524', pelo: '#2a1a12', canas: true, estilo: 'calvo', bigote: true, prenda: 'camisilla', ropa: '#f4f1ea', barriga: true, pant: '#7a6a4a', zapato: 'chancleta', lapiz: true, delantal: '#2f6fb5'};

// =====================================================================================
// LA ESCENA
// =====================================================================================
const PISO_Y = 205, MOSTR_Y = 148;       // línea del piso (fondo) y tope del mostrador
const PUERTA = {x: 16, y: 26, w: 76, h: 179};

// --- fondo fijo: techo, paredes, puerta (hueco transparente), letreros, nevera, mostrador y piso ---
function pintarFondo() {
  semilla = 11; const [c, g] = mk(W, H), r = (x, y, w, h, col) => rr(g, x, y, w, h, col), p = (x, y, col) => rr(g, x, y, 1, 1, col);
  // pared amarillo mamey con repello
  r(0, 0, W, PISO_Y, '#efc35e');
  for (let i = 0; i < 2600; i++) { const x = azar() * W | 0, y = azar() * PISO_Y | 0; p(x, y, azar() < .5 ? '#e4b54f' : '#f6d27a'); }
  for (let i = 0; i < 14; i++) { const x = azar() * W | 0, y = 20 + azar() * 100 | 0, w = 6 + azar() * 22 | 0, h = 3 + azar() * 8 | 0; g.fillStyle = '#d9a5432a'; g.fillRect(x, y, w, h); }
  // zócalo verde con filo blanco (la pared de abajo, detrás del mostrador)
  r(0, 120, W, PISO_Y - 120, '#2f8f73'); r(0, 120, W, 2, '#f4efe1'); r(0, 122, W, 1, '#24705a');
  for (let i = 0; i < 500; i++) p(azar() * W | 0, 123 + azar() * 82 | 0, '#2a8268');
  // vigas del techo y zinc
  r(0, 0, W, 10, '#4a3324'); for (let x = 0; x < W; x += 24) { r(x, 0, 1, 10, '#36241a'); } r(0, 9, W, 1, '#2a1c13'); r(0, 10, W, 2, '#00000022');
  // alambre del que cuelgan cosas
  r(108, 14, 290, 1, '#5a5a5a');
  // ---- la puerta (hueco) con su marco azul y la verja abierta ----
  const P0 = PUERTA; g.clearRect(P0.x, P0.y, P0.w, P0.h);
  r(P0.x - 5, P0.y - 5, P0.w + 10, 5, '#2c6fb5'); r(P0.x - 5, P0.y, 5, P0.h, '#2c6fb5'); r(P0.x + P0.w, P0.y, 5, P0.h, '#2c6fb5');
  r(P0.x - 5, P0.y - 5, P0.w + 10, 1, '#5fa3e0'); r(P0.x - 4, P0.y, 1, P0.h, '#5fa3e0'); r(P0.x + P0.w + 4, P0.y, 1, P0.h, '#1d4f86');
  // verja de hierro plegada contra la pared, a la derecha de la puerta
  for (let i = 0; i < 3; i++) { const vx = P0.x + P0.w + 6 + i * 4; r(vx, P0.y + 4, 2, P0.h - 6, '#2a2a2e'); p(vx, P0.y + 4, '#5a5a62'); }
  r(P0.x + P0.w + 5, P0.y + 30, 12, 2, '#2a2a2e'); r(P0.x + P0.w + 5, P0.y + 120, 12, 2, '#2a2a2e');
  // ---- letrero grande del colmado (tabla pintada) ----
  r(138, 15, 122, 18, '#d72f2a'); r(138, 15, 122, 1, '#f06a5a'); r(138, 32, 122, 1, '#8a1d18'); r(140, 17, 118, 14, '#f4efe1');
  letras(g, 'COLMADO DON CHEPE', 166, 19, '#1d4f9c'); letras(g, 'TEL 809-555-1985 · DELIVERY', 145, 25, '#d72f2a');
  // cartulina: hoy no se fía
  r(292, 18, 58, 15, '#fff9e6'); r(292, 18, 58, 1, '#e8dfc6'); r(320, 16, 2, 3, '#c9362c');
  letras(g, 'HOY NO SE FIA', 295, 20, '#c9362c'); letras(g, 'MAÑANA SI', 303, 26, '#1d1d1d');
  // tubo de luz fluorescente
  r(196, 10, 70, 3, '#f4fbff'); r(194, 10, 2, 3, '#9aa0a6'); r(266, 10, 2, 3, '#9aa0a6');
  // ---- tramería de madera (los estantes se dibujan aparte con lo que haya en inventario) ----
  r(108, 40, 274, 82, '#6a4026'); for (let y = 40; y < 122; y += 3) r(108, y, 274, 1, '#633b22');
  r(104, 38, 4, 84, '#4e2e1a'); r(382, 38, 4, 84, '#4e2e1a'); r(104, 38, 282, 3, '#8a5a35');
  // ---- nevera de cervezas "RESIDENTE" ----
  const nx = 392, ny = 30; r(nx - 2, ny - 2, 64, 122, '#1d1d1d'); r(nx, ny, 60, 118, '#e9eef2'); r(nx, ny, 60, 14, '#2f6b2a'); r(nx, ny + 13, 60, 1, '#1e4a1b');
  r(nx + 4, ny + 3, 52, 8, '#f4f0e4'); r(nx + 4, ny + 3, 52, 1, '#ffffff'); letras(g, 'RESIDENTE', nx + 13, ny + 5, '#c4282a');
  r(nx + 3, ny + 17, 54, 98, '#0f2a24'); r(nx + 3, ny + 17, 54, 98, '#9fd6e8');
  for (let f = 0; f < 4; f++) { const sy = ny + 40 + f * 24; r(nx + 3, sy, 54, 2, '#c9ced6');
    for (let i = 0; i < 9; i++) empaque(g, nx + 5 + i * 6, sy, f === 3 ? (i % 2 ? 'colarial' : 'contri') : f === 2 ? (i < 5 ? 'morenita' : 'colarial') : 'residente'); }
  for (let i = 0; i < 6; i++) r(nx + 6 + i * 9, ny + 17, 2, 98, '#ffffff18'); // reflejo del cristal
  r(nx + 3, ny + 17, 54, 1, '#ffffff'); r(nx + 54, ny + 40, 2, 40, '#c9ced6'); // agarradera
  // ---- la Virgen de la Altagracia y el almanaque ----
  r(456, 26, 20, 26, '#8a5a35'); r(458, 28, 16, 22, '#2f5fb5'); r(462, 31, 8, 8, '#f1d7b0'); r(463, 32, 6, 2, '#3a2416'); r(460, 39, 12, 9, '#f4f0e4'); r(465, 28, 2, 2, '#f2c230');
  for (let i = 0; i < 5; i++) p(459 + i * 3, 29, '#f2c230');
  r(456, 58, 20, 26, '#f4efe1'); r(456, 58, 20, 6, '#d72f2a'); letras(g, 'OCT', 460, 59, '#ffffff'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r(458 + j * 4, 66 + i * 4, 2, 2, '#9a8f7a');
  // banderita dominicana
  r(458, 92, 1, 16, '#5a3a22'); r(459, 92, 14, 9, '#ffffff'); r(459, 92, 6, 4, '#1d3f9c'); r(466, 92, 7, 4, '#d72f2a'); r(459, 97, 6, 4, '#d72f2a'); r(466, 97, 7, 4, '#1d3f9c');
  // letrero de recargas
  // ---- cartulinas de precios sobre la tramería ----
  r(18, 12, 72, 9, '#fff9e6'); r(18, 12, 72, 1, '#e8dfc6'); letras(g, 'RECARGAS', 21, 14, '#2f8c3a'); letras(g, 'HIELO', 62, 14, '#1d6fb5');
  // ---- piso de mosaico criollo ----
  for (let y = PISO_Y; y < H; y += 12) for (let x = 0; x < W; x += 12) baldosa(g, x, y);
  r(0, PISO_Y, W, 1, '#5a3a22'); r(0, PISO_Y + 1, W, 3, '#00000030');
  // sombra del mostrador sobre el piso
  g.fillStyle = '#00000028'; g.fillRect(96, PISO_Y, W - 96, 6);
  return c;
}
function baldosa(g, x, y) {
  const r = (a, b, w, h, col) => rr(g, x + a, y + b, w, h, col);
  r(0, 0, 12, 12, '#e6d6b6'); r(0, 0, 12, 1, '#d6c4a2'); r(0, 0, 1, 12, '#d6c4a2');
  // cuartos de círculo rojos en las esquinas y una flor negra en el centro: el mosaico de la casa de la abuela
  r(1, 1, 3, 1, '#d2a07c'); r(1, 2, 2, 1, '#d2a07c'); r(1, 3, 1, 1, '#d2a07c');
  r(8, 1, 3, 1, '#d2a07c'); r(9, 2, 2, 1, '#d2a07c'); r(10, 3, 1, 1, '#d2a07c');
  r(1, 10, 3, 1, '#d2a07c'); r(1, 9, 2, 1, '#d2a07c'); r(1, 8, 1, 1, '#d2a07c');
  r(8, 10, 3, 1, '#d2a07c'); r(9, 9, 2, 1, '#d2a07c'); r(10, 8, 1, 1, '#d2a07c');
  r(5, 4, 2, 4, '#9fb59a'); r(4, 5, 4, 2, '#9fb59a'); r(5, 5, 2, 2, '#e9c87a');
}

// --- la tramería: se repinta cuando cambia el inventario (los huecos se notan) ---
const TRAMOS = [
  {y: 62, fila: [['nidito', 4], ['cuaquer', 3], ['aze', 4], ['papel', 4], ['clorito', 4], ['vela', 3], ['pila', 4], ['fosforo', 3], ['nidito', 3]]},
  {y: 86, fila: [['magui', 5], ['ranchito', 4], ['santomingo', 4], ['embajado', 3], ['princesita', 5], ['sodita', 4], ['lavandero', 2]]},
  {y: 110, fila: [['marinera', 3], ['victoriana', 5], ['goyita', 5], ['crisolito', 4], ['baldin', 4], ['burgal', 3], ['barcelito', 2], ['nasional', 4]]},
];
const ESTANTE_DE = {}; for (const id in PROD) if (PROD[id].estante) ESTANTE_DE[PROD[id].estante] = id;
function pintarTramos(stock) {
  const [c, g] = mk(W, H); const lugares = {};
  for (const t of TRAMOS) {
    rr(g, 106, t.y, 278, 3, '#9a6438'); rr(g, 106, t.y, 278, 1, '#c88a52'); rr(g, 106, t.y + 3, 278, 2, '#00000040');
    let x = 110;
    for (const [id, n] of t.fila) {
      const pid = ESTANTE_DE[id], s = pid ? stock[pid] : 99, lleno = pid ? Math.max(0, Math.min(n, Math.ceil(s / Math.max(1, PROD[pid].ini / n)))) : n;
      const x0 = x; for (let i = 0; i < n; i++) { if (i < lleno) empaque(g, x, t.y, id); x += DIM[MARCA[id].t][0] + 1; }
      lugares[id] = [x0, t.y - DIM[MARCA[id].t][1], x - x0, DIM[MARCA[id].t][1]]; x += 2;
    }
  }
  // cosas colgadas del alambre: salamis, platanitos y chicharrones en tiras, racimo de plátanos
  const g2 = g, r = (x, y, w, h, col) => rr(g2, x, y, w, h, col);
  for (let i = 0; i < 3; i++) { const sx = 112 + i * 7; r(sx + 2, 14, 1, 6, '#e8e2d0'); r(sx, 20, 5, 14 - i * 2, '#a8322f'); r(sx + 1, 21, 1, 10 - i * 2, '#c95a52'); r(sx, 20, 5, 1, '#e8e2d0'); r(sx + 1, 33 - i * 2, 3, 1, '#7a1f1d'); }
  const tiras = stock.picadera > 0 ? Math.min(4, Math.ceil(stock.picadera / 5)) : 0;
  for (let k = 0; k < 2; k++) { const px = 264 + k * 12; r(px + 4, 14, 1, 4, '#5a5a5a'); if (tiras > 0) empaque(g2, px, 31, k ? 'chicharron' : 'platanito'); if (tiras > 1) empaque(g2, px, 44, k ? 'chicharron' : 'platanito'); }
  // racimo de plátanos: verdes y maduros, menos plátanos si hay poco inventario
  r(386, 14, 1, 6, '#6a5a3a'); r(385, 18, 3, 26, '#7a6a3a');
  const n = Math.min(14, Math.ceil(stock.platano / 3));
  for (let i = 0; i < n; i++) { const fila = Math.floor(i / 2), ladoX = i % 2 ? 388 : 377, yy = 20 + fila * 4, mad = i % 3 === 2;
    r(ladoX, yy, 9, 3, mad ? '#e9c23a' : '#5f9a2f'); r(ladoX + (i % 2 ? 0 : 8), yy, 1, 3, mad ? '#3a2a1a' : '#3f6a1f'); r(ladoX + 1, yy, 6, 1, mad ? '#f6dc6a' : '#7cbf4a'); }
  return {c, lugares};
}

// --- cosas sobre el mostrador (cajones de granos, canasta de pan, huevos, balanza, tabla, frascos, galón, latón, libreta) ---
function pintarEncima(stock) {
  const [c, g] = mk(W, H), r = (x, y, w, h, col) => rr(g, x, y, w, h, col), p = (x, y, col) => rr(g, x, y, 1, 1, col), Y = MOSTR_Y;
  // ---- mostrador azul con tope de madera ----
  r(96, Y, W - 96, 7, '#a06a3c'); r(96, Y, W - 96, 1, '#d29a62'); r(96, Y + 6, W - 96, 1, '#6a4026');
  r(100, Y + 7, W - 100, PISO_Y - Y - 7, '#2c6fb5'); r(96, Y + 7, 4, PISO_Y - Y - 7, '#1d4f86');
  r(100, Y + 9, W - 100, 2, '#f2c230'); r(100, PISO_Y - 6, W - 100, 2, '#f2c230');
  for (let x = 104; x < W - 4; x += 62) { r(x, Y + 14, 56, 30, '#2a66a8'); r(x, Y + 14, 56, 1, '#1d4f86'); r(x, Y + 43, 56, 1, '#4a8ad0'); }
  // rótulo pintado en el mostrador
  r(170, Y + 18, 140, 21, '#f4efe1'); r(170, Y + 18, 140, 1, '#ffffff');
  letras(g, 'VIVERES · PICADERA · BEBIDAS', 182, Y + 22, '#d72f2a'); letras(g, 'SIEMPRE A LA ORDEN', 205, Y + 30, '#1d4f9c');
  r(330, Y + 18, 70, 21, '#2f6b2a'); r(333, Y + 21, 64, 15, '#f4f0e4'); letras(g, 'RESIDENTE', 347, Y + 23, '#c4282a'); letras(g, 'BIEN FRIA', 347, Y + 30, '#2f6b2a');
  // cajones de granos con su pala
  [['arroz', '#f5f0e1', '#d8d0bc'], ['habich', '#8e2a2a', '#6a1d1d'], ['azucar', '#d9b27a', '#b8905a']].forEach(([id, col, sh], i) => {
    const x = 156 + i * 15, lleno = Math.max(0, Math.min(1, stock[id] / PROD[id].ini));
    r(x, Y - 12, 14, 12, '#8a5a35'); r(x, Y - 12, 14, 1, '#b07a48'); r(x + 13, Y - 12, 1, 12, '#5e3a20');
    const gh = Math.round(1 + lleno * 5); r(x + 1, Y - 12 - gh + 2, 12, gh, col); for (let k = 0; k < 8; k++) p(x + 2 + (k * 5) % 11, Y - 12 - gh + 3 + (k % 2), sh);
    r(x + 2, Y - 7, 10, 5, '#f4efe1'); letras(g, id === 'habich' ? 'HAB' : id.slice(0, 3), x + 2, Y - 7, '#3a2416'); });
  r(185, Y - 22, 2, 10, '#9aa0a6'); r(183, Y - 23, 6, 3, '#c9ced6'); // pala
  // canasta de pan de agua
  const panes = Math.min(6, Math.ceil(stock.pan / 10));
  r(204, Y - 8, 22, 8, '#b5813f'); for (let x = 204; x < 226; x += 2) r(x, Y - 8, 1, 8, '#94662c'); r(204, Y - 9, 22, 1, '#d4a058');
  for (let i = 0; i < panes; i++) { const px = 205 + (i % 3) * 7, py = Y - 13 - Math.floor(i / 3) * 3; r(px, py, 7, 5, '#e3b06a'); r(px + 1, py, 5, 1, '#f2cf90'); r(px + 3, py + 1, 1, 3, '#c98d44'); }
  // cartones de huevos
  const hv = Math.min(2, Math.ceil(stock.huevo / 30));
  for (let k = 0; k < hv; k++) { const yy = Y - 4 - k * 5; r(229, yy, 16, 4, '#b9a77d'); for (let i = 0; i < 4; i++) { r(230 + i * 4, yy - 2, 3, 3, '#f2ead8'); p(230 + i * 4, yy - 2, '#ffffff'); } }
  // balanza roja con su plato y la esfera
  r(250, Y - 4, 26, 4, '#c4282a'); r(250, Y - 4, 26, 1, '#e8584a'); r(258, Y - 14, 10, 10, '#c4282a'); r(254, Y - 16, 18, 2, '#c9ced6'); r(252, Y - 17, 22, 1, '#e9eef2');
  r(257, Y - 29, 12, 13, '#c4282a'); r(259, Y - 27, 8, 9, '#f4efe1'); r(262, Y - 27, 2, 1, '#1d1d1d');
  // libreta del fiao con el lápiz, justo en el puesto de despacho
  r(290, Y - 3, 20, 3, '#f4efe1'); r(290, Y - 4, 20, 1, '#c4282a'); r(292, Y - 3, 16, 1, '#9fb8d8'); r(294, Y - 5, 13, 1, '#f2c230'); p(307, Y - 5, '#3a2416');
  // tabla con salami y queso, y el cuchillo
  r(322, Y - 3, 18, 3, '#b07a48'); r(322, Y - 3, 18, 1, '#d29a62');
  if (stock.salami > 0) { r(323, Y - 8, 10, 5, '#a8322f'); r(323, Y - 8, 10, 1, '#c95a52'); r(332, Y - 8, 2, 5, '#f2c9b8'); }
  if (stock.queso > 0) { r(333, Y - 7, 7, 4, '#f4ead0'); r(333, Y - 7, 7, 1, '#fffbe8'); r(339, Y - 7, 1, 4, '#d8c8a0'); }
  r(324, Y - 11, 9, 1, '#c9ced6'); r(333, Y - 11, 4, 1, '#3a2416');
  // frascos de dulces y chupetas
  for (let k = 0; k < 2; k++) { const fx = 343 + k * 9; r(fx, Y - 13, 8, 13, '#d9eef2'); r(fx, Y - 15, 8, 2, k ? '#c4282a' : '#2f6fc4'); r(fx + 1, Y - 13, 1, 12, '#ffffff');
    const cols = ['#e85d8a', '#f2c230', '#2f9e6f', '#7cc0ea', '#f08a3a']; for (let i = 0; i < 10; i++) p(fx + 2 + (i * 3) % 5, Y - 2 - Math.floor(i / 2) * 2, cols[(i + k) % 5]);
    if (!k) for (let i = 0; i < 3; i++) { r(fx + 2 + i * 2, Y - 21, 1, 6, '#f4f4f4'); r(fx + 1 + i * 2, Y - 23, 3, 3, cols[i]); } }
  // galón de aceite
  r(363, Y - 20, 14, 20, '#f0c43c'); r(363, Y - 20, 14, 2, '#f6dc7a'); r(364, Y - 16, 1, 14, '#fbe9a6'); r(376, Y - 20, 1, 20, '#c99a1f'); r(367, Y - 23, 6, 3, '#1c5fa8'); r(364, Y - 12, 12, 6, '#1c5fa8'); letras(g, 'AC', 366, Y - 12, '#ffffff');
  // latón de pasta de tomate y su cuchara
  r(380, Y - 14, 12, 14, '#c42a25'); r(380, Y - 15, 12, 2, '#c9ced6'); r(380, Y - 9, 12, 5, '#2f8c3a'); r(381, Y - 14, 1, 13, '#e05a50'); r(387, Y - 22, 1, 9, '#c9ced6');
  // tarro grande de leche Nidito
  r(395, Y - 16, 14, 16, '#f1c232'); r(395, Y - 18, 14, 3, '#c9ced6'); r(395, Y - 11, 14, 6, '#1d4f9c'); r(400, Y - 10, 4, 3, '#ffffff'); r(396, Y - 16, 1, 15, '#f8dc7a');
  // celular para las recargas, cigarrillos sueltos y fósforos
  r(412, Y - 7, 5, 7, '#1d1d1d'); r(413, Y - 6, 3, 4, '#7cc0ea'); empaque(g, 419, Y, 'nasional'); empaque(g, 425, Y, 'fosforo');
  // cooler del hielo detrás del mostrador (se ve la tapa)
  r(432, Y - 10, 34, 10, '#f4f4f4'); r(432, Y - 11, 34, 2, '#1d6fb5'); letras(g, 'HIELO', 440, Y - 7, '#1d6fb5');
  // la reja de hierro a los lados del mostrador
  for (const [a, b] of [[100, 132]]) { r(a, 104, b - a, 2, '#2a2a2e'); for (let x = a + 2; x < b; x += 5) { r(x, 106, 1, Y - 106, '#2a2a2e'); p(x, 106, '#55555c'); } r(a, 124, b - a, 1, '#2a2a2e'); }
  return c;
}

// --- la calle vista por la puerta: casas de colores, cables enredados, poste, palma ---
function pintarCalle(noche, t, gente, lluvia) {
  const P0 = PUERTA, g = ctx, r = (x, y, w, h, col) => rr(g, x, y, w, h, col);
  g.save(); g.beginPath(); g.rect(P0.x, P0.y, P0.w, P0.h); g.clip();
  const cielo = noche ? ['#0f1838', '#1c2a58'] : ['#6fc3ef', '#b6e3f7'];
  r(P0.x, P0.y, P0.w, 70, cielo[0]); r(P0.x, P0.y + 40, P0.w, 30, cielo[1]);
  if (noche) for (let i = 0; i < 8; i++) r(P0.x + (i * 23) % P0.w, P0.y + 4 + (i * 11) % 34, 1, 1, '#ffffffaa');
  else { r(P0.x + 8, P0.y + 10, 14, 4, '#ffffff'); r(P0.x + 11, P0.y + 8, 8, 2, '#ffffff'); r(P0.x + 46, P0.y + 22, 16, 4, '#ffffffcc'); }
  // casas
  const ca = [[P0.x - 4, 70, 40, noche ? '#5a2f4a' : '#e9739a'], [P0.x + 34, 62, 46, noche ? '#1f4a48' : '#3fb8a8']];
  for (const [x, y, w, col] of ca) { r(x, P0.y + y, w, 140 - y, col); r(x - 2, P0.y + y - 3, w + 4, 4, noche ? '#3a3a40' : '#9aa0a6'); // techo de zinc
    for (let wx = x + 5; wx < x + w - 8; wx += 16) { r(wx, P0.y + y + 14, 9, 13, noche ? '#f2c96a' : '#6a4a2a'); if (!noche) for (let yy = 0; yy < 13; yy += 2) r(wx, P0.y + y + 14 + yy, 9, 1, '#8a6a42'); } // persianas
    r(x + w / 2 - 5, P0.y + y + 40, 10, 100 - y, noche ? '#2a1d17' : '#7a4a2a'); }
  // poste de luz con transformador y cables enredados
  r(P0.x + 64, P0.y + 6, 3, 140, '#8a8072'); r(P0.x + 56, P0.y + 14, 18, 2, '#5a5248'); r(P0.x + 58, P0.y + 18, 7, 9, '#7a8088');
  g.strokeStyle = '#1d1d1d'; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(P0.x - 2, P0.y + 8 + i * 5); g.quadraticCurveTo(P0.x + 34, P0.y + 26 + i * 6 + (i % 3) * 4, P0.x + 65, P0.y + 15 + i * 2); g.stroke(); }
  // palma
  r(P0.x + 6, P0.y + 30, 3, 50, '#8a6a42'); for (const [dx, dy, w] of [[-10, 0, 12], [2, -2, 13], [-7, -4, 9], [3, 3, 10], [-12, 4, 8]]) r(P0.x + 7 + dx, P0.y + 28 + dy, w, 2, noche ? '#1f3a24' : '#3f8a3a');
  if (noche) { const lg = g.createRadialGradient(P0.x + 60, P0.y + 20, 1, P0.x + 60, P0.y + 20, 40); lg.addColorStop(0, '#ffd88a99'); lg.addColorStop(1, '#ffd88a00'); g.fillStyle = lg; g.fillRect(P0.x, P0.y, P0.w, P0.h); r(P0.x + 58, P0.y + 19, 4, 2, '#fff2c0'); }
  // acera y calle
  r(P0.x, P0.y + 140, P0.w, 12, noche ? '#5a5a5e' : '#bdb6aa'); r(P0.x, P0.y + 140, P0.w, 1, '#e8e2d6'); r(P0.x, P0.y + 152, P0.w, 27, noche ? '#2a2a30' : '#5a5a60');
  for (let x = P0.x + ((t * 0) | 0); x < P0.x + P0.w; x += 14) r(x, P0.y + 165, 7, 1, '#e8d27a');
  for (const q of gente) { if (q.moto) { r(q.x - 9, P0.y + 166, 18, 5, q.color); r(q.x - 10, P0.y + 170, 5, 5, '#1d1d1d'); r(q.x + 5, P0.y + 170, 5, 5, '#1d1d1d'); r(q.x + (q.d > 0 ? 7 : -9), P0.y + 163, 3, 2, '#c9ced6'); }
    const sp = q.sp.cuadro(q.d > 0 ? 'lado' : 'izq', Math.floor(t * 7) % 4); g.drawImage(sp, Math.round(q.x) - 14, P0.y + (q.moto ? 124 : 132)); }
  if (lluvia) { g.fillStyle = '#cfe6ffaa'; for (let i = 0; i < 40; i++) g.fillRect(P0.x + ((i * 13 + t * 60) % P0.w), P0.y + ((i * 29 + t * 220) % P0.h), 1, 4); }
  g.restore();
}

// --- iconos de productos para el panel (16×16, se escalan pixelados) ---
const ICONOS = {};
function icono(id) {
  if (ICONOS[id]) return ICONOS[id];
  const [c, g] = mk(18, 22), r = (x, y, w, h, col) => rr(g, x, y, w, h, col), p = PROD[id];
  if (p.estante) { const m = MARCA[p.estante], [w, h] = DIM[m.t]; empaque(g, Math.round((18 - w) / 2), 20, p.estante); }
  else switch (id) {
    case 'pan': r(3, 10, 12, 7, '#e3b06a'); r(4, 10, 10, 2, '#f2cf90'); r(8, 11, 1, 5, '#c98d44'); break;
    case 'huevo': r(5, 7, 8, 11, '#f2ead8'); r(6, 6, 6, 1, '#f2ead8'); r(6, 8, 2, 3, '#ffffff'); break;
    case 'salami': r(2, 8, 13, 9, '#a8322f'); r(3, 9, 9, 1, '#c95a52'); r(14, 8, 2, 9, '#f2c9b8'); r(1, 11, 1, 3, '#e8e2d0'); break;
    case 'queso': r(3, 9, 12, 8, '#f4ead0'); r(3, 9, 12, 2, '#fffbe8'); r(14, 9, 1, 8, '#d8c8a0'); break;
    case 'platano': r(2, 9, 14, 4, '#5f9a2f'); r(3, 9, 12, 1, '#7cbf4a'); r(2, 13, 14, 4, '#e9c23a'); r(3, 13, 12, 1, '#f6dc6a'); break;
    case 'arroz': case 'habich': case 'azucar': { const col = id === 'arroz' ? '#f5f0e1' : id === 'habich' ? '#8e2a2a' : '#d9b27a'; r(2, 8, 14, 11, '#f4f4f4cc'); r(3, 10, 12, 9, col); r(7, 6, 4, 3, '#dadada'); break; }
    case 'aceite': r(4, 4, 10, 15, '#f0c43c'); r(6, 2, 6, 2, '#1c5fa8'); r(4, 10, 10, 4, '#1c5fa8'); r(5, 4, 1, 14, '#fbe9a6'); break;
    case 'pastat': r(3, 6, 12, 12, '#c42a25'); r(3, 5, 12, 2, '#c9ced6'); r(3, 11, 12, 4, '#2f8c3a'); break;
    case 'leche': r(3, 6, 12, 12, '#f1c232'); r(3, 4, 12, 3, '#c9ced6'); r(3, 10, 12, 5, '#1d4f9c'); r(7, 11, 4, 2, '#ffffff'); break;
    case 'dulce': r(4, 9, 10, 6, '#e85d8a'); r(2, 11, 2, 2, '#f4f4f4'); r(14, 11, 2, 2, '#f4f4f4'); r(6, 10, 3, 2, '#ffb0c8'); break;
    case 'refresco': empaque(g, 6, 20, 'colarial'); break;
    case 'malta': empaque(g, 6, 20, 'morenita'); break;
    case 'cerveza': empaque(g, 6, 20, 'residente'); r(5, 6, 1, 1, '#ffffff'); r(12, 10, 1, 1, '#ffffff'); break;
    case 'hielo': r(3, 6, 12, 13, '#d8f0fa'); r(4, 7, 4, 4, '#ffffff'); r(9, 11, 4, 4, '#bfe6f7'); r(7, 4, 4, 3, '#cfe6ff'); break;
    case 'cigarro': empaque(g, 6, 18, 'nasional'); break;
    case 'recarga': r(5, 3, 8, 15, '#1d1d1d'); r(6, 5, 6, 9, '#7cc0ea'); r(8, 15, 2, 1, '#666'); r(7, 7, 4, 1, '#ffffff'); break;
  }
  contorno(c); ICONOS[id] = c.toDataURL(); return ICONOS[id];
}
