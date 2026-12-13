// ===================== BACHATA de la radio — sintetizada en el navegador (sin archivos ni derechos) =====================
// Requinto en terceras, segunda guitarra arpegiada, bajo sincopado, güira y bongó haciendo el martillo.
const Bachata = (() => {
  let ac = null, sal = null, on = false, reloj = null, tSig = 0, paso = 0, compas = 0, vol = .55, frase = [];
  const cache = new Map(), BPM = 128, DIEZ = 60 / BPM / 4; // duración de una semicorchea
  const f = n => 440 * Math.pow(2, (n - 69) / 12);       // número MIDI → Hz
  // cuerda pulsada (Karplus-Strong) precalculada y guardada por nota
  function cuerda(midi, dur, brillo, decae) {
    const k = midi + '|' + brillo; if (cache.has(k)) return cache.get(k);
    const sr = ac.sampleRate, n = Math.floor(sr * dur), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    const N = Math.max(2, Math.round(sr / f(midi))), anillo = new Float32Array(N);
    for (let i = 0; i < N; i++) anillo[i] = (Math.random() * 2 - 1) * (1 - brillo * .4) + (i < N / 2 ? brillo * .4 : -brillo * .4);
    let j = 0; for (let i = 0; i < n; i++) { const a = anillo[j], s = anillo[(j + 1) % N]; d[i] = a; anillo[j] = decae * (a * .5 + s * .5); j = (j + 1) % N; }
    for (let i = 0; i < 64 && i < n; i++) d[i] *= i / 64;
    cache.set(k, b); return b;
  }
  function tocar(buf, t, g, pan = 0) { const s = ac.createBufferSource(), v = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    s.buffer = buf; v.gain.value = g; s.connect(v); if (p) { p.pan.value = pan; v.connect(p).connect(sal); } else v.connect(sal); s.start(t); }
  let ruido = null;
  function guira(t, fuerte) { if (!ruido) { const n = ac.sampleRate * .2; ruido = ac.createBuffer(1, n, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = ruido; hp.type = 'highpass'; hp.frequency.value = 6500;
    v.gain.setValueAtTime(fuerte ? .16 : .07, t); v.gain.exponentialRampToValueAtTime(.001, t + (fuerte ? .09 : .045)); s.connect(hp).connect(v).connect(sal); s.start(t); s.stop(t + .12); }
  function bongo(t, alto, g) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sine'; const f0 = alto ? 420 : 300;
    o.frequency.setValueAtTime(f0 * 1.5, t); o.frequency.exponentialRampToValueAtTime(f0, t + .03); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + .14);
    o.connect(v).connect(sal); o.start(t); o.stop(t + .16); }
  // progresiones típicas en la menor: i – iv – V7 – i  y  i – VII – VI – V7
  const AC = {Am: [57, 60, 64], Dm: [62, 65, 69], E7: [64, 68, 71, 62], G: [55, 59, 62], F: [53, 57, 60], C: [60, 64, 67]};
  const PROG = [['Am', 'Dm', 'E7', 'Am'], ['Am', 'G', 'F', 'E7'], ['Am', 'Dm', 'G', 'C'], ['F', 'E7', 'Am', 'Am']];
  const ESCALA = [69, 71, 72, 74, 76, 77, 80, 81, 83, 84, 86, 88];   // la menor armónica, registro del requinto
  let prog = PROG[0];
  function nuevaFrase(acorde) {   // el requinto: adornos rápidos que caen en una nota del acorde
    const notas = AC[acorde].map(n => n + 12), r = Math.random(), out = [];
    const ritmos = [[0, 2, 3, 4, 6, 8, 10, 11, 12, 14], [0, 3, 6, 8, 10, 12], [2, 3, 4, 5, 6, 8], [0, 1, 2, 3, 4, 8, 12], []];
    const rit = ritmos[Math.floor(r * ritmos.length)];
    let i = ESCALA.indexOf(ESCALA.reduce((a, b) => Math.abs(b - notas[0] - 12) < Math.abs(a - notas[0] - 12) ? b : a));
    for (const p of rit) { i = Math.max(0, Math.min(ESCALA.length - 1, i + (Math.random() < .55 ? -1 : 1) * (Math.random() < .8 ? 1 : 2))); out.push([p, ESCALA[i]]); }
    if (out.length) out[out.length - 1][1] = notas[Math.floor(Math.random() * notas.length)] + 12;
    return out;
  }
  function programar() {
    while (tSig < ac.currentTime + .15) {
      const t = tSig, s = paso % 16, ac0 = prog[compas % 4], tonos = AC[ac0];
      if (s === 0) { frase = nuevaFrase(ac0); if (compas % 4 === 0 && Math.random() < .5) prog = PROG[Math.floor(Math.random() * PROG.length)]; }
      // bajo: 1, la "y" del 2, 3 y 4 (síncopa de bachata)
      const raiz = tonos[0] - 24; if (s === 0 || s === 6) tocar(cuerda(raiz, 1.2, .1, .998), t, .55, -.1); if (s === 8) tocar(cuerda(raiz + 7, 1, .1, .998), t, .45, -.1); if (s === 12) tocar(cuerda(raiz + 12, 1, .1, .997), t, .4, -.1);
      // segunda guitarra: arpegio en corcheas
      if (s % 2 === 0) { const n = tonos[(s / 2) % tonos.length]; tocar(cuerda(n, .9, .35, .994), t, .16, -.35); }
      if (s === 14) tonos.forEach((n, k) => tocar(cuerda(n + 12, .7, .4, .993), t + k * .012, .07, -.35));
      // requinto en terceras
      for (const [p, n] of frase) if (p === s) { tocar(cuerda(n, 1.1, .7, .996), t, .2, .3); if (Math.random() < .7) tocar(cuerda(n - 4 + (Math.random() < .5 ? 1 : 0), 1, .7, .996), t + .004, .12, .35); }
      // güira: chi-ki-chi en corcheas, acento en cada tiempo
      if (s % 2 === 0) guira(t, s % 4 === 0); else if (s % 4 === 3) guira(t, false);
      // bongó: martillo
      if (s % 2 === 0) bongo(t, s % 4 === 2, s % 4 === 2 ? .12 : .08); if (s === 7 || s === 15) bongo(t, true, .1);
      tSig += DIEZ * (s % 2 ? .92 : 1.08); paso++; if (paso % 16 === 0) compas++;   // un poquito de swing
    }
  }
  return {
    get on() { return on; },
    prender() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
        if (!sal) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; sal = ac.createGain(); sal.gain.value = vol; sal.connect(lp).connect(ac.destination); }
        on = true; tSig = ac.currentTime + .05; paso = 0; compas = 0; clearInterval(reloj); reloj = setInterval(programar, 30); } catch (e) { on = false; } },
    apagar() { on = false; clearInterval(reloj); },
    volumen(v) { vol = v; if (sal) sal.gain.setTargetAtTime(v, ac.currentTime, .3); },
  };
})();
