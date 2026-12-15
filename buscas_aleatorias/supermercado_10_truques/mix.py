# Voz + ambiente de mercado + efeitos reais (todos CC0, Openverse/Freesound)
import subprocess, re
V="../voz.mp4"; D=174.6
CORTES=[13.9,27.07,40.9,54.33,67.9,80.63,95.17,107.87,123.03,136.6,149.27,161.3]
# arquivo, inicio, duração, dB relativo, fade in, fade out, pular início (s)
S=[("ambiente",0,D,-24,2,4,0),("relogio",1.0,4.0,-16,0.3,1,0),("nota",8.3,3.0,-14,0.05,0.6,0),("caixa",10.0,1.6,-15,0.01,0.6,0),
("relogio",14.3,3.5,-17,0.3,1,0),("porta",27.2,3.5,-14,0.1,1,0),("carrinho",41.2,5,-17,0.4,1,0),("carrinho",58.5,6,-13,0.3,1.2,0),
("carrinho",68.2,5,-18,0.5,1,0),("pao",95.4,4,-18,0.6,1.5,0),("bip",109.0,1.2,-15,0.01,0.3,0),("bip",123.3,1.2,-16,0.01,0.3,0),
("caixa",134.0,1.6,-15,0.01,0.6,0),("bip",137.0,1.2,-14,0.01,0.3,0),("bip",140.5,1.2,-16,0.01,0.3,0),("porta",149.5,3,-16,0.2,1,0),
("nota",161.5,2.5,-17,0.05,0.6,0)]
S+=[("whoosh",t-0.25,0.9,-17,0.01,0.4,0) for t in CORTES]
def pico(f):
    r=subprocess.run(["ffmpeg","-i",f+".mp3","-t","20","-af","silenceremove=start_periods=1:start_threshold=-45dB,volumedetect","-f","null","-"],capture_output=True,text=True,errors="ignore").stderr
    return float(re.search(r"max_volume: (-?[\d.]+)",r).group(1))
P={n:pico(n) for n in {s[0] for s in S}}
inp=["-i",V]; fc=["[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[voz][chave]"]; lab=""
for i,(n,t,d,db,fi,fo,sk) in enumerate(S,1):
    lp=",aloop=loop=-1:size=2e9" if n=="ambiente" else ""
    inp+=["-i",n+".mp3"]
    fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo{lp},silenceremove=start_periods=1:start_threshold=-45dB,atrim={sk}:{sk+d},asetpts=PTS-STARTPTS,volume={-3-P[n]+db:.1f}dB,afade=t=in:d={fi},afade=t=out:st={d-fo}:d={fo},adelay={int(max(0,t)*1000)}:all=1[s{i}]"); lab+=f"[s{i}]"
fc+=[f"{lab}amix=inputs={len(S)}:duration=longest:normalize=0,apad,atrim=0:{D}[fx]",
"[fx][chave]sidechaincompress=threshold=0.04:ratio=3:attack=20:release=350[duck]",
"[voz][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]"]
subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(fc),"-map","0:v","-map","[out]","-c:v","copy","-c:a","aac","-b:a","192k","../10_truques_do_supermercado.mp4"],check=True)
