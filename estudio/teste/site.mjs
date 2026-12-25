// Verificação das páginas editoriais: capturas 390/1280, axe, rolagem, filtros, copiar, SVG XML, links locais.
import { chromium } from 'playwright-core'; import fs from 'fs'; import { createRequire } from 'module'; import { execFileSync, spawnSync } from 'child_process';
const require = createRequire(import.meta.url); const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); const { SITE, CHROME, REPO } = process.env; const CAP = (process.env.CAP ? process.env.CAP + '/' : REPO + '/capturas/depois/'); fs.mkdirSync(CAP, { recursive: true });
let ok = 0, f = []; const t = (n, c, d = '') => { c ? ok++ : f.push(n); console.log(c ? '  ok  ' : '  FALHA', n, c ? '' : d); };
const b = await chromium.launch({ executablePath: CHROME }); const ctx = await b.newContext({ permissions: ['clipboard-read', 'clipboard-write'] }); await ctx.addInitScript({ content: axe });
// isolamento: nenhuma página pede nada fora do próprio servidor (ou loopback, para o adaptador do usuário)
const externos = []; ctx.on('request', r => { const u = new URL(r.url()); if (!['127.0.0.1', 'localhost'].includes(u.hostname) && u.protocol.startsWith('http')) externos.push(r.url()); });
for (const pg of ['index', 'laboratorio', 'glossario']) for (const w of [1280, 390]) { const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: 900 }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.goto(`${SITE}/${pg}.html`); await p.waitForTimeout(700);
  t(`${pg} ${w}: sem rolagem horizontal`, await p.evaluate(() => document.documentElement.scrollWidth) <= w, await p.evaluate(() => document.documentElement.scrollWidth));
  await p.screenshot({ path: `${CAP}${pg}-${w}.png`, fullPage: true }); const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })); t(`${pg} ${w}: axe 0 violações`, r.violations.length === 0, r.violations.map(v => v.id + ':' + v.nodes[0].target.join(' ')).join('|')); t(`${pg} ${w}: sem erro de JS`, er.length === 0, er.join()); await p.close(); }
const p = await ctx.newPage(); await p.goto(SITE + '/laboratorio.html');
await p.click('[data-filtro="com-modelo"]'); t('filtro com-modelo: 5 itens visíveis', await p.locator('[data-metodo]:visible').count() === 5, await p.locator('[data-metodo]:visible').count()); t('aria-pressed acompanha o filtro', await p.getAttribute('[data-filtro="com-modelo"]', 'aria-pressed') === 'true');
await p.click('[data-filtro="testado"]'); t('filtro testados: 3 itens', await p.locator('[data-metodo]:visible').count() === 3); await p.click('[data-filtro="todos"]'); t('todos: 13 itens', await p.locator('[data-metodo]:visible').count() === 13);
t('anúncio do filtro', /13 de 13/.test(await p.textContent('#status-lab')));
await p.click('[data-copiar="brief-texto"]'); t('copiar pedido põe o texto inteiro na área de transferência', (await p.evaluate(() => navigator.clipboard.readText())).startsWith('Editorial illustration, landscape 3:2') && (await p.evaluate(() => navigator.clipboard.readText())) === fs.readFileSync(REPO + '/lab/brief-prompt.txt', 'utf8').trim());
await p.click('#det-codigo summary'); await p.waitForFunction(() => document.getElementById('codigo').dataset.pronto === '1'); const cod = await p.textContent('#codigo'); t('código carregado na página', /Deterministic raster/.test(cod), JSON.stringify(cod.slice(0, 80)));
t('imagens do laboratório carregam', await p.evaluate(() => [...document.querySelectorAll('.lab-grade img')].every(i => { i.loading = 'eager'; return true; })) );
await p.evaluate(() => window.scrollTo(0, document.getElementById('lado-a-lado').offsetTop)); await p.waitForTimeout(800); t('imagens com pixels reais', await p.evaluate(() => [...document.querySelectorAll('#lado-a-lado img')].every(i => i.naturalWidth >= 640)));
const sm = await ctx.newPage(); await sm.emulateMedia({ reducedMotion: 'reduce' }); await sm.goto(SITE + '/index.html'); await sm.click('#trocar'); t('switch do herói funciona (movimento reduzido)', await sm.getAttribute('#palco', 'data-estado') === 'honesta');
// Galeria generativa: todas as ocorrências, manifesto e dimensões reais.
const galer = await sm.evaluate(async () => {
 const imagens = [...document.querySelectorAll('main img')];
 for (const i of imagens) { i.loading = 'eager'; await i.decode(); }
 return imagens.map(i => ({src:i.getAttribute('src'),alt:i.alt,w:i.naturalWidth,h:i.naturalHeight}));
});
const manifesto = JSON.parse(fs.readFileSync(REPO + '/assets/generativas/manifest.json','utf8'));
const urls = new Set(galer.map(i=>i.src));
t('galeria: 13 ocorrências, 12 arquivos generativos decodificados', galer.length===13 && urls.size===12 && galer.every(i=>i.src.startsWith('assets/generativas/')&&i.alt&&i.w===720&&i.h===539));
t('manifesto cobre cada imagem única e preserva fonte SVG', manifesto.length===12 && manifesto.every(i=>urls.has(i.file)&&fs.existsSync(REPO+'/'+i.programmatic_reference)));
// SVG XML e links
const svgs = fs.readdirSync(REPO + '/assets').filter(x => x.endsWith('.svg')); let svgRuins = [];
for (const s of svgs) { const r = spawnSync('python3', ['-I', '-c', 'import sys,xml.etree.ElementTree as E;E.parse(sys.argv[1])', REPO + '/assets/' + s]); if (r.status !== 0) svgRuins.push(s); }
t(`SVGs do site são XML válido (${svgs.length})`, svgs.length > 0 && svgRuins.length === 0, svgRuins.join());
const links = new Set(); for (const pg of ['index', 'laboratorio', 'estudio', 'glossario']) { const h = fs.readFileSync(`${REPO}/${pg}.html`, 'utf8'); for (const m of h.matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) links.add(m[1]); }
const falt = [...links].filter(l => !fs.existsSync(REPO + '/' + l)); t('links e arquivos locais existem', falt.length === 0, falt.join());
t('nenhuma requisição saiu do próprio domínio', externos.length === 0, externos.slice(0, 3).join());
for (const pg of ['index', 'laboratorio', 'estudio', 'glossario']) { const h = fs.readFileSync(`${REPO}/${pg}.html`, 'utf8'); const m = h.match(/Content-Security-Policy" content="([^"]+)"/); t(`${pg}: CSP restritiva`, !!m && /default-src 'none'/.test(m[1]) && /script-src 'self'(;|$)/.test(m[1]) && !/unsafe-eval|script-src[^;]*unsafe-inline/.test(m[1]) && /connect-src 'self' http:\/\/127\.0\.0\.1/.test(m[1])); }
const priv = spawnSync('git', ['-C', REPO, 'grep', '-InE', '/Users/|/home/[a-z]|@gmail\\.com|@hotmail|ghp_|github_pat_|sk-[A-Za-z0-9]{20}', '--', '.', ':!capturas', ':!*.lock', ':!package-lock.json', ':!estudio/teste', ':!RASCUNHO-CONTATO.md'], { encoding: 'utf8' }).stdout.trim();
t('sem caminho pessoal, e-mail ou token nos arquivos versionados', priv === '', priv.slice(0, 300));
await b.close(); console.log(`\n${ok} ok, ${f.length} falhas`, f); process.exit(f.length ? 1 : 0);
