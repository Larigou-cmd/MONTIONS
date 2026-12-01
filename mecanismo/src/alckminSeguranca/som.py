# Som do vídeo do Alckmin: narração cortada em dois pontos para entrar os memes, mais efeitos reais.
# Uso: python som.py <pasta audio>  -> grava voz_memes.wav e efeitos_reais.wav
# Efeitos: sirene real (Work With Sounds, CC BY 4.0, Wikimedia), papel e carimbo do SFX Kit Wyzowl (CC0),
# whoosh e pop do Freesound (CC0). Mixagem: efeitos -10 dB com sidechain pela voz; master -14 LUFS.
import glob, subprocess, sys, numpy as np, wave

SR = 48000
PASTA = sys.argv[1]
CORTE1, CORTE2, MEME1, MEME2 = 5.5, 59.25, 6.08, 5.25
NARR_DUR = 66.08
DUR = 0.3 + NARR_DUR + MEME1 + MEME2 + 1.2
vt = lambda t: t + 0.3 + (MEME1 if t >= CORTE1 else 0) + (MEME2 if t >= CORTE2 else 0)


def ler(arq, norm=True):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True).stdout
    x = np.frombuffer(b, np.float32).astype(np.float64)
    return x / (np.abs(x).max() + 1e-9) if norm else x


def grava(nome, x):
    with wave.open(f"{PASTA}/{nome}", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


# ---- voz + memes
narr = ler(f"{PASTA}/narracao_nassif.mp3", norm=False)
m1 = ler(f"{PASTA}/meme1.wav", norm=False) * 10 ** (-9 / 20)
m2 = ler(f"{PASTA}/meme2.wav", norm=False) * 10 ** (-13 / 20)
voz = np.zeros(int(DUR * SR))


def cola(x, t):
    i = int(t * SR)
    x = x[:max(0, len(voz) - i)]
    voz[i:i + len(x)] += x


c1, c2 = int(CORTE1 * SR), int(CORTE2 * SR)
cola(narr[:c1], 0.3)
cola(m1[:int(MEME1 * SR)], 0.3 + CORTE1)
cola(narr[c1:c2], vt(CORTE1))
cola(m2[:int(MEME2 * SR)], 0.3 + CORTE2 + MEME1)
cola(narr[c2:], vt(CORTE2))
grava("voz_memes.wav", voz)

# ---- efeitos (tempos da narração, passados para o tempo do vídeo)
fx = np.zeros_like(voz)
_cache = {}


def poe(nome, tv, db, ini=0.0, dur=None, fade_in=0.01, fade_out=0.05):
    if nome not in _cache:
        _cache[nome] = ler(glob.glob(f"{PASTA}/sfx/{nome}.*")[0])
    x = _cache[nome][int(ini * SR):]
    if dur is not None:
        x = x[:int(dur * SR)]
    x = x.copy()
    a, b = int(fade_in * SR), int(fade_out * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    i = int(tv * SR)
    x = x[:max(0, len(fx) - i)]
    fx[i:i + len(x)] += x * 10 ** (db / 20)


# sirene real sob "a segurança pública" e sob "o outro lado" (viaturas)
poe("sirene", vt(3.9), -12, ini=1.0, dur=1.6, fade_in=0.4, fade_out=0.2)
poe("sirene", vt(37.4), -16, ini=4.0, dur=2.2, fade_in=0.5, fade_out=0.6)
# troca de folha nos cortes de cena
for t in (0.3 + CORTE1, vt(CORTE1), vt(13.0), vt(20.5), vt(28.15), vt(37.35), vt(49.4), 0.3 + CORTE2 + MEME1, vt(CORTE2)):
    poe("foley-paper-slide", t - 0.2, -10)
    poe("whoosh", t - 0.22, -20)
# pop nas etiquetas
for t in (1.18, 4.3, 10.84, 11.58, 14.06, 16.04, 19.02, 22.76, 24.48, 25.9, 32.36, 33.64, 34.44, 41.84, 44.04,
          47.46, 48.28, 54.0, 55.74, 56.9, 61.62, 61.8, 62.58, 63.54):
    poe("pop", vt(t), -24)
# carimbos
for t in (7.62, 35.92):
    poe("impact-heavy-soft", vt(t), -8)
    poe("mechanical-latch-heavy", vt(t), -16)
# PF e PRF se juntando
poe("whoosh", vt(57.94), -14)
poe("impact-heavy-soft", vt(57.94) + 0.45, -14)

pk = np.abs(fx).max()
if pk > 0.95:
    fx *= 0.95 / pk
grava("efeitos_reais.wav", fx)
print("ok", round(DUR, 2), round(float(pk), 3))
