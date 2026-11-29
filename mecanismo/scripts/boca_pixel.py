# Boca em pixel sincronizada com a fala, desenhada por cima de um clipe do Flow (sem créditos, sem IA).
# 1) acompanha o rosto quadro a quadro (casamento de modelo do OpenCV, a partir da boca marcada no 1º quadro);
# 2) mede o volume da fala em cada quadro (30 fps);
# 3) cobre a boca original com a cor da pele e desenha uma boca em blocos de pixel que abre conforme o volume.
# Uso (python do venv do wav2lip, que tem numpy e opencv):
#   python boca_pixel.py <clipe.mp4> <fala.wav> <saida.mp4> <boca_x> <boca_y> [largura=70] [bloco=5] [inicio_s=0] [dur_s=0]
import subprocess, sys, wave
import numpy as np
import cv2

clipe, fala, saida = sys.argv[1:4]
bx, by = int(sys.argv[4]), int(sys.argv[5])
LARG = int(sys.argv[6]) if len(sys.argv) > 6 else 70
BL = int(sys.argv[7]) if len(sys.argv) > 7 else 5
INI = float(sys.argv[8]) if len(sys.argv) > 8 else 0.0
DUR = float(sys.argv[9]) if len(sys.argv) > 9 else 0.0
FPS = 30
import json, os
FORMAS = os.environ.get("FORMAS")

# ---------- quadros ----------
cap = cv2.VideoCapture(clipe)
quadros = []
while True:
    ok, q = cap.read()
    if not ok:
        break
    quadros.append(q)
cap.release()

# ---------- volume da fala por quadro ----------
tmp = saida + ".mono.wav"
cmd = ["ffmpeg", "-loglevel", "error", "-y"]
if INI:
    cmd += ["-ss", str(INI)]
cmd += ["-i", fala]
if DUR:
    cmd += ["-t", str(DUR)]
cmd += ["-ac", "1", "-ar", "16000", tmp]
subprocess.run(cmd, check=True)
with wave.open(tmp) as w:
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
por = 16000 // FPS
n = max(len(quadros), len(a) // por)
rms = np.array([np.sqrt(np.mean(a[i * por:(i + 1) * por] ** 2) + 1e-9) for i in range(len(a) // por)])
db = 20 * np.log10(rms + 1e-6)
fala_db = np.percentile(db[db > -45], 90) if np.any(db > -45) else -20
abre = np.clip((db - (fala_db - 16)) / 14, 0, 1)  # 0 = fechada, 1 = bem aberta
abre = np.convolve(abre, [0.25, 0.5, 0.25], mode="same")
abre = np.concatenate([abre[1:], abre[-1:]])  # a boca adianta 1 quadro (parece mais natural)

# ---------- rastreio do rosto ----------
TW, TH = int(LARG * 1.8), int(LARG * 1.35)  # janela do modelo: nariz + boca (proporcional ao rosto)
INPAINT = os.environ.get("INPAINT", "1") == "1"  # costura a pele em vez de cor única
LIMIAR = float(os.environ.get("LIMIAR", "0.55"))  # abaixo disso o rosto virou: não desenha a boca
x0, y0 = bx - TW // 2, by - TH // 2 - 15
modelo = cv2.cvtColor(quadros[0][y0:y0 + TH, x0:x0 + TW], cv2.COLOR_BGR2GRAY)
pos = []
conf = []
px, py = x0, y0
for q in quadros:
    g = cv2.cvtColor(q, cv2.COLOR_BGR2GRAY)
    R = max(40, LARG // 2)
    sx, sy = max(0, px - R), max(0, py - R)
    area = g[sy:py + TH + R, sx:px + TW + R]
    res = cv2.matchTemplate(area, modelo, cv2.TM_CCOEFF_NORMED)
    _, val, _, loc = cv2.minMaxLoc(res)
    if val > 0.45:
        px, py = sx + loc[0], sy + loc[1]
    conf.append(val)
    pos.append((px - x0, py - y0))
pos = np.array(pos, dtype=np.float32)
# suaviza o tremor do rastreio
k = np.ones(5) / 5
pos = np.stack([np.convolve(np.pad(pos[:, i], 2, mode="edge"), k, mode="valid") for i in range(2)], 1)

# ---------- desenho ----------
ESC = (50, 55, 95)      # BGR: contorno escuro do lábio (marrom-avermelhado)
BOCA = (45, 35, 85)     # interior
DENTE = (225, 232, 240)
LABIO = (125, 140, 205) # lábio de baixo, rosado


def linha(img, cx, y, meia, cor):
    """uma fileira de blocos centrada em cx, de -meia a +meia blocos"""
    x0 = int(round(cx / BL)) * BL - meia * BL
    y = int(round(y / BL)) * BL
    cv2.rectangle(img, (x0, y), (x0 + (2 * meia + 1) * BL - 1, y + BL - 1), cor, -1)


M = max(3, int(round(LARG / BL / 2)))  # meia largura em blocos


def desenha(img, cx, cy, nivel):
    if nivel == 0:  # fechada, sorriso leve
        linha(img, cx, cy, M - 1, ESC)
        linha(img, cx - (M - 0.5) * BL, cy - BL, 0, ESC)
        linha(img, cx + (M - 0.5) * BL, cy - BL, 0, ESC)
        linha(img, cx, cy + BL, M - 3, LABIO)
        return
    linha(img, cx, cy - BL, M - 2, ESC)                    # lábio de cima
    for r in range(nivel):                                  # abertura (1 a 3 fileiras)
        linha(img, cx, cy + r * BL, M - 1, ESC)
        linha(img, cx, cy + r * BL, M - 2, BOCA)
    if nivel >= 2:
        linha(img, cx, cy, M - 3, DENTE)                    # dentes de cima
    linha(img, cx, cy + nivel * BL, M - 2, ESC)             # fecho de baixo
    linha(img, cx, cy + (nivel + 1) * BL, M - 3, LABIO)     # lábio de baixo


def aberta(img, cx, cy, meia, rows, dentes=False, lingua=False):
    """boca aberta genérica: contorno, interior com 'rows' fileiras, lábio de baixo"""
    linha(img, cx, cy - BL, meia - 1, ESC)
    for r in range(rows):
        m = meia if 0 < r < rows - 1 or rows <= 2 else meia - 0
        linha(img, cx, cy + r * BL, m, ESC)
        linha(img, cx, cy + r * BL, m - 1, BOCA)
    if dentes:
        linha(img, cx, cy, max(1, meia - 2), DENTE)
    if lingua and rows >= 2:
        linha(img, cx, cy + (rows - 1) * BL, max(1, meia - 2), LABIO)
    linha(img, cx, cy + rows * BL, meia - 1, ESC)
    linha(img, cx, cy + (rows + 1) * BL, max(1, meia - 2), LABIO)


def forma(img, cx, cy, f):
    """os 9 formatos do Rhubarb em blocos de pixel"""
    if f == "X":            # descanso
        desenha(img, cx, cy, 0)
    elif f == "A":          # M, B, P: lábios apertados
        linha(img, cx, cy - BL, M - 2, ESC)
        linha(img, cx, cy, M - 1, ESC)
        linha(img, cx, cy + BL, M - 2, LABIO)
    elif f == "B":          # consoantes: dentes quase fechados
        linha(img, cx, cy - BL, M - 2, ESC)
        linha(img, cx, cy, M - 1, ESC)
        linha(img, cx, cy, M - 2, DENTE)
        linha(img, cx, cy + BL, M - 2, ESC)
        linha(img, cx, cy + 2 * BL, M - 3, LABIO)
    elif f == "C":          # E: aberta média
        aberta(img, cx, cy, M - 1, 2, dentes=True)
    elif f == "D":          # A: bem aberta
        aberta(img, cx, cy, M, 3, dentes=True)
    elif f == "E":          # O: redonda
        aberta(img, cx, cy, M - 3, 3)
    elif f == "F":          # U, W: bico
        aberta(img, cx, cy, M - 4, 1)
    elif f == "G":          # F, V: dentes no lábio
        linha(img, cx, cy - BL, M - 2, ESC)
        linha(img, cx, cy, M - 1, ESC)
        linha(img, cx, cy, M - 2, DENTE)
        linha(img, cx, cy + BL, M - 2, LABIO)
    elif f == "H":          # L: língua
        aberta(img, cx, cy, M - 1, 2, dentes=True, lingua=True)
    else:
        desenha(img, cx, cy, 0)


cues = None
if FORMAS:
    cues = json.load(open(FORMAS))["mouthCues"]


def forma_em(seg):
    for c in cues:
        if c["start"] <= seg < c["end"]:
            return c["value"]
    return "X"


out = cv2.VideoWriter(saida + ".mudo.mp4", cv2.VideoWriter_fourcc(*"mp4v"), FPS, (quadros[0].shape[1], quadros[0].shape[0]))
for i, q in enumerate(quadros):
    img = q.copy()
    dx, dy = pos[i]
    cx, cy = bx + dx, by + dy
    if conf[i] < LIMIAR:  # rosto virado ou rastreio perdido: deixa o quadro como está
        out.write(img)
        continue
    if INPAINT:
        mask = np.zeros(img.shape[:2], np.uint8)
        cv2.ellipse(mask, (int(cx), int(cy + BL)), (int(LARG * 0.62), int(BL * 3.2)), 0, 0, 360, 255, -1)
        img = cv2.inpaint(img, mask, 7, cv2.INPAINT_TELEA)
    else:
        anel = np.concatenate([
            img[int(cy - 30):int(cy - 18), int(cx - 40):int(cx + 40)].reshape(-1, 3),
            img[int(cy + 22):int(cy + 32), int(cx - 30):int(cx + 30)].reshape(-1, 3),
        ])
        pele = tuple(int(v) for v in np.median(anel, 0))
        for r in range(-3, 5):
            linha(img, cx, cy + r * BL, M + 3, pele)
    if cues is not None:
        forma(img, cx, cy, forma_em(INI + (i + 0.5) / FPS))
    else:
        o = abre[i] if i < len(abre) else 0
        nivel = 0 if o < 0.35 else 1 if o < 0.6 else 2 if o < 0.85 else 3
        desenha(img, cx, cy, nivel)
    out.write(img)
out.release()

subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", saida + ".mudo.mp4", "-i", tmp,
                "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", saida], check=True)
print("quadros:", len(quadros), "| boca aberta em", int(np.mean(abre > 0.35) * 100), "% dos quadros")
