# Efeitos reais CC0 para o vídeo do micro-ondas. Sem trilha de fundo.
# Fontes: Wikimedia Commons via Openverse (micro-ondas Panasonic, radar, borbulhar, pingos), Freesound (reaproveitados
# do elevador) e SFX Kit da Wyzowl (CC0). O Freesound bloqueou downloads em 30/11/2026.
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
poe("radar_busca", 3.95, -4, ini=2.1, dur=9.0, fade_out=0.3)  # pings reais de radar a cada 3 s
# chocolate derretendo
poe("pingos_agua", 2.2, -8, ini=0.0, dur=1.6, fade_out=0.2)
poe("pingos_agua", 12.6, -4, ini=1.8, dur=0.5, fade_out=0.1)
poe("pingos_agua", 13.15, -6, ini=5.4, dur=0.5, fade_out=0.1)
# "tubo ligado"
poe("digital-power-up", 10.6, -20)

# micro-ondas de hoje: paredes voando e porta abrindo
poe("micro_panasonic", 16.85, -6, ini=1.1, dur=0.7, fade_out=0.15)  # trinco real da porta
for k, t in enumerate((17.0, 17.15, 17.3, 17.45)):
    poe("whoosh", t, -20 - k)
# micro-ondas ligado: zumbido + prato girando
poe("micro_panasonic", 17.95, 0, ini=5.15, dur=0.4, fade_out=0.1)  # bipe real do botão
poe("micro_panasonic", 18.3, 0, ini=11.0, dur=14.08, fade_in=0.3, fade_out=0.3)  # zumbido real ligado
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
poe("borbulha_agua", 52.95, 0, ini=2.0, dur=3.3, fade_in=0.15, fade_out=0.3)

# prato girando visto de cima
poe("engrenagem", 60.84, -30, ini=2, dur=2.6, fade_in=0.3, fade_out=0.4)

# Radarange: 340 quilos
poe("impact-heavy-firm", 67.64, -8)
poe("impacto_metal", 67.66, -20, dur=0.8, fade_out=0.3)

# final: micro-ondas funcionando e apitando
poe("micro_panasonic", 69.96, -2, ini=14.0, dur=4.3, fade_in=0.3, fade_out=0.2)
poe("micro_panasonic", 74.2, -2, ini=30.7, dur=2.95, fade_out=0.1)  # bipes reais de fim

pk = np.abs(buf).max()
if pk > 0.95:
    buf *= 0.95 / pk
with wave.open(f"{PASTA}/efeitos_reais.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype(np.int16).tobytes())
print("ok", round(float(pk), 3))
