/* ═══════════ Gerador de Termos · DTI Grupo Claudino ═══════════ */
const API_URL = 'https://script.google.com/macros/s/AKfycbyv6rztF_a5ePHzRhzCMJDawDOHhF-le_3MgvoeMY2WUGjVRQBPmt2cSuV6Mp71MGnpUQ/exec';
const LOGO_FORCADA = '';            // opcional: 'logo.png' ou URL completa
const MAX_EQ = 4;
const KEY_USER = 'prog_user', KEY_LAST = 'prog_last_login', KEY_LOGO = 'prog_logo';

let usuario = null, termos = [], tipoAtual = 'voke', vistaAtual = 'todos';
let sortCampo = 'criadoEm', sortDir = -1, selecionados = new Set(), lixeira = null, undoTimer = null, recAlvo = null;
let logoResolvida = null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function dh(iso){ if(!iso) return '—'; const d=new Date(iso); if(isNaN(d)) return '—';
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
function diaLocal(iso){ const d=new Date(iso); if(isNaN(d)) return ''; return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function isGestao(n){ return n==='Coordenação GS'||n==='Gerência GS'; }
function podeGerir(t){ return (t.loginTecnico && t.loginTecnico===usuario.login) || isGestao(usuario.nivel); }
function achar(id){ return termos.find(t=>t.idTermo===id); }

/* ─────────── LOGO ─────────── */
const LOGO_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1220'/%3E%3Cpath d='M16 18h32v8H37v22h-10V26H16z' fill='%233b82f6'/%3E%3Ccircle cx='47' cy='45' r='5' fill='%2306b6d4'/%3E%3C/svg%3E";

function logoCandidatos(){
  const base = location.pathname.replace(/[^/]*$/, '');
  const nomes = ['logo.png','Logo.png','logo.PNG','logo.svg','logo.jpg','logo.jpeg','logo.webp','favicon.png'];
  const pastas = ['', base, './', '/', '../', 'prog/', '/prog/', '../prog/', 'assets/', 'img/', 'images/', '/assets/'];
  const out = [];
  if (LOGO_FORCADA) out.push(LOGO_FORCADA);
  pastas.forEach(p => nomes.forEach(n => { const u = p + n; if (!out.includes(u)) out.push(u); }));
  return out;
}
function aplicarLogo(url){
  logoResolvida = url;
  document.querySelectorAll('[data-logo]').forEach(img => { img.onerror = () => { img.onerror = null; img.src = LOGO_SVG; }; img.src = url; });
  const fav = $('favicon'); if (fav) fav.href = url;
}
function logoLocal(){ try { return localStorage.getItem(KEY_LOGO) || ''; } catch(e){ return ''; } }

function resolverLogo(){
  const enviada = logoLocal();
  if (enviada) { aplicarLogo(enviada); return Promise.resolve(enviada); }
  const cands = logoCandidatos();
  return new Promise(resolve => {
    let i = 0;
    const tentar = () => {
      if (i >= cands.length) { aplicarLogo(LOGO_SVG); logoResolvida = null; return resolve(null); }
      const url = cands[i++];
      const probe = url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now();
      const im = new Image();
      im.onload = () => { if (im.naturalWidth > 1) { aplicarLogo(probe); resolve(url); } else tentar(); };
      im.onerror = tentar;
      im.src = probe;
    };
    tentar();
  });
}

/* ─────────── TOASTS ─────────── */
function toast(tipo, titulo, texto){
  const ic = { ok:'fa-circle-check', err:'fa-circle-xmark', warn:'fa-triangle-exclamation', info:'fa-circle-info' }[tipo] || 'fa-circle-info';
  const el = document.createElement('div');
  el.className = 'toast ' + tipo;
  el.innerHTML = `<i class="fa-solid ${ic} ti"></i><div class="tc"><b>${esc(titulo)}</b><p>${esc(texto||'')}</p></div><button class="tx">&times;</button>`;
  const kill = () => { el.classList.add('out'); setTimeout(()=>el.remove(), 260); };
  el.querySelector('.tx').onclick = kill;
  $('toastWrap').appendChild(el);
  setTimeout(kill, tipo === 'err' ? 8000 : 4600);
}
function msg(el, tipo, texto){ el.className = 'msg ' + tipo; el.textContent = texto; el.hidden = !texto; }

/* ─────────── API ─────────── */
async function api(action, dados = {}){
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  let resp;
  try {
    resp = await fetch(API_URL, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify({ action, ...dados }), signal: ctrl.signal, redirect:'follow' });
  } catch (e) {
    clearTimeout(timer);
    throw new Error(e.name === 'AbortError' ? 'O servidor não respondeu em 30s.' : 'Sem conexão com o Apps Script.');
  }
  clearTimeout(timer);
  const texto = await resp.text();
  try { return JSON.parse(texto); }
  catch (_) {
    if (/accounts\.google|ServiceLogin|<html/i.test(texto))
      throw new Error('A implantação devolveu a tela de login do Google. Deixe "Quem pode acessar" = Qualquer pessoa e publique uma Nova versão.');
    throw new Error('Resposta inválida do servidor (HTTP ' + resp.status + ').');
  }
}

async function testarConexao(){
  const box = $('diagBox'); box.hidden = false; box.innerHTML = '<b>Testando…</b>';
  try {
    const r = await api('ping');
    if (!r.success) throw new Error(r.message || 'Falha');
    const abas = r.abas || {};
    const linhas = Object.keys(abas).map(k => `${abas[k] === null ? '<span class="bad">✗</span>' : '<span class="ok">✓</span>'} ${k}: <b>${abas[k] === null ? 'ausente' : abas[k]}</b>`).join('<br>');
    box.innerHTML = `<span class="ok">✓ Conectado</span> · versão <b>${esc(r.versao || 'antiga')}</b><br>Planilha: <b>${esc(r.planilha)}</b><br>${linhas}<br>Logo: <b>${logoResolvida ? esc(logoResolvida) : 'ícone provisório'}</b>`;
    toast('ok', 'Banco conectado', 'Termos: ' + (abas.Termos ?? 0) + ' registro(s).');
  } catch (e) {
    box.innerHTML = `<span class="bad">✗ ${esc(e.message)}</span>`;
    toast('err', 'Falha na conexão', e.message);
  }
}

/* ─────────── AUTH ─────────── */
function trocarAuth(qual){
  const login = qual === 'login';
  $('loginSection').hidden = !login; $('registerSection').hidden = login;
  msg($('loginMsg'),'err',''); msg($('regMsg'),'err','');
  setTimeout(() => (login ? $('loginUser') : $('regNome')).focus(), 60);
}

async function fazerLogin(ev){
  ev.preventDefault();
  const login = $('loginUser').value.trim().toLowerCase(), senha = $('loginSenha').value;
  if (!login || !senha) { msg($('loginMsg'),'err','Informe login e senha.'); return; }
  const btn = $('btnLogin'); btn.disabled = true;
  $('loginText').innerHTML = '<span class="spin"></span> Autenticando…';
  msg($('loginMsg'),'err','');
  try {
    const r = await api('login', { login, senha });
    if (!r.success) { msg($('loginMsg'),'err', r.message || 'Credenciais incorretas.'); return; }
    usuario = r.user;
    localStorage.setItem(KEY_USER, JSON.stringify(usuario));
    localStorage.setItem(KEY_LAST, login);
    $('loginSenha').value = '';
    toast('ok', 'Bem-vindo, ' + usuario.nome + '!', 'Sessão iniciada com ' + usuario.nivel + '.');
    entrar();
  } catch (e) { msg($('loginMsg'),'err', e.message); }
  finally { btn.disabled = false; $('loginText').innerHTML = 'Entrar <i class="fa-solid fa-arrow-right-to-bracket"></i>'; }
}

async function fazerCadastro(ev){
  ev.preventDefault();
  const nome = $('regNome').value.trim(), sobrenome = $('regSobrenome').value.trim();
  const equipe = $('regEquipe').value, nivel = $('regNivel').value, senha = $('regSenha').value;
  if (!nome || !sobrenome) { msg($('regMsg'),'err','Informe nome e sobrenome.'); return; }
  if (!equipe) { msg($('regMsg'),'err','Selecione a equipe.'); return; }
  if (!nivel) { msg($('regMsg'),'err','Selecione o cargo / nível.'); return; }
  if (senha.length < 4) { msg($('regMsg'),'err','A senha precisa de pelo menos 4 caracteres.'); return; }
  const btn = $('btnRegister'); btn.disabled = true;
  $('regText').innerHTML = '<span class="spin"></span> Cadastrando…';
  msg($('regMsg'),'err','');
  try {
    const r = await api('register', { nome, sobrenome, equipe, nivel, senha });
    if (!r.success) { msg($('regMsg'),'err', r.message); return; }
    msg($('regMsg'),'ok','Cadastro realizado! Seu login é ' + r.login);
    toast('ok','Conta criada','Use o login ' + r.login + ' para entrar.');
    $('regSenha').value = '';
    setTimeout(() => { trocarAuth('login'); $('loginUser').value = r.login; $('loginSenha').focus(); }, 900);
  } catch (e) { msg($('regMsg'),'err', e.message); }
  finally { btn.disabled = false; $('regText').innerHTML = '<i class="fa-solid fa-id-card"></i> Cadastrar'; }
}

function entrar(){
  $('authView').hidden = true; $('topbar').hidden = false; $('app').hidden = false;
  $('tbNome').textContent = usuario.nome + ' ' + usuario.sobrenome;
  $('tbNivel').textContent = usuario.nivel;
  irPainel(); carregarTermos(true); verificarModelos();
}

function logout(silencioso){
  localStorage.removeItem(KEY_USER);
  usuario = null; termos = []; selecionados.clear();
  fecharDrawer(); esconderUndo();
  $('topbar').hidden = true; $('app').hidden = true;
  $('bannerDeploy').hidden = true; $('bannerModelo').hidden = true;
  $('authView').hidden = false;
  $('loginUser').value = localStorage.getItem(KEY_LAST) || '';
  trocarAuth('login');
  if (!silencioso) toast('info','Sessão encerrada','Até a próxima!');
}

async function restaurarSessao(){
  const bruto = localStorage.getItem(KEY_USER);
  $('loginUser').value = localStorage.getItem(KEY_LAST) || '';
  if (!bruto) return;
  try {
    const salvo = JSON.parse(bruto);
    const r = await api('getUser', { login: salvo.login });
    if (!r.success) throw new Error();
    usuario = { ...salvo, ...r.user };
    localStorage.setItem(KEY_USER, JSON.stringify(usuario));
    entrar();
  } catch (_) { localStorage.removeItem(KEY_USER); }
}

/* ─────────── RECUPERAR ─────────── */
function abrirRecuperar(){ $('recOverlay').classList.add('on'); voltarRecBusca(); $('recBusca').value=''; $('recLista').innerHTML=''; setTimeout(()=>$('recBusca').focus(),80); }
function fecharRecuperar(){ $('recOverlay').classList.remove('on'); }
function voltarRecBusca(){ $('recStep1').hidden=false; $('recStep2').hidden=true; recAlvo=null; }
let recTimer = null;
function buscarUsuariosRec(){
  clearTimeout(recTimer);
  const q = $('recBusca').value.trim();
  if (q.length < 2) { $('recLista').innerHTML = ''; return; }
  recTimer = setTimeout(async () => {
    try {
      const r = await api('searchUsers', { query: q });
      const us = r.users || [];
      $('recLista').innerHTML = us.length
        ? us.map(u => `<button type="button" class="rec-item" onclick="escolherRec('${esc(u.login)}','${esc(u.nome)}')"><i class="fa-solid fa-circle-user"></i><div><b>${esc(u.nome)}</b><small>${esc(u.login)}</small></div></button>`).join('')
        : '<p class="empty" style="padding:18px">Nenhum usuário encontrado.</p>';
    } catch (e) { $('recLista').innerHTML = `<p class="msg err">${esc(e.message)}</p>`; }
  }, 320);
}
function escolherRec(login, nome){
  recAlvo = login;
  $('recNome').textContent = nome; $('recLogin').textContent = login;
  $('recSenha').value=''; $('recSenha2').value=''; msg($('recMsg'),'err','');
  $('recStep1').hidden = true; $('recStep2').hidden = false;
  setTimeout(()=>$('recSenha').focus(),60);
}
async function salvarNovaSenha(){
  const a = $('recSenha').value, b = $('recSenha2').value;
  if (a.length < 4) { msg($('recMsg'),'err','A senha precisa de pelo menos 4 caracteres.'); return; }
  if (a !== b) { msg($('recMsg'),'err','As senhas não coincidem.'); return; }
  const btn = $('btnRecSalvar'); btn.disabled = true;
  try {
    const r = await api('resetPassword', { login: recAlvo, novaSenha: a });
    if (!r.success) { msg($('recMsg'),'err',r.message); return; }
    toast('ok','Senha redefinida','Já pode entrar com a nova senha.');
    fecharRecuperar(); trocarAuth('login'); $('loginUser').value = recAlvo; $('loginSenha').focus();
  } catch (e) { msg($('recMsg'),'err',e.message); }
  finally { btn.disabled = false; }
}

/* ─────────── DADOS ─────────── */
async function carregarTermos(silencioso){
  if (!usuario) return;
  try {
    const r = await api('termoListar', { login: usuario.login });
    if (!r.success) {
      if (/não encontrada/i.test(r.message || '')) { $('bannerDeploy').hidden = false; return; }
      if (!silencioso) toast('err','Erro',r.message);
      return;
    }
    $('bannerDeploy').hidden = true;
    termos = r.termos || [];
    selecionados.clear();
    preencherTecnicos(); renderPainel(); renderChips();
    if (!$('viewHist').hidden) renderTabela();
    if (!silencioso) toast('ok','Base sincronizada', termos.length + ' termo(s).');
  } catch (e) { if (!silencioso) toast('err','Falha ao carregar', e.message); }
}

/* ─────────── NAVEGAÇÃO ─────────── */
function ver(id){ ['viewPainel','viewForm','viewHist','viewArquivos'].forEach(v => $(v).hidden = (v !== id)); window.scrollTo({top:0,behavior:'smooth'}); }
function navOn(id){
  $('navPainel').classList.toggle('on', id==='viewPainel');
  $('navHist').classList.toggle('on', id==='viewHist');
  $('navArq').classList.toggle('on', id==='viewArquivos');
}
function irPainel(){ ver('viewPainel'); navOn('viewPainel'); renderPainel(); }
function irHistorico(){ ver('viewHist'); navOn('viewHist'); renderTabela(); }
function irArquivos(){ ver('viewArquivos'); navOn('viewArquivos'); renderArquivos(); }

/* ─────────── PAINEL ─────────── */
function renderPainel(){
  if (!usuario) return;
  const hoje = diaLocal(new Date().toISOString());
  $('stTotal').textContent = termos.length;
  $('stHoje').textContent = termos.filter(t => diaLocal(t.criadoEm) === hoje).length;
  $('stMeus').textContent = termos.filter(t => t.loginTecnico === usuario.login).length;
  $('stEquip').textContent = termos.reduce((s,t) => s + (t.equipamentos?.length || 0), 0);
  const rec = termos.slice(0,6);
  $('recentes').innerHTML = rec.length ? rec.map(t => `
    <div class="rec-row">
      <div class="info">
        <b>#${esc(t.id)} — ${esc(t.colaborador)} <span class="tag ${t.tipo==='imv'?'t-imv':'t-voke'}">${esc(t.tipo.toUpperCase())}</span></b>
        <small>${esc(t.loja)} · ${esc(t.tecnico||'—')} · ${dh(t.criadoEm)} · ${t.equipamentos.length} item(ns)</small>
      </div>
      <div class="acoes">
        <button class="ib ib-v" title="Detalhes" onclick="abrirDrawer('${esc(t.idTermo)}')"><i class="fa-solid fa-eye"></i></button>
        <button class="ib ib-p" title="Imprimir" onclick="imprimirPorId('${esc(t.idTermo)}')"><i class="fa-solid fa-print"></i></button>
      </div>
    </div>`).join('')
    : '<p class="empty"><i class="fa-solid fa-folder-open"></i>Nenhum termo na base ainda.</p>';
}

/* ─────────── FORMULÁRIO ─────────── */
function abrirForm(tipo, idTermo){
  tipoAtual = tipo === 'imv' ? 'imv' : 'voke';
  $('editId').value = idTermo || '';
  $('eqWrap').innerHTML = '';
  ['fChamado','fColab','fLoja'].forEach(i => { $(i).value=''; $(i).parentElement.classList.remove('invalid'); });
  const badge = $('formBadge');
  if (idTermo) {
    const t = achar(idTermo);
    if (!t) { toast('err','Erro','Termo não encontrado.'); return; }
    tipoAtual = t.tipo;
    $('formTitulo').innerHTML = `<i class="fa-solid fa-pen"></i> Editar termo #${esc(t.id)}`;
    $('salvarText').innerHTML = '<i class="fa-solid fa-check"></i> Salvar alterações';
    $('fChamado').value = t.id; $('fColab').value = t.colaborador; $('fLoja').value = t.loja;
    t.equipamentos.forEach(e => addEq(e));
  } else {
    $('formTitulo').innerHTML = `<i class="fa-solid fa-file-signature"></i> Novo termo — ${tipoAtual==='imv'?'IMV':'Voke'}`;
    $('salvarText').innerHTML = '<i class="fa-solid fa-print"></i> Gerar e imprimir';
    addEq();
  }
  badge.textContent = tipoAtual.toUpperCase();
  badge.className = 'tag ' + (tipoAtual==='imv'?'t-imv':'t-voke');
  ver('viewForm'); navOn('');
  setTimeout(()=>$('fChamado').focus(),80);
}

function addEq(d){
  const wrap = $('eqWrap');
  if (wrap.children.length >= MAX_EQ) { toast('warn','Limite atingido','Máximo de 4 equipamentos por termo.'); return; }
  const div = document.createElement('div');
  div.className = 'eq-card' + (tipoAtual==='imv'?' violet':'');
  div.dataset.eq = '1';
  div.innerHTML = `
    <div class="eq-top"><b>Equipamento #${wrap.children.length+1}</b><button type="button" class="eq-rm" data-rm><i class="fa-solid fa-xmark"></i> Remover</button></div>
    <div class="eq-grid">
      <div class="field light span2"><input class="eq-desc" placeholder="Descrição do equipamento *"></div>
      <div class="field light"><input class="eq-marca" placeholder="Fabricante / marca *"></div>
      <div class="field light"><input class="eq-inv" placeholder="Inventário T.I *"></div>
      <div class="field light span2"><input class="eq-serie" placeholder="Número de série *"></div>
    </div>`;
  if (d) {
    div.querySelector('.eq-desc').value = d.desc || '';
    div.querySelector('.eq-marca').value = d.marca || '';
    div.querySelector('.eq-inv').value = d.inv || '';
    div.querySelector('.eq-serie').value = d.serie || '';
  }
  wrap.appendChild(div); renumerar();
}
function renumerar(){
  const cards = [...document.querySelectorAll('#eqWrap [data-eq]')];
  cards.forEach((c,i) => {
    c.querySelector('.eq-top b').textContent = 'Equipamento #' + (i+1);
    c.querySelector('[data-rm]').hidden = cards.length === 1;
  });
  $('eqCount').textContent = cards.length + '/' + MAX_EQ;
  $('btnAddEq').disabled = cards.length >= MAX_EQ;
}
function coletar(){
  let ok = true;
  ['fChamado','fColab','fLoja'].forEach(id => { const el=$(id); if(!el.value.trim()){ el.parentElement.classList.add('invalid'); ok=false; } });
  const equips = [];
  document.querySelectorAll('#eqWrap [data-eq]').forEach(card => {
    const o = {};
    [['desc','.eq-desc'],['marca','.eq-marca'],['inv','.eq-inv'],['serie','.eq-serie']].forEach(([k,sel]) => {
      const inp = card.querySelector(sel);
      o[k] = inp.value.trim();
      if (!o[k]) { inp.parentElement.classList.add('invalid'); ok = false; }
    });
    equips.push(o);
  });
  if (!equips.length) { toast('err','Atenção','Adicione ao menos 1 equipamento.'); return null; }
  if (!ok) { toast('err','Campos obrigatórios','Preencha os campos destacados em vermelho.'); return null; }
  return { id:$('fChamado').value.trim(), colaborador:$('fColab').value.trim(), loja:$('fLoja').value.trim().toUpperCase(), tipo:tipoAtual, equipamentos:equips };
}
function checarInv(inp){
  const v = inp.value.trim().toLowerCase(); if (!v) return;
  const outros = [...document.querySelectorAll('#eqWrap .eq-inv')].filter(i => i !== inp && i.value.trim().toLowerCase() === v);
  if (outros.length) { inp.parentElement.classList.add('invalid'); toast('warn','Inventário repetido','Este inventário já está em outro item do formulário.'); return; }
  const dup = termos.find(t => t.idTermo !== $('editId').value && t.equipamentos.some(e => String(e.inv).trim().toLowerCase() === v));
  if (dup) toast('warn','Inventário já registrado', `Consta no chamado #${dup.id}, por ${dup.tecnico || '—'} em ${dh(dup.criadoEm)}.`);
}
function checarChamado(){
  const v = $('fChamado').value.trim(); if (!v) return;
  const n = termos.filter(t => t.id === v && t.idTermo !== $('editId').value).length;
  if (n) toast('info','Chamado já usado', `${n} termo(s) já existem para #${v}.`);
}
async function salvar(ev){
  ev.preventDefault();
  const dados = coletar(); if (!dados) return;
  const idTermo = $('editId').value;
  const btn = $('btnSalvar'), orig = $('salvarText').innerHTML;
  btn.disabled = true; $('salvarText').innerHTML = '<span class="spin"></span> Salvando…';
  try {
    const r = idTermo
      ? await api('termoAtualizar', { login: usuario.login, idTermo, ...dados })
      : await api('termoSalvar', { login: usuario.login, ...dados });
    if (!r.success) { toast('err','Não foi possível salvar', r.message); return; }
    if (idTermo) {
      const i = termos.findIndex(t => t.idTermo === idTermo);
      if (i > -1) termos[i] = r.termo;
      toast('ok','Termo atualizado','Chamado #' + r.termo.id + ' salvo.');
      preencherTecnicos(); renderPainel(); irHistorico();
    } else {
      termos.unshift(r.termo);
      toast('ok','Termo registrado', `#${r.termo.id} gerado por ${r.termo.tecnico}.`);
      preencherTecnicos(); renderPainel(); irPainel();
      imprimirTermo(r.termo);
    }
  } catch (e) { toast('err','Falha ao salvar', e.message); }
  finally { btn.disabled = false; $('salvarText').innerHTML = orig; }
}

/* ─────────── HISTÓRICO ─────────── */
const VISTAS = [
  { id:'todos', rot:'Todos', ic:'fa-layer-group' },
  { id:'meus', rot:'Gerados por mim', ic:'fa-user-check' },
  { id:'hoje', rot:'Hoje', ic:'fa-calendar-day' },
  { id:'voke', rot:'Voke', ic:'fa-desktop' },
  { id:'imv', rot:'IMV', ic:'fa-building' },
  { id:'legado', rot:'Legado migrado', ic:'fa-box-archive' }
];
function renderChips(){ $('chips').innerHTML = VISTAS.map(v => `<button class="chip ${vistaAtual===v.id?'on':''}" onclick="aplicarVista('${v.id}')"><i class="fa-solid ${v.ic}"></i> ${v.rot}</button>`).join(''); }
function aplicarVista(id){ vistaAtual = id; renderChips(); $('fTipo').value = (id==='voke'||id==='imv') ? id : ''; renderTabela(); }
function preencherTecnicos(){
  const sel = $('fTec'), atual = sel.value;
  const nomes = [...new Set(termos.map(t=>t.tecnico).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  sel.innerHTML = '<option value="">Todos os técnicos</option>' + nomes.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
  sel.value = nomes.includes(atual) ? atual : '';
}
function filtrar(){
  const q = norm($('fBusca').value.trim());
  const tipo = $('fTipo').value, tec = $('fTec').value, de = $('fDe').value, ate = $('fAte').value;
  const hoje = diaLocal(new Date().toISOString());
  let lista = termos.filter(t => {
    if (vistaAtual==='meus' && t.loginTecnico !== usuario.login) return false;
    if (vistaAtual==='hoje' && diaLocal(t.criadoEm) !== hoje) return false;
    if (vistaAtual==='legado' && t.origem !== 'MIGRADO') return false;
    if (vistaAtual==='voke' && t.tipo !== 'voke') return false;
    if (vistaAtual==='imv' && t.tipo !== 'imv') return false;
    if (tipo && t.tipo !== tipo) return false;
    if (tec && t.tecnico !== tec) return false;
    const d = diaLocal(t.criadoEm);
    if (de && d < de) return false;
    if (ate && d > ate) return false;
    if (q) {
      const alvo = norm([t.id,t.colaborador,t.loja,t.tecnico,t.loginTecnico,t.idTermo,
        ...t.equipamentos.flatMap(e=>[e.desc,e.marca,e.inv,e.serie])].join(' '));
      if (!alvo.includes(q)) return false;
    }
    return true;
  });
  lista.sort((a,b) => {
    let x=a[sortCampo], y=b[sortCampo];
    if (sortCampo==='id'){ const nx=+x, ny=+y; if(!isNaN(nx)&&!isNaN(ny)){x=nx;y=ny;} }
    x = typeof x==='number'?x:norm(x); y = typeof y==='number'?y:norm(y);
    return (x<y?-1:x>y?1:0)*sortDir;
  });
  return lista;
}
function ordenarPor(campo){
  if (sortCampo === campo) sortDir *= -1; else { sortCampo = campo; sortDir = campo==='criadoEm' ? -1 : 1; }
  document.querySelectorAll('.tbl thead th').forEach(th => {
    const on = th.dataset.sort === campo;
    th.classList.toggle('sorted', on);
    const i = th.querySelector('i');
    if (i) i.className = 'fa-solid ' + (on ? (sortDir===1?'fa-sort-up':'fa-sort-down') : 'fa-sort');
  });
  renderTabela();
}
function limparFiltros(){ $('fBusca').value=''; $('fTipo').value=''; $('fTec').value=''; $('fDe').value=''; $('fAte').value=''; vistaAtual='todos'; renderChips(); renderTabela(); }
function renderTabela(){
  const lista = filtrar();
  $('histCount').textContent = lista.length + ' registro(s)';
  const tb = $('tbHist');
  if (!lista.length) { tb.innerHTML = '<tr><td colspan="9"><p class="empty"><i class="fa-solid fa-magnifying-glass"></i>Nenhum termo encontrado.</p></td></tr>'; atualizarBulk(); return; }
  tb.innerHTML = lista.map(t => {
    const ger = podeGerir(t), sel = selecionados.has(t.idTermo);
    return `<tr class="${sel?'sel':''}">
      <td><input type="checkbox" ${sel?'checked':''} onchange="marcar('${esc(t.idTermo)}',this.checked)"></td>
      <td class="mono">#${esc(t.id)}</td>
      <td>${esc(t.colaborador)}</td>
      <td><b>${esc(t.loja)}</b></td>
      <td><span class="tag ${t.tipo==='imv'?'t-imv':'t-voke'}">${esc(t.tipo.toUpperCase())}</span>${t.origem==='MIGRADO'?' <span class="tag t-mig">LEGADO</span>':''}</td>
      <td>${t.equipamentos.map(e=>`<span class="chip-inv">${esc(e.inv)}</span>`).join('')}</td>
      <td><b>${esc(t.tecnico||'—')}</b><br><small style="color:var(--txt-3);font-size:10.5px">${esc(t.loginTecnico||'')}</small></td>
      <td style="white-space:nowrap">${dh(t.criadoEm)}${t.atualizadoEm?`<span class="edited" title="Editado em ${dh(t.atualizadoEm)}"><i class="fa-solid fa-pen"></i> editado</span>`:''}</td>
      <td><div class="acoes">
        <button class="ib ib-v" title="Detalhes" onclick="abrirDrawer('${esc(t.idTermo)}')"><i class="fa-solid fa-eye"></i></button>
        <button class="ib ib-p" title="Imprimir" onclick="imprimirPorId('${esc(t.idTermo)}')"><i class="fa-solid fa-print"></i></button>
        ${ger?`<button class="ib ib-e" title="Editar" onclick="abrirForm('${esc(t.tipo)}','${esc(t.idTermo)}')"><i class="fa-solid fa-pen"></i></button>
        <button class="ib ib-x" title="Excluir" onclick="excluirUm('${esc(t.idTermo)}')"><i class="fa-solid fa-trash-can"></i></button>`:''}
      </div></td>
    </tr>`;
  }).join('');
  atualizarBulk();
}
function marcar(id,on){ on ? selecionados.add(id) : selecionados.delete(id); renderTabela(); }
function marcarTodos(on){ selecionados.clear(); if (on) filtrar().forEach(t => { if (podeGerir(t)) selecionados.add(t.idTermo); }); renderTabela(); }
function limparSelecao(){ selecionados.clear(); $('chkAll').checked=false; renderTabela(); }
function atualizarBulk(){
  const n = selecionados.size;
  $('bulkBar').hidden = n === 0; $('bulkCount').textContent = n;
  const vis = filtrar().filter(podeGerir);
  $('chkAll').checked = vis.length > 0 && vis.every(t => selecionados.has(t.idTermo));
}

/* ─────────── EXCLUIR + UNDO ─────────── */
async function excluirUm(id){ await excluirLote([id]); }
async function excluirSelecionados(){ await excluirLote([...selecionados]); }
async function excluirLote(ids){
  ids = ids.filter(id => { const t = achar(id); return t && podeGerir(t); });
  if (!ids.length) { toast('warn','Sem permissão','Você só pode excluir termos que gerou.'); return; }
  try {
    const r = await api('termoExcluir', { login: usuario.login, ids });
    if (!r.success) { toast('err','Erro', r.message); return; }
    const removidos = r.removidos || ids.map(achar).filter(Boolean);
    termos = termos.filter(t => !ids.includes(t.idTermo));
    ids.forEach(i => selecionados.delete(i));
    fecharDrawer(); renderPainel(); renderTabela(); mostrarUndo(removidos);
  } catch (e) { toast('err','Falha ao excluir', e.message); }
}
function mostrarUndo(rem){
  if (!rem.length) return;
  lixeira = rem;
  $('undoTxt').textContent = rem.length === 1 ? `Termo #${rem[0].id} excluído.` : `${rem.length} termos excluídos.`;
  $('undoBar').hidden = false;
  clearTimeout(undoTimer); undoTimer = setTimeout(esconderUndo, 12000);
}
function esconderUndo(){ $('undoBar').hidden = true; lixeira = null; clearTimeout(undoTimer); }
async function desfazerExclusao(){
  if (!lixeira) return;
  const lote = lixeira; esconderUndo();
  try {
    const r = await api('termoRestaurar', { login: usuario.login, termos: lote });
    if (!r.success) { toast('err','Não foi possível desfazer', r.message); return; }
    (r.termos || []).forEach(t => termos.push(t));
    termos.sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
    renderPainel(); renderTabela();
    toast('ok','Restaurado', lote.length + ' termo(s) de volta na base.');
  } catch (e) { toast('err','Falha ao restaurar', e.message); }
}

/* ─────────── DRAWER ─────────── */
function abrirDrawer(id){
  const t = achar(id);
  if (!t) { toast('err','Erro','Termo não encontrado.'); return; }
  const ger = podeGerir(t);
  $('drBody').innerHTML = `
    <div class="dr-title"><h4>Chamado #${esc(t.id)}</h4>
      <div><span class="tag ${t.tipo==='imv'?'t-imv':'t-voke'}">${esc(t.tipo.toUpperCase())}</span>${t.origem==='MIGRADO'?' <span class="tag t-mig">LEGADO</span>':''}</div></div>
    <div class="dr-grid">
      <div><div class="k">Colaborador</div><div class="v">${esc(t.colaborador)}</div></div>
      <div><div class="k">Loja</div><div class="v">${esc(t.loja)}</div></div>
    </div>
    <div class="audit">
      <div><i class="fa-solid fa-user-plus"></i> <b>Gerado por:</b> ${esc(t.tecnico||'—')} ${t.loginTecnico?`<span style="color:var(--txt-3)">(${esc(t.loginTecnico)})</span>`:''}</div>
      <div><i class="fa-solid fa-calendar-plus"></i> <b>Criado em:</b> ${dh(t.criadoEm)}</div>
      ${t.atualizadoEm?`<div><i class="fa-solid fa-pen"></i> <b>Última edição:</b> ${dh(t.atualizadoEm)}${t.editadoPor?' por '+esc(t.editadoPor):''}</div>`:''}
      <div class="id"><i class="fa-solid fa-fingerprint"></i> ${esc(t.idTermo)}</div>
    </div>
    <div style="font-size:9.5px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;color:var(--txt-3);margin-bottom:6px">Equipamentos (${t.equipamentos.length})</div>
    <table class="dr-eq"><thead><tr><th>#</th><th>Descrição</th><th>Marca</th><th>Inventário</th><th>Série</th></tr></thead>
      <tbody>${t.equipamentos.map((e,i)=>`<tr><td style="color:var(--txt-3)">${i+1}</td><td><b>${esc(e.desc)}</b></td><td>${esc(e.marca)}</td><td class="mono">${esc(e.inv)}</td><td class="mono">${esc(e.serie)}</td></tr>`).join('')}</tbody></table>`;
  $('drPrint').onclick = () => imprimirTermo(t);
  $('drView').onclick = () => visualizarTermo(t);
  $('drEdit').hidden = !ger; $('drExc').hidden = !ger;
  $('drEdit').onclick = () => { fecharDrawer(); abrirForm(t.tipo, t.idTermo); };
  $('drExc').onclick = () => excluirUm(t.idTermo);
  $('drawer').classList.add('on'); $('scrim').classList.add('on'); $('drawer').setAttribute('aria-hidden','false');
}
function fecharDrawer(){ $('drawer').classList.remove('on'); $('scrim').classList.remove('on'); $('drawer').setAttribute('aria-hidden','true'); }

/* ─────────── IMPRESSÃO ─────────── */
function imprimirPorId(id){ const t = achar(id); if (t) imprimirTermo(t); }

/* ─────────── ARQUIVOS ─────────── */
async function verificarModelos(){
  const v = await window.TermosModelos.resolver('voke');
  const i = await window.TermosModelos.resolver('imv');
  $('bannerModelo').hidden = !!(v && i);
}
async function renderArquivos(){
  $('logoStatus').innerHTML = logoLocal()
    ? '<span class="st-ok">enviada pelo painel</span>'
    : (logoResolvida ? '<span class="st-ok">' + esc(logoResolvida) + '</span>' : '<span class="st-bad">não encontrada — usando ícone provisório</span>');
  for (const tipo of ['voke','imv']) {
    const el = $(tipo + 'Status');
    el.textContent = 'procurando…';
    const r = await window.TermosModelos.resolver(tipo);
    el.innerHTML = r
      ? `<span class="st-ok">${r.origem === 'local' ? 'enviado pelo painel' : esc(r.url)}</span>`
      : '<span class="st-bad">não encontrado</span>';
  }
}
function enviarLogo(input){
  const f = input.files && input.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { localStorage.setItem(KEY_LOGO, rd.result); } catch(e){ toast('err','Arquivo grande','Use uma imagem menor que 1 MB.'); return; }
    aplicarLogo(rd.result); renderArquivos();
    toast('ok','Logo aplicada','A imagem da TI já aparece no login, no topo e no favicon.');
  };
  rd.readAsDataURL(f); input.value = '';
}
function limparLogo(){ try { localStorage.removeItem(KEY_LOGO); } catch(e){} resolverLogo().then(renderArquivos); toast('info','Logo automática','Voltou a procurar o arquivo no servidor.'); }

function enviarModelo(tipo, input){
  const f = input.files && input.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    const r = window.TermosModelos.salvar(tipo, String(rd.result));
    if (!r.ok) { toast('err','Arquivo inválido', r.message); return; }
    toast('ok','Modelo carregado', (tipo==='imv'?'IMV':'Voke') + ' pronto para imprimir (' + Math.round(r.bytes/1024) + ' KB).');
    renderArquivos(); verificarModelos();
  };
  rd.readAsText(f, 'utf-8'); input.value = '';
}
function limparModelo(tipo){ window.TermosModelos.limpar(tipo); renderArquivos(); verificarModelos(); toast('info','Modelo removido','Voltou a procurar o arquivo no servidor.'); }

function verExemplo(tipo){
  visualizarTermo({
    idTermo:'EXEMPLO', id:'998059', colaborador:'COLABORADOR DE EXEMPLO', loja:'GPM', tipo,
    tecnico: usuario ? usuario.nome + ' ' + usuario.sobrenome : 'DTI', loginTecnico:'',
    criadoEm:new Date().toISOString(), atualizadoEm:'', editadoPor:'', origem:'SISTEMA',
    equipamentos:[
      { desc:'NOTEBOOK LENOVO THINKPAD E14 GEN 6', marca:'LENOVO', inv:'046428', serie:'PE0FDJYV' },
      { desc:'MONITOR LENOVO THINKVISION 23,8"', marca:'LENOVO', inv:'046418', serie:'VAG69387' },
      { desc:'DESKTOP LENOVO M75s GEN 2', marca:'LENOVO', inv:'046506', serie:'PE0BF32L' },
      { desc:'MONITOR DELL P2222H 22"', marca:'DELL', inv:'036480', serie:'39T-0C8L-A01' }
    ]
  });
}

async function diagnosticarArquivos(){
  const box = $('arqDiag');
  box.innerHTML = '<p class="empty"><i class="fa-solid fa-spinner fa-spin"></i>Testando caminhos…</p>';
  const linhas = [];
  linhas.push(`<div class="ln"><span class="tp">LOGO</span><span class="u">${logoLocal() ? 'enviada pelo painel' : esc(logoResolvida || 'nenhum caminho respondeu')}</span><span class="r ${logoResolvida||logoLocal()?'ok':'bad'}">${logoResolvida||logoLocal()?'OK':'FALHOU'}</span></div>`);
  const res = await window.TermosModelos.diagnosticar();
  res.forEach(r => linhas.push(`<div class="ln"><span class="tp">${r.tipo.toUpperCase()}</span><span class="u">${esc(r.url)}</span><span class="r ${r.ok?'ok':'bad'}">${r.ok?'OK':esc(r.info)}</span></div>`));
  box.innerHTML = linhas.join('');
  toast('info','Diagnóstico concluído','Veja abaixo onde cada arquivo foi encontrado.');
}

/* ─────────── CSV ─────────── */
function exportarCSV(){
  const lista = filtrar();
  if (!lista.length) { toast('warn','Nada para exportar','Ajuste os filtros.'); return; }
  const cab = ['Chamado','Colaborador','Loja','Tipo','Equipamentos','Inventarios','Series','Gerado por','Login','Criado em','Editado em','ID Termo'];
  const linhas = lista.map(t => [t.id,t.colaborador,t.loja,t.tipo,
    t.equipamentos.map(e=>e.desc+' ('+e.marca+')').join(' | '),
    t.equipamentos.map(e=>e.inv).join(' | '),
    t.equipamentos.map(e=>e.serie).join(' | '),
    t.tecnico,t.loginTecnico,dh(t.criadoEm),t.atualizadoEm?dh(t.atualizadoEm):'',t.idTermo]);
  const csv = [cab,...linhas].map(l => l.map(c => `"${String(c??'').replace(/"/g,'""')}"`).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff'+csv], { type:'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'termos-dti-' + diaLocal(new Date().toISOString()) + '.csv';
  a.click(); URL.revokeObjectURL(url);
  toast('ok','CSV exportado', lista.length + ' registro(s).');
}

/* ─────────── INIT ─────────── */
document.addEventListener('DOMContentLoaded', () => {
  resolverLogo();
  $('loginForm').addEventListener('submit', fazerLogin);
  $('registerForm').addEventListener('submit', fazerCadastro);
  $('termoForm').addEventListener('submit', salvar);
  $('btnAddEq').addEventListener('click', () => addEq());
  $('fChamado').addEventListener('blur', checarChamado);
  $('eqWrap').addEventListener('click', ev => { const rm = ev.target.closest('[data-rm]'); if (rm) { rm.closest('[data-eq]').remove(); renumerar(); } });
  $('eqWrap').addEventListener('focusout', ev => { if (ev.target.classList.contains('eq-inv')) checarInv(ev.target); });
  document.addEventListener('input', ev => { const f = ev.target.closest('.field'); if (f) f.classList.remove('invalid'); });
  $('fBusca').addEventListener('input', renderTabela);
  ['fTipo','fTec','fDe','fAte'].forEach(id => $(id).addEventListener('change', renderTabela));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { fecharDrawer(); fecharRecuperar(); } });
  renderChips();
  restaurarSessao();
  setInterval(() => { if (usuario) carregarTermos(true); }, 60000);
});
