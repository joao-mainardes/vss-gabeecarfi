/* Gabe e Carfi · gestão · prévia local (localStorage), dados fictícios.
   Mesmo desenho do Bastidor da Sertamo: o show é a entidade central e liga agenda, contratante e dinheiro. */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var CHAVE = 'gc-gestao-previa-v1';

  var STATUS = [
    { k: 'pedido', l: 'Pedido', d: 'Chegou pelo site, sem proposta' },
    { k: 'proposta', l: 'Proposta', d: 'Valor e condições enviados' },
    { k: 'fechado', l: 'Fechado', d: 'Contrato e sinal' },
    { k: 'realizado', l: 'Realizado', d: 'Show feito, acerto concluído' }
  ];
  var CHECKS = [
    { k: 'contrato', l: 'Contrato assinado' }, { k: 'sinal', l: 'Sinal recebido' }, { k: 'rider', l: 'Rider enviado' },
    { k: 'banda', l: 'Banda confirmada' }, { k: 'transporte', l: 'Transporte certo' }, { k: 'saldo', l: 'Saldo recebido' }
  ];

  /* ---------- dados de exemplo, sempre relativos a hoje ---------- */
  function rel(dias) { var d = new Date(); d.setDate(d.getDate() + dias); return iso(d); }
  function exemplo() {
    return [
      { id: 's1', data: rel(4), hora: '21:30', tipo: 'Casa de show ou bar', local: 'Casa de show (exemplo)', cidade: 'Curitiba', contratante: 'Casa exemplo', status: 'fechado', cache: 3000, d_banda: 1250, d_transporte: 150, d_outros: 100, agencia_pct: 10, checks: { contrato: 1, sinal: 1, rider: 1, banda: 1 } },
      { id: 's2', data: rel(11), hora: '22:00', tipo: 'Casamento', local: 'Chácara (exemplo)', cidade: 'São José dos Pinhais', contratante: 'Noivos exemplo', status: 'fechado', cache: 6000, d_banda: 1500, d_transporte: 300, d_outros: 200, agencia_pct: 10, checks: { contrato: 1, sinal: 1 } },
      { id: 's3', data: rel(18), hora: '23:00', tipo: 'Formatura', local: 'Salão (exemplo)', cidade: 'Curitiba', contratante: 'Comissão exemplo', status: 'proposta', cache: 5000, d_banda: 1500, d_transporte: 200, d_outros: 0, agencia_pct: 10, checks: {} },
      { id: 's4', data: rel(26), hora: '20:00', tipo: 'Evento de empresa', local: 'Espaço de eventos (exemplo)', cidade: 'Pinhais', contratante: 'Empresa exemplo', status: 'pedido', cache: 0, d_banda: 0, d_transporte: 0, d_outros: 0, agencia_pct: 10, checks: {} },
      { id: 's5', data: rel(33), hora: '21:00', tipo: 'Festa particular', local: 'Residência (exemplo)', cidade: 'Campo Largo', contratante: 'Aniversário exemplo', status: 'pedido', cache: 0, d_banda: 0, d_transporte: 0, d_outros: 0, agencia_pct: 10, checks: {} },
      { id: 's6', data: rel(-9), hora: '22:00', tipo: 'Casa de show ou bar', local: 'Bar (exemplo)', cidade: 'Curitiba', contratante: 'Bar exemplo', status: 'realizado', cache: 2500, d_banda: 1250, d_transporte: 100, d_outros: 80, agencia_pct: 10, checks: { contrato: 1, sinal: 1, rider: 1, banda: 1, transporte: 1, saldo: 1 } },
      { id: 's7', data: rel(-20), hora: '23:00', tipo: 'Formatura', local: 'Clube (exemplo)', cidade: 'Ponta Grossa', contratante: 'Turma exemplo', status: 'realizado', cache: 5500, d_banda: 1500, d_transporte: 600, d_outros: 300, agencia_pct: 10, checks: { contrato: 1, sinal: 1, rider: 1, banda: 1, transporte: 1, saldo: 1 } }
    ];
  }
  var EQUIPE = [
    { nome: 'Gabe', papel: 'Voz' }, { nome: 'Carfi', papel: 'Voz' },
    { nome: 'Músico 1', papel: 'Instrumento a preencher' }, { nome: 'Músico 2', papel: 'Instrumento a preencher' },
    { nome: 'Músico 3', papel: 'Instrumento a preencher' }, { nome: 'Músico 4', papel: 'Instrumento a preencher' },
    { nome: 'Músico 5', papel: 'Instrumento a preencher' }, { nome: 'Agência', papel: 'Fecha a agenda e fala com o contratante' }
  ];

  var shows;
  try { shows = JSON.parse(localStorage.getItem(CHAVE)) || exemplo(); } catch (e) { shows = exemplo(); }
  function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(shows)); } catch (e) {} }

  /* ---------- utilidades ---------- */
  function iso(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function toDate(s) { return new Date(s + 'T12:00:00'); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; }
  var BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  function brl(v) { return BRL.format(v || 0); }
  var MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MC = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  function hoje() { return iso(new Date()); }
  function fin(s) {
    var cache = num(s.cache), ag = cache * num(s.agencia_pct) / 100, custos = num(s.d_banda) + num(s.d_transporte) + num(s.d_outros);
    return { cache: cache, agencia: ag, custos: custos, resultado: cache - ag - custos };
  }
  function statusL(k) { return k === 'perdido' ? 'Perdido' : (STATUS.find(function (x) { return x.k === k; }) || STATUS[0]).l; }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function ordenados() { return shows.slice().sort(function (a, b) { return a.data < b.data ? -1 : 1; }); }
  function gcalLink(s) {
    var d = s.data.replace(/-/g, ''), h = (s.hora || '21:00').replace(':', '') + '00';
    var fimD = toDate(s.data); var hh = parseInt((s.hora || '21:00').slice(0, 2), 10) + 3; if (hh >= 24) { fimD.setDate(fimD.getDate() + 1); hh -= 24; }
    var fim = iso(fimD).replace(/-/g, '') + 'T' + String(hh).padStart(2, '0') + (s.hora || '21:00').slice(3, 5) + '00';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Show Gabe e Carfi · ' + s.tipo) +
      '&dates=' + d + 'T' + h + '/' + fim + '&ctz=America/Sao_Paulo&location=' + encodeURIComponent((s.local || '') + ', ' + (s.cidade || '')) +
      '&details=' + encodeURIComponent('Contratante: ' + (s.contratante || '-') + '\nStatus: ' + statusL(s.status));
  }

  /* ---------- abas ---------- */
  var abas = $$('[role=tab]');
  function abrir(tab) {
    abas.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
  }
  abas.forEach(function (t, i) {
    t.addEventListener('click', function () { abrir(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var n = abas[(i + d + abas.length) % abas.length]; abrir(n); n.focus();
    });
  });

  /* ---------- agenda ---------- */
  var ref = new Date(); ref.setDate(1);
  function renderAgenda() {
    var y = ref.getFullYear(), m = ref.getMonth();
    $('#mes-nome').textContent = MES[m] + ' ' + y;
    var ini = new Date(y, m, 1).getDay(), dias = new Date(y, m + 1, 0).getDate(), h = hoje();
    var html = SEM.map(function (s) { return '<span class="cal__sem" role="columnheader">' + s + '</span>'; }).join('');
    for (var i = 0; i < ini; i++) html += '<span class="cal__vazio"></span>';
    for (var d = 1; d <= dias; d++) {
      var dt = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      var doDia = shows.filter(function (s) { return s.data === dt && s.status !== 'perdido'; });
      html += '<div class="cal__dia' + (dt === h ? ' cal__dia--hoje' : '') + (doDia.length ? ' cal__dia--show' : '') + '" role="gridcell"><span class="cal__n">' + d + '</span>' +
        doDia.map(function (s) { return '<button type="button" class="cal__show st--' + s.status + '" data-id="' + s.id + '" title="' + esc(s.tipo + ' · ' + s.local) + '">' + esc(s.tipo) + '</button>'; }).join('') + '</div>';
    }
    $('#cal').innerHTML = html;

    var prox = ordenados().filter(function (s) { return s.data >= h && s.status !== 'perdido'; });
    $('#proximos').innerHTML = prox.length ? prox.map(function (s) {
      var d = toDate(s.data);
      return '<li><button type="button" class="linha" data-id="' + s.id + '"><span class="linha__data">' + d.getDate() + '<small>' + MC[d.getMonth()] + ' · ' + SEM[d.getDay()] + '</small></span>' +
        '<span class="linha__txt"><strong>' + esc(s.tipo) + '</strong><span>' + esc(s.local) + ' · ' + esc(s.cidade) + ' · ' + esc(s.hora || '') + '</span></span>' +
        '<span class="selo st--' + s.status + '">' + statusL(s.status) + '</span></button></li>';
    }).join('') : '<li class="vazio">Nenhum show marcado daqui para a frente.</li>';

    var mes = shows.filter(function (s) { var d = toDate(s.data); return d.getMonth() === m && d.getFullYear() === y; });
    var fech = mes.filter(function (s) { return s.status === 'fechado' || s.status === 'realizado'; });
    var abertos = shows.filter(function (s) { return s.status === 'pedido' || s.status === 'proposta'; });
    $('#resumo').innerHTML =
      '<div><span>' + fech.length + '</span><small>shows fechados em ' + MES[m] + '</small></div>' +
      '<div><span>' + abertos.length + '</span><small>pedidos e propostas em aberto</small></div>' +
      '<div><span>' + brl(fech.reduce(function (a, s) { return a + fin(s).resultado; }, 0)) + '</span><small>resultado previsto no mês</small></div>';
  }
  $('#mes-ant').addEventListener('click', function () { ref.setMonth(ref.getMonth() - 1); renderAgenda(); });
  $('#mes-prox').addEventListener('click', function () { ref.setMonth(ref.getMonth() + 1); renderAgenda(); });

  /* ---------- funil ---------- */
  function renderFunil() {
    $('#funil').innerHTML = STATUS.map(function (st, i) {
      var cards = ordenados().filter(function (s) { return s.status === st.k; });
      return '<section class="coluna" aria-label="' + st.l + '"><header><h3>' + st.l + ' <span>' + cards.length + '</span></h3><p>' + st.d + '</p></header>' +
        (cards.length ? cards.map(function (s) {
          var d = toDate(s.data), f = fin(s);
          return '<article class="card"><button type="button" class="card__abre" data-id="' + s.id + '"><strong>' + esc(s.tipo) + '</strong><span>' + d.getDate() + ' ' + MC[d.getMonth()] + ' · ' + esc(s.cidade) + '</span>' +
            '<span class="card__v">' + (f.cache ? brl(f.cache) : 'Sem valor ainda') + '</span></button>' +
            '<div class="card__mover">' + (i > 0 ? '<button type="button" data-mover="' + s.id + '" data-para="' + STATUS[i - 1].k + '" aria-label="Voltar para ' + STATUS[i - 1].l + '">‹</button>' : '') +
            (i < STATUS.length - 1 ? '<button type="button" data-mover="' + s.id + '" data-para="' + STATUS[i + 1].k + '">' + STATUS[i + 1].l + ' ›</button>' : '') + '</div></article>';
        }).join('') : '<p class="vazio">Nada aqui.</p>') + '</section>';
    }).join('');
  }

  /* ---------- financeiro ---------- */
  function renderFin() {
    var sel = $('#periodo'), meses = {};
    shows.forEach(function (s) { meses[s.data.slice(0, 7)] = 1; });
    var ks = Object.keys(meses).sort();
    var antes = sel.value;
    if (!sel.dataset.ok) {
      sel.innerHTML = '<option value="">Todos</option>' + ks.map(function (k) { var p = k.split('-'); return '<option value="' + k + '">' + MES[+p[1] - 1] + ' ' + p[0] + '</option>'; }).join('');
      sel.dataset.ok = 1; sel.value = ks.indexOf(antes) > -1 ? antes : '';
    }
    var per = sel.value;
    var lista = ordenados().filter(function (s) { return (s.status === 'fechado' || s.status === 'realizado') && (!per || s.data.slice(0, 7) === per); });
    var t = lista.reduce(function (a, s) { var f = fin(s); a.c += f.cache; a.ag += f.agencia; a.cu += f.custos; a.r += f.resultado; return a; }, { c: 0, ag: 0, cu: 0, r: 0 });
    $('#kpis').innerHTML = '<div><small>Cachês</small><span>' + brl(t.c) + '</span></div><div><small>Agência</small><span>' + brl(t.ag) + '</span></div><div><small>Banda e custos</small><span>' + brl(t.cu) + '</span></div><div class="kpis__r"><small>Fica com a dupla</small><span>' + brl(t.r) + '</span></div>';
    $('#fin').innerHTML = '<caption>Só shows fechados e realizados. Toque na linha para editar.</caption><thead><tr><th scope="col">Data</th><th scope="col">Show</th><th scope="col" class="n">Cachê</th><th scope="col" class="n">Agência</th><th scope="col" class="n">Banda</th><th scope="col" class="n">Transporte e outros</th><th scope="col" class="n">Resultado</th></tr></thead><tbody>' +
      (lista.length ? lista.map(function (s) {
        var f = fin(s), d = toDate(s.data);
        return '<tr data-id="' + s.id + '" tabindex="0"><td>' + d.getDate() + ' ' + MC[d.getMonth()] + '</td><td><strong>' + esc(s.tipo) + '</strong><br><small>' + esc(s.local) + '</small></td><td class="n">' + brl(f.cache) + '</td><td class="n">' + brl(f.agencia) + '</td><td class="n">' + brl(num(s.d_banda)) + '</td><td class="n">' + brl(num(s.d_transporte) + num(s.d_outros)) + '</td><td class="n ' + (f.resultado < 0 ? 'neg' : 'pos') + '">' + brl(f.resultado) + '</td></tr>';
      }).join('') : '<tr><td colspan="7" class="vazio">Nenhum show fechado neste período.</td></tr>') + '</tbody>';
  }
  $('#periodo').addEventListener('change', renderFin);

  /* ---------- equipe ---------- */
  function renderEquipe() {
    var prox = ordenados().filter(function (s) { return s.data >= hoje() && s.status === 'fechado'; })[0];
    $('#equipe').innerHTML = EQUIPE.map(function (p) {
      return '<li><span class="equipe__ini" aria-hidden="true">' + esc(p.nome.slice(0, 1)) + '</span><div><strong>' + esc(p.nome) + '</strong><span>' + esc(p.papel) + '</span></div></li>';
    }).join('') + (prox ? '<li class="equipe__prox"><div><strong>Próximo show fechado</strong><span>' + esc(prox.tipo) + ' · ' + toDate(prox.data).getDate() + ' ' + MC[toDate(prox.data).getMonth()] + ' · banda ' + (prox.checks && prox.checks.banda ? 'confirmada' : '<em>a confirmar</em>') + '</span></div></li>' : '');
  }

  /* ---------- ficha do show ---------- */
  var ficha = $('#ficha'), form = $('#ficha-form'), atual = null;
  function resultadoFicha() {
    var s = {}; ['cache', 'd_banda', 'd_transporte', 'd_outros', 'agencia_pct'].forEach(function (k) { s[k] = form[k].value; });
    var f = fin(s);
    $('#ficha-res').innerHTML = 'Cachê ' + brl(f.cache) + ' − agência ' + brl(f.agencia) + ' − custos ' + brl(f.custos) + ' = <strong>' + brl(f.resultado) + '</strong> para a dupla';
  }
  function abrirFicha(id) {
    atual = id ? shows.find(function (s) { return s.id === id; }) : null;
    var s = atual || { data: hoje(), hora: '21:00', tipo: 'Casamento', status: 'pedido', local: '', cidade: 'Curitiba', contratante: '', cache: '', d_banda: '', d_transporte: '', d_outros: '', agencia_pct: 10, checks: {} };
    $('#ficha-t').textContent = atual ? 'Editar show' : 'Novo show';
    ['data', 'hora', 'tipo', 'status', 'local', 'cidade', 'contratante', 'cache', 'd_banda', 'd_transporte', 'd_outros', 'agencia_pct'].forEach(function (k) { form[k].value = s[k] == null ? '' : s[k]; });
    $('#checks').innerHTML = CHECKS.map(function (c) { return '<label class="gc-opcao"><input type="checkbox" name="ck_' + c.k + '"' + (s.checks && s.checks[c.k] ? ' checked' : '') + '><span>' + c.l + '</span></label>'; }).join('');
    $('#apagar').hidden = !atual;
    $('#gcal').href = gcalLink(s); $('#gcal').hidden = !atual;
    resultadoFicha();
    ficha.showModal();
  }
  form.addEventListener('input', resultadoFicha);
  form.addEventListener('submit', function (e) {
    var acao = e.submitter && e.submitter.value;
    if (acao === 'apagar') { shows = shows.filter(function (s) { return s !== atual; }); gravar(); tudo(); toast('Show apagado'); return; }
    if (acao !== 'salvar') return;
    if (!form.data.value) { e.preventDefault(); form.data.focus(); return; }
    var s = atual || { id: 's' + Date.now().toString(36) };
    ['data', 'hora', 'tipo', 'status', 'local', 'cidade', 'contratante'].forEach(function (k) { s[k] = form[k].value.trim(); });
    ['cache', 'd_banda', 'd_transporte', 'd_outros', 'agencia_pct'].forEach(function (k) { s[k] = num(form[k].value); });
    s.checks = {}; CHECKS.forEach(function (c) { if (form['ck_' + c.k].checked) s.checks[c.k] = 1; });
    if (!atual) shows.push(s);
    gravar(); tudo(); toast(atual ? 'Show salvo' : 'Show criado');
  });

  document.addEventListener('click', function (e) {
    var ab = e.target.closest('[data-id]'); var mv = e.target.closest('[data-mover]');
    if (mv) { var s = shows.find(function (x) { return x.id === mv.dataset.mover; }); s.status = mv.dataset.para; gravar(); tudo(); toast('Movido para ' + statusL(s.status)); return; }
    if (ab && !ab.closest('dialog')) abrirFicha(ab.dataset.id);
  });
  $('#fin').addEventListener('keydown', function (e) { var tr = e.target.closest('tr[data-id]'); if (tr && e.key === 'Enter') abrirFicha(tr.dataset.id); });
  $('#novo').addEventListener('click', function () { abrirFicha(null); });
  $('#zerar').addEventListener('click', function () { shows = exemplo(); gravar(); $('#periodo').dataset.ok = ''; tudo(); toast('Exemplo restaurado'); });

  function tudo() { renderAgenda(); renderFunil(); $('#periodo').dataset.ok = ''; renderFin(); renderEquipe(); }
  tudo();
})();
