const botao=document.getElementById('trocar');
const palco=document.getElementById('palco');
const leg=document.getElementById('leg');
const textos={
 cliche:'Imagem de banco de fotos para “inteligência artificial”: cérebro brilhante, mãos quase se tocando, fundo azul. Cada marca vermelha aponta uma mentira.',
 honesta:'A mesma ideia, sem mentira: pessoas que marcam exemplos, os exemplos viram dados e o modelo calcula a resposta mais provável.'};
botao.addEventListener('click',()=>{
 const honesta=palco.dataset.estado!=='honesta';
 palco.dataset.estado=honesta?'honesta':'cliche';
 document.getElementById('img-cliche').hidden=honesta;
 document.getElementById('img-honesta').hidden=!honesta;
 botao.setAttribute('aria-pressed',String(honesta));
 botao.textContent=honesta?'Voltar para a imagem comum':'Trocar pela imagem honesta';
 leg.textContent=honesta?textos.honesta:textos.cliche;
});
