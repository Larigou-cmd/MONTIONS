# Voz + sons reais (CC0, Freesound via Openverse), sem trilha
import subprocess, re
V="../voz.mp4"; D=45.5
# arquivo, inicio, dur, db relativo, fade in, fade out
S=[("noite",0.0,38.6,-27,1.0,2.0),("teclado",1.35,3.0,-17,0.05,0.3),("whoosh",5.1,1.0,-13,0.01,0.3),
("queda",10.35,1.2,-7,0.0,0.4),("whoosh",11.35,1.0,-16,0.01,0.3),("coracao",12.4,3.6,-15,0.1,0.8),
("whoosh",18.15,1.0,-16,0.01,0.3),("grave",18.3,8.6,-21,1.0,1.5),("whoosh",26.55,1.0,-16,0.01,0.3),
("sonho",27.0,4.0,-15,0.05,1.0),("sonho",30.3,4.0,-18,0.05,1.0),("passaros",38.0,7.5,-19,1.2,1.5)]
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
subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(fc),"-map","0:v","-map","[out]","-c:v","copy","-c:a","aac","-b:a","192k","../cada_nivel_do_sono.mp4"],check=True)
