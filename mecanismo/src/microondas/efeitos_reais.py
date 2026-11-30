# Efeitos reais CC0 para o vídeo do micro-ondas. Sem trilha de fundo.
# Fontes: Freesound (reaproveitados do elevador) e SFX Kit da Wyzowl (CC0). O Freesound bloqueou downloads em 30/11/2026.
# Uso: python efeitos_reais.py <pasta audio>   (lê audio/sfx/*, grava audio/efeitos_reais.wav)
# Mixagem: efeitos com volume -10 dB e sidechain pela voz (ratio 8), sem trilha; master -14 LUFS.
import glob, subprocess, sys, numpy as np, wave

SR = 48000
DUR = 77.3
PASTA = sys.argv[1]
buf = np.zeros(int(DUR * SR))
T = lambda t: t + 0.3  # narração entra com 0,3 s de atraso
_cache = {}


def ler(nome):
    if nome not in _cache:
        arq = glob.glob(f"{PASTA}/sfx/{nome}.*")[0]
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                           capture_output=True).stdout
        x = np.frombuffer(b, np.float32).astype(np.float64)
        _cache[nome] = x / (np.abs(x).max() + 1e-9)
    return _cache[nome]


def poe(nome, t0, db, ini=0.0, dur=None, fade_in=0.01, fade_out=0.05):
    x = ler(nome)[int(ini * SR):]
    if dur is not None:
        x = x[:int(dur * SR)]
    x = x.copy()
    a, b = int(fade_in * SR), int(fade_out * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    i = int(T(t0) * SR)
    x = x[:max(0, len(buf) - i)]
    buf[i:i + len(x)] += x * 10 ** (db / 20)


# laboratório de 1945: zumbido do tubo, radar apitando
poe("elevador_cabine", 0.0, -20, ini=2, dur=16.2, fade_out=0.4)
for t in (4.2, 5.7, 7.2, 8.7):
    poe("digital-scan-subtle", t, -24)
# chocolate derretendo
poe("props-drip", 2.3, -16)
poe("props-drip", 12.7, -12)
poe("props-drip", 13.25, -14)
# "tubo ligado"
poe("digital-power-up", 10.6, -20)

# micro-ondas de hoje: paredes voando e porta abrindo
poe("mechanical-latch-light", 16.9, -12)
for k, t in enumerate((17.0, 17.15, 17.3, 17.45)):
    poe("whoosh", t, -20 - k)
# micro-ondas ligado: zumbido + prato girando
poe("elevador_cabine", 18.2, -18, ini=10, dur=14.2, fade_in=0.4, fade_out=0.3)
poe("engrenagem", 18.4, -34, dur=13.9, fade_in=0.5, fade_out=0.3)
# ondas saindo do magnetron
for t in (19.2, 19.62, 20.04, 20.46):
    poe("digital-blip-subtle", t, -26)

# cortes de cena: whoosh discreto
for t in (3.98, 11.92, 14.28, 16.22, 19.06, 25.5, 28.9, 32.38, 40.6, 43.4, 52.9, 56.26, 63.56, 69.96):
    poe("whoosh", t - 0.25, -21)

# pop nos selos
for t in (3.98, 7.86, 10.7, 12.62, 16.68, 19.66, 21.06, 22.8, 25.82, 27.62, 29.74, 33.94, 34.78, 36.02,
          39.24, 46.06, 48.7, 51.58, 53.46, 55.26, 58.5, 59.7, 60.84, 65.56, 72.56, 73.56):
    poe("pop", t, -25)

# lasanha: corta ao meio, depois borbulha na borda
poe("mechanical-slider-light", 43.5, -14)
for k, t in enumerate(np.arange(53.0, 56.2, 0.32)):
    poe("notification-success-bubble" if k % 3 == 0 else "props-drip", t, -24 if k % 3 == 0 else -22, dur=0.5, fade_out=0.15)

# prato girando visto de cima
poe("engrenagem", 60.84, -30, ini=2, dur=2.6, fade_in=0.3, fade_out=0.4)

# Radarange: 340 quilos
poe("impact-heavy-firm", 67.64, -8)
poe("impacto_metal", 67.66, -20, dur=0.8, fade_out=0.3)

# final: micro-ondas funcionando e apitando
poe("elevador_cabine", 69.96, -20, ini=30, dur=4.4, fade_in=0.3, fade_out=0.3)
for t in (74.5, 75.05, 75.6):
    poe("tone-ding-high", t, -16, dur=0.35, fade_out=0.1)

pk = np.abs(buf).max()
if pk > 0.95:
    buf *= 0.95 / pk
with wave.open(f"{PASTA}/efeitos_reais.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype(np.int16).tobytes())
print("ok", round(float(pk), 3))
