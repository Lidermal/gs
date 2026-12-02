/* ═══ TERMO PRINT — DTI Grupo Claudino ═══
   Resolve o modelo original (pdf2htmlEX) em qualquer caminho, aceita upload local,
   clona as linhas 3 e 4 dos nós reais da linha 2 e imprime/visualiza em A4. */
(function () {
  'use strict';

  var LS = { voke: 'prog_modelo_voke', imv: 'prog_modelo_imv' };
  var NOMES = {
    voke: ['termo.html', 'termohtml.txt', 'Termo.html'],
    imv: ['termo1.html', 'termo1html.txt', 'Termo1.html']
  };
  var PASTAS = ['', '../', 'prog/', '/prog/', 'modelos/', '/'];
  var cacheUrl = { voke: null, imv: null };

  var INI = '<div class="c x6 y21 w2 h5">';
  var FIM = '<div class="t m0 x5 h7 y23';

  var CSS =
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
    '.celula-extra{border-left:0.5pt solid #000;border-bottom:0.5pt solid #000;}' +
    '.celula-extra.ultima-coluna{border-right:0.5pt solid #000;}' +
    '#pf1.n3 .y23{bottom:255.773333pt;}#pf1.n3 .y24{bottom:226.066533pt;}#pf1.n3 .y25{bottom:194.733200pt;}' +
    '#pf1.n3 .y26{bottom:168.733200pt;}#pf1.n3 .y27{bottom:143.066533pt;}#pf1.n3 .y28{bottom:125.066533pt;}' +
    '#pf1.n3 .y29{bottom:104.373333pt;}#pf1.n3 .y2a{bottom:83.699866pt;}#pf1.n3 .y2b{bottom:62.033333pt;}' +
    '#pf1.n3 .y2c{bottom:49.033333pt;}#pf1.n3 .y2d{bottom:34.033333pt;}' +
    '#pf1.n4 .y23{bottom:221.106667pt;}#pf1.n4 .y24{bottom:208pt;}#pf1.n4 .y25{bottom:181.333333pt;}' +
    '#pf1.n4 .y26{bottom:158.666667pt;}#pf1.n4 .y27{bottom:137.333333pt;}#pf1.n4 .y28{bottom:120pt;}' +
    '#pf1.n4 .y29{bottom:98.666667pt;}#pf1.n4 .y2a{bottom:78pt;}#pf1.n4 .y2b{bottom:60pt;}' +
    '#pf1.n4 .y2c{bottom:47.333333pt;}#pf1.n4 .y2d{bottom:34pt;}}' +
    '.barra-termo{position:fixed;top:0;left:0;right:0;height:54px;z-index:99999;background:#0b1220;' +
    'border-bottom:2px solid #2563eb;display:flex;align-items:center;justify-content:center;gap:12px;' +
    'padding:0 16px;font-family:"Segoe UI",Tahoma,sans-serif}' +
    '.barra-termo .bt-tag{background:#1a2a47;color:#93c5fd;font-size:10px;font-weight:800;padding:4px 10px;border-radius:99px;letter-spacing:.7px}' +
    '.barra-termo .bt-info{color:#e8eefb;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.barra-termo button{border:0;border-radius:8px;padding:9px 16px;font-size:13px;font-weight:700;cursor:pointer}' +
    '.barra-termo .bt-imp{background:#2563eb;color:#fff}.barra-termo .bt-imp:hover{background:#1d4ed8}' +
    '.barra-termo .bt-fec{background:#26395c;color:#e8eefb}.barra-termo .bt-fec:hover{background:#33476e}' +
    '@media screen{#page-container{top:54px!important}#sidebar{top:54px!important}}' +
    '@media print{.barra-termo{display:none!important}}' +
    '</style>';

  function esc_(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function f_(v) { return '<span style="font-family:Calibri; font-weight:bold; font-style:italic;">' + esc_(v) + '</span>'; }
  function avisar(t, a, b) { if (typeof window.toast === 'function') window.toast(t, a, b); else if (t === 'err') window.alert(a + '\n' + b); }

  function pareceModelo(txt) {
    if (!txt || txt.length < 400) return false;
    if (/\{\{DESC1\}\}/.test(txt)) return true;
    return /pdf2htmlEX/i.test(txt) && /id="pf1"/.test(txt);
  }

  function candidatos(tipo) {
    var base = location.pathname.replace(/[^/]*$/, '');
    var nomes = NOMES[tipo] || NOMES.voke;
    var pastas = PASTAS.concat([base]);
    var out = [];
    pastas.forEach(function (p) {
      nomes.forEach(function (n) { var u = p + n; if (out.indexOf(u) === -1) out.push(u); });
    });
    return out;
  }

  function local(tipo) { try { return localStorage.getItem(LS[tipo]) || ''; } catch (e) { return ''; } }

  function salvar(tipo, html) {
    if (!pareceModelo(html)) return { ok: false, message: 'O arquivo não parece ser o termo convertido do PDF (não achei {{DESC1}} nem a marcação pdf2htmlEX).' };
    try { localStorage.setItem(LS[tipo], html); } catch (e) { return { ok: false, message: 'Arquivo grande demais para salvar neste navegador.' }; }
    return { ok: true, bytes: html.length };
  }

  function limpar(tipo) { try { localStorage.removeItem(LS[tipo]); } catch (e) {} cacheUrl[tipo] = null; }

  async function resolver(tipo, forcar) {
    var l = local(tipo);
    if (l && pareceModelo(l)) return { html: l, origem: 'local', url: 'enviado pelo painel' };
    if (!forcar && cacheUrl[tipo]) {
      try {
        var rc = await fetch(cacheUrl[tipo], { cache: 'no-cache' });
        if (rc.ok) { var tc = await rc.text(); if (pareceModelo(tc)) return { html: tc, origem: 'servidor', url: cacheUrl[tipo] }; }
      } catch (e) {}
      cacheUrl[tipo] = null;
    }
    var lista = candidatos(tipo);
    for (var i = 0; i < lista.length; i++) {
      try {
        var r = await fetch(lista[i], { cache: 'no-cache' });
        if (!r.ok) continue;
        var txt = await r.text();
        if (pareceModelo(txt)) { cacheUrl[tipo] = lista[i]; return { html: txt, origem: 'servidor', url: lista[i] }; }
      } catch (e) {}
    }
    return null;
  }

  async function diagnosticar() {
    var res = [];
    for (var tipo of ['voke', 'imv']) {
      var l = local(tipo);
      res.push({ tipo: tipo, url: 'armazenamento local', ok: !!l, info: l ? (l.length + ' caracteres salvos') : 'vazio' });
      var lista = candidatos(tipo).slice(0, 12);
      for (var i = 0; i < lista.length; i++) {
        var ok = false, info = '';
        try {
          var r = await fetch(lista[i], { cache: 'no-cache' });
          if (r.ok) { var t = await r.text(); ok = pareceModelo(t); info = ok ? 'modelo válido' : 'respondeu, mas não é o termo'; }
          else info = 'HTTP ' + r.status;
        } catch (e) { info = 'falha de rede'; }
        res.push({ tipo: tipo, url: lista[i], ok: ok, info: info });
        if (ok) break;
      }
    }
    return res;
  }

  function injetar(html) {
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

  function preencher(html, t, eq) {
    for (var i = 1; i <= 4; i++) {
      var e = eq[i - 1] || {};
      html = html
        .replace(new RegExp('\\{\\{DESC' + i + '\\}\\}', 'g'), f_(e.desc))
        .replace(new RegExp('\\{\\{MARCA' + i + '\\}\\}', 'g'), f_(e.marca))
        .replace(new RegExp('\\{\\{INV' + i + '\\}\\}', 'g'), f_(e.inv))
        .replace(new RegExp('\\{\\{SERIE' + i + '\\}\\}', 'g'), f_(e.serie));
    }
    return html
      .replace(/\{\{ID_CHAMADO\}\}/g, '<span style="font-family:Calibri; font-weight:bold;">' + esc_(t.id) + '</span>')
      .replace(/\{\{COLABORADOR\}\}/g, esc_(t.colaborador))
      .replace(/\{\{LOJA\}\}/g, esc_(t.loja));
  }

  function barra(doc, t, qtd) {
    var d = doc.createElement('div');
    d.className = 'barra-termo';
    d.innerHTML = '<span class="bt-tag">' + esc_((t.tipo || 'voke').toUpperCase()) + '</span>' +
      '<span class="bt-info">Chamado #' + esc_(t.id) + ' &nbsp;•&nbsp; ' + esc_(t.colaborador || '') +
      ' &nbsp;•&nbsp; ' + qtd + ' equipamento' + (qtd === 1 ? '' : 's') + '</span>' +
      '<button class="bt-imp" type="button">Imprimir / Salvar PDF</button>' +
      '<button class="bt-fec" type="button">Fechar</button>';
    d.querySelector('.bt-imp').onclick = function () { doc.defaultView.focus(); doc.defaultView.print(); };
    d.querySelector('.bt-fec').onclick = function () { doc.defaultView.close(); };
    doc.body.appendChild(d);
  }

  function estado(doc, qtd) {
    var pf = doc.getElementById('pf1'), l3 = doc.getElementById('linha3'), l4 = doc.getElementById('linha4');
    if (l3) l3.style.display = qtd >= 3 ? 'block' : 'none';
    if (l4) l4.style.display = qtd >= 4 ? 'block' : 'none';
    if (pf) { pf.classList.remove('n3', 'n4'); if (qtd >= 4) pf.classList.add('n4'); else if (qtd === 3) pf.classList.add('n3'); }
    var pc = doc.querySelector('.pc');
    if (pc) { pc.classList.add('opened'); pc.style.display = 'block'; }
  }

  async function abrir(t, opts) {
    opts = opts || {};
    if (!t) return;
    var tipo = (t.tipo || 'voke').toLowerCase() === 'imv' ? 'imv' : 'voke';
    var eq = (t.equipamentos || (t.equip ? [t.equip] : [])).slice(0, 4);
    var qtd = eq.length;

    var achado = await resolver(tipo);
    if (!achado) {
      avisar('err', 'Modelo não encontrado', 'Abra "Arquivos" no menu e envie o ' + (tipo === 'imv' ? 'termo1.html' : 'termo.html') + ' original.');
      if (typeof window.irArquivos === 'function') window.irArquivos();
      return;
    }

    var inj = injetar(achado.html);
    if (!inj.ok && qtd > 2) avisar('warn', 'Modelo incompatível', 'As linhas 3 e 4 não puderam ser geradas; saindo com 2 equipamentos.');
    var html = inj.html;
    if (html.indexOf('id="css-4-equip"') === -1) html = html.replace('</head>', CSS + '</head>');
    html = preencher(html, t, eq);

    var win = window.open('', '_blank');
    if (!win) { avisar('warn', 'Pop-up bloqueado', 'Libere os pop-ups deste site para visualizar o termo.'); return; }
    win.document.open(); win.document.write(html); win.document.close();

    var pronto = false;
    function fim() {
      if (pronto) return; pronto = true;
      try {
        estado(win.document, qtd);
        if (!win.document.querySelector('.barra-termo')) barra(win.document, t, qtd);
      } catch (e) { return; }
      if (opts.autoPrint !== false) {
        setTimeout(function () { if (!win.closed) { win.focus(); win.print(); } }, 700);
      } else {
        win.focus();
      }
    }
    if (win.document.readyState === 'complete') setTimeout(fim, 140);
    else win.addEventListener('load', function () { setTimeout(fim, 140); });
    setTimeout(fim, 1600);
  }

  window.TermosModelos = {
    candidatos: candidatos, local: local, salvar: salvar, limpar: limpar,
    resolver: resolver, diagnosticar: diagnosticar, pareceModelo: pareceModelo
  };
  window.imprimirTermo = function (t) { return abrir(t, { autoPrint: true }); };
  window.visualizarTermo = function (t) { return abrir(t, { autoPrint: false }); };
})();
