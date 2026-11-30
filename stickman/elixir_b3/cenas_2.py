# Cenas 5 a 12 (21,5 a 70,7 s). Executado dentro de build_project.py (usa as mesmas funções e cores).
import math

FIM_VIDEO = round(tempos[-1][1] + 0.6, 2) if tempos[-1][1] + 0.6 > 70.68 else 70.68


def regiao(intent, ids, role="information", box=(80, 195, 1045, 1480)):
    x, y, w_, h_ = box
    return {"intent": intent, "regions": [{"id": "r-" + ids[0], "role": role, "layer_ids": ids,
                                           "region": {"x": x, "y": y, "w": w_, "h": h_}, "intent": intent}]}


def ev(eid, frase, kind, layers, ini, fim, antes, depois, porque):
    return {"id": eid, "cue_index": cue(frase), "kind": kind, "layer_ids": layers, "start": round(ini, 3), "end": round(fim, 3),
            "before": antes, "after": depois, "purpose": porque}


def mov(papel, motivo):
    return {"role": papel, "reason": motivo}


def seta(sid, p0, p1, t0, t1, s0, motivo):
    """Seta de p0 a p1 (coordenadas absolutas), desenhada entre t0 e t1 (relativos à cena)."""
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    return {"type": "arrow", "id": sid, "x": p0[0], "y": p0[1], "w": round(math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 1),
            "angle": round(ang, 4), "from": t0, "motion": mov("information", motivo),
            "keys": [{"t": t0, "progress": 0}, {"t": t1, "progress": 1}]}


def conector(sid, evid, rel, src, sx, sy, dst, dx, dy):
    return {"id": sid, "role": "connector", "event_id": evid, "relation": rel, "directed": True,
            "source": {"layer_id": src, "x": sx, "y": sy}, "target": {"layer_id": dst, "x": dx, "y": dy}}


def chapeu(pid):
    return [{"type": "rect", "id": f"{pid}-aba", "x": 15, "y": 8, "w": 170, "h": 18, "radius": 9, "fill": CINZA},
            {"type": "rect", "id": f"{pid}-copa", "x": 50, "y": -45, "w": 100, "h": 60, "radius": 14, "fill": CINZA}]


extra = []

# ---------- cena 5 · o solvente era anticongelante ----------
s5, e5 = e4, t_pal("O", t_pal("veneno."))
tsv, tdg, tac, tvn = t_pal("solvente.", s5), t_pal("Era", s5), t_pal("anticongelante.", s5), t_pal("veneno.", s5)
lata = {"type": "group", "id": "lata", "x": 760, "y": 820, "from": tdg - s5 - 0.1,
        "motion": mov("prop", "A lata do solvente entra quando a fala diz o nome do líquido"),
        "keys": [{"t": tdg - s5 - 0.1, "x": 850, "alpha": 0.3}, {"t": tdg - s5 + 0.4, "x": 760, "alpha": 1}],
        "children": [
            {"type": "rect", "id": "lata-corpo", "x": 0, "y": 40, "w": 260, "h": 340, "radius": 18, "fill": "#25282d", "stroke": W, "lineWidth": 6},
            {"type": "rect", "id": "lata-bico", "x": 180, "y": 0, "w": 50, "h": 50, "radius": 8, "fill": CINZA},
            {"type": "ellipse", "id": "lata-floco", "x": 80, "y": 130, "w": 100, "h": 100, "fill": "none", "stroke": CLARO, "lineWidth": 8}]}
caveira5 = {"type": "group", "id": "lata-caveira", "x": 815, "y": 1240, "pivotX": 75, "pivotY": 70, "from": tvn - s5 - 0.1,
            "motion": mov("information", "Uma caveira marca o líquido como veneno"),
            "keys": [{"t": tvn - s5 - 0.1, "scaleX": 0.3, "scaleY": 0.3}, {"t": tvn - s5 + 0.35, "scaleX": 1, "scaleY": 1}],
            "children": [{"type": "ellipse", "id": "cav5-cranio", "x": 0, "y": 0, "w": 150, "h": 130, "fill": W},
                         {"type": "rect", "id": "cav5-queixo", "x": 35, "y": 105, "w": 80, "h": 45, "radius": 12, "fill": W},
                         {"type": "ellipse", "id": "cav5-olho-e", "x": 30, "y": 45, "w": 36, "h": 36, "fill": VERMELHO},
                         {"type": "ellipse", "id": "cav5-olho-d", "x": 85, "y": 45, "w": 36, "h": 36, "fill": VERMELHO}]}
carro = {"type": "group", "id": "carro", "x": 640, "y": 1480, "from": tac - s5 - 0.1,
         "motion": mov("prop", "Um carro mostra para que serve o anticongelante"),
         "keys": [{"t": tac - s5 - 0.1, "x": 690, "alpha": 0.3}, {"t": tac - s5 + 0.5, "x": 640, "alpha": 1}],
         "children": [{"type": "rect", "id": "carro-corpo", "x": 0, "y": 40, "w": 420, "h": 90, "radius": 30, "fill": CLARO},
                      {"type": "rect", "id": "carro-teto", "x": 90, "y": 0, "w": 220, "h": 60, "radius": 24, "fill": CLARO},
                      {"type": "ellipse", "id": "carro-roda-1", "x": 50, "y": 100, "w": 70, "h": 70, "fill": CINZA},
                      {"type": "ellipse", "id": "carro-roda-2", "x": 300, "y": 100, "w": 70, "h": 70, "fill": CINZA}]}
lupa = {"type": "group", "id": "lupa", "x": 250, "y": 640,
        "motion": mov("prop", "A lupa vai até o líquido: o problema está no solvente"),
        "keys": [{"t": 0, "x": 520, "y": 400}, {"t": tsv - s5, "x": 250, "y": 640}],
        "children": [{"type": "ellipse", "id": "lupa-lente", "x": 0, "y": 0, "w": 200, "h": 200, "fill": "none", "stroke": W, "lineWidth": 12},
                     {"type": "rect", "id": "lupa-cabo", "x": 170, "y": 180, "w": 40, "h": 140, "radius": 20, "fill": CLARO, "angle": -0.7}]}
balao5 = {"type": "group", "id": "balao5", "x": 180, "y": 900, "children": [
    {"type": "rect", "id": "b5-gargalo", "x": 110, "y": 0, "w": 70, "h": 120, "radius": 8, "fill": "none", "stroke": W, "lineWidth": 6},
    {"type": "ellipse", "id": "b5-corpo", "x": 0, "y": 100, "w": 290, "h": 280, "fill": "#25282d", "stroke": W, "lineWidth": 6},
    {"type": "ellipse", "id": "b5-liquido", "x": 20, "y": 180, "w": 250, "h": 180, "fill": ROSA}]}
seta5 = seta("seta-lata", (760, 1060), (470, 1120), tdg - s5 + 0.5, tdg - s5 + 1.0, s5, "Liga a lata ao balão: o solvente do xarope é o líquido da lata")
extra.append({
    "start": s5, "end": e5,
    "layers": [balao5, lupa, lata, seta5, carro, caveira5],
    "portrait": regiao("Balão de xarope à esquerda, lata do solvente à direita, carro e caveira embaixo da lata.",
                       ["balao5", "lupa", "lata", "seta-lata", "carro", "lata-caveira"]),
    "b3_semantics": {"events": [
        ev("ev-lupa", "ESTAVA NO SOLVENTE", "action", ["lupa"], s5, tsv, "Lupa longe do balão", "Lupa sobre o líquido rosa", "Apontar que o problema está no líquido"),
        ev("ev-lata", "ERA DIETILENOGLICOL", "state_change", ["lata"], tdg - 0.1, tdg + 0.4, "Só o balão", "Lata de solvente à direita", "Apresentar o dietilenoglicol"),
        ev("ev-seta-lata", "ERA DIETILENOGLICOL", "relationship", ["seta-lata"], tdg + 0.5, tdg + 1.0, "Lata sem ligação com o balão", "Seta da lata para o balão", "O líquido da lata foi parar no xarope"),
        ev("ev-carro", "COMO ANTICONGELANTE", "state_change", ["carro"], tac - 0.1, tac + 0.5, "Lata sozinha", "Carro embaixo da lata", "O líquido é usado como anticongelante de carro"),
        ev("ev-veneno", "UM VENENO", "state_change", ["lata-caveira"], tvn - 0.1, tvn + 0.35, "Lata sem aviso", "Caveira de olhos vermelhos ao lado da lata", "O solvente é um veneno"),
    ], "graphics": [conector("seta-lata", "ev-seta-lata", "o solvente da lata vai para o balão", "lata", 0, 240, "balao5", 290, 220)]},
})

# ---------- cena 6 · os frascos se espalham ----------
s6, e6 = e5, t_pal("Muitos")
t15 = t_pal("quinze", s6)
frascos15 = []
for k in range(15):
    col, lin = k % 5, k // 5
    tx, ty = 130 + col * 190, 620 + lin * 300
    frascos15.append({"type": "group", "id": f"mini-{k}", "x": tx, "y": ty, "from": 0,
                      "motion": mov("prop", "Os frascos saem da caixa para quinze estados"),
                      "keys": [{"t": t15 - s6 - 0.4 + k * 0.03, "x": 520, "y": 1350, "alpha": 0.4}, {"t": t15 - s6 + 0.5 + k * 0.03, "x": tx, "y": ty, "alpha": 1}],
                      "children": [{"type": "rect", "id": f"mini-{k}-c", "x": 0, "y": 30, "w": 90, "h": 140, "radius": 18, "fill": ESCURO, "stroke": W, "lineWidth": 4},
                                   {"type": "rect", "id": f"mini-{k}-r", "x": 15, "y": 80, "w": 60, "h": 45, "radius": 6, "fill": ROSA},
                                   {"type": "rect", "id": f"mini-{k}-t", "x": 28, "y": 0, "w": 34, "h": 36, "radius": 6, "fill": CINZA}]})
caixa = {"type": "rect", "id": "caixa", "x": 440, "y": 1430, "w": 260, "h": 180, "radius": 14, "fill": "#25282d", "stroke": W, "lineWidth": 6}
extra.append({
    "start": s6, "end": e6, "layers": [caixa] + frascos15,
    "portrait": regiao("Caixa de entrega embaixo; quinze frascos saem dela e formam uma grade, um para cada estado.", ["caixa"] + [f["id"] for f in frascos15]),
    "b3_semantics": {"events": [ev("ev-15", "A QUINZE ESTADOS", "action", [f["id"] for f in frascos15], t15 - 0.4, t15 + 0.95,
                                   "Uma caixa fechada", "Quinze frascos espalhados em grade", "O xarope chegou a quinze estados")], "graphics": []},
})

# ---------- cena 7 · a criança com dor de garganta ----------
s7, e7 = e6, t_pal("Mais")
tcr, tdor = t_pal("crianças", s7), t_pal("garganta.", s7)
cama = {"type": "group", "id": "cama", "x": 560, "y": 1180, "children": [
    {"type": "rect", "id": "cama-colchao", "x": 0, "y": 0, "w": 520, "h": 90, "radius": 20, "fill": CINZA},
    {"type": "rect", "id": "cama-cabeceira", "x": 450, "y": -160, "w": 40, "h": 260, "radius": 12, "fill": CLARO},
    {"type": "rect", "id": "cama-pe-1", "x": 20, "y": 80, "w": 30, "h": 120, "radius": 8, "fill": CLARO},
    {"type": "rect", "id": "cama-pe-2", "x": 470, "y": 80, "w": 30, "h": 120, "radius": 8, "fill": CLARO}]}
crianca = {"type": "group", "id": "crianca", "x": 760, "y": 860, "scaleX": 0.62, "scaleY": 0.62, "pivotX": 100, "pivotY": 590,
           "motion": mov("actor", "A criança doente aparece sentada na cama"),
           "keys": [{"t": tcr - s7 - 0.4, "y": 920, "alpha": 0.3}, {"t": tcr - s7 + 0.2, "y": 860, "alpha": 1}],
           "children": pessoa("cr", 0, 0)["children"] + [
               {"type": "rect", "id": "cr-cachecol", "x": 35, "y": 110, "w": 130, "h": 40, "radius": 18, "fill": VERMELHO}]}
dor = {"type": "group", "id": "dor", "x": 820, "y": 900, "pivotX": 60, "pivotY": 60, "from": tdor - s7 - 0.3,
       "motion": mov("information", "Um anel vermelho mostra a dor de garganta"),
       "keys": [{"t": tdor - s7 - 0.3, "scaleX": 0.4, "scaleY": 0.4}, {"t": tdor - s7 + 0.3, "scaleX": 1.2, "scaleY": 1.2}],
       "children": [{"type": "ellipse", "id": "dor-anel", "x": 0, "y": 0, "w": 120, "h": 120, "fill": "none", "stroke": VERMELHO, "lineWidth": 8}]}
mae_braco = {"type": "group", "id": "mae-braco", "x": 160, "y": 170, "pivotX": 10, "pivotY": 18,
             "motion": mov("actor", "A mãe leva a colher de xarope até a criança"),
             "keys": [{"t": 0, "angle": 0.6}, {"t": tcr - s7 + 0.3, "angle": 0.6}, {"t": tcr - s7 + 0.9, "angle": -0.15}],
             "children": [{"type": "rect", "id": "mae-braco-osso", "x": 0, "y": 0, "w": 300, "h": 34, "radius": 17, "fill": W},
                          {"type": "ellipse", "id": "mae-colher", "x": 290, "y": -12, "w": 60, "h": 40, "fill": ROSA}]}
mae = pessoa("mae", 230, 900, bracos=[mae_braco])
mae["children"].insert(0, {"type": "path", "id": "mae-vestido", "commands": [["M", 30, 330], ["L", 0, 470], ["L", 200, 470], ["L", 170, 330], ["Z"]], "fill": CLARO})
extra.append({
    "start": s7, "end": e7, "layers": [cama, mae, crianca, dor],
    "portrait": regiao("A mãe em pé à esquerda dá o xarope à criança de cachecol sentada na cama à direita.", ["cama", "mae", "crianca", "dor"], role="contact"),
    "b3_semantics": {"events": [
        ev("ev-crianca", "ERAM CRIANÇAS", "action", ["crianca"], tcr - 0.4, tcr + 0.2, "Cama vazia", "Criança de cachecol sentada na cama", "Muitos pacientes eram crianças"),
        ev("ev-colher", "ERAM CRIANÇAS", "action", ["mae-braco"], tcr + 0.3, tcr + 0.9, "Braço da mãe baixo", "Colher de xarope na frente da criança", "A criança tomou o xarope"),
        ev("ev-dor", "COM DOR DE GARGANTA", "state_change", ["dor"], tdor - 0.3, tdor + 0.3, "Pescoço sem marca", "Anel vermelho no pescoço da criança", "Ela tomava o xarope por dor de garganta"),
    ], "graphics": []},
})

# ---------- cena 8 · mais de cem pessoas ----------
s8, e8 = e7, t_pal("Quase")
fileiras = []
for r in range(10):
    t0 = 0.15 + r * 0.19
    fileiras.append({"type": "group", "id": f"fila-{r}", "x": 180, "y": 420 + r * 115,
                     "motion": mov("information", "As fileiras somam mais de cem pessoas"),
                     "keys": [{"t": t0, "x": 100, "alpha": 0.3}, {"t": t0 + 0.35, "x": 180, "alpha": 1}],
                     "children": [{"type": "ellipse", "id": f"fila-{r}-{c}", "x": c * 88, "y": 0, "w": 60, "h": 60, "fill": CLARO if r < 9 else CINZA} for c in range(10)]})
extra.append({
    "start": s8, "end": e8, "layers": fileiras,
    "portrait": regiao("Grade de cem pequenas cabeças cinza, entrando fileira por fileira de cima para baixo.", [f["id"] for f in fileiras]),
    "b3_semantics": {"events": [ev("ev-cem", "MAIS DE CEM PESSOAS", "state_change", [f["id"] for f in fileiras], s8 + 0.15, s8 + 0.15 + 9 * 0.19 + 0.35,
                                   "Tela vazia", "Cem cabeças em dez fileiras", "Mostrar o tamanho da tragédia sem mostrar corpos")], "graphics": []},
})

# ---------- cena 9 · os fiscais de porta em porta ----------
s9, e9 = e8, t_pal("E", t_pal("porta."))
tfisc, tfras, tport = t_pal("fiscais", s9), t_pal("frascos,", s9), t_pal("porta", s9)
fisc_braco = {"type": "group", "id": "fisc-braco", "x": 150, "y": 170, "pivotX": 10, "pivotY": 18,
              "motion": mov("actor", "O fiscal bate na porta"),
              "keys": [{"t": tfras - s9 - 0.6, "angle": 0.5}, {"t": tfras - s9 - 0.4, "angle": -0.3}, {"t": tfras - s9 - 0.2, "angle": 0.1}, {"t": tfras - s9, "angle": -0.3}],
              "children": [{"type": "rect", "id": "fisc-braco-osso", "x": 0, "y": 0, "w": 200, "h": 34, "radius": 17, "fill": CLARO}]}
fiscal = pessoa("fiscal", 200, 960, bracos=[fisc_braco], jaleco=True)
fiscal["children"] += chapeu("fiscal")
fiscal.update({"motion": mov("actor", "O fiscal anda até a porta da casa"), "keys": [{"t": 0, "x": 110}, {"t": tfisc - s9, "x": 420}]})
porta = {"type": "group", "id": "casa", "x": 730, "y": 760, "children": [
    {"type": "path", "id": "casa-telhado", "commands": [["M", -40, 140], ["L", 170, 0], ["L", 380, 140], ["Z"]], "fill": CINZA},
    {"type": "rect", "id": "casa-parede", "x": 0, "y": 140, "w": 340, "h": 660, "radius": 6, "fill": "#25282d", "stroke": W, "lineWidth": 6},
    {"type": "rect", "id": "casa-porta", "x": 70, "y": 360, "w": 200, "h": 440, "radius": 10, "fill": ESCURO, "stroke": CLARO, "lineWidth": 6}]}
frasco9 = frasco("frasco9", 860, 1200, 0.45, 0.85, ROSA)
frasco9.update({"from": tfras - s9, "motion": mov("prop", "Da porta sai um frasco que vai para a caixa do fiscal"),
                "keys": [{"t": tfras - s9, "x": 860, "y": 1200}, {"t": tport - s9 + 0.2, "x": 640, "y": 1420}]})
caixa9 = {"type": "rect", "id": "caixa9", "x": 590, "y": 1490, "w": 200, "h": 130, "radius": 12, "fill": "#25282d", "stroke": W, "lineWidth": 6}
extra.append({
    "start": s9, "end": e9, "layers": [porta, caixa9, fiscal, frasco9],
    "portrait": regiao("Rua à noite: o fiscal de chapéu caminha até a porta da casa, bate e recolhe o frasco na caixa.", ["casa", "caixa9", "fiscal", "frasco9"], role="contact"),
    "b3_semantics": {"events": [
        ev("ev-anda", "OS FISCAIS", "action", ["fiscal"], s9, tfisc, "Fiscal longe da casa", "Fiscal parado em frente à porta", "Os fiscais foram atrás dos frascos"),
        ev("ev-bate", "ATRÁS DOS FRASCOS", "action", ["fisc-braco"], tfras - 0.6, tfras, "Braço parado", "O fiscal bateu na porta", "Busca de casa em casa"),
        ev("ev-recolhe", "DE PORTA EM PORTA", "action", ["frasco9"], tfras, tport + 0.2, "Frasco na porta", "Frasco dentro da caixa do fiscal", "Os frascos foram recolhidos"),
    ], "graphics": []},
})

# ---------- cena 10 · nenhuma lei exigia teste ----------
s10, e10 = e9, t_pal("A", t_pal("segurança."))
tnen, tseg = t_pal("Nenhuma", s10), t_pal("segurança.", s10)
doc = {"type": "group", "id": "lei-doc", "x": 230, "y": 520,
       "motion": mov("prop", "O livro de leis da época entra em cena"),
       "keys": [{"t": 0.05, "y": 620, "alpha": 0.3}, {"t": 0.6, "y": 520, "alpha": 1}],
       "children": [{"type": "rect", "id": "doc-folha", "x": 0, "y": 0, "w": 820, "h": 1000, "radius": 18, "fill": "#25282d", "stroke": W, "lineWidth": 6}]
       + [{"type": "rect", "id": f"doc-linha-{k}", "x": 70, "y": 110 + k * 130, "w": 460, "h": 26, "radius": 13, "fill": CINZA} for k in range(4)]
       + [{"type": "rect", "id": f"doc-caixa-{k}", "x": 620, "y": 90 + k * 130, "w": 70, "h": 70, "radius": 10, "fill": "none", "stroke": CLARO, "lineWidth": 5} for k in range(4)]
       + [{"type": "text", "id": "doc-teste", "text": "TESTE DE SEGURANÇA", "x": 70, "y": 680, "w": 700, "size": 58, "bold": True},
          {"type": "rect", "id": "doc-caixa-seg", "x": 620, "y": 790, "w": 110, "h": 110, "radius": 14, "fill": "none", "stroke": VERMELHO, "lineWidth": 8}]}
risco = {"type": "line", "id": "risco-lei", "points": [[280, 1170], [1000, 1270]], "color": VERMELHO, "lineWidth": 14, "from": tnen - s10,
         "motion": mov("information", "Um risco vermelho mostra que nenhuma lei pedia teste de segurança"),
         "keys": [{"t": tnen - s10, "progress": 0}, {"t": tnen - s10 + 0.5, "progress": 1}]}
caneta = {"type": "group", "id": "caneta", "x": 280, "y": 1170, "from": tnen - s10 - 0.3,
          "motion": mov("prop", "A caneta vermelha risca o item do teste de segurança"),
          "keys": [{"t": tnen - s10 - 0.3, "x": 280, "y": 1060}, {"t": tnen - s10, "x": 280, "y": 1170}, {"t": tnen - s10 + 0.5, "x": 1000, "y": 1270}, {"t": tnen - s10 + 0.9, "x": 1010, "y": 1150}],
          "children": [{"type": "rect", "id": "caneta-corpo", "x": -10, "y": -170, "w": 34, "h": 150, "radius": 12, "fill": CLARO, "angle": 0.35},
                       {"type": "rect", "id": "caneta-ponta", "x": -6, "y": -30, "w": 22, "h": 34, "radius": 6, "fill": VERMELHO, "angle": 0.35}]}
vazio = {"type": "group", "id": "anel-vazio", "x": 850, "y": 1310, "pivotX": 55, "pivotY": 55, "from": tseg - s10 - 0.2,
         "motion": mov("information", "A caixa do teste fica destacada: vazia"),
         "keys": [{"t": tseg - s10 - 0.2, "scaleX": 1.6, "scaleY": 1.6, "alpha": 0.3}, {"t": tseg - s10 + 0.3, "scaleX": 1, "scaleY": 1, "alpha": 1}],
         "children": [{"type": "ellipse", "id": "anel-vazio-e", "x": -30, "y": -30, "w": 170, "h": 170, "fill": "none", "stroke": VERMELHO, "lineWidth": 6}]}
extra.append({
    "start": s10, "end": e10, "layers": [doc, risco, caneta, vazio],
    "portrait": regiao("A folha da lei ocupa o centro; embaixo, a linha do teste de segurança é riscada e sua caixa fica vazia.", ["lei-doc", "risco-lei", "caneta", "anel-vazio"]),
    "b3_semantics": {"events": [
        ev("ev-doc", "E AQUI VEM", "state_change", ["lei-doc"], s10 + 0.05, s10 + 0.6, "Tela vazia", "Folha de lei com itens e caixas", "Apresentar o que a lei da época exigia"),
        ev("ev-risco", "NENHUMA LEI EXIGIA", "action", ["caneta", "risco-lei"], tnen - 0.3, tnen + 0.9, "Item do teste de segurança sem marca", "Item riscado em vermelho", "Nenhuma lei exigia teste de segurança"),
        ev("ev-vazio", "TESTE DE SEGURANÇA", "state_change", ["anel-vazio"], tseg - 0.2, tseg + 0.3, "Caixa comum", "Caixa destacada por um anel vermelho, vazia", "O teste não era obrigatório"),
    ], "graphics": [{"id": "risco-lei", "role": "emphasis"}]},
})

# ---------- cena 11 · punida só pelo nome "elixir" ----------
s11, e11 = e10, t_pal("Por")
tpun, telx, talc = t_pal("punida", s11), t_pal("elixir,", s11), t_pal("álcool.", s11)
frasco11 = frasco("frasco11", 200, 820, 1.4, 0.85, ROSA, extra=[{"type": "text", "id": "rotulo-elixir", "text": "ELIXIR", "x": 52, "y": 330, "w": 220, "size": 50, "bold": True, "color": ESCURO}])
frasco11.update({"motion": mov("prop", "O frasco chamado de elixir entra em cena"), "keys": [{"t": 0.05, "x": 120, "alpha": 0.3}, {"t": 0.5, "x": 200, "alpha": 1}]})
carimbo = {"type": "group", "id": "carimbo", "x": 620, "y": 700, "from": tpun - s11 - 0.4,
           "motion": mov("prop", "O carimbo da punição desce"),
           "keys": [{"t": tpun - s11 - 0.4, "y": 560}, {"t": tpun - s11, "y": 700}],
           "children": [{"type": "rect", "id": "carimbo-cabo", "x": 60, "y": 0, "w": 60, "h": 120, "radius": 20, "fill": CLARO},
                        {"type": "rect", "id": "carimbo-base", "x": 0, "y": 110, "w": 180, "h": 60, "radius": 10, "fill": VERMELHO}]}
moeda = {"type": "ellipse", "id": "moeda", "x": 690, "y": 1000, "w": 70, "h": 70, "fill": CLARO, "stroke": W, "lineWidth": 4, "from": tpun - s11 + 0.2,
         "motion": mov("prop", "Cai uma moedinha: a multa foi pequena"),
         "keys": [{"t": tpun - s11 + 0.2, "y": 880}, {"t": tpun - s11 + 0.8, "y": 1000}]}
alcool = {"type": "group", "id": "alcool", "x": 820, "y": 1150, "from": telx - s11 + 0.8,
          "motion": mov("prop", "O álcool que um elixir deveria ter"),
          "keys": [{"t": telx - s11 + 0.8, "x": 860, "alpha": 0.3}, {"t": telx - s11 + 1.3, "x": 820, "alpha": 1}],
          "children": [{"type": "path", "id": "alcool-taca", "commands": [["M", 0, 0], ["L", 200, 0], ["L", 120, 160], ["L", 120, 260], ["L", 80, 260], ["L", 80, 160], ["Z"]], "fill": "none", "stroke": W, "lineWidth": 8},
                       {"type": "text", "id": "alcool-txt", "text": "ÁLCOOL", "x": -20, "y": 290, "w": 260, "size": 50, "bold": True}]}
seta11 = seta("seta-alcool", (820, 1200), (490, 1200), talc - s11 - 0.6, talc - s11 - 0.1, s11, "O elixir deveria ter álcool")
xis = {"type": "line", "id": "xis-alcool", "points": [[420, 1180], [540, 1320]], "color": VERMELHO, "lineWidth": 14, "from": talc - s11 - 0.15,
       "motion": mov("information", "Mas este frasco não tinha álcool"), "keys": [{"t": talc - s11 - 0.15, "progress": 0}, {"t": talc - s11 + 0.15, "progress": 1}]}
extra.append({
    "start": s11, "end": e11, "layers": [frasco11, carimbo, moeda, alcool, seta11, xis],
    "portrait": regiao("Frasco escrito ELIXIR à esquerda; à direita o carimbo da punição, a moeda da multa e a taça de álcool que faltava.",
                       ["frasco11", "carimbo", "moeda", "alcool", "seta-alcool", "xis-alcool"]),
    "b3_semantics": {"events": [
        ev("ev-elixir", "A EMPRESA", "state_change", ["frasco11"], s11 + 0.05, s11 + 0.5, "Tela vazia", "Frasco grande com rótulo ELIXIR", "Mostrar o nome do produto"),
        ev("ev-carimbo", "SÓ FOI PUNIDA", "action", ["carimbo"], tpun - 0.4, tpun, "Carimbo no alto", "Carimbo vermelho batido", "A empresa foi punida"),
        ev("ev-moeda", "SÓ FOI PUNIDA", "action", ["moeda"], tpun + 0.2, tpun + 0.8, "Mesa vazia", "Moedinha caída", "A punição foi uma multa"),
        ev("ev-alcool", "E ELIXIR TINHA", "state_change", ["alcool"], telx + 0.8, telx + 1.3, "Só o frasco", "Taça de álcool ao lado", "Elixir era nome de remédio com álcool"),
        ev("ev-seta-alcool", "QUE TER ÁLCOOL", "relationship", ["seta-alcool"], talc - 0.6, talc - 0.1, "Taça sem ligação", "Seta da taça para o frasco", "O elixir deveria conter álcool"),
        ev("ev-xis", "QUE TER ÁLCOOL", "state_change", ["xis-alcool"], talc - 0.15, talc + 0.15, "Rótulo ELIXIR sem marca", "Risco vermelho no frasco", "Este elixir não tinha álcool; por isso a punição"),
    ], "graphics": [conector("seta-alcool", "ev-seta-alcool", "o álcool deveria estar no elixir", "alcool", 0, 50, "frasco11", 290, 380),
                    {"id": "xis-alcool", "role": "emphasis"}, {"id": "alcool-taca", "role": "artwork"}]},
})

# ---------- cena 12 · a lei de 1938 ----------
s12, e12 = e11, t_pal("Manda")
t38, tsai, tnovo, tprov, tvend = t_pal("1938,", s12), t_pal("saiu", s12), t_pal("remédio", s12), t_pal("provar", s12), t_pal("vendido.", s12)
martelo = {"type": "group", "id": "martelo", "x": 820, "y": 380, "pivotX": 20, "pivotY": 200, "from": 0,
           "motion": mov("prop", "O martelo bate: a lei foi aprovada em 1938"),
           "keys": [{"t": t38 - s12 - 0.2, "angle": -0.7}, {"t": t38 - s12 + 0.2, "angle": 0.2}],
           "children": [{"type": "rect", "id": "mart-cabo", "x": 0, "y": 40, "w": 40, "h": 200, "radius": 14, "fill": CLARO},
                        {"type": "rect", "id": "mart-cabeca", "x": -60, "y": 0, "w": 160, "h": 70, "radius": 16, "fill": W}]}
ano = {"type": "text", "id": "ano-1938", "text": "1938", "x": 160, "y": 330, "w": 600, "size": 140, "bold": True, "from": t38 - s12}
folha = {"type": "group", "id": "lei-1938", "x": 160, "y": 640, "pivotX": 0, "pivotY": 0, "from": tsai - s12 - 0.1,
         "motion": mov("prop", "A nova lei se desenrola"),
         "keys": [{"t": tsai - s12 - 0.1, "scaleY": 0.1}, {"t": tsai - s12 + 0.5, "scaleY": 1}],
         "children": [{"type": "rect", "id": "lei38-folha", "x": 0, "y": 0, "w": 940, "h": 300, "radius": 16, "fill": "#25282d", "stroke": W, "lineWidth": 6}]
         + [{"type": "rect", "id": f"lei38-l{k}", "x": 60, "y": 60 + k * 70, "w": 840 - k * 160, "h": 24, "radius": 12, "fill": CINZA} for k in range(3)]}
f12 = frasco("frasco12", 140, 1080, 0.85, 0.85, ROSA)
f12.update({"from": tnovo - s12 - 0.1, "motion": mov("prop", "Um remédio novo entra no caminho"), "keys": [{"t": tnovo - s12 - 0.1, "y": 1180, "alpha": 0.3}, {"t": tnovo - s12 + 0.3, "y": 1080, "alpha": 1}]})
escudo = {"type": "group", "id": "escudo", "x": 500, "y": 1110, "pivotX": 90, "pivotY": 100, "from": tprov - s12 - 0.5,
          "motion": mov("information", "O escudo do teste de segurança aparece"),
          "keys": [{"t": tprov - s12 - 0.5, "scaleX": 0.3, "scaleY": 0.3}, {"t": tprov - s12 - 0.1, "scaleX": 1, "scaleY": 1}],
          "children": [{"type": "path", "id": "escudo-forma", "commands": [["M", 0, 20], ["L", 90, 0], ["L", 180, 20], ["Q", 180, 160, 90, 220], ["Q", 0, 160, 0, 20], ["Z"]], "fill": "#25282d", "stroke": W, "lineWidth": 8},
                       {"type": "line", "id": "escudo-visto", "points": [[45, 105], [80, 145], [140, 65]], "color": W, "lineWidth": 12}]}
loja = {"type": "group", "id": "loja", "x": 840, "y": 1090, "pivotX": 110, "pivotY": 120, "from": tvend - s12 - 0.7,
        "motion": mov("prop", "A farmácia: só depois o remédio pode ser vendido"),
        "keys": [{"t": tvend - s12 - 0.7, "scaleX": 0.3, "scaleY": 0.3}, {"t": tvend - s12 - 0.3, "scaleX": 1, "scaleY": 1}],
        "children": [{"type": "rect", "id": "loja-toldo", "x": 0, "y": 0, "w": 230, "h": 60, "radius": 12, "fill": CINZA},
                     {"type": "rect", "id": "loja-corpo", "x": 10, "y": 60, "w": 210, "h": 180, "radius": 8, "fill": "#25282d", "stroke": W, "lineWidth": 6},
                     {"type": "rect", "id": "loja-cruz-v", "x": 95, "y": 100, "w": 40, "h": 100, "radius": 6, "fill": W},
                     {"type": "rect", "id": "loja-cruz-h", "x": 65, "y": 130, "w": 100, "h": 40, "radius": 6, "fill": W}]}
seta_a = seta("seta-teste", (310, 1270), (500, 1240), tprov - s12, tprov - s12 + 0.4, s12, "O remédio novo passa pelo teste de segurança")
seta_b = seta("seta-venda", (680, 1220), (840, 1210), tvend - s12 - 0.2, tvend - s12 + 0.3, s12, "Só depois do teste ele vai para a farmácia")
extra.append({
    "start": s12, "end": e12, "layers": [ano, martelo, folha, f12, seta_a, escudo, seta_b, loja],
    "portrait": regiao("Ano e martelo no alto, a lei desenrolada no meio e embaixo o caminho: remédio novo, teste de segurança, farmácia.",
                       ["ano-1938", "martelo", "lei-1938", "frasco12", "seta-teste", "escudo", "seta-venda", "loja"]),
    "b3_semantics": {"events": [
        ev("ev-martelo", "EM 1938", "action", ["martelo"], t38 - 0.2, t38 + 0.2, "Martelo erguido", "Martelo batido", "A lei foi aprovada em 1938"),
        ev("ev-lei", "SAIU A LEI", "state_change", ["lei-1938"], tsai - 0.1, tsai + 0.5, "Sem documento", "Folha da nova lei aberta", "Saiu a nova lei"),
        ev("ev-novo", "TODO REMÉDIO NOVO", "state_change", ["frasco12"], tnovo - 0.1, tnovo + 0.3, "Caminho vazio", "Frasco de remédio novo no início do caminho", "A lei vale para todo remédio novo"),
        ev("ev-seta-teste", "A PROVAR QUE É SEGURO", "relationship", ["seta-teste"], tprov, tprov + 0.4, "Frasco parado", "Seta do frasco ao teste", "O remédio passa pelo teste"),
        ev("ev-escudo", "A PROVAR QUE É SEGURO", "state_change", ["escudo"], tprov - 0.5, tprov - 0.1, "Sem teste", "Escudo com visto", "Ele precisa provar que é seguro"),
        ev("ev-seta-venda", "ANTES DE SER VENDIDO", "relationship", ["seta-venda"], tvend - 0.2, tvend + 0.3, "Escudo sem saída", "Seta do escudo à farmácia", "Só depois o remédio vai para a venda"),
        ev("ev-loja", "ANTES DE SER VENDIDO", "state_change", ["loja"], tvend - 0.7, tvend - 0.3, "Fim do caminho vazio", "Farmácia com cruz", "Aí sim ele pode ser vendido"),
    ], "graphics": [conector("seta-teste", "ev-seta-teste", "o remédio novo vai para o teste", "frasco12", 170, 190, "escudo", 0, 130),
                    conector("seta-venda", "ev-seta-venda", "depois do teste vai para a farmácia", "escudo", 180, 110, "loja", 0, 120),
                    {"id": "escudo-forma", "role": "artwork"}, {"id": "escudo-visto", "role": "artwork"}]},
})

# ---------- cena 13 · manda para alguém ----------
s13, e13 = e12, t_pal("Me")
tpr = t_pal("pronto.", s13)
celular = {"type": "group", "id": "celular", "x": 430, "y": 700,
           "motion": mov("prop", "O celular sobe para compartilhar o vídeo"),
           "keys": [{"t": 0, "y": 830, "alpha": 0.3}, {"t": 0.5, "y": 700, "alpha": 1}],
           "children": [{"type": "rect", "id": "cel-corpo", "x": 0, "y": 0, "w": 420, "h": 800, "radius": 50, "fill": "#25282d", "stroke": W, "lineWidth": 8},
                        {"type": "rect", "id": "cel-tela-1", "x": 50, "y": 120, "w": 320, "h": 40, "radius": 20, "fill": CINZA},
                        {"type": "rect", "id": "cel-tela-2", "x": 50, "y": 200, "w": 240, "h": 40, "radius": 20, "fill": CINZA}]}
aviao = {"type": "group", "id": "aviao", "x": 560, "y": 1150, "from": 0.8,
         "motion": mov("prop", "O aviãozinho de papel leva o vídeo para outra pessoa"),
         "keys": [{"t": 0.8, "x": 560, "y": 1150}, {"t": tpr - s13 + 0.3, "x": 880, "y": 520}],
         "children": [{"type": "path", "id": "aviao-forma", "commands": [["M", 0, 60], ["L", 170, 0], ["L", 70, 110], ["Z"]], "fill": W}]}
extra.append({
    "start": s13, "end": e13, "layers": [celular, aviao],
    "portrait": regiao("Celular no centro; um aviãozinho de papel sai dele em direção ao alto da tela.", ["celular", "aviao"]),
    "b3_semantics": {"events": [
        ev("ev-celular", "MANDA PARA QUEM", "state_change", ["celular"], s13, s13 + 0.5, "Tela vazia", "Celular no centro", "Convidar a compartilhar"),
        ev("ev-aviao", "NASCE PRONTO", "action", ["aviao"], s13 + 0.8, tpr + 0.3, "Aviãozinho na tela do celular", "Aviãozinho voou para fora", "Mandar o vídeo para alguém"),
    ], "graphics": [{"id": "aviao-forma", "role": "artwork"}]},
})

# ---------- cena 14 · me siga ----------
s14, e14 = e13, FIM_VIDEO
logo_img = {"type": "image", "id": "logo", "path": "logo.jpg", "x": 390, "y": 560, "w": 500, "h": 500,
            "motion": mov("prop", "O logo do canal desce para o Me siga"),
            "keys": [{"t": 0, "y": 420, "alpha": 0.3}, {"t": 0.5, "y": 560, "alpha": 1}]}
botao = {"type": "group", "id": "botao", "x": 340, "y": 1180, "pivotX": 300, "pivotY": 60,
         "motion": mov("prop", "O botão SEGUIR aparece e é apertado"),
         "keys": [{"t": 0.6, "scaleX": 0.3, "scaleY": 0.3}, {"t": 1.0, "scaleX": 1, "scaleY": 1}, {"t": 2.2, "scaleX": 1, "scaleY": 1}, {"t": 2.4, "scaleX": 0.9, "scaleY": 0.9}, {"t": 2.6, "scaleX": 1, "scaleY": 1}],
         "children": [{"type": "rect", "id": "botao-fundo", "x": 0, "y": 0, "w": 600, "h": 120, "radius": 60, "fill": W},
                      {"type": "text", "id": "botao-txt", "text": "SEGUIR", "x": 190, "y": 22, "w": 400, "size": 72, "bold": True, "color": ESCURO}]}
check_fim = {"type": "line", "id": "visto-seguir", "points": [[1000, 1230], [1035, 1270], [1100, 1180]], "color": W, "lineWidth": 12, "from": 2.6,
             "motion": mov("information", "O visto confirma: seguindo"), "keys": [{"t": 2.6, "progress": 0}, {"t": 3.0, "progress": 1}]}
extra.append({
    "start": s14, "end": e14, "layers": [logo_img, botao, check_fim],
    "portrait": regiao("Logo do canal no alto e o botão SEGUIR embaixo, apertado e confirmado com um visto.", ["logo", "botao", "visto-seguir"]),
    "b3_semantics": {"events": [
        ev("ev-logo", "ME SIGA", "state_change", ["logo"], s14, s14 + 0.5, "Tela vazia", "Logo do canal no centro", "Mostrar o canal a seguir"),
        ev("ev-botao", "PARA MAIS DICAS", "action", ["botao"], s14 + 0.6, s14 + 2.6, "Sem botão", "Botão SEGUIR aparece e é apertado", "Convidar a seguir"),
        ev("ev-visto", "E CURIOSIDADES", "state_change", ["visto-seguir"], s14 + 2.6, s14 + 3.0, "Botão sem marca", "Visto ao lado do botão", "Seguindo o canal"),
    ], "graphics": [{"id": "visto-seguir", "role": "emphasis"}]},
})

efeitos_extra = [
    sfx("everyday-props/props-drip.wav", tdg + 0.2, 0.15), sfx("digital/digital-denied.wav", tvn, 0.18),
    sfx("swishes-and-zips/" + "swish-medium.wav", t15 - 0.3, 0.15) if (KIT / "swishes-and-zips" / "swish-medium.wav").exists() else sfx("pops/pop-medium-in.wav", t15, 0.15),
    sfx("foley/foley-glass-touch.wav", tcr + 0.8, 0.2), sfx("booms-and-bass/boom-hit-soft.wav", s8 + 0.1, 0.2),
    sfx("foley/foley-wood-touch.wav", tfras - 0.4, 0.3), sfx("foley/foley-wood-touch.wav", tfras, 0.3), sfx("foley/foley-glass-slide.wav", tport, 0.2),
    sfx("writing-and-drawing/writing-marker-draw.wav", tnen, 0.2), sfx("impacts/impact-light-firm.wav", tpun, 0.25),
    sfx("money/" + "coin-drop.wav", tpun + 0.7, 0.2) if (KIT / "money" / "coin-drop.wav").exists() else sfx("tones/tone-ding-low.wav", tpun + 0.7, 0.15),
    sfx("impacts/impact-deep-firm.wav", t38, 0.25), sfx("tones/tone-ding-high.wav", tprov + 0.6, 0.15), sfx("pops/pop-small-in.wav", tvend + 0.4, 0.15),
    sfx("swipes/" + "swipe-up.wav", tpr, 0.15) if (KIT / "swipes" / "swipe-up.wav").exists() else sfx("pops/pop-small-out.wav", tpr, 0.15),
    sfx("pops/pop-medium-in.wav", s14 + 0.8, 0.15), sfx("tones/tone-ding-mid.wav", s14 + 2.7, 0.15),
]
