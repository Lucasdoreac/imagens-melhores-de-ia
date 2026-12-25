# Normas seguidas e como foram verificadas

Última revisão: 2026-12-25. Este arquivo diz o que foi feito e conferido. **Nenhuma certificação ou conformidade formal é alegada.**

## Acessibilidade
| Norma | O que é (fonte primária) | O que fizemos | Como verificamos |
|---|---|---|---|
| WCAG 2.2, nível AA | Recomendação do W3C de 2024-12-12 ([w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)), lida diretamente | Contraste mínimo, foco visível, alvos de 44 px, texto alternativo, idioma, ordem de leitura, sem armadilha de teclado, movimento respeita `prefers-reduced-motion` | axe-core (regras wcag2a, wcag2aa, wcag21a/aa, wcag22aa e best-practice) em `index.html` e `glossario.html`: 0 violações na última rodada; navegação por teclado (Tab percorre link de pular, menu e botão; Enter aciona o botão; foco com contorno visível). |
| ISO/IEC 40500 | É a WCAG 2.0 publicada como norma ISO. A página da ISO respondeu 403 à leitura automática; a equivalência vem do W3C. | Coberta pela WCAG 2.2 (quem atende à 2.2 atende à 2.0 e 2.1, segundo o W3C). | Mesma checagem acima. |
| ABNT NBR 17225:2025 | "Acessibilidade em conteúdo e aplicações web — Requisitos", primeira edição de 2025-03-11, desenvolvida a partir da WCAG 2.2 (segundo a ABNT e fontes secundárias achadas na busca). **Não lemos o texto integral**; a tabela de correspondência vista foi de um trabalho acadêmico. | Seguimos a WCAG 2.2 AA, que é a base declarada da norma. | Mesma checagem do axe. **Não validamos critério a critério contra o texto da NBR.** Uma revisão com o texto oficial está pendente. |

Limite: ferramenta automática pega só parte dos problemas. Falta teste com leitor de tela (VoiceOver, NVDA) e com pessoas.

## Vocabulário de IA
- **ISO/IEC 22989:2022**, conceitos e terminologia de IA: o `glossario.html` usa os mesmos assuntos. A página da ISO bloqueou a leitura (403) e a norma é paga; só vimos o resumo público do escopo. Por isso **as definições são explicações nossas, não citação**.

## Idioma e datas
- `lang="pt-BR"` (etiqueta BCP 47, com código de idioma ISO 639-1 `pt`). Datas em ISO 8601 (`2026-12-19`) no atributo `datetime`, com texto legível ao lado.

## Gestão de IA
- **ISO/IEC 42001** (sistemas de gestão de IA) é apenas citada como referência. Este projeto **não** declara conformidade nem certificação com ela.

## Conteúdo e direitos
- Texto próprio; resumos do Better Images of AI com crédito e link. Imagens generativas rotuladas como sintéticas; originais SVG preservados. Nenhuma imagem de terceiros reutilizada.
- Segurança: `gitleaks detect` antes do commit.

## Laboratório de métodos (2026-12-25)
- Uso de IA declarado na página: assistente de IA escreveu código e texto (sob direção de lucasdoreac); um modelo de imagem gerou as 12 imagens únicas da página inicial e os resultados rotulados no laboratório/estúdio. Veja [prompts e manifesto](assets/generativas/PROMPTS.md).
- Sem endosso: o Better Images of AI adota política contrária à IA generativa e não tem relação com o laboratório; a página diz isso.
- Testes do laboratório: ver o registro de verificação no CHANGELOG.

### Estúdio SVG (2026-12-25)
- axe-core (wcag2a/aa, 2.1, 2.2 AA, boas práticas): 0 violações em `estudio.html` em 1280 e 390 px, na própria bateria `estudio/teste/e2e.mjs`; sem rolagem horizontal em 390 px; teclado: setas movem o objeto selecionado, botões de camada com nome acessível, desfazer por Ctrl/Cmd+Z.
- SVG de entrada é tratado como dado hostil: lista permitida de elementos, remoção de scripts, eventos e referências externas, testado com arquivo malicioso (nenhum código executou).
- Limite: sem teste com leitor de tela; arrastar com mouse não foi coberto pelo teste automático (só teclado e campos numéricos).
