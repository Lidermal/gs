// ============================================================
//  GERADOR DE TERMOS — DTI Grupo Claudino
//  Backend: mesmo Apps Script / planilha do viagens-gs (aba Termos)
// ============================================================
const API_URL = 'https://script.google.com/macros/s/AKfycbyv6rztF_a5ePHzRhzCMJDawDOHhF-le_3MgvoeMY2WUGjVRQBPmt2cSuV6Mp71MGnpUQ/exec';
const MAX_EQUIP = 4;
const SESSAO_KEY = 'prog_user';
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

let usuario = null;
let termos = [];
let tipoAtual = 'voke';
let detalheAtual = null;

// ---------- UTILITÁRIOS ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');

function fmtDataHoraBR(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return '—';
    return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function chaveDataLocal(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function dataExtenso(iso) {
    const d = iso ? new Date(iso) : new Date();
    if (isNaN(d)) return '____ de ______________ de 20____';
    return `${pad(d.getDate())} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}
function isGestao(nivel) { return nivel === 'Coordenação GS' || nivel === 'Gerência GS'; }
function podeGerenciar(t) { return (t.loginTecnico && t.loginTecnico === usuario.login) || isGestao(usuario.nivel); }
function acharTermo(idTermo) { return termos.find(t => t.idTermo === idTermo); }

// ---------- TOASTS ----------
function toast(tipo, titulo, mensagem) {
    const icones = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
    const el = document.createElement('div');
    el.className = `toast toast-${tipo}`;
    el.innerHTML = `<i class="fa-solid ${icones[tipo]} toast-icon"></i>
        <div class="toast-content"><div class="toast-title">${esc(titulo)}</div><div class="toast-message">${esc(mensagem)}</div></div>
        <button class="toast-close">&times;</button>`;
    el.querySelector('.toast-close').onclick = () => removerToast(el);
    $('toastContainer').appendChild(el);
    setTimeout(() => removerToast(el), 5000);
}
function removerToast(el) {
    if (!el.parentNode) return;
    el.classList.add('hiding');
    setTimeout(() => el.remove(), 300);
}

// ---------- CONFIRMAÇÃO GENÉRICA (Promise) ----------
function confirmDlg({ titulo, mensagem, tipo = 'warning', textoOk = 'Confirmar', textoCancel = 'Cancelar' }) {
    return new Promise(resolve => {
        const icones = { warning: 'fa-triangle-exclamation', danger: 'fa-trash-can', info: 'fa-circle-info' };
        const ov = document.createElement('div');
        ov.className = 'modal-overlay';
        ov.innerHTML = `<div class="modal-confirm">
            <div class="modal-header ${tipo}"><div class="modal-icon"><i class="fa-solid ${icones[tipo]}"></i></div><h3 class="modal-title">${esc(titulo)}</h3></div>
            <div class="modal-body"><p class="modal-message">${mensagem}</p></div>
            <div class="modal-footer">
                <button class="modal-btn modal-btn-cancel" data-r="0">${esc(textoCancel)}</button>
                <button class="modal-btn ${tipo === 'danger' ? 'modal-btn-danger' : 'modal-btn-confirm'}" data-r="1">${esc(textoOk)}</button>
            </div></div>`;
        ov.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { ov.remove(); resolve(b.dataset.r === '1'); });
        document.body.appendChild(ov);
    });
}

// ---------- API ----------
async function api(action, dados = {}) {
    const resp = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // evita preflight CORS no Apps Script
        body: JSON.stringify({ action, ...dados })
    });
    return resp.json();
}

// ---------- SESSÃO ----------
async function restaurarSessao() {
    const salvo = localStorage.getItem(SESSAO_KEY);
    if (!salvo) return;
    try {
        usuario = JSON.parse(salvo);
        const r = await api('getUser', { login: usuario.login });
        if (!r.success) throw new Error();
        usuario = { ...usuario, ...r.user };
        localStorage.setItem(SESSAO_KEY, JSON.stringify(usuario));
        entrarNoApp();
    } catch (e) { logout(true); }
}

function entrarNoApp() {
    $('authView').classList.add('hidden');
    $('globalHeader').classList.remove('hidden');
    $('navUserName').textContent = `${usuario.nome} ${usuario.sobrenome}`;
    $('navUserRole').textContent = usuario.nivel;
    irHome();
    carregarTermos(true);
}

function logout(silencioso) {
    localStorage.removeItem(SESSAO_KEY);
    usuario = null; termos = [];
    $('globalHeader').classList.add('hidden');
    ['homeView', 'formView', 'historyView'].forEach(v => $(v).classList.add('hidden'));
    $('authView').classList.remove('hidden');
    if (!silencioso) toast('info', 'Sessão encerrada', 'Até a próxima!');
}

// ---------- NAVEGAÇÃO ----------
function mostrarView(id) {
    ['homeView', 'formView', 'historyView'].forEach(v => $(v).classList.add('hidden'));
    $(id).classList.remove('hidden');
    window.scrollTo(0, 0);
}
function irHome() { mostrarView('homeView'); renderHome(); }
function irHistorico() { mostrarView('historyView'); renderHistorico(); }

// ---------- DADOS ----------
async function carregarTermos(silencioso) {
    if (!usuario) return;
    try {
        const r = await api('termoListar', { login: usuario.login });
        if (!r.success) { if (!silencioso) toast('error', 'Erro', r.message); return; }
        termos = r.termos || [];
        popularFiltroTecnico();
        renderHome();
        if (!$('historyView').classList.contains('hidden')) renderHistorico();
        if (!silencioso) toast('success', 'Atualizado', `${termos.length} termo(s) carregado(s).`);
    } catch (e) {
        if (!silencioso) toast('error', 'Falha de conexão', 'Não foi possível falar com o servidor.');
    }
}

// ---------- HOME ----------
function renderHome() {
    if (!usuario) return;
    const hoje = chaveDataLocal(new Date().toISOString());
    $('statTotal').textContent = termos.length;
    $('statHoje').textContent = termos.filter(t => chaveDataLocal(t.criadoEm) === hoje).length;
    $('statMeus').textContent = termos.filter(t => t.loginTecnico === usuario.login).length;
    $('statLojas').textContent = new Set(termos.map(t => t.loja)).size;

    const recentes = termos.slice(0, 5);
    $('listaRecentes').innerHTML = recentes.length ? recentes.map(t => `
        <div class="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50">
            <div class="min-w-0">
                <p class="text-sm font-bold text-slate-800 truncate">#${esc(t.id)} — ${esc(t.colaborador)}
                    <span class="badge-tipo ${t.tipo === 'imv' ? 'badge-imv' : 'badge-voke'} ml-1">${t.tipo.toUpperCase()}</span></p>
                <p class="text-[11px] text-slate-500">${esc(t.loja)} • ${esc(t.tecnico)} • ${fmtDataHoraBR(t.criadoEm)}</p>
            </div>
            <div class="flex gap-1.5 shrink-0">
                <button class="btn-icone ver" title="Detalhes" onclick="abrirDetalhe('${esc(t.idTermo)}')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icone imp" title="Imprimir" onclick="imprimirPorId('${esc(t.idTermo)}')"><i class="fa-solid fa-print"></i></button>
            </div>
        </div>`).join('')
        : '<p class="px-5 py-6 text-sm text-slate-400 text-center">Nenhum termo registrado ainda.</p>';
}

// ---------- FORMULÁRIO ----------
function abrirForm(tipo, idTermo) {
    tipoAtual = tipo === 'imv' ? 'imv' : 'voke';
    $('editTermoId').value = idTermo || '';
    $('equipContainer').innerHTML = '';
    $('idChamado').value = ''; $('colaborador').value = ''; $('siglaLoja').value = '';
    document.querySelectorAll('#formView .campo').forEach(c => c.classList.remove('invalid'));

    const badge = $('formBadge');
    badge.textContent = tipoAtual.toUpperCase();
    badge.className = 'badge-tipo ' + (tipoAtual === 'imv' ? 'badge-imv' : 'badge-voke');

    if (idTermo) {
        const t = acharTermo(idTermo);
        if (!t) { toast('error', 'Erro', 'Termo não encontrado.'); return; }
        tipoAtual = t.tipo;
        badge.textContent = tipoAtual.toUpperCase();
        badge.className = 'badge-tipo ' + (tipoAtual === 'imv' ? 'badge-imv' : 'badge-voke');
        $('formTitulo').innerHTML = `<i class="fa-solid fa-pen text-amber-500 mr-2"></i> Editar Termo #${esc(t.id)}`;
        $('btnSalvarTexto').innerHTML = '<i class="fa-solid fa-check mr-2"></i> Salvar Alterações';
        $('idChamado').value = t.id; $('colaborador').value = t.colaborador; $('siglaLoja').value = t.loja;
        t.equipamentos.forEach(e => addEquipamento(e));
    } else {
        $('formTitulo').innerHTML = `<i class="fa-solid fa-file-signature text-blue-600 mr-2"></i> Gerar Termo Comodato — ${tipoAtual === 'imv' ? 'IMV' : 'Voke'}`;
        $('btnSalvarTexto').innerHTML = '<i class="fa-solid fa-print mr-2"></i> Gerar e Imprimir';
        addEquipamento();
    }
    atualizarContador();
    mostrarView('formView');
}

function addEquipamento(dados) {
    const container = $('equipContainer');
    if (container.children.length >= MAX_EQUIP) { toast('warning', 'Limite atingido', `Máximo de ${MAX_EQUIP} equipamentos por termo.`); return; }
    const div = document.createElement('div');
    div.className = 'equip-card fade-in';
    div.setAttribute('data-equip', '');
    div.innerHTML = `
        <div class="flex justify-between items-center mb-3">
            <strong class="titulo-eq">Equipamento #${container.children.length + 1}</strong>
            <span class="btn-remover" data-remove><i class="fa-solid fa-xmark mr-1"></i>Remover</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input type="text" class="campo eq-desc md:col-span-2" placeholder="Descrição do equipamento *" value="${esc(dados?.desc || '')}">
            <input type="text" class="campo eq-marca" placeholder="Fabricante / Marca *" value="${esc(dados?.marca || '')}">
            <input type="text" class="campo eq-inv" placeholder="Inventário T.I *" value="${esc(dados?.inv || '')}">
            <input type="text" class="campo eq-serie md:col-span-2" placeholder="Número de série *" value="${esc(dados?.serie || '')}">
        </div>`;
    container.appendChild(div);
    atualizarContador();
}

function renumerar() {
    document.querySelectorAll('#equipContainer [data-equip]').forEach((card, i) => {
        card.querySelector('.titulo-eq').textContent = `Equipamento #${i + 1}`;
        card.querySelector('[data-remove]').style.display = i === 0 && document.querySelectorAll('#equipContainer [data-equip]').length === 1 ? 'none' : '';
    });
    atualizarContador();
}
function atualizarContador() {
    const n = document.querySelectorAll('#equipContainer [data-equip]').length;
    $('equipCount').textContent = `${n}/${MAX_EQUIP}`;
    $('btnAddEquip').disabled = n >= MAX_EQUIP;
    $('btnAddEquip').classList.toggle('opacity-40', n >= MAX_EQUIP);
    renumerarVisibilidade();
}
function renumerarVisibilidade() {
    const cards = document.querySelectorAll('#equipContainer [data-equip]');
    cards.forEach(c => c.querySelector('[data-remove]').style.display = cards.length === 1 ? 'none' : '');
}

function coletarForm() {
    let ok = true;
    ['idChamado', 'colaborador', 'siglaLoja'].forEach(id => {
        const el = $(id);
        if (!el.value.trim()) { el.classList.add('invalid'); ok = false; }
    });
    const equips = [];
    document.querySelectorAll('#equipContainer [data-equip]').forEach(card => {
        const e = {};
        [['desc', '.eq-desc'], ['marca', '.eq-marca'], ['inv', '.eq-inv'], ['serie', '.eq-serie']].forEach(([k, sel]) => {
            const inp = card.querySelector(sel);
            e[k] = inp.value.trim();
            if (!e[k]) { inp.classList.add('invalid'); ok = false; }
        });
        equips.push(e);
    });
    if (!equips.length) { toast('error', 'Atenção', 'Adicione ao menos 1 equipamento.'); return null; }
    if (!ok) { toast('error', 'Campos obrigatórios', 'Preencha todos os campos destacados em vermelho.'); return null; }
    return {
        id: $('idChamado').value.trim(),
        colaborador: $('colaborador').value.trim(),
        loja: $('siglaLoja').value.trim().toUpperCase(),
        tipo: tipoAtual,
        equipamentos: equips
    };
}

async function salvarTermo(ev) {
    ev.preventDefault();
    const dados = coletarForm();
    if (!dados) return;
    const idTermo = $('editTermoId').value;
    const btn = $('btnSalvarTermo');
    const textoOriginal = $('btnSalvarTexto').innerHTML;
    btn.disabled = true;
    $('btnSalvarTexto').innerHTML = '<span class="loader-small mr-2"></span> Salvando...';
    try {
        const r = idTermo
            ? await api('termoAtualizar', { login: usuario.login, idTermo, ...dados })
            : await api('termoSalvar', { login: usuario.login, ...dados });
        if (!r.success) { toast('error', 'Não foi possível salvar', r.message); return; }
        if (idTermo) {
            const i = termos.findIndex(t => t.idTermo === idTermo);
            if (i !== -1) termos[i] = r.termo;
            toast('success', 'Termo atualizado', `Chamado #${r.termo.id} salvo com sucesso.`);
            irHistorico();
        } else {
            termos.unshift(r.termo);
            toast('success', 'Termo registrado', `Chamado #${r.termo.id} gerado por ${r.termo.tecnico}.`);
            irHome();
            imprimirTermo(r.termo);
        }
        renderHome();
    } catch (e) {
        toast('error', 'Falha de conexão', 'Verifique sua internet e tente novamente.');
    } finally {
        btn.disabled = false;
        $('btnSalvarTexto').innerHTML = textoOriginal;
    }
}

// ---------- DUPLICIDADES ----------
function procurarInv(valor, ignorarIdTermo) {
    const v = String(valor).trim().toLowerCase();
    if (!v) return null;
    for (const t of termos) {
        if (t.idTermo === ignorarIdTermo) continue;
        const e = t.equipamentos.find(x => String(x.inv).trim().toLowerCase() === v);
        if (e) return { termo: t, equip: e };
    }
    return null;
}

function validarInventario(input) {
    const valor = input.value.trim();
    if (!valor) return;
    // duplicado dentro do próprio formulário
    const outros = [...document.querySelectorAll('#equipContainer .eq-inv')].filter(i => i !== input && i.value.trim().toLowerCase() === valor.toLowerCase());
    if (outros.length) {
        input.classList.add('invalid');
        toast('warning', 'Inventário repetido', `O inventário ${valor} já está em outro equipamento deste formulário.`);
        return;
    }
    const dup = procurarInv(valor, $('editTermoId').value);
    if (dup) abrirDupModal(valor, dup.termo);
}

function abrirDupModal(valor, termo) {
    $('dupMsg').innerHTML = `Já existe um termo para o inventário <b>${esc(valor)}</b>, gerado no chamado <b>#${esc(termo.id)}</b> por <b>${esc(termo.tecnico)}</b> em ${fmtDataHoraBR(termo.criadoEm)}.`;
    $('btnDupVer').style.display = termo ? '' : 'none';
    $('btnDupVer').onclick = () => { $('dupModal').style.display = 'none'; abrirDetalhe(termo.idTermo); };
    $('btnDupContinuar').onclick = () => { $('dupModal').style.display = 'none'; };
    $('dupModal').style.display = 'flex';
}

async function checarChamado() {
    const valor = $('idChamado').value.trim();
    if (!valor) return;
    const existentes = termos.filter(t => t.id === valor && t.idTermo !== $('editTermoId').value);
    if (!existentes.length) return;
    const ok = await confirmDlg({
        titulo: 'Chamado já utilizado',
        mensagem: `Já existe(m) <b>${existentes.length}</b> termo(s) para o chamado <b>#${esc(valor)}</b>. Isso é normal quando o chamado entrega vários equipamentos em termos separados. Deseja continuar?`,
        tipo: 'info', textoOk: 'Continuar', textoCancel: 'Limpar campo'
    });
    if (!ok) $('idChamado').value = '';
}

// ---------- HISTÓRICO ----------
function popularFiltroTecnico() {
    const sel = $('filtroTecnico');
    const atual = sel.value;
    const nomes = [...new Set(termos.map(t => t.tecnico).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    sel.innerHTML = '<option value="">Todos os técnicos</option><option value="__meus">Gerados por mim</option>' +
        nomes.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
    sel.value = atual;
}

function filtrarTermos() {
    const q = $('buscaInput').value.trim().toLowerCase();
    const tipo = $('filtroTipo').value;
    const tec = $('filtroTecnico').value;
    const de = $('filtroDe').value;
    const ate = $('filtroAte').value;
    return termos.filter(t => {
        if (tipo && t.tipo !== tipo) return false;
        if (tec === '__meus' && t.loginTecnico !== usuario.login) return false;
        if (tec && tec !== '__meus' && t.tecnico !== tec) return false;
        const dia = chaveDataLocal(t.criadoEm);
        if (de && dia < de) return false;
        if (ate && dia > ate) return false;
        if (q) {
            const alvo = [t.id, t.colaborador, t.loja, t.tecnico, t.loginTecnico, t.idTermo,
                ...t.equipamentos.flatMap(e => [e.desc, e.marca, e.inv, e.serie])].join(' ').toLowerCase();
            if (!alvo.includes(q)) return false;
        }
        return true;
    });
}

function renderHistorico() {
    const lista = filtrarTermos();
    $('histCount').textContent = `${lista.length} registro(s)`;
    const tb = $('tbHist');
    if (!lista.length) {
        tb.innerHTML = '<tr><td colspan="8" class="px-4 py-10 text-center text-slate-400 text-sm"><i class="fa-solid fa-folder-open mr-2"></i>Nenhum termo encontrado com esses filtros.</td></tr>';
        return;
    }
    tb.innerHTML = lista.map(t => {
        const gerenciar = podeGerenciar(t);
        const chips = t.equipamentos.map(e => `<span class="inv-chip">${esc(e.inv)}</span>`).join('');
        const editado = t.atualizadoEm ? `<div class="edit-flag" title="Editado em ${fmtDataHoraBR(t.atualizadoEm)}${t.editadoPor ? ' por ' + esc(t.editadoPor) : ''}"><i class="fa-solid fa-pen mr-0.5"></i>editado</div>` : '';
        return `<tr class="hover:bg-slate-50">
            <td class="px-3 py-2.5 font-mono font-bold text-slate-800">#${esc(t.id)}</td>
            <td class="px-3 py-2.5">${esc(t.colaborador)}</td>
            <td class="px-3 py-2.5 font-bold">${esc(t.loja)}</td>
            <td class="px-3 py-2.5"><span class="badge-tipo ${t.tipo === 'imv' ? 'badge-imv' : 'badge-voke'}">${t.tipo.toUpperCase()}</span>${t.origem === 'MIGRADO' ? ' <span class="badge-tipo badge-mig" title="Importado do sistema antigo">LEGADO</span>' : ''}</td>
            <td class="px-3 py-2.5">${chips}</td>
            <td class="px-3 py-2.5"><span class="font-semibold">${esc(t.tecnico || '—')}</span><div class="text-[10px] text-slate-400 font-mono">${esc(t.loginTecnico || '')}</div></td>
            <td class="px-3 py-2.5 whitespace-nowrap">${fmtDataHoraBR(t.criadoEm)}${editado}</td>
            <td class="px-3 py-2.5 text-center whitespace-nowrap">
                <button class="btn-icone ver" title="Detalhes" data-act="ver" data-id="${esc(t.idTermo)}"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icone imp" title="Imprimir" data-act="imp" data-id="${esc(t.idTermo)}"><i class="fa-solid fa-print"></i></button>
                ${gerenciar ? `<button class="btn-icone edt" title="Editar" data-act="edt" data-id="${esc(t.idTermo)}"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icone exc" title="Excluir" data-act="exc" data-id="${esc(t.idTermo)}"><i class="fa-solid fa-trash-can"></i></button>` : ''}
            </td>
        </tr>`;
    }).join('');
}

async function excluirTermo(idTermo) {
    const t = acharTermo(idTermo);
    if (!t) return;
    const ok = await confirmDlg({
        titulo: 'Excluir termo?',
        mensagem: `O termo do chamado <b>#${esc(t.id)}</b> (${esc(t.colaborador)} — ${esc(t.loja)}) será removido permanentemente da base.`,
        tipo: 'danger', textoOk: 'Excluir', textoCancel: 'Cancelar'
    });
    if (!ok) return;
    try {
        const r = await api('termoExcluir', { login: usuario.login, idTermo });
        if (!r.success) { toast('error', 'Erro', r.message); return; }
        termos = termos.filter(x => x.idTermo !== idTermo);
        fecharDetalhe();
        renderHistorico(); renderHome();
        toast('success', 'Excluído', 'Termo removido da base.');
    } catch (e) { toast('error', 'Falha de conexão', 'Tente novamente.'); }
}

// ---------- DETALHES ----------
function abrirDetalhe(idTermo) {
    const t = acharTermo(idTermo);
    if (!t) { toast('error', 'Erro', 'Termo não encontrado.'); return; }
    detalheAtual = t;
    const linhas = t.equipamentos.map((e, i) => `
        <tr class="border-b border-slate-100">
            <td class="py-2 pr-2 text-slate-400 font-bold">${i + 1}</td>
            <td class="py-2 pr-2 font-semibold">${esc(e.desc)}</td>
            <td class="py-2 pr-2">${esc(e.marca)}</td>
            <td class="py-2 pr-2 font-mono">${esc(e.inv)}</td>
            <td class="py-2 font-mono">${esc(e.serie)}</td>
        </tr>`).join('');
    $('viewBody').innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <h4 class="text-lg font-bold text-slate-800">Chamado #${esc(t.id)}</h4>
            <div><span class="badge-tipo ${t.tipo === 'imv' ? 'badge-imv' : 'badge-voke'}">${t.tipo.toUpperCase()}</span>
            ${t.origem === 'MIGRADO' ? '<span class="badge-tipo badge-mig ml-1">LEGADO</span>' : ''}</div>
        </div>
        <div class="grid grid-cols-2 gap-3 text-sm mb-4">
            <div><p class="text-[10px] font-bold text-slate-400 uppercase">Colaborador</p><p class="font-semibold">${esc(t.colaborador)}</p></div>
            <div><p class="text-[10px] font-bold text-slate-400 uppercase">Loja</p><p class="font-semibold">${esc(t.loja)}</p></div>
        </div>
        <div class="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[12px] space-y-1 mb-4">
            <p><i class="fa-solid fa-user-plus text-emerald-600 mr-1"></i> <b>Gerado por:</b> ${esc(t.tecnico || '—')} ${t.loginTecnico ? `<span class="font-mono text-slate-400">(${esc(t.loginTecnico)})</span>` : ''}</p>
            <p><i class="fa-solid fa-calendar-plus text-blue-600 mr-1"></i> <b>Criado em:</b> ${fmtDataHoraBR(t.criadoEm)}</p>
            ${t.atualizadoEm ? `<p><i class="fa-solid fa-pen text-amber-500 mr-1"></i> <b>Última edição:</b> ${fmtDataHoraBR(t.atualizadoEm)}${t.editadoPor ? ` por <span class="font-mono">${esc(t.editadoPor)}</span>` : ''}</p>` : ''}
            <p class="text-slate-400"><i class="fa-solid fa-fingerprint mr-1"></i> ID interno: <span class="font-mono">${esc(t.idTermo)}</span></p>
        </div>
        <p class="text-[10px] font-bold text-slate-400 uppercase mb-1">Equipamentos (${t.equipamentos.length})</p>
        <table class="w-full text-[12px]">
            <thead><tr class="text-left text-[10px] text-slate-400 uppercase border-b border-slate-200">
                <th class="py-1 pr-2">#</th><th class="py-1 pr-2">Descrição</th><th class="py-1 pr-2">Marca</th><th class="py-1 pr-2">Inventário</th><th class="py-1">Nº Série</th>
            </tr></thead>
            <tbody>${linhas}</tbody>
        </table>`;
    $('btnViewPrint').onclick = () => imprimirTermo(t);
    const podeEdit = podeGerenciar(t);
    $('btnViewEdit').style.display = podeEdit ? '' : 'none';
    $('btnViewEdit').onclick = () => { fecharDetalhe(); abrirForm(t.tipo, t.idTermo); };
    $('viewModal').style.display = 'flex';
}
function fecharDetalhe() { $('viewModal').style.display = 'none'; detalheAtual = null; }

// ---------- IMPRESSÃO ----------
function imprimirPorId(idTermo) { const t = acharTermo(idTermo); if (t) imprimirTermo(t); }

async function imprimirTermo(t) {
    try {
        const arquivo = t.tipo === 'imv' ? 'termo1.html' : 'termo.html';
        const resp = await fetch(arquivo);
        if (!resp.ok) throw new Error();
        let html = await resp.text();
        const linhas = t.equipamentos.map(e =>
            `<tr><td><span class="valor">${esc(e.desc)}</span></td><td><span class="valor">${esc(e.marca)}</span></td><td><span class="valor">${esc(e.inv)}</span></td><td><span class="valor">${esc(e.serie)}</span></td></tr>`
        ).join('');
        html = html
            .replaceAll('{{ID_CHAMADO}}', esc(t.id))
            .replaceAll('{{COLABORADOR}}', esc(t.colaborador))
            .replaceAll('{{LOJA}}', esc(t.loja))
            .replaceAll('{{DATA_EXTENSO}}', dataExtenso(t.criadoEm))
            .replaceAll('{{LINHAS_EQUIPAMENTOS}}', linhas)
            .replaceAll('{{TECNICO}}', esc(t.tecnico || t.loginTecnico || '—'))
            .replaceAll('{{DATA_GERACAO}}', fmtDataHoraBR(t.criadoEm))
            .replaceAll('{{ID_TERMO}}', esc(t.idTermo));
        const win = window.open('', '_blank');
        if (!win) { toast('warning', 'Pop-up bloqueado', 'Libere pop-ups deste site para imprimir o termo.'); return; }
        win.document.write(html);
        win.document.close();
    } catch (e) {
        toast('error', 'Erro na impressão', 'Não foi possível carregar o modelo do termo.');
    }
}

// ---------- EVENTOS / INIT ----------
document.addEventListener('DOMContentLoaded', () => {
    // Login
    $('loginForm').addEventListener('submit', async ev => {
        ev.preventDefault();
        const btn = $('btnLogin');
        btn.disabled = true;
        $('loginText').innerHTML = '<span class="loader-small mr-2"></span> Entrando...';
        $('loginMsg').classList.add('hidden');
        try {
            const r = await api('login', { login: $('loginUser').value.trim().toLowerCase(), senha: $('loginSenha').value });
            if (!r.success) {
                $('loginMsg').textContent = r.message || 'Credenciais incorretas.';
                $('loginMsg').className = 'text-center text-sm font-medium mt-3 text-red-600';
                return;
            }
            usuario = r.user;
            localStorage.setItem(SESSAO_KEY, JSON.stringify(usuario));
            $('loginSenha').value = '';
            toast('success', `Bem-vindo, ${usuario.nome}!`, 'Gerador de Termos pronto para uso.');
            entrarNoApp();
        } catch (e) {
            $('loginMsg').textContent = 'Falha de conexão com o servidor.';
            $('loginMsg').className = 'text-center text-sm font-medium mt-3 text-red-600';
        } finally {
            btn.disabled = false;
            $('loginText').innerHTML = 'Acessar <i class="fa-solid fa-arrow-right-to-bracket ml-2"></i>';
        }
    });

    // Formulário
    $('termoForm').addEventListener('submit', salvarTermo);
    $('btnAddEquip').addEventListener('click', () => addEquipamento());
    $('idChamado').addEventListener('blur', checarChamado);
    $('equipContainer').addEventListener('click', ev => {
        const rm = ev.target.closest('[data-remove]');
        if (!rm) return;
        rm.closest('[data-equip]').remove();
        renumerar();
    });
    $('equipContainer').addEventListener('focusout', ev => {
        if (ev.target.classList.contains('eq-inv')) validarInventario(ev.target);
    });
    document.addEventListener('input', ev => {
        if (ev.target.classList.contains('campo')) ev.target.classList.remove('invalid');
    });

    // Histórico
    $('buscaInput').addEventListener('input', renderHistorico);
    ['filtroTipo', 'filtroTecnico', 'filtroDe', 'filtroAte'].forEach(id => $(id).addEventListener('change', renderHistorico));
    $('btnLimparFiltros').addEventListener('click', () => {
        $('buscaInput').value = ''; $('filtroTipo').value = ''; $('filtroTecnico').value = '';
        $('filtroDe').value = ''; $('filtroAte').value = '';
        renderHistorico();
    });
    $('tbHist').addEventListener('click', ev => {
        const b = ev.target.closest('[data-act]');
        if (!b) return;
        const { act, id } = b.dataset;
        if (act === 'ver') abrirDetalhe(id);
        if (act === 'imp') imprimirPorId(id);
        if (act === 'edt') { const t = acharTermo(id); if (t) abrirForm(t.tipo, id); }
        if (act === 'exc') excluirTermo(id);
    });

    // Fechar modais clicando fora
    ['viewModal', 'dupModal'].forEach(id => $(id).addEventListener('click', ev => {
        if (ev.target === $(id)) $(id).style.display = 'none';
    }));

    // Sessão + sincronização "ao vivo"
    restaurarSessao();
    setInterval(() => { if (usuario) carregarTermos(true); }, 60000);
});
