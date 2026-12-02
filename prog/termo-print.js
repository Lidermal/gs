/* ============================================================
   TERMO PRINT — DTI Grupo Claudino
   Impressão fiel dos termos originais (pdf2htmlEX) com até 4 equipamentos.
   Os arquivos termo.html / termo1.html NÃO são modificados:
   as linhas 3 e 4 são clonadas da linha 2 real em tempo de execução.
   ============================================================ */
(function () {
  'use strict';

  var ARQUIVOS = { voke: 'termo.html', imv: 'termo1.html' };
  var MAX_EQUIP = 4;
  var ANC_INI = '<div class="c x6 y21 w2 h5">';
  var ANC_FIM = '<div class="t m0 x5 h7 y23';

  /* Geometria derivada da grade original: passo de 26px (34.666667pt no print).
     y21 = 222.08px → linha 3 = 196.08px → linha 4 = 170.08px.
     Traço das linhas novas em 0.5pt no print, igual à grade do documento. */
  var CSS_EXTRA =
    '<style id="css-4-equipamentos">' +
    '.yR3{bottom:196.080000px;}' +
    '.yR4{bottom:170.080000px;}' +
    '.celula-extra{border-left:1px solid #000;border-bottom:1px solid #000;box-sizing:border-box;}' +
    '.celula-extra.ultima-coluna{border-right:1px solid #000;}' +
    '#pf1.n3 .y23{bottom:191.830000px;}' +
    '#pf1.n3 .y24{bottom:169.549900px;}' +
    '#pf1.n3 .y25{bottom:146.049900px;}' +
    '#pf1.n3 .y26{bottom:126.549900px;}' +
    '#pf1.n3 .y27{bottom:107.299900px;}' +
    '#pf1.n3 .y28{bottom:93.799900px;}' +
    '#pf1.n3 .y29{bottom:78.280000px;}' +
    '#pf1.n3 .y2a{bottom:62.774900px;}' +
    '#pf1.n3 .y2b{bottom:46.525000px;}' +
    '#pf1.n3 .y2c{bottom:36.775000px;}' +
    '#pf1.n3 .y2d{bottom:25.525000px;}' +
    '#pf1.n4 .y23{bottom:165.830000px;}' +
    '#pf1.n4 .y24{bottom:156.000000px;}' +
    '#pf1.n4 .y25{bottom:136.000000px;}' +
    '#pf1.n4 .y26{bottom:119.000000px;}' +
    '#pf1.n4 .y27{bottom:103.000000px;}' +
    '#pf1.n4 .y28{bottom:90.000000px;}' +
    '#pf1.n4 .y29{bottom:74.000000px;}' +
    '#pf1.n4 .y2a{bottom:58.500000px;}' +
    '#pf1.n4 .y2b{bottom:45.000000px;}' +
    '#pf1.n4 .y2c{bottom:35.500000px;}' +
    '#pf1.n4 .y2d{bottom:25.500000px;}' +
    '@media print{' +
    '.yR3{bottom:261.440000pt;}' +
    '.yR4{bottom:226.773333pt;}' +
    '.celula-extra{border-left:0.5pt solid #000;border-bottom:0.5pt solid #000;}' +
    '.celula-extra.ultima-coluna{border-right:0.5pt solid #000;}' +
    '#pf1.n3 .y23{bottom:255.773333pt;}' +
    '#pf1.n3 .y24{bottom:226.066533pt;}' +
    '#pf1.n3 .y25{bottom:194.733200pt;}' +
    '#pf1.n3 .y26{bottom:168.733200pt;}' +
    '#pf1.n3 .y27{bottom:143.066533pt;}' +
    '#pf1.n3 .y28{bottom:125.066533pt;}' +
    '#pf1.n3 .y29{bottom:104.373333pt;}' +
    '#pf1.n3 .y2a{bottom:83.699866pt;}' +
    '#pf1.n3 .y2b{bottom:62.033333pt;}' +
    '#pf1.n3 .y2c{bottom:49.033333pt;}' +
    '#pf1.n3 .y2d{bottom:34.033333pt;}' +
    '#pf1.n4 .y23{bottom:221.106667pt;}' +
    '#pf1.n4 .y24{bottom:208.000000pt;}' +
    '#pf1.n4 .y25{bottom:181.333333pt;}' +
    '#pf1.n4 .y26{bottom:158.666667pt;}' +
    '#pf1.n4 .y27{bottom:137.333333pt;}' +
    '#pf1.n4 .y28{bottom:120.000000pt;}' +
    '#pf1.n4 .y29{bottom:98.666667pt;}' +
    '#pf1.n4 .y2a{bottom:78.000000pt;}' +
    '#pf1.n4 .y2b{bottom:60.000000pt;}' +
    '#pf1.n4 .y2c{bottom:47.333333pt;}' +
    '#pf1.n4 .y2d{bottom:34.000000pt;}' +
    '}' +
    /* Barra apenas de tela — não existe na impressão */
    '.barra-termo{position:fixed;top:0;left:0;right:0;height:54px;z-index:99999;' +
    'background:#0f172a;border-bottom:1px solid #1e293b;display:flex;align-items:center;' +
    'justify-content:center;gap:14px;padding:0 16px;font-family:"Segoe UI",Tahoma,sans-serif;}' +
    '.barra-termo .bt-info{color:#e2e8f0;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '.barra-termo .bt-tag{background:#1e293b;color:#93c5fd;font-size:10px;font-weight:800;' +
    'padding:3px 9px;border-radius:999px;letter-spacing:.6px;}' +
    '.barra-termo button{border:0;border-radius:8px;padding:9px 18px;font-size:13px;font-weight:700;cursor:pointer;transition:background .15s;}' +
    '.barra-termo .bt-imp{background:#2563eb;color:#fff;}' +
    '.barra-termo .bt-imp:hover{background:#1d4ed8;}' +
    '.barra-termo .bt-fec{background:#334155;color:#e2e8f0;}' +
    '.barra-termo .bt-fec:hover{background:#475569;}' +
    '@media screen{#page-container{top:54px!important;}#sidebar{top:54px!important;}}' +
    '@media print{.barra-termo{display:none!important;}}' +
    '</style>';

  function esc_(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Mesmo padrão do sistema antigo: Calibri negrito itálico nos valores */
  function f_(v) {
    return '<span style="font-family:Calibri; font-weight:bold; font-style:italic;">' + esc_(v) + '</span>';
  }

  function avisar(tipo, titulo, msg) {
    if (typeof window.toast === 'function') window.toast(tipo, titulo, msg);
    else if (tipo === 'error' || tipo === 'warning') window.alert(titulo + '\n' + msg);
  }

  /* Clona os 4 nós reais da linha 2 e gera as linhas 3 e 4 com as mesmas classes */
  function injetarLinhas(html) {
    if (html.indexOf('id="linha3"') !== -1) return { html: html, ok: true };

    var i = html.indexOf(ANC_INI);
    if (i < 0) return { html: html, ok: false };
    var j = html.indexOf(ANC_FIM, i);
    if (j < 0) return { html: html, ok: false };

    var bloco = html.slice(i, j);
    var extra = '';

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

  function preencher(html, t, equips) {
    for (var i = 1; i <= MAX_EQUIP; i++) {
      var e = equips[i - 1] || {};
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

  function montarBarra(doc, t, qtd) {
    var barra = doc.createElement('div');
    barra.className = 'barra-termo';
    barra.innerHTML =
      '<span class="bt-tag">' + esc_((t.tipo || 'voke').toUpperCase()) + '</span>' +
      '<span class="bt-info">Chamado #' + esc_(t.id) + ' &nbsp;•&nbsp; ' + esc_(t.colaborador || '') +
      ' &nbsp;•&nbsp; ' + qtd + ' equipamento' + (qtd === 1 ? '' : 's') + '</span>' +
      '<button class="bt-imp" type="button">Imprimir / Salvar PDF</button>' +
      '<button class="bt-fec" type="button">Fechar</button>';
    barra.querySelector('.bt-imp').addEventListener('click', function () {
      doc.defaultView.focus();
      doc.defaultView.print();
    });
    barra.querySelector('.bt-fec').addEventListener('click', function () { doc.defaultView.close(); });
    doc.body.appendChild(barra);
  }

  function aplicarEstado(doc, qtd) {
    var pf = doc.getElementById('pf1');
    var l3 = doc.getElementById('linha3');
    var l4 = doc.getElementById('linha4');

    if (l3) l3.style.display = qtd >= 3 ? 'block' : 'none';
    if (l4) l4.style.display = qtd >= 4 ? 'block' : 'none';

    if (pf) {
      pf.classList.remove('n3', 'n4');
      if (qtd >= 4) pf.classList.add('n4');
      else if (qtd === 3) pf.classList.add('n3');
    }

    /* Garante a página visível mesmo se o viewer do pdf2htmlEX não inicializar */
    var pc = doc.querySelector('.pc');
    if (pc) pc.classList.add('opened');
  }

  async function imprimirTermoFiel(t) {
    if (!t) return;
    var equips = (t.equipamentos || (t.equip ? [t.equip] : [])).slice(0, MAX_EQUIP);
    var qtd = equips.length;
    var arquivo = ARQUIVOS[(t.tipo || 'voke').toLowerCase()] || ARQUIVOS.voke;

    var html;
    try {
      var resp = await fetch(arquivo, { cache: 'no-cache' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      html = await resp.text();
    } catch (err) {
      avisar('error', 'Modelo não encontrado', 'Não foi possível carregar ' + arquivo + '. Verifique se ele está na pasta prog/.');
      return;
    }

    var inj = injetarLinhas(html);
    if (!inj.ok && qtd > 2) {
      avisar('warning', 'Modelo incompatível', 'As linhas 3 e 4 não puderam ser geradas; o termo será impresso com 2 equipamentos.');
    }
    html = inj.html;

    if (html.indexOf('id="css-4-equipamentos"') === -1) {
      html = html.replace('</head>', CSS_EXTRA + '</head>');
    }
    html = preencher(html, t, equips);

    var win = window.open('', '_blank');
    if (!win) {
      avisar('warning', 'Pop-up bloqueado', 'Libere os pop-ups deste site para imprimir o termo.');
      return;
    }

    win.document.open();
    win.document.write(html);
    win.document.close();

    var pronto = false;
    function finalizar() {
      if (pronto) return;
      pronto = true;
      try {
        aplicarEstado(win.document, qtd);
        if (!win.document.querySelector('.barra-termo')) montarBarra(win.document, t, qtd);
      } catch (e) { /* janela fechada pelo usuário */ return; }
      setTimeout(function () {
        if (win.closed) return;
        win.focus();
        win.print();
      }, 700);
    }

    if (win.document.readyState === 'complete') setTimeout(finalizar, 120);
    else win.addEventListener('load', function () { setTimeout(finalizar, 120); });
    setTimeout(finalizar, 1500);
  }

  window.imprimirTermo = imprimirTermoFiel;
  window.imprimirTermoFiel = imprimirTermoFiel;
})();
