/* ═══ TERMO PRINT · DTI Grupo Claudino ═══
   Usa os modelos EMBUTIDOS (termos-modelos.js). Sem fetch, sem upload.
   A tabela é montada com o número exato de equipamentos: 1 item = 1 linha,
   2 itens = 2 linhas, etc. Linhas vazias não são desenhadas.
   [ALTERAÇÃO] Mouse e teclado não exigem inventário — são considerados
   itens válidos mesmo sem INV/Série preenchidos. */
(function () {
  'use strict';

  var LOGO_FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%230b1220'/%3E%3Cpath d='M16 18h32v8H37v22H27V26H16z' fill='%233b82f6'/%3E%3Ccircle cx='47' cy='45' r='5' fill='%2306b6d4'/%3E%3C/svg%3E";

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function valor(v) {
    return '<span style="font-family:Calibri; font-weight:bold; font-style:italic;">' + esc(v || '') + '</span>';
  }
  function avisar(t, a, b) {
    if (typeof window.toast === 'function') window.toast(t, a, b);
    else if (t === 'err') window.alert(a + '\n' + b);
  }
  function logoAtual() { return window.TERMO_LOGO_URL || LOGO_FALLBACK; }

  /* [ALTERAÇÃO] Itens válidos: periféricos (mouse/teclado) valem mesmo sem INV/Série */
  function isPerifericoSemInv(desc) {
    var d = String(desc || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return /\bmouse\b/.test(d) || /\bteclado\b/.test(d) || /\bmous\b/.test(d);
  }
  function itensValidos(lista) {
    return (lista || []).filter(function (e) {
      if (!e) return false;
      var desc = String(e.desc || '').trim();
      var marca = String(e.marca || '').trim();
      var inv = String(e.inv || '').trim();
      var serie = String(e.serie || '').trim();
      if (!desc || !marca) return false;
      if (isPerifericoSemInv(desc)) return true;
      return inv || serie;
    }).slice(0, 4);
  }

  function preencher(t, equips) {
    var tipo = (t.tipo || 'voke').toLowerCase() === 'imv' ? 'imv' : 'voke';
    var html = (window.TERMOS_HTML && window.TERMOS_HTML[tipo]) || '';
    if (!html) return null;

    var n = Math.max(1, Math.min(4, equips.length));

    var tabela = (typeof window.TERMOS_TABELA === 'function') ? window.TERMOS_TABELA(n) : '';
    html = html.replace(/\{\{TABELA\}\}/g, tabela);

    html = html.replace(/\{\{LOGO_URL\}\}/g, logoAtual());

    for (var i = 1; i <= 4; i++) {
      var e = equips[i - 1] || {};
      html = html
        .replace(new RegExp('\\{\\{DESC' + i + '\\}\\}', 'g'), valor(e.desc))
        .replace(new RegExp('\\{\\{MARCA' + i + '\\}\\}', 'g'), valor(e.marca))
        .replace(new RegExp('\\{\\{INV' + i + '\\}\\}', 'g'), valor(e.inv))
        .replace(new RegExp('\\{\\{SERIE' + i + '\\}\\}', 'g'), valor(e.serie));
    }
    return html
      .replace(/\{\{ID_CHAMADO\}\}/g, '<span style="font-family:Calibri; font-weight:bold;">' + esc(t.id) + '</span>')
      .replace(/\{\{COLABORADOR\}\}/g, esc(t.colaborador))
      .replace(/\{\{LOJA\}\}/g, esc(t.loja));
  }

  function abrir(t, opts) {
    opts = opts || {};
    if (!t) return;
    var bruto = t.equipamentos || (t.equip ? [t.equip] : []);
    var equips = itensValidos(bruto);
    var qtd = equips.length || 1;

    var html = preencher(t, equips);
    if (!html) { avisar('err', 'Modelo indisponível', 'O arquivo termos-modelos.js não foi carregado.'); return; }

    var win = window.open('', '_blank');
    if (!win) { avisar('warn', 'Pop-up bloqueado', 'Libere os pop-ups deste site para visualizar o termo.'); return; }
    win.document.open(); win.document.write(html); win.document.close();

    var pronto = false;
    function fim() {
      if (pronto || win.closed) return;
      pronto = true;
      try {
        var info = win.document.getElementById('btInfo');
        if (info) {
          info.textContent = 'Chamado #' + t.id + '  •  ' + (t.colaborador || '') +
            '  •  ' + (t.loja || '') + '  •  ' + qtd + ' equipamento' + (qtd === 1 ? '' : 's');
        }
        var img = win.document.querySelector('.logo-ti');
        if (img) img.onerror = function () { this.onerror = null; this.src = LOGO_FALLBACK; };
      } catch (e) { return; }
      if (opts.autoPrint !== false) {
        setTimeout(function () { if (!win.closed) { win.focus(); win.print(); } }, 600);
      } else { win.focus(); }
    }
    if (win.document.readyState === 'complete') setTimeout(fim, 120);
    else win.addEventListener('load', function () { setTimeout(fim, 120); });
    setTimeout(fim, 1500);
  }

  window.imprimirTermo = function (t) { return abrir(t, { autoPrint: true }); };
  window.visualizarTermo = function (t) { return abrir(t, { autoPrint: false }); };
  window.TermosModelos = {
    embutido: true,
    tipos: ['voke', 'imv'],
    tem: function (tipo) { return !!(window.TERMOS_HTML && window.TERMOS_HTML[tipo]); },
    tamanho: function (tipo) {
      var h = window.TERMOS_HTML && window.TERMOS_HTML[tipo];
      return h ? Math.round(h.length / 1024) : 0;
    },
    definirLogo: function (url) { window.TERMO_LOGO_URL = url || ''; }
  };
})();
