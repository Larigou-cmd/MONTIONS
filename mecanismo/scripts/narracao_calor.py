# Short do golpe de calor: narração da Juliana + pausa extra depois do aviso "não dê líquido", e fala.json no formato do vídeo.
import json, os, subprocess, wave, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{R}/public/calorHud/narracao.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout, np.float32)
bruto = f"{R}/src/calorHud/fala_bruta.json"
if not os.path.exists(bruto): os.rename(f"{R}/src/calorHud/fala.json", bruto)
P = json.load(open(bruto, encoding="utf8"))
def acha(w, d=0): return next(p["f"] for p in P if p["f"] >= d and p["w"].lower().strip(".,?!:") == w)
def vale(a, b):  # ponto mais silencioso entre dois quadros
    j = int(.06*SR); ps = range(int(a/30*SR), int(b/30*SR), 480)
    e = [(float((x[p:p+j]**2).mean()), p + j//2) for p in ps]; m = min(e); print("silêncio", a, b, round(10*np.log10(m[0]+1e-12)), "dB", round(m[1]/SR*30, 1)); return m[1]
L = acha("líquido"); C = [(vale(L + 8, acha("dia", L)), .75), (vale(acha("própria", 1000) + 8, acha("se", 1130)), .30), (vale(acha("coração") + 6, acha("remédios") - 4), .60)]
C.sort(); partes, ant = [], 0
for p, g in C: partes += [x[ant:p], np.zeros(int(g*SR), np.float32)]; ant = p
partes += [x[ant:], np.zeros(int(1.1*SR), np.float32)]; y = np.concatenate(partes)
def novo(f):
    s = f/30*SR; return round(f + sum(g*30 for p, g in C if s + 0.25*SR >= p))  # a palavra logo depois do corte também anda
fala = []
for w in P:
    t = w["w"]; c = t.lower().strip(".,?!:")
    if c in ("nove", "dois"): continue
    if c == "um" and fala and fala[-1]["w"] == "ligue": t = "192,"
    if c == "sete": t = "7"
    fala.append({"w": t, "f": novo(w["f"])})
for a, b in zip(fala, fala[1:]):  # o whisper adiantou o "No" para dentro da pausa
    if a["w"] == "Alguns": a["f"] = b["f"] - 12
    if a["w"] == "No" and b["w"] == "dia": a["f"] = b["f"] - 6
with wave.open(f"{R}/public/calorHud/voz.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype("<i2").tobytes())
q = lambda s, d=0: next(p["f"] for p in fala if p["f"] >= d and p["w"].lower().strip(".,?!:") == s)
json.dump({"ini": {"siga": q("me", 1800), "consulte": q("consulte")}, "dur": round(len(y)/SR*30), "fala": fala}, open(f"{R}/src/calorHud/fala.json","w",encoding="utf8"), ensure_ascii=False)
print(len(y)/SR); print(" ".join(f"{p['w']}@{p['f']}" for p in fala[95:]))
