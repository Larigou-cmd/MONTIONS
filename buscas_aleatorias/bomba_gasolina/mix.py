# Mixagem do Short "Bomba de gasolina": voz + efeitos reais (Openverse/Freesound, CC0), sem trilha.
# Efeitos reaproveitados do vídeo da maioridade (créditos em creditos_openverse.json).
# Uso: python mix.py
import json, os, re, subprocess

PASTA = os.path.dirname(os.path.abspath(__file__))
SFX = os.path.join(PASTA, "sfx")
VOZ = os.path.join(PASTA, "..", "narracao.mp3")
SAIDA = os.path.join(PASTA, "mix_final.wav")
DUR = 76.67

SOM = {  # arquivo: (início, duração, pico alvo dBFS)
    "teclado": (1.0, 3.0, -25), "clique2": (0.0, 0.3, -20), "whoosh1": (0.0, 0.45, -30),
    "bomba": (2.0, 6.0, -32), "derramar": (2.6, 6.5, -31), "bolhas": (4.6, 1.0, -30),
    "trava": (0.0, 0.48, -14),
}
ev = []
def add(nome, t, extra=0, lado=0): ev.append((nome, t, extra, lado))

add("bomba", 0.0); add("teclado", 2.45); add("clique2", 5.6, lado=.3)
for i, t in enumerate([6.6, 13.8, 18.5, 25.5, 32.3, 39.7, 45.6, 50.0, 59.9, 67.8]):
    add("whoosh1", t - .15, lado=.3 if i % 2 else -.3)
add("trava", 9.33, -4)                 # "dá aquele clique"
add("derramar", 6.7)                   # abastecendo
for t in [26.5, 28.0, 35.0, 36.6]: add("bolhas", t, lado=.3)   # ar subindo pelo tubinho
add("derramar", 32.4, -1); add("derramar", 39.7, -3)          # tanque enchendo
add("trava", 55.2)                     # o CLIQUE do vácuo
add("clique2", 72.6, -4, lado=.3)      # se inscreve

def pico(nome):
    ini, dur, _ = SOM[nome]
    r = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-i", os.path.join(SFX, nome + ".mp3"), "-af", f"atrim=start={ini}:duration={dur},volumedetect", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr
    return float(re.search(r"max_volume: (-?[\d.]+)", r).group(1))

picos = {n: pico(n) for n in SOM}
evs = sorted(ev, key=lambda e: e[1])
inp = ["-i", VOZ] + sum([["-ss", str(SOM[e[0]][0]), "-t", str(SOM[e[0]][1]), "-i", os.path.join(SFX, e[0] + ".mp3")] for e in evs], [])
idx = {n: i + 1 for i, n in enumerate(SOM)}
fmt = "aresample=48000,aformat=channel_layouts=stereo"
fc = [f"[0:a]{fmt},volume=6dB,alimiter=limit=0.85:level=disabled[voz]"]
canais = []
for k, (nome, t, extra, lado) in enumerate(evs):
    ini, dur, alvo = SOM[nome]
    ganho = alvo + extra - picos[nome]
    esq, dir_ = min(1.0, 1 - lado), min(1.0, 1 + lado)
    fc.append(f"[{k + 1}:a]{fmt},pan=stereo|c0={esq:.2f}*c0+{esq:.2f}*c1|c1={dir_:.2f}*c0+{dir_:.2f}*c1,asetpts=PTS-STARTPTS,volume={ganho:.1f}dB,afade=t=in:d=0.01,afade=t=out:st={dur - min(.3, dur / 3)}:d={min(.3, dur / 3)},adelay={int(max(0, t) * 1000)}:all=1[e{k}]")
    canais.append(f"[e{k}]")
fc.append("".join(canais) + f"amix=inputs={len(canais)}:duration=longest:normalize=0,apad,atrim=0:{DUR}[fx]")
fc.append(f"[voz]apad,atrim=0:{DUR}[vz];[vz][fx]amix=inputs=2:duration=first:normalize=0[pre]")
PRE = os.path.join(PASTA, "_pre_mix.wav")
subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fc), "-map", "[pre]", "-ar", "48000", "-c:a", "pcm_s16le", PRE], check=True)
r = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-i", PRE, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r, re.S).group(0))
norm = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", PRE, "-af", norm, "-ar", "48000", "-c:a", "pcm_s16le", SAIDA], check=True)
os.remove(PRE)
print("eventos:", len(ev), "| medido antes:", m["input_i"], "LUFS")
