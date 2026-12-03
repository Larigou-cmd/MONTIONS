# Gera dados.json do vídeo do fim do Brasileirão a partir do roteiro (cenas abaixo) e dos tempos do Whisper.
# Uso: python monta_dados.py <palavras.json> <roteiro.json>
# roteiro.json: {"cenas":[{"tipo","kicker","antes","marca","fala","times":[...],"notas":{time:texto},
#                "carimbo","carimboCor","numero","numeroSub","numeroPalavra"}], "capa":{...}, "creditos":{...}}
import json, re, sys, unicodedata

ATRASO = 0.3
pal = json.load(open(sys.argv[1], encoding="utf-8"))
rot = json.load(open(sys.argv[2], encoding="utf-8"))


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)


W = [(norm(w), w, a + ATRASO, b + ATRASO) for w, a, b in pal]


def acha(texto, de=0):
    """índice da 1ª palavra do texto (busca as 2 primeiras palavras em sequência) a partir de `de`."""
    alvo = [norm(x) for x in texto.split() if norm(x)][:2]
    for i in range(de, len(W)):
        if W[i][0] == alvo[0] and (len(alvo) == 1 or (i + 1 < len(W) and W[i + 1][0].startswith(alvo[1][:4]))):
            return i
    for i in range(de, len(W)):  # só a primeira palavra
        if W[i][0] == alvo[0]:
            return i
    raise SystemExit(f"não achei: {texto!r}")


inicios = []
k = 0
for c in rot["cenas"]:
    k = acha(c["fala"], k)
    inicios.append(k)
inicios.append(len(W))

cenas = []
for n, c in enumerate(rot["cenas"]):
    i0, i1 = inicios[n], inicios[n + 1]
    ini = 0.0 if n == 0 else W[i0][2] - 0.15
    fim = (W[i1][2] - 0.15) if i1 < len(W) else W[-1][3] + 1.3
    times = []
    j = i0
    for t in c.get("times", []):
        busca, nomeT = (t.split("|", 1) + [None])[:2] if "|" in t else (t, t)
        try:
            j2 = acha(busca, j)
            if j2 >= i1:
                raise SystemExit
            times.append({"nome": nomeT, "t": W[j2][2], **({"nota": c["notas"][nomeT]} if nomeT in c.get("notas", {}) else {})})
            j = j2 + 1
        except SystemExit:
            times.append({"nome": nomeT, "t": W[min(j, i1 - 1)][2]})
    try:
        marcaT = W[acha(c["marca"], i0)][2] if c.get("marca") else ini
    except SystemExit:
        marcaT = ini + 0.2
    # legendas: blocos de até 5 palavras, quebrando em pontuação
    falas, bloco = [], []
    for q in range(i0, i1):
        bloco.append(W[q])
        if len(bloco) >= 5 or re.search(r"[.,!?:]$", W[q][1]):
            falas.append(bloco); bloco = []
    if bloco:
        falas.append(bloco)
    F = []
    nomes = sorted([t.split("|")[0] for t in c.get("times", [])] + c.get("destaques", []), key=len, reverse=True)
    for m, b in enumerate(falas):
        txt = " ".join(x[1] for x in b)
        de = b[0][2] if m else ini
        ate = falas[m + 1][0][2] if m + 1 < len(falas) else 999
        a, kk, bb = txt, "", ""
        for nome in nomes:
            p = txt.lower().find(nome.lower())
            if p >= 0:
                a, kk, bb = txt[:p], txt[p:p + len(nome)], txt[p + len(nome):]
                break
        F.append({"de": round(de, 3), "ate": ate if ate == 999 else round(ate, 3), "a": a, "k": kk, "b": bb})
    d = {
        "tipo": c["tipo"], "ini": round(ini, 3), "fim": round(fim, 3), "kicker": c["kicker"],
        "antes": c["antes"], "marca": c["marca"], "marcaT": round(marcaT, 3),
        "times": times, "falas": F, "credito": c.get("credito", ""),
    }
    for chave in ("carimbo", "carimboCor"):
        if chave in c:
            d[chave] = c[chave]
    if "numero" in c:
        d["numero"], d["numeroSub"] = c["numero"], c.get("numeroSub", "")
        d["numeroT"] = round(W[acha(c["numeroPalavra"], i0)][2], 3)
    if c["tipo"] == "campeao" and "carimboPalavra" in c:
        d["carimboT"] = round(W[acha(c["carimboPalavra"], i0)][2], 3)
    cenas.append(d)

out = {"dur": round(cenas[-1]["fim"] + 0.3, 2), "capa": rot["capa"], "cenas": cenas}
json.dump(out, open(sys.argv[3] if len(sys.argv) > 3 else "dados.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok", out["dur"], [(c["tipo"], c["ini"], c["fim"], len(c["times"])) for c in cenas])
