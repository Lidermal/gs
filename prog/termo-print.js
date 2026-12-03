/* ═══════════════════════════════════════════════════════════════
   TERMO PRINT · DTI Grupo Claudino
   Preserva INTEGRALMENTE o documento convertido do PDF:
   fontes embutidas, imagem de fundo, grade, logotipo e textos.
   Nada é substituído — apenas preenche e, se o modelo for antigo
   (2 linhas), clona os nós REAIS da linha 2 para gerar 3 e 4.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var ARQ = {
    voke: ['termo.html', 'termohtml.txt', 'TERMO_1 PC_a_PC_Voke.html', 'Termo.html', 'termo_voke.html'],
    imv:  ['termo1.html', 'termo1html.txt', 'TERMO_1 PC_a_PC_IMV.html', 'Termo1.html', 'termo_imv.html']
  };
  var LS = { voke: 'prog_modelo_voke', imv: 'prog_modelo_imv' };
  var cache = { voke: null, imv: null };

  var INI = '<div class="c x6 y21 w2 h5">';
  var FIM = '<div class="t m0 x5 h7 y23';

  /* CSS só para modelos ANTIGOS de 2 linhas. Traço 0.5pt = grade original. */
  var CSS_LEGADO =
    '<style id="css-4-equip">' +
    '.yR3{bottom:196.080000px;}.yR4{bottom:170.080000px;}' +
    '.celula-extra{border-left:1px solid #000;border-bottom:1px solid #000;box-sizing:border-box;}' +
    '.celula-extra.ultima-coluna{border-right:1px solid #000;}' +
    '#pf1.n3 .y23{bottom:191.830000px;}#pf1.n3 .y24{bottom:169.549900px;}#pf1.n3 .y25{bottom:146.049900px;}' +
    '#pf1.n3 .y26{bottom:126.549900px;}#pf1.n3 .y27{bottom:107.299900px;}#pf1.n3 .y28{bottom:93.799900px;}' +
    '#pf1.n3 .y29{bottom:78.280000px;}#pf1.n3 .y2a{bottom:62.774900px;}#pf1.n3 .y2b{bottom:46.525000px;}' +
    '#pf1.n3 .y2c{bottom:36.775000px;}#pf1.n3 .y2d{bottom:25.525000px;}' +
    '#pf1.n4 .y23{bottom:165.830000px;}#pf1.n4 .y24{bottom:156px;}#pf1.n4 .y25{bottom:136px;}' +
    '#pf1.n4 .y26{bottom:119px;}#pf1.n4 .y27{bottom:103px;}#pf1.n4 .y28{bottom:90px;}' +
    '#pf1.n4 .y29{bottom:74px;}#pf1.n4 .y2a{bottom:58.5px;}#pf1.n4 .y2b{bottom:45px;}' +
    '#pf1.n4 .y2c{bottom:35.5px;}#pf1.n4 .y2d{bottom:25.5px;}' +
    '@media print{' +
    '.yR3{bottom:261.440000pt;}.yR4{bottom:226.773333pt;}' +
    '.celula-extra{border-left:.5pt solid #000;border-bottom:.5pt solid #000;}' +
    '.celula-extra.ultima-coluna{border-right:.5pt solid #000;}' +
    '#pf1.n3 .y23{bottom:255.773333pt;}#pf1.n3 .y24{bottom:226.066533pt;}#pf1.n3 .y25{bottom:194.733200pt;}' +
    '#pf1.n3 .y26{bottom:168.733200pt;}#pf1.n3 .y27{bottom:143.066533pt;}#pf1.n3 .y28{bottom:125.066533pt;}' +
    '#pf1.n3 .y29{bottom:104.373333pt;}#pf1.n3 .y2a{bottom:83.699866pt;}#pf1.n3 .y2b{bottom:62.033333pt;}' +
    '#pf1.n3 .y2c{bottom:49.033333pt;}#pf1.n3 .y2d{bottom:34.033333pt;}' +
    '#pf1.n4 .y23{bottom:221.106667pt;}#pf1.n4 .y24{bottom:208pt;}#pf1.n4 .y25{bottom:181.333333pt;}' +
    '#pf1.n4 .y26{bottom:158.666667pt;}#pf1.n4 .y27{bottom:137.333333pt;}#pf1.n4 .y28{bottom:120pt;}' +
    '#pf1.n4 .y29{bottom:98.666667pt;}#pf1.n4 .y2a{bottom:78pt;}#pf1.n4 .y2b{bottom:60pt;}' +
    '#pf1.n4 .y2c{bottom:47.333333pt;}#pf1.n4 .y2d{bottom:34pt;}}' +
    '</style>';

  /* Barra de pré-visualização: existe só na tela, nunca na impressão. */
  var CSS_BARRA =
    '<style id="css-barra-termo">' +
    '.barra-termo{position:fixed;top:0;left:0;right:0;height:56px;z-index:2147483000;' +
    'background:linear-gradient(115deg,#060b16,#101c31 55%,#1b1442);' +
    'border-bottom:2px solid #2563eb;display:flex;align-items:center;justify-content:center;' +
    'gap:12px;padding:0 16px;font-family:"Segoe UI",Inter,Tahoma,sans-serif;' +
    'box-shadow:0 6px 22px rgba(4,8,18,.5)}' +
    '.barra-termo .bt-tag{background:#1a2a47;color:#93c5fd;font-size:10px;font-weight:800;' +
    'padding:5px 11px;border-radius:99px;letter-spacing:.9px;flex:0 0 auto}' +
    '.barra-termo .bt-info{color:#e8eefb;font-size:13px;font-weight:600;white-space:nowrap;' +
    'overflow:hidden;text-overflow:ellipsis;max-width:46vw}' +
    '.barra-termo .bt-info em{color:#7f93b5;font-style:normal;font-weight:500}' +
    '.barra-termo button{border:0;border-radius:9px;padding:10px 18px;font-size:13px;' +
    'font-weight:700;cursor:pointer;transition:background .16s,transform .12s;flex:0 0 auto}' +
    '.barra-termo button:active{transform:translateY(1px)}' +
    '.barra-termo .bt-imp{background:#2563eb;color:#fff}' +
    '.barra-termo .bt-imp:hover{background:#1d4ed8}' +
    '.barra-termo .bt-fec{background:#26395c;color:#e8eefb}' +
    '.barra-termo .bt-fec:hover{background:#33476e}' +
    '@media screen{#page-container{top:56px!important}#sidebar{top:56px!important}}' +
    '@media print{.barra-termo{display:none!important}}' +
    '</style>';

  function esc_(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Padrão do sistema antigo: valores em Calibri negrito itálico. */
  function f_(v) {
    return '<span style="font-family:Calibri; font-weight:bold; font-style:italic;">' + esc_(v) + '</span>';
  }
  function avisar(t, a, b) {
    if (typeof window.toast === 'function') window.toast(t, a, b);
    else if (t === 'err') window.alert(a + '\n' + b);
  }

  function pareceModelo(txt) {
    if (!txt || txt.length < 400) return false;
    if (/id="pf1"/.test(txt) && /pdf2htmlEX|class="pc/.test(txt)) return true;
    return /\{\{DESC1\}\}/.test(txt) || /Equipamento\s*1/.test(txt);
  }
  function nativo4(html) {
    return /\{\{DESC4\}\}/.test(html) || /Equipamento\s*4/.test(html) ||
           /data-equip-rows\s*=\s*["']4["']/.test(html);
  }

  function candidatos(tipo) {
    var base = location.pathname.replace(/[^/]*$/, '');
    var pastas = ['', base, '../', 'prog/', '/prog/', 'modelos/', '/'];
    var out = [];
    pastas.forEach(function (p) {
      (ARQ[tipo] || []).forEach(function (n) {
        var u = p + n;
        if (out.indexOf(u) === -1) out.push(u);
      });
    });
    return out;
  }

  function localGet(tipo) { try { return localStorage.getItem(LS[tipo]) || ''; } catch (e) { return ''; } }
  function localSet(tipo, html) {
    if (!pareceModelo(html)) return { ok: false, message: 'Este arquivo não é o termo convertido do PDF.' };
    try { localStorage.setItem(LS[tipo], html); } catch (e) { return { ok: false, message: 'Arquivo grande demais para o navegador.' }; }
    cache[tipo] = null;
    return { ok: true, bytes: html.length };
  }
  function localDel(tipo) { try { localStorage.removeItem(LS[tipo]); } catch (e) {} cache[tipo] = null; }

  async function resolver(tipo) {
    var l = localGet(tipo);
    if (l && pareceModelo(l)) return { html: l, origem: 'local', url: 'enviado pelo painel' };
    if (cache[tipo]) return cache[tipo];
    var lista = candidatos(tipo);
    for (var i = 0; i < lista.length; i++) {
      try {
        var r = await fetch(lista[i], { cache: 'no-cache' });
        if (!r.ok) continue;
        var txt = await r.text();
        if (pareceModelo(txt)) {
          cache[tipo] = { html: txt, origem: 'servidor', url: lista[i] };
          return cache[tipo];
        }
      } catch (e) {}
    }
    return null;
  }

  async function diagnosticar() {
    var res = [];
    for (var tipo of ['voke', 'imv']) {
      var l = localGet(tipo);
      res.push({ tipo: tipo, url: 'armazenamento local', ok: !!l, info: l ? Math.round(l.length / 1024) + ' KB salvos' : 'vazio' });
      var lista = candidatos(tipo).slice(0, 10);
      for (var i = 0; i < lista.length; i++) {
        var ok = false, info = '';
        try {
          var r = await fetch(lista[i], { cache: 'no-cache' });
          if (r.ok) {
            var t = await r.text();
            ok = pareceModelo(t);
            info = ok ? (nativo4(t) ? 'modelo válido · 4 linhas nativas' : 'modelo válido · 2 linhas (expande)') : 'respondeu, não é o termo';
          } else info = 'HTTP ' + r.status;
        } catch (e) { info = 'sem resposta'; }
        res.push({ tipo: tipo, url: lista[i], ok: ok, info: info });
        if (ok) break;
      }
    }
    return res;
  }

  /* Clona os nós reais da linha 2 — mesmas classes, fontes e posições. */
  function expandir(html) {
    if (html.indexOf('id="linha3"') !== -1) return { html: html, ok: true };
    var i = html.indexOf(INI); if (i < 0) return { html: html, ok: false };
    var j = html.indexOf(FIM, i); if (j < 0) return { html: html, ok: false };
    var bloco = html.slice(i, j), extra = '';
    [3, 4].forEach(function (n) {
      var b = bloco
        .replace(/ y21 /g, ' yR' + n + ' ')
        .replace(/\{\{DESC2\}\}/g, '{{DESC' + n + '}}')
        .replace(/\{\{MARCA2\}\}/g, '{{MARCA' + n + '}}')
        .replace(/\{\{INV2\}\}/g, '{{INV' + n + '}}')
        .replace(/\{\{SERIE2\}\}/g, '{{SERIE' + n + '}}')
        .replace(/class="c /g, 'class="c celula-extra ')
        .replace('class="c celula-extra xa ', 'class="c celula-extra ultima-coluna xa ');
      extra += '<div id="linha' + n + '" style="display:none">' + b + '</div>';
    });
    return { html: html.slice(0, j) + extra + html.slice(j), ok: true };
  }

  /* Aceita os dois padrões: {{TOKEN}} e os literais do documento novo. */
  function preencher(html, t, eq) {
    for (var i = 1; i <= 4; i++) {
      var e = eq[i - 1] || {};
      html = html
        .replace(new RegExp('\\{\\{DESC' + i + '\\}\\}', 'g'), f_(e.desc))
        .replace(new RegExp('\\{\\{MARCA' + i + '\\}\\}', 'g'), f_(e.marca))
        .replace(new RegExp('\\{\\{INV' + i + '\\}\\}', 'g'), f_(e.inv))
        .replace(new RegExp('\\{\\{SERIE' + i + '\\}\\}', 'g'), f_(e.serie))
        .replace(new RegExp('Equipamento\\s*' + i + '(?![0-9])', 'g'), f_(e.desc))
        .replace(new RegExp('Marca' + i + '(?![0-9])', 'g'), f_(e.marca))
        .replace(new RegExp('Inv' + i + '(?![0-9])', 'g'), f_(e.inv))
        .replace(new RegExp('Serie' + i + '(?![0-9])', 'g'), f_(e.serie));
    }
    var idHtml = '<span style="font-family:Calibri; font-weight:bold;">' + esc_(t.id) + '</span>';
    return html
      .replace(/\{\{ID_CHAMADO\}\}/g, idHtml)
      .replace(/x{4,}/g, idHtml)
      .replace(/\{\{COLABORADOR\}\}/g, esc_(t.colaborador))
      .replace(/\{\{LOJA\}\}/g, esc_(t.loja));
  }

  function barra(doc, t, qtd) {
    var d = doc.createElement('div');
    d.className = 'barra-termo';
    d.innerHTML =
      '<span class="bt-tag">' + esc_((t.tipo || 'voke').toUpperCase()) + '</span>' +
      '<span class="bt-info">Chamado #' + esc_(t.id) + ' <em>·</em> ' + esc_(t.colaborador || '') +
      ' <em>·</em> ' + esc_(t.loja || '') + ' <em>·</em> ' + qtd + ' equipamento' + (qtd === 1 ? '' : 's') + '</span>' +
      '<button class="bt-imp" type="button">Imprimir / Salvar PDF</button>' +
      '<button class="bt-fec" type="button">Fechar</button>';
    d.querySelector('.bt-imp').onclick = function () { doc.defaultView.focus(); doc.defaultView.print(); };
    d.querySelector('.bt-fec').onclick = function () { doc.defaultView.close(); };
    doc.body.appendChild(d);
  }

  function estado(doc, qtd, nativo) {
    var pc = doc.querySelector('.pc');
    if (pc) { pc.classList.add('opened'); pc.style.display = 'block'; }
    if (nativo) return;
    var pf = doc.getElementById('pf1'), l3 = doc.getElementById('linha3'), l4 = doc.getElementById('linha4');
    if (l3) l3.style.display = qtd >= 3 ? 'block' : 'none';
    if (l4) l4.style.display = qtd >= 4 ? 'block' : 'none';
    if (pf) {
      pf.classList.remove('n3', 'n4');
      if (qtd >= 4) pf.classList.add('n4');
      else if (qtd === 3) pf.classList.add('n3');
    }
  }

  async function abrir(t, opts) {
    opts = opts || {};
    if (!t) return;
    var tipo = (t.tipo || 'voke').toLowerCase() === 'imv' ? 'imv' : 'voke';
    var eq = (t.equipamentos || (t.equip ? [t.equip] : [])).slice(0, 4);
    var qtd = eq.length;

    var achado = await resolver(tipo);
    if (!achado) {
      avisar('err', 'Modelo não encontrado', 'Abra "Arquivos" e envie o ' + (tipo === 'imv' ? 'termo1.html' : 'termo.html') + ' original convertido do PDF.');
      if (typeof window.irArquivos === 'function') window.irArquivos();
      return;
    }

    var html = achado.html;
    var nativo = nativo4(html);

    if (!nativo) {
      var ex = expandir(html);
      if (!ex.ok && qtd > 2) avisar('warn', 'Modelo antigo', 'Este modelo tem 2 linhas e não pôde ser expandido.');
      html = ex.html;
      if (html.indexOf('id="css-4-equip"') === -1) html = html.replace('</head>', CSS_LEGADO + '</head>');
    }
    if (html.indexOf('id="css-barra-termo"') === -1) html = html.replace('</head>', CSS_BARRA + '</head>');
    html = preencher(html, t, eq);

    var win = window.open('', '_blank');
    if (!win) { avisar('warn', 'Pop-up bloqueado', 'Libere os pop-ups deste site para visualizar o termo.'); return; }
    win.document.open(); win.document.write(html); win.document.close();

    var pronto = false;
    function fim() {
      if (pronto) return; pronto = true;
      try {
        estado(win.document, qtd, nativo);
        if (!win.document.querySelector('.barra-termo')) barra(win.document, t, qtd);
      } catch (e) { return; }
      if (opts.autoPrint !== false) {
        setTimeout(function () { if (!win.closed) { win.focus(); win.print(); } }, 800);
      } else { win.focus(); }
    }
    if (win.document.readyState === 'complete') setTimeout(fim, 150);
    else win.addEventListener('load', function () { setTimeout(fim, 150); });
    setTimeout(fim, 1800);
  }

  window.TermosModelos = {
    candidatos: candidatos, local: localGet, salvar: localSet, limpar: localDel,
    resolver: resolver, diagnosticar: diagnosticar, pareceModelo: pareceModelo, nativo4: nativo4
  };
  window.imprimirTermo = function (t) { return abrir(t, { autoPrint: true }); };
  window.visualizarTermo = function (t) { return abrir(t, { autoPrint: false }); };
})();
