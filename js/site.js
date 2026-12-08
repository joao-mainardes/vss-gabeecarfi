/* Gabe e Carfi · landing */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = '5541999255155';

  /* 1. Painel de LED: carrega o vídeo do tamanho da tela; pausa fora da vista */
  var video = $('.abertura__video'), pausa = $('.abertura__pausa');
  if (video) {
    var economia = navigator.connection && navigator.connection.saveData;
    var src = window.innerWidth > 900 ? video.dataset.srcG : video.dataset.srcP;
    var tocar = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
    if (!economia) { video.src = src; video.preload = 'auto'; }
    var parado = calmo || economia;
    pausa.setAttribute('aria-pressed', parado ? 'true' : 'false');
    pausa.setAttribute('aria-label', parado ? 'Tocar o vídeo do painel' : 'Pausar o vídeo do painel');
    if (!parado) tocar();
    pausa.addEventListener('click', function () {
      if (!video.src) video.src = src;
      parado = !parado;
      pausa.setAttribute('aria-pressed', String(parado));
      pausa.setAttribute('aria-label', parado ? 'Tocar o vídeo do painel' : 'Pausar o vídeo do painel');
      if (parado) video.pause(); else tocar();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (parado) return;
        if (e[0].isIntersecting) tocar(); else video.pause();
      }, { threshold: 0.15 }).observe(video);
    }
  }

  /* Topo: fundo depois da abertura, some ao descer, volta ao subir */
  var topo = $('.topo'), ultimo = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    topo.classList.toggle('rolou', y > 60);
    topo.classList.toggle('esconde', y > 600 && y > ultimo);
    ultimo = y;
  }, { passive: true });

  /* Entradas na rolagem */
  var alvos = $$('[data-mascara],[data-entra],[data-revela]');
  if ('IntersectionObserver' in window && !calmo) {
    var io = new IntersectionObserver(function (e) {
      e.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('visto'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    alvos.forEach(function (a) { io.observe(a); });
  } else alvos.forEach(function (a) { a.classList.add('visto'); });

  /* Endereço clicável: Google Maps, Waze, Apple Mapas e copiar */
  $$('.gc-endereco').forEach(function (box) {
    var end = box.dataset.endereco, q = encodeURIComponent(end), bt = $('button', box), lista = $('.gc-mapas', box);
    lista.innerHTML =
      '<a href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Google Maps</a>' +
      '<a href="https://waze.com/ul?q=' + q + '&navigate=yes" target="_blank" rel="noopener">Waze</a>' +
      '<a href="https://maps.apple.com/?q=' + q + '" target="_blank" rel="noopener">Apple Mapas</a>' +
      '<button type="button" data-copiar>Copiar endereço</button>';
    bt.addEventListener('click', function () {
      var abre = lista.hidden; lista.hidden = !abre; bt.setAttribute('aria-expanded', String(abre));
    });
    $('[data-copiar]', lista).addEventListener('click', function (ev) {
      var b = ev.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(end) : Promise.reject()).then(function () {
        b.textContent = 'Copiado'; setTimeout(function () { b.textContent = 'Copiar endereço'; }, 1800);
      }, function () { b.textContent = end; });
    });
  });

  /* Cartões da dupla: abrem por clique (no celular é o único jeito) */
  $$('.cartao').forEach(function (c) {
    c.addEventListener('click', function () {
      var alvo = document.getElementById(c.getAttribute('aria-controls'));
      var abre = c.getAttribute('aria-expanded') !== 'true';
      c.setAttribute('aria-expanded', String(abre)); alvo.hidden = !abre;
    });
  });

  /* Clipe: só carrega o YouTube quando a pessoa pede */
  $$('.clipe').forEach(function (cl) {
    var b = $('.clipe__capa', cl);
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + cl.dataset.yt + '?autoplay=1&rel=0';
      f.title = 'Gabe e Carfi · Imagina Eu (clipe oficial)';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      b.replaceWith(f);
    });
  });

  /* Ao vivo: arrastar com o mouse; no celular rola com o dedo */
  $$('[data-arrasta]').forEach(function (el) {
    var x0 = 0, s0 = 0, ativo = false, moveu = false;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      ativo = true; moveu = false; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add('arrastando');
    });
    window.addEventListener('pointermove', function (e) {
      if (!ativo) return; var d = e.clientX - x0; if (Math.abs(d) > 4) moveu = true; el.scrollLeft = s0 - d;
    });
    window.addEventListener('pointerup', function () { ativo = false; el.classList.remove('arrastando'); });
    el.addEventListener('click', function (e) { if (moveu) e.preventDefault(); }, true);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') el.scrollBy({ left: 320, behavior: calmo ? 'auto' : 'smooth' });
      if (e.key === 'ArrowLeft') el.scrollBy({ left: -320, behavior: calmo ? 'auto' : 'smooth' });
    });
  });

  /* Pedido de orçamento: a mensagem se monta enquanto a pessoa escolhe */
  var form = $('.pedido');
  if (form) {
    var msg = $('.pedido__msg', form), wa = $('.pedido__wa', form), email = $('.pedido__email', form);
    var dataBR = function (v) { if (!v) return ''; var p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
    var montar = function () {
      var f = new FormData(form), tipo = f.get('tipo'), data = f.get('data'), cidade = (f.get('cidade') || '').trim(),
        publico = f.get('publico'), nome = (f.get('nome') || '').trim();
      var linhas = ['Oi, Gabe e Carfi' + (nome ? ', aqui é ' + nome : '') + '. Quero um orçamento de show.'];
      if (tipo) linhas.push('Evento: ' + tipo);
      if (data) linhas.push('Data: ' + dataBR(data));
      if (cidade) linhas.push('Cidade: ' + cidade);
      if (publico) linhas.push('Convidados: ' + publico);
      var texto = linhas.join('\n');
      msg.textContent = texto;
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texto);
      email.href = 'mailto:gabeecarfi@gmail.com?subject=' + encodeURIComponent('Orçamento de show' + (tipo ? ' · ' + tipo : '')) + '&body=' + encodeURIComponent(texto);
    };
    form.addEventListener('input', montar); form.addEventListener('change', montar);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    montar();
  }
})();
