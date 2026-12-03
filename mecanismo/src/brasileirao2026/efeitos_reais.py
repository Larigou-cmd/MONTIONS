# Efeitos reais do vídeo do fim do Brasileirão. Sem trilha de fundo. Tempos tirados de dados.json (já com +0,3 s).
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
# abertura: apito e torcida
poe("apito", 0.05, -6, dur=1.2, fade_out=0.3)
poe("torcida", 0.0, -16, ini=1.0, dur=C[0]["fim"] + 0.3, fade_in=0.3, fade_out=0.5)
# campeão: torcida e aplausos
poe("aplausos", M["Flamengo"]["ini"] + 0.2, -16, ini=0.4, dur=M["Flamengo"]["fim"] - M["Flamengo"]["ini"], fade_in=0.4, fade_out=0.6)
poe("torcida", M["Flamengo"]["ini"], -20, ini=5.0, dur=M["Flamengo"]["fim"] - M["Flamengo"]["ini"], fade_in=0.4, fade_out=0.6)
# drama: multidão tensa baixinha e impacto em cada placar
poe("multidao", M["drama"]["ini"], -24, dur=M["virada no fim"]["fim"] - M["drama"]["ini"], fade_in=0.8, fade_out=0.8)
for t in M["drama"]["times"] + M["virada no fim"]["times"]:
    poe("impact-heavy-soft", t["t"], -10)
# rebaixados: impacto em cada time
for t in M["caiu"]["times"]:
    poe("impact-heavy-soft", t["t"], -12)
# sobem, Libertadores, Sul-Americana e Copa: pop em cada cartão
for c in (M["sobe"], M["Libertadores"], M["Sul-Americana"], M["Copa do Brasil"]):
    for t in c["times"]:
        poe("pop", t["t"], -22)
# Copa do Brasil: torcida ao fundo
poe("torcida", M["Copa do Brasil"]["ini"], -22, ini=7.0, dur=min(6.0, M["Copa do Brasil"]["fim"] - M["Copa do Brasil"]["ini"]), fade_in=0.6, fade_out=0.8)
# troca de cena
for c in C[1:]:
    poe("foley-paper-slide", c["ini"] - 0.15, -10)
    poe("whoosh", c["ini"] - 0.2, -20)
# apito final
poe("apito", C[-1]["fim"] - 0.6, -8, dur=2.4, fade_out=0.6)

pk = np.abs(buf).max()
if pk > 0.95:
    buf *= 0.95 / pk
with wave.open(f"{PASTA}/efeitos_reais.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype(np.int16).tobytes())
print("ok", round(float(pk), 3), round(len(buf) / SR, 2))
