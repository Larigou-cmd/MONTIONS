"""Gera fala.json (palavra do roteiro + quadro a 30 fps) a partir do Whisper do projeto B3."""
import difflib, json, re, unicodedata
from pathlib import Path
AQUI = Path(__file__).parent
B3 = AQUI / "../../../stickman/elixir_b3"
def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))
rot = (AQUI / "../../../roteiros/elixir_sulfanilamida.md").read_text(encoding="utf-8")
fala = rot.split("## Texto da fala")[1].split("\n## ")[0].split("\n", 1)[1]
pal = fala.split()
ww = json.loads((B3 / "words_whisper.json").read_text(encoding="utf-8"))["words"]
a, b = [norm(p) for p in pal], [norm(w["word"]) for w in ww]
t = [None] * len(pal)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): t[i1 + k] = ww[j1 + k]["start"]
    elif op == "replace":
        st, en = ww[j1]["start"], ww[j2 - 1]["end"]
        for k in range(i2 - i1): t[i1 + k] = st + (en - st) * k / (i2 - i1)
for i in range(len(t)):
    if t[i] is None: t[i] = t[i - 1] + 0.2
out = [{"w": p, "f": round(x * 30)} for p, x in zip(pal, t)]
(AQUI / "fala.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
print(len(out)); print(" ".join(f"{o['w']}@{o['f']}" for o in out))
