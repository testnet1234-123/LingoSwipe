/* Felicitación secreta: se manda por enlace y quien lo abre adivina en qué idioma está.
   El nombre y el idioma van detrás de «#», que el navegador no envía a ningún servidor. */
(function () {
  'use strict';
  const { h, uno, todos, habla, vozDe, comparte, azar, baraja } = window.RivalWord;
  const caja = uno('[data-felicita]');
  if (!caja) return;
  const D = JSON.parse(uno('script[type="application/json"]', caja).textContent), X = D.textos, zona = h('div', { class: 'felicita' });
  caja.append(zona);
  const pon = (s, d) => s.replace(/\{(\w+)\}/g, (_, k) => d[k]);
  const limpia = (s) => s.replace(/[^\p{L}\p{M}\p{N} '’-]/gu, '').trim().slice(0, 18);
  const sirven = D.idiomas.map((_, i) => i).filter((i) => D.idiomas[i][0] !== D.propio);
  const alguno = () => sirven[Math.floor(Math.random() * sirven.length)];

  /* El número del idioma va revuelto para que el enlace no dé la respuesta: «#58.Ana». */
  const cifra = (i) => (i * 37 + 11) % 97;
  const enlace = (i, nombre) => `${location.origin}${D.secreta}#${cifra(i)}${nombre ? `.${encodeURIComponent(nombre)}` : ''}`;
  function lee() {
    const m = /^#(\d{1,2})(?:\.(.{1,200}))?$/.exec(location.hash), i = m ? D.idiomas.findIndex((_, k) => cifra(k) === Number(m[1])) : -1;
    if (i < 0) return null;
    let nombre = '';
    try { nombre = decodeURIComponent(m[2] || ''); } catch (e) { /* enlace cortado: sin nombre */ }
    return { i, nombre: limpia(nombre) };
  }

  /* Una felicitación larga se parte en líneas por los espacios. */
  function ancho(s) { const n = [...s].length, larga = Math.max(...s.split(' ').map((p) => [...p].length)); return Math.max(6, larga + 1, Math.ceil(n / 2) + 2); }
  function naipe(i, arriba, abajo) {
    const [id, , texto] = D.idiomas[i];
    const voz = h('button', { class: 'voz', type: 'button', 'aria-label': X.oir, al: () => habla(texto, id) });
    if (!vozDe(id)) voz.classList.add('muda');
    return h('div', { class: 'naipe' }, h('p', { class: 'naipe-lectura' }, arriba), h('p', { class: 'naipe-palabra', lang: id, dir: 'auto', style: `--n:${ancho(texto)}` }, texto), abajo ? h('p', { class: 'naipe-lectura' }, abajo) : '', voz);
  }

  /* ── Mandarla ────────────────────────────────────────────────────── */

  function manda() {
    let i = alguno();
    const campo = h('input', { type: 'text', maxlength: 18, autocomplete: 'given-name', placeholder: X.ejemplo });
    const elige = h('select', {}, h('option', { value: '' }, `🎲 ${X.azar}`), sirven.slice().sort((a, b) => D.idiomas[a][4].localeCompare(D.idiomas[b][4])).map((k) => h('option', { value: k }, D.idiomas[k][4])));
    const muestra = h('div');
    const nombre = () => limpia(campo.value);
    const pinta = () => muestra.replaceChildren(naipe(i, nombre() ? pon(X.de, { nombre: nombre() }) : X.pregunta, D.idiomas[i][3]));
    const envia = h('button', { class: 'button', type: 'button', al: () => comparte(X.mensaje, enlace(i, nombre()), envia) }, X.envia);
    const guarda = h('button', { class: 'button boton-claro', type: 'button', al: () => imagen(i, nombre(), guarda) }, X.imagen);
    campo.addEventListener('input', pinta);
    elige.addEventListener('change', () => { i = elige.value === '' ? alguno() : Number(elige.value); pinta(); });
    zona.replaceChildren(h('div', { class: 'campos' }, h('label', { class: 'campo' }, X.nombre, campo), h('label', { class: 'campo' }, X.idioma, elige)), muestra, h('div', { class: 'acciones' }, envia, guarda));
    pinta();
  }

  /* ── Adivinarla ──────────────────────────────────────────────────── */

  let racha = 0, quedan = [];
  /** Tres falsas: primero las de la misma familia, que son las que hacen dudar. */
  function opciones(i) {
    const r = azar(Math.floor(Math.random() * 4294967296)), otras = baraja(sirven.filter((k) => k !== i), r), familia = D.idiomas[i][1];
    return baraja([i, ...otras.filter((k) => D.idiomas[k][1] === familia).concat(otras.filter((k) => D.idiomas[k][1] !== familia)).slice(0, 3)], r);
  }
  function siguiente() {
    if (!quedan.length) quedan = baraja(sirven, azar(Math.floor(Math.random() * 4294967296)));
    adivina({ i: quedan.pop(), nombre: '' });
  }
  function adivina({ i, nombre }) {
    const [, , , lectura, idioma] = D.idiomas[i], lista = opciones(i);
    const cabeza = nombre ? pon(X.de, { nombre }) : X.sinNombre, carta = naipe(i, cabeza, ''), marca = h('p', { class: 'racha' }, racha ? pon(X.racha, { n: racha }) : '');
    const aviso = h('p', { class: 'juego-aviso', 'aria-live': 'polite' }), pie = h('div', { class: 'acciones' });
    const botones = lista.map((k, j) => h('button', { class: 'opcion', type: 'button', al: () => responde(k) }, h('b', { 'aria-hidden': 'true' }, 'ABCD'[j]), h('span', {}, D.idiomas[k][4])));
    function responde(k) {
      if (botones[0].disabled) return;
      const bien = k === i, antes = racha;
      racha = bien ? racha + 1 : 0;
      botones.forEach((b, j) => { b.disabled = true; b.classList.add(lista[j] === i ? 'bien' : lista[j] === k ? 'mal' : 'resto'); });
      if (bien) carta.classList.add('acierto');
      if (lectura) carta.insertBefore(h('p', { class: 'naipe-lectura' }, lectura), carta.lastChild);
      marca.textContent = racha ? pon(X.racha, { n: racha }) : '';
      aviso.textContent = pon(bien ? X.si : X.no, { idioma });
      if (vozDe(D.idiomas[i][0])) habla(D.idiomas[i][2], D.idiomas[i][0]);
      const n = Math.max(antes, racha);
      const reta = n > 1 ? h('button', { class: 'button boton-claro', type: 'button', al: () => comparte(pon(X.mensajeRacha, { n }), location.origin + D.secreta, reta) }, X.reta) : '';
      /* Si la app enseña ese idioma, se ofrece justo cuando acaba de descubrirlo. En Android no hay app. */
      const app = D.aprende[D.idiomas[i][0]] && !/Android/.test(navigator.userAgent) ? h('a', { class: 'button amarillo', href: D.aprende[D.idiomas[i][0]] }, pon(X.app, { idioma })) : '';
      pie.replaceChildren(h('a', { class: 'button', href: D.manda + '#manda' }, X.tuya), h('button', { class: 'button boton-claro', type: 'button', al: siguiente }, X.otra), app, reta);
      pie.scrollIntoView({ block: 'nearest' });
    }
    zona.replaceChildren(marca, carta, h('div', { class: 'opciones' }, botones), aviso, pie);
  }

  /* ── La imagen para el estado o la historia (1080×1920) ──────────── */

  async function imagen(i, nombre, boton) {
    const W = 1080, H = 1920, c = h('canvas', { width: W, height: H }), g = c.getContext('2d'), [, , texto] = D.idiomas[i], flashy = new Image();
    flashy.src = D.flashy;
    await Promise.all([flashy.decode().catch(() => 0), document.fonts.load('900 100px Nunito', 'Aя'), document.fonts.load('900 100px Nunito', texto)]);
    const fondo = g.createLinearGradient(0, 0, W * 0.4, H); fondo.addColorStop(0, '#2b1a78'); fondo.addColorStop(1, '#12133a');
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    const r = azar(cifra(i) + 1), tintas = ['#ffdf4f', '#62c4f7', '#3ecf7a', '#ff8ca6', '#ffffff'];
    for (let k = 0; k < 130; k++) { g.save(); g.translate(r() * W, r() * H); g.rotate(r() * 6.3); g.globalAlpha = 0.35 + r() * 0.6; g.fillStyle = tintas[k % 5]; const a = 8 + r() * 14; g.fillRect(-a, -a / 3, a * 2, a * 0.7); g.restore(); }
    const carta = (x, y, w, a, q, t) => { g.beginPath(); g.roundRect(x, y, w, a, q); g.fillStyle = t; g.fill(); };
    carta(140, 560, 860, 560, 70, '#8b5cf6'); carta(120, 580, 860, 560, 70, '#ffdf4f'); carta(100, 600, 860, 560, 70, '#62c4f7'); carta(118, 618, 824, 524, 54, '#fff');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const letra = 'Nunito, "Hiragino Sans", "PingFang SC", "Apple SD Gothic Neo", "Noto Sans", system-ui, sans-serif';
    /** Escribe centrado, en las líneas que hagan falta, tan grande como quepa. */
    const escribe = (s, x, y, w, a, max, tinta, peso) => {
      const palabras = s.split(' '); let t = max, lineas;
      for (; t > 24; t -= 4) {
        g.font = `${peso || 900} ${t}px ${letra}`; lineas = [];
        for (const p of palabras) { const u = lineas.length ? `${lineas[lineas.length - 1]} ${p}` : p; if (lineas.length && g.measureText(u).width <= w) lineas[lineas.length - 1] = u; else lineas.push(p); }
        if (lineas.every((l) => g.measureText(l).width <= w) && lineas.length * t * 1.15 <= a) break;
      }
      g.fillStyle = tinta; lineas.forEach((l, k) => g.fillText(l, x, y + (k - (lineas.length - 1) / 2) * t * 1.15));
    };
    escribe(X.pregunta, W / 2, 380, 900, 240, 100, '#fff');
    escribe(texto, 530, 880, 740, 440, 170, '#1d1c3f');
    if (flashy.naturalWidth) { const a = 400, w = (a * flashy.naturalWidth) / flashy.naturalHeight; g.drawImage(flashy, W / 2 - w / 2, 1190, w, a); }
    escribe(nombre ? pon(X.firma, { nombre }) : X.firmaSin, W / 2, 1645, 940, 70, 56, '#ffdf4f');
    escribe(`rivalword.online${D.secreta.replace(/\/$/, '')}`, W / 2, 1730, 940, 60, 46, '#fff', 800);
    const blob = await new Promise((si) => { c.toBlob(si, 'image/png'); }), archivo = new File([blob], `${X.archivo}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [archivo] }) && /Android|iPhone|iPad/.test(navigator.userAgent)) { try { await navigator.share({ files: [archivo] }); } catch (e) { /* lo ha cancelado */ } return; }
    const a = h('a', { href: URL.createObjectURL(blob), download: archivo.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    boton.blur();
  }

  /* Sin voz para un idioma, su botón no sale: leído con otra voz enseñaría mal. */
  function calla() { todos('.voz[data-id]').forEach((b) => b.classList.toggle('muda', !vozDe(b.dataset.id))); }
  function empieza() { if (caja.dataset.felicita === 'manda') manda(); else { const r = lee(); if (r) adivina(r); else siguiente(); } }
  if (caja.dataset.felicita === 'adivina') window.addEventListener('hashchange', empieza);
  if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => setTimeout(calla, 50));
  setTimeout(calla, 1600);
  empieza();
}());
