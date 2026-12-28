## 2026-12-25 — Galeria generativa

- Releitura de 12 imagens únicas da página principal (13 ocorrências, incluindo reutilização do hero honesto), com WebP, texto alternativo e prompts auditáveis. SVGs originais preservados; política do projeto original diferenciada deste experimento.

# Histórico de mudanças

## 2026-12-28 — Aviso do laboratório
- Corrigido o aviso: a página principal exibe 12 releituras generativas sintéticas e os SVGs originais continuam preservados para comparação.


## 2026-12-25
- Prova real SVG-first no estúdio (botão "Carregar a prova real"): scene-v1.svg e scene-v2.svg originais (edição por ID de `data-panel`, `sweater`, `sleeve`; `infrastructure` e `monitor` travados), renders PNG, `scene-v2-generated.png` (modelo de imagem do ChatGPT, probabilístico, versão e seed não expostas), prompt, `changes.json` e `PROOF.md`, em `estudio/exemplos/prova-svg-first/`, byte a byte como entregues; SHA-256 conferido no navegador. O sanitizador agora herda fill/stroke de `<g>` e lê `data-locked`. Não é Unlimited-SVG, que segue pendente. 66 verificações no navegador.
- Novo `estudio.html` (Estúdio SVG): edição de cena em SVG sanitizado, pacote de controle, adaptador de referência, importação de resultados com proveniência, comparação com diferença. 55 verificações automáticas no navegador.
- Colab gratuito recusou GPU por limite de uso: Unlimited-SVG segue pendente.
- Novo `laboratorio.html`: mesmo pedido por programa (Pillow) e por modelo de imagem, com prompt, código, medidas, critérios, mapa de métodos e filtros. Exceção rotulada à regra de não usar imagem gerada.
- Texto do site corrigido: o código e o texto foram escritos com ajuda de assistentes de IA.
- Unlimited-SVG: pendente, não executado. Rascunho de ilustrações manuais em SVG guardado na branch `refactor-ilustracoes`, não publicado.

## 2026-12-19
- Primeira versão: página principal, glossário, 12 ilustrações SVG geradas por código, normas documentadas.
- Nenhuma imagem de terceiros e nenhuma imagem gerada por IA.
