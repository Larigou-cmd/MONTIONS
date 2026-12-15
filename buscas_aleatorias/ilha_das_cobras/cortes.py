# Corta os clipes do Wan no tempo da narração (inicio, fim na timeline; clipe; trecho de origem)
import subprocess, json
D = "E:/Downloads/Videos/Vídeos - Buscas Aleatórias/ilha_das_cobras/"
P = "E:/Progamas/MONTIONS/mecanismo/public/ilhaCobras/"
C = [(0.00,1.60,"parte1_ilha_5s",0.0,1.43),(1.60,3.35,"parte1_ilha_5s",1.50,2.93),
(3.35,9.30,"clipe4_saindo_da_praia",0.0,5.0),(9.30,14.65,"clipe5_cobra_nas_folhas",0.0,5.0),
(14.65,18.50,"clipe6_muitas_cobras",0.8,5.0),(18.50,20.25,"parte2_cobras_5s",0.4,2.55),
(20.25,23.90,"parte2_cobras_5s",2.65,5.03),(23.90,25.80,"parte1_ilha_5s",3.05,5.0),
(25.80,28.40,"parte3_final_5s",0.1,1.93),(28.40,31.95,"clipe7_cobra_na_chuva",0.6,4.8),
(31.95,34.60,"clipe8_nao_desembarca",0.0,2.65),(34.60,36.10,"parte3_final_5s",2.05,3.42),
(36.10,38.20,"parte3_final_5s",3.55,5.03),(38.20,40.50,"clipe8_nao_desembarca",1.6,3.9)]
for i,(a,b,n,s,e) in enumerate(C):
    fr = round(b*30)-round(a*30)
    vf = f"trim={s}:{e},setpts=(PTS-STARTPTS)*{(b-a)/(e-s):.4f},fps=30,scale=1080:1920:flags=lanczos:force_original_aspect_ratio=increase,crop=1080:1920,unsharp=5:5:0.5,tpad=stop_mode=clone:stop_duration=1"
    subprocess.run(["ffmpeg","-v","error","-y","-i",D+"clipes/"+n+".mp4","-vf",vf,"-frames:v",str(fr),"-an","-c:v","libx264","-crf","17","-pix_fmt","yuv420p",P+f"c{i:02d}.mp4"],check=True)
json.dump([[round(a*30),round(b*30)] for a,b,*_ in C], open("E:/Progamas/MONTIONS/mecanismo/src/ilhaCobras/cortes.json","w"))
print(len(C),"cortes")
