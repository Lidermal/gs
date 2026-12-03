/* ═══════════════════════════════════════════════════════════════
   MODELOS DE TERMO — EMBUTIDOS NO SISTEMA (sem upload, sem fetch)
   Documento convertido do PDF: mesma página A4, mesmas classes
   (.c0–.c12 / .t / .vec), mesmas coordenadas matrix(), logo TI no
   canto superior direito.
   A TABELA É DINÂMICA: só aparecem as linhas dos equipamentos
   preenchidos (1 a 4). Sem linhas vazias.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var CSS = `
html,body{margin:0;padding:0}
body{background:#e8e8e8;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;isolation:isolate;margin:8px auto;background:#fff;
  box-shadow:0 1px 4px rgba(0,0,0,.3);overflow:hidden}
#p0{width:793.92px;height:1122.72px}
.im{position:absolute;left:0;top:0;z-index:1;user-select:none;-webkit-user-select:none}
.t{position:absolute;left:0;top:0;z-index:1;white-space:pre;line-height:1;
  transform-origin:0 0;display:inline-block}
.vec{position:absolute;left:0;top:0;z-index:1;overflow:visible;pointer-events:none}
.c0{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:14.88px;font-weight:700;color:#000}
.c1{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:13.44px;font-weight:400;color:#000}
.c2{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:13.44px;font-weight:400;color:#000}
.c3{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:14.88px;font-weight:700;color:#000}
.c4{font-family:"Times New Roman",Times,serif;font-size:13.92px;font-weight:700;color:#000}
.c5{font-family:Arial,Helvetica,sans-serif;font-size:14.88px;font-weight:700;color:#000}
.c6{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:13.44px;font-weight:700;color:#000}
.c7{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:13.44px;font-weight:400;color:#000}
.c8{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:13.44px;font-weight:700;font-style:italic;color:#000}
.c9{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:14.88px;font-weight:700;font-style:italic;color:#000}
.c10{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:5.28px;font-weight:700;font-style:italic;color:#000}
.c11{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:10.56px;font-weight:400;color:#808080}
.c12{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:5.28px;font-weight:400;color:#808080}
.logo-ti{position:absolute;left:0;top:0;z-index:1;width:112.8px;height:102.24px;
  transform:matrix(1,0,0,1,676.8,43.68);object-fit:contain}
.barra{position:fixed;top:0;left:0;right:0;height:48px;z-index:99;background:#1d2733;
  display:flex;align-items:center;justify-content:center;gap:12px;
  font-family:"Segoe UI",Tahoma,sans-serif;border-bottom:1px solid #33455c}
.barra span{color:#c8d4e4;font-size:12.5px;max-width:52vw;overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
.barra button{border:0;border-radius:6px;padding:8px 16px;font-size:12.5px;font-weight:700;cursor:pointer}
.barra .imp{background:#0056b3;color:#fff}
.barra .imp:hover{background:#004494}
.barra .fec{background:#33455c;color:#e6edf6}
.barra .fec:hover{background:#41577a}
@media screen{body{padding-top:48px}}
@media print{
  @page{size:A4;margin:0}
  body{background:#fff;padding-top:0}
  .page{margin:0;box-shadow:none}
  .barra{display:none!important}
}`;

  /* ── GEOMETRIA DA TABELA (alinhada à margem esquerda 48.03px) ──
     linhasY[0] = topo do cabeçalho
     linhasY[1] = base do cabeçalho / topo do 1º item
     linhasY[2..5] = base de cada item (passo de ~34,6 px) */
  var TAB = {
    topo: 689.1,
    linhasY: [689.1, 723.7, 758.3, 792.8, 827.4, 862.0],
    verticais: [48.03, 322.33, 404.43, 529.83, 750.23],
    xEsq: 48.03,
    xDir: 750.73,
    svgLeft: 47.06,
    svgTop: 688.09,
    svgWidth: 704.69,
    col: { desc: 55.29, marca: 330.02, inv: 454.40, serie: 537.50 },
    rows: [
      { y8: 727.04, y9: 726.44 },
      { y8: 761.63, y9: 761.03 },
      { y8: 796.19, y9: 795.59 },
      { y8: 830.79, y9: 830.19 }
    ]
  };

  /* Monta a grade + as linhas de texto SOMENTE para os itens existentes. */
  function montarTabela(qtd) {
    var n = Math.max(1, Math.min(4, parseInt(qtd, 10) || 1));
    var base = TAB.linhasY[n + 1];                 // última régua horizontal
    var altura = (base + 1.0 - TAB.svgTop).toFixed(2);

    var svg = '<svg class="vec" style="z-index:2095;left:' + TAB.svgLeft + 'px;top:' + TAB.svgTop + 'px" ' +
      'width="' + TAB.svgWidth + '" height="' + altura + '" ' +
      'viewBox="' + TAB.svgLeft + ' ' + TAB.svgTop + ' ' + TAB.svgWidth + ' ' + altura + '">';

    // horizontais: topo + base do cabeçalho + base de cada item
    for (var i = 0; i <= n + 1; i++) {
      var y = TAB.linhasY[i];
      svg += '<path d="M' + TAB.xEsq + ' ' + (y + 0.5) + 'H' + TAB.xDir + 'V' + y + 'H' + TAB.xEsq + 'Z" fill="#000000" fill-rule="evenodd"/>';
    }
    // verticais: da régua do topo até a última régua
    for (var v = 0; v < TAB.verticais.length; v++) {
      var x = TAB.verticais[v];
      svg += '<path d="M' + x + ' ' + (base + 0.5) + 'H' + (x + 0.5) + 'V' + TAB.topo + 'H' + x + 'Z" fill="#000000" fill-rule="evenodd"/>';
    }
    svg += '</svg>';

    // linhas de conteúdo — apenas as preenchidas
    var linhas = '';
    for (var r = 0; r < n; r++) {
      var p = TAB.rows[r], k = r + 1, z = 2109 + r * 47;
      linhas +=
        '<div class="c8 t" style="z-index:' + z + ';transform:matrix(1,0,0,1,' + TAB.col.desc + ',' + p.y8 + ')">{{DESC' + k + '}}</div>' +
        '<div class="c8 t" style="z-index:' + (z + 14) + ';transform:matrix(1,0,0,1,' + TAB.col.marca + ',' + p.y8 + ')">{{MARCA' + k + '}}</div>' +
        '<div class="c9 t" style="z-index:' + (z + 21) + ';transform:matrix(1,0,0,1,' + TAB.col.inv + ',' + p.y9 + ')">{{INV' + k + '}}</div>' +
        '<div class="c9 t" style="z-index:' + (z + 26) + ';transform:matrix(1,0,0,1,' + TAB.col.serie + ',' + p.y9 + ')">{{SERIE' + k + '}}</div>';
    }
    return svg + linhas;
  }

  var CORPO = `
<div class="page" id="p0">
  <img class="logo-ti" src="{{LOGO_URL}}" alt="TI">
  <svg class="vec" style="z-index:78;left:151.73px;top:83.99px" width="520.24" height="2.96" viewBox="151.73 83.99 520.24 2.96"><path d="M152.7 85.9H671V85H152.7Z" fill="#000000" fill-rule="evenodd"/></svg>
  <svg class="vec" style="z-index:250;left:558.07px;top:118.11px" width="67.31" height="2.96" viewBox="558.07 118.11 67.31 2.96"><path d="M559.1 120.1H624.4V119.1H559.1Z" fill="#000000" fill-rule="evenodd"/></svg>

  <div class="c0 t" style="z-index:3;transform:matrix(1,0,0,1,142,73.11)"> TERMO DE RESPONSABILIDADE DE USO E GUARDA DOS EQUIPAMENTOS CORPORATIVOS</div>
  <div class="c3 t" style="z-index:233;transform:matrix(1,0,0,1,559.07,106.03)">Termo Nr. {{ID_CHAMADO}} </div>

  <div class="c2 t" style="z-index:252;transform:matrix(1,0,0,1,48.03,174.21)">IDENTIFICAÇÃO DO COLABORADOR (A)</div>
  <div class="c3 t" style="z-index:286;transform:matrix(1,0,0,1,48.03,207.81)">Nome:___________________________________________________</div>
  <div class="c3 t" style="z-index:343;transform:matrix(1,0,0,1,48.03,241.89)">Função:__________________________________________________</div>
  <div class="c3 t" style="z-index:401;transform:matrix(1,0,0,1,48.03,276.01)">Matricula</div>
  <div class="c2 t" style="z-index:410;transform:matrix(1,0,0,1,107.1,276.01)">:</div>
  <div class="c3 t" style="z-index:411;transform:matrix(1,0,0,1,110.94,276.01)">________________________________________________ </div>

  <div class="c2 t" style="z-index:461;transform:matrix(1,0,0,1,72.03,322.12)">Pelo presente Instrumento, declaro que recebi de </div>
  <div class="c3 t" style="z-index:510;transform:matrix(1,0,0,1,371.75,322.12)">CLAUDINO S/A – LOJAS DE DEPARTAMENTOS</div>
  <div class="c2 t" style="z-index:547;transform:matrix(1,0,0,1,648.39,322.12)">, com sede à rua </div>
  <div class="c2 t" style="z-index:564;transform:matrix(1,0,0,1,48.03,342.76)">João Cabral, 607, centro, Teresina – Piauí, CEP: 64000-030, inscrita no CNPJ sob n° 06.862.627/0001-38, a título de </div>
  <div class="c2 t" style="z-index:680;transform:matrix(1,0,0,1,48.03,363.4)">empréstimo </div>
  <div class="c2 t" style="z-index:691;transform:matrix(1,0,0,1,131.58,363.4)">e </div>
  <div class="c2 t" style="z-index:693;transform:matrix(1,0,0,1,149.37,363.4)">para </div>
  <div class="c2 t" style="z-index:698;transform:matrix(1,0,0,1,186.78,363.4)">uso </div>
  <div class="c2 t" style="z-index:702;transform:matrix(1,0,0,1,218.45,363.4)">exclusivo </div>
  <div class="c2 t" style="z-index:712;transform:matrix(1,0,0,1,283.36,363.4)">e </div>
  <div class="c2 t" style="z-index:714;transform:matrix(1,0,0,1,301.11,363.4)">profissional, </div>
  <div class="c2 t" style="z-index:728;transform:matrix(1,0,0,1,384.2,363.4)">os </div>
  <div class="c2 t" style="z-index:731;transform:matrix(1,0,0,1,408.19,363.4)">equipamentos </div>
  <div class="c2 t" style="z-index:744;transform:matrix(1,0,0,1,504.16,363.4)">especificados </div>
  <div class="c2 t" style="z-index:758;transform:matrix(1,0,0,1,594.37,363.4)">no </div>
  <div class="c2 t" style="z-index:761;transform:matrix(1,0,0,1,620.49,363.4)">presente </div>
  <div class="c2 t" style="z-index:770;transform:matrix(1,0,0,1,683.93,363.4)">termo </div>
  <div class="c2 t" style="z-index:776;transform:matrix(1,0,0,1,731.49,363.4)">de </div>
  <div class="c2 t" style="z-index:779;transform:matrix(1,0,0,1,48.03,384.04)">responsabilidade, comprometendo-me a mantê-los em perfeito estado de conservação. </div>
  <div class="c2 t" style="z-index:862;transform:matrix(1,0,0,1,72.03,407.59)">Estou plenamente ciente que: </div>

  <div class="c3 t" style="z-index:891;transform:matrix(1,0,0,1,72.03,430.63)">1-</div>
  <div class="c2 t" style="z-index:894;transform:matrix(1,0,0,1,96.06,430.63)">Em caso de dano </div>
  <div class="c2 t" style="z-index:910;transform:matrix(1,0,0,1,205.09,430.63)">(Físico </div>
  <div class="c2 t" style="z-index:918;transform:matrix(1,0,0,1,250.19,430.63)">ou </div>
  <div class="c2 t" style="z-index:921;transform:matrix(1,0,0,1,273.21,430.63)">Logico), </div>
  <div class="c2 t" style="z-index:930;transform:matrix(1,0,0,1,327.39,430.63)">Inutilização </div>
  <div class="c2 t" style="z-index:943;transform:matrix(1,0,0,1,403.18,430.63)">ou </div>
  <div class="c2 t" style="z-index:946;transform:matrix(1,0,0,1,426.2,430.63)">Extravio </div>
  <div class="c2 t" style="z-index:955;transform:matrix(1,0,0,1,482.31,430.63)">do </div>
  <div class="c2 t" style="z-index:958;transform:matrix(1,0,0,1,505.33,430.63)">equipamento, </div>
  <div class="c2 t" style="z-index:971;transform:matrix(1,0,0,1,597.95,430.63)">deverá </div>
  <div class="c2 t" style="z-index:978;transform:matrix(1,0,0,1,646.95,430.63)">ser </div>
  <div class="c2 t" style="z-index:982;transform:matrix(1,0,0,1,672.89,430.63)">comunicado </div>
  <div class="c2 t" style="z-index:993;transform:matrix(1,0,0,1,96.06,451.27)">imediatamente ao setor competente-DTI, por meio do portal Service Desk e seguindo o padrão de solicitação. </div>
  <div class="c2 t" style="z-index:1101;transform:matrix(1,0,0,1,96.06,471.95)">Em observância ao art. 462, § 1º da CLT, declaro plena ciência e anuo que uma vez comprovado que dei causa </div>
  <div class="c2 t" style="z-index:1209;transform:matrix(1,0,0,1,96.06,492.59)">ao </div>
  <div class="c2 t" style="z-index:1212;transform:matrix(1,0,0,1,116.67,492.59)">prejuízo </div>
  <div class="c2 t" style="z-index:1221;transform:matrix(1,0,0,1,170.4,492.59)">da </div>
  <div class="c2 t" style="z-index:1224;transform:matrix(1,0,0,1,191.01,492.59)">empresa </div>
  <div class="c2 t" style="z-index:1232;transform:matrix(1,0,0,1,248.57,492.59)">por </div>
  <div class="c3 t" style="z-index:1236;transform:matrix(1,0,0,1,272.8,492.59)">ato doloso</div>
  <div class="c2 t" style="z-index:1246;transform:matrix(1,0,0,1,339.55,492.59)">, </div>
  <div class="c2 t" style="z-index:1248;transform:matrix(1,0,0,1,349.11,492.59)">(deliberadamente, </div>
  <div class="c2 t" style="z-index:1266;transform:matrix(1,0,0,1,465.21,492.59)">com </div>
  <div class="c2 t" style="z-index:1270;transform:matrix(1,0,0,1,496.38,492.59)">a </div>
  <div class="c2 t" style="z-index:1274;transform:matrix(1,0,0,1,510.15,492.59)">intenção e buscando conscientemente </div>
  <div class="c2 t" style="z-index:1310;transform:matrix(1,0,0,1,96.06,513.23)">aquele resultado), ou por </div>
  <div class="c3 t" style="z-index:1330;transform:matrix(1,0,0,1,247.5,513.23)">culpa</div>
  <div class="c2 t" style="z-index:1340;transform:matrix(1,0,0,1,288.16,513.23)">, poderá o empregador descontar do meu salário os valores destinados ao </div>
  <div class="c2 t" style="z-index:1413;transform:matrix(1,0,0,1,96.06,533.87)">ressarcimento dos respectivos danos. </div>

  <div class="c3 t" style="z-index:1450;transform:matrix(1,0,0,1,72.03,554.05)">2-</div>
  <div class="c2 t" style="z-index:1453;transform:matrix(1,0,0,1,96.06,554.05)">Em caso de perda, roubo ou extravio, quando da comunicação, deverá ser enviado o Boletim de Ocorrência. </div>

  <div class="c3 t" style="z-index:1557;transform:matrix(1,0,0,1,72.03,574.69)">3-</div>
  <div class="c2 t" style="z-index:1560;transform:matrix(1,0,0,1,96.06,574.69)">Terminando os serviços e/ou no caso de rescisão do contrato de trabalho, tenho a obrigação de devolver, ao </div>
  <div class="c2 t" style="z-index:1667;transform:matrix(1,0,0,1,96.06,595.33)">Departamento </div>
  <div class="c2 t" style="z-index:1680;transform:matrix(1,0,0,1,190.57,595.33)">de </div>
  <div class="c2 t" style="z-index:1683;transform:matrix(1,0,0,1,211.68,595.33)">Tecnologia </div>
  <div class="c2 t" style="z-index:1694;transform:matrix(1,0,0,1,282.7,595.33)">da </div>
  <div class="c2 t" style="z-index:1697;transform:matrix(1,0,0,1,303.79,595.33)">Informação </div>
  <div class="c2 t" style="z-index:1708;transform:matrix(1,0,0,1,379.07,595.33)">(DTI), </div>
  <div class="c2 t" style="z-index:1715;transform:matrix(1,0,0,1,418.33,595.33)">o(s) </div>
  <div class="c2 t" style="z-index:1720;transform:matrix(1,0,0,1,447.13,595.33)">equipamento(s) </div>
  <div class="c2 t" style="z-index:1735;transform:matrix(1,0,0,1,548,595.33)">completo(s) </div>
  <div class="c2 t" style="z-index:1747;transform:matrix(1,0,0,1,625.35,595.33)">em </div>
  <div class="c2 t" style="z-index:1750;transform:matrix(1,0,0,1,651.24,595.33)">perfeito </div>
  <div class="c2 t" style="z-index:1759;transform:matrix(1,0,0,1,705.46,595.33)">estado </div>
  <div class="c2 t" style="z-index:1766;transform:matrix(1,0,0,1,96.06,616.01)">de conservação e funcionamento, considerando-se o tempo do uso do mesmo (tempo de vida útil). </div>

  <div class="c3 t" style="z-index:1860;transform:matrix(1,0,0,1,72.03,636.65)">4-</div>
  <div class="c2 t" style="z-index:1863;transform:matrix(1,0,0,1,96.06,636.65)">A empresa reserva-se ao direito de inspecionar, sem prévio aviso, e a qualquer momento, os equipamentos </div>
  <div class="c2 t" style="z-index:1967;transform:matrix(1,0,0,1,96.06,657.29)">cedidos para uso profissional. </div>

  <div class="c6 t" style="z-index:1998;transform:matrix(1,0,0,1,55.29,692.96)">DESCRIÇÃO DO PRODUTO </div>
  <div class="c6 t" style="z-index:2056;transform:matrix(1,0,0,1,330.02,692.96)">MARCA </div>
  <div class="c3 t" style="z-index:2068;transform:matrix(1,0,0,1,412.12,691.88)">INVENTÁRIO TI</div>
  <div class="c3 t" style="z-index:2085;transform:matrix(1,0,0,1,537.50,691.88)">N.SERIE</div>

  {{TABELA}}

  <div class="c2 t" style="z-index:2329;transform:matrix(1,0,0,1,57.15,876.00)">Teresina____de _____________de 20____. </div>
  {{ASS1}}
  <div class="c2 t" style="z-index:2685;transform:matrix(1,0,0,1,48.03,952.00)">________________________________________________ </div>
  <div class="c2 t" style="z-index:2774;transform:matrix(1,0,0,1,131.1,969.32)">ASSINATURA DO COLABORADOR (A ) </div>
  {{ASS2}}
  <div class="c11 t" style="z-index:3151;transform:matrix(1,0,0,1,48.03,1022.00)">________________________________________________________________________________________________________________________________</div>
  <div class="c11 t" style="z-index:3280;transform:matrix(1,0,0,1,48.03,1035.00)">1° Via: Termo fica na responsabilidade do Gerente e/ou Chefe Escritório </div>
  <div class="c11 t" style="z-index:3350;transform:matrix(1,0,0,1,48.03,1048.00)">2° Via: Termo fica na responsabilidade da DTI. </div>
</div>`;

  var ASS_VOKE_1 =
    '<div class="c2 t" style="z-index:2489;transform:matrix(1,0,0,1,446.17,902.00)">Gerente: ___________________________ </div>' +
    '<div class="c2 t" style="z-index:2646;transform:matrix(1,0,0,1,446.65,927.92)">N° Matricula: ________________________ </div>';
  var ASS_VOKE_2 =
    '<div class="c2 t" style="z-index:2945;transform:matrix(1,0,0,1,442.81,984.00)">Chefe de Escritório:____________________ </div>' +
    '<div class="c2 t" style="z-index:3105;transform:matrix(1,0,0,1,443.29,1004.64)">N° Matricula: _________________________ </div>';

  var ASS_IMV_1 =
    '<div class="c2 t" style="z-index:2489;transform:matrix(1,0,0,1,446.17,902.00)">Diretor: ____________________________ </div>' +
    '<div class="c2 t" style="z-index:2646;transform:matrix(1,0,0,1,446.65,927.92)">CPF: ________________________________ </div>';
  var ASS_IMV_2 =
    '<div class="c2 t" style="z-index:2945;transform:matrix(1,0,0,1,442.81,984.00)">Coord.(a) Geral:______________________ </div>' +
    '<div class="c2 t" style="z-index:3105;transform:matrix(1,0,0,1,443.29,1004.64)">CPF: ________________________________ </div>';

  function montar(rotulo, ass1, ass2) {
    return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Termo de Responsabilidade — Comodato ' + rotulo + '</title>' +
      '<style>' + CSS + '</style></head><body>' +
      '<div class="barra"><span id="btInfo">Termo de Responsabilidade — Comodato ' + rotulo + '</span>' +
      '<button class="imp" type="button" onclick="window.print()">Imprimir / Salvar PDF</button>' +
      '<button class="fec" type="button" onclick="window.close()">Fechar</button></div>' +
      CORPO.replace('{{ASS1}}', ass1).replace('{{ASS2}}', ass2) +
      '</body></html>';
  }

  window.TERMOS_HTML = {
    voke: montar('VOKE', ASS_VOKE_1, ASS_VOKE_2),
    imv: montar('IMV', ASS_IMV_1, ASS_IMV_2)
  };
  window.TERMOS_TABELA = montarTabela;
})();
