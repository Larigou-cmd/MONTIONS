# Efeitos reais do vídeo da final da Copa do Brasil 2026. Sem trilha de fundo. Tempos tirados de dados.json (já com +0,3 s).
# Uso: python efeitos_reais.py <pasta audio> <dados.json>
# Fontes: apito (SpliceSound, CC0, Wikimedia), torcida de estádio (Kj1595, CC BY-SA 4.0, Wikimedia),
# multidão e aplausos (Freesound, CC0, do elevador), whoosh e pop (Freesound, CC0), papel e impacto (SFX Kit Wyzowl, CC0).
import glob, json, subprocess, sys, numpy as np, wave

SR = 48000
PASTA, DADOS = sys.argv[1], sys.argv[2]
d = json.load(open(DADOS, encoding="utf-8"))
buf = np.zeros(int((d["dur"] + 0.5) * SR))
_cache = {}


def ler(nome):
    if nome not in _cache:
        arq = glob.glob(f"{PASTA}/sfx/{nome}.*")[0]
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
        x = np.frombuffer(b, np.float32).astype(np.float64)
        _cache[nome] = x / (np.abs(x).max() + 1e-9)
    return _cache[nome]


def poe(nome, t, db, ini=0.0, dur=None, fade_in=0.01, fade_out=0.05):
    x = ler(nome)[int(ini * SR):]
    if dur is not None:
        x = x[:int(dur * SR)]
    x = x.copy()
    a, b = int(fade_in * SR), int(fade_out * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t * SR)
    x = x[:max(0, len(buf) - i)]
    buf[i:i + len(x)] += x * 10 ** (db / 20)


C = d["cenas"]
M = {c["marca"]: c for c in C}
dur = lambda c: c["fim"] - c["ini"]
# abertura: apito e torcida
poe("apito", 0.05, -6, dur=1.2, fade_out=0.3)
poe("torcida", 0.0, -16, ini=1.0, dur=C[0]["fim"] + 0.3, fade_in=0.3, fade_out=0.5)
# jogo único: estádio ao fundo
poe("multidao", M["jogo único"]["ini"], -24, dur=dur(M["jogo único"]), fade_in=0.6, fade_out=0.6)
# pênalti no VAR: apito na marcação, impacto na mão, torcida no gol
poe("multidao", M["VAR"]["ini"], -26, dur=dur(M["VAR"]), fade_in=0.6, fade_out=0.6)
mao, gol1 = M["VAR"]["times"]
poe("impact-heavy-soft", mao["t"], -12)
poe("apito", M["VAR"]["ini"] + 6.4, -12, dur=0.7, fade_out=0.2)
poe("impact-heavy-soft", gol1["t"], -10)
poe("torcida", gol1["t"] + 2.8, -15, ini=3.0, dur=3.0, fade_in=0.2, fade_out=1.0)
# 2 x 0 e 2 x 1: impacto e torcida
for m in ("intervalo", "reagiu"):
    t = M[m]["times"][0]["t"]
    poe("impact-heavy-soft", t, -10)
    poe("torcida", t + 0.1, -16, ini=6.0, dur=2.6, fade_in=0.2, fade_out=0.9)
# expulsão: apito e impacto
t = M["um a menos"]["times"][0]["t"]
poe("apito", t + 0.2, -10, dur=0.9, fade_out=0.3)
poe("impact-heavy-soft", t + 0.2, -9)
poe("multidao", M["um a menos"]["ini"], -24, dur=dur(M["um a menos"]), fade_in=0.6, fade_out=0.8)
# campeão: apito final do jogo, aplausos e torcida
c = M["Palmeiras"]
poe("apito", c["ini"] - 0.1, -9, dur=2.4, fade_out=0.6)
poe("aplausos", c["ini"] + 0.2, -16, ini=0.4, dur=dur(c), fade_in=0.4, fade_out=0.6)
poe("torcida", c["ini"], -19, ini=5.0, dur=dur(c), fade_in=0.4, fade_out=0.6)
# taças, prêmio e próximo jogo: pop em cada cartão
for m in ("3 taças", "prêmio", "para"):
    for t in M[m]["times"]:
        poe("pop", t["t"], -22)
# troca de cena
for c in C[1:]:
    poe("foley-paper-slide", c["ini"] - 0.15, -10)
    poe("whoosh", c["ini"] - 0.2, -20)

pk = np.abs(buf).max()
if pk > 0.95:
    buf *= 0.95 / pk
with wave.open(f"{PASTA}/efeitos_reais.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype(np.int16).tobytes())
print("ok", round(float(pk), 3), round(len(buf) / SR, 2))
