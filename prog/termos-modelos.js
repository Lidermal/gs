/* ═══════════════════════════════════════════════════════════════
   MODELOS DE TERMO — EMBUTIDOS NO SISTEMA (sem upload, sem fetch)
   Documento convertido do PDF: mesma página A4, mesmas classes
   (.c0–.c12 / .t / .vec), mesmas coordenadas matrix(), mesma grade,
   logo TI no canto superior direito. 4 linhas de equipamento.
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

  var CORPO = `
<div class="page" id="p0">
  <img class="logo-ti" src="{{LOGO_URL}}" alt="TI">
  <svg class="vec" style="z-index:78;left:151.73px;top:83.99px" width="520.24" height="2.96" viewBox="151.73 83.99 520.24 2.96"><path d="M152.7 85.9H671V85H152.7Z" fill="#000000" fill-rule="evenodd"/></svg>
  <svg class="vec" style="z-index:250;left:558.07px;top:118.11px" width="67.31" height="2.96" viewBox="558.07 118.11 67.31 2.96"><path d="M559.1 120.1H624.4V119.1H559.1Z" fill="#000000" fill-rule="evenodd"/></svg>
  <svg class="vec" style="z-index:2095;left:73.43px;top:688.09px" width="704.69" height="174.91" viewBox="73.43 688.09 704.69 174.91">
    <path d="M74.4 689.6H777.1V689.1H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M74.4 724.2H777.1V723.7H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M74.4 758.8H777.1V758.3H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M74.4 793.3H777.1V792.8H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M74.4 827.9H777.1V827.4H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M74.4 862.5H777.1V862H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M74.4 862.5H74.9V689.1H74.4Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M348.7 862.5H349.2V689.1H348.7Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M430.8 862.5H431.3V689.1H430.8Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M556.2 862.5H556.7V689.1H556.2Z" fill="#000000" fill-rule="evenodd"/>
    <path d="M776.6 862.5H777.1V689.1H776.6Z" fill="#000000" fill-rule="evenodd"/>
  </svg>

  <div class="c0 t" style="z-index:3;transform:matrix(1,0,0,1,142.65,73.11)"> TERMO DE RESPONSABILIDADE DE USO E GUARDA DOS EQUIPAMENTOS CORPORATIVOS</div>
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
  <div class="c2 t" style="z-index:860;transform:matrix(1,0,0,1,72.03,410.03)">Estou plenamente ciente que: </div>

  <div class="c3 t" style="z-index:880;transform:matrix(1,0,0,1,72.03,430.63)">1-</div>
  <div class="c2 t" style="z-index:884;transform:matrix(1,0,0,1,96.06,430.63)">Em caso de dano (Físico </div>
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
  <div class="c2 t" style="z-index:1100;transform:matrix(1,0,0,1,96.06,471.91)">Em observância ao art. 462, § 1º da CLT, declaro plena ciência e anuo que uma vez comprovado que dei causa </div>
  <div class="c2 t" style="z-index:1210;transform:matrix(1,0,0,1,96.06,492.59)">ao prejuízo da empresa por </div>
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
  <div class="c2 t" style="z-index:1454;transform:matrix(1,0,0,1,96.06,554.05)">Em caso de perda, roubo ou extravio, quando da comunicação, deverá ser enviado o Boletim de Ocorrência. </div>

  <div class="c3 t" style="z-index:1550;transform:matrix(1,0,0,1,72.03,574.69)">3-</div>
  <div class="c2 t" style="z-index:1554;transform:matrix(1,0,0,1,96.06,574.69)">Terminando os serviços e/ou no caso de rescisão do contrato de trabalho, tenho a obrigação de devolver, ao </div>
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

  <div class="c6 t" style="z-index:1998;transform:matrix(1,0,0,1,81.66,692.96)">DESCRIÇÃO DO PRODUTO </div>
  <div class="c6 t" style="z-index:2056;transform:matrix(1,0,0,1,356.39,692.96)">MARCA </div>
  <div class="c3 t" style="z-index:2068;transform:matrix(1,0,0,1,438.49,691.88)">INVENTÁRIO TI</div>
  <div class="c3 t" style="z-index:2085;transform:matrix(1,0,0,1,563.87,691.88)">N.SERIE</div>

  <div class="c8 t" style="z-index:2109;transform:matrix(1,0,0,1,81.66,727.04)">{{DESC1}}</div>
  <div class="c8 t" style="z-index:2123;transform:matrix(1,0,0,1,356.39,727.04)">{{MARCA1}}</div>
  <div class="c9 t" style="z-index:2130;transform:matrix(1,0,0,1,480.77,726.44)">{{INV1}}</div>
  <div class="c9 t" style="z-index:2135;transform:matrix(1,0,0,1,563.87,726.44)">{{SERIE1}}</div>

  <div class="c8 t" style="z-index:2156;transform:matrix(1,0,0,1,81.66,761.63)">{{DESC2}}</div>
  <div class="c8 t" style="z-index:2170;transform:matrix(1,0,0,1,356.39,761.63)">{{MARCA2}}</div>
  <div class="c9 t" style="z-index:2177;transform:matrix(1,0,0,1,480.77,761.03)">{{INV2}}</div>
  <div class="c9 t" style="z-index:2182;transform:matrix(1,0,0,1,563.87,761.03)">{{SERIE2}}</div>

  <div class="c8 t" style="z-index:2203;transform:matrix(1,0,0,1,81.66,796.19)">{{DESC3}}</div>
  <div class="c8 t" style="z-index:2217;transform:matrix(1,0,0,1,356.39,796.19)">{{MARCA3}}</div>
  <div class="c9 t" style="z-index:2224;transform:matrix(1,0,0,1,480.77,795.59)">{{INV3}}</div>
  <div class="c9 t" style="z-index:2229;transform:matrix(1,0,0,1,563.87,795.59)">{{SERIE3}}</div>

  <div class="c8 t" style="z-index:2250;transform:matrix(1,0,0,1,81.66,830.79)">{{DESC4}}</div>
  <div class="c8 t" style="z-index:2265;transform:matrix(1,0,0,1,356.39,830.79)">{{MARCA4}}</div>
  <div class="c9 t" style="z-index:2272;transform:matrix(1,0,0,1,480.77,830.19)">{{INV4}}</div>
  <div class="c9 t" style="z-index:2277;transform:matrix(1,0,0,1,563.87,830.19)">{{SERIE4}}</div>

  <div class="c2 t" style="z-index:2329;transform:matrix(1,0,0,1,57.15,886.35)">Teresina____de _____________de 20____. </div>
  {{ASS1}}
  <div class="c2 t" style="z-index:2685;transform:matrix(1,0,0,1,48.03,969.41)">________________________________________________ </div>
  <div class="c2 t" style="z-index:2774;transform:matrix(1,0,0,1,131.1,986.73)">ASSINATURA DO COLABORADOR (A ) </div>
  {{ASS2}}
  <div class="c11 t" style="z-index:3151;transform:matrix(1,0,0,1,58.59,1053.84)">________________________________________________________________________________________________________________________________</div>
  <div class="c11 t" style="z-index:3280;transform:matrix(1,0,0,1,48.03,1066.8)">1° Via: Termo fica na responsabilidade do Gerente e/ou Chefe Escritório </div>
  <div class="c11 t" style="z-index:3350;transform:matrix(1,0,0,1,48.03,1079.76)">2° Via: Termo fica na responsabilidade da DTI. </div>
</div>`;

  var ASS_VOKE_1 =
    '<div class="c2 t" style="z-index:2489;transform:matrix(1,0,0,1,446.17,917.09)">Gerente: ___________________________ </div>' +
    '<div class="c2 t" style="z-index:2646;transform:matrix(1,0,0,1,446.65,943.01)">N° Matricula: ________________________ </div>';
  var ASS_VOKE_2 =
    '<div class="c2 t" style="z-index:2945;transform:matrix(1,0,0,1,442.81,1007.37)">Chefe de Escritório:____________________ </div>' +
    '<div class="c2 t" style="z-index:3105;transform:matrix(1,0,0,1,443.29,1028.01)">N° Matricula: _________________________ </div>';

  var ASS_IMV_1 =
    '<div class="c2 t" style="z-index:2489;transform:matrix(1,0,0,1,446.17,917.09)">Diretor: ____________________________ </div>' +
    '<div class="c2 t" style="z-index:2646;transform:matrix(1,0,0,1,446.65,943.01)">CPF: ________________________________ </div>';
  var ASS_IMV_2 =
    '<div class="c2 t" style="z-index:2945;transform:matrix(1,0,0,1,442.81,1007.37)">Coord.(a) Geral:______________________ </div>' +
    '<div class="c2 t" style="z-index:3105;transform:matrix(1,0,0,1,443.29,1028.01)">CPF: ________________________________ </div>';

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
})();
