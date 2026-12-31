# Som do Short da anestesia: narração em -14 LUFS + efeitos pontuais bem abaixo da voz (sem trilha de fundo).
import subprocess, numpy as np, os, wave
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
SR = 48000; DUR = 62.37
def ler(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
def rms_max(x, j=2400):
    m = (x ** 2).mean(1); n = max(1, len(m) // j)
    return np.sqrt(max(m[i * j:(i + 1) * j].mean() for i in range(n)) + 1e-12)
O = lambda n: f"{R}/sfx_openverse/{n}.mp3"
K = lambda n: f"{R}/sfxkit/sfx-kit-main/sounds/{n}.wav"
C = {}
def som(p):
    if p not in C:
        x = ler(p); C[p] = x / rms_max(x)
    return C[p]
voz = ler(f"{R}/anestesiaShort/voz.wav")
base = np.zeros((int(SR * DUR), 2), np.float32); n = min(len(voz), len(base)); base[:n] = voz[:n]
rv = np.sqrt((voz ** 2).mean())
fx = np.zeros_like(base)
def poe(t, p, db=-12, corta=None, fade=0.25):
    x = som(p) * rv * 10 ** (db / 20)
    if corta: x = x[: int(corta * SR)]
    x = x.copy(); f = min(len(x), int(fade * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(t * SR); m = min(len(x), len(fx) - i)
    if m > 0: fx[i:i + m] += x[:m]
import json
F = json.load(open(f"{R}/../src/anestesiaShort/fala.json", encoding="utf8")); I = F["ini"]
def q(p, d=0): return next(x["f"] for x in F["fala"] if x["f"] >= d and x["w"].lower().strip(".,?!") == p)
def s(f): return f / 30
W, G = K("whooshes/whoosh-fast-medium"), O("grave_curto")
poe(0.0, K("booms-and-bass/boom-hit-soft"), -8, 1.6)
for i in range(1, 7): poe(s(i * 15), O("tique"), -8 - i); poe(s(i * 15), K("booms-and-bass/boom-hit-soft"), -17 - i, .5)
poe(s(q("quase")), K("digital/digital-power-down"), -12)
CORTES = [I["sono"], q("se", I["sono"]) - 5, q("é", q("corte")) - 6, q("e", q("desfazer")) - 5, I["cidade"] - 5, q("o", q("completa")) - 6, I["acordar"] - 4, I["surpresa"] - 3, I["medo"] - 5, I["siga"] - 5]
for c in CORTES: poe(s(c) - .15, W, -13)
poe(s(q("sono")), O("vidro_tilintar"), -9, 1.6); poe(s(q("sono")), K("impacts/impact-medium-soft"), -11)
poe(s(q("corte")), O("alerta"), -14, 1.1); poe(s(q("corte")), G, -9)
for i in range(7): poe(s(q("provocado") - 4 + i * 4), O("tique"), -13)
for i in range(4): poe(s(q("controla") + i * 5), O("tique"), -13)
poe(s(q("desfazer")), K("digital/digital-power-down"), -14, 1); poe(s(q("desfazer") + 14), O("ding"), -14)
C4 = CORTES[3]; poe(s(C4 + 2), K("digital/digital-scan-subtle"), -12, 1.6)
for i in range(6): poe(s(q("não", C4) + i * 4), K("digital/digital-blip-subtle"), -14)
poe(s(q("param") + 6), O("zap"), -13, .9); poe(s(q("param") + 14), K("digital/digital-denied"), -14)
SP = q("são"); poe(s(SP - 18), K("risers-and-fallers/riser-1s-soft"), -14); poe(s(SP + 6), K("booms-and-bass/boom-hit-soft"), -11, 1.5)
for i in range(4): poe(s(q("cada") + i * 11), K("digital/digital-blip-subtle"), -15)
poe(s(q("com", q("telefone")) + 4), K("digital/digital-power-down"), -12)
for p in ("mooca", "pinheiros"): poe(s(q(p)), K("interface/click-toggle-on-soft"), -9); poe(s(q(p)), O("ding"), -17)
X = q("não", q("ligação")); poe(s(q("ligação")), K("digital/digital-process-subtle"), -14, .8); poe(s(X), K("digital/digital-denied"), -10); poe(s(X), G, -10)
for i in range(3): poe(s(CORTES[5] + 6 + i * 15), O("coracao"), -13, .5)
N = q("ninguém", CORTES[5])
for i in range(4): poe(s(N - 3 + i * 3), O("pop"), -12)
poe(s(q("peças")), W, -14)
poe(s(I["acordar"]), K("booms-and-bass/boom-hit-soft"), -10, 1.3); poe(s(q("surpresa")), K("appear-and-vanish/appear-burst"), -13)
S = q("ele", I["surpresa"]); poe(s(S + 6), K("whooshes/whoosh-slow-soft"), -13)
poe(s(q("músculo")), O("gota"), -11); poe(s(q("gordura")), O("gota"), -11)
P = q("percebe"); poe(s(P), O("ding"), -11); poe(s(P), G, -12); poe(s(q("dá")), K("booms-and-bass/boom-hit-soft"), -8, 1.8)
poe(s(q("dicas")), O("pop"), -13); poe(s(I["consulte"] - 3), O("pop"), -14); poe(59.9 + 1.0, O("sting"), -9, 1.45)
voz_so = os.path.join(R, "anestesiaShort", "mix_bruto.wav")
y = np.clip(base + fx, -1, 1)
with wave.open(voz_so, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voz_so, "-af", "volume=1.3dB,alimiter=limit=0.84:level=false,aresample=48000", f"{R}/anestesiaShort/mix.wav"], check=True)
os.remove(voz_so)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{R}/anestesiaShort/mix.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print(r[r.rfind("Summary"):])
