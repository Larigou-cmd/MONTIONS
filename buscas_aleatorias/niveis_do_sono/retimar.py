# Acerta o tempo do clipe do Kling com a narração (trechos acelerados/desacelerados)
import subprocess, sys
# (clipe_ini, clipe_fim, narr_ini, narr_fim) em segundos
S=[(0,5.3,0,5.3),(5.3,13.2,5.3,10.4),(13.2,24.5,10.4,18.3),(24.5,29.8,18.3,26.7),(29.8,36.8,26.7,35.1),(36.8,39.5,35.1,38.3),(39.5,45.0,38.3,45.5)]
fc=[];lab=""
for i,(a,b,na,nb) in enumerate(S):
    k=(nb-na)/(b-a); fc.append(f"[0:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{k:.4f}[v{i}]"); lab+=f"[v{i}]"
fc.append(f"{lab}concat=n={len(S)}:v=1:a=0,fps=30,scale=1080:1938:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6,format=yuv420p[out]")
subprocess.run(["ffmpeg","-y","-v","error","-i","clipe_kling_45s.mp4","-filter_complex",";".join(fc),"-map","[out]","-an","-c:v","libx264","-crf","16","-preset","slow",sys.argv[1]],check=True)
