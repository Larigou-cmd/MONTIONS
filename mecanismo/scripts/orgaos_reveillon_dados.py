# Cortes (s) dos 2 clipes de 30 s do Seedance e legenda, já no tempo do vídeo montado.
import json, os
FPS = 30
# clipe, de, ate, velocidade
SEGS = [
    (1, 0.20, 0.90, 1), (1, 1.30, 5.50, 1), (1, 6.70, 8.60, 1), (1, 9.27, 10.50, 1), (1, 11.60, 15.90, 1), (1, 18.55, 23.60, 1), (1, 23.67, 28.95, 1),
    (2, 0.40, 7.93, 1), (2, 8.00, 9.80, 1.6), (2, 9.80, 23.86, 1), (2, 23.90, 25.40, 1), (2, 25.95, 29.95, 1),
]
segs, em = [], 0
for c, de, ate, v in SEGS:
    d, a = round(de * FPS), round(ate * FPS)
    dur = round((a - d) / v)
    segs.append(dict(clipe=c, de=d, ate=a, v=v, em=em, dur=dur)); em += dur
palavras = []
aqui = os.path.dirname(os.path.abspath(__file__))
for p in json.load(open(os.path.join(aqui, "../src/orgaosReveillon/tempos.json"), encoding="utf-8")):  # sai de orgaos_reveillon_vozes.py
    s, e = p["s"] * FPS, p["e"] * FPS
    g = next(g for g in segs if g["clipe"] == p["clipe"] and g["de"] - 1 <= s < g["ate"])
    q = lambda x: round((g["em"] + (min(x, g["ate"]) - g["de"]) / g["v"]) / FPS, 3)
    palavras.append(dict(w=p["w"], s=q(s), e=q(e)))
json.dump(dict(total=em, segs=segs, palavras=palavras), open(os.path.join(aqui, "../src/orgaosReveillon/dados.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(em, em / FPS, [(g["em"], g["clipe"]) for g in segs], len(palavras))
