"""Monta o project.json B3 (9:16) do vídeo do Elixir Sulfanilamida.

Prévia: 0 a 21,5 s (4 cenas). Legendas do vídeo inteiro, com os tempos reais da narração
(faster-whisper local, palavras trocadas pelas do roteiro aprovado).
Plano de desenho: 1280 x 2275,56; área útil x 77-1126, y 182-1680 (faixa da legenda abaixo).
"""
import difflib
import json
import re
import shutil
import unicodedata
from pathlib import Path

AQUI = Path(__file__).parent
KIT = Path(r"E:\Progamas\MONTIONS\mecanismo\public\sfxkit\sfx-kit-main\sounds")

W, CINZA, CLARO, ESCURO = "#e7e9eb", "#858990", "#b9bdc3", "#3a3d43"
VERMELHO, ROSA = "#e0473e", "#d98ea3"


# ---------- tempos das palavras ----------
def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


roteiro = (AQUI / "../../roteiros/elixir_sulfanilamida.md").read_text(encoding="utf-8")
fala = roteiro.split("## Texto da fala")[1].split("\n## ")[0].split("\n", 1)[1]
palavras = fala.split()
ww = json.loads((AQUI / "words_whisper.json").read_text(encoding="utf-8"))["words"]
a, b = [norm(p) for p in palavras], [norm(w["word"]) for w in ww]
tempos = [None] * len(palavras)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            tempos[i1 + k] = (ww[j1 + k]["start"], ww[j1 + k]["end"])
    elif op == "replace":  # ex.: "sulfanilamida" virou "sulfa nilamida"
        st, en = ww[j1]["start"], ww[j2 - 1]["end"]
        n = i2 - i1
        for k in range(n):
            tempos[i1 + k] = (st + (en - st) * k / n, st + (en - st) * (k + 1) / n)
for i, t in enumerate(tempos):  # palavra que o Whisper não ouviu: herda o vizinho
    if t is None:
        tempos[i] = (tempos[i - 1][1], tempos[i - 1][1] + 0.2)

# frases da legenda (uma linha, por sentido)
FRASES = [
    "Esse xarope", "foi testado", "no sabor, na cor", "e no cheiro.", "Só ninguém testou", "se ele matava.",
    "Estados Unidos, 1937.", "Uma empresa queria", "vender um remédio", "contra infecções,", "a sulfanilamida,",
    "em versão líquida.", "O químico dissolveu", "o pó", "num solvente adocicado", "e pôs sabor", "de framboesa.",
    "Só que o problema", "estava no solvente.", "Era dietilenoglicol,", "um líquido usado", "como anticongelante.",
    "E ele é um veneno.", "O xarope chegou", "a quinze estados.", "Muitos pacientes", "eram crianças",
    "com dor de garganta.", "Mais de cem pessoas", "morreram.", "Quase todos", "os fiscais", "do governo saíram",
    "atrás dos frascos,", "de porta em porta.", "E aqui vem", "o absurdo:", "nenhuma lei exigia", "teste de segurança.",
    "A empresa", "só foi punida", "porque chamou", "o produto", "de \"elixir\",", "e elixir tinha", "que ter álcool.",
    "Por isso, em 1938,", "saiu a lei", "que obriga", "todo remédio novo", "a provar que é seguro",
    "antes de ser vendido.", "Manda para quem", "acha que remédio", "nasce pronto.", "Me siga", "para mais dicas",
    "de farmacologia", "e curiosidades", "sobre a área.",
]
captions, i = [], 0
for f in FRASES:
    n = len(f.split())
    assert " ".join(palavras[i:i + n]) == f, (f, palavras[i:i + n])
    captions.append({"start": round(tempos[i][0], 3), "end": round(tempos[i + n - 1][1] + 0.12, 3), "text": f.upper()})
    i += n
assert i == len(palavras)
for c1, c2 in zip(captions, captions[1:]):  # sem sobreposição
    c1["end"] = min(c1["end"], c2["start"] - 0.02)


def cue(texto):
    t = texto.upper()
    exato = [k for k, c in enumerate(captions) if c["text"].rstrip(".,:") == t.rstrip(".,:")]
    return exato[0] if exato else next(k for k, c in enumerate(captions) if t in c["text"])


def t_pal(palavra, depois=0.0):
    """Tempo absoluto da 1ª ocorrência da palavra a partir de 'depois'."""
    return next(tempos[k][0] for k, p in enumerate(palavras) if norm(p) == norm(palavra) and tempos[k][0] >= depois)


# ---------- peças de desenho ----------
def frasco(pid, x, y, s=1.0, cheio=1.0, cor=CLARO, extra=None):
    """Frasco âmbar de xarope desenhado em cinza/branco: corpo, ombro, gargalo, rolha, rótulo vazio."""
    ch = [
        {"type": "rect", "id": f"{pid}-corpo", "x": 0, "y": 120 * s, "w": 200 * s, "h": 300 * s, "radius": 34 * s, "fill": ESCURO, "stroke": W, "lineWidth": 6},
        {"type": "rect", "id": f"{pid}-liquido", "x": 12 * s, "y": (132 + 276 * (1 - cheio)) * s, "w": 176 * s, "h": 276 * cheio * s, "radius": 24 * s, "fill": cor},
        {"type": "rect", "id": f"{pid}-gargalo", "x": 66 * s, "y": 50 * s, "w": 68 * s, "h": 80 * s, "radius": 10 * s, "fill": ESCURO, "stroke": W, "lineWidth": 6},
        {"type": "rect", "id": f"{pid}-rolha", "x": 58 * s, "y": 10 * s, "w": 84 * s, "h": 48 * s, "radius": 12 * s, "fill": CINZA},
        {"type": "rect", "id": f"{pid}-rotulo", "x": 30 * s, "y": 210 * s, "w": 140 * s, "h": 110 * s, "radius": 8 * s, "fill": W},
    ]
    if cheio <= 0:  # frasco vazio: sem retângulo de líquido
        ch = [c for c in ch if not c["id"].endswith("-liquido")]
    if extra:
        ch += extra
    return {"type": "group", "id": pid, "x": x, "y": y, "children": ch}


def pessoa(pid, x, y, bracos=None, jaleco=False):
    """Boneco B3: cabeça redonda lisa, tronco arredondado, braços e pernas arredondados."""
    corpo = CLARO if jaleco else W
    ch = [
        {"type": "rect", "id": f"{pid}-perna-e", "x": 52, "y": 330, "w": 40, "h": 260, "radius": 20, "fill": CINZA},
        {"type": "rect", "id": f"{pid}-perna-d", "x": 108, "y": 330, "w": 40, "h": 260, "radius": 20, "fill": W},
        {"type": "rect", "id": f"{pid}-tronco", "x": 30, "y": 130, "w": 140, "h": 250 if not jaleco else 300, "radius": 40, "fill": corpo},
        {"type": "ellipse", "id": f"{pid}-cabeca", "x": 40, "y": 0, "w": 120, "h": 120, "fill": W},
    ]
    if bracos:
        ch += bracos
    return {"type": "group", "id": pid, "x": x, "y": y, "children": ch}


def check(cid, x, y, t0, t1):
    return {"type": "line", "id": cid, "points": [[x, y + 40], [x + 35, y + 80], [x + 100, y - 10]],
            "color": W, "lineWidth": 12, "from": t0,
            "motion": {"role": "information", "reason": "O visto marca o teste que a narração acabou de citar"},
            "keys": [{"t": t0, "progress": 0}, {"t": t1, "progress": 1}]}


def linha_teste(rid, y, icone, t_aparece):
    return {"type": "group", "id": rid, "x": 560, "y": y, "from": t_aparece,
            "motion": {"role": "information", "reason": "A linha do teste entra quando a fala cita esse teste"},
            "keys": [{"t": t_aparece, "alpha": 0.25, "x": 620}, {"t": t_aparece + 0.3, "alpha": 1, "x": 560}],
            "children": icone + [{"type": "rect", "id": f"{rid}-caixa", "x": 330, "y": 0, "w": 150, "h": 150, "radius": 22, "fill": "none", "stroke": W, "lineWidth": 8}]}


# ---------- cena 1 · 0 a 6,98 s: os 3 testes e o que faltou ----------
s1, e1 = 0.0, t_pal("Estados")
ts, tc, tch = t_pal("sabor"), t_pal("cor"), t_pal("cheiro")
tn, tm = t_pal("ninguém"), t_pal("matava")
colher = [{"type": "ellipse", "id": "ic-colher-concha", "x": 40, "y": 30, "w": 110, "h": 70, "fill": W},
          {"type": "rect", "id": "ic-colher-cabo", "x": 140, "y": 55, "w": 140, "h": 22, "radius": 11, "fill": CLARO}]
gota = [{"type": "path", "id": "ic-gota", "commands": [["M", 150, 10], ["Q", 230, 110, 150, 140], ["Q", 70, 110, 150, 10], ["Z"]], "fill": ROSA, "stroke": W, "lineWidth": 5}]
nariz = [{"type": "path", "id": "ic-cheiro-1", "commands": [["M", 60, 120], ["Q", 90, 70, 60, 30]], "fill": "none", "stroke": W, "lineWidth": 9},
         {"type": "path", "id": "ic-cheiro-2", "commands": [["M", 130, 130], ["Q", 160, 75, 130, 20]], "fill": "none", "stroke": W, "lineWidth": 9},
         {"type": "path", "id": "ic-cheiro-3", "commands": [["M", 200, 120], ["Q", 230, 70, 200, 30]], "fill": "none", "stroke": W, "lineWidth": 9}]
caveira = [{"type": "ellipse", "id": "ic-caveira-cranio", "x": 70, "y": 0, "w": 150, "h": 130, "fill": W},
           {"type": "rect", "id": "ic-caveira-queixo", "x": 105, "y": 105, "w": 80, "h": 45, "radius": 12, "fill": W},
           {"type": "ellipse", "id": "ic-caveira-olho-e", "x": 100, "y": 45, "w": 36, "h": 36, "fill": CINZA},
           {"type": "ellipse", "id": "ic-caveira-olho-d", "x": 155, "y": 45, "w": 36, "h": 36, "fill": CINZA}]
cena1 = {
    "start": s1, "end": e1,
    "layers": [
        frasco("frasco1", 140, 820, 1.25, 0.85, ROSA),
        linha_teste("linha-sabor", 640, colher, ts - 0.15),
        linha_teste("linha-cor", 860, gota, tc - 0.15),
        linha_teste("linha-cheiro", 1080, nariz, tch - 0.15),
        check("visto-sabor", 900, 685, ts + 0.15, ts + 0.5),
        check("visto-cor", 900, 905, tc + 0.15, tc + 0.5),
        check("visto-cheiro", 900, 1125, tch + 0.15, tch + 0.5),
        {"type": "group", "id": "linha-seguranca", "x": 560, "y": 1320, "from": tn - 0.1,
         "motion": {"role": "information", "reason": "Aparece o teste que ninguém fez: o de segurança"},
         "keys": [{"t": tn - 0.1, "alpha": 0.25, "x": 620}, {"t": tn + 0.25, "alpha": 1, "x": 560}],
         "children": caveira + [{"type": "rect", "id": "linha-seguranca-caixa", "x": 330, "y": 0, "w": 150, "h": 150, "radius": 22, "fill": "none", "stroke": VERMELHO, "lineWidth": 8}]},
        {"type": "group", "id": "interrogacao", "x": 920, "y": 1345, "from": tm - 0.1,
         "motion": {"role": "information", "reason": "A caixa do teste de segurança fica sem visto: ninguém testou"},
         "keys": [{"t": tm - 0.1, "alpha": 0.25, "y": 1385}, {"t": tm + 0.25, "alpha": 1, "y": 1345}],
         "children": [
             {"type": "path", "id": "interrogacao-gancho", "commands": [["M", 10, 30], ["Q", 10, 0, 40, 0], ["Q", 72, 0, 72, 32], ["Q", 72, 55, 42, 68], ["L", 42, 82]], "fill": "none", "stroke": VERMELHO, "lineWidth": 12},
             {"type": "ellipse", "id": "interrogacao-ponto", "x": 34, "y": 94, "w": 17, "h": 17, "fill": VERMELHO}]},
    ],
    "portrait": {
        "intent": "Frasco à esquerda e lista vertical de testes à direita; a lista cresce de cima para baixo e o teste de segurança fica por último, sem visto.",
        "regions": [
            {"id": "r-frasco", "role": "prop", "layer_ids": ["frasco1"], "region": {"x": 120, "y": 800, "w": 300, "h": 560}, "intent": "O xarope testado, sempre visível enquanto a lista cresce."},
            {"id": "r-lista", "role": "information", "layer_ids": ["linha-sabor", "linha-cor", "linha-cheiro", "linha-seguranca", "visto-sabor", "visto-cor", "visto-cheiro", "interrogacao"],
             "region": {"x": 540, "y": 600, "w": 586, "h": 1078}, "intent": "Quatro linhas de teste com caixa; três ganham visto e a última fica vazia."},
        ],
    },
    "b3_semantics": {
        "events": [
            {"id": "ev-sabor", "cue_index": cue("NO SABOR"), "kind": "state_change", "layer_ids": ["linha-sabor", "visto-sabor"], "start": ts - 0.15, "end": ts + 0.5,
             "before": "Lista vazia ao lado do frasco", "after": "Linha da colher com a caixa marcada", "purpose": "Mostrar que o sabor foi testado"},
            {"id": "ev-cor", "cue_index": cue("NO SABOR"), "kind": "state_change", "layer_ids": ["linha-cor", "visto-cor"], "start": tc - 0.15, "end": tc + 0.5,
             "before": "Só o teste de sabor marcado", "after": "Linha da gota rosa marcada", "purpose": "Mostrar que a cor foi testada"},
            {"id": "ev-cheiro", "cue_index": cue("E NO CHEIRO"), "kind": "state_change", "layer_ids": ["linha-cheiro", "visto-cheiro"], "start": tch - 0.15, "end": tch + 0.5,
             "before": "Dois testes marcados", "after": "Linha do cheiro marcada; três testes feitos", "purpose": "Completar os três testes que foram feitos"},
            {"id": "ev-seguranca", "cue_index": cue("SÓ NINGUÉM TESTOU"), "kind": "state_change", "layer_ids": ["linha-seguranca"], "start": tn - 0.1, "end": tn + 0.25,
             "before": "A lista termina no cheiro", "after": "Surge a linha da caveira com caixa vermelha vazia", "purpose": "Mostrar o teste que faltou: o de segurança"},
            {"id": "ev-sem-visto", "cue_index": cue("SE ELE MATAVA"), "kind": "state_change", "layer_ids": ["interrogacao"], "start": tm - 0.1, "end": tm + 0.25,
             "before": "Caixa vermelha vazia", "after": "Um ponto de interrogação vermelho ocupa a caixa", "purpose": "Ninguém sabia se o xarope matava"},
        ],
        "graphics": [
            {"id": "visto-sabor", "role": "emphasis"}, {"id": "visto-cor", "role": "emphasis"}, {"id": "visto-cheiro", "role": "emphasis"},
            {"id": "ic-cheiro-1", "role": "artwork"}, {"id": "ic-cheiro-2", "role": "artwork"}, {"id": "ic-cheiro-3", "role": "artwork"},
        ],
    },
}

# ---------- cena 2 · 6,98 a 10,4 s: Estados Unidos, 1937 ----------
s2, e2 = e1, t_pal("Uma")
t37 = t_pal("1937.")
janelas = []
for r in range(2):
    for c in range(4):
        janelas.append({"type": "rect", "id": f"jan-{r}{c}", "x": 60 + c * 170, "y": 140 + r * 170, "w": 110, "h": 110, "radius": 10, "fill": ESCURO})
acesas = [{"type": "rect", "id": f"jan-acesa-{r}{c}", "x": 60 + c * 170, "y": 140 + r * 170, "w": 110, "h": 110, "radius": 10, "fill": W}
          for r in range(2) for c in range(4)]
fumaca = [{"type": "ellipse", "id": f"fumaca-{k}", "x": 590 + k * 15, "y": -60, "w": 90 + k * 20, "h": 70 + k * 14, "fill": CINZA, "from": t37 - s2 + k * 0.35,
           "motion": {"role": "prop", "reason": "A fábrica começa a funcionar em 1937"},
           "keys": [{"t": t37 - s2 + k * 0.35, "alpha": 0, "y": -40}, {"t": t37 - s2 + k * 0.35 + 1.4, "alpha": 0.85, "y": -260 - k * 40}]} for k in range(3)]
cena2 = {
    "start": s2, "end": e2,
    "layers": [
        {"type": "text", "id": "titulo-eua", "text": "ESTADOS UNIDOS", "x": 300, "y": 250, "w": 800, "size": 72, "bold": True,
         "keys": [{"t": 0, "alpha": 0}, {"t": 0.3, "alpha": 1}]},
        {"type": "text", "id": "titulo-1937", "text": "1937", "x": 470, "y": 430, "w": 500, "size": 140, "bold": True, "from": t37 - s2,
         "keys": [{"t": t37 - s2, "alpha": 0}, {"t": t37 - s2 + 0.3, "alpha": 1}]},
        {"type": "group", "id": "fabrica", "x": 250, "y": 900, "children": [
            {"type": "rect", "id": "fab-chamine", "x": 590, "y": -140, "w": 90, "h": 260, "radius": 8, "fill": CINZA},
            {"type": "rect", "id": "fab-predio", "x": 0, "y": 60, "w": 780, "h": 560, "radius": 14, "fill": "#25282d", "stroke": W, "lineWidth": 6},
            {"type": "path", "id": "fab-telhado", "commands": [["M", 0, 60], ["L", 130, -40], ["L", 260, 60], ["L", 390, -40], ["L", 520, 60], ["Z"]], "fill": CLARO},
            {"type": "group", "id": "fab-janelas", "x": 0, "y": 0, "children": janelas},
            {"type": "group", "id": "fab-luzes", "x": 0, "y": 0, "from": 0.4,
             "keys": [{"t": 0.4, "alpha": 0}, {"t": 1.0, "alpha": 1}], "children": acesas},
            {"type": "group", "id": "fab-fumaca", "x": 0, "y": 0, "children": fumaca},
        ]},
        {"type": "group", "id": "caminhao", "x": 95, "y": 1530,
         "motion": {"role": "prop", "reason": "Um caminhão de entregas chega à fábrica: a empresa vende remédios"},
         "keys": [{"t": 0, "x": 95}, {"t": 1.6, "x": 420}],
         "children": [
             {"type": "rect", "id": "cam-bau", "x": 0, "y": 0, "w": 230, "h": 110, "radius": 10, "fill": W},
             {"type": "rect", "id": "cam-cabine", "x": 236, "y": 30, "w": 90, "h": 80, "radius": 14, "fill": CLARO},
             {"type": "ellipse", "id": "cam-roda-1", "x": 30, "y": 90, "w": 56, "h": 56, "fill": CINZA},
             {"type": "ellipse", "id": "cam-roda-2", "x": 240, "y": 90, "w": 56, "h": 56, "fill": CINZA}]},
    ],
    "portrait": {
        "intent": "Título curto no alto e a fábrica de 1937 embaixo, com a chaminé soltando fumaça para dentro do espaço livre.",
        "regions": [
            {"id": "r-titulo", "role": "information", "layer_ids": ["titulo-eua", "titulo-1937"], "region": {"x": 120, "y": 190, "w": 1000, "h": 400}, "intent": "Lugar e ano da história, lidos em um relance."},
            {"id": "r-fabrica", "role": "prop", "layer_ids": ["fabrica", "caminhao"], "region": {"x": 90, "y": 560, "w": 1030, "h": 1115}, "intent": "A fábrica inteira, da fumaça subindo ao caminhão que chega na frente."},
        ],
    },
    "b3_semantics": {
        "events": [
            {"id": "ev-caminhao", "cue_index": cue("ESTADOS UNIDOS"), "kind": "action", "layer_ids": ["caminhao", "fab-luzes"], "start": s2, "end": s2 + 1.6,
             "before": "Fábrica apagada e rua vazia", "after": "Janelas acesas e caminhão de entregas parado na porta", "purpose": "Apresentar uma empresa que fabrica e entrega remédios"},
            {"id": "ev-fumaca", "cue_index": cue("ESTADOS UNIDOS"), "kind": "action", "layer_ids": [f"fumaca-{k}" for k in range(3)], "start": t37, "end": t37 + 2.1,
             "before": "Chaminé parada", "after": "Três nuvens de fumaça subindo", "purpose": "A produção começa em 1937"},
        ],
        "graphics": [],
    },
}

# ---------- cena 3 · 10,4 a 16,66 s: o remédio vira líquido ----------
s3, e3 = e2, t_pal("O", t_pal("líquida."))
trm, tinf, tsul, tliq = t_pal("remédio"), t_pal("infecções,"), t_pal("a", t_pal("infecções,")), t_pal("versão")
comprimidos = [{"type": "rect", "id": f"comp-{k}", "x": (k % 3) * 95, "y": (k // 3) * 70, "w": 85, "h": 55, "radius": 27, "fill": W, "stroke": CINZA, "lineWidth": 4} for k in range(6)]
microbios = []
for k, (mx, my) in enumerate([(0, 0), (150, 70), (40, 170)]):
    microbios.append({"type": "group", "id": f"micro-{k}", "x": mx, "y": my, "pivotX": 60, "pivotY": 60, "children": [
        {"type": "ellipse", "id": f"micro-{k}-corpo", "x": 0, "y": 0, "w": 120, "h": 120, "fill": CINZA},
        {"type": "ellipse", "id": f"micro-{k}-olho", "x": 70, "y": 35, "w": 22, "h": 22, "fill": W},
    ], "motion": {"role": "actor", "reason": "Os micróbios encolhem diante do remédio contra infecções"},
        "keys": [{"t": tsul - s3, "scaleX": 1, "scaleY": 1, "alpha": 1}, {"t": tsul - s3 + 0.8, "scaleX": 0.35, "scaleY": 0.35, "alpha": 0.4}]})
cena3 = {
    "start": s3, "end": e3,
    "layers": [
        {"type": "group", "id": "fab-mini", "x": 120, "y": 300, "children": [
            {"type": "rect", "id": "fabm-predio", "x": 0, "y": 40, "w": 260, "h": 180, "radius": 10, "fill": "#25282d", "stroke": W, "lineWidth": 5},
            {"type": "rect", "id": "fabm-chamine", "x": 190, "y": -40, "w": 40, "h": 90, "radius": 6, "fill": CINZA}]},
        {"type": "group", "id": "comprimidos", "x": 150, "y": 850, "from": trm - s3 - 0.1,
         "motion": {"role": "prop", "reason": "O remédio da empresa aparece quando a fala diz remédio"},
         "keys": [{"t": trm - s3 - 0.1, "alpha": 0, "y": 800}, {"t": trm - s3 + 0.25, "alpha": 1, "y": 850}], "children": comprimidos},
        {"type": "group", "id": "microbios", "x": 760, "y": 820, "from": tinf - s3 - 0.1,
         "motion": {"role": "actor", "reason": "As infecções entram em cena quando a fala diz infecções"},
         "keys": [{"t": tinf - s3 - 0.1, "alpha": 0, "x": 860}, {"t": tinf - s3 + 0.3, "alpha": 1, "x": 760}], "children": microbios},
        {"type": "text", "id": "rotulo-sulfa", "text": "SULFANILAMIDA", "x": 150, "y": 1140, "w": 600, "size": 54, "bold": True, "from": tsul - s3,
         "keys": [{"t": tsul - s3, "alpha": 0}, {"t": tsul - s3 + 0.3, "alpha": 1}]},
        {"type": "arrow", "id": "seta-liquido", "x": 425, "y": 910, "w": 475.1, "angle": 0.8599, "from": tliq - s3 - 0.1,
         "motion": {"role": "information", "reason": "O comprimido passa a ser vendido como líquido"},
         "keys": [{"t": tliq - s3 - 0.1, "progress": 0}, {"t": tliq - s3 + 0.4, "progress": 1}]},
        frasco("frasco3", 640, 1260, 0.95, 0.0, CLARO),
        {"type": "group", "id": "frasco3-enche", "x": 651, "y": 1385, "pivotX": 84, "pivotY": 262, "from": tliq - s3 + 0.3,
         "motion": {"role": "prop", "reason": "O frasco se enche: versão líquida"},
         "keys": [{"t": tliq - s3 + 0.3, "scaleY": 0.03}, {"t": tliq - s3 + 1.2, "scaleY": 1}],
         "children": [{"type": "rect", "id": "frasco3-enche-liq", "x": 0, "y": 0, "w": 168, "h": 262, "radius": 22, "fill": CLARO}]},
    ],
    "portrait": {
        "intent": "Empresa pequena no alto, comprimidos contra micróbios no meio e, embaixo, a seta que transforma o remédio em frasco de xarope.",
        "regions": [
            {"id": "r-empresa", "role": "prop", "layer_ids": ["fab-mini"], "region": {"x": 110, "y": 240, "w": 290, "h": 300}, "intent": "Lembra que é a empresa que quer vender."},
            {"id": "r-remedio", "role": "contact", "layer_ids": ["comprimidos", "microbios", "rotulo-sulfa"], "region": {"x": 110, "y": 790, "w": 1000, "h": 450}, "intent": "O remédio e as infecções que ele combate."},
            {"id": "r-liquido", "role": "prop", "layer_ids": ["seta-liquido", "frasco3", "frasco3-enche"], "region": {"x": 380, "y": 870, "w": 500, "h": 800}, "intent": "Do comprimido para o frasco cheio de líquido."},
        ],
    },
    "b3_semantics": {
        "events": [
            {"id": "ev-remedio", "cue_index": cue("VENDER UM REMÉDIO"), "kind": "state_change", "layer_ids": ["comprimidos"], "start": trm - 0.1, "end": trm + 0.25,
             "before": "Só a empresa no alto", "after": "Comprimidos brancos no meio da tela", "purpose": "Apresentar o remédio que a empresa vendia"},
            {"id": "ev-microbios", "cue_index": cue("CONTRA INFECÇÕES"), "kind": "state_change", "layer_ids": ["microbios"], "start": tinf - 0.1, "end": tinf + 0.3,
             "before": "Comprimidos sozinhos", "after": "Micróbios cinza ao lado dos comprimidos", "purpose": "Mostrar contra o que o remédio serve: infecções"},
            {"id": "ev-infeccao", "cue_index": cue("A SULFANILAMIDA"), "kind": "action", "layer_ids": [f"micro-{k}" for k in range(3)], "start": tsul, "end": tsul + 0.8,
             "before": "Micróbios grandes ao lado dos comprimidos", "after": "Micróbios encolhidos e apagados", "purpose": "A sulfanilamida combate infecções"},
            {"id": "ev-vira-liquido", "cue_index": cue("EM VERSÃO LÍQUIDA"), "kind": "relationship", "layer_ids": ["seta-liquido"], "start": tliq - 0.1, "end": tliq + 0.4,
             "before": "Comprimidos sem ligação com o frasco", "after": "Seta liga os comprimidos ao frasco", "purpose": "O remédio em comprimido vira versão líquida"},
            {"id": "ev-enche", "cue_index": cue("EM VERSÃO LÍQUIDA"), "kind": "state_change", "layer_ids": ["frasco3-enche"], "start": tliq + 0.3, "end": tliq + 1.2,
             "before": "Frasco vazio", "after": "Frasco cheio de líquido", "purpose": "Mostrar a versão líquida pronta"},
        ],
        "graphics": [
            {"id": "seta-liquido", "role": "connector", "event_id": "ev-vira-liquido", "relation": "o comprimido vira xarope no frasco", "directed": True,
             "source": {"layer_id": "comprimidos", "x": 275, "y": 60}, "target": {"layer_id": "frasco3", "x": 95, "y": 10}},
        ],
    },
}

# ---------- cena 4 · 16,66 a 21,52 s: o químico faz a mistura ----------
s4, e4 = e3, t_pal("Só", t_pal("framboesa."))
tdis, tsol, tfr = t_pal("dissolveu"), t_pal("solvente"), t_pal("framboesa.")
braco_copo = {"type": "group", "id": "quim-braco", "x": 150, "y": 160, "pivotX": 10, "pivotY": 18,
              "motion": {"role": "actor", "reason": "O químico levanta o braço sobre o balão para despejar o pó"},
              "keys": [{"t": 0, "angle": 0.15}, {"t": tdis - s4, "angle": 0.15}, {"t": tdis - s4 + 0.4, "angle": -0.25}, {"t": tdis - s4 + 1.7, "angle": -0.25}, {"t": tdis - s4 + 2.1, "angle": 0.15}],
              "children": [
                  {"type": "rect", "id": "quim-braco-osso", "x": 0, "y": 0, "w": 340, "h": 36, "radius": 18, "fill": CLARO},
                  {"type": "group", "id": "quim-copo", "x": 320, "y": 18, "pivotX": 0, "pivotY": 0,
                   "motion": {"role": "prop", "reason": "O copo vira e o pó cai no balão"},
                   "keys": [{"t": tdis - s4 + 0.4, "angle": 0}, {"t": tdis - s4 + 0.8, "angle": 1.3}, {"t": tdis - s4 + 1.6, "angle": 1.3}, {"t": tdis - s4 + 2.0, "angle": 0}],
                   "children": [
                       {"type": "rect", "id": "quim-copo-vidro", "x": -35, "y": -90, "w": 70, "h": 90, "radius": 10, "fill": "none", "stroke": W, "lineWidth": 6},
                       {"type": "rect", "id": "quim-po", "x": -27, "y": -34, "w": 54, "h": 26, "radius": 6, "fill": W}]}]}
graos = [{"type": "ellipse", "id": f"grao-{k}", "x": 905 + (k % 3) * 14, "y": 990, "w": 16, "h": 16, "fill": W, "from": tdis - s4 + 0.8 + k * 0.12, "to": tdis - s4 + 1.7 + k * 0.08,
          "motion": {"role": "prop", "reason": "O pó cai dentro do balão"},
          "keys": [{"t": tdis - s4 + 0.8 + k * 0.12, "y": 990}, {"t": tdis - s4 + 1.4 + k * 0.05, "y": 1200}]} for k in range(6)]
gotas = [{"type": "ellipse", "id": f"gota-{k}", "x": 905, "y": 940, "w": 22, "h": 30, "fill": ROSA, "from": tfr - s4 - 0.6 + k * 0.25, "to": tfr - s4 + k * 0.25,
          "motion": {"role": "prop", "reason": "Gotas de sabor framboesa caem no balão"},
          "keys": [{"t": tfr - s4 - 0.6 + k * 0.25, "y": 940}, {"t": tfr - s4 - 0.1 + k * 0.25, "y": 1180}]} for k in range(3)]
cena4 = {
    "start": s4, "end": e4,
    "layers": [
        {"type": "rect", "id": "bancada", "x": 120, "y": 1500, "w": 1000, "h": 40, "radius": 10, "fill": CINZA},
        pessoa("quimico", 420, 900, bracos=[braco_copo], jaleco=True),
        {"type": "group", "id": "balao", "x": 770, "y": 1120, "children": [
            {"type": "rect", "id": "balao-gargalo", "x": 110, "y": 0, "w": 70, "h": 120, "radius": 8, "fill": "none", "stroke": W, "lineWidth": 6},
            {"type": "ellipse", "id": "balao-corpo", "x": 0, "y": 100, "w": 290, "h": 280, "fill": "#25282d", "stroke": W, "lineWidth": 6}]},
        {"type": "group", "id": "balao-liquido", "x": 790, "y": 1300, "pivotX": 125, "pivotY": 180, "from": tsol - s4,
         "motion": {"role": "prop", "reason": "O solvente adocicado enche o balão"},
         "keys": [{"t": tsol - s4, "alpha": 0, "scaleY": 0.2}, {"t": tsol - s4 + 0.8, "alpha": 1, "scaleY": 1}],
         "children": [{"type": "ellipse", "id": "balao-liquido-forma", "x": 0, "y": 0, "w": 250, "h": 180, "fill": CLARO}]},
        {"type": "ellipse", "id": "balao-rosa", "x": 790, "y": 1300, "w": 250, "h": 180, "fill": ROSA, "from": tfr - s4,
         "motion": {"role": "prop", "reason": "O líquido fica cor de framboesa"},
         "keys": [{"t": tfr - s4, "alpha": 0}, {"t": tfr - s4 + 0.6, "alpha": 1}]},
        {"type": "group", "id": "conta-gotas", "x": 870, "y": 760, "from": tfr - s4 - 1.0,
         "motion": {"role": "prop", "reason": "O conta-gotas de framboesa desce sobre o balão"},
         "keys": [{"t": tfr - s4 - 1.0, "alpha": 0, "y": 700}, {"t": tfr - s4 - 0.7, "alpha": 1, "y": 760}],
         "children": [{"type": "rect", "id": "cg-bulbo", "x": 20, "y": 0, "w": 60, "h": 70, "radius": 28, "fill": ROSA},
                      {"type": "rect", "id": "cg-tubo", "x": 38, "y": 60, "w": 24, "h": 130, "radius": 8, "fill": W}]},
    ] + graos + gotas,
    "portrait": {
        "intent": "O químico à esquerda de pé na bancada, o balão de vidro à direita; tudo o que cai entra no balão por cima.",
        "regions": [
            {"id": "r-quimico", "role": "actor", "layer_ids": ["quimico"], "region": {"x": 400, "y": 640, "w": 640, "h": 910}, "intent": "O químico inteiro, o braço e o copo que despejam o pó sobre o balão."},
            {"id": "r-balao", "role": "contact", "layer_ids": ["bancada", "balao", "balao-liquido", "balao-rosa", "conta-gotas"] + [g["id"] for g in graos + gotas],
             "region": {"x": 120, "y": 660, "w": 1000, "h": 890}, "intent": "O balão recebendo o pó, o solvente e as gotas de framboesa."},
        ],
    },
    "b3_semantics": {
        "events": [
            {"id": "ev-despeja", "cue_index": cue("O QUÍMICO DISSOLVEU"), "kind": "action", "layer_ids": ["quim-braco", "quim-copo"] + [g["id"] for g in graos], "start": tdis, "end": tdis + 2.1,
             "before": "Braço baixo segurando o copo de pó", "after": "O braço sobe, o copo vira sobre o balão, o pó cai e o braço volta", "purpose": "Mostrar o químico dissolvendo o pó"},
            {"id": "ev-solvente", "cue_index": cue("NUM SOLVENTE"), "kind": "state_change", "layer_ids": ["balao-liquido"], "start": tsol, "end": tsol + 0.8,
             "before": "Balão vazio", "after": "Balão com líquido claro", "purpose": "O solvente adocicado entra na mistura"},
            {"id": "ev-framboesa", "cue_index": cue("DE FRAMBOESA"), "kind": "state_change", "layer_ids": ["conta-gotas", "balao-rosa"] + [g["id"] for g in gotas], "start": tfr - 1.0, "end": tfr + 0.6,
             "before": "Líquido claro", "after": "Gotas caem e o líquido fica rosa-framboesa", "purpose": "O sabor de framboesa foi colocado"},
        ],
        "graphics": [],
    },
}

# ---------- efeitos (kit CC0 do canal) ----------
(AQUI / "sfx").mkdir(exist_ok=True)
def sfx(nome, tempo, gain):
    pasta, arq = nome.split("/")
    destino = AQUI / "sfx" / arq
    if not destino.exists():
        shutil.copy(KIT / pasta / arq, destino)
    return {"kind": "file", "path": f"sfx/{arq}", "time": round(tempo, 3), "gain": gain}

efeitos = [
    sfx("writing-and-drawing/writing-pen-tick.wav", ts + 0.15, 0.22),
    sfx("writing-and-drawing/writing-pen-tick.wav", tc + 0.15, 0.22),
    sfx("writing-and-drawing/writing-pen-tick.wav", tch + 0.15, 0.22),
    sfx("digital/digital-denied.wav", tm, 0.18),
    sfx("mechanical/mechanical-switch-heavy.wav", s2 + 0.4, 0.2),
    sfx("pops/pop-small-in.wav", trm, 0.15),
    sfx("shape-changes/transform-shrink.wav", tsul, 0.15),
    sfx("shape-changes/transform-fill.wav", tliq + 0.3, 0.18),
    sfx("foley/foley-glass-touch.wav", tdis + 0.4, 0.22),
    sfx("everyday-props/props-splash.wav", tsol, 0.12),
    sfx("everyday-props/props-drip.wav", tfr - 0.4, 0.2),
]

exec((AQUI / "cenas_2.py").read_text(encoding="utf-8"))
efeitos += efeitos_extra
projeto = json.loads((AQUI / "project.json").read_text(encoding="utf-8"))
projeto.update({
    "voice": {"path": "narration.wav", "lead": 0, "tail": 0.6},
    "captions": captions,
    "shots": [cena1, cena2, cena3, cena4] + extra,
    "sfx": efeitos,
    "ambience": [{"path": "sfx/ambiencia-noite.wav", "start": 0, "end": 70.6799, "gain": 0.05, "loop": False, "fadeIn": 0.5, "fadeOut": 1.0}],
    "portrait": {"safe_area": {"left": 0.06, "right": 0.12, "top": 0.08, "bottom": 0.18}},
    "metadata": {"working_note": "Elixir Sulfanilamida, prévia 0-21,5 s. Narração ElevenLabs eleven_v4, voz Larigou (oVY3FiCUfvvh9HMZGve9), sem trilha de fundo por escolha do canal (desde 23/11/2026)."},
})
projeto["reference_review"]["author_id"] = "claude-elixir-b3"
projeto["reference_review"]["capability"]["environment"] = "Claude Code no Windows, runtime B3 da skill, desenho em código, sem gerador de imagem"
(AQUI / "project.json").write_text(json.dumps(projeto, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(captions), "legendas; cenas:", [(round(c["start"], 2), round(c["end"], 2)) for c in projeto["shots"]])
