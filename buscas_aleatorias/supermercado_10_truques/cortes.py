# Um clipe por bloco da narração, cortado no início de cada "Truque N"
import subprocess, json
K="E:/Downloads/Videos/2 - Histórico de Busca/Projetos HyperFrames/supermercado_longo_kit/clipes_baixados/"
P="E:/Progamas/MONTIONS/mecanismo/public/supermercado/"
T=[0,13.9,27.07,40.9,54.33,67.9,80.63,95.17,107.87,123.03,136.6,149.27,161.3,174.6]
C=["01_gancho_relogio_e_nota","02_t1_sem_nocao_do_tempo","03_t2_frutas_e_doces","04_t3_carrinho_gigante","05_t4_piso_rodinha","06_t5_essenciais_no_fundo","07_t6_prateleira_altura_olhos","08_t7_cheiro_pao_e_musica","09_t8_psicologia_precos","10_t9_fadiga_fila_caixa_v2","11_t10_clube_cpf","12_defesa_tres_regras","13_fechamento_cta"]
fr=[round(t*30) for t in T]
for i,n in enumerate(C):
    q=fr[i+1]-fr[i]; d=q/30; ini=max(0,min(0.3,15-d))
    vf=f"trim=start={ini},setpts=PTS-STARTPTS,fps=30,scale=1920:1080:flags=lanczos,unsharp=5:5:0.4,tpad=stop_mode=clone:stop_duration=3"
    subprocess.run(["ffmpeg","-v","error","-y","-i",K+n+".mp4","-vf",vf,"-frames:v",str(q),"-an","-c:v","libx264","-crf","18","-pix_fmt","yuv420p",P+f"c{i:02d}.mp4"],check=True)
json.dump(fr,open("E:/Progamas/MONTIONS/mecanismo/src/supermercado/cortes.json","w")); print("ok",fr)
