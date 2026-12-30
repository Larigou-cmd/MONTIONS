# Som da anestesia: narração em -14 LUFS + efeitos pontuais bem abaixo da voz (sem trilha de fundo).
import subprocess, numpy as np, os, wave
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public")
SR = 48000; DUR = 382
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
voz = ler(f"{R}/anestesia/narracao.mp3")
base = np.zeros((SR * DUR, 2), np.float32); n = min(len(voz), len(base)); base[:n] = voz[:n]
rv = np.sqrt((voz ** 2).mean())
fx = np.zeros_like(base)
def poe(t, p, db=-12, corta=None, fade=0.25):
    x = som(p) * rv * 10 ** (db / 20)
    if corta: x = x[: int(corta * SR)]
    x = x.copy(); f = min(len(x), int(fade * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(t * SR); m = min(len(x), len(fx) - i)
    if m > 0: fx[i:i + m] += x[:m]
W, G = O("whoosh"), O("grave_curto")
# passagens de câmera
for t in (10.3, 19.9, 91.6, 101.2, 105.0, 108.2, 125.6, 131.1, 133.4, 162.6, 200.9, 208.4, 295.6, 316.3, 362.8): poe(t - 0.08, W, -13)
poe(0.0, K("booms-and-bass/boom-hit-soft"), -8, 2.5); poe(14.4, K("digital/digital-signal-drop"), -13)
poe(22.2, K("digital/digital-power-down"), -14)
for t in (32.0, 34.7, 37.8, 41.5): poe(t, K("data/data-number-land"), -11)
for i in range(4): poe(44.9 + i * 0.35, O("pop"), -13)
poe(50.8, O("ding"), -14)
poe(60.4, K("cinematic-hits/cinematic-drum-big"), -11, 3); poe(64.2, K("everyday-props/props-page-turn"), -13)
poe(69.6, O("vidro_tilintar"), -15); poe(79.8, O("vidro_tilintar"), -17); poe(83.2, K("booms-and-bass/boom-drop-soft"), -12, 2)
poe(88.3, G, -10); poe(92.0, O("gota"), -13); poe(94.2, O("gota"), -15)
poe(97.2, O("pop"), -11)
for i in range(10): poe(99.4 + i * 0.05, O("pop"), -17)
for t in (103.6, 104.4, 107.0, 107.8): poe(t, O("coracao"), -10)
for t in (101.5, 105.4, 108.8): poe(t, K("interface/click-tap-soft"), -13)
poe(111.1, K("data/data-number-land"), -11); poe(113.9, K("data/data-countup-short"), -15, 1.2); poe(114.9, K("data/data-number-land"), -12)
for i in range(7): poe(121.9 + i * 0.52, O("tique"), -11 - i * 1.8)
poe(125.0, K("digital/digital-power-down"), -13)
poe(129.2, K("interface/click-mouse-medium"), -9); poe(129.35, O("ding"), -13)
poe(134.0, O("zap"), -17, 1.2); poe(145.6, O("trava"), -12); poe(146.4, O("portao"), -12)
for i in range(6): poe(147.6 + i * 0.36, O("gota"), -17)
poe(153.5, O("trava"), -12); poe(154.0, O("portao"), -15)
for i in range(5): poe(158.3 + i * 0.3, O("gota"), -18)
poe(160.8, K("impacts/impact-medium-soft"), -12)
poe(175.2, K("interface/click-toggle-on-soft"), -12); poe(177.0, K("interface/click-toggle-on-soft"), -12)
poe(178.5, K("digital/digital-process-subtle"), -16, 1.2); poe(179.8, K("digital/digital-denied"), -14)
poe(181.3, O("ding"), -15); poe(186.3, K("digital/digital-scan-subtle"), -17, 2); poe(189.0, K("booms-and-bass/bass-rumble-short"), -14, 2)
poe(194.6, K("interface/click-tap-medium"), -13)
for i, t in enumerate((201.6, 203.0)): poe(t, O("coracao"), -13)
poe(211.0, K("digital/digital-power-down"), -16); poe(226.6, G, -11); poe(234.4, K("booms-and-bass/bass-sub-drop-short"), -14, 2)
poe(239.6, O("pop"), -12); poe(243.9, O("pop"), -14); poe(244.6, O("pop"), -14)
poe(246.0, O("alerta"), -17); poe(257.8, K("data/data-countup-medium"), -16, 1.8); poe(259.6, K("data/data-number-land"), -11)
poe(261.1, K("bounce-spin-zoom/move-zoom-out"), -14); poe(262.2, O("ding"), -14)
poe(266.5, K("impacts/impact-light-soft"), -13); poe(269.4, K("data/data-bar-grow"), -16, 1); poe(270.1, K("impacts/impact-deep-soft"), -12)
for t in (276.0, 276.9, 277.6): poe(t, K("digital/digital-blip-subtle"), -14)
for i in range(4): poe(285.2 + i * 0.55, O("tique"), -15)
for t in (288.3, 289.7, 291.1): poe(t, O("gota"), -13)
poe(293.6, O("trava"), -12); poe(301.3, K("appear-and-vanish/appear-dissolve"), -16)
for i in range(4): poe(308.3 + i * 0.55, O("tique"), -16)
poe(312.7, K("data/data-decrease-medium"), -16, 2); poe(315.2, K("data/data-number-land"), -12)
for t in (319.2, 320.5, 323.4, 324.3): poe(t, K("data/data-number-land"), -13)
poe(328.3, K("digital/digital-denied"), -15); poe(331.6, G, -11); poe(334.0, G, -12)
poe(338.2, K("foley/foley-paper-slide"), -9)
for t in (342.35, 345.85, 347.15, 349.35): poe(t, O("caneta_clique"), -13)
poe(352.8, O("alerta"), -17); poe(361.9, G, -10); poe(364.6, K("digital/digital-power-up"), -15)
poe(367.1, K("appear-and-vanish/appear-burst"), -14); poe(371.4, O("pop"), -13); poe(376.3, O("pop"), -14); poe(379.3, O("sting"), -9)
voz_so = os.path.join(R, "anestesia", "mix_bruto.wav")
y = np.clip(base + fx, -1, 1)
with wave.open(voz_so, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voz_so, "-af", "volume=1.3dB,alimiter=limit=0.84:level=false,aresample=48000", f"{R}/anestesia/mix.wav"], check=True)
os.remove(voz_so)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{R}/anestesia/mix.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print(r[r.rfind("Summary"):])
