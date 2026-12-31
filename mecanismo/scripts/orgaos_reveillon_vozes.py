# Troca a voz dos 2 clipes do Seedance pelas gravações do ElevenLabs, frase a frase, no tempo da boca original.
# Fora das falas fica o som do clipe (risadas, rolha, bebida). Sai clipeN_v2.mp4 + tempos das palavras.
import json, os, subprocess, sys
import numpy as np
SR = 48000
AQUI = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(AQUI, "../public/reveillon")
def le(f, extra=()):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, *extra, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, dtype=np.float32).copy()
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
ESCOLHA = dict(fig1="b", fig2="a", fig3="a", fig4="a", est="a", rim="b", cor="b", par1="b")
TOMADA = json.loads(os.environ.get("TOMADA", "{}"))
# clipe, gravação, texto da frase, início e fim da boca no clipe (s)
FRASES = [
    (1, "fig1", "Reunião urgente!", 1.40, 2.62), (1, "fig1", "Ele disse que este ano vai se cuidar.", 2.85, 5.30),
    (1, "est", "Ele disse isso ano passado.", 11.62, 13.35), (1, "est", "E depois repetiu o pavê três vezes!", 13.48, 15.88),
    (1, "rim", "Eu só peço água.", 18.65, 19.82), (1, "rim", "E chega de anti-inflamatório por conta própria:", 20.05, 22.28), (1, "rim", "isso pode me machucar.", 22.42, 23.58),
    (1, "cor", "A pressão sobe quieta, sem avisar.", 23.88, 26.75), (1, "cor", "Mede essa pressão!", 27.15, 28.42),
    (2, "par1", "E remédio com bebida?", 1.10, 2.55), (2, "par1", "O paracetamol com álcool pode me machucar.", 2.70, 5.22), (2, "fig2", "Na dúvida,", 5.40, 5.95), (2, "fig2", "pergunte ao farmacêutico antes.", 6.10, 7.70),
    (2, "fig3", "Agora é sério:", 10.38, 11.30), (2, "fig3", "bebeu,", 11.60, 12.18), (2, "fig3", "não acorda ou respira devagar?", 12.42, 14.42), (2, "fig3", "Não deixe a pessoa sozinha.", 15.05, 16.45), (2, "fig3", "Ligue 192.", 16.70, 17.92),
    (2, "fig4", "Vai devagar", 18.80, 19.80), (2, "fig4", "e, se beber,", 20.25, 20.98), (2, "fig4", "não dirija.", 21.22, 22.05), (2, "fig4", "Feliz ano novo!", 22.36, 23.45), (2, "fig4", "Espera...", 27.08, 27.85), (2, "fig4", "quem abriu outra garrafa?", 28.30, 29.75),
]
# trechos do clipe com fala antiga (mudos) e onde pegar o som de ambiente para tapar
MUDO = {1: [(1.36, 5.38, 5.45, 7.15), (11.60, 15.92, 5.45, 7.15), (18.45, 23.62, 5.45, 7.15), (23.64, 28.44, 5.45, 7.15)],
        2: [(1.02, 7.82, 9.15, 9.65), (10.20, 18.00, 9.15, 9.65), (18.72, 23.52, 9.15, 9.65), (26.95, 29.88, 25.10, 26.05)]}
ouv = json.load(open(os.path.join(P, "vozes/small.json"), encoding="utf-8"))
for n in ("fig2_a", "fig2_b"):  # "para ser tamal" = Paracetamol
    w = ouv[n]; ouv[n] = w[:4] + [["Paracetamol", w[4][1], w[6][2]]] + w[7:]
# "O paracetamol" regravado (sem o "O" a voz engolia a palavra); tempos que o ElevenLabs devolve
ouv["par1_b"] = [["E", 0, .16], ["remédio", .24, .8], ["com", .88, .96], ["bebida?", 1.08, 1.6], ["O", 2, 2.08], ["paracetamol", 2.16, 3.12], ["com", 3.2, 3.28], ["álcool", 3.36, 3.92], ["pode", 3.96, 4.16], ["me", 4.24, 4.32], ["machucar.", 4.44, 5.18]]
cont = {}
for _, v, f, *_r in FRASES: cont[v] = cont.get(v, 0) + len(f.split())
cont["fig2"] += 10  # as 10 primeiras palavras de fig2 não são usadas
def divisa(a, i, j):  # ponto mais silencioso entre duas frases
    h = int(.02 * SR); e = np.array([db(a[q:q + h]) for q in range(int(i * SR), int(j * SR) - h, h)])
    e = np.convolve(np.pad(e, 2, mode="edge"), np.ones(5) / 5, "valid"); return i + (np.where(e <= e.min() + 1.5)[0].mean() + .5) * .02
usados, tempos, saida, bases = {"fig2_a": 10, "fig2_b": 10}, [], {}, {}
for c in (1, 2):
    a = le(os.path.join(P, f"clipe{c}.mp4")); base = a.copy(); x = int(.03 * SR)
    for i, j, u, v in MUDO[c]:
        amb = a[int(u * SR):int(v * SR)]; amb = np.concatenate([amb, amb[::-1]]); n = int((j - i) * SR)
        t = np.resize(amb, n); g = np.ones(n); g[:x] = np.linspace(0, 1, x); g[-x:] = np.linspace(1, 0, x)
        s = int(i * SR); m = min(n, len(base) - s); base[s:s + m] = base[s:s + m] * (1 - g[:m]) + t[:m] * g[:m]
    bases[c] = base; saida[c] = np.zeros(len(a), dtype=np.float32)
for c, voz, frase, ini, fim in FRASES:
    nome = f"{voz}_{TOMADA.get(voz, ESCOLHA[voz])}"; pals = ouv[nome]; k = usados.get(nome, 0); alvo = frase.split()
    assert len(pals) == cont[voz], (nome, len(pals), cont[voz])
    ws = [(w, *pals[k + q][1:]) for q, w in enumerate(alvo)]; ant, k = k - 1, k + len(alvo); usados[nome] = k
    a = le(os.path.join(P, f"vozes/{nome}.mp3")); h = int(.01 * SR)
    lo = divisa(a, pals[ant][1] + .12, ws[0][2] - .02) if ant >= 0 else 0
    hi = divisa(a, ws[-1][1] + .12, pals[k][2] - .02) if k < len(pals) else len(a) / SR
    env = np.array([db(a[q:q + h]) for q in range(int(lo * SR), int(hi * SR) - h, h)]); viv = np.where(env > env.max() - 32)[0]
    s, e = max(0, lo + viv[0] * .01 - .02), lo + viv[-1] * .01 + .05
    r = float(np.clip((e - s) / (fim - ini), .93, 1.25 if voz == "par1" else 1.15)); f = os.path.join(P, f"vozes/{nome}.mp3")
    q = le(f, ["-af", f"atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,atempo={r:.4f}"])
    act = q[np.abs(q) > np.abs(q).max() * .05]; q *= 10 ** ((-17 - db(act)) / 20)
    x = int(.012 * SR); q[:x] *= np.linspace(0, 1, x); q[-x:] *= np.linspace(1, 0, x)
    p = int(ini * SR); saida[c][p:p + len(q)] += q[:len(saida[c]) - p]
    print(f"{nome:7} {frase:46} {s:.2f}-{e:.2f} ritmo {r:.2f}  fim {ini + len(q) / SR:.2f} (boca {fim})")
    for w, i, j in ws: tempos.append(dict(clipe=c, w=w, s=round(ini + max(0, (i - s)) / r, 3), e=round(ini + (min(j, e) - s) / r, 3)))
for c in (1, 2):
    tot = np.clip(bases[c] + saida[c], -.98, .98).astype(np.float32); o = os.path.join(P, f"clipe{c}_v2.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(P, f"clipe{c}.mp4"), "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "pan=stereo|c0=c0|c1=c0", "-c:a", "aac", "-b:a", "256k", o], input=tot.tobytes(), check=True)
json.dump(tempos, open(os.path.join(AQUI, "../src/orgaosReveillon/tempos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
