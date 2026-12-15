# Voz + sons reais (CC0, Freesound via Openverse), sem trilha
import subprocess, re
V="../voz.mp4"; D=51.5
# arquivo, inicio, dur, db relativo, fade in, fade out
S=[("rua",0.0,11.0,-27,0.5,2.0),("teclado",2.2,2.8,-17,0.05,0.3),("rolos",5.7,1.4,-19,0.02,0.3),
("nota",7.4,1.2,-13,0.05,0.3),("whoosh",8.0,1.2,-15,0.01,0.4),("camera",12.75,0.6,-9,0.0,0.1),("camera",13.35,0.6,-11,0.0,0.1),
("bip",15.1,0.35,-15,0.0,0.05),("whoosh",16.9,1.2,-16,0.01,0.4),("zumbido",19.0,7.8,-21,0.8,1.0),
("bip",26.95,0.35,-14,0.0,0.05),("rolos2",30.0,2.6,-19,0.1,0.4),("alarme",34.2,3.0,-13,0.0,0.5),
("carimbo",37.25,0.7,-6,0.0,0.2),("whoosh",36.8,1.2,-16,0.01,0.4),("cofre",39.2,1.9,-9,0.0,0.3),("whoosh",46.85,1.2,-15,0.01,0.4)]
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
subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(fc),"-map","0:v","-map","[out]","-c:v","copy","-c:a","aac","-b:a","192k","../como_o_caixa_sabe_que_a_nota_e_falsa.mp4"],check=True)
