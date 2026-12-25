// Filtros, copiar e carregar código do laboratório. Sem JS, tudo continua visível e os links funcionam.
const status = document.getElementById('status-lab');
const fala = t => { status.textContent = t; };
const botoes = document.querySelectorAll('[data-filtro]');
const itens = document.querySelectorAll('[data-metodo]');
botoes.forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.filtro; let n = 0;
  botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  itens.forEach(i => { const ok = f === 'todos' || i.dataset.grupo === f || i.dataset.estado === f; i.hidden = !ok; if (ok) n++; });
  fala(`${n} de ${itens.length} métodos na lista.`);
}));
async function copiar(texto, aviso) {
  try { await navigator.clipboard.writeText(texto); fala(aviso); }
  catch { const t = document.createElement('textarea'); t.value = texto; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); fala(aviso); }
}
document.querySelectorAll('[data-copiar]').forEach(b => b.addEventListener('click', async () => {
  const alvo = document.getElementById(b.dataset.copiar);
  if (alvo.dataset.src && !alvo.dataset.pronto) {
    try { alvo.textContent = await (await fetch(alvo.dataset.src)).text(); alvo.dataset.pronto = '1'; }
    catch { fala('Não foi possível carregar o arquivo aqui. Use o link para abrir.'); return; }
  }
  copiar(alvo.textContent, b.dataset.aviso);
}));
const det = document.getElementById('det-codigo');
det?.addEventListener('toggle', async () => {
  const pre = document.getElementById('codigo'); if (!det.open || pre.dataset.pronto) return;
  try { pre.textContent = await (await fetch(pre.dataset.src)).text(); pre.dataset.pronto = '1'; } catch { pre.textContent = 'Não foi possível carregar o arquivo. Abra o link acima.'; }
});
