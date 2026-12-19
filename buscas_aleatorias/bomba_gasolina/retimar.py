# Acerta o tempo do visual de 50 s com a narração de 76,5 s (cada trecho esticado para a sua fala)
import subprocess, sys
# (visual_ini, visual_fim, narr_ini, narr_fim) em segundos
S=[(0,3.0,0,6.6),(3.0,5.5,6.6,13.8),(5.5,9.9,13.8,18.5),(9.9,12.2,18.5,25.5),(12.2,17.0,25.5,32.3),
   (17.0,26.5,32.3,39.7),(26.5,30.0,39.7,45.6),(30.0,34.0,45.6,50.0),(34.0,35.87,50.0,55.2),
   (35.87,40.0,55.2,59.9),(40.0,45.0,59.9,67.8),(45.0,50.2,67.8,76.67)]
fc=[];lab=""
for i,(a,b,na,nb) in enumerate(S):
    k=(nb-na)/(b-a); fc.append(f"[0:v]trim=start={a}:end={b},setpts=(PTS-STARTPTS)*{k:.4f}[v{i}]"); lab+=f"[v{i}]"
fc.append(f"{lab}concat=n={len(S)}:v=1:a=0,fps=30,format=yuv420p[out]")
subprocess.run(["ffmpeg","-y","-v","error","-i","clipes/visual_50s.mp4","-filter_complex",";".join(fc),"-map","[out]","-an","-c:v","libx264","-crf","16","-preset","slow",sys.argv[1]],check=True)
