/* Duelo de 60 segundos: quien recibe el enlace juega con las mismas palabras y en el mismo orden.
   Todo va en la parte del enlace que empieza por «#», que el navegador no envía a ningún servidor. */
(function (raiz) {
  'use strict';
  const { azar, preguntas } = raiz.RivalWord;

  /** «#de.k3f9.14.Ana» ⇄ { idioma, semilla, puntos, nombre } */
  function lee(ancla) {
    const m = /^#?(en|de|fr|es|bg|ja|zh)\.([0-9a-z]{1,7})(?:\.(\d{1,3})(?:\.(.{1,60}))?)?$/.exec(ancla || '');
    if (!m) return null;
    let nombre = '';
    try { nombre = decodeURIComponent(m[4] || ''); } catch (e) { /* enlace cortado: sin nombre */ }
    return { idioma: m[1], semilla: m[2], puntos: m[3] === undefined ? null : Number(m[3]), nombre: limpia(nombre) };
  }
  const limpia = (s) => s.replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, 16);
  const escribe = (d) => `#${d.idioma}.${d.semilla}.${d.puntos}${d.nombre ? `.${encodeURIComponent(d.nombre)}` : ''}`;
  const mazoDe = (palabras, idioma) => palabras.fichas.map((f) => { const i = palabras.idiomas.indexOf(idioma) + 1; return [].concat(f[i]).concat('').slice(0, 2).concat(f[0]); });
  const partidaDe = (palabras, idioma, semilla) => preguntas(mazoDe(palabras, idioma), 60, azar(parseInt(semilla, 36)), 'ida');

  raiz.RivalWordDuelo = { lee, escribe, limpia, partidaDe };
  if (typeof document === 'undefined') return;

  const { h, uno, partida, comparte } = raiz.RivalWord, caja = uno('#duelo');
  if (!caja) return;
  const { palabras, textos: X, nombres: N } = JSON.parse(uno('script[type="application/json"]', caja).textContent), zona = h('div', { class: 'juego' });
  caja.append(zona);
  const pon = (s, d) => s.replace(/\{(\w+)\}/g, (_, k) => d[k]);
  let miNombre = '', idioma = palabras.idiomas[0];

  function portada() {
    const reto = lee(location.hash), valido = reto && palabras.idiomas.includes(reto.idioma) ? reto : null;
    if (valido) idioma = valido.idioma;
    const botones = palabras.idiomas.map((id) => h('button', { class: 'ficha', type: 'button', 'aria-pressed': String(id === idioma), al: (e) => { idioma = id; for (const b of botones) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, N[id]));
    zona.replaceChildren(h('div', { class: 'juego-portada' },
      valido && valido.puntos !== null
        ? h('p', { class: 'reto' }, pon(valido.nombre ? X.teReta : X.teRetan, { nombre: valido.nombre, puntos: valido.puntos, idioma: N[idioma].toLowerCase() }))
        : h('div', { class: 'fichas', role: 'group', 'aria-label': X.elige }, botones),
      h('button', { class: 'button', type: 'button', al: () => juega(valido) }, valido ? X.acepto : X.empezar)));
  }
  function juega(reto) {
    const semilla = reto ? reto.semilla : Math.floor(Math.random() * 2e9).toString(36);
    partida(zona, { idioma, segundos: 60, preguntas: partidaDe(palabras, idioma, semilla), alAcabar: ({ aciertos }) => fin(aciertos, semilla, reto) });
    zona.scrollIntoView({ block: 'start' });
  }
  function fin(puntos, semilla, reto) {
    const suyos = reto && reto.puntos !== null ? reto.puntos : null, quien = reto && reto.nombre ? reto.nombre : X.rival;
    const titulo = suyos === null ? X.tuMarca : puntos > suyos ? X.ganas : puntos < suyos ? X.pierdes : X.empate;
    const campo = h('input', { type: 'text', id: 'apodo', maxlength: 16, autocomplete: 'off', placeholder: X.apodo, value: miNombre });
    campo.addEventListener('input', () => { miNombre = limpia(campo.value); });
    const enlace = () => location.origin + location.pathname + escribe({ idioma, semilla, puntos, nombre: miNombre });
    const reta = h('button', { class: 'button', type: 'button', al: () => comparte(pon(X.mensaje, { puntos, idioma: N[idioma].toLowerCase() }), enlace(), reta) }, X.reta);
    history.replaceState(null, '', location.pathname);
    zona.replaceChildren(
      h('div', { class: 'naipe' }, h('p', { class: 'naipe-lectura' }, titulo), h('p', { class: 'naipe-palabra', style: '--n:6' }, suyos === null ? String(puntos) : `${puntos} – ${suyos}`), h('p', { class: 'naipe-lectura' }, suyos === null ? X.enUnMinuto : pon(X.contra, { nombre: quien }))),
      h('label', { class: 'campo', for: 'apodo' }, X.tuNombre, campo),
      h('div', { class: 'acciones' }, reta, h('button', { class: 'button boton-claro', type: 'button', al: portada }, X.otra)));
  }
  raiz.addEventListener('hashchange', portada);
  portada();
}(typeof window !== 'undefined' ? window : globalThis));
