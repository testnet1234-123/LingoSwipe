/* La pantalla de «Tu nombre en…»: escribe, escucha, copia y guarda la imagen. */
(function () {
  'use strict';
  const { h, uno, todos, habla, comparte } = window.RivalWord, { nombre } = window.RivalWordNombres;
  const caja = uno('#tu-nombre'), X = JSON.parse(uno('script[type="application/json"]', caja).textContent);
  const { origen, destino } = caja.dataset, campo = uno('input', caja), salida = uno('.salida', caja), LETRA = X.sonidos || {};
  let actual = null;

  /* Un nombre largo se parte en dos líneas por los espacios (o por «・»), en vez de quedarse diminuto. */
  function ancho(s) {
    const total = [...s].length, larga = Math.max(...s.split(/[ ・]/).map((p) => [...p].length));
    return Math.max(4, Math.min(total, Math.max(larga + 1, Math.ceil(total / 2) + 1)));
  }
  const partido = (s) => s.split('・').flatMap((p, i) => (i ? ['・', h('wbr'), p] : [p]));

  function pinta() {
    const r = nombre(campo.value || campo.placeholder, origen, destino);
    actual = r;
    if (!r) { salida.replaceChildren(h('p', { class: 'juego-aviso' }, X.noVale)); return; }
    const guarda = h('button', { class: 'button boton-claro', type: 'button', al: () => imagen(guarda) }, X.imagen);
    const copia = h('button', { class: 'button boton-claro', type: 'button', al: async () => { try { await navigator.clipboard.writeText(r.texto); copia.textContent = X.copiado; } catch (e) { copia.textContent = r.texto; } setTimeout(() => { copia.textContent = X.copia; }, 1600); } }, X.copia);
    const reta = h('button', { class: 'button', type: 'button', al: () => comparte(X.mensaje.replace('{nombre}', r.texto), '', reta) }, X.comparte);
    salida.replaceChildren(
      h('div', { class: 'naipe' }, h('p', { class: 'naipe-lectura' }, campo.value.trim() || campo.placeholder), h('p', { class: 'naipe-palabra', lang: destino, style: `--n:${ancho(r.texto)}` }, partido(r.texto)),
        r.lectura ? h('p', { class: 'naipe-lectura' }, r.lectura) : '', h('button', { class: 'voz', type: 'button', 'aria-label': X.oir, al: () => habla(r.texto, destino) })),
      h('ol', { class: 'trozos', 'aria-label': X.letras }, r.trozos.map(([t, l]) => h('li', {}, h('b', { lang: destino }, t), h('small', {}, l || LETRA[t.toLowerCase()] || t)))),
      r.seguro ? '' : h('p', { class: 'juego-aviso' }, X.aproximado),
      h('div', { class: 'acciones' }, reta, guarda, copia));
  }

  /* La imagen se dibuja aquí mismo: el nombre no sale del navegador. */
  async function imagen(boton) {
    if (!actual) return;
    const W = 1080, H = 1350, c = h('canvas', { width: W, height: H }), g = c.getContext('2d'), color = X.colores;
    const flashy = new Image(); flashy.src = X.flashy;
    await Promise.all([flashy.decode().catch(() => 0), document.fonts.load('900 100px Nunito'), document.fonts.load('900 100px Nunito', actual.texto)]);
    const fondo = g.createLinearGradient(0, 0, W * 0.5, H); fondo.addColorStop(0, color[0]); fondo.addColorStop(1, color[1]);
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    const naipe = (x, y, w, a, r, relleno) => { g.beginPath(); g.roundRect(x, y, w, a, r); g.fillStyle = relleno; g.fill(); };
    naipe(136, 176, 860, 560, 70, '#8b5cf6'); naipe(118, 196, 860, 560, 70, '#ffdf4f'); naipe(100, 216, 860, 560, 70, '#62c4f7'); naipe(118, 234, 824, 524, 54, '#fff');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const letra = destino === 'ja' ? '"Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif' : 'Nunito, sans-serif';
    const escribe = (s, y, max, peso, fuente, tinta) => { let t = max; do { g.font = `${peso} ${t}px ${fuente}`; t -= 4; } while (g.measureText(s).width > 740 && t > 20); g.fillStyle = tinta; g.fillText(s, 530, y); };
    escribe(campo.value.trim() || campo.placeholder, 330, 76, 800, 'Nunito, sans-serif', '#7a7aa8');
    escribe(actual.texto, 505, 200, 900, letra, color[2]);
    if (actual.lectura) escribe(actual.lectura, 670, 60, 700, 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif', '#7a7aa8');
    if (flashy.naturalWidth) { const a = 430; g.drawImage(flashy, W / 2 - (a * flashy.naturalWidth) / flashy.naturalHeight / 2, 800, (a * flashy.naturalWidth) / flashy.naturalHeight, a); }
    g.font = '800 44px Nunito, sans-serif'; g.fillStyle = '#fff'; g.fillText('rivalword.online', W / 2, 1290);
    const blob = await new Promise((si) => { c.toBlob(si, 'image/png'); }), archivo = new File([blob], `${X.archivo}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [archivo] }) && /Android|iPhone|iPad/.test(navigator.userAgent)) { try { await navigator.share({ files: [archivo] }); } catch (e) { /* lo ha cancelado */ } return; }
    const a = h('a', { href: URL.createObjectURL(blob), download: archivo.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    boton.blur();
  }

  campo.addEventListener('input', pinta);
  todos('[data-nombre]').forEach((b) => b.addEventListener('click', () => { campo.value = b.dataset.nombre; pinta(); caja.scrollIntoView({ block: 'start' }); }));
  pinta();
}());
