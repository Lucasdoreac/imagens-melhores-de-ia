# Pesquisa do laboratório de métodos (2026-12-25)

Regra: **testado** = rodamos aqui e há arquivo; **só pesquisado** = lemos a fonte oficial e não rodamos; **bloqueado** = tentamos e não deu. Licenças lidas em 2026-12-25 na página oficial do projeto ou no cartão do modelo.

## Pedido comum
`brief-prompt.txt`, usado como roteiro do código e como prompt do modelo de imagem. Não promete que os métodos entreguem a mesma imagem.

## Resultados reais (testados)
| | Programa (Pillow) | Modelo de imagem (ChatGPT) |
|---|---|---|
| Arquivo | `lab/originais/programmatic.png` | `lab/originais/generative.png` |
| Pixels | 1536×1024 | 1536×1024 |
| Bytes | 762.261 | 3.766.309 |
| SHA-256 | `85646747891f19bc425e9b2f5d2fdc84b1550710d0ae703d346f554baa7711fa` | `1acfb63e9297fe590836dd37e901b0baa2fbdacce416e3ace5776d36e07843cd` |
| Como | `lab/programatico/programmatic.py`, Pillow 13.0.0, semente 81, duas execuções com o mesmo SHA (0,9 s e 2,0 s) | prompt literal, versão do modelo e semente não expostas |
| Versões web | WebP 640 e 1200 px em `assets/lab/` | idem |

Quem fez o quê: um assistente de IA (modelo não registrado) escreveu o programa; o programa, ao rodar, não usa modelo de imagem. A imagem gerada é de um modelo de imagem do ChatGPT. Nenhuma das duas é fotografia ou dado medido; a nuvem de pontos é ilustrativa.

Observações visuais (olho nu, sem teste com público): o programa cumpre o pedido sem acréscimos, mas a figura é rígida e há uma marca no ouvido; o modelo tem textura e gesto melhores e colegas ao fundo, mas acrescentou fotos de animais na tela e marcas parecidas com letras na viga vermelha, apesar de o pedido proibir texto.

## Mini-benchmark do painel (testado)
Pontos sintéticos (semente 81; 180 pontos mais 1 incerto), `lab/benchmark/`:
- Pillow: 82.561 bytes, 118–124 ms, SHA `fbc07f60…`, repetiu.
- Canvas 2D (Chrome 159, headless, este Mac): 60.893 bytes, 2–7 ms, SHA `27c04468…`, repetiu.
Limites: bytes dependem do codificador de PNG; pixels diferem (suavização); sem outro navegador ou máquina.

## Mapa de métodos
### Sem modelo de imagem
| Método | Estado | Licença (fonte) |
|---|---|---|
| Pillow ImageDraw | testado | MIT-CMU (PyPI, versão 13.0.0) |
| Canvas 2D | testado (painel) | padrão web, sem licença de código |
| p5.js | só pesquisado | LGPL-2.1 (GitHub) |
| D3 | só pesquisado | ISC (GitHub) |
| Three.js / WebGPU / shaders | só pesquisado | MIT (GitHub) |
| Blender Python | só pesquisado; Blender 5.3.1 instalado, não rodado | software GPL; licença do resultado **não verificada** |
| Manim (Community) | só pesquisado | MIT (GitHub) |
| VTracer | só pesquisado; categoria comparativa, não substitui Unlimited-SVG | MIT (GitHub) |

### Com modelo de imagem
| Método | Estado | Licença (fonte) |
|---|---|---|
| Modelo de imagem do ChatGPT | testado | termos do serviço; direitos do resultado **não verificados** (a página dos termos não deu o trecho por busca automática) |
| FLUX.2 | só pesquisado | FLUX.2 dev: `flux-non-commercial-license`; FLUX.2 klein 4B: Apache-2.0 (campos de licença dos cartões no Hugging Face); repositórios de código flux/flux2: Apache-2.0 |
| Qwen-Image | só pesquisado | Apache-2.0 (GitHub e cartão) |
| Qwen-Image-2.1 / Turbo | só pesquisado | **Qwen Research License**: só uso não comercial, lida no arquivo LICENSE do modelo. É mais restrita que a do Qwen-Image |
| ComfyUI | só pesquisado | GPL-3.0; é grafo de etapas, não modelo |
| ControlNet | só pesquisado | Apache-2.0; o README cita guias canny, depth, hed, openpose, scribble e segmentação |
| Unlimited-SVG | bloqueado | MIT (GitHub e cartão) |

Não pesquisado e fora do escopo desta rodada: Cairo/Skia, SDF e raymarching, segmentação semântica, text-to-SVG nativo de outros modelos.

## Unlimited-SVG
- Origem: https://github.com/baidu/Unlimited-SVG e https://huggingface.co/baidu/Unlimited-SVG (revisão `63a509cb38ff64917dbc76662bf2fdf4856e47b2`, `model-00001-of-000001.safetensors` com 6.672.547.088 bytes). Usa `trust_remote_code=True` (arquivos `modeling_*.py` e `configuration_*.py` no repositório do modelo): exige leitura antes de rodar.
- Guia oficial: Linux x86-64, driver NVIDIA e GPU com BF16; entrada fixada em 2048×2048.
- Tentativa 1 (demo oficial `akhaliq/Unlimited-SVG-ZeroGPU`, Hugging Face): imagem aceita, execução negada com `ZeroGPUIllegalDuration` (240 s pedidos, acima do limite da conta gratuita). Sem resultado. Sem pagamento e sem contornar a cota.
- Tentativa 2 (Colab gratuito): ver registro abaixo.
- **Nenhum arquivo deste repositório é resultado do Unlimited-SVG.**

### Registro Colab
- 2026-12-25, Colab gratuito (conta já logada no Chrome dos agentes): o seletor de hardware oferece só **T4 GPU** e **TPU v5e-1**; H100, A100, L4 e G4 aparecem desabilitadas.
- Ao escolher T4 e rodar uma célula curta de checagem (nvidia-smi e capacidade BF16 do PyTorch; nenhum peso baixado), o Colab respondeu **“Cannot connect to GPU backend: você não pode conectar a uma GPU agora por limites de uso”**. A checagem não rodou.
- Não compramos unidades, não trocamos de conta e não contornamos a cota. O Unlimited-SVG segue **não executado**. Não foi verificado se a T4 serviria (ela não tem BF16 nativo pelas especificações da NVIDIA, que não conferimos aqui; o guia do modelo pede GPU “com BF16”).
- Próximo teste legítimo: repetir quando a cota voltar, conferindo `torch.cuda.is_bf16_supported(including_emulation=False)` antes de baixar os 6,67 GB e lendo os arquivos `modeling_*.py` do modelo (`trust_remote_code`) em ambiente isolado.

### Kaggle (alternativa, não executada)
- Instrução do Hako em 2026-12-25 11h02: Kaggle é **complementar** para pesquisa e benchmarks de aprendizado de máquina, **não** backend de geração nem serviço. Política citada: https://www.kaggle.com/product-feedback/766456 (proíbe hospedagem, “compute farming” e serviços de geração de imagem). Não li esse texto por conta própria.
- Informado pelo Hako e por outro agente (não conferido aqui): CLI 2.2.6 autenticada; GPUs de notebook comum T4 e P100 sem BF16 nativo; L4 normalmente restrita a competição (https://www.kaggle.com/competitions/arc-prize-2026-arc-agi-2/overview/upgraded-accelerators). Doc do CLI: https://github.com/Kaggle/kaggle-cli/blob/main/docs/kernels.md.
- Regras que seguimos: nenhum notebook novo ou duplicado, nenhum toque no notebook de outra missão, nenhuma competição para obter L4, nenhum contorno. Só valeria uma experiência curta com entrada pública e sintética, em hardware que prove BF16 antes de baixar os pesos.
- Estado: **não executado**. Unlimited-SVG segue pendente; nenhum outro modelo o substituiu.
