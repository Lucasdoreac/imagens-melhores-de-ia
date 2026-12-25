// Núcleo do estúdio: cena semântica, sanitização de SVG, render determinístico, hashes e zip. Sem dependências.
export const FONTE = 'Helvetica Neue, Helvetica, Arial, sans-serif';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const COR = /^(#[0-9a-fA-F]{3,8}|none|[a-zA-Z]{3,20}|rgba?\(\s*[\d.\s,%]+\))$/;
const ID = /^[A-Za-z][\w-]{0,40}$/;
const DPATH = /^[MmLlHhVvCcSsQqTtAaZz0-9eE+\-.,\s]*$/;

export function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const n2 = v => Math.round(v * 100) / 100;

// ---------- cena inicial (SVG como fonte editável de controle; ilustrativa, não é arte final) ----------
function nuvem(seed, cx, cy, n, cor, id, nome) {
  const r = mulberry32(seed); let d = '';
  for (let i = 0; i < n; i++) { const u = r() + r() + r() - 1.5, v = r() + r() + r() - 1.5; const x = cx + u * 130, y = cy + v * 100, k = 5 + r() * 4;
    d += `M${n2(x - k)} ${n2(y)}a${n2(k)} ${n2(k)} 0 1 0 ${n2(2 * k)} 0a${n2(k)} ${n2(k)} 0 1 0 ${n2(-2 * k)} 0Z`; }
  return { id, nome, tipo: 'caminho', d, fill: cor, stroke: 'none', sw: 0, prompt: 'pontos sintéticos e irregulares de um grupo; não representam dado real' };
}
export function cenaInicial() {
  const o = []; const add = (x) => o.push(Object.assign({ visivel: true, travado: false, prompt: '', stroke: 'none', sw: 0, rx: 0, op: 1 }, x));
  add({ id: 'parede', nome: 'Parede', tipo: 'retangulo', x: 0, y: 0, w: 1200, h: 560, fill: '#e7ddbd' });
  add({ id: 'zona-servidores', nome: 'Zona dos servidores', tipo: 'retangulo', x: 600, y: 0, w: 600, h: 520, fill: '#afc5b2', prompt: 'sala de servidores ao fundo, separada do posto de trabalho' });
  for (let i = 0; i < 4; i++) { add({ id: `servidor-${i + 1}`, nome: `Servidor ${i + 1}`, tipo: 'retangulo', x: 640 + i * 110, y: 90, w: 90, h: 380, fill: '#192b2a', prompt: 'rack de servidor real, físico, escuro, com pequenas luzes' });
    add({ id: `luz-servidor-${i + 1}`, nome: `Luz do servidor ${i + 1}`, tipo: 'elipse', x: 704 + i * 110, y: 110, w: 18, h: 18, fill: '#e2ad36' }); }
  add({ id: 'cano-agua', nome: 'Cano de água', tipo: 'retangulo', x: 1110, y: 0, w: 50, h: 520, fill: '#227c78', prompt: 'cano grosso de água de resfriamento ao lado dos servidores' });
  add({ id: 'gota', nome: 'Gota de água', tipo: 'caminho', d: 'M1135 535C1135 535 1115 565 1115 580a20 20 0 0 0 40 0C1155 565 1135 535 1135 535Z', fill: '#69a59b', stroke: '#192b2a', sw: 3, prompt: 'gota que lembra o custo de água, sem número' });
  add({ id: 'painel-dados', nome: 'Painel de dados', tipo: 'retangulo', x: 40, y: 40, w: 520, h: 260, fill: '#ffeac3', stroke: '#192b2a', sw: 5, prompt: 'quadro na parede com pontos sintéticos de três cores, sem rótulos' });
  o.push(Object.assign({ visivel: true, travado: false, rx: 0, op: 1 }, nuvem(81, 190, 150, 55, '#227c78', 'pontos-verdes', 'Pontos verdes')));
  o.push(Object.assign({ visivel: true, travado: false, rx: 0, op: 1 }, nuvem(82, 380, 130, 55, '#e2ad36', 'pontos-amarelos', 'Pontos amarelos')));
  o.push(Object.assign({ visivel: true, travado: false, rx: 0, op: 1 }, nuvem(83, 290, 230, 55, '#bb4938', 'pontos-vermelhos', 'Pontos vermelhos')));
  add({ id: 'ponto-incerto', nome: 'Ponto incerto', tipo: 'elipse', x: 454, y: 184, w: 32, h: 32, fill: '#e2ad36', stroke: '#192b2a', sw: 5, prompt: 'um único ponto destacado, caso incerto' });
  add({ id: 'linha-incerteza', nome: 'Linha de incerteza', tipo: 'caminho', d: 'M470 200L640 360', fill: 'none', stroke: '#e2ad36', sw: 5 });
  add({ id: 'mesa', nome: 'Mesa', tipo: 'retangulo', x: 0, y: 640, w: 1200, h: 160, fill: '#227c78', prompt: 'mesa de trabalho em ângulo' });
  add({ id: 'cadeira', nome: 'Cadeira', tipo: 'retangulo', x: 60, y: 470, w: 90, h: 330, fill: '#192b2a', rx: 14 });
  add({ id: 'cabelo', nome: 'Cabelo', tipo: 'elipse', x: 170, y: 270, w: 190, h: 150, fill: '#192b2a' });
  add({ id: 'corpo', nome: 'Corpo da trabalhadora', tipo: 'caminho', d: 'M100 800L130 560Q250 470 400 560L440 800Z', fill: '#bb4938', prompt: 'pessoa real que anota dados, de suéter vermelho, concentrada' });
  add({ id: 'cabeca', nome: 'Cabeça', tipo: 'elipse', x: 180, y: 290, w: 140, h: 170, fill: '#b8754c', prompt: 'rosto de perfil, atento, expressão natural' });
  add({ id: 'braco', nome: 'Braço', tipo: 'caminho', d: 'M390 580L560 560L540 620L380 650Z', fill: '#bb4938' });
  add({ id: 'mao', nome: 'Mão', tipo: 'elipse', x: 520, y: 566, w: 60, h: 48, fill: '#b8754c' });
  add({ id: 'monitor-moldura', nome: 'Moldura do monitor', tipo: 'retangulo', x: 560, y: 300, w: 520, h: 330, fill: '#192b2a', rx: 10 });
  add({ id: 'monitor-tela', nome: 'Tela do monitor', tipo: 'retangulo', x: 580, y: 320, w: 480, h: 290, fill: '#ffeac3', prompt: 'tela com exemplos para revisar, cada um com caixa de marcação' });
  for (let i = 0; i < 3; i++) { add({ id: `cartao-${i + 1}`, nome: `Cartão de exemplo ${i + 1}`, tipo: 'retangulo', x: 600 + i * 155, y: 350, w: 140, h: 170, fill: i < 2 ? '#d9cfb5' : '#e2ad36', stroke: '#192b2a', sw: 3, prompt: i < 2 ? 'exemplo já marcado como certo' : 'exemplo em dúvida, ainda sem marca' });
    add({ id: `caixa-${i + 1}`, nome: `Caixa de marcação ${i + 1}`, tipo: 'retangulo', x: 656 + i * 155, y: 540, w: 28, h: 28, fill: '#ffeac3', stroke: '#192b2a', sw: 3 }); }
  add({ id: 'marca-1', nome: 'Marca 1', tipo: 'caminho', d: 'M660 556L668 564L680 546', fill: 'none', stroke: '#227c78', sw: 5 });
  add({ id: 'marca-2', nome: 'Marca 2', tipo: 'caminho', d: 'M815 556L823 564L835 546', fill: 'none', stroke: '#227c78', sw: 5 });
  add({ id: 'caneca', nome: 'Caneca', tipo: 'retangulo', x: 1060, y: 690, w: 60, h: 70, fill: '#e2ad36', stroke: '#192b2a', sw: 3, rx: 6 });
  add({ id: 'legenda', nome: 'Legenda de texto vetorial', tipo: 'texto', x: 40, y: 770, w: 440, h: 30, texto: 'cena ilustrativa, dados sintéticos', fs: 30, fill: '#ffeac3' });
  return { formato: 'imagens-melhores-de-ia/cena', versao: 1, largura: 1200, altura: 800, fundo: '#f4e5c6', promptGlobal: 'Ilustração editorial de serigrafia: trabalho humano de anotação de dados diante de infraestrutura física (servidores e água de resfriamento). Sem robô, cérebro, mão robótica, texto ou números inventados.', objetos: o };
}

export function bboxCaminho(d) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p); document.body.append(s); let b = null; try { b = p.getBBox(); } catch { } s.remove(); return b; }
export function completarCaminhos(c) { for (const o of c.objetos) if (o.tipo === 'caminho' && !Number.isFinite(o.bw)) { const b = bboxCaminho(o.d) || { x: 0, y: 0, width: 1, height: 1 }; Object.assign(o, { bx: b.x, by: b.y, bw: b.width || 1, bh: b.height || 1, x: b.x, y: b.y, w: b.width || 1, h: b.height || 1 }); } return c; }

// ---------- render ----------
function geom(o) {
  if (o.tipo === 'caminho') return `transform="translate(${n2(o.x)} ${n2(o.y)}) scale(${n2(o.w / (o.bw || 1))} ${n2(o.h / (o.bh || 1))}) translate(${n2(-o.bx)} ${n2(-o.by)})"`;
  return '';
}
export function elementoSVG(o, modo, pre = '') {
  const sw = o.sw || 0, op = o.op ?? 1;
  let fill = o.fill, stroke = o.stroke, w = sw;
  if (modo === 'mascara') { fill = o.fill === 'none' ? 'none' : '#fff'; stroke = (o.stroke !== 'none' && sw) || o.fill === 'none' ? '#fff' : 'none'; w = Math.max(sw, 1); }
  if (modo === 'contorno') { fill = 'none'; stroke = '#fff'; w = 3; }
  const at = `fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${n2(w)}"` + (modo ? '' : (op !== 1 ? ` opacity="${op}"` : ''));
  const ident = `id="${esc(pre + o.id)}"`;
  if (o.tipo === 'retangulo') return `<rect ${ident} x="${n2(o.x)}" y="${n2(o.y)}" width="${n2(o.w)}" height="${n2(o.h)}" rx="${n2(o.rx || 0)}" ${at}/>`;
  if (o.tipo === 'elipse') return `<ellipse ${ident} cx="${n2(o.x + o.w / 2)}" cy="${n2(o.y + o.h / 2)}" rx="${n2(o.w / 2)}" ry="${n2(o.h / 2)}" ${at}/>`;
  if (o.tipo === 'caminho') return `<path ${ident} d="${esc(o.d)}" ${geom(o)} ${at} vector-effect="non-scaling-stroke"/>`;
  if (o.tipo === 'texto') { const t = modo === 'contorno' ? `fill="none" stroke="#fff" stroke-width="1.5"` : modo === 'mascara' ? `fill="#fff"` : `fill="${esc(o.fill)}"`;
    return `<text ${ident} x="${n2(o.x)}" y="${n2(o.y)}" font-family="${FONTE}" font-size="${n2(o.fs)}" font-weight="700" ${t}>${esc(o.texto)}</text>`; }
  return '';
}
export function cenaParaSVG(c, { modo = '', so = null, pre = '' } = {}) {
  const bg = modo ? '#000' : c.fundo;
  let corpo = '';
  for (const o of c.objetos) { if (!o.visivel) continue; if (so && o.id !== so) continue; corpo += elementoSVG(o, modo, pre) + '\n'; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.largura} ${c.altura}" width="${c.largura}" height="${c.altura}"><rect id="${pre}fundo-cena" width="${c.largura}" height="${c.altura}" fill="${esc(bg)}"/>\n${corpo}</svg>\n`;
}
export function bboxObjeto(o) { return { x: o.x, y: o.y, w: o.w, h: o.h }; }

// ---------- hashes, png, zip ----------
export const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export const sha256 = async data => hex(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? new TextEncoder().encode(data) : data));
// toDataURL em vez de toBlob: em abas ocultas o toBlob leva ~1 s por chamada.
export async function svgParaPNG(svg, l, a) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try { const img = new Image(); img.src = url; await img.decode();
    const cv = document.createElement('canvas'); cv.width = l; cv.height = a; const g = cv.getContext('2d'); g.drawImage(img, 0, 0, l, a);
    return { canvas: cv, blob: dataUrlParaBlob(cv.toDataURL('image/png')) }; } finally { URL.revokeObjectURL(url); }
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
export function zip(arquivos) { // [{nome, dados:Uint8Array}] sem compressão, data fixa: bytes reproduzíveis
  const enc = new TextEncoder(), partes = [], central = []; let off = 0;
  const u16 = v => [v & 255, v >> 8 & 255], u32 = v => [v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24];
  for (const f of arquivos) { const nome = enc.encode(f.nome), crc = crc32(f.dados), n = f.dados.length;
    const lh = Uint8Array.from([0x50, 0x4b, 3, 4, 20, 0, 0, 8, 0, 0, 0, 0, 0x21, 0, ...u32(crc), ...u32(n), ...u32(n), ...u16(nome.length), 0, 0]);
    partes.push(lh, nome, f.dados);
    central.push(Uint8Array.from([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 8, 0, 0, 0, 0, 0x21, 0, ...u32(crc), ...u32(n), ...u32(n), ...u16(nome.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(off)]), nome);
    off += lh.length + nome.length + n; }
  const tam = central.reduce((s, p) => s + p.length, 0);
  const fim = Uint8Array.from([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(arquivos.length), ...u16(arquivos.length), ...u32(tam), ...u32(off), 0, 0]);
  return new Blob([...partes, ...central, fim], { type: 'application/zip' });
}

// ---------- sanitização de SVG ----------
const PERMITIDOS = new Set(['svg', 'g', 'a', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path', 'text', 'tspan', 'title', 'desc', 'defs']);
// Sem fetch: a CSP do site só deixa a página falar com o próprio servidor e com o adaptador local.
function dataUrlParaBlob(u) { const [cab, b64] = u.split(','), bin = atob(b64), v = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) v[i] = bin.charCodeAt(i); return new Blob([v], { type: cab.slice(5, cab.indexOf(';')) }); }

export function sanitizarSVG(texto) {
  const rel = { removidos: {}, ignorados: 0, avisos: [] }; const conta = (k) => { rel.removidos[k] = (rel.removidos[k] || 0) + 1; };
  if (typeof texto !== 'string' || texto.length > 2e6) return { erro: 'Arquivo vazio ou maior que 2 MB.', rel };
  if (/<!ENTITY|<!DOCTYPE[^>]*\[/i.test(texto)) return { erro: 'Declarações DOCTYPE com entidades não são aceitas.', rel };
  const doc = new DOMParser().parseFromString(texto, 'image/svg+xml');
  if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg') return { erro: 'Não é um SVG válido.', rel };
  const raiz = doc.documentElement; let l = 1200, a = 800;
  const vb = (raiz.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0) { l = vb[2]; a = vb[3]; }
  else { const w = parseFloat(raiz.getAttribute('width')), h = parseFloat(raiz.getAttribute('height')); if (w > 0 && h > 0) { l = w; a = h; } else rel.avisos.push('Sem viewBox: usei 1200×800.'); }
  if (l > 8000 || a > 8000) return { erro: 'Dimensões acima de 8000 px.', rel };
  const objetos = [], usados = new Set(); let seq = 0, fundo = '#ffffff';
  const cor = (v, pad) => { if (v == null || v === '') return pad; v = String(v).trim(); if (/url\(|javascript:|expression/i.test(v)) { conta('cor com referência'); return '#888888'; } return COR.test(v) ? v : pad; };
  const decl = el => { const r = {}; const s = el.getAttribute('style'); if (s) { if (/url\(|@import|javascript:/i.test(s)) conta('estilo com referência'); for (const p of s.split(';')) { const [k, ...v] = p.split(':'); if (k && v.length && /^(fill|stroke|stroke-width|opacity|font-size)$/.test(k.trim())) r[k.trim()] = v.join(':').trim(); } } return r; };
  const tr = (el, M) => { const t = el.getAttribute('transform'); if (!t) return M; const re = /(translate|scale)\(\s*([-\d.eE]+)(?:[\s,]+([-\d.eE]+))?\s*\)/g; let r = t.replace(re, ''), m, R = [...M];
    if (r.trim()) { rel.avisos.push(`Transformação não suportada ignorada em <${el.localName}> (só translate e scale).`); return M; }
    while ((m = re.exec(t))) { const a = +m[2], b = m[3] === undefined ? (m[1] === 'scale' ? a : 0) : +m[3]; if (m[1] === 'translate') { R[2] += R[0] * a; R[3] += R[1] * b; } else { R[0] *= a; R[1] *= b; } }
    return R; };
  const idDe = (el, tipo) => { let i = el.getAttribute('id'); if (!i || !ID.test(i) || usados.has(i)) { do { i = `${tipo}-${++seq}`; } while (usados.has(i)); } usados.add(i); return i; };
  const num = (el, k, d = 0) => { const v = parseFloat(el.getAttribute(k)); return Number.isFinite(v) ? v : d; };
  const caixa = bboxCaminho;
  const HER = ['fill', 'stroke', 'stroke-width', 'opacity', 'font-size'];
  const visita = (el, off, H = {}) => {
    for (const f of el.children) {
      const tag = f.localName;
      if (!PERMITIDOS.has(tag)) { conta(tag); continue; }
      if (tag === 'title' || tag === 'desc' || tag === 'defs') continue;
      const o2 = tr(f, off);
      const st0 = decl(f), H2 = { ...H }; for (const n of HER) { const v = st0[n] ?? f.getAttribute(n); if (v != null && v !== '') H2[n] = v; }
      if (tag === 'g' || tag === 'svg' || tag === 'a') {
        if (tag === 'a') conta('link (a): endereço removido, conteúdo mantido');
        if (f.getAttribute('data-locked') === 'true') H2.travado = true;
        const gid = f.getAttribute('id'); if (gid && ID.test(gid)) { H2.grupo = gid; if (!H.regiao) H2.regiao = gid; }
        visita(f, o2, H2); continue; }
      if (tag === 'rect' && f.getAttribute('id') === 'fundo-cena') { fundo = cor(f.getAttribute('fill'), '#ffffff'); continue; }
      if (objetos.length >= 400) { rel.avisos.push('Limite de 400 objetos.'); return; }
      const st = decl(f), g = n => st[n] ?? f.getAttribute(n) ?? H[n];
      const base = { visivel: true, travado: f.getAttribute('data-locked') === 'true' || !!H.travado, grupo: H.grupo || '', regiao: H.regiao || '', prompt: '', rx: 0, op: Math.max(0, Math.min(1, parseFloat(g('opacity') ?? 1) || 1)), sw: Math.max(0, parseFloat(g('stroke-width') || 0) || 0) };
      let o = null;
      if (tag === 'rect') { const w = num(f, 'width'), h = num(f, 'height'); if (w > 0 && h > 0) o = { ...base, tipo: 'retangulo', x: o2[0] * num(f, 'x') + o2[2], y: o2[1] * num(f, 'y') + o2[3], w: w * o2[0], h: h * o2[1], rx: num(f, 'rx') * o2[0], fill: cor(g('fill'), '#000000'), stroke: cor(g('stroke'), 'none') }; }
      else if (tag === 'circle' || tag === 'ellipse') { const rx = tag === 'circle' ? num(f, 'r') : num(f, 'rx'), ry = tag === 'circle' ? rx : num(f, 'ry'); if (rx > 0 && ry > 0) o = { ...base, tipo: 'elipse', x: o2[0] * (num(f, 'cx') - rx) + o2[2], y: o2[1] * (num(f, 'cy') - ry) + o2[3], w: 2 * rx * o2[0], h: 2 * ry * o2[1], fill: cor(g('fill'), '#000000'), stroke: cor(g('stroke'), 'none') }; }
      else if (tag === 'path' || tag === 'polygon' || tag === 'polyline' || tag === 'line') {
        let d = ''; if (tag === 'path') d = f.getAttribute('d') || '';
        else if (tag === 'line') d = `M${num(f, 'x1')} ${num(f, 'y1')}L${num(f, 'x2')} ${num(f, 'y2')}`;
        else { const p = (f.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number); if (p.length >= 4 && p.every(Number.isFinite)) { d = 'M' + p[0] + ' ' + p[1]; for (let i = 2; i + 1 < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1]; if (tag === 'polygon') d += 'Z'; } }
        if (!DPATH.test(d) || d.length > 200000) { conta('path com comandos não aceitos'); continue; }
        const b = d && caixa(d);
        if (b && (b.width > 0 || b.height > 0)) o = { ...base, tipo: 'caminho', d, bx: b.x, by: b.y, bw: b.width || 1, bh: b.height || 1, x: o2[0] * b.x + o2[2], y: o2[1] * b.y + o2[3], w: (b.width || 1) * o2[0], h: (b.height || 1) * o2[1], fill: cor(g('fill'), tag === 'line' || tag === 'polyline' ? 'none' : '#000000'), stroke: cor(g('stroke'), 'none') };
      } else if (tag === 'text') { const t = (f.textContent || '').trim().slice(0, 200); const fs = parseFloat(g('font-size')) || 24; if (t) o = { ...base, tipo: 'texto', x: o2[0] * num(f, 'x') + o2[2], y: o2[1] * num(f, 'y') + o2[3], texto: t, fs: fs * o2[1], w: t.length * fs * o2[1] * .55, h: fs * o2[1], fill: cor(g('fill'), '#000000'), stroke: 'none' }; }
      if (o) { o.id = idDe(f, (H.grupo && !f.getAttribute('id') ? H.grupo + '-' : '') + tag); o.nome = o.id; objetos.push(o); } else rel.ignorados++;
    }
  };
  visita(raiz, [1, 1, 0, 0], {});
  for (const el of doc.querySelectorAll('*')) for (const at of el.attributes) if (/^on/i.test(at.name)) conta('evento ' + at.name);
  return { cena: { formato: 'imagens-melhores-de-ia/cena', versao: 1, largura: l, altura: a, fundo, promptGlobal: '', objetos }, rel };
}

// ---------- validação de projeto JSON ----------
export function validarCena(c) {
  if (!c || c.formato !== 'imagens-melhores-de-ia/cena' || !Array.isArray(c.objetos)) return 'Não é um projeto deste estúdio.';
  const ids = new Set();
  for (const o of c.objetos) { if (!ID.test(o.id || '') || ids.has(o.id)) return 'IDs inválidos ou repetidos.'; ids.add(o.id);
    if (!['retangulo', 'elipse', 'caminho', 'texto'].includes(o.tipo)) return 'Tipo de objeto desconhecido.';
    if (o.tipo === 'caminho' && !DPATH.test(o.d || '')) return 'Caminho com comandos não aceitos.';
    for (const k of ['x', 'y', 'w', 'h']) if (!Number.isFinite(o[k])) return 'Geometria inválida.';
    if (!(o.w > 0 && o.h > 0)) return 'Tamanho inválido.';
    for (const k of ['fill', 'stroke']) if (o[k] != null && !COR.test(String(o[k]))) return 'Cor inválida.'; }
  return '';
}
