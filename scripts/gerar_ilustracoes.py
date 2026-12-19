#!/usr/bin/env python3
"""Gera as ilustrações próprias (SVG) do site. Nenhuma imagem de IA generativa.
Uso: python3 scripts/gerar_ilustracoes.py  -> escreve em assets/"""
import math, pathlib, random
OUT = pathlib.Path(__file__).resolve().parent.parent / "assets"
INK, PAPER, RED, TEAL, MUST, GREY = "#14181F", "#EEF1F2", "#C8421C", "#0F5C5C", "#E8B931", "#5F666D"
FONT = "font-family=\"Helvetica Neue, Arial, sans-serif\""

def svg(w, h, body, title, desc, bg=PAPER):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="t d">'
            f'<title id="t">{title}</title><desc id="d">{desc}</desc>'
            f'<rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>')

def txt(x, y, s, size=16, fill=INK, w=500, anchor="start"):
    return f'<text x="{x}" y="{y}" {FONT} font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}">{s}</text>'

def person(x, y, k=1.0, col=INK, pencil=True):
    s = f'<g transform="translate({x},{y}) scale({k})"><circle cx="0" cy="-34" r="11" fill="{col}"/>'
    s += f'<path d="M-20 0 Q-20 -22 0 -22 Q20 -22 20 0 Z" fill="{col}"/>'
    if pencil:
        s += f'<path d="M14 -10 L38 -30" stroke="{RED}" stroke-width="4" stroke-linecap="round"/><path d="M38 -30 l3 -3" stroke="{MUST}" stroke-width="4" stroke-linecap="round"/>'
    return s + '</g>'

def bell(x0, y0, w, h, col=TEAL, fill=True):
    pts = []
    for i in range(61):
        t = (i / 60) * 2 - 1
        pts.append((x0 + (i / 60) * w, y0 - h * math.exp(-(t * 2.4) ** 2 / 2)))
    d = "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in pts)
    s = ""
    if fill:
        s += f'<path d="{d} L{x0+w} {y0} L{x0} {y0} Z" fill="{col}" opacity=".16"/>'
    return s + f'<path d="{d}" fill="none" stroke="{col}" stroke-width="3"/><path d="M{x0-6} {y0} H{x0+w+6}" stroke="{INK}" stroke-width="2"/>'

def write(name, s):
    (OUT / name).write_text(s, encoding="utf-8")

# --- 1. Clichê: fundo azul, cérebro brilhante e mão de robô --------------------
def cliche():
    b = '<defs><radialGradient id="g" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#1E6BFF"/><stop offset="1" stop-color="#06143A"/></radialGradient></defs>'
    b += '<rect width="800" height="500" fill="url(#g)"/>'
    random.seed(4)
    for _ in range(46):
        b += f'<circle cx="{random.randint(10,790)}" cy="{random.randint(10,490)}" r="{random.choice([1.5,2,3])}" fill="#7FE3FF" opacity=".55"/>'
    b += '<path d="M330 150 Q300 90 380 80 Q430 50 480 85 Q560 80 540 160 Q580 210 520 245 Q500 300 430 280 Q370 300 345 250 Q290 215 330 150Z" fill="#8CEBFF" opacity=".9"/>'
    for d in ["M360 130 L430 170 L500 130", "M350 210 L430 170 L520 215", "M420 90 L430 170 L430 260"]:
        b += f'<path d="{d}" stroke="#fff" stroke-width="3" fill="none"/>'
    for cx, cy in [(360,130),(500,130),(350,210),(520,215),(430,170),(420,90),(430,260)]:
        b += f'<circle cx="{cx}" cy="{cy}" r="7" fill="#fff"/>'
    b += '<path d="M120 440 L330 330 L360 360 L190 470Z" fill="#C9D3E6"/><path d="M310 330 l50 -18 l16 26 l-48 22z" fill="#E7EDF8"/>'
    for i in range(4):
        b += f'<rect x="{355+i*22}" y="{262+i*6}" width="14" height="52" rx="7" fill="#E7EDF8" transform="rotate({-12+i*3} {362+i*22} 314)"/>'
    b += '<path d="M680 440 L480 330 L450 360 L620 470Z" fill="#F0C9B0"/>'
    for i in range(4):
        b += f'<rect x="{440-i*22}" y="{262+i*6}" width="14" height="52" rx="7" fill="#F0C9B0" transform="rotate({12-i*3} {447-i*22} 314)"/>'
    return svg(800, 500, b, "Imagem clichê de IA", "Cérebro azul brilhante no centro de um fundo azul escuro, com uma mão de robô prateada e uma mão humana quase se tocando.", "#06143A")

# --- 2. Imagem honesta: pessoas anotando, grade de dados, distribuição --------------
def honesta():
    b = ""
    b += txt(40, 52, "Quem anota", 22, INK, 800) + txt(300, 52, "O que vira dado", 22, INK, 800) + txt(560, 52, "O que o modelo faz", 22, INK, 800)
    b += txt(40, 76, "milhares de pessoas, tarefa por tarefa", 14, GREY) + txt(300, 76, "exemplos marcados à mão", 14, GREY) + txt(560, 76, "estatística sobre esses exemplos", 14, GREY)
    for i, (x, y) in enumerate([(80, 220), (170, 300), (80, 380), (190, 420)]):
        b += f'<rect x="{x-34}" y="{y+6}" width="90" height="10" rx="3" fill="{GREY}" opacity=".55"/>' + person(x, y, 1.1, INK)
    b += '<path d="M236 280 C262 280 262 280 290 280" stroke="%s" stroke-width="3" marker-end="url(#a)"/>' % INK
    b += f'<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="{INK}"/></marker></defs>'
    random.seed(9)
    for r in range(9):
        for c in range(7):
            x, y = 305 + c * 30, 120 + r * 36
            mark = random.random()
            b += f'<rect x="{x}" y="{y}" width="24" height="28" rx="3" fill="#fff" stroke="{INK}" stroke-width="1.5"/>'
            if mark < .45: b += f'<path d="M{x+5} {y+15} l6 7 l9 -14" stroke="{TEAL}" stroke-width="3" fill="none"/>'
            elif mark < .62: b += f'<path d="M{x+6} {y+7} l12 14 m0 -14 l-12 14" stroke="{RED}" stroke-width="3" fill="none"/>'
    b += '<path d="M530 280 H548" stroke="%s" stroke-width="3" marker-end="url(#a)"/>' % INK
    random.seed(2)
    for _ in range(80):
        t = max(-.78, min(.78, random.gauss(0, .55))); x = 665 + t * 130; y = 420 - random.random() * 170 * math.exp(-t * t * 1.4) - 8
        b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3.4" fill="{TEAL}" opacity=".55"/>'
    b += bell(560, 430, 210, 190)
    b += txt(665, 462, "a resposta mais provável", 14, TEAL, 700, "middle")
    return svg(800, 500, b, "O que está por trás de uma IA", "Da esquerda para a direita: pessoas marcando exemplos com lápis, uma grade de exemplos com acertos em verde e erros em vermelho, e uma curva de distribuição estatística com pontos agrupados.")

# --- 3. Distribuição: não pense, calcule -------------------------------------------
def distribuicao():
    b = txt(40, 50, "Uma resposta é a mais provável entre muitas", 22, INK, 800)
    b += bell(60, 380, 420, 250)
    random.seed(5)
    for _ in range(140):
        t = random.gauss(0, .5); x = 270 + t * 215; y = 380 - random.random() * 240 * math.exp(-t * t * 1.4) - 8
        b += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="3.4" fill="{TEAL}" opacity=".5"/>'
    b += f'<path d="M270 380 V120" stroke="{RED}" stroke-width="3" stroke-dasharray="6 5"/>' + txt(278, 118, "a mais provável", 15, RED, 700)
    b += txt(60, 412, "respostas raras", 14, GREY) + txt(480, 412, "respostas raras", 14, GREY, 500, "end")
    b += f'<rect x="530" y="120" width="230" height="260" rx="6" fill="#fff" stroke="{INK}" stroke-width="2"/>'
    b += txt(548, 154, "Não existe aqui:", 16, INK, 800)
    for i, s in enumerate(["uma pessoa dentro", "uma vontade", "um cérebro", "uma consciência"]):
        b += txt(560, 192 + i * 38, s, 16, INK, 500) + f'<path d="M548 {180+i*38} h8" stroke="{RED}" stroke-width="3"/><path d="M542 {186+i*38} l-3 0" stroke="none"/>'
        b += f'<path d="M546 {176+i*38} l10 10 m0 -10 l-10 10" stroke="{RED}" stroke-width="2.5" fill="none"/>'
    return svg(800, 440, b, "Distribuição estatística", "Curva em forma de sino com pontos em volta do centro, uma linha tracejada marcando a resposta mais provável e uma lista de coisas que não existem dentro de uma IA: pessoa, vontade, cérebro e consciência.")

# --- 4. Pessoas anotando ----------------------------------------------------------------
def anotando():
    b = txt(40, 50, "Alguém decidiu o que está certo em cada foto", 22, INK, 800)
    for i, (lab, col) in enumerate([("gato", TEAL), ("gato", TEAL), ("cachorro", MUST), ("gato?", RED)]):
        x = 40 + i * 180
        b += f'<rect x="{x}" y="90" width="160" height="120" rx="6" fill="#fff" stroke="{INK}" stroke-width="2"/>'
        b += f'<ellipse cx="{x+80}" cy="160" rx="40" ry="26" fill="{GREY}" opacity=".6"/><circle cx="{x+110}" cy="138" r="18" fill="{GREY}" opacity=".8"/>'
        b += f'<rect x="{x+40}" y="116" width="96" height="76" fill="none" stroke="{col}" stroke-width="3" stroke-dasharray="{"0" if i<3 else "7 5"}"/>'
        b += f'<rect x="{x+40}" y="94" width="{18+len(lab)*9}" height="22" fill="{col}"/>' + txt(x+46, 110, lab, 14, "#fff" if col != MUST else INK, 700)
    for i, x in enumerate([110, 290, 470, 650]):
        b += person(x, 330, 1.3, INK) + f'<rect x="{x-44}" y="338" width="100" height="10" rx="3" fill="{GREY}" opacity=".55"/>'
    b += txt(40, 400, "A última foto ficou em dúvida: uma pessoa precisou escolher. O erro dela vira regra para o modelo.", 15, INK)
    return svg(800, 430, b, "Pessoas anotando dados", "Quatro fotos de animais com caixas e etiquetas marcadas à mão. Três têm etiqueta firme, a última tem caixa tracejada e interrogação. Abaixo, quatro pessoas em mesas com lápis.")

# --- 5. Servidores, água e energia ----------------------------------------------------------
def servidores():
    b = txt(40, 50, "Treinar e usar modelos gasta água e energia", 22, INK, 800)
    for i in range(3):
        x = 60 + i * 130
        b += f'<rect x="{x}" y="100" width="108" height="270" rx="5" fill="{INK}"/>'
        for j in range(7):
            b += f'<rect x="{x+10}" y="{112+j*36}" width="88" height="26" rx="3" fill="#2B323C"/><circle cx="{x+22}" cy="{125+j*36}" r="4" fill="{MUST if (i+j)%3 else TEAL}"/>'
    b += '<path d="M470 200 h40 l-14 30 h30 l-50 70 l12 -48 h-30 z" fill="%s"/>' % MUST
    b += txt(470, 340, "energia", 16, INK, 700)
    b += f'<path d="M640 130 C640 130 600 190 600 225 a40 40 0 0 0 80 0 C680 190 640 130 640 130Z" fill="{TEAL}" opacity=".85"/>' + txt(640, 316, "água para", 16, INK, 700, "middle") + txt(640, 336, "resfriar", 16, INK, 700, "middle")
    b += f'<path d="M180 392 h480" stroke="{INK}" stroke-width="2"/>'
    for i, t in enumerate(["onde ficam: prédios reais", "quem mora perto sente", "o gasto cresce com o uso"]):
        b += txt(60 + i * 245, 424, t, 14, INK, 500)
    return svg(800, 450, b, "Servidores, energia e água", "Três armários de servidores pretos com luzes, um raio amarelo representando energia e uma gota azul-esverdeada representando a água usada no resfriamento. Embaixo, três frases curtas.")

# --- 6. Cadeia de trabalho ----------------------------------------------------------------------
def cadeia():
    b = txt(40, 50, "Antes da resposta, uma cadeia de gente", 22, INK, 800)
    etapas = [("Coletar", "textos e imagens de pessoas reais"), ("Anotar", "pessoas marcam o que é o quê"), ("Treinar", "equipes e máquinas ajustam o modelo"), ("Revisar", "pessoas avaliam respostas ruins"), ("Usar", "quem pergunta e quem sofre o erro")]
    for i, (a, b2) in enumerate(etapas):
        x = 50 + i * 150
        b += person(x + 40, 190, 1.25, [INK, TEAL, INK, TEAL, RED][i], pencil=(i in (1, 3)))
        if i < 4: b += f'<path d="M{x+80} 170 H{x+118}" stroke="{INK}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>'
        b += txt(x + 40, 252, a, 19, INK, 800, "middle")
        words = b2.split(); l1 = " ".join(words[:len(words)//2+1]); l2 = " ".join(words[len(words)//2+1:])
        b += txt(x + 40, 278, l1, 12.5, INK, 500, "middle") + txt(x + 40, 295, l2, 12.5, INK, 500, "middle")
    b += f'<rect x="50" y="335" width="700" height="62" rx="6" fill="#fff" stroke="{INK}" stroke-width="2"/>' + txt(70, 372, "Parte desse trabalho é mal pago e não aparece em nenhuma imagem de IA.", 16, INK, 700)
    return svg(800, 430, b, "Cadeia de trabalho humano na IA", "Cinco pessoas em fila ligadas por linhas pontilhadas, rotuladas coletar, anotar, treinar, revisar e usar, com uma frase embaixo dizendo que parte do trabalho é mal pago e invisível.")

# --- 7. Rébus em grade (método do CAO): robô riscado -> grade com lápis -> sino ----------------
R = ["...............", "....#######....", "....#.....#....", "....#.#.#.#....", "....#.....#....", "....#######....", "......###......", "....#######....", "...#.#####.#...", "...#.#####.#...", "......#.#......", "......#.#......", ".....##.##.....", "...............", "..............."]
G = ["...............", "..#.#.#.#.#.#..", "...............", "..#.#.#.#.#.#..", "...............", "..#.#+#.#.#.#..", "...............", "..#.#.#.#.#.#..", "...............", "..#.#.#.#.#.#..", "...............", "..#.#.#.#.#.#..", ".........+++...", "..........+++..", "..............."]
S = ["...............", "...............", "...............", ".......#.......", "......###......", "......###......", ".....#####.....", ".....#####.....", "....#######....", "...#########...", "..###########..", ".##############", "###############", "...............", "..............."]
def frame(bm, ox, strike=False):
    s = f'<rect x="{ox}" y="70" width="232" height="232" rx="10" fill="#1A1408"/>'
    for r, row in enumerate(bm):
        for c, ch in enumerate(row):
            if ch != ".": s += f'<rect x="{ox+8+c*14.4:.1f}" y="{78+r*14.4:.1f}" width="12" height="12" rx="2" fill="#FFB000" opacity="{1 if ch=="#" else .5}"/>'
    if strike: s += f'<path d="M{ox+20} {80} L{ox+212} {292}" stroke="{RED}" stroke-width="12" stroke-linecap="round"/>'
    return s
def rebus():
    b = txt(40, 48, "Rébus: três quadros, uma ideia", 22, INK, 800)
    b += frame(R, 40, True) + frame(G, 284) + frame(S, 528)
    for x, t in [(156, "não é um robô"), (400, "é trabalho anotado"), (644, "vira estatística")]:
        b += txt(x, 330, t, 17, INK, 700, "middle")
    for x in (276, 520): b += f'<path d="M{x-6} 186 h16" stroke="{INK}" stroke-width="3" marker-end="url(#a)"/>'
    b += f'<defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="{INK}"/></marker></defs>'
    b += txt(40, 370, "Método de grade 15×15 tirado do projeto CAO: um conceito por quadro, a frase fica fora da imagem.", 14, GREY)
    return svg(800, 392, b, "Rébus em três quadros", "Três quadros de pontos âmbar em fundo escuro: um robô riscado, uma grade de exemplos com marcas e uma curva em forma de sino. Legendas: não é um robô, é trabalho anotado, vira estatística.")

# --- 8. Clichês pequenos (para a seção de equívocos) ------------------------------------------
def mini(nome, title, desc, body, bg):
    write(f"cliche-{nome}.svg", svg(400, 300, body, title, desc, bg))
def minis():
    mini("robo", "Robô humanoide", "Robô prateado de rosto liso e olhos azuis, em pose pensativa.",
         '<rect x="150" y="60" width="100" height="90" rx="22" fill="#D5DAE3"/><circle cx="178" cy="104" r="9" fill="#3FD0FF"/><circle cx="222" cy="104" r="9" fill="#3FD0FF"/><rect x="120" y="165" width="160" height="110" rx="26" fill="#C3CAD6"/>', "#0B2A63")
    mini("cerebro", "Cérebro brilhante", "Cérebro desenhado com circuitos luminosos azul-claros.",
         '<path d="M130 150 Q110 90 175 80 Q210 55 250 85 Q300 85 285 150 Q310 190 265 215 Q245 255 200 240 Q155 255 140 210 Q100 190 130 150Z" fill="#8CEBFF"/><path d="M160 130 L205 160 L255 125 M150 190 L205 160 L270 190" stroke="#0B2A63" stroke-width="3" fill="none"/>', "#06143A")
    mini("mao", "Mão de robô", "Mão metálica estendida tocando um dedo humano, como na pintura da Criação.",
         '<path d="M20 190 L170 150 L180 175 L40 230Z" fill="#C9D3E6"/><path d="M380 190 L230 150 L220 175 L360 230Z" fill="#F0C9B0"/><rect x="168" y="146" width="64" height="12" rx="6" fill="#fff"/>', "#0B2A63")
    mini("azul", "Fundo azul de circuitos", "Fundo azul-escuro com linhas de circuito e números brilhando.",
         ''.join(f'<text x="{(i*47)%380+10}" y="{(i*61)%280+20}" font-size="20" fill="#3FD0FF" opacity=".7" font-family="monospace">{(i*7)%2}{(i*3)%2}</text>' for i in range(30)), "#0B3D91")
    mini("terminator", "Esqueleto metálico de olhos vermelhos", "Crânio de metal com um olho vermelho aceso, estilo ficção científica.",
         '<ellipse cx="200" cy="130" rx="76" ry="84" fill="#B8BEC8"/><circle cx="170" cy="120" r="16" fill="#2B2B2B"/><circle cx="230" cy="120" r="16" fill="#E41B1B"/><rect x="160" y="200" width="80" height="48" rx="8" fill="#9AA0A8"/>', "#1A0F0F")
if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    write("cliche-hero.svg", cliche()); write("honesta-hero.svg", honesta()); write("distribuicao.svg", distribuicao())
    write("anotando.svg", anotando()); write("servidores.svg", servidores()); write("cadeia.svg", cadeia()); write("rebus.svg", rebus()); minis()
    print("ok", sorted(p.name for p in OUT.glob("*.svg")))
