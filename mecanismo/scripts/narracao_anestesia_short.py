# Short da anestesia: recorta a narração aprovada na ordem nova e gera os tempos de cada palavra.
import json, subprocess, os, numpy as np, wave
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = "E:/Downloads/Videos/1 - Farma.exe/Narrações/Anestesia geral - Juliana.mp3"
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",SRC,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout, np.float32)
P = json.load(open(f"{R}/public/anestesia/palavras.json", encoding="utf8"))
# (nome, início, fim, pausa depois)
T = [("conta",121.17,125.30,.12),("sono",0.0,16.60,.10),("cidade",168.79,185.88,.22),("acordar",282.98,284.50,.12),
     ("surpresa",295.65,304.90,.25),("medo",248.03,252.40,.30),("siga",367.18,371.42,.12),("consulte",376.44,379.38,1.0)]
FIX = {"moca":"Mooca","curiosidade":"curiosidades"}
out, fala, ini, pos = [], [], {}, 0.0
for nome,a,b,g in T:
    s = x[int(a*SR):int(b*SR)].copy(); n = int(.012*SR)
    s[:n] *= np.linspace(0,1,n); s[-n:] *= np.linspace(1,0,n)
    ini[nome] = round(pos*30)
    for w in P:
        m = (w["s"]+w["e"])/2
        if a <= m < b:
            if w["w"].strip()=="um" and nome=="surpresa": continue
            t = w["w"].strip(); c = t.strip(".,?!"); t = t.replace(c, FIX.get(c.lower(), c))
            fala.append({"w": t, "f": max(ini[nome], round((pos + w["s"]-a)*30))})
    out += [s, np.zeros(int(g*SR), np.float32)]; pos += len(s)/SR + int(g*SR)/SR
y = np.concatenate(out)
with wave.open(f"{R}/public/anestesiaShort/voz.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype("<i2").tobytes())
json.dump({"ini":ini,"dur":round(pos*30),"fala":fala}, open(f"{R}/src/anestesiaShort/fala.json","w",encoding="utf8"), ensure_ascii=False)
print(pos, ini); print(" ".join(f"{w['w']}@{w['f']}" for w in fala))
