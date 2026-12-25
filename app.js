const botao=document.getElementById('trocar');
const palco=document.getElementById('palco');
const leg=document.getElementById('leg');
const textos={
 cliche:'Ilustração generativa de um clichê de “inteligência artificial”: cérebro brilhante, mãos quase se tocando, fundo azul. Cada marca vermelha aponta uma mentira.',
 honesta:'Releitura generativa: pessoas marcam exemplos, que viram dados para o cálculo de probabilidades. Cena sintética, não documental.'};
botao.addEventListener('click',()=>{
 const honesta=palco.dataset.estado!=='honesta';
 palco.dataset.estado=honesta?'honesta':'cliche';
 document.getElementById('img-cliche').hidden=honesta;
 document.getElementById('img-honesta').hidden=!honesta;
 botao.setAttribute('aria-pressed',String(honesta));
 botao.textContent=honesta?'Voltar para a imagem comum':'Trocar pela imagem honesta';
 leg.textContent=honesta?textos.honesta:textos.cliche;
});
