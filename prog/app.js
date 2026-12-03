/* ═══ Gerador de Termos · DTI Grupo Claudino ═══ */
const API_URL = 'https://script.google.com/macros/s/AKfycbyv6rztF_a5ePHzRhzCMJDawDOHhF-le_3MgvoeMY2WUGjVRQBPmt2cSuV6Mp71MGnpUQ/exec';
const LOGO_FORCADA = '';
const MAX_EQ = 4;
const K_USER='prog_user', K_LAST='prog_last', K_LOGO='prog_logo';

let usuario=null, termos=[], tipoAtual='voke', vistaAtual='todos';
let sortCampo='criadoEm', sortDir=-1, selecionados=new Set(), lixeira=null, undoTimer=null, recAlvo=null, logoUrl=null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const uid = () => 'T-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function dh(iso){ if(!iso) return '—'; const d=new Date(iso); if(isNaN(d)) return '—';
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function diaLocal(iso){ const d=new Date(iso); if(isNaN(d)) return ''; return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
const isGestao = n => n==='Coordenação GS'||n==='Gerência GS';

/* ─── PERMISSÃO ─── */
const podeGerir = t => {
  if (!usuario) return false;
  if (isGestao(usuario.nivel)) return true;
  if (t.loginTecnico && t.loginTecnico === usuario.login) return true;
  if (t.origem === 'MIGRADO' && (!t.loginTecnico || !t.loginTecnico.trim())) return true;
  return false;
};
const achar = id => termos.find(t=>t.idTermo===id);

/* ─── [ALTERAÇÃO] Detecta periféricos que não precisam de inventário ─── */
function isPerifericoSemInv(desc) {
  const d = norm(desc);
  return /\bmouse\b/.test(d) || /\bteclado\b/.test(d) || /\bmous\b/.test(d);
}

/* ─── LOGO ─── */
const LOGO_SVG="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1220'/%3E%3Cpath d='M16 18h32v8H37v22H27V26H16z' fill='%233b82f6'/%3E%3Ccircle cx='47' cy='45' r='5' fill='%2306b6d4'/%3E%3C/svg%3E";
function logoCandidatos(){
  const base=location.pathname.replace(/[^/]*$/,'');
  const nomes=['logo.png','Logo.png','logo.PNG','logo.svg','logo.jpg','logo.jpeg','logo.webp','favicon.png','ti.png'];
  const pastas=['',base,'./','/','../','prog/','/prog/','../prog/','assets/','img/','images/','/assets/'];
  const out=[]; if(LOGO_FORCADA) out.push(LOGO_FORCADA);
  pastas.forEach(p=>nomes.forEach(n=>{const u=p+n; if(!out.includes(u)) out.push(u);}));
  return out;
}
function aplicarLogo(url){
  logoUrl=url;
  document.querySelectorAll('[data-logo]').forEach(img=>{ img.onerror=()=>{img.onerror=null;img.src=LOGO_SVG;}; img.src=url; });
  const f=$('favicon'); if(f) f.href=url;
  if(window.TermosModelos) window.TermosModelos.definirLogo(url);
}
const logoLocal=()=>{ try{ return localStorage.getItem(K_LOGO)||''; }catch(e){ return ''; } };
function resolverLogo(){
  const env=logoLocal();
  if(env){ aplicarLogo(env); return Promise.resolve(env); }
  const c=logoCandidatos();
  return new Promise(res=>{
    let i=0;
    const t=()=>{
      if(i>=c.length){ aplicarLogo(LOGO_SVG); logoUrl=null; if(window.TermosModelos) TermosModelos.definirLogo(LOGO_SVG); return res(null); }
      const u=c[i++], p=u+(u.includes('?')?'&':'?')+'v='+Date.now();
      const im=new Image();
      im.onload=()=>{ if(im.naturalWidth>1){ aplicarLogo(p); res(u); } else t(); };
      im.onerror=t; im.src=p;
    };
    t();
  });
}

/* ─── TOASTS ─── */
function toast(tipo,titulo,texto){
  const ic={ok:'fa-circle-check',err:'fa-circle-xmark',warn:'fa-triangle-exclamation',info:'fa-circle-info'}[tipo]||'fa-circle-info';
  const el=document.createElement('div'); el.className='toast '+tipo;
  el.innerHTML=`<i class="fa-solid ${ic} ti"></i><div class="tc"><b>${esc(titulo)}</b><p>${esc(texto||'')}</p></div><button class="tx">&times;</button>`;
  const kill=()=>{el.classList.add('out');setTimeout(()=>el.remove(),260);};
  el.querySelector('.tx').onclick=kill; $('toastWrap').appendChild(el);
  setTimeout(kill, tipo==='err'?8000:4600);
}
function msg(el,t,txt){ el.className='msg '+t; el.textContent=txt; el.hidden=!txt; }

/* ─── SEED ─── */
const SEED=[
['1160487','USUARIO - GPM','GPM','Janaelson','02/06/2026, 16:03:31','voke','janaelson.silva',[['NOTEBOOK THINKPAD E14 GEN6','LENOVO','046428','PE0FDJYV']]],
['1141851','SUPERVISÃO - ECM','ECM','Janaelson','03/06/2026, 17:17:58','voke','janaelson.silva',[['NOTEBOOK LENOVO E14 RYZEN5-7535U/16GB/256GBSS','LENOVO','046429','PE0FDK38']]],
['1141851','SUPERVISÃO - ECM','ECM','Janaelson','03/06/2026, 17:20:09','voke','janaelson.silva',[['NOTEBOOK LENOVO E14 RYZEN5-7535U/16GB/256GBSS','LENOVO','046422','PE0FDJY2']]],
['1141851','SUPERVISÃO - ECM','ECM','Janaelson','03/06/2026, 17:21:02','voke','janaelson.silva',[['NOTEBOOK LENOVO E14 RYZEN5-7535U/16GB/256GBSS','LENOVO','046423','PE0FDK22']]],
['1121571','ELITÔNIO','TDC-G01','Janaelson','10/06/2026, 15:20:19','voke','janaelson.silva',[['NOTEBOOK E14 RYZEN5-7535U/16GB/256GBSS','LENOVO','046436','PE0FDK3A']]],
['1121571','SALA DE REUNIÃO','TDC-G01','Janaelson','10/06/2026, 15:21:30','voke','janaelson.silva',[['NOTEBOOK E14 RYZEN5-7535U/16GB/256GBSS','LENOVO','046486','202502087']]],
['1118299','ECM','ECM','Janaelson','11/06/2026, 14:35:28','voke','janaelson.silva',[['DESKTOP M75S R5-56/16G/W11P','LENOVO','046506','PE0BF32L'],['MONITOR LENOVO 23,8','LENOVO','046418','VAG69387']]],
['1118299','ECM','ECM','Janaelson','11/06/2026, 14:37:25','voke','janaelson.silva',[['DESKTOP LENOVO M75S R5-56/16G/W11P','LENOVO','046507','PE0BF32K'],['MONITOR LENOVO 23,8','LENOVO','046417','VAG50913']]],
['1192158','Jessica Silva','SCO','David','15/06/2026, 15:40:23','voke','david.araujo',[['Monitor Dell P2222Ht','DELL','036480','39T-0C8L-A01'],['DELL OPTIPLEX 7040','DELL','042071','78YKLG2']]],
['1209902','PAULO DE JESUS-GD','DTI','RODRIGO','15/07/2026, 10:01:54','voke','rodrigo.silva',[['Monitor Lenovo Thinkvision S22e-18 FHd','LENOVO','044614','SV729627']]],
['1206047','Joel Cunha','SSP','Janaelson','15/07/2026, 14:55:25','voke','janaelson.silva',[['DESKTOP M75S GEN2','LENOVO','046876','PE0BE8SB'],['MONITOR 23" E24-40','LENOVO','046853','VAG69346']]],
['1203125','DGO','DGO','Janaelson','15/07/2026, 15:00:47','voke','janaelson.silva',[['DESKTOP M75q GEN5','LENOVO','046877','PE0DZPZW'],['MONITOR 23" E24-40','LENOVO','046852','VAG69503']]],
['1190273','JACIARA - PAM','PAM','João Lucas','04/08/2026, 20:04:55','voke','joao.lucas',[['ThinkCentre M70q Gen4 12E4','Lenovo','042033','PE0CYME0']]],
['1226402','IMOVEIS','IMV','David','05/08/2026, 11:04:51','voke','david.araujo',[['CSAIMVNOT004','LENOVO','037135','PE0CAHJW']]],
['1226402','IMOVEIS','IMV','David','05/08/2026, 11:06:51','voke','david.araujo',[['NOTEBOOK THINKPAD','LENOVO','037135','PE0CAHJW']]],
['1226402','IMOVEIS','TEZ','David','06/08/2026, 09:39:31','imv','david.araujo',[['NOTEBOOK LENOVO THINKPAD','LENOVO','037135','PE0CAHJW']]],
['1236725','DANIEL - PUB','PUB','João Lucas','19/08/2026, 20:03:14','voke','joao.lucas',[['Monitor ThinkVision E24-40','LENOVO','047171','VAG50920'],['Desktop ThinkCentre M75s Gen 2','LENOVO','047170','PE0BE8QQ']]],
['1253473','ERISNALDO-ZED','ZED','RODRIGO','15/09/2026, 08:14:14','voke','rodrigo.silva',[['NOTEBOOK THINKPAD E14 GEN5','LENOVO','040504','PE0D9Z3X']]],
['1249044','Ana Luiza','TPP','Janaelson','24/09/2026, 09:11:13','voke','janaelson.silva',[['DESKTOP LENOVO M70s GEN5','LENOVO','033129','BRJ3247MKZ']]],
['1271225','MAGNO','FRI','João Lucas','27/10/2026, 14:28:04','voke','joao.lucas',[['ThinkCentre neo 50s Gen 3','LENOVO','034016','PE0B4KX'],['Monitor Dell p2222ht','DELL','037687','BR0VW2GPTVB0039T0ALL']]],
['1286152','RENNAN','RP2','RODRIGO','30/10/2026, 16:34:27','voke','rodrigo.silva',[['NOTEBOOK LENOVO THINKPAD E14 GEN 2','LENOVO','044724','PE09P2MF']]],
['1268526','TACIANA - CJC','CJC','João Lucas','06/11/2026, 14:45:53','voke','joao.lucas',[['HP EliteBook 640 G10','HP','048137','BRJ5482358']]],
['1284172','NORMANDO-GUA','GUA','RODRIGO','10/11/2026, 08:20:43','voke','rodrigo.silva',[['NOTEBOOK HP PROBOOK 440 G11 U7','HP','048140','B5AX8LA#AK4'],['MONITOR AOC AGON G4 32 CURVO','AOC','048191','1pq7xa002877']]],
['1286366','TEZ - Miguel','TEZ','João Lucas','10/11/2026, 10:51:35','imv','joao.lucas',[['Notebook HP ProBook 440 G11','HP','048207','BRJ529VQJ6']]],
['1292577','JEOVA-GPM','GPM','RODRIGO','13/11/2026, 08:41:28','voke','rodrigo.silva',[['NOTEBOOK HP ELITEBOOK 640 G10','HP','048341','BRJ548239K']]],
['1294222','IVAN','DTI','CLEISON','16/11/2026, 08:34:04','voke','cleison.lopes',[['NOTEBOOK HP PROBOOK 440 G11 U7','HP','048345','BRJ529VQBX']]],
['1186371','FRANCISCO','CAX','CLEISON','17/11/2026, 10:13:39','voke','cleison.lopes',[['NOTEBOOK HP ELITEBOOK 640 G10 I5','HP','048378','BRJ54822XP']]],
['1295183','RODOLFO-CTB','TEZ','RODRIGO','17/11/2026, 14:00:36','voke','rodrigo.silva',[['MONITOR AOC AGON G4 32 CURVO','AOC','048347','1p0Q7XA001678']]],
['1298221','Vininius','DTI','CLEISON','17/11/2026, 14:50:51','voke','cleison.lopes',[['THINKPAD E14 GEN 2','LENOVO','034139','PE08YCYB']]],
['1193787','ESTOQUE - ACA','ACA','GUSTHAVO','24/11/2026, 09:59:37','voke','gusthavo.silva',[['NOTEBOOK ELITEBOOK 640 G10','HP','048478','BRJ548236D']]],
['1193787','ESTOQUE - ACA','ACA','GUSTHAVO','24/11/2026, 10:31:14','voke','gusthavo.silva',[['NOTEBOOK ELITEBOOK G40 G10','HP','048478','BRJ548236D']]],
['1259473','JONES - BHA','BHA','GUSTHAVO','24/11/2026, 14:31:15','voke','gusthavo.silva',[['NOTEBOOK ELITEBOOK G40 G10','HP','048479','BRJ54823HX']]],
['1100465','WAGNER - IMP','IMP','GUSTHAVO','24/11/2026, 17:16:57','voke','gusthavo.silva',[['NOTEBOOK ELITEBOOK 640 G10','HP','048482','BRJ5482331']]],
['1200804','DOUGLAS - IMP','IMP','GUSTHAVO','25/11/2026, 08:30:06','voke','gusthavo.silva',[['NOTEBOOK ELITEBOOK 640 G10','HP','048483','BRJ5482386']]],
['1152236','SEBASTIÃO - COD','COD','GUSTHAVO','25/11/2026, 10:09:22','voke','gusthavo.silva',[['NOTEBOOK ELITEBOOK G40 G10','HP','048471','BRJ54823G4']]],
['1294279','Milene','IMV','David','25/11/2026, 17:41:08','imv','david.araujo',[['HP PRO MINI 40C G9','HP','048427','BRJ6113JJ8'],['MONITOR THINKVISION','THINKVISION','048430','J40G02N608A4']]],
['1294279','Estagiário','IMV','David','25/11/2026, 17:42:46','imv','david.araujo',[['MONITOR THINKVISION','THINKVISION','048429','J40G02N608A42'],['HP PRO MINI 40C G9','HP','048428','BRJ6113JFG']]]
];
function brIso(s){ const m=String(s).match(/(\d{2})\/(\d{2})\/(\d{4}),\s*(\d{2}):(\d{2}):(\d{2})/);
  return m?new Date(+m[3],+m[2]-1,+m[1],+m[4],+m[5],+m[6]).toISOString():new Date().toISOString(); }
function seedTermos(){
  return SEED.map((r,i)=>({idTermo:'MIG-'+String(i+1).padStart(4,'0'),id:r[0],colaborador:r[1],loja:r[2],
    tecnico:r[3],loginTecnico:r[6],criadoEm:brIso(r[4]),atualizadoEm:'',editadoPor:'',tipo:r[5],origem:'MIGRADO',
    equipamentos:r[7].map(e=>({desc:e[0],marca:e[1],inv:e[2],serie:e[3]}))}))
    .sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
}

/* ─── API ─── */
async function api(action,dados={}){
  const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),30000);
  let resp;
  try{ resp=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,...dados}),signal:ctrl.signal,redirect:'follow'}); }
  catch(e){ clearTimeout(t); throw new Error(e.name==='AbortError'?'Servidor não respondeu em 30s.':'Sem conexão com o Apps Script.'); }
  clearTimeout(t);
  const txt=await resp.text();
  try{ return JSON.parse(txt); }catch(_){
    if(/accounts\.google|ServiceLogin|<html/i.test(txt)) throw new Error('A implantação devolveu a tela de login do Google. Defina "Quem pode acessar" = Qualquer pessoa e publique uma Nova versão.');
    throw new Error('Resposta inválida (HTTP '+resp.status+').');
  }
}
async function testarConexao(){
  const b=$('diagBox'); b.hidden=false; b.innerHTML='<b>Testando…</b>';
  try{
    const r=await api('ping'); if(!r.success) throw new Error(r.message||'Falha');
    const ab=r.abas||{};
    b.innerHTML=`<span class="ok">✓ Conectado</span> · versão <b>${esc(r.versao||'antiga')}</b><br>Planilha: <b>${esc(r.planilha||'')}</b><br>`+
      Object.keys(ab).map(k=>`${ab[k]===null?'<span class="bad">✗</span>':'<span class="ok">✓</span>'} ${k}: <b>${ab[k]===null?'ausente':ab[k]}</b>`).join('<br>');
    toast('ok','Banco conectado','Termos: '+(ab.Termos??0)+' registro(s).');
  }catch(e){ b.innerHTML=`<span class="bad">✗ ${esc(e.message)}</span>`; toast('err','Falha na conexão',e.message); }
}

/* ─── AUTH ─── */
function trocarAuth(q){
  const l=q==='login';
  $('loginSection').hidden=!l; $('registerSection').hidden=l;
  msg($('loginMsg'),'err',''); msg($('regMsg'),'err','');
  setTimeout(()=>(l?$('loginUser'):$('regNome')).focus(),60);
}
async function fazerLogin(ev){
  ev.preventDefault();
  const login=$('loginUser').value.trim().toLowerCase(), senha=$('loginSenha').value;
  if(!login||!senha){ msg($('loginMsg'),'err','Informe login e senha.'); return; }
  const btn=$('btnLogin'); btn.disabled=true; $('loginText').innerHTML='<span class="spin"></span> Autenticando…';
  msg($('loginMsg'),'err','');
  try{
    const r=await api('login',{login,senha});
    if(!r.success){ msg($('loginMsg'),'err',r.message||'Credenciais incorretas.'); return; }
    usuario=r.user;
    localStorage.setItem(K_USER,JSON.stringify(usuario)); localStorage.setItem(K_LAST,login);
    $('loginSenha').value=''; toast('ok','Bem-vindo, '+usuario.nome+'!','Sessão iniciada com '+usuario.nivel+'.');
    entrar();
  }catch(e){ msg($('loginMsg'),'err',e.message); }
  finally{ btn.disabled=false; $('loginText').innerHTML='Entrar <i class="fa-solid fa-arrow-right-to-bracket"></i>'; }
}
async function fazerCadastro(ev){
  ev.preventDefault();
  const nome=$('regNome').value.trim(), sobrenome=$('regSobrenome').value.trim();
  const equipe=$('regEquipe').value, nivel=$('regNivel').value, senha=$('regSenha').value;
  if(!nome||!sobrenome){ msg($('regMsg'),'err','Informe nome e sobrenome.'); return; }
  if(!equipe){ msg($('regMsg'),'err','Selecione a equipe.'); return; }
  if(!nivel){ msg($('regMsg'),'err','Selecione o cargo / nível.'); return; }
  if(senha.length<4){ msg($('regMsg'),'err','A senha precisa de pelo menos 4 caracteres.'); return; }
  const btn=$('btnRegister'); btn.disabled=true; $('regText').innerHTML='<span class="spin"></span> Cadastrando…';
  msg($('regMsg'),'err','');
  try{
    const r=await api('register',{nome,sobrenome,equipe,nivel,senha});
    if(!r.success){ msg($('regMsg'),'err',r.message); return; }
    msg($('regMsg'),'ok','Cadastro realizado! Seu login é '+r.login);
    toast('ok','Conta criada','Use o login '+r.login+'.'); $('regSenha').value='';
    setTimeout(()=>{ trocarAuth('login'); $('loginUser').value=r.login; $('loginSenha').focus(); },900);
  }catch(e){ msg($('regMsg'),'err',e.message); }
  finally{ btn.disabled=false; $('regText').innerHTML='<i class="fa-solid fa-id-card"></i> Cadastrar'; }
}
function entrar(){
  $('authView').hidden=true; $('topbar').hidden=false; $('app').hidden=false;
  $('tbNome').textContent=usuario.nome+' '+usuario.sobrenome; $('tbNivel').textContent=usuario.nivel;
  $('liveTag').className='live';
  $('liveTag').innerHTML='<i></i> Ao vivo';
  irPainel(); carregarTermos(true);
}
function logout(){
  localStorage.removeItem(K_USER); usuario=null; termos=[]; selecionados.clear();
  fecharDrawer(); esconderUndo();
  $('topbar').hidden=true; $('app').hidden=true;
  $('authView').hidden=false; $('loginUser').value=localStorage.getItem(K_LAST)||''; trocarAuth('login');
  toast('info','Sessão encerrada','Até a próxima!');
}
async function restaurarSessao(){
  const b=localStorage.getItem(K_USER); $('loginUser').value=localStorage.getItem(K_LAST)||'';
  if(!b) return;
  try{
    const s=JSON.parse(b);
    const r=await api('getUser',{login:s.login});
    if(!r.success) throw new Error();
    usuario={...s,...r.user}; localStorage.setItem(K_USER,JSON.stringify(usuario)); entrar();
  }catch(_){ localStorage.removeItem(K_USER); }
}

/* ─── RECUPERAR ─── */
function abrirRecuperar(){ $('recOverlay').classList.add('on'); voltarRecBusca(); $('recBusca').value=''; $('recLista').innerHTML=''; setTimeout(()=>$('recBusca').focus(),80); }
function fecharRecuperar(){ $('recOverlay').classList.remove('on'); }
function voltarRecBusca(){ $('recStep1').hidden=false; $('recStep2').hidden=true; recAlvo=null; }
let recTimer=null;
function buscarUsuariosRec(){
  clearTimeout(recTimer); const q=$('recBusca').value.trim();
  if(q.length<2){ $('recLista').innerHTML=''; return; }
  recTimer=setTimeout(async()=>{
    try{
      const r=await api('searchUsers',{query:q}); const us=r.users||[];
      $('recLista').innerHTML=us.length?us.map(u=>`<button type="button" class="rec-item" onclick="escolherRec('${esc(u.login)}','${esc(u.nome)}')"><i class="fa-solid fa-circle-user"></i><div><b>${esc(u.nome)}</b><small>${esc(u.login)}</small></div></button>`).join(''):'<p class="empty" style="padding:18px">Nenhum usuário encontrado.</p>';
    }catch(e){ $('recLista').innerHTML=`<p class="msg err">${esc(e.message)}</p>`; }
  },320);
}
function escolherRec(login,nome){
  recAlvo=login; $('recNome').textContent=nome; $('recLogin').textContent=login;
  $('recSenha').value=''; $('recSenha2').value=''; msg($('recMsg'),'err','');
  $('recStep1').hidden=true; $('recStep2').hidden=false; setTimeout(()=>$('recSenha').focus(),60);
}
async function salvarNovaSenha(){
  const a=$('recSenha').value,b=$('recSenha2').value;
  if(a.length<4){ msg($('recMsg'),'err','Mínimo 4 caracteres.'); return; }
  if(a!==b){ msg($('recMsg'),'err','As senhas não coincidem.'); return; }
  const btn=$('btnRecSalvar'); btn.disabled=true;
  try{
    const r=await api('resetPassword',{login:recAlvo,novaSenha:a});
    if(!r.success){ msg($('recMsg'),'err',r.message); return; }
    toast('ok','Senha redefinida','Já pode entrar.'); fecharRecuperar(); trocarAuth('login');
    $('loginUser').value=recAlvo; $('loginSenha').focus();
  }catch(e){ msg($('recMsg'),'err',e.message); } finally{ btn.disabled=false; }
}

/* ─── DADOS ─── */
async function carregarTermos(silencioso){
  if(!usuario) return;
  try{
    const r=await api('termoListar',{login:usuario.login});
    if(!r.success){
      if(!silencioso) toast('err','Erro',r.message);
      return;
    }
    termos=r.termos||[]; depoisDeCarregar(silencioso);
  }catch(e){
    if(!silencioso) toast('err','Falha ao carregar',e.message);
  }
}
function depoisDeCarregar(sil){
  selecionados.clear(); preencherTecnicos(); renderPainel(); renderChips();
  if(!$('viewHist').hidden) renderTabela();
  if(!sil) toast('ok','Base sincronizada',termos.length+' termo(s).');
}

/* ─── NAVEGAÇÃO ─── */
function ver(id){ ['viewPainel','viewForm','viewHist','viewArq'].forEach(v=>$(v).hidden=(v!==id)); window.scrollTo({top:0,behavior:'smooth'}); }
function navOn(id){ $('navPainel').classList.toggle('on',id==='viewPainel'); $('navHist').classList.toggle('on',id==='viewHist'); $('navArq').classList.toggle('on',id==='viewArq'); }
function irPainel(){ ver('viewPainel'); navOn('viewPainel'); renderPainel(); }
function irHistorico(){ ver('viewHist'); navOn('viewHist'); renderTabela(); }
function irArquivos(){ ver('viewArq'); navOn('viewArq'); renderSistema(); }

/* ─── PAINEL ─── */
function renderPainel(){
  if(!usuario) return;
  const hoje=diaLocal(new Date().toISOString());
  $('stTotal').textContent=termos.length;
  $('stHoje').textContent=termos.filter(t=>diaLocal(t.criadoEm)===hoje).length;
  $('stMeus').textContent=termos.filter(t=>t.loginTecnico===usuario.login).length;
  $('stEquip').textContent=termos.reduce((s,t)=>s+(t.equipamentos?.length||0),0);
  const rec=termos.slice(0,6);
  $('recentes').innerHTML=rec.length?rec.map(t=>`
    <div class="rec-row"><div class="info">
      <b>#${esc(t.id)} — ${esc(t.colaborador)} <span class="tag ${t.tipo==='imv'?'t-imv':'t-voke'}">${esc(t.tipo.toUpperCase())}</span></b>
      <small>${esc(t.loja)} · ${esc(t.tecnico||'—')} · ${dh(t.criadoEm)} · ${t.equipamentos.length} item(ns)</small></div>
      <div class="acoes">
        <button class="ib ib-v" title="Detalhes" onclick="abrirDrawer('${esc(t.idTermo)}')"><i class="fa-solid fa-eye"></i></button>
        <button class="ib ib-p" title="Imprimir" onclick="imprimirPorId('${esc(t.idTermo)}')"><i class="fa-solid fa-print"></i></button>
      </div></div>`).join(''):'<p class="empty"><i class="fa-solid fa-folder-open"></i>Nenhum termo ainda.</p>';
}

/* ─── FORMULÁRIO ─── */
function abrirForm(tipo,idTermo){
  tipoAtual=tipo==='imv'?'imv':'voke';
  $('editId').value=idTermo||''; $('eqWrap').innerHTML='';
  ['fChamado','fColab','fLoja'].forEach(i=>{ $(i).value=''; $(i).parentElement.classList.remove('invalid'); });
  const badge=$('formBadge');
  if(idTermo){
    const t=achar(idTermo); if(!t){ toast('err','Erro','Termo não encontrado.'); return; }
    tipoAtual=t.tipo;
    $('formTitulo').innerHTML=`<i class="fa-solid fa-pen"></i> Editar termo #${esc(t.id)}`;
    $('salvarText').innerHTML='<i class="fa-solid fa-check"></i> Salvar alterações';
    $('fChamado').value=t.id; $('fColab').value=t.colaborador; $('fLoja').value=t.loja;
    t.equipamentos.forEach(e=>addEq(e));
  }else{
    $('formTitulo').innerHTML=`<i class="fa-solid fa-file-signature"></i> Novo termo — ${tipoAtual==='imv'?'IMV':'Voke'}`;
    $('salvarText').innerHTML='<i class="fa-solid fa-print"></i> Gerar e imprimir';
    addEq();
  }
  badge.textContent=tipoAtual.toUpperCase(); badge.className='tag '+(tipoAtual==='imv'?'t-imv':'t-voke');
  ver('viewForm'); navOn(''); setTimeout(()=>$('fChamado').focus(),80);
}

/* ─── [ALTERAÇÃO] Adiciona equipamento com placeholders dinâmicos ─── */
function addEq(d){
  const w=$('eqWrap');
  if(w.children.length>=MAX_EQ){ toast('warn','Limite atingido','Máximo de 4 equipamentos por termo.'); return; }
  const div=document.createElement('div');
  div.className='eq-card'+(tipoAtual==='imv'?' violet':''); div.dataset.eq='1'; div.draggable=true;
  div.innerHTML=`
    <div class="eq-top"><b><i class="fa-solid fa-grip-vertical eq-grip"></i> Equipamento #${w.children.length+1}</b>
      <span class="eq-tools">
        <button type="button" class="eq-mini" data-up title="Subir"><i class="fa-solid fa-chevron-up"></i></button>
        <button type="button" class="eq-mini" data-down title="Descer"><i class="fa-solid fa-chevron-down"></i></button>
        <button type="button" class="eq-rm" data-rm><i class="fa-solid fa-xmark"></i> Remover</button>
      </span></div>
    <div class="eq-grid">
      <div class="field light span2"><input class="eq-desc" placeholder="Descrição do equipamento *"></div>
      <div class="field light"><input class="eq-marca" placeholder="Fabricante / marca *"></div>
      <div class="field light"><input class="eq-inv" placeholder="Inventário T.I *"></div>
      <div class="field light span2"><input class="eq-serie" placeholder="Número de série *"></div>
    </div>
    <p class="eq-hint" hidden><i class="fa-solid fa-circle-info"></i> Periférico detectado — inventário e série são opcionais.</p>`;
  if(d){ div.querySelector('.eq-desc').value=d.desc||''; div.querySelector('.eq-marca').value=d.marca||'';
    div.querySelector('.eq-inv').value=d.inv||''; div.querySelector('.eq-serie').value=d.serie||''; }
  w.appendChild(div);

  /* [ALTERAÇÃO] Detecta mouse/teclado na descrição e ajusta placeholders + obrigatoriedade */
  const descInput = div.querySelector('.eq-desc');
  const invInput = div.querySelector('.eq-inv');
  const serieInput = div.querySelector('.eq-serie');
  const hint = div.querySelector('.eq-hint');
  function ajustarPeriferico() {
    const eh = isPerifericoSemInv(descInput.value);
    invInput.placeholder = eh ? 'Inventário (opcional)' : 'Inventário T.I *';
    serieInput.placeholder = eh ? 'Série (opcional)' : 'Número de série *';
    hint.hidden = !eh;
    /* remove invalid se estava marcado */
    if (eh) { invInput.parentElement.classList.remove('invalid'); serieInput.parentElement.classList.remove('invalid'); }
  }
  descInput.addEventListener('input', ajustarPeriferico);
  if (d && d.desc) ajustarPeriferico();

  renumerar();
}
function renumerar(){
  const cs=[...document.querySelectorAll('#eqWrap [data-eq]')];
  cs.forEach((c,i)=>{
    c.querySelector('.eq-top b').innerHTML=`<i class="fa-solid fa-grip-vertical eq-grip"></i> Equipamento #${i+1}`;
    c.querySelector('[data-rm]').hidden=cs.length===1;
    c.querySelector('[data-up]').disabled=i===0;
    c.querySelector('[data-down]').disabled=i===cs.length-1;
  });
  $('eqCount').textContent=cs.length+'/'+MAX_EQ; $('btnAddEq').disabled=cs.length>=MAX_EQ;
}
function mover(card,delta){
  const w=$('eqWrap'), cs=[...w.children], i=cs.indexOf(card), j=i+delta;
  if(j<0||j>=cs.length) return;
  w.insertBefore(card, delta>0?cs[j].nextSibling:cs[j]); renumerar();
}

/* ─── [ALTERAÇÃO] Coleta com validação condicional ─── */
function coletar(){
  let ok=true;
  ['fChamado','fColab','fLoja'].forEach(id=>{ const el=$(id); if(!el.value.trim()){ el.parentElement.classList.add('invalid'); ok=false; } });
  const eq=[];
  document.querySelectorAll('#eqWrap [data-eq]').forEach(c=>{
    const o={};
    const descInput = c.querySelector('.eq-desc');
    const marcaInput = c.querySelector('.eq-marca');
    const invInput = c.querySelector('.eq-inv');
    const serieInput = c.querySelector('.eq-serie');
    o.desc = descInput.value.trim();
    o.marca = marcaInput.value.trim();
    o.inv = invInput.value.trim();
    o.serie = serieInput.value.trim();
    const ehPeriferico = isPerifericoSemInv(o.desc);
    /* descrição e marca sempre obrigatórias */
    if(!o.desc){ descInput.parentElement.classList.add('invalid'); ok=false; }
    if(!o.marca){ marcaInput.parentElement.classList.add('invalid'); ok=false; }
    /* inventário e série: obrigatórios UNLESS periférico (mouse/teclado) */
    if(!ehPeriferico){
      if(!o.inv){ invInput.parentElement.classList.add('invalid'); ok=false; }
      if(!o.serie){ serieInput.parentElement.classList.add('invalid'); ok=false; }
    } else {
      /* remove invalid visual caso o usuário tenha digitado e apagado */
      invInput.parentElement.classList.remove('invalid');
      serieInput.parentElement.classList.remove('invalid');
    }
    eq.push(o);
  });
  if(!eq.length){ toast('err','Atenção','Adicione ao menos 1 equipamento.'); return null; }
  if(!ok){
    const msgTxt = 'Preencha os campos obrigatórios em vermelho. <b>Mouse e teclado não exigem inventário.</b>';
    toast('warn','Campos obrigatórios', msgTxt);
    return null;
  }
  return { id:$('fChamado').value.trim(), colaborador:$('fColab').value.trim(), loja:$('fLoja').value.trim().toUpperCase(), tipo:tipoAtual, equipamentos:eq };
}
function checarInv(inp){
  const v=inp.value.trim().toLowerCase(); if(!v) return;
  const outros=[...document.querySelectorAll('#eqWrap .eq-inv')].filter(i=>i!==inp&&i.value.trim().toLowerCase()===v);
  if(outros.length){ inp.parentElement.classList.add('invalid'); toast('warn','Inventário repetido','Já está em outro item deste formulário.'); return; }
  const dup=termos.find(t=>t.idTermo!==$('editId').value && t.equipamentos.some(e=>String(e.inv).trim().toLowerCase()===v));
  if(dup) toast('warn','Inventário já registrado',`Consta no chamado #${dup.id}, por ${dup.tecnico||'—'} em ${dh(dup.criadoEm)}.`);
}
function checarChamado(){
  const v=$('fChamado').value.trim(); if(!v) return;
  const n=termos.filter(t=>t.id===v&&t.idTermo!==$('editId').value).length;
  if(n) toast('info','Chamado já usado',`${n} termo(s) já existem para #${v}.`);
}
function previewForm(){
  const d=coletar(); if(!d) return;
  visualizarTermo({...d,idTermo:$('editId').value||'PREVIEW',tecnico:usuario.nome+' '+usuario.sobrenome,
    loginTecnico:usuario.login,criadoEm:new Date().toISOString(),atualizadoEm:'',editadoPor:'',origem:'SISTEMA'});
}
async function salvar(ev){
  ev.preventDefault();
  const dados=coletar(); if(!dados) return;
  const idTermo=$('editId').value, btn=$('btnSalvar'), orig=$('salvarText').innerHTML;
  btn.disabled=true; $('salvarText').innerHTML='<span class="spin"></span> Salvando…';
  try{
    const r=idTermo?await api('termoAtualizar',{login:usuario.login,idTermo,...dados})
                   :await api('termoSalvar',{login:usuario.login,...dados});
    if(!r.success){ toast('err','Não foi possível salvar',r.message); return; }
    if(idTermo){
      const i=termos.findIndex(t=>t.idTermo===idTermo); if(i>-1) termos[i]=r.termo;
      depoisDeCarregar(true); irHistorico();
      toast('ok','Termo atualizado','Chamado #'+r.termo.id+' salvo.');
    }else{
      termos.unshift(r.termo); depoisDeCarregar(true); irPainel();
      toast('ok','Termo registrado','#'+r.termo.id+' gerado por '+r.termo.tecnico+'.'); imprimirTermo(r.termo);
    }
  }catch(e){ toast('err','Falha ao salvar',e.message); }
  finally{ btn.disabled=false; $('salvarText').innerHTML=orig; }
}

/* ─── HISTÓRICO ─── */
const VISTAS=[{id:'todos',rot:'Todos',ic:'fa-layer-group'},{id:'meus',rot:'Gerados por mim',ic:'fa-user-check'},
  {id:'hoje',rot:'Hoje',ic:'fa-calendar-day'},{id:'voke',rot:'Voke',ic:'fa-desktop'},
  {id:'imv',rot:'IMV',ic:'fa-building'},{id:'legado',rot:'Legado',ic:'fa-box-archive'}];
function renderChips(){ $('chips').innerHTML=VISTAS.map(v=>`<button class="chip ${vistaAtual===v.id?'on':''}" onclick="aplicarVista('${v.id}')"><i class="fa-solid ${v.ic}"></i> ${v.rot}</button>`).join(''); }
function aplicarVista(id){ vistaAtual=id; renderChips(); $('fTipo').value=(id==='voke'||id==='imv')?id:''; renderTabela(); }
function preencherTecnicos(){
  const s=$('fTec'), a=s.value;
  const ns=[...new Set(termos.map(t=>t.tecnico).filter(Boolean))].sort((x,y)=>x.localeCompare(y,'pt-BR'));
  s.innerHTML='<option value="">Todos os técnicos</option>'+ns.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
  s.value=ns.includes(a)?a:'';
}
function filtrar(){
  const q=norm($('fBusca').value.trim()), tipo=$('fTipo').value, tec=$('fTec').value, de=$('fDe').value, ate=$('fAte').value;
  const hoje=diaLocal(new Date().toISOString());
  let l=termos.filter(t=>{
    if(vistaAtual==='meus'&&t.loginTecnico!==usuario.login) return false;
    if(vistaAtual==='hoje'&&diaLocal(t.criadoEm)!==hoje) return false;
    if(vistaAtual==='legado'&&t.origem!=='MIGRADO') return false;
    if(vistaAtual==='voke'&&t.tipo!=='voke') return false;
    if(vistaAtual==='imv'&&t.tipo!=='imv') return false;
    if(tipo&&t.tipo!==tipo) return false;
    if(tec&&t.tecnico!==tec) return false;
    const d=diaLocal(t.criadoEm);
    if(de&&d<de) return false;
    if(ate&&d>ate) return false;
    if(q){ const alvo=norm([t.id,t.colaborador,t.loja,t.tecnico,t.loginTecnico,t.idTermo,
      ...t.equipamentos.flatMap(e=>[e.desc,e.marca,e.inv,e.serie])].join(' ')); if(!alvo.includes(q)) return false; }
    return true;
  });
  l.sort((a,b)=>{ let x=a[sortCampo],y=b[sortCampo];
    if(sortCampo==='id'){ const nx=+x,ny=+y; if(!isNaN(nx)&&!isNaN(ny)){x=nx;y=ny;} }
    x=typeof x==='number'?x:norm(x); y=typeof y==='number'?y:norm(y);
    return (x<y?-1:x>y?1:0)*sortDir; });
  return l;
}
function ordenarPor(c){
  if(sortCampo===c) sortDir*=-1; else { sortCampo=c; sortDir=c==='criadoEm'?-1:1; }
  document.querySelectorAll('.tbl thead th').forEach(th=>{
    const on=th.dataset.sort===c; th.classList.toggle('sorted',on);
    const i=th.querySelector('i'); if(i) i.className='fa-solid '+(on?(sortDir===1?'fa-sort-up':'fa-sort-down'):'fa-sort');
  });
  renderTabela();
}
function limparFiltros(){ $('fBusca').value='';$('fTipo').value='';$('fTec').value='';$('fDe').value='';$('fAte').value=''; vistaAtual='todos'; renderChips(); renderTabela(); }
function renderTabela(){
  const l=filtrar(); $('histCount').textContent=l.length+' registro(s)';
  const tb=$('tbHist');
  if(!l.length){ tb.innerHTML='<tr><td colspan="9"><p class="empty"><i class="fa-solid fa-magnifying-glass"></i>Nenhum termo encontrado.</p></td></tr>'; atualizarBulk(); return; }
  tb.innerHTML=l.map(t=>{
    const g=podeGerir(t), s=selecionados.has(t.idTermo);
    const migradoSemDono = t.origem === 'MIGRADO' && (!t.loginTecnico || !t.loginTecnico.trim());
    return `<tr class="${s?'sel':''}">
      <td><input type="checkbox" ${s?'checked':''} onchange="marcar('${esc(t.idTermo)}',this.checked)"></td>
      <td class="mono">#${esc(t.id)}</td><td>${esc(t.colaborador)}</td><td><b>${esc(t.loja)}</b></td>
      <td><span class="tag ${t.tipo==='imv'?'t-imv':'t-voke'}">${esc(t.tipo.toUpperCase())}</span>${t.origem==='MIGRADO'?' <span class="tag t-mig">LEGADO</span>':''}</td>
      <td>${t.equipamentos.map(e=>`<span class="chip-inv">${esc(e.inv||'—')}</span>`).join('')}</td>
      <td><b>${esc(t.tecnico||'—')}</b>${migradoSemDono?'<br><small style="color:var(--amber);font-size:10px">sem dono definido</small>':''}<br><small style="color:var(--txt-3);font-size:10.5px">${esc(t.loginTecnico||'')}</small></td>
      <td style="white-space:nowrap">${dh(t.criadoEm)}${t.atualizadoEm?`<span class="edited" title="Editado em ${dh(t.atualizadoEm)}"><i class="fa-solid fa-pen"></i> editado</span>`:''}</td>
      <td><div class="acoes">
        <button class="ib ib-v" title="Detalhes" onclick="abrirDrawer('${esc(t.idTermo)}')"><i class="fa-solid fa-eye"></i></button>
        <button class="ib ib-p" title="Imprimir" onclick="imprimirPorId('${esc(t.idTermo)}')"><i class="fa-solid fa-print"></i></button>
        ${g?`<button class="ib ib-e" title="Editar" onclick="abrirForm('${esc(t.tipo)}','${esc(t.idTermo)}')"><i class="fa-solid fa-pen"></i></button>
        <button class="ib ib-x" title="Excluir" onclick="excluirUm('${esc(t.idTermo)}')"><i class="fa-solid fa-trash-can"></i></button>`:''}
      </div></td></tr>`;
  }).join('');
  atualizarBulk();
}
function marcar(id,on){ on?selecionados.add(id):selecionados.delete(id); renderTabela(); }
function marcarTodos(on){ selecionados.clear(); if(on) filtrar().forEach(t=>{ if(podeGerir(t)) selecionados.add(t.idTermo); }); renderTabela(); }
function limparSelecao(){ selecionados.clear(); $('chkAll').checked=false; renderTabela(); }
function atualizarBulk(){
  const n=selecionados.size; $('bulkBar').hidden=n===0; $('bulkCount').textContent=n;
  const vis=filtrar().filter(podeGerir); $('chkAll').checked=vis.length>0&&vis.every(t=>selecionados.has(t.idTermo));
}

/* ─── EXCLUIR + DESFAZER ─── */
async function excluirUm(id){ await excluirLote([id]); }
async function excluirSelecionados(){ await excluirLote([...selecionados]); }
async function excluirLote(ids){
  ids=ids.filter(id=>{ const t=achar(id); return t&&podeGerir(t); });
  if(!ids.length){ toast('warn','Sem permissão','Você só pode excluir termos que gerou ou que não têm dono definido.'); return; }
  const removidos=ids.map(achar).filter(Boolean);
  termos=termos.filter(t=>!ids.includes(t.idTermo));
  ids.forEach(i=>selecionados.delete(i));
  fecharDrawer(); renderPainel(); renderTabela(); mostrarUndo(removidos);
  try{
    const r=await api('termoExcluir',{login:usuario.login,ids});
    if(!r.success){ termos=termos.concat(removidos); esconderUndo(); renderPainel(); renderTabela(); toast('err','Falha ao excluir',r.message); }
  }catch(e){ termos=termos.concat(removidos); esconderUndo(); renderPainel(); renderTabela(); toast('err','Falha ao excluir',e.message); }
}
function mostrarUndo(rem){
  if(!rem.length) return; lixeira=rem;
  $('undoTxt').textContent=rem.length===1?`Termo #${rem[0].id} excluído.`:`${rem.length} termos excluídos.`;
  $('undoBar').hidden=false; clearTimeout(undoTimer); undoTimer=setTimeout(esconderUndo,12000);
}
function esconderUndo(){ $('undoBar').hidden=true; lixeira=null; clearTimeout(undoTimer); }
async function desfazerExclusao(){
  if(!lixeira) return; const lote=lixeira; esconderUndo();
  termos=termos.concat(lote).sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
  renderPainel(); renderTabela();
  try{
    const r=await api('termoRestaurar',{login:usuario.login,termos:lote});
    if(!r.success) throw new Error(r.message);
    toast('ok','Restaurado',lote.length+' termo(s) de volta na base.');
  }catch(e){ termos=termos.filter(t=>!lote.some(x=>x.idTermo===t.idTermo)); renderPainel(); renderTabela(); toast('err','Falha ao restaurar',e.message); }
}

/* ─── DRAWER ─── */
function abrirDrawer(id){
  const t=achar(id); if(!t){ toast('err','Erro','Termo não encontrado.'); return; }
  const g=podeGerir(t);
  const migradoSemDono = t.origem === 'MIGRADO' && (!t.loginTecnico || !t.loginTecnico.trim());
  $('drBody').innerHTML=`
    <div class="dr-title"><h4>Chamado #${esc(t.id)}</h4><div><span class="tag ${t.tipo==='imv'?'t-imv':'t-voke'}">${esc(t.tipo.toUpperCase())}</span>${t.origem==='MIGRADO'?' <span class="tag t-mig">LEGADO</span>':''}</div></div>
    <div class="dr-grid"><div><div class="k">Colaborador</div><div class="v">${esc(t.colaborador)}</div></div><div><div class="k">Loja</div><div class="v">${esc(t.loja)}</div></div></div>
    <div class="audit">
      <div><i class="fa-solid fa-user-plus"></i> <b>Gerado por:</b> ${esc(t.tecnico||'—')} ${t.loginTecnico?`<span style="color:var(--txt-3)">(${esc(t.loginTecnico)})</span>`:''}${migradoSemDono?' <span style="color:var(--amber);font-size:11px">(sem dono — você pode assumir)</span>':''}</div>
      <div><i class="fa-solid fa-calendar-plus"></i> <b>Criado em:</b> ${dh(t.criadoEm)}</div>
      ${t.atualizadoEm?`<div><i class="fa-solid fa-pen"></i> <b>Última edição:</b> ${dh(t.atualizadoEm)}${t.editadoPor?' por '+esc(t.editadoPor):''}</div>`:''}
      <div class="id"><i class="fa-solid fa-fingerprint"></i> ${esc(t.idTermo)}</div>
    </div>
    <div style="font-size:9.5px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;color:var(--txt-3);margin-bottom:6px">Equipamentos (${t.equipamentos.length})</div>
    <table class="dr-eq"><thead><tr><th>#</th><th>Descrição</th><th>Marca</th><th>Inventário</th><th>Série</th></tr></thead>
    <tbody>${t.equipamentos.map((e,i)=>`<tr><td style="color:var(--txt-3)">${i+1}</td><td><b>${esc(e.desc)}</b>${isPerifericoSemInv(e.desc)?' <span class="chip" style="font-size:9.5px">periférico</span>':''}</td><td>${esc(e.marca)}</td><td class="mono">${esc(e.inv||'—')}</td><td class="mono">${esc(e.serie||'—')}</td></tr>`).join('')}</tbody></table>`;
  $('drPrint').onclick=()=>imprimirTermo(t);
  $('drView').onclick=()=>visualizarTermo(t);
  $('drEdit').hidden=!g; $('drExc').hidden=!g;
  $('drEdit').onclick=()=>{ fecharDrawer(); abrirForm(t.tipo,t.idTermo); };
  $('drExc').onclick=()=>excluirUm(t.idTermo);
  $('drawer').classList.add('on'); $('scrim').classList.add('on'); $('drawer').setAttribute('aria-hidden','false');
}
function fecharDrawer(){ $('drawer').classList.remove('on'); $('scrim').classList.remove('on'); $('drawer').setAttribute('aria-hidden','true'); }
function imprimirPorId(id){ const t=achar(id); if(t) imprimirTermo(t); }

/* ─── SISTEMA ─── */
function renderSistema(){
  $('logoStatus').innerHTML=logoLocal()?'<span class="st-ok">enviada pelo painel</span>'
    :(logoUrl?'<span class="st-ok">'+esc(logoUrl)+'</span>':'<span class="st-bad">não encontrada — ícone provisório</span>');
  ['voke','imv'].forEach(tipo=>{
    const ok=window.TermosModelos && TermosModelos.tem(tipo);
    $(tipo+'Status').innerHTML=ok
      ? `<span class="st-ok">embutido no sistema · ${TermosModelos.tamanho(tipo)} KB · 4 linhas</span>`
      : '<span class="st-bad">termos-modelos.js não carregado</span>';
  });
}
function enviarLogo(input){
  const f=input.files&&input.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{ try{ localStorage.setItem(K_LOGO,rd.result); }catch(e){ toast('err','Imagem grande','Use um arquivo menor que 1 MB.'); return; }
    aplicarLogo(rd.result); renderSistema(); toast('ok','Logo aplicada','No login, no topo, no favicon e no documento impresso.'); };
  rd.readAsDataURL(f); input.value='';
}
function limparLogo(){ try{ localStorage.removeItem(K_LOGO); }catch(e){} resolverLogo().then(renderSistema); toast('info','Logo automática','Procurando o arquivo no servidor.'); }
function verExemplo(tipo,qtd){
  const todos=[
    {desc:'NOTEBOOK LENOVO THINKPAD E14 GEN 6',marca:'LENOVO',inv:'046428',serie:'PE0FDJYV'},
    {desc:'MOUSE LOGITECH MX MASTER 3S',marca:'LOGITECH',inv:'',serie:''},
    {desc:'TECLADO MECÂNICO REDRAGON K552',marca:'REDRAGON',inv:'',serie:''},
    {desc:'MONITOR DELL P2222H 22"',marca:'DELL',inv:'036480',serie:'39T-0C8L-A01'}
  ];
  visualizarTermo({ idTermo:'EXEMPLO', id:'998059', colaborador:'COLABORADOR DE EXEMPLO', loja:'GPM', tipo,
    tecnico:usuario?usuario.nome+' '+usuario.sobrenome:'DTI', loginTecnico:'', criadoEm:new Date().toISOString(),
    atualizadoEm:'', editadoPor:'', origem:'SISTEMA', equipamentos:todos.slice(0,qtd||4) });
}
async function diagnosticarSistema(){
  const b=$('arqDiag'); b.innerHTML='<p class="empty"><i class="fa-solid fa-spinner fa-spin"></i>Verificando…</p>';
  const l=[];
  const add=(tp,u,ok,info)=>l.push(`<div class="ln"><span class="tp">${tp}</span><span class="u">${esc(u)}</span><span class="r ${ok?'ok':'bad'}">${esc(info)}</span></div>`);
  add('MODELO','Voke embutido no código',TermosModelos.tem('voke'),TermosModelos.tem('voke')?TermosModelos.tamanho('voke')+' KB · OK':'AUSENTE');
  add('MODELO','IMV embutido no código',TermosModelos.tem('imv'),TermosModelos.tem('imv')?TermosModelos.tamanho('imv')+' KB · OK':'AUSENTE');
  add('LOGO',logoLocal()?'enviada pelo painel':(logoUrl||'nenhum caminho respondeu'),!!(logoUrl||logoLocal()),(logoUrl||logoLocal())?'OK':'PROVISÓRIA');
  add('BASE','Apps Script · aba Termos',true,termos.length+' termos');
  try{
    const r=await api('ping');
    add('API','versão '+(r.versao||'antiga'),!!r.success,r.success?'CONECTADO':'FALHA');
    const ab=r.abas||{};
    Object.keys(ab).forEach(k=>add('ABA',k,ab[k]!==null,ab[k]===null?'ausente':ab[k]+' linhas'));
  }catch(e){ add('API',e.message,false,'OFFLINE'); }
  b.innerHTML=l.join(''); toast('info','Diagnóstico concluído','Modelos, logo e base verificados.');
}

/* ─── CSV ─── */
function exportarCSV(){
  const l=filtrar(); if(!l.length){ toast('warn','Nada para exportar','Ajuste os filtros.'); return; }
  const cab=['Chamado','Colaborador','Loja','Tipo','Equipamentos','Inventarios','Series','Gerado por','Login','Criado em','Editado em','ID Termo'];
  const rows=l.map(t=>[t.id,t.colaborador,t.loja,t.tipo,
    t.equipamentos.map(e=>e.desc+' ('+e.marca+')').join(' | '),
    t.equipamentos.map(e=>e.inv||'—').join(' | '), t.equipamentos.map(e=>e.serie||'—').join(' | '),
    t.tecnico,t.loginTecnico,dh(t.criadoEm),t.atualizadoEm?dh(t.atualizadoEm):'',t.idTermo]);
  const csv=[cab,...rows].map(r=>r.map(c=>`"${String(c??'').replace(/"/g,'""')}"`).join(';')).join('\r\n');
  const u=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a'); a.href=u; a.download='termos-dti-'+diaLocal(new Date().toISOString())+'.csv';
  a.click(); URL.revokeObjectURL(u); toast('ok','CSV exportado',l.length+' registro(s).');
}

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded',()=>{
  resolverLogo();
  $('loginForm').addEventListener('submit',fazerLogin);
  $('registerForm').addEventListener('submit',fazerCadastro);
  $('termoForm').addEventListener('submit',salvar);
  $('btnAddEq').addEventListener('click',()=>addEq());
  $('btnPreview').addEventListener('click',previewForm);
  $('fChamado').addEventListener('blur',checarChamado);
  const w=$('eqWrap');
  w.addEventListener('click',ev=>{
    const rm=ev.target.closest('[data-rm]'); if(rm){ rm.closest('[data-eq]').remove(); renumerar(); return; }
    const up=ev.target.closest('[data-up]'); if(up){ mover(up.closest('[data-eq]'),-1); return; }
    const dn=ev.target.closest('[data-down]'); if(dn){ mover(dn.closest('[data-eq]'),1); }
  });
  w.addEventListener('focusout',ev=>{ if(ev.target.classList.contains('eq-inv')) checarInv(ev.target); });
  let arrastando=null;
  w.addEventListener('dragstart',ev=>{ const c=ev.target.closest('[data-eq]'); if(!c) return;
    arrastando=c; c.classList.add('dragging'); ev.dataTransfer.effectAllowed='move';
    try{ ev.dataTransfer.setData('text/plain','eq'); }catch(e){} });
  w.addEventListener('dragend',()=>{ if(arrastando) arrastando.classList.remove('dragging');
    arrastando=null; w.querySelectorAll('.over').forEach(c=>c.classList.remove('over')); renumerar(); });
  w.addEventListener('dragover',ev=>{ ev.preventDefault(); const c=ev.target.closest('[data-eq]');
    if(!c||c===arrastando) return; w.querySelectorAll('.over').forEach(x=>x.classList.remove('over')); c.classList.add('over'); });
  w.addEventListener('drop',ev=>{ ev.preventDefault(); const c=ev.target.closest('[data-eq]');
    if(!c||!arrastando||c===arrastando) return;
    const cs=[...w.children]; w.insertBefore(arrastando, cs.indexOf(arrastando)<cs.indexOf(c)?c.nextSibling:c);
    c.classList.remove('over'); renumerar(); });
  document.addEventListener('input',ev=>{ const f=ev.target.closest('.field'); if(f) f.classList.remove('invalid'); });
  $('fBusca').addEventListener('input',renderTabela);
  ['fTipo','fTec','fDe','fAte'].forEach(id=>$(id).addEventListener('change',renderTabela));
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape'){ fecharDrawer(); fecharRecuperar(); } });
  renderChips(); restaurarSessao();
  setInterval(()=>{ if(usuario) carregarTermos(true); },60000);
});
