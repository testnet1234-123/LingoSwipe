/* rivalword.online · herramientas gratis: voz, test, tablas para imprimir y compartir.
   Todo pasa en el navegador: sin cookies, sin cuentas y sin peticiones a terceros. */
(function (raiz) {
  'use strict';

  const TEXTOS = {
    es: {
      oir: 'Escuchar', empezar: 'Empezar', sigue: 'Siguiente', otra: 'Otra vez', comparte: 'Compartir', copiado: 'Copiado',
      paso: (a, n) => `Pregunta ${a} de ${n}`, aciertos: (a) => (a === 1 ? '1 acierto' : `${a} aciertos`), total: (a, n) => `${a} de ${n}`,
      notas: ['Buen comienzo. Repasa la tabla y vuelve a probar.', 'Vas muy bien: te faltan unas pocas.', '¡Pleno! Te las sabes todas.'],
      repasa: 'Para repasar', reto: (a, n, t) => `He acertado ${a} de ${n} en «${t}». ¿Cuántas aciertas tú?`, era: 'Era', cita: (s) => `«${s}»`,
    },
    en: {
      oir: 'Listen', empezar: 'Start', sigue: 'Next', otra: 'Play again', comparte: 'Share', copiado: 'Copied',
      paso: (a, n) => `Question ${a} of ${n}`, aciertos: (a) => `${a} right`, total: (a, n) => `${a} out of ${n}`,
      notas: ['Good start. Have another look at the table and try again.', 'Very good: just a few left.', 'Full marks! You know them all.'],
      repasa: 'To review', reto: (a, n, t) => `I got ${a} out of ${n} in “${t}”. How many can you get?`, era: 'It was', cita: (s) => `“${s}”`,
    },
    de: {
      oir: 'Anhören', empezar: 'Los geht’s', sigue: 'Weiter', otra: 'Noch einmal', comparte: 'Teilen', copiado: 'Kopiert',
      paso: (a, n) => `Frage ${a} von ${n}`, aciertos: (a) => `${a} richtig`, total: (a, n) => `${a} von ${n}`,
      notas: ['Guter Anfang. Schau dir die Tabelle noch einmal an und versuch es erneut.', 'Sehr gut: Es fehlen nur noch ein paar.', 'Volle Punktzahl! Du kannst sie alle.'],
      repasa: 'Zum Wiederholen', reto: (a, n, t) => `Ich habe ${a} von ${n} bei „${t}“ geschafft. Und du?`, era: 'Richtig war', cita: (s) => `„${s}“`,
    },
    fr: {
      oir: 'Écouter', empezar: 'Commencer', sigue: 'Suivant', otra: 'Recommencer', comparte: 'Partager', copiado: 'Copié',
      paso: (a, n) => `Question ${a} sur ${n}`, aciertos: (a) => (a > 1 ? `${a} bonnes réponses` : `${a} bonne réponse`), total: (a, n) => `${a} sur ${n}`,
      notas: ['Bon début. Revois le tableau et réessaie.', 'Très bien : il t’en manque quelques-uns.', 'Sans faute ! Tu les connais tous.'],
      repasa: 'À revoir', reto: (a, n, t) => `J’ai eu ${a} sur ${n} à « ${t} ». Et toi ?`, era: 'C’était', cita: (s) => `« ${s} »`,
    },
    bg: {
      oir: 'Чуй', empezar: 'Започни', sigue: 'Напред', otra: 'Още веднъж', comparte: 'Сподели', copiado: 'Копирано',
      paso: (a, n) => `Въпрос ${a} от ${n}`, aciertos: (a) => (a === 1 ? '1 верен' : `${a} верни`), total: (a, n) => `${a} от ${n}`,
      notas: ['Добро начало. Погледни таблицата и опитай пак.', 'Много добре: остават ти само няколко.', 'Пълен резултат! Знаеш ги всички.'],
      repasa: 'За преговор', reto: (a, n, t) => `Познах ${a} от ${n} в „${t}“. А ти?`, era: 'Верният отговор е', cita: (s) => `„${s}“`,
    },
  };

  /* ── Lógica sin pantalla ─────────────────────────────────────────── */

  /** Azar con semilla: la misma da siempre la misma partida, así dos personas juegan con las mismas palabras. */
  function azar(semilla) {
    let a = semilla >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function baraja(lista, r) {
    const l = lista.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  /** `mazo`: [[palabra, lectura, significado, nota?]…]. `modo`: ida (palabra → significado), vuelta o mixta. */
  function preguntas(mazo, n, r, modo, fijas) {
    let orden = [];
    while (orden.length < n) orden = orden.concat(baraja(mazo, r));
    return orden.slice(0, n).map((c, i) => {
      if (fijas) return { texto: c[0], lectura: c[1], opciones: fijas, bien: fijas.indexOf(c[2]), nota: c[3] || '', ficha: c, ida: true, junto: `${c[2]} ${c[0]}` };
      const ida = modo !== 'vuelta' && !(modo === 'mixta' && i % 2 === 1), de = ida ? 0 : 2, a = ida ? 2 : 0;
      const otras = [];
      for (const x of baraja(mazo, r)) if (otras.length < 3 && x[a] !== c[a] && x[de] !== c[de] && !otras.includes(x[a])) otras.push(x[a]);
      const opciones = baraja([c[a], ...otras], r);
      return { texto: c[de], lectura: ida ? c[1] : '', opciones, bien: opciones.indexOf(c[a]), nota: c[3] || '', ficha: c, ida };
    });
  }

  raiz.RivalWord = { azar, baraja, preguntas };
  if (typeof document === 'undefined') return;

  /* ── Piezas de pantalla ──────────────────────────────────────────── */

  const lengua = document.documentElement.lang.slice(0, 2), T = TEXTOS[lengua] || TEXTOS.en;
  const uno = (s, d) => (d || document).querySelector(s), todos = (s, d) => [...(d || document).querySelectorAll(s)];
  function h(etiqueta, atributos, ...hijos) {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributos || {})) {
      if (k === 'al') e.addEventListener('click', v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v);
    }
    e.append(...hijos.flat().filter((x) => x != null && x !== ''));
    return e;
  }

  /* ── Voz del sistema ─────────────────────────────────────────────── */

  const sinte = raiz.speechSynthesis, ROBOTS = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)/;
  const COMPLETO = { es: 'es-ES', en: 'en-US', de: 'de-DE', fr: 'fr-FR', bg: 'bg-BG', ja: 'ja-JP', zh: 'zh-CN' };
  let voces = [];
  function vozDe(id) {
    const v = voces.filter((x) => x.lang.replace('_', '-').toLowerCase().startsWith(id) && !ROBOTS.test(x.name));
    return v.find((x) => x.lang.replace('_', '-') === COMPLETO[id]) || v[0];
  }
  function habla(texto, id) {
    if (!sinte) return;
    sinte.cancel();
    const u = new SpeechSynthesisUtterance(texto), v = vozDe(id);
    u.lang = v ? v.lang : COMPLETO[id] || id; if (v) u.voice = v; u.rate = 0.85;
    sinte.speak(u);
  }
  function revisaVoces() {
    voces = sinte ? sinte.getVoices() : [];
    const id = uno('main').dataset.voz;
    if (id) document.body.classList.toggle('sin-voz', !vozDe(id));
  }
  if (sinte) { voces = sinte.getVoices(); if (sinte.addEventListener) sinte.addEventListener('voiceschanged', revisaVoces); }
  setTimeout(revisaVoces, 1500);
  const botonVoz = (texto, id) => h('button', { class: 'voz', type: 'button', 'aria-label': `${T.oir}: ${texto}`, al: () => habla(texto, id) });

  /* ── Compartir ───────────────────────────────────────────────────── */

  async function comparte(texto, url, boton) {
    const direccion = url || location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({ text: texto, url: direccion }); } catch (e) { /* lo ha cancelado */ } return; }
    try { await navigator.clipboard.writeText(`${texto} ${direccion}`); } catch (e) { raiz.prompt('', `${texto} ${direccion}`); return; }
    if (boton) { const antes = boton.textContent; boton.textContent = T.copiado; setTimeout(() => { boton.textContent = antes; }, 1600); }
  }

  /* ── Una partida: preguntas de cuatro opciones, con o sin reloj ──── */

  function partida(caja, op) {
    let i = 0, aciertos = 0, acabada = false, quedan = op.segundos || 0, reloj;
    const fallos = [], lista = op.preguntas;
    const paso = h('span', { class: 'juego-paso' }), marcador = h('span', { class: 'juego-marca' }), barra = h('i'), hueco = h('div', { class: 'juego-hueco' }), aviso = h('p', { class: 'juego-aviso', 'aria-live': 'polite' }), pie = h('div', { class: 'juego-pie' });
    caja.replaceChildren(h('div', { class: 'juego-alto' }, paso, marcador), h('div', { class: 'barra' }, barra), hueco, aviso, pie);

    function acaba() {
      if (acabada) return;
      acabada = true; clearInterval(reloj); document.removeEventListener('keydown', teclas);
      op.alAcabar({ aciertos, vistas: i, fallos });
    }
    function pinta() {
      if (acabada) return;
      if (i >= lista.length) { acaba(); return; }
      const p = lista[i];
      if (!op.segundos) { paso.textContent = T.paso(i + 1, lista.length); barra.style.width = `${(i / lista.length) * 100}%`; }
      marcador.textContent = T.aciertos(aciertos); aviso.textContent = ''; pie.replaceChildren();
      const largo = [...p.texto].length;
      const naipe = h('div', { class: 'naipe' }, h('p', { class: 'naipe-palabra', lang: p.ida ? op.idioma : lengua, style: `--n:${Math.max(6, largo)}` }, p.texto), p.lectura ? h('p', { class: 'naipe-lectura' }, p.lectura) : '');
      if (p.ida && !op.segundos) naipe.append(botonVoz(p.texto, op.idioma));
      hueco.replaceChildren(naipe, h('div', { class: op.fijas ? 'opciones opciones-tres' : 'opciones' }, p.opciones.map((o, k) =>
        h('button', { class: `opcion${op.fijas ? ` opcion-${o}` : ''}`, type: 'button', lang: p.ida && !op.fijas ? lengua : op.idioma, al: () => responde(k) }, op.fijas ? '' : h('b', { 'aria-hidden': 'true' }, 'ABCD'[k]), h('span', {}, o)))));
    }
    function responde(k) {
      const p = lista[i], botones = todos('.opcion', hueco);
      if (acabada || botones[0].disabled) return;
      const bien = k === p.bien;
      botones.forEach((b, j) => { b.disabled = true; b.classList.add(j === p.bien ? 'bien' : j === k ? 'mal' : 'resto'); });
      if (bien) aciertos++; else fallos.push(p.ficha);
      marcador.textContent = T.aciertos(aciertos);
      if (op.alResponder) op.alResponder(bien);
      if (!op.segundos && p.ida) habla(p.junto || p.texto, op.idioma);
      i++;
      if (op.segundos) { setTimeout(pinta, bien ? 260 : 1100); return; }
      aviso.textContent = [bien ? (p.junto ? `${p.junto}.` : '') : `${T.era} ${T.cita(p.junto || p.opciones[p.bien])}.`, p.nota].filter(Boolean).join(' ');
      if (bien && !p.nota) { setTimeout(pinta, p.junto ? 1100 : 800); return; }
      const sigue = h('button', { class: 'button', type: 'button', al: pinta }, T.sigue);
      pie.append(sigue); sigue.focus({ preventScroll: true }); sigue.scrollIntoView({ block: 'nearest' });
    }
    function teclas(e) { const k = '1234'.indexOf(e.key); if (k >= 0 && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && k < (lista[i] || { opciones: [] }).opciones.length) responde(k); }
    document.addEventListener('keydown', teclas);
    if (op.segundos) {
      const fin = Date.now() + quedan * 1000;
      const tic = () => { quedan = Math.max(0, fin - Date.now()); paso.textContent = `${Math.ceil(quedan / 1000)} s`; barra.style.width = `${(quedan / op.segundos) / 10}%`; if (!quedan) acaba(); };
      tic(); reloj = setInterval(tic, 200);
    }
    pinta();
  }

  /** El test de una página: diez preguntas sacadas de su propia tabla. */
  function test(caja) {
    const datos = JSON.parse(uno('script[type="application/json"]', caja).textContent), titulo = caja.dataset.titulo;
    const zona = h('div', { class: 'juego' });
    caja.append(zona);
    const juntos = () => datos.mazos.filter((m, i) => !i || uno(`[data-mazo="${i}"]`, caja).checked).flatMap((m) => m.fichas);
    function portada() {
      const extras = datos.mazos.slice(1).map((m, i) => h('label', { class: 'casilla' }, h('input', { type: 'checkbox', 'data-mazo': i + 1 }), m.nombre));
      zona.replaceChildren(h('div', { class: 'juego-portada' }, extras.length ? h('div', { class: 'casillas' }, extras) : '', h('button', { class: 'button', type: 'button', al: juega }, T.empezar)));
    }
    let elegidas = null;
    function juega() {
      if (!elegidas || uno('.casilla', zona)) elegidas = juntos();
      const n = Math.min(datos.n || 10, elegidas.length), r = azar(Date.now() % 4294967296);
      partida(zona, { idioma: datos.idioma, fijas: datos.fijas, preguntas: preguntas(elegidas, n, r, datos.modo || 'mixta', datos.fijas), alAcabar: fin });
      zona.scrollIntoView({ block: 'start' });
    }
    function fin({ aciertos, vistas, fallos }) {
      const nota = aciertos === vistas ? T.notas[2] : aciertos >= vistas * 0.6 ? T.notas[1] : T.notas[0];
      const boton = h('button', { class: 'button boton-claro', type: 'button', al: () => comparte(T.reto(aciertos, vistas, titulo), '', boton) }, T.comparte);
      zona.replaceChildren(h('div', { class: 'naipe' }, h('p', { class: 'naipe-palabra', style: '--n:7' }, T.total(aciertos, vistas)), h('p', { class: 'naipe-lectura' }, nota)),
        fallos.length ? h('div', { class: 'fallos' }, h('h3', {}, T.repasa), h('ul', {}, fallos.map((f) => h('li', {}, h('b', { lang: datos.idioma }, datos.fijas ? `${f[2]} ${f[0]}` : f[0]), ` · ${datos.fijas ? f[1] : f[2]}`)))) : '',
        h('div', { class: 'acciones' }, h('button', { class: 'button', type: 'button', al: juega }, T.otra), boton));
    }
    portada();
  }

  Object.assign(raiz.RivalWord, { h, uno, todos, habla, vozDe, botonVoz, comparte, partida, lengua, T });

  /* ── Arranque ────────────────────────────────────────────────────── */

  todos('[data-test]').forEach(test);
  document.addEventListener('click', (e) => {
    const di = e.target.closest('[data-di]');
    if (di) { habla(di.dataset.di, di.dataset.id || uno('main').dataset.voz); di.classList.add('vista'); return; }
    const oculta = e.target.closest('[data-oculta]');
    if (oculta) {
      const si = document.body.classList.toggle('sin-lectura');
      todos('.vista').forEach((x) => x.classList.remove('vista'));
      oculta.setAttribute('aria-pressed', si); oculta.textContent = si ? oculta.dataset.ver : oculta.dataset.oculta;
      return;
    }
    const papel = e.target.closest('[data-imprime]');
    if (papel) {
      document.body.classList.toggle('hoja-vacia', papel.dataset.imprime === 'vacia');
      raiz.addEventListener('afterprint', () => document.body.classList.remove('hoja-vacia'), { once: true });
      raiz.print();
    }
  });
  if (raiz.self !== raiz.top) {  // dentro de la web de otra persona: solo la herramienta, y los enlaces se abren fuera del marco
    document.documentElement.classList.add('incrustada');
    document.querySelectorAll('a[href]:not([href^="#"])').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
  }
}(typeof window !== 'undefined' ? window : globalThis));
