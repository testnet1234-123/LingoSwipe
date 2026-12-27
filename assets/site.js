/* rivalword.online · portada: la demo de la app (cuatro tarjetas y un miniexamen), el menú y la barra de descarga.
   Todo pasa en el navegador: no se guarda ni se envía nada. */
(function () {
  'use strict';
  const uno = (s, d) => (d || document).querySelector(s), todos = (s, d) => [...(d || document).querySelectorAll(s)];

  /* ── Menú, Android y barra de descarga ───────────────────────────── */

  const menu = uno('#menu');
  if (menu && menu.hidePopover) menu.addEventListener('click', (ev) => { if (ev.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });

  if (/Android/i.test(navigator.userAgent)) uno('.solo-android').hidden = false;

  // La barra sale cuando el botón de arriba deja de verse, y se quita al llegar a otro botón de descarga.
  const barra = uno('#barra');
  if (barra && 'IntersectionObserver' in window) {
    const visibles = new Set(), alto = uno('.hero-store');
    const mira = new IntersectionObserver((cambios) => {
      cambios.forEach((c) => (c.isIntersecting ? visibles.add(c.target) : visibles.delete(c.target)));
      const fuera = visibles.size === 0 && alto.getBoundingClientRect().bottom < 0;
      barra.classList.toggle('vista', fuera);
      barra.inert = !fuera;
    });
    [alto, uno('.cierre .button'), uno('.pie-marca .button'), uno('#demo')].forEach((x) => mira.observe(x));
  }

  /* ── Demo ────────────────────────────────────────────────────────── */

  const demo = uno('#demo');
  if (!demo) return;
  const D = JSON.parse(uno('#demo-datos').textContent), T = D.textos, CUANTAS = 4;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let idioma = uno('.chips [aria-pressed="true"]').dataset.lengua, mazo = [], i = 0, vuelta = false, ocupada = false, primera = true;

  function h(etiqueta, atributos, ...hijos) {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributos || {})) {
      if (k === 'al') e.addEventListener('click', v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v);
    }
    e.append(...hijos.filter((x) => x != null));
    return e;
  }
  const pon = (s, n) => s.replace('{n}', n).replace('{t}', CUANTAS);
  function baraja(lista) {
    const a = [...lista];
    for (let n = a.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [a[n], a[m]] = [a[m], a[n]]; }
    return a;
  }

  const ENTERO = { es: 'es-ES', en: 'en-US', de: 'de-DE', fr: 'fr-FR', bg: 'bg-BG', ja: 'ja-JP', zh: 'zh-CN' }, voz = window.speechSynthesis;
  // En los aparatos de Apple las voces de broma salen antes que las buenas.
  const ROBOTS = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)/;
  function vozDe() {
    const v = voz ? voz.getVoices().filter((x) => x.lang.replace('_', '-').startsWith(idioma) && !ROBOTS.test(x.name)) : [];
    return v.find((x) => x.lang.replace('_', '-') === ENTERO[idioma]) || v[0];
  }
  function di(texto) {
    voz.cancel();
    const frase = new SpeechSynthesisUtterance(texto), v = vozDe();
    frase.lang = v ? v.lang : ENTERO[idioma]; if (v) frase.voice = v; frase.rate = 0.9;
    voz.speak(frase);
  }

  function muestra(...piezas) { demo.replaceChildren(...piezas); }

  // Primera parte: las tarjetas. A la derecha, «lo sabía»; a la izquierda, «no lo sabía».
  function empieza(enfoca) {
    mazo = primera ? D.palabras.slice(0, CUANTAS) : baraja(D.palabras).slice(0, CUANTAS);
    primera = false; i = 0;
    tarjeta(enfoca);
  }

  function tarjeta(enfoca) {
    const p = mazo[i];
    vuelta = false; ocupada = false;
    const sentido = h('p', { 'aria-live': 'polite' }, T.toca);
    const naipe = h('div', { class: 'naipe', role: 'button', tabindex: '0' },
      h('span', { class: 'sello sello-si', 'aria-hidden': 'true' }, T.si), h('span', { class: 'sello sello-no', 'aria-hidden': 'true' }, T.no),
      h('span', { class: 'naipe-emoji', 'aria-hidden': 'true' }), h('strong', { lang: idioma }, p[idioma]),
      p.lectura[idioma] ? h('span', { class: 'lectura' }, p.lectura[idioma]) : null, sentido);
    const no = h('button', { class: 'mando-no', type: 'button', disabled: true, al: () => fuera(naipe, -1) }, '✕ ' + T.no);
    const si = h('button', { class: 'mando-si', type: 'button', disabled: true, al: () => fuera(naipe, 1) }, '✓ ' + T.si);
    const ayuda = h('p', { class: 'paso' }, pon(T.tarjeta, i + 1));
    const descubre = () => {
      no.disabled = si.disabled = false;
      uno('.naipe-emoji', naipe).textContent = p.emoji;
      sentido.textContent = p[D.lengua]; sentido.lang = D.lengua;
      ayuda.textContent = T.desliza;
    };
    const gira = () => {
      if (vuelta) return;
      vuelta = true;
      if (vozDe()) di(p[idioma]);
      if (quieto.matches) { descubre(); return; }
      naipe.classList.add('gira'); setTimeout(descubre, 130);
    };
    naipe.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); gira(); }
      if (vuelta && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) { ev.preventDefault(); fuera(naipe, ev.key === 'ArrowRight' ? 1 : -1); }
    });
    arrastre(naipe, gira);
    muestra(ayuda, naipe, h('div', { class: 'mandos' }, no, si),
      voz ? h('button', { class: 'voz-demo', type: 'button', 'aria-label': `${T.oir}: ${p[idioma]}`, al: () => di(p[idioma]) }) : null);
    if (enfoca) naipe.focus({ preventScroll: true });
  }

  function arrastre(naipe, gira) {
    let desde = null, dx = 0;
    const sello = (x) => {
      uno('.sello-si', naipe).style.opacity = Math.min(1, Math.max(0, x / 90)); uno('.sello-no', naipe).style.opacity = Math.min(1, Math.max(0, -x / 90));
    };
    naipe.addEventListener('pointerdown', (ev) => {
      if (ocupada || ev.button) return;
      desde = ev.clientX; dx = 0; naipe.setPointerCapture(ev.pointerId); naipe.classList.remove('vuelve'); naipe.classList.add('arrastra');
    });
    naipe.addEventListener('pointermove', (ev) => {
      if (desde === null) return;
      dx = ev.clientX - desde;
      if (vuelta) { naipe.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; sello(dx); }
    });
    const suelta = (ev) => {
      if (desde === null) return;
      desde = null; naipe.classList.remove('arrastra');
      if (ev.type === 'pointerup' && Math.abs(dx) < 8) gira();
      else if (vuelta && ev.type === 'pointerup' && Math.abs(dx) > 80) { fuera(naipe, Math.sign(dx)); return; }
      naipe.classList.add('vuelve'); naipe.style.transform = ''; sello(0);
    };
    naipe.addEventListener('pointerup', suelta); naipe.addEventListener('pointercancel', suelta);
  }

  function fuera(naipe, lado) {
    if (ocupada || !vuelta) return;
    ocupada = true;
    const conFoco = demo.contains(document.activeElement);
    uno(lado > 0 ? '.sello-si' : '.sello-no', naipe).style.opacity = 1;
    naipe.classList.add('sale');
    naipe.style.transform = `translateX(${lado * 130}%) rotate(${lado * 16}deg)`;
    setTimeout(() => { i += 1; if (i < CUANTAS) tarjeta(conFoco); else puerta(conFoco); }, quieto.matches ? 0 : 260);
  }

  function puerta(enfoca) {
    const examen = h('button', { class: 'button', type: 'button', al: examina }, T.examen);
    muestra(h('div', { class: 'fin' }, flashy('pensando'), h('h3', {}, T.fin), examen));
    if (enfoca) examen.focus({ preventScroll: true });
  }

  // Segunda parte: el examen de la app en pequeño. Hay que decir si la traducción es buena o es una trampa.
  function examina() {
    const orden = baraja(mazo), trampas = baraja([true, true, false, Math.random() < 0.5]);
    let hechas = 0;
    const pregunta = () => {
      const p = orden[hechas], trampa = trampas[hechas], dicha = trampa ? baraja(D.palabras.filter((x) => x !== p))[0] : p;
      const contesta = (diceTrampa) => {
        if (diceTrampa === trampa) { hechas += 1; if (hechas < CUANTAS) pregunta(); else final(true); } else final(false, p);
      };
      const no = h('button', { class: 'mando-no', type: 'button', al: () => contesta(true) }, T.trampa);
      muestra(
        h('ol', { class: 'cadena', role: 'img', 'aria-label': pon(T.cadena, hechas) }, ...Array.from({ length: CUANTAS }, (_, n) => h('li', { class: n < hechas ? 'hecho' : null }))),
        h('div', { class: 'naipe' }, h('strong', { lang: idioma }, p[idioma]), p.lectura[idioma] ? h('span', { class: 'lectura' }, p.lectura[idioma]) : null,
          h('p', { class: 'significa' }, T.significa), h('p', { class: 'otra-palabra' }, dicha[D.lengua])),
        h('p', { class: 'paso', role: 'status' }, (hechas ? T.bien + ' ' : '') + T.pregunta),
        h('div', { class: 'mandos' }, no, h('button', { class: 'mando-si', type: 'button', al: () => contesta(false) }, T.correcta)));
      no.focus({ preventScroll: true });
    };
    pregunta();
  }

  function flashy(nombre) {
    const v = '?v=' + new URL(uno('script[src*="site.js"]').src).searchParams.get('v');
    return h('picture', {}, h('source', { type: 'image/avif', srcset: `/assets/flashy/${nombre}.avif${v}` }), h('img', { src: `/assets/flashy/${nombre}.png${v}`, alt: '', width: 460, height: 460 }));
  }

  function final(gana, fallada) {
    const titulo = h('h3', { tabindex: '-1' }, gana ? T.gana : T.pierde);
    muestra(h('div', { class: 'fin' }, flashy(gana ? 'celebrando' : 'pensando'), titulo,
      fallada ? h('p', {}, h('strong', {}, T.mal.replace('{a}', fallada[idioma]).replace('{b}', fallada[D.lengua]))) : null,
      h('p', {}, gana ? T.gana_p : T.pierde_p),
      h('div', { class: 'fin-botones' }, h('a', { class: 'button', href: D.tienda }, T.descarga), h('button', { class: 'button claro', type: 'button', al: () => empieza(true) }, T.otra))));
    titulo.focus({ preventScroll: true });
  }

  function cambia(nuevo) {
    idioma = nuevo; primera = true;
    todos('.chips button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lengua === nuevo)));
    empieza(false);
  }
  todos('.chips button').forEach((b) => b.addEventListener('click', () => cambia(b.dataset.lengua)));
  todos('[data-probar]').forEach((a) => a.addEventListener('click', () => cambia(a.dataset.probar)));
  empieza(false);
})();
