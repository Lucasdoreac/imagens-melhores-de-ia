import { completarCaminhos, cenaInicial as cenaIni0, cenaParaSVG, sanitizarSVG, validarCena, svgParaPNG, sha256, zip, esc } from './cena.js';
const cenaInicial = () => completarCaminhos(cenaIni0());
const $ = s => document.querySelector(s);
const LS = 'estudio-imagens-melhores-v1';
const E = { cena: null, sel: null, hist: [], fut: [], checkpoints: [], versoes: [], jobs: [], backend: { url: '', estado: 'backend não conectado', info: null } };
const H = location.hostname;
window.__estudio = E; // usado só nos testes automatizados

// ---------- utilitários ----------
const aviso = t => { $('#aviso').textContent = ''; setTimeout(() => { $('#aviso').textContent = t; }, 30); };
const baixar = (blob, nome) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const agora = () => new Date().toISOString();
const clone = o => JSON.parse(JSON.stringify(o));
const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
const obj = id => E.cena.objetos.find(o => o.id === id);
const hexOk = c => /^#[0-9a-fA-F]{6}$/.test(c);

// ---------- persistência (cena em localStorage; imagens em IndexedDB) ----------
const imgMem = new Map(), imgMemOnly = new Set();
const idsProvaCanonica = new Set(['v-prova-v1', 'v-prova-v2', 'v-prova-gen']);
const avisoPersistencia = id => !imgMemOnly.has(id) ? '' : idsProvaCanonica.has(id)
  ? ' Disponível só nesta sessão; após recarregar, a prova original poderá ser reidratada e verificada novamente.'
  : ' Disponível só nesta sessão; após recarregar, esta imagem importada ficará indisponível porque não há fonte canônica local para reidratá-la.';
const erroIDB = (req, etapa) => {
  let err = null;
  try { err = req?.error || null; } catch { /* request.error pode lançar antes de concluir */ }
  return err || new Error(`IndexedDB indisponível (${etapa}).`);
};
const idb = () => new Promise((ok, no) => {
  let r, settled = false;
  const falhou = err => { if (settled) return; settled = true; no(err || new Error('IndexedDB indisponível (abertura).')); };
  try { r = indexedDB.open('estudio-imagens-melhores', 1); }
  catch (er) { falhou(er); return; }
  r.onupgradeneeded = () => {
    try { if (!r.result.objectStoreNames.contains('imgs')) r.result.createObjectStore('imgs'); }
    catch (er) { try { r.transaction?.abort(); } catch {} }
  };
  r.onsuccess = () => {
    if (settled) { try { r.result.close(); } catch {} return; }
    settled = true; ok(r.result);
  };
  r.onerror = () => { if (!settled) falhou(erroIDB(r, 'abertura')); };
  r.onblocked = () => falhou(new Error('A abertura do IndexedDB foi bloqueada por outra conexão.'));
});
const idbPut = async (k, blob) => {
  imgMem.set(k, blob);
  let d;
  try { d = await idb(); } catch { imgMemOnly.add(k); return false; }
  return new Promise(resolve => {
    let t, r, requestOk = false, settled = false;
    const falhou = () => { if (settled) return; settled = true; imgMemOnly.add(k); try { d.close(); } catch {} resolve(false); };
    try { t = d.transaction('imgs', 'readwrite'); r = t.objectStore('imgs').put(blob, k); }
    catch { falhou(); return; }
    r.onsuccess = () => { requestOk = true; };
    r.onerror = falhou;
    t.oncomplete = () => { if (settled) return; settled = true; imgMem.delete(k); imgMemOnly.delete(k); try { d.close(); } catch {} resolve(requestOk); };
    t.onerror = falhou;
    t.onabort = falhou;
  });
};
const idbGet = async k => {
  if (imgMem.has(k)) return imgMem.get(k);
  let d;
  try { d = await idb(); } catch { return null; }
  return new Promise(resolve => {
    let t, r, value = null, requestOk = false, settled = false;
    const falhou = () => { if (settled) return; settled = true; try { d.close(); } catch {} resolve(null); };
    try { t = d.transaction('imgs', 'readonly'); r = t.objectStore('imgs').get(k); }
    catch { falhou(); return; }
    r.onsuccess = () => { requestOk = true; value = r.result || null; };
    r.onerror = falhou;
    t.onerror = falhou;
    t.onabort = falhou;
    t.oncomplete = () => { if (settled) return; settled = true; try { d.close(); } catch {} resolve(requestOk ? value : null); };
  });
};
function salvar() { try { localStorage.setItem(LS, JSON.stringify({ cena: E.cena, sel: E.sel, checkpoints: E.checkpoints, versoes: E.versoes, jobs: E.jobs, url: E.backend.url })); } catch { aviso('Não foi possível salvar no navegador (espaço cheio?).'); } }
function carregar() { try { const j = JSON.parse(localStorage.getItem(LS) || 'null'); if (j && !validarCena(j.cena)) { Object.assign(E, { cena: j.cena, sel: j.sel, checkpoints: j.checkpoints || [], versoes: j.versoes || [], jobs: j.jobs || [] }); E.backend.url = j.url || ''; return true; } } catch { } return false; }

// ---------- histórico ----------
function snap() { E.hist.push(JSON.stringify(E.cena)); if (E.hist.length > 100) E.hist.shift(); E.fut = []; }
function mutar(fn, msg) { snap(); fn(); tudo(); if (msg) aviso(msg); }
function desfazer() { if (!E.hist.length) return aviso('Nada para desfazer.'); E.fut.push(JSON.stringify(E.cena)); E.cena = JSON.parse(E.hist.pop()); tudo(); aviso('Desfeito.'); }
function refazer() { if (!E.fut.length) return aviso('Nada para refazer.'); E.hist.push(JSON.stringify(E.cena)); E.cena = JSON.parse(E.fut.pop()); tudo(); aviso('Refeito.'); }

// ---------- desenho ----------
function tudo() { if (E.sel && !obj(E.sel)) E.sel = null; const pg = $('#promptGlobal'); if (pg && document.activeElement !== pg) pg.value = E.cena.promptGlobal || ''; prever(); camadas(); props(); paleta(); salvar(); botoesHist(); }
function botoesHist() { $('#desfazer').disabled = !E.hist.length; $('#refazer').disabled = !E.fut.length; }
function prever() {
  const prev = $('#preview'); prev.innerHTML = cenaParaSVG(E.cena, { pre: 'o-' });
  const s = prev.querySelector('svg'); s.removeAttribute('width'); s.removeAttribute('height'); s.setAttribute('aria-hidden', 'true'); s.style.width = '100%'; s.style.height = 'auto'; s.style.display = 'block';
  const o = E.sel && obj(E.sel); const ov = $('#overlay'); ov.setAttribute('viewBox', `0 0 ${E.cena.largura} ${E.cena.altura}`);
  const oy = o && o.tipo === 'texto' ? o.y - o.h : o && o.y; ov.innerHTML = o && o.visivel ? `<rect x="${o.x}" y="${oy}" width="${o.w}" height="${o.h}" fill="none" stroke="${o.travado ? '#B03315' : '#0F5C5C'}" stroke-width="3" stroke-dasharray="${o.travado ? '10 6' : '0'}" vector-effect="non-scaling-stroke"/>${o.travado ? '' : `<rect id="al" x="${o.x + o.w - 8}" y="${oy + o.h - 8}" width="16" height="16" fill="#0F5C5C" style="cursor:nwse-resize"/>`}` : '';
}
function camadas() {
  const ul = $('#camadas'); ul.innerHTML = '';
  [...E.cena.objetos].reverse().forEach(o => {
    const li = document.createElement('li'); if (o.id === E.sel) li.className = 'sel';
    const nm = esc(o.nome || o.id);
    li.innerHTML = `<button type="button" class="nome" data-a="sel" aria-pressed="${o.id === E.sel}">${nm}<span class="id"> ${esc(o.id)}</span></button>` +
      `<button type="button" class="mini" data-a="vis" aria-pressed="${o.visivel}">${o.visivel ? 'Ver' : 'Oculto'}<span class="sr">: visibilidade de ${nm}</span></button>` +
      `<button type="button" class="mini" data-a="trava" aria-pressed="${o.travado}">${o.travado ? 'Travado' : 'Livre'}<span class="sr">: travar região ${nm}</span></button>` +
      `<button type="button" class="mini" data-a="sobe">Frente<span class="sr"> (trazer para a frente): ${nm}</span></button><button type="button" class="mini" data-a="desce">Trás<span class="sr"> (enviar para trás): ${nm}</span></button>`;
    li.dataset.id = o.id; ul.append(li);
  });
}
$('#camadas').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const id = b.closest('li').dataset.id, o = obj(id), a = b.dataset.a;
  if (a === 'sel') { E.sel = id; tudo(); document.querySelector(`#camadas li[data-id="${id}"] .nome`)?.focus(); return; }
  const i = E.cena.objetos.indexOf(o);
  if (a === 'vis') mutar(() => { o.visivel = !o.visivel; }, `${o.nome}: ${o.visivel ? 'oculto' : 'visível'}.`);
  if (a === 'trava') mutar(() => { o.travado = !o.travado; }, `${o.nome}: ${o.travado ? 'livre' : 'travado'}.`);
  if (a === 'sobe' && i < E.cena.objetos.length - 1) mutar(() => { E.cena.objetos.splice(i, 1); E.cena.objetos.splice(i + 1, 0, o); }, `${o.nome} para a frente.`);
  if (a === 'desce' && i > 0) mutar(() => { E.cena.objetos.splice(i, 1); E.cena.objetos.splice(i - 1, 0, o); }, `${o.nome} para trás.`);
  document.querySelector(`#camadas li[data-id="${id}"] [data-a="${a}"]`)?.focus();
});

// ---------- propriedades ----------
function props() {
  const o = E.sel && obj(E.sel), f = $('#props'); f.hidden = !o; $('#sem-sel').hidden = !!o; if (!o) return;
  const t = o.travado; f.querySelector('#p-trava').hidden = !t;
  const set = (n, v) => { const el = f.elements[n]; if (el && document.activeElement !== el) el.value = v; if (el) el.disabled = t && n !== 'prompt' && n !== 'nome'; };
  set('id', o.id); set('nome', o.nome || ''); for (const k of ['x', 'y', 'w', 'h']) set(k, Math.round(o[k] * 100) / 100);
  set('fill', hexOk(o.fill) ? o.fill : '#888888'); set('stroke', hexOk(o.stroke) ? o.stroke : '#192b2a'); set('sw', o.sw || 0); set('prompt', o.prompt || '');
  f.querySelector('#p-texto').hidden = o.tipo !== 'texto'; set('texto', o.texto || ''); set('fs', o.fs || 24);
  f.elements.id.disabled = true;
}
$('#props').addEventListener('change', e => {
  const o = obj(E.sel), n = e.target.name; if (!o || n === 'id') return;
  if (o.travado && n !== 'prompt' && n !== 'nome') return aviso('Objeto travado: destrave para editar.');
  mutar(() => {
    if (['x', 'y'].includes(n)) o[n] = num(e.target.value);
    else if (['w', 'h'].includes(n)) o[n] = Math.max(1, num(e.target.value));
    else if (n === 'fill' || n === 'stroke') o[n] = e.target.value;
    else if (n === 'sw') o.sw = Math.max(0, num(e.target.value));
    else if (n === 'fs') { o.fs = Math.max(4, num(e.target.value)); o.h = o.fs; o.w = (o.texto || '').length * o.fs * .55; }
    else if (n === 'texto') { o.texto = e.target.value.slice(0, 200); o.w = o.texto.length * (o.fs || 24) * .55; }
    else o[n] = e.target.value;
  }, `${o.nome || o.id}: ${n} atualizado.`);
});
$('#props').addEventListener('submit', e => e.preventDefault());
$('#sem-fill').addEventListener('click', () => { const o = obj(E.sel); if (o && !o.travado) mutar(() => { o.fill = 'none'; }, 'Sem preenchimento.'); });

// ---------- seleção e arraste ----------
const wrap = $('#palco');
const ponto = ev => { const ov = $('#overlay'), p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ov.getScreenCTM().inverse()); return p; };
let arrasto = null;
wrap.addEventListener('pointerdown', ev => {
  const alca = ev.target.id === 'al'; const alvo = alca ? obj(E.sel) : (() => { const el = ev.target.closest('#preview [id]'); return el ? obj(el.id.replace(/^o-/, '')) : null; })();
  if (!alvo) { E.sel = null; tudo(); return; }
  if (E.sel !== alvo.id) { E.sel = alvo.id; tudo(); }
  if (alvo.travado) return aviso(`${alvo.nome || alvo.id} está travado e não se move.`);
  const p = ponto(ev); arrasto = { o: alvo, alca, p0: p, x: alvo.x, y: alvo.y, w: alvo.w, h: alvo.h, antes: JSON.stringify(E.cena), mudou: false };
  wrap.setPointerCapture(ev.pointerId); ev.preventDefault();
});
wrap.addEventListener('pointermove', ev => {
  if (!arrasto) return; const p = ponto(ev), dx = p.x - arrasto.p0.x, dy = p.y - arrasto.p0.y, o = arrasto.o;
  if (arrasto.alca) { o.w = Math.max(4, arrasto.w + dx); o.h = Math.max(4, arrasto.h + dy); } else { o.x = arrasto.x + dx; o.y = arrasto.y + dy; }
  arrasto.mudou = true; prever(); props();
});
const fimArrasto = () => { if (!arrasto) return; if (arrasto.mudou) { E.hist.push(arrasto.antes); E.fut = []; for (const k of ['x', 'y', 'w', 'h']) arrasto.o[k] = Math.round(arrasto.o[k] * 100) / 100; } arrasto = null; tudo(); };
wrap.addEventListener('pointerup', fimArrasto); wrap.addEventListener('pointercancel', fimArrasto);
wrap.addEventListener('keydown', ev => {
  const o = E.sel && obj(E.sel); const d = ev.shiftKey ? 10 : 1;
  const m = { ArrowLeft: ['x', -d], ArrowRight: ['x', d], ArrowUp: ['y', -d], ArrowDown: ['y', d] }[ev.key];
  if (!m || !o) return; ev.preventDefault(); if (o.travado) return aviso(`${o.nome || o.id} está travado.`);
  mutar(() => { o[m[0]] += m[1]; });
});
document.addEventListener('keydown', ev => { if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { ev.preventDefault(); ev.shiftKey ? refazer() : desfazer(); } });
$('#desfazer').addEventListener('click', desfazer); $('#refazer').addEventListener('click', refazer);

// ---------- paleta ----------
function paleta() {
  const m = new Map(); for (const o of E.cena.objetos) for (const k of ['fill', 'stroke']) if (hexOk(o[k])) { const c = o[k].toLowerCase(); m.set(c, (m.get(c) || 0) + 1); }
  const ul = $('#paleta'); ul.innerHTML = '';
  for (const [c, n] of m) { const li = document.createElement('li'); li.innerHTML = `<span class="amostra" style="background:${c}" aria-hidden="true"></span><code>${c}</code> <span>${n} usos</span> <label>Trocar em toda a cena <input type="color" value="${c}" data-de="${c}"></label>`; ul.append(li); }
}
$('#paleta').addEventListener('change', e => { const de = e.target.dataset.de; if (!de) return; const para = e.target.value; let n = 0, tr = 0;
  mutar(() => { for (const o of E.cena.objetos) for (const k of ['fill', 'stroke']) if ((o[k] || '').toLowerCase() === de) { if (o.travado) tr++; else { o[k] = para; n++; } } }, `${n} usos trocados de ${de} para ${para}${tr ? `; ${tr} em objetos travados ficaram como estavam` : ''}.`); });

// ---------- abrir, exportar ----------
$('#abrir').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const txt = await f.text();
  if (/\.json$/i.test(f.name)) { let j; try { j = JSON.parse(txt); } catch { return aviso('JSON inválido.'); } const er = validarCena(j.cena || j); if (er) return aviso(er);
    snap(); E.cena = j.cena || j; if (j.checkpoints) E.checkpoints = j.checkpoints; E.sel = null; tudo(); return aviso(`Projeto aberto: ${E.cena.objetos.length} objetos.`); }
  const r = sanitizarSVG(txt); if (r.erro) return aviso('SVG recusado: ' + r.erro);
  snap(); E.cena = r.cena; E.sel = null; tudo(); mostrarRelatorio(r.rel, f.name);
});
function mostrarRelatorio(rel, nome) {
  const rem = Object.entries(rel.removidos).map(([k, v]) => `${k}: ${v}`).join('; ') || 'nada removido';
  $('#relatorio').textContent = `${nome}: SVG sanitizado e aberto como cena nova (${E.cena.objetos.length} objetos). Removido: ${rem}. Ignorados: ${rel.ignorados}. ${rel.avisos.slice(0, 4).join(' ')}`; aviso('SVG sanitizado e aberto.');
}
const svgFinal = () => cenaParaSVG(E.cena);
$('#exp-svg').addEventListener('click', () => baixar(new Blob([svgFinal()], { type: 'image/svg+xml' }), 'cena.svg'));
$('#exp-json').addEventListener('click', () => baixar(new Blob([JSON.stringify({ cena: E.cena, checkpoints: E.checkpoints, versoes: E.versoes.map(({ ...v }) => v) }, null, 1)], { type: 'application/json' }), 'projeto.json'));
$('#exp-png').addEventListener('click', async () => { const { blob } = await svgParaPNG(svgFinal(), E.cena.largura, E.cena.altura); baixar(blob, 'cena.png'); });
$('#nova').addEventListener('click', () => mutar(() => { E.cena = cenaInicial(); E.sel = null; }, 'Cena de exemplo restaurada. Desfazer traz a anterior de volta.'));

// ---------- checkpoints ----------
$('#ck-criar').addEventListener('click', async () => { const nome = $('#ck-nome').value.trim() || `Checkpoint ${E.checkpoints.length + 1}`; const svg = svgFinal();
  E.checkpoints.push({ id: 'ck-' + Date.now().toString(36), nome, quando: agora(), cena: clone(E.cena), sha256: await sha256(svg) }); $('#ck-nome').value = ''; versoes(); salvar(); aviso(`Checkpoint criado: ${nome}.`); });

// ---------- versões ----------
async function renderLocal() { const svg = svgFinal(); const { blob } = await svgParaPNG(svg, E.cena.largura, E.cena.altura); return { svg, blob, sha: await sha256(await blob.arrayBuffer()), shaSvg: await sha256(svg) }; }
$('#render-local').addEventListener('click', async () => {
  const r = await renderLocal(); const id = 'v-' + Date.now().toString(36);
  await idbPut(id, r.blob); E.versoes.push({ id, tipo: 'programatica', metodo: 'Renderização local determinística da cena (SVG → PNG no navegador)', quando: agora(), sha256: r.sha, shaFonte: r.shaSvg, largura: E.cena.largura, altura: E.cena.altura, bytes: r.blob.size, meta: { navegador: navigator.userAgent.replace(/.*(Chrome|Firefox|Version)\/(\S+).*/, '$1 $2') } });
  versoes(); salvar(); $('#hash-local').textContent = `PNG local: ${r.sha}`; aviso('PNG gerado a partir da cena atual.' + avisoPersistencia(id)); });
function versoes() {
  const ul = $('#versoes'); ul.innerHTML = '';
  const rot = { programatica: 'Programática (sem modelo)', 'somente-prompt': 'Gerada só por prompt', condicionada: 'Condicionada pela cena', 'svg-importado': 'SVG redesenhado importado' };
  for (const c of E.checkpoints) ul.insertAdjacentHTML('beforeend', `<li data-k="ck" data-id="${esc(c.id)}"><b>Checkpoint:</b> ${esc(c.nome)} <time datetime="${esc(c.quando)}">${esc(c.quando.slice(0, 16).replace('T', ' '))}</time><br><code>cena ${esc(c.sha256.slice(0, 12))}…</code> <button type="button" class="btn2" data-a="restaurar">Restaurar</button></li>`);
  for (const v of E.versoes) ul.insertAdjacentHTML('beforeend', `<li data-k="v" data-id="${esc(v.id)}"><b>${esc(rot[v.tipo] || v.tipo)}</b> ${esc(v.metodo || '')}<br><span>${v.largura}×${v.altura}, ${v.bytes} bytes</span> <code>${esc(v.sha256.slice(0, 12))}…</code>${v.shaFonte ? ` <span>(fonte ${esc(v.shaFonte.slice(0, 8))}…)</span>` : ''}<br><span class="prov">Origem: ${esc(v.meta?.origem || 'neste navegador')}${v.meta?.modelo ? `; modelo declarado: ${esc(v.meta.modelo)} ${esc(v.meta.versaoModelo || '')}` : ''}${v.meta?.seed ? `; seed ${esc(v.meta.seed)}` : ''}${v.meta?.job ? `; job ${esc(v.meta.job.slice(0, 12))}…` : ''}</span>${imgMemOnly.has(v.id) ? `<p class="aviso-idb" role="status">${idsProvaCanonica.has(v.id) ? 'Imagem da prova disponível só nesta sessão; após recarregar, a fonte canônica será conferida e poderá reidratá-la.' : 'Imagem importada disponível só nesta sessão; ficará indisponível após recarregar porque não há fonte canônica para reidratá-la.'}</p>` : ''}<br>${v.tipo === 'svg-importado' ? '<button type="button" class="btn2" data-a="abrir-svg">Abrir como cena nova</button> ' : '<button type="button" class="btn2" data-a="baixar-v">Baixar</button> '}</li>`);
  if (!ul.children.length) ul.innerHTML = '<li>Nenhuma versão ainda.</li>';
  for (const s of [$('#cmp-a'), $('#cmp-b')]) { const at = s.value; s.innerHTML = '<option value="atual">Cena atual (render local, sem salvar)</option>' + E.checkpoints.map(c => `<option value="${esc(c.id)}">Checkpoint: ${esc(c.nome)}</option>`).join('') + E.versoes.filter(v => v.tipo !== 'svg-importado' && v.id !== 'v-prova-v1-generated').map(v => `<option value="${esc(v.id)}">${esc(rot[v.tipo])} ${esc(v.sha256.slice(0, 8))}</option>`).join(''); if ([...s.options].some(o => o.value === at)) s.value = at; }
  if ($('#cmp-b').options.length > 1 && $('#cmp-b').value === $('#cmp-a').value) $('#cmp-b').selectedIndex = $('#cmp-b').options.length - 1;
}
$('#versoes').addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'), id = li.dataset.id;
  if (b.dataset.a === 'restaurar') { const c = E.checkpoints.find(x => x.id === id); mutar(() => { E.cena = clone(c.cena); E.sel = null; }, `Checkpoint restaurado: ${c.nome}.`); }
  if (b.dataset.a === 'baixar-v') { const blob = await idbGet(id); if (blob) baixar(blob, `versao-${id}.png`); else aviso('Imagem desta versão indisponível: o navegador não a manteve no armazenamento local.'); }
  if (b.dataset.a === 'abrir-svg') { const v = E.versoes.find(x => x.id === id); mutar(() => { E.cena = clone(v.cena); E.sel = null; }, 'SVG redesenhado aberto como cena atual. A fonte anterior continua no histórico (desfazer).'); } });

// ---------- importar resultado externo ----------
$('#form-import').addEventListener('submit', async e => { e.preventDefault(); const f = e.target; const arq = f.arquivo.files[0]; if (!arq) return aviso('Escolha o arquivo do resultado.');
  const tipo = f.tipo.value, meta = { origem: f.origem.value.trim() || 'importado manualmente', modelo: f.modelo.value.trim(), versaoModelo: f.versaoModelo.value.trim(), seed: f.seed.value.trim(), parametros: f.parametros.value.trim(), job: f.job.value || '', declarado: true };
  if (tipo === 'svg-importado') { const r = sanitizarSVG(await arq.text()); if (r.erro) return aviso('SVG recusado: ' + r.erro);
    const id = 'v-' + Date.now().toString(36); E.versoes.push({ id, tipo, metodo: 'SVG recebido de fora (não gerado aqui); passou pelo sanitizador', quando: agora(), sha256: await sha256(await arq.arrayBuffer()), largura: r.cena.largura, altura: r.cena.altura, bytes: arq.size, meta, cena: r.cena }); versoes(); salvar(); return aviso(`SVG importado como versão (${r.cena.objetos.length} objetos). Removidos: ${JSON.stringify(r.rel.removidos)}.`); }
  const buf = await arq.arrayBuffer(); let bmp; try { bmp = await createImageBitmap(new Blob([buf], { type: arq.type })); } catch { return aviso('Não consegui ler essa imagem (use PNG, JPG ou WebP).'); }
  const id = 'v-' + Date.now().toString(36); await idbPut(id, new Blob([buf], { type: arq.type }));
  E.versoes.push({ id, tipo, metodo: tipo === 'programatica' ? 'Imagem programática importada' : 'Resultado importado de um modelo; probabilístico, não é pixel a pixel da cena', quando: agora(), sha256: await sha256(buf), largura: bmp.width, altura: bmp.height, bytes: arq.size, meta });
  versoes(); salvar(); aviso(`Resultado importado e registrado (${bmp.width}×${bmp.height}). Declaração de modelo e parâmetros é sua; não é verificada.` + avisoPersistencia(id)); });

// ---------- prova real (arquivos originais do Dot) ----------
const PROVA = 'estudio/exemplos/prova-svg-first/';
const PROVA_ARQ = [
  ['scene-v1.svg', 'Fonte editável v1', '2fca43361e28aa7c12fc3ff965c8ff5704434929beb136064bd24edf6c6534b8'],
  ['scene-v2.svg', 'Fonte editável v2 (editada por ID)', '705ef410e1f8b58be391c7ed2dd557a4201ad14183d251deb057d63130760d25'],
  ['scene-v1.png', 'Render do SVG v1', 'd32d3de11592bfcd6d1eeba4048a149039832d2660621593e15611e474b24f26'],
  ['scene-v2.png', 'Render do SVG v2 (referência da geração)', 'bc6aa5751a9b51f728a36cf03454be62686ab1e7639fcb6bd912b3c563d09ce1'],
  ['scene-v2-generated.png', 'Resultado gerado por modelo de imagem (importado)', '13f7a0f757691b469963e8150bc802a80ef14fb4e9d967bae6e87ac1959705cc'],
  ['changes.json', 'Edições e regiões travadas declaradas', 'e992a5ee1f3586ec1a47b384aa54837c452769a6663f76cd29d983e6feaa15e4'],
  ['generation-prompt.txt', 'Prompt usado na geração', '7b26623d3f3d47e366ceb8dfb6255e85d9f79fdad729ad754d937b1491f836bf'],
  ['PROOF.md', 'Relato do Dot', '9ba27b25ca2321ec58fd5e93a98142602d05f86ebab959c8f441a40502cb8723']];
$('#prova-abrir').addEventListener('click', async () => {
  const btn = $('#prova-abrir'); btn.disabled = true;
  try {
    const bufs = {}, linhas = []; let tudoOk = true;
    for (const [n, papel, esperado] of PROVA_ARQ) {
      const r = await fetch(PROVA + n); if (!r.ok) throw new Error('Não achei ' + n);
      const b = await r.arrayBuffer(); bufs[n] = b; const h = await sha256(b), ok = h === esperado; tudoOk = tudoOk && ok;
      linhas.push(`<tr><th scope="row">${esc(n)}</th><td>${esc(papel)}</td><td>${b.byteLength}</td><td><code>${esc(h)}</code></td><td>${ok ? 'confere' : '<strong>NÃO confere</strong>'}</td></tr>`);
    }
    $('#prova-tab').innerHTML = linhas.join(''); $('#prova-res').hidden = false;
    if (!tudoOk) return aviso('Algum arquivo da prova não confere com o SHA-256 esperado. Não carreguei.');
    const txt = n => new TextDecoder().decode(bufs[n]);
    const r1 = sanitizarSVG(txt('scene-v1.svg')), r2 = sanitizarSVG(txt('scene-v2.svg'));
    if (r1.erro || r2.erro) return aviso('SVG da prova recusado: ' + (r1.erro || r2.erro));
    const ch = JSON.parse(txt('changes.json')), agora0 = agora();
    const sha1 = await sha256(bufs['scene-v1.svg']), sha2 = await sha256(bufs['scene-v2.svg']);
    // diferenças reais entre as duas cenas lidas
    const m1 = new Map(r1.cena.objetos.map(o => [o.id, o])), campos = ['x', 'y', 'w', 'h', 'fill', 'stroke', 'sw', 'op', 'visivel'];
    const mud = new Map();
    for (const o of r2.cena.objetos) { const a = m1.get(o.id); if (!a) { mud.set(o.regiao || o.id, { ids: 1, campos: new Set(['novo']), trav: o.travado }); continue; }
      const d = campos.filter(c => String(a[c]) !== String(o[c])); if (d.length) { const k = o.regiao && o.id.startsWith(o.grupo + '-') ? o.regiao : o.id, e = mud.get(k) || { ids: 0, campos: new Set(), trav: o.travado }; e.ids++; d.forEach(c => e.campos.add(c)); mud.set(k, e); } }
    $('#prova-dif').innerHTML = [...mud].map(([k, e]) => `<tr><th scope="row"><code>${esc(k)}</code></th><td>${e.ids} objeto(s): ${esc([...e.campos].join(', '))}</td><td>${e.trav ? 'sim' : 'não'}</td></tr>`).join('') || '<tr><td colspan="3">Nenhuma diferença.</td></tr>';
    const travDecl = (ch.locked || ch.travados || []).join(', ') || 'infrastructure, monitor';
    const quebrou = [...mud].filter(([, e]) => e.trav).map(([k]) => k);
    $('#prova-nota').textContent = `Regiões travadas declaradas em changes.json: ${travDecl}. ${quebrou.length ? 'ATENÇÃO: mudou algo travado: ' + quebrou.join(', ') + '.' : 'Nenhum objeto travado mudou entre v1 e v2 nas cenas lidas.'} Não é garantia de pixel a pixel na imagem gerada.`;
    // estado: checkpoints v1 e v2, cena atual = v2
    snap();
    if (!E.checkpoints.some(c => c.sha256 === sha1)) E.checkpoints.push({ id: 'ck-prova-v1', nome: 'Prova real: SVG v1 (Dot)', quando: agora0, cena: clone(r1.cena), sha256: sha1 });
    if (!E.checkpoints.some(c => c.sha256 === sha2)) E.checkpoints.push({ id: 'ck-prova-v2', nome: 'Prova real: SVG v2 (Dot)', quando: agora0, cena: clone(r2.cena), sha256: sha2 });
    E.cena = r2.cena; E.sel = null;
    const addV = async (id, tipo, metodo, nome, meta, shaFonte) => {
      const b = bufs[nome], esperado = PROVA_ARQ.find(a => a[0] === nome)?.[2];
      if (!b || !esperado || typeof Blob !== 'function') throw new Error(`Fonte canônica indisponível ou sem SHA esperado: ${nome}`);
      const sh = await sha256(b);
      if (sh !== esperado) throw new Error(`SHA da fonte canônica não confere: ${nome}`);
      const blob = new Blob([b], { type: 'image/png' });
      if (typeof blob.arrayBuffer !== 'function' || await sha256(await blob.arrayBuffer()) !== esperado) throw new Error(`Blob da fonte canônica não confere: ${nome}`);
      const bmp = await createImageBitmap(blob);
      const existente = E.versoes.find(v => v.id === id);
      await idbPut(id, blob);
      const verificada = { id, tipo, metodo, quando: existente?.quando || agora0, sha256: sh, largura: bmp.width, altura: bmp.height, bytes: b.byteLength, meta: existente?.sha256 === sh ? existente.meta : meta, shaFonte };
      if (existente) Object.assign(existente, verificada);
      else E.versoes.push(verificada);
    };
    await addV('v-prova-v1', 'programatica', 'Render PNG da cena v1 (código, sem modelo)', 'scene-v1.png', { origem: 'Dot; arquivo original da prova real', declarado: true }, sha1);
    await addV('v-prova-v2', 'programatica', 'Render PNG da cena v2 (código, sem modelo)', 'scene-v2.png', { origem: 'Dot; arquivo original da prova real', declarado: true }, sha2);
    await addV('v-prova-gen', 'condicionada', 'Resultado importado de um modelo; probabilístico, não é pixel a pixel da cena', 'scene-v2-generated.png',
      { origem: 'Dot, pelo ChatGPT', modelo: 'modelo de imagem do ChatGPT (nome exato não exposto)', versaoModelo: 'não exposta', seed: 'não exposta', parametros: 'referência: scene-v2.png; prompt: generation-prompt.txt', job: 'prova-real', declarado: true }, sha2);
    tudo(); versoes(); salvar();
    $('#cmp-a').value = 'v-prova-v1'; $('#cmp-b').value = 'v-prova-v2';
    aviso(`Prova real carregada: v2 é a cena atual (${r2.cena.objetos.length} objetos), v1 e v2 são checkpoints, e 3 imagens entraram em Versões. Todos os SHA-256 conferem.` + (imgMemOnly.size ? ' Imagens não persistidas ficam disponíveis só nesta sessão.' : ''));
  } catch (err) { aviso('Falha ao carregar a prova: ' + (err?.message || String(err) || 'erro sem detalhe')); } finally { btn.disabled = false; }
});

// ---------- comparação ----------
async function bitmapDe(ref) {
  const l = E.cena.largura, a = E.cena.altura;
  if (ref === 'atual') { const { canvas } = await svgParaPNG(svgFinal(), l, a); return canvas; }
  const ck = E.checkpoints.find(c => c.id === ref); if (ck) { const { canvas } = await svgParaPNG(cenaParaSVG(ck.cena), ck.cena.largura, ck.cena.altura); return canvas; }
  const blob = await idbGet(ref); if (!blob) throw new Error('A imagem desta versão não está disponível neste navegador.'); return createImageBitmap(blob);
}
function noQuadro(src, l, a) { const c = document.createElement('canvas'); c.width = l; c.height = a; const g = c.getContext('2d'); g.fillStyle = '#888'; g.fillRect(0, 0, l, a); const k = Math.min(l / src.width, a / src.height), w = src.width * k, h = src.height * k; g.drawImage(src, (l - w) / 2, (a - h) / 2, w, h); return { c, esticou: Math.abs(src.width / src.height - l / a) > .01 }; }
$('#comparar').addEventListener('click', async () => {
  try {
    const l = E.cena.largura, a = E.cena.altura; const A = noQuadro(await bitmapDe($('#cmp-a').value), l, a), B = noQuadro(await bitmapDe($('#cmp-b').value), l, a);
    const dA = $('#cv-a'), dB = $('#cv-b'), dD = $('#cv-d'); for (const c of [dA, dB, dD]) { c.width = l; c.height = a; }
    dA.getContext('2d').drawImage(A.c, 0, 0); dB.getContext('2d').drawImage(B.c, 0, 0);
    const ia = A.c.getContext('2d').getImageData(0, 0, l, a), ib = B.c.getContext('2d').getImageData(0, 0, l, a), out = new ImageData(l, a); let soma = 0, difs = 0;
    for (let i = 0; i < ia.data.length; i += 4) { const d = (Math.abs(ia.data[i] - ib.data[i]) + Math.abs(ia.data[i + 1] - ib.data[i + 1]) + Math.abs(ia.data[i + 2] - ib.data[i + 2])) / 3; soma += d; if (d > 24) difs++; const v = Math.min(255, d * 3); out.data[i] = v; out.data[i + 1] = 255 - v; out.data[i + 2] = 40; out.data[i + 3] = 255; }
    dD.getContext('2d').putImageData(out, 0, 0);
    const px = l * a; $('#cmp-res').textContent = `Diferença média: ${(soma / px / 2.55).toFixed(2)}% · pixels com diferença visível: ${(difs / px * 100).toFixed(2)}%. Verde: igual; vermelho: diferente.${A.esticou || B.esticou ? ' Os formatos não batem com a cena: a imagem foi ajustada com margens cinzas, e a diferença perto das margens não vale.' : ''}`; $('#cmp-area').hidden = false;
  } catch (err) { $('#cmp-area').hidden = true; $('#cmp-res').textContent = 'Comparação não concluída: ' + (err?.message || String(err ?? 'Falha desconhecida')); }
});
$('#cmp-op').addEventListener('input', e => { $('#cv-b').style.opacity = e.target.value / 100; });

// ---------- pacote de controle ----------
let ultimoPacote = null;
$('#pacote').addEventListener('click', async () => {
  const L = E.cena.largura, A = E.cena.altura, arqs = []; const png = async (svg) => new Uint8Array(await (await svgParaPNG(svg, L, A)).blob.arrayBuffer());
  const metodo = $('#metodo').value, svg = svgFinal();
  arqs.push({ nome: 'fonte/cena.svg', dados: new TextEncoder().encode(svg) });
  arqs.push({ nome: 'controle/render.png', dados: await png(svg) });
  arqs.push({ nome: 'controle/contornos.png', dados: await png(cenaParaSVG(E.cena, { modo: 'contorno' })) });
  const livres = { ...E.cena, objetos: E.cena.objetos.map(o => ({ ...o, fill: o.travado ? '#000000' : '#ffffff', stroke: 'none', visivel: o.visivel })) };
  arqs.push({ nome: 'mascaras/regioes-editaveis.png', dados: await png(cenaParaSVG({ ...livres, fundo: '#000000' }, { modo: '' })) });
  for (const o of E.cena.objetos) if (o.visivel) arqs.push({ nome: `mascaras/${o.id}.png`, dados: await png(cenaParaSVG(E.cena, { modo: 'mascara', so: o.id })) });
  const aceita = E.backend.info?.aceita || {};
  const par = { seed: aceita.seed && $('#p-seed').value ? +$('#p-seed').value : null, forca: aceita.forca && $('#p-forca').value ? +$('#p-forca').value : null };
  const camadas = Object.fromEntries(E.cena.objetos.filter(o => o.prompt).map(o => [o.id, { prompt: o.prompt, travado: o.travado, visivel: o.visivel }]));
  const job = { formato: 'imagens-melhores-de-ia/job', versao: 1, criado: agora(), metodo, descricao: { 'somente-prompt': 'Gerar só pelo texto (ignora os mapas).', condicionada: 'Gerar condicionado pela estrutura: contornos.png como mapa de bordas (ControlNet canny ou equivalente) e/ou render.png como referência.', referencia: 'Editar a partir de render.png como imagem de referência (modelos de edição por referência).' }[metodo],
    cena: { largura: L, altura: A, objetos: E.cena.objetos.length, sha256Svg: await sha256(svg) }, prompts: { global: E.cena.promptGlobal, camadas }, parametros: par,
    parametrosNota: 'seed e força só são preenchidas se o backend conectado declarar suporte; nenhum modelo garante repetir pixels.',
    arquivos: await Promise.all(arqs.map(async f => ({ nome: f.nome, bytes: f.dados.length, sha256: await sha256(f.dados) }))),
    aviso: 'O resultado de um modelo de imagem é probabilístico: segue a estrutura de forma aproximada, não pixel a pixel.' };
  const jb = new TextEncoder().encode(JSON.stringify(job, null, 1)); arqs.unshift({ nome: 'job.json', dados: jb });
  job.id = (await sha256(jb)).slice(0, 16); ultimoPacote = { job, arqs, zip: zip(arqs) };
  E.jobs.push({ id: job.id, criado: job.criado, metodo, shaSvg: job.cena.sha256Svg }); salvar();
  $('#pacote-lista').innerHTML = arqs.map(f => `<tr><td>${esc(f.nome)}</td><td>${f.dados.length}</td><td><code>${esc((job.arquivos.find(x => x.nome === f.nome)?.sha256 || '—').slice(0, 12))}</code></td></tr>`).join('');
  $('#pacote-res').hidden = false; $('#pacote-id').textContent = job.id; $('#baixar-pacote').disabled = false; $('#enviar-job').disabled = E.backend.estado !== 'conectado'; $('#job-estado').textContent = ''; atualizaJobsSelect(); aviso(`Pacote ${job.id} gerado com ${arqs.length} arquivos.`); });
$('#baixar-pacote').addEventListener('click', () => ultimoPacote && baixar(ultimoPacote.zip, `pacote-controle-${ultimoPacote.job.id}.zip`));
function atualizaJobsSelect() { $('#imp-job').innerHTML = '<option value="">Nenhum (resultado sem pacote)</option>' + E.jobs.map(j => `<option value="${esc(j.id)}">${esc(j.id)} (${esc(j.metodo)})</option>`).join(''); }

// ---------- adaptador (backend do usuário) ----------
const urlOk = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol); } catch { return false; } };
function estadoBackend(t, info) { E.backend.estado = t; E.backend.info = info || null; $('#backend-estado').textContent = t === 'conectado' ? `Backend conectado: ${info.nome} (${info.versao}). ${info.nota || ''}` : 'Backend não conectado.'; $('#enviar-job').disabled = !(t === 'conectado' && ultimoPacote); for (const [id, k] of [['#p-seed', 'seed'], ['#p-forca', 'forca']]) { $(id).disabled = !(info?.aceita?.[k]); } $('#par-nota').textContent = t === 'conectado' ? `Este backend declara: seed ${info.aceita?.seed ? 'sim' : 'não'}, força ${info.aceita?.forca ? 'sim' : 'não'}.` : 'Seed e força só aparecem quando um backend conectado declara suporte.'; }
$('#conectar').addEventListener('click', async () => { const u = $('#backend-url').value.trim().replace(/\/$/, ''); E.backend.url = u; salvar();
  if (!urlOk(u)) { estadoBackend('backend não conectado'); return aviso('Endereço inválido.'); }
  try { const r = await fetch(u + '/saude', { signal: AbortSignal.timeout(4000) }); const info = await r.json(); if (info.formato !== 'imagens-melhores-de-ia/adaptador') throw new Error('formato'); estadoBackend('conectado', info); aviso('Backend conectado.'); }
  catch { estadoBackend('backend não conectado'); aviso('Não consegui falar com o backend nesse endereço.'); } });
$('#enviar-job').addEventListener('click', async () => {
  if (!ultimoPacote) return; const b64 = d => { let s = ''; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(s); };
  const corpo = { job: ultimoPacote.job, arquivos: Object.fromEntries(ultimoPacote.arqs.map(f => [f.nome, b64(f.dados)])) };
  const st = $('#job-estado'); st.textContent = 'Enviando…';
  try { const r = await fetch(E.backend.url + '/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); const j = await r.json(); if (!r.ok) throw new Error(j.erro || r.status);
    let n = 0; const id = j.id; const ciclo = async () => { const s = await (await fetch(`${E.backend.url}/jobs/${id}`)).json(); st.textContent = `Job ${id}: ${s.estado}${s.mensagem ? ' (' + s.mensagem + ')' : ''}`;
      if (s.estado === 'concluido') { const blob = await (await fetch(`${E.backend.url}/jobs/${id}/resultado`)).blob(); const buf = await blob.arrayBuffer(); const bmp = await createImageBitmap(new Blob([buf])); const vid = 'v-' + Date.now().toString(36); await idbPut(vid, new Blob([buf], { type: blob.type }));
        E.versoes.push({ id: vid, tipo: s.tipoResultado || 'condicionada', metodo: 'Resultado entregue pelo backend do usuário; probabilístico', quando: agora(), sha256: await sha256(buf), largura: bmp.width, altura: bmp.height, bytes: buf.byteLength, meta: { origem: 'backend ' + (E.backend.info?.nome || ''), declarado: true, ...(s.metadados || {}), job: ultimoPacote.job.id, jobBackend: id } }); versoes(); salvar(); aviso('Resultado do backend importado como versão nova.' + avisoPersistencia(vid)); return; }
      if (s.estado === 'falhou' || ++n > 900) return; setTimeout(ciclo, 2000); }; ciclo();
  } catch (er) { st.textContent = 'Falha ao enviar: ' + er.message; } });

// ---------- início ----------
function iniciar() {
  if (!carregar()) { E.cena = cenaInicial(); E.sel = 'ponto-incerto'; }
  $('#backend-url').value = E.backend.url; $('#promptGlobal').value = E.cena.promptGlobal || '';
  estadoBackend('backend não conectado'); versoes(); atualizaJobsSelect(); tudo();
}
$('#promptGlobal').addEventListener('change', e => mutar(() => { E.cena.promptGlobal = e.target.value; }, 'Prompt global atualizado.'));
iniciar();
