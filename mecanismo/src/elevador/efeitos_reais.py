# Efeitos reais (Openverse / Freesound, CC0) para o vídeo do elevador. Sem trilha de fundo.
# Uso: python efeitos_reais.py <pasta audio>   (lê audio/sfx/*.mp3, grava audio/efeitos_reais.wav)
# Mixagem: efeitos com volume -10 dB e sidechain pela voz (ratio 8), sem trilha; master -14 LUFS.
import subprocess, sys, numpy as np, wave

SR = 48000
DUR = 70.5
PASTA = sys.argv[1]
buf = np.zeros(int(DUR * SR))
T = lambda t: t + 0.3  # narração entra com 0,3 s de atraso
_cache = {}


def ler(nome):
    if nome not in _cache:
        b = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{PASTA}/sfx/{nome}.mp3", "-ac", "1",
                            "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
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


# ambiente da cabine (zumbido do elevador), bem baixo
poe("elevador_cabine", 0.0, -18, ini=2, dur=4.4, fade_out=0.3)
poe("elevador_cabine", 9.5, -20, ini=10, dur=19.2, fade_in=0.4, fade_out=0.6)
poe("elevador_cabine", 63.4, -20, ini=40, dur=6.0, fade_in=0.4, fade_out=1.0)

# gancho: um cabo estala e a cabine dá um tranco
poe("chicote", 1.2, -10)
poe("impacto_metal", 1.28, -12, dur=1.2, fade_out=0.4)

# cortes de cena: whoosh discreto
for t in (4.4, 9.5, 13.1, 17.1, 23.0, 28.7, 35.8, 38.4, 42.6, 45.3, 49.65, 58.3, 63.4):
    poe("whoosh", t - 0.25, -20)
# paredes do prédio voando
for i in range(0, 9, 3):
    poe("whoosh", 7.6 + 0.13 * i, -18)

# pop nos selos
for t in (11.74, 14.04, 18.92, 21.68, 24.28, 25.38, 26.74, 30.82, 32.14, 39.6, 42.08, 43.36, 45.84, 52.98, 60.86):
    poe("pop", t, -24)

# motor e polia girando
poe("engrenagem", 13.1, -30, dur=4.0, fade_in=0.3, fade_out=0.5)
poe("engrenagem", 24.2, -30, ini=4, dur=4.4, fade_in=0.3, fade_out=0.5)

# todos os cabos arrebentam
for i in range(4):
    poe("chicote", 37.3 + 0.08 * i, -12 - 2 * i)
poe("impacto_metal2", 37.35, -14, dur=1.5, fade_out=0.5)
# queda: vento subindo
poe("vento_nevasca", 37.4, -20, ini=1, dur=8.2, fade_in=1.5, fade_out=0.3)

# limitador de velocidade girando e travando
poe("engrenagem", 38.4, -26, dur=4.2, fade_in=0.2, fade_out=0.2)
poe("catraca", 41.9, -18, dur=1.2, fade_out=0.3)
poe("impacto_metal", 43.35, -22, dur=0.8, fade_out=0.3)

# cunhas agarram o trilho: aço raspando, depois a parada
poe("raspa_longa", 45.6, -10, ini=0.25, dur=2.4, fade_out=0.6)
poe("impacto_metal2", 48.0, -16, dur=1.4, fade_out=0.6)
poe("ding_elevador", 48.76, -14)

# Otis em 1854: multidão, machado, plataforma cai uns centímetros, aplausos
poe("multidao", 49.65, -20, dur=9.0, fade_in=0.8, fade_out=0.8)
poe("machado", 59.3, -8, ini=0.2, dur=0.9, fade_out=0.3)
poe("impacto_metal", 60.55, -20, dur=0.8, fade_out=0.3)
poe("aplausos", 62.3, -30, ini=0.5, dur=4.5, fade_in=0.3, fade_out=1.5)
poe("ding_elevador", 63.4, -14)

pk = np.abs(buf).max()
if pk > 0.95:
    buf *= 0.95 / pk
with wave.open(f"{PASTA}/efeitos_reais.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype(np.int16).tobytes())
print("ok", round(float(pk), 3))
