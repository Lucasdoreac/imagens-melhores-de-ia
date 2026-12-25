# Estúdio SVG

Produto local-first deste projeto (não é do Better Images of AI e não tem aval dele). Abra `estudio.html` por um servidor estático: `python3 -m http.server 8792`.

## O que faz
- Abre SVG **sanitizado** (só rect, circle/ellipse, line, polyline/polygon, path, text; `translate` e `scale`) ou projeto JSON; remove script, foreignObject, use, image, style, animate, eventos e referências externas, e relata o que removeu. Fundo exportado (`fundo-cena`) volta como cor de fundo.
- Cena semântica com IDs estáveis, camadas, mover/redimensionar (mouse e setas), cor e paleta, ordem, visibilidade, travar regiões, texto vetorial, prompt global e por camada, desfazer/refazer, checkpoints, persistência no navegador (localStorage e IndexedDB).
- Exporta SVG, PNG e projeto JSON. Gera PNG local determinístico a partir da cena.
- **Pacote de controle** (.zip; SVG e PNGs reproduzíveis, o job.json leva a data de criação): `fonte/cena.svg`, `controle/render.png`, `controle/contornos.png` (contornos tirados do vetor, não estimados), `mascaras/regioes-editaveis.png` e uma máscara por objeto, `job.json` com prompts, parâmetros e SHA-256 de cada arquivo. Seed e força só entram se o backend declarar suporte.
- **Adaptador**: `estudio/adaptador/servidor.py` (biblioteca padrão, só 127.0.0.1, sem chaves) guarda jobs com estados reais (`aguardando`, `em-execucao`, `concluido`, `falhou`). **Ele não gera imagem**: um worker seu (diffusers/ControlNet, ComfyUI, Colab) pega o job e entrega o resultado (`servidor.py entregar`). Sem backend, o estúdio mostra “Backend não conectado” e o caminho é baixar o pacote e importar o resultado.
- Importa resultados (PNG/JPG/WebP/SVG) com proveniência declarada (origem, modelo, versão, seed, pacote), SHA-256 e versionamento; compara duas versões lado a lado com mapa de diferença; nunca sobrescreve a fonte.

## Prova real incluída
`estudio/exemplos/prova-svg-first/` guarda, sem alteração, os arquivos do ciclo completo feito pelo Dot: SVG v1 e v2, renders PNG, imagem gerada por modelo a partir da referência da v2, prompt, `changes.json` e `PROOF.md`. O botão "Carregar a prova real" confere o SHA-256 de cada um, abre v1 e v2 como checkpoints, registra a imagem como versão "condicionada" com proveniência declarada e lista as diferenças lidas das cenas. A imagem gerada não é pixel a pixel; a etapa raster → SVG (Unlimited-SVG) continua pendente por falta de GPU.

## Limites (honestos)
- Modelos de imagem são probabilísticos: seguem contornos e máscaras de forma aproximada. Nada aqui promete pixel a pixel.
- Origem, modelo e parâmetros de um resultado importado são **declarados por quem importa**; o estúdio não os verifica.
- Nenhum worker generativo foi rodado nesta máquina. O teste de integração entregou um PNG que já existia (do laboratório) para provar o caminho do job, e o registro diz isso.
- Unlimited-SVG: não executado: Colab gratuito recusou a GPU por limite de uso; Kaggle é só alternativa educativa de pesquisa (política proíbe serviço de geração) e não foi testado (ver `lab/PESQUISA.md`). SVG redesenhado entra por importação, nunca por conversão automática aqui.
- Texto vetorial usa as fontes do sistema: o PNG pode variar entre computadores. Só testamos Chrome 159.
- Cena de exemplo: esquemática, serve de fonte de controle; não é arte final.

## Teste
`estudio/teste/e2e.mjs` (verificações no Chrome real, incluindo bloqueio CSP do SVG hostil: edição, trava, desfazer, persistência, ida e volta, SVG hostil, hash do PNG, pacote, adaptador, importação, comparação, axe, 390 px). Precisa de `playwright-core` e `axe-core`; variáveis no cabeçalho do arquivo.
