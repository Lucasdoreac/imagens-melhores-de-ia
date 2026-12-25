#!/usr/bin/env python3
"""Adaptador de referência do estúdio (só biblioteca padrão). Guarda jobs e entrega resultados, com estados reais:
aguardando -> em-execucao -> concluido | falhou.  NÃO gera imagem: quem gera é um worker seu (diffusers, ComfyUI, Colab...),
que pega o job e devolve o resultado por este servidor. Sem chaves, sem custo, escuta só em 127.0.0.1.

  python3 estudio/adaptador/servidor.py servir [--porta 8793]
  python3 estudio/adaptador/servidor.py pendentes
  python3 estudio/adaptador/servidor.py entregar JOB_ID arquivo.png --modelo NOME [--versao V] [--seed N] [--tipo condicionada]
"""
import argparse, base64, hashlib, json, os, pathlib, re, sys, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

RAIZ = pathlib.Path(os.environ.get("ESTUDIO_JOBS", pathlib.Path.home() / ".cache" / "imagens-melhores-de-ia-jobs"))
ORIGENS = {"http://127.0.0.1:8792", "http://localhost:8792", "https://lucasdoreac.github.io"} | set(filter(None, os.environ.get("ESTUDIO_ORIGENS", "").split(",")))
SAUDE = {"formato": "imagens-melhores-de-ia/adaptador", "nome": "adaptador de referência (fila)", "versao": "1.0",
         "aceita": {"seed": True, "forca": True}, "nota": "Este servidor guarda jobs; a imagem vem de um worker externo."}
ID = re.compile(r"^[0-9a-f]{16}$")

def estado(id): p = RAIZ / id / "estado.json"; return json.loads(p.read_text()) if p.exists() else None
def grava(id, d): (RAIZ / id).mkdir(parents=True, exist_ok=True); (RAIZ / id / "estado.json").write_text(json.dumps(d, ensure_ascii=False, indent=1))

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def cors(self):
        o = self.headers.get("Origin", "")
        if o in ORIGENS:
            self.send_header("Access-Control-Allow-Origin", o); self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Headers", "Content-Type"); self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
            self.send_header("Access-Control-Allow-Private-Network", "true")
    def js(self, code, d):
        b = json.dumps(d, ensure_ascii=False).encode(); self.send_response(code); self.cors(); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_OPTIONS(self): self.send_response(204); self.cors(); self.end_headers()
    def do_GET(self):
        if self.path == "/saude": return self.js(200, SAUDE)
        m = re.fullmatch(r"/jobs/([0-9a-f]{16})(/resultado)?", self.path)
        if not m: return self.js(404, {"erro": "não encontrado"})
        e = estado(m[1])
        if not e: return self.js(404, {"erro": "job desconhecido"})
        if not m[2]: return self.js(200, e)
        arq = RAIZ / m[1] / "resultado.bin"
        if e["estado"] != "concluido" or not arq.exists(): return self.js(409, {"erro": "sem resultado ainda", "estado": e["estado"]})
        b = arq.read_bytes(); self.send_response(200); self.cors(); self.send_header("Content-Type", e.get("tipoMidia", "image/png")); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        if self.path != "/jobs": return self.js(404, {"erro": "não encontrado"})
        n = int(self.headers.get("Content-Length", 0))
        if n > 200_000_000: return self.js(413, {"erro": "grande demais"})
        try: d = json.loads(self.rfile.read(n)); job = d["job"]; arqs = d["arquivos"]
        except Exception: return self.js(400, {"erro": "JSON inválido"})
        if job.get("formato") != "imagens-melhores-de-ia/job": return self.js(400, {"erro": "formato de job desconhecido"})
        id = hashlib.sha256(json.dumps(job, sort_keys=True).encode()).hexdigest()[:16]
        pasta = RAIZ / id; pasta.mkdir(parents=True, exist_ok=True)
        for nome, b64 in arqs.items():
            if ".." in nome or nome.startswith("/") or not re.fullmatch(r"[\w./-]{1,120}", nome): return self.js(400, {"erro": "nome de arquivo inválido: " + nome})
            alvo = pasta / "pacote" / nome; alvo.parent.mkdir(parents=True, exist_ok=True); alvo.write_bytes(base64.b64decode(b64))
        for f in job.get("arquivos", []):
            real = pasta / "pacote" / f["nome"]
            if f["nome"] != "job.json" and (not real.exists() or hashlib.sha256(real.read_bytes()).hexdigest() != f["sha256"]): return self.js(400, {"erro": "hash não confere: " + f["nome"]})
        grava(id, {"id": id, "estado": "aguardando", "mensagem": "aguardando um worker pegar o job", "criado": time.strftime("%Y-%m-%dT%H:%M:%S"), "metodo": job.get("metodo")})
        self.js(201, {"id": id, "estado": "aguardando"})

def servir(porta): RAIZ.mkdir(parents=True, exist_ok=True); print(f"adaptador em http://127.0.0.1:{porta}  jobs em {RAIZ}"); ThreadingHTTPServer(("127.0.0.1", porta), H).serve_forever()
def pendentes():
    for p in sorted(RAIZ.glob("*/estado.json")):
        e = json.loads(p.read_text()); print(e["id"], e["estado"], e.get("metodo"), p.parent / "pacote")
def entregar(a):
    e = estado(a.job)
    if not e: sys.exit("job desconhecido")
    dados = pathlib.Path(a.arquivo).read_bytes(); (RAIZ / a.job / "resultado.bin").write_bytes(dados)
    e.update({"estado": "concluido", "mensagem": "entregue por " + (a.modelo or "worker"), "tipoResultado": a.tipo, "tipoMidia": "image/png" if dados[:4] == b"\x89PNG" else "image/jpeg",
              "metadados": {k: v for k, v in {"modelo": a.modelo, "versaoModelo": a.versao, "seed": a.seed, "sha256Resultado": hashlib.sha256(dados).hexdigest()}.items() if v}})
    grava(a.job, e); print("entregue", a.job)
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest="c", required=True)
    s = sp.add_parser("servir"); s.add_argument("--porta", type=int, default=8793); sp.add_parser("pendentes")
    d = sp.add_parser("entregar"); d.add_argument("job"); d.add_argument("arquivo"); d.add_argument("--modelo"); d.add_argument("--versao"); d.add_argument("--seed"); d.add_argument("--tipo", default="condicionada")
    a = ap.parse_args()
    {"servir": lambda: servir(a.porta), "pendentes": pendentes, "entregar": lambda: entregar(a)}[a.c]()
