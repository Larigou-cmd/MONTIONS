# Modelos 3D próprios (campos de distância + marching cubes): cérebro com dobras, cabeça e corpo.
# Saída .bin: uint32 nv, uint32 nt, float32 pos[3nv], float32 nor[3nv], float32 extra[nv], uint32 idx[3nt]
import numpy as np, os, sys
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "anestesiaShort")
def grade(lo, hi, passo):
    ax = [np.arange(l, h, passo, dtype=np.float32) for l, h in zip(lo, hi)]
    return np.meshgrid(*ax, indexing="ij")
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def elip(P, c, r, rx=0.0, rz=0.0):
    x, y, z = P[0] - c[0], P[1] - c[1], P[2] - c[2]
    if rx: ca, sa = np.cos(rx), np.sin(rx); y, z = ca * y + sa * z, -sa * y + ca * z
    if rz: ca, sa = np.cos(rz), np.sin(rz); x, y = ca * x + sa * y, -sa * x + ca * y
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2) + 1e-6
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-6
    return k0 * (k0 - 1) / k1
def caps(P, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a
    px, py, pz = P[0] - a[0], P[1] - a[1], P[2] - a[2]
    h = np.clip((px * d[0] + py * d[1] + pz * d[2]) / (d @ d), 0, 1).astype(np.float32)
    return np.sqrt((px - h * d[0]) ** 2 + (py - h * d[1]) ** 2 + (pz - h * d[2]) ** 2) - (ra + (rb - ra) * h)
def salva(nome, F, lo, passo, extra=None):
    v, f, _, _ = marching_cubes(F, 0.0); g = np.gradient(F)
    n = np.stack([map_coordinates(c, v.T, order=1) for c in g], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    e = map_coordinates(extra, v.T, order=1) if extra is not None else np.zeros(len(v))
    p = v * passo + np.array(lo)
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]
    if (np.einsum("ij,ij->i", np.cross(b - a, c - a), n[f[:, 0]]) < 0).mean() > .5: f = f[:, ::-1]
    with open(f"{OUT}/{nome}.bin", "wb") as o:
        np.array([len(p), len(f)], np.uint32).tofile(o); p.astype(np.float32).tofile(o); n.astype(np.float32).tofile(o); e.astype(np.float32).tofile(o); f.astype(np.uint32).tofile(o)
    print(nome, len(p), len(f))
rng = np.random.default_rng(7)
def dobras(P, K, n=44):
    # ondas de mesmo comprimento em todas as direções: os zeros formam sulcos em labirinto, como no córtex
    s = np.zeros_like(P[0])
    for _ in range(n):
        d = rng.normal(size=3); d /= np.linalg.norm(d); d *= K * rng.uniform(.86, 1.14)
        s += np.cos(P[0] * d[0] + P[1] * d[1] + P[2] * d[2] + rng.uniform(0, 6.283))
    return s / np.sqrt(n / 2)
def cerebro():
    lo, hi, h = (-.92, -1.25, -1.22), (.92, .95, 1.22), .0125
    P = grade(lo, hi, h); Q = [np.abs(P[0]), P[1], P[2]]
    hem = elip(Q, (.33, .22, .0), (.40, .58, .98))
    hem = smin(hem, elip(Q, (.31, .10, .62), (.33, .40, .44)), .14)
    hem = smin(hem, elip(Q, (.30, .06, -.66), (.32, .40, .42)), .14)
    hem = smin(hem, elip(Q, (.42, .16, -.12), (.36, .42, .62)), .14)
    hem = smax(hem, -(P[1] + .24 + .10 * np.clip(P[2], -1, 1)), .12)
    tem = elip(Q, (.47, -.24, .14), (.24, .22, .60), rx=-.16)
    cor = smin(hem, tem, .035)
    cor = smax(cor, .018 - Q[0], .05)
    D = dobras(P, 21.0); D2 = dobras(P, 34.0)
    sul = np.exp(-(D / .30) ** 2); sul2 = np.exp(-(D2 / .25) ** 2) * .28
    prof = np.clip(sul + sul2, 0, 1)
    cor = cor + .062 * prof - .012
    cbl = elip(Q, (.27, -.46, -.62), (.36, .25, .34), rx=.2)
    est = np.exp(-(np.sin((P[1] + .35 * P[2] + .25 * P[0] ** 2) * 62) / .55) ** 2)
    cbl = smax(cbl + .022 * est, .012 - Q[0], .05)
    tr = smin(caps(P, (0, -.18, -.16), (0, -1.16, -.46), .15, .085), elip(P, (0, -.44, -.17), (.20, .17, .17)), .08)
    F = smin(smin(cor, cbl, .02), tr, .05)
    ex = np.where(cbl < cor, est * .8, prof); ex = np.where(tr < np.minimum(cor, cbl), .12, ex)
    salva("cerebro", F, lo, h, ex.astype(np.float32))
def cabeca():
    lo, hi, h = (-1.75, -2.35, -1.3), (1.75, 1.35, 1.45), .022
    P = grade(lo, hi, h); Q = [np.abs(P[0]), P[1], P[2]]
    F = elip(P, (0, .28, -.10), (.76, .86, .98))
    F = smin(F, elip(P, (0, -.22, .34), (.58, .74, .60)), .22)
    F = smin(F, elip(P, (0, -.72, .52), (.33, .26, .34)), .20)          # queixo
    F = smin(F, elip(Q, (.36, -.18, .62), (.22, .20, .22)), .16)          # maçã do rosto
    F = smin(F, elip(Q, (.27, .20, .77), (.30, .085, .16)), .12)          # sobrancelha
    F = smax(F, -elip(Q, (.30, .04, .98), (.17, .11, .12)), .12)          # órbita
    F = smin(F, elip(Q, (.29, .03, .76), (.155, .10, .12)), .035)         # pálpebra
    F = smin(F, caps(P, (0, .16, .88), (0, -.20, 1.13), .062, .098), .09) # nariz
    F = smin(F, elip(Q, (.10, -.23, 1.0), (.075, .06, .09)), .05)
    F = smin(F, elip(P, (0, -.42, .90), (.21, .055, .12)), .045)
    F = smin(F, elip(P, (0, -.53, .87), (.18, .058, .12)), .04)
    F = smax(F, -elip(P, (0, -.475, 1.03), (.19, .014, .10)), .03)
    ore = elip(Q, (.80, .02, -.10), (.085, .25, .16), rz=-.18)
    ore = smax(ore, -elip(Q, (.89, .03, -.07), (.07, .165, .095)), .04)
    F = smin(F, ore, .06)
    F = smin(F, caps(P, (0, -.55, -.12), (0, -1.55, -.22), .43, .47), .16)
    F = smin(F, caps(Q, (.0, -1.62, -.24), (1.18, -1.98, -.24), .36, .36), .30)
    F = smin(F, elip(P, (0, -2.25, -.12), (1.25, .62, .58)), .25)
    F = smax(F, -(P[1] + 2.22), .02)
    salva("cabeca", F, lo, h)
def corpo():
    lo, hi, h = (-1.0, -2.15, -.42), (1.0, 2.05, .46), .0135
    P = grade(lo, hi, h); Q = [np.abs(P[0]), P[1], P[2]]
    F = smin(elip(P, (0, 1.68, 0), (.205, .27, .235)), elip(P, (0, 1.55, .07), (.15, .17, .15)), .06)
    F = smin(F, caps(P, (0, 1.45, -.02), (0, 1.22, -.03), .10, .115), .06)
    F = smin(F, caps(Q, (0, 1.22, -.03), (.40, 1.12, -.03), .10, .115), .12)
    F = smin(F, elip(P, (0, .86, 0), (.40, .42, .21)), .12)
    F = smin(F, elip(Q, (.17, .95, .13), (.18, .13, .09)), .06)
    F = smin(F, elip(P, (0, .42, 0), (.29, .40, .18)), .12)
    F = smin(F, elip(P, (0, .10, -.01), (.335, .24, .20)), .10)
    F = smin(F, caps(Q, (.46, 1.08, -.03), (.60, .50, -.04), .105, .075), .05)
    F = smin(F, caps(Q, (.60, .50, -.04), (.70, -.02, .06), .078, .048), .04)
    F = smin(F, elip(Q, (.725, -.14, .09), (.055, .13, .045), rz=.12), .04)
    F = smin(F, caps(Q, (.18, .02, 0), (.205, -.88, .02), .175, .098), .06)
    F = smin(F, caps(Q, (.205, -.88, .02), (.21, -1.78, -.03), .10, .058), .04)
    F = smin(F, elip(Q, (.215, -1.20, -.06), (.10, .27, .10)), .06)
    F = smin(F, caps(Q, (.21, -1.86, -.05), (.24, -1.91, .18), .062, .05), .04)
    salva("corpo", F, lo, h)
for n in sys.argv[1:] or ["cerebro", "cabeca", "corpo"]: globals()[n]()
