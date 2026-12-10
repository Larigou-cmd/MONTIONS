import subprocess
V = "../sua_vida_em_cada_nivel_do_bope_v2.mp4"
D = 266.77
inp = ["-i", V, "-i", "trilha.mp3", "-i", "chuva.mp3", "-i", "helicoptero.mp3", "-i", "aplauso.mp3", "-i", "radio.mp3"] + sum([["-i", n+".mp3"] for n in ["porta","bumbo","prova","apito","sirene","agua","portao","carro","telefone"]], [])
fmt = "aresample=48000,aformat=channel_layouts=stereo"
fc = [f"[0:a]{fmt},asplit=2[voz][chave]"]
# trilha: ~10 dB abaixo da voz nas pausas, abaixa sob a fala; mais forte no gancho/curso/formatura, calma no negociador
vol = "if(lt(t,15),1.25,if(between(t,72,118),1.15,if(between(t,119,131),1.35,if(between(t,174,201),0.65,1))))"
fc.append(f"[1:a]{fmt},atrim=0:{D},volume=-11dB,volume='{vol}':eval=frame,afade=t=in:d=1.5,afade=t=out:st={D-5}:d=5[mus]")
sfx = []
import re
ARQ = [inp[i+1] for i in range(0, len(inp), 2)]
def pico(i):
    r = subprocess.run(["ffmpeg", "-i", ARQ[i], "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr
    return float(re.search(r"max_volume: (-?[\d.]+)", r).group(1))
def add(nome, i, t, db, dur, fin=0.02, fout=0.5):
    ganho = -3 - pico(i) + db
    fc.append(f"[{i}:a]{fmt},silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:{dur},volume={ganho:.1f}dB,afade=t=in:d={fin},afade=t=out:st={dur-fout}:d={fout},adelay={int(t*1000)}:all=1[{nome}]")
    sfx.append(f"[{nome}]")
add("chuva", 2, 0.0, -9, 17, 0.3, 3)
add("heli", 3, 139.47, -17, 9, 1.5, 3)
add("palma", 4, 119.97, -10, 6, 0.3, 2)
add("radio", 5, 201.27, -9, 3)
for k, t in enumerate([8.4, 108.23]): add(f"porta{k}", 6, t, -5, 3, 0.01, 1.5)
for k, t in enumerate([44.47, 72.87, 117.97, 147.83, 174.3, 200.83]): add(f"bumbo{k}", 7, t, -5, 1.8)
add("prova", 8, 44.9, -8, 8, 0.8, 1.5)
add("apito", 9, 52.9, -11, 0.5, 0.01, 0.1)
add("sirene", 10, 63.13, -13, 2.5, 0.05, 0.8)
add("agua", 11, 92.37, -9, 4.5, 0.4, 1.2)
add("portao", 12, 102.93, -9, 4, 0.1, 1.0)
add("carro", 13, 135.27, -10, 5, 0.8, 1.5)
add("telefone", 14, 194.53, -13, 2.2, 0.01, 0.4)
fc.append("".join(sfx) + f"amix=inputs={len(sfx)}:duration=longest:normalize=0,apad,atrim=0:{D}[fx]")
fc.append("[mus][fx]amix=inputs=2:duration=first:normalize=0[fundo]")
fc.append("[fundo][chave]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[duck]")
fc.append("[duck]asplit=2[d1][d2]")
fc.append("[voz][d1]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]")
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fc),
    "-map", "0:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "../sua_vida_em_cada_nivel_do_bope_v2_COM_TRILHA.mp4",
    "-map", "[d2]", "so_fundo_v2.wav"], check=True)
