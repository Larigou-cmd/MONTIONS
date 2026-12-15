# Acerta o tempo das 5 cenas (prévia concatenada, 30 fps) com a narração
import subprocess, sys
# (orig_ini, orig_fim, narr_ini, narr_fim) em segundos; cena k começa em ~10*(k-1)
S=[(0,4.5,0,5.5),(4.5,10,5.5,11.4),(12,20.1,11.4,17.0),(22.5,30.1,17.0,26.8),
   (30.1,36,26.8,33.4),(36,40.2,33.4,36.9),(40.2,44,36.9,40.0),(44,48,40.0,44.0),(48,50.2,44.0,47.5)]
fc=[f"[0:v]split={len(S)}"+"".join(f"[i{i}]" for i in range(len(S)))];lab=""
for i,(a,b,na,nb) in enumerate(S):
    k=(nb-na)/(b-a); fc.append(f"[i{i}]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{k:.4f}[v{i}]"); lab+=f"[v{i}]"
fc.append(f"{lab}concat=n={len(S)}:v=1:a=0,fps=30,tpad=stop_mode=clone:stop_duration=4.5,trim=0:51.5,scale=1080:1936:flags=neighbor,crop=1080:1920,format=yuv420p[out]")
subprocess.run(["ffmpeg","-y","-v","error","-i","previa_5_cenas.mp4","-filter_complex",";".join(fc),"-map","[out]","-an","-c:v","libx264","-crf","16","-preset","slow",sys.argv[1]],check=True)
