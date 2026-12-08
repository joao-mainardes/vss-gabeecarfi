/* Gabe e Carfi · manual da marca */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };

  /* Índice marca o capítulo da vez */
  var links = $$('.indice nav a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (e) {
      e.forEach(function (x) {
        if (x.isIntersecting) links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + x.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.cap').forEach(function (c) { io.observe(c); });
  }

  /* Cor: copia o código */
  $$('.cor').forEach(function (b) {
    b.addEventListener('click', function () {
      var hex = b.dataset.hex, uso = $('.cor__uso', b), antes = uso.textContent;
      var ok = function () { uso.textContent = 'Copiado: ' + hex; setTimeout(function () { uso.textContent = antes; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(hex).then(ok, ok); else ok();
    });
  });

  /* Logo por fundo: no ciano e no estúdio, o logo vira preto */
  var logos = $('.logos');
  if (logos) $$('.logos__troca button', logos).forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f, cor = (f === 'ciano' || f === 'estudio') ? 'preto' : (f === 'petroleo' ? 'branco' : 'branco');
      logos.dataset.fundo = f;
      $$('.logos__troca button', logos).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-logo]', logos).forEach(function (img) { img.src = '../sistema/logo/logo-' + img.dataset.logo + '-' + cor + '.webp'; });
    });
  });

  /* Faixa: inclinação ao vivo */
  var inc = $('#inc'), out = $('#inc-out'), demo = $('#faixa-demo');
  if (inc) inc.addEventListener('input', function () {
    out.textContent = inc.value; demo.style.setProperty('--gc-faixa-inclinacao', inc.value + 'deg');
  });

  /* Tratamento de foto */
  var trat = $('#trat-img');
  $$('.tratamento__botoes button').forEach(function (b) {
    b.addEventListener('click', function () {
      trat.className = b.dataset.t;
      $$('.tratamento__botoes button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
  });

  /* Movimento: toca ao entrar e no botão */
  var mov = $('.mov'), rep = $('#mov-repetir');
  var tocar = function () { mov.classList.remove('anda'); void mov.offsetWidth; mov.classList.add('anda'); };
  if (mov) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { tocar(); o.disconnect(); } }, { threshold: .4 }).observe(mov);
    rep.addEventListener('click', tocar);
  }
})();
