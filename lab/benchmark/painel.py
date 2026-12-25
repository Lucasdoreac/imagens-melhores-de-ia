"""Mini-benchmark: o MESMO painel de pontos SINTÉTICOS (3 grupos + 1 ponto incerto) por dois métodos sem modelo de imagem.
Pontos gerados aqui com semente fixa; nada representa dado real nem distribuição universal.
Uso: uv run --no-project --with pillow python lab/benchmark/painel.py  -> pontos.json, painel-pillow.png"""
import json, random, time, hashlib, pathlib
from PIL import Image, ImageDraw
AQUI = pathlib.Path(__file__).parent
W, H = 1200, 700
rng = random.Random(81)
GRUPOS = [("#227c78", 330, 250), ("#e2ad36", 760, 220), ("#bb4938", 480, 470)]
pts = [[round(gx + rng.gauss(0, 70)), round(gy + rng.gauss(0, 55)), c, round(rng.uniform(5, 9), 1)] for c, gx, gy in GRUPOS for _ in range(60)]
incerto = [1000, 440]
(AQUI / "pontos.json").write_text(json.dumps({"largura": W, "altura": H, "pontos": pts, "incerto": incerto}, separators=(",", ":")))
t = time.perf_counter()
S = 2
im = Image.new("RGB", (W * S, H * S), "#ffeac3"); d = ImageDraw.Draw(im)
d.rectangle((6 * S, 6 * S, (W - 6) * S, (H - 6) * S), outline="#192b2a", width=6 * S)
for x, y, c, r in pts: d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S), fill=c)
x, y = incerto; d.ellipse(((x - 16) * S, (y - 16) * S, (x + 16) * S, (y + 16) * S), outline="#192b2a", width=5 * S, fill="#e2ad36"); d.ellipse(((x - 5) * S, (y - 5) * S, (x + 5) * S, (y + 5) * S), fill="#192b2a")
im = im.resize((W, H), Image.Resampling.LANCZOS)
im.save(AQUI / "painel-pillow.png", optimize=True)
print("pillow_ms", round((time.perf_counter() - t) * 1000), hashlib.sha256((AQUI / "painel-pillow.png").read_bytes()).hexdigest())
