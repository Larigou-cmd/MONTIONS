# Voz + sons reais (CC0), sem trilha
import subprocess, re
V="../voz.mp4"; D=40.5
# arquivo, inicio, dur, db relativo, fade in, fade out
S=[("mar",0.0,3.6,-13,0.05,0.6),("gaivota",0.2,3.0,-17,0.2,0.8),("mar",3.35,5.95,-15,0.5,0.8),("gaivota",4.0,3.5,-19,0.5,1),
("mata",9.3,9.2,-14,0.6,0.8),("cobra",10.9,1.6,-14,0.05,0.5),("mar",18.5,7.3,-15,0.5,0.8),("mata",23.9,1.9,-14,0.2,0.4),
("cobra",24.5,1.2,-15,0.05,0.4),("mar",25.8,2.6,-17,0.3,0.5),("chuva",28.4,3.55,-13,0.3,0.6),("mar",31.95,2.65,-15,0.3,0.5),
("mata",34.6,1.5,-13,0.15,0.3),("mar",36.1,4.4,-15,0.3,1.5),("gaivota",36.3,3.5,-18,0.4,1)]
def pico(f):
    r=subprocess.run(["ffmpeg","-i",f+".mp3","-t","12","-af","silenceremove=start_periods=1:start_threshold=-45dB,volumedetect","-f","null","-"],capture_output=True,text=True,errors="ignore").stderr
    return float(re.search(r"max_volume: (-?[\d.]+)",r).group(1))
P={n:pico(n) for n in {s[0] for s in S}}
inp=["-i",V]; fc=["[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[voz][chave]"]; lab=""
for i,(n,t,d,db,fi,fo) in enumerate(S,1):
    inp+=["-i",n+".mp3"]
    fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:{d},asetpts=PTS-STARTPTS,volume={-3-P[n]+db:.1f}dB,afade=t=in:d={fi},afade=t=out:st={d-fo}:d={fo},adelay={int(t*1000)}:all=1[s{i}]"); lab+=f"[s{i}]"
fc+= [f"{lab}amix=inputs={len(S)}:duration=longest:normalize=0,apad,atrim=0:{D}[fx]",
"[fx][chave]sidechaincompress=threshold=0.04:ratio=3:attack=20:release=350[duck]",
"[voz][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]"]
subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(fc),"-map","0:v","-map","[out]","-c:v","copy","-c:a","aac","-b:a","192k","../ilha_das_cobras.mp4"],check=True)
