# Converte os tempos da narração antiga para a nova (v2) e reescreve cenas, efeitos e capítulos.
import json, re, difflib, bisect, unicodedata
D = "E:/Downloads/Videos/Vídeos - Buscas Aleatórias/bope_niveis/"
M = "E:/Progamas/MONTIONS/mecanismo/src/bopeNiveis/"
a = json.load(open(D+"fala.json", encoding="utf-8"))
b = json.load(open(D+"fala_v2.json", encoding="utf-8"))
n = lambda w: re.sub(r"\W", "", unicodedata.normalize("NFD", w.lower()))
sm = difflib.SequenceMatcher(None, [n(x["w"]) for x in a], [n(x["w"]) for x in b], autojunk=False)
anc = [(0, 0)]
for i, j, k in sm.get_matching_blocks():
    for t in range(k):
        x, y = a[i+t]["f"], b[j+t]["f"]
        if x > anc[-1][0] and y > anc[-1][1]: anc.append((x, y))
fa, fb = a[-1]["f"]+90, b[-1]["f"]+90
anc.append((fa, fb))
def m(x):
    i = max(1, min(len(anc)-1, bisect.bisect_left(anc, (x, -1))))
    (x0, y0), (x1, y1) = anc[i-1], anc[i]
    return round(y0 + (x-x0)*(y1-y0)/(x1-x0))
print(f"palavras antigas {len(a)}, novas {len(b)}, âncoras {len(anc)}, fim {fa/30:.1f}s -> {fb/30:.1f}s")
v = open(M+"Video.tsx", encoding="utf-8").read()
def sub(pad, v):
    return re.sub(pad, lambda g: g.group(1)+str(m(int(g.group(2)))), v)
v = sub(r'(img: "cena_\d+", ini: )(\d+)', v)  # cenas
v = sub(r'(\{ n: \d, ini: )(\d+)', v)
v = sub(r'(const FIM_NIVEIS = )(\d+)', v)
v = sub(r'(<Grito ini=\{)(\d+)', v); v = sub(r'(<Grito ini=\{\d+\} fim=\{)(\d+)', v)
v = sub(r'(<Selo ini=\{)(\d+)', v); v = sub(r'(<Selo ini=\{\d+\} fim=\{)(\d+)', v)
v = re.sub(r"const TREMIDAS = \[([\d, ]+)\]", lambda g: "const TREMIDAS = [%s]" % ", ".join(str(m(int(t))) for t in g.group(1).split(",")), v)
ini1 = re.search(r"\{ n: 1, ini: (\d+)", v).group(1)
v = v.replace("f < 1460 ||", f"f < {ini1} ||").replace("[1460, 1478,", f"[{ini1}, {int(ini1)+18},")
v = v.replace("bopeNiveis/narracao.mp3", "bopeNiveis/narracao_v2.mp3")
open(M+"Video.tsx", "w", encoding="utf-8", newline="").write(v)
# efeitos
s = lambda t: round(m(t*30)/30, 2)
x = open(D+"audio_extra/mix.py", encoding="utf-8").read()
x = re.sub(r'(add\("\w+", \d+, )([\d.]+)', lambda g: g.group(1)+str(s(float(g.group(2)))), x)
x = re.sub(r"enumerate\(\[([\d., ]+)\]\)", lambda g: "enumerate([%s])" % ", ".join(str(s(float(t))) for t in g.group(1).split(",")), x)
x = re.sub(r'vol = "(.*)"', lambda g: 'vol = "%s"' % re.sub(r"(?<=t,)(\d+)(?:,(\d+))?(?=\))", lambda h: str(round(s(int(h.group(1))))) + (","+str(round(s(int(h.group(2))))) if h.group(2) else ""), g.group(1)), x)
x = x.replace("D = 284.1", f"D = {fb/30:.2f}")
x = x.replace("sua_vida_em_cada_nivel_do_bope.mp4", "sua_vida_em_cada_nivel_do_bope_v2.mp4").replace("bope_COM_TRILHA.mp4", "bope_v2_COM_TRILHA.mp4").replace("so_fundo.wav", "so_fundo_v2.wav")
open(D+"audio_extra/mix_v2.py", "w", encoding="utf-8").write(x)
# capítulos
t = open(D+"texto_youtube.md", encoding="utf-8").read()
def cap(g):
    mi, se = int(g.group(1)), int(g.group(2)); y = int(m((mi*60+se)*30)/30)
    return f"{y//60}:{y%60:02d} "
t = re.sub(r"(?m)^(\d):(\d\d) ", cap, t)
t = t.replace("bope_COM_TRILHA.mp4", "bope_v2_COM_TRILHA.mp4")
open(D+"texto_youtube.md", "w", encoding="utf-8").write(t)
