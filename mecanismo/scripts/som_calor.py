# Som do Short do golpe de calor: narração em -14 LUFS + efeitos pontuais bem abaixo da voz (sem trilha de fundo).
import subprocess, numpy as np, os, wave
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
SR = 48000; DUR = 71.95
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
voz = ler(f"{R}/calorHud/voz.wav")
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
F = json.load(open(f"{R}/../src/calorHud/fala.json", encoding="utf8")); I = F["ini"]
def q(p, d=0): return next(x["f"] for x in F["fala"] if x["f"] >= d and x["w"].lower().strip(".,?!:") == p)
def s(f): return f / 30
W, G = K("whooshes/whoosh-fast-medium"), O("grave_curto")
GANHO = 7.25
def som_em(w, d, p, db, **k): poe(s(q(w, d)), p, db, **k)
R0 = q("e", q("mental")) - 5
poe(0, K("booms-and-bass/boom-hit-soft"), -8, 1.6)
for i in range(7): poe(s(1 + i * 6), K("digital/digital-blip-subtle"), -13)
CASA, AL, LI, SO = q("pode"), q("acontecer", 1100) - 10, q("como", 800), q("enquanto")
CORTES = [CASA - 5, q("é", q("direto")) - 5, q("são") - 5, R0, q("quem", q("gestantes")) - 7, q("alguns") - 5, LI - 5, q("mas") - 5, AL, q("ligue") - 5, SO - 5, q("se", q("fresca")) - 5, q("dia", q("líquido")) - 10, q("evite") - 5, q("fuja") - 7, q("manda") - 5, I["siga"] - 5]
for c in CORTES: poe(s(c) - .15, W, -14)
som_em("casa", 0, G, -10); som_em("sem", CASA, K("digital/digital-power-down"), -14, corta=.9)
poe(s(q("perdendo")), K("data/data-bar-grow"), -12); poe(s(q("perdendo") + 6), K("risers-and-fallers/riser-1s-soft"), -14); poe(s(q("temperatura")), O("alerta"), -16, .9)
poe(s(q("são")), K("digital/digital-scan-subtle"), -12, 1.2)
SIN = [q("temperatura", q("são")), q("dor"), q("tontura"), q("enjoo"), q("pulso"), q("visão"), q("confusão")]
for x in SIN: poe(s(x), K("interface/click-toggle-on-soft"), -10); poe(s(x) - .1, K("whooshes/whoosh-fast-soft"), -16)
poe(s(SIN[1]), G, -12); poe(s(SIN[2]), K("bounce-spin-zoom/move-spin"), -14, .8); poe(s(SIN[3]), K("shape-changes/transform-morph"), -14, .8)
for i in range(3): poe(s(SIN[4] + 4 + i * 10), O("coracao"), -11, .33)
poe(s(SIN[5]), K("digital/digital-glitch-subtle"), -14, .7); poe(s(SIN[6]), K("digital/digital-interference"), -18, .8)
for w in ("idosos", "crianças", "gestantes", "diabetes", "pressão", "rim", "coração"): poe(s(q(w, R0)), K("digital/digital-blip-subtle"), -12)
poe(s(q("alguns")), K("pops/pop-small-in"), -12); poe(s(q("remédios")), K("pops/pop-small-in"), -13)
som_em("lítio", 0, O("ding"), -15); poe(s(q("mais", LI)), K("shape-changes/transform-empty"), -13); som_em("desidratar", 0, G, -11)
poe(s(q("nunca")), K("notifications/notification-attention-soft"), -13)
for w in ("confusão", "desmaio", "convulsão"): poe(s(q(w, AL)), G, -9)
poe(s(q("ligue")), O("alerta"), -14, 1.3); poe(s(q("192")), K("impacts/impact-medium-soft"), -11)
poe(s(q("lugar")), K("whooshes/whoosh-slow-soft"), -13); poe(s(q("tire")), K("foley/foley-fabric-slide"), -10); poe(s(q("molhe")), K("everyday-props/props-splash"), -12, 1.6); poe(s(q("água", SO)), O("gota"), -12)
poe(s(q("não", SO)), K("digital/digital-denied"), -11); poe(s(q("não", SO)), G, -10)
poe(s(q("beba")), K("shape-changes/transform-fill"), -12, 1.5); poe(s(q("sede")), O("ding"), -16)
poe(s(q("evite")), O("vidro_tilintar"), -13, 1.0); poe(s(q("álcool") + 4), K("digital/digital-denied"), -12)
poe(s(q("fuja")), K("booms-and-bass/boom-hit-soft"), -12, 1.2)
poe(s(q("manda")), K("notifications/notification-message-out-soft"), -11); poe(s(q("idosa")), K("notifications/notification-message-in-soft"), -11)
poe(s(q("dicas")), O("pop"), -14); poe(s(I["consulte"] - 3), O("pop"), -15); poe(70.55, K("logo-stings/sting-bright-short"), -9, 1.38)
voz_so = os.path.join(R, "calorHud", "mix_bruto.wav")
y = np.clip(base + fx, -1, 1)
with wave.open(voz_so, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voz_so, "-af", f"aresample=192000,volume={GANHO}dB,alimiter=limit=0.80:level=false:attack=2:release=60,aresample=48000", f"{R}/calorHud/mix.wav"], check=True)
os.remove(voz_so)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{R}/calorHud/mix.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print(r[r.rfind("Summary"):])
