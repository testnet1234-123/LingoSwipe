/* «¿Qué animal chino soy?»: de la fecha de nacimiento al animal. La fecha no sale del navegador. */
(function () {
  'use strict';
  const { h, uno, habla, comparte } = window.RivalWord;
  const caja = uno('#tu-animal'), X = JSON.parse(uno('script[type="application/json"]', caja).textContent);
  const campo = uno('input', caja), salida = uno('.salida', caja);

  /** Primer día del año chino `a`, como «1997-02-07»: así dos fechas se comparan como texto. */
  function inicio(a) { const [m, d] = X.inicios[a - X.desde].split('-'); return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`; }
  /** El año chino en el que cae una fecha, o 0 si se sale de la tabla. */
  function anio(f) { const a = +f.slice(0, 4); return a < X.desde || a >= X.desde + X.inicios.length ? 0 : f < inicio(a) ? (a > X.desde ? a - 1 : 0) : a; }
  function larga(f, menos) { const [a, m, d] = f.split('-'); return new Date(a, m - 1, d - (menos || 0), 12).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); }

  function pinta() {
    const f = campo.value, a = f && anio(f);
    if (!f || +f.slice(0, 4) < 1000) { salida.replaceChildren(); return; }
    if (!a || a + 1 - X.desde >= X.inicios.length) { salida.replaceChildren(h('p', { class: 'juego-aviso' }, 'Esta tabla va de 1936 a 2031. Prueba con otra fecha.')); return; }
    const [letra, pinyin, nombre, del] = X.animales[(a - X.desde) % 12], frase = `我属${letra}`;
    const hoy = new Date(), este = anio(`${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`) || hoy.getFullYear();
    let vuelve = a + 12; while (vuelve < este) vuelve += 12;
    const reta = h('button', { class: 'button', type: 'button', al: () => comparte(`Soy ${nombre} en el zodiaco chino: ${letra} (${pinyin}). ¿Y tú?`, '', reta) }, 'Compartir');
    const oye = h('button', { class: 'button boton-claro', type: 'button', al: () => habla(frase, 'zh') }, 'Escuchar la frase');
    salida.replaceChildren(
      h('div', { class: 'naipe' }, h('p', { class: 'naipe-lectura' }, `Eres ${nombre}`), h('p', { class: 'naipe-palabra', lang: 'zh', style: '--n:4' }, letra), h('p', { class: 'naipe-lectura' }, pinyin),
        h('button', { class: 'voz', type: 'button', 'aria-label': `Escuchar: ${letra}`, al: () => habla(letra, 'zh') })),
      h('ul', { class: 'datos' },
        h('li', {}, `Tu año es el ${del} de ${X.elementos[a % 10]}: del ${larga(inicio(a))} al ${larga(inicio(a + 1), 1)}.`),
        a < +f.slice(0, 4) ? h('li', {}, `Naciste antes del Año Nuevo chino de ${a + 1}: por eso te toca el animal del año anterior.`) : '',
        h('li', {}, a === este || vuelve === este ? '¡Estamos en tu año!' : `Tu animal vuelve en ${vuelve}.`),
        h('li', {}, 'Para decirlo en chino: ', h('b', { lang: 'zh' }, frase), ` (Wǒ shǔ ${pinyin}).`)),
      h('div', { class: 'acciones' }, reta, oye));
  }
  campo.addEventListener('input', pinta);
  pinta();
}());
