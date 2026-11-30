# Anima a cena do micro-ondas quadro a quadro (interpolação CONSTANT). Rodar depois de monta.py.
# Tempos t em segundos da narração (narração entra com 0,3 s de atraso).
import bpy, math, random
from mathutils import Vector

sc = bpy.context.scene
FPS = 30
NF = sc.frame_end + 1
O = bpy.data.objects


def cl(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(x):
    x = cl(x)
    return x * x * (3 - 2 * x)


def lerp(a, b, k):
    return a + (b - a) * k


def vl(a, b, k):
    return Vector(a).lerp(Vector(b), k)


ESC = (0.0, 0.0, 0.0)
UM = (1.0, 1.0, 1.0)

# ---------------------------------------------------------------- câmera por trecho
# (t0, t1, p0, p1, alvo0, alvo1, lente0, lente1)
TOM = [
    (-1.0, 3.98, (0.66, -0.62, 1.24), (0.64, -0.45, 1.2), (0.72, 0.6, 1.1), (0.7, 0.6, 1.1), 32, 34),
    (3.98, 9.8, (0.5, -4.5, 1.65), (0.25, -3.6, 1.45), (-0.1, 0.9, 1.0), (-0.2, 0.9, 1.0), 30, 30),
    (9.8, 11.92, (0.2, -3.2, 1.45), (0.7, -2.3, 1.35), (-0.2, 0.8, 1.05), (0.65, 0.8, 1.05), 32, 32),
    (11.92, 14.28, (0.64, -0.58, 1.22), (0.6, -0.38, 1.17), (0.7, 0.6, 1.08), (0.62, 0.6, 1.08), 32, 36),
    (14.28, 16.22, (0.72, 0.02, 1.32), (0.8, 0.25, 1.26), (1.0, 0.85, 1.12), (1.0, 0.85, 1.12), 38, 40),
    (16.22, 19.06, (19.5, -1.05, 1.4), (19.62, -0.8, 1.38), (20.0, 0.3, 1.05), (20.02, 0.3, 1.06), 40, 40),
    (19.06, 25.5, (20.5, -0.58, 1.48), (20.3, -0.55, 1.42), (20.06, 0.28, 1.08), (20.02, 0.3, 1.08), 34, 34),
    (25.5, 28.9, (19.93, -0.8, 1.2), (19.93, -0.62, 1.16), (19.93, 0.3, 1.04), (19.93, 0.3, 1.04), 32, 32),
    (28.9, 32.38, (19.93, -0.55, 1.16), (19.93, 0.1, 1.08), (19.93, 0.3, 0.98), (19.93, 0.3, 0.97), 32, 34),
    (32.38, 40.6, (40.0, -8.6, 3.2), (40.0, -7.4, 3.1), (40.0, 0.0, 3.0), (40.0, 0.0, 3.0), 35, 35),
    (40.6, 43.4, None, None, (60.0, 0.0, 0.25), (60.0, 0.0, 0.25), 32, 32),
    (43.4, 52.9, (60.0, -2.5, 0.95), (60.0, -2.15, 0.85), (60.0, 0.0, 0.3), (60.0, 0.0, 0.3), 30, 30),
    (52.9, 56.26, (59.75, -1.5, 0.78), (59.7, -1.3, 0.72), (59.75, 0.0, 0.33), (59.72, 0.0, 0.33), 32, 34),
    (56.26, 63.56, (80.0, -0.28, 2.3), (80.0, -0.22, 2.1), (80.0, 0.0, 0.0), (80.0, 0.0, 0.0), 38, 38),
    (63.56, 69.96, (100.05, -3.5, 0.85), (100.15, -4.4, 1.25), (99.95, 0.5, 0.95), (99.95, 0.5, 1.0), 30, 30),
    (69.96, 99.0, (20.0, -1.25, 1.12), (20.0, -1.0, 1.1), (20.0, 0.3, 1.05), (20.0, 0.3, 1.05), 40, 40),
]


def camera(t):
    for t0, t1, p0, p1, a0, a1, l0, l1 in TOM:
        if t0 <= t < t1:
            k = (t - t0) / (t1 - t0)
            ke = ease(k)
            if p0 is None:  # órbita em volta da lasanha inteira
                ang = lerp(-0.75, -0.25, ke) - math.pi / 2
                p = Vector((60.0 + 2.7 * math.cos(ang), 2.7 * math.sin(ang), 1.45))
            else:
                p = vl(p0, p1, ke)
            return p, vl(a0, a1, ke), lerp(l0, l1, ke)
    return Vector((0, -5, 1)), Vector((0, 0, 1)), 30


# ---------------------------------------------------------------- chocolate derretendo
def derrete(t):
    if t < 1.9:
        return 0.0
    if t < 3.98:
        return 0.55 * ease((t - 1.9) / 1.5)
    if t < 12.1:
        return 0.0
    return ease((t - 12.1) / 1.5)


# ---------------------------------------------------------------- ondas dentro do micro-ondas (coordenadas locais do MicroRig)
MW = O["MicroRig"]
MWM = MW.matrix_world.copy()
CX = (-0.225, 0.088)
CY = (-0.165, 0.165)
CZ = (0.05, 0.24)
rnd = random.Random(5)
PAC = []
for i in range(14):
    d = Vector((-1.0, rnd.uniform(-0.9, 0.9), rnd.uniform(-0.7, 0.35))).normalized()
    PAC.append((19.2 + 0.42 * i, d * 0.3))


def refl(x, a, b):
    L = b - a
    u = (x - a) % (2 * L)
    return (a + u, 1) if u < L else (b - (u - L), -1)


def pacote(i, t):
    ts, v = PAC[i]
    if t < ts or t >= 32.38:
        return None
    a = t - ts
    s = cl(a / 0.12)
    if a < 0.35:
        k = a / 0.35
        p = vl((0.18, -0.02, 0.215), (0.09, 0.0, 0.21), k)
        d = Vector((-1, 0, 0))
    else:
        b = a - 0.35
        x, sx = refl(0.09 + v.x * b, *CX)
        y, sy = refl(0.0 + v.y * b, *CY)
        z, sz = refl(0.21 + v.z * b, *CZ)
        p = Vector((x, y, z))
        d = Vector((v.x * sx, v.y * sy, v.z * sz))
    q = d.to_track_quat("X", "Z")
    return MWM @ p, q.to_euler(), (s, s, s)


# ---------------------------------------------------------------- calor na lasanha (simulação simples, 3D)
NX, NY, NZ = 12, 8, 5


def dist_borda(ix, iy, iz):
    return min(ix, NX - 1 - ix, iy, NY - 1 - iy, iz, NZ - 1 - iz)


T = [[[0.0] * NZ for _ in range(NY)] for _ in range(NX)]
TEMP = {}
SUB = 8
for f in range(NF):
    t = f / FPS - 0.3
    if 40.0 <= t < 57.0:
        dt = 1 / FPS / SUB
        fonte = 46.3 <= t
        alfa = 0.0 if t < 48.7 else 0.05
        for _ in range(SUB):
            N = [[[0.0] * NZ for _ in range(NY)] for _ in range(NX)]
            for ix in range(NX):
                for iy in range(NY):
                    for iz in range(NZ):
                        c = T[ix][iy][iz]
                        lap = 0.0
                        for dx, dy, dz in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)):
                            jx, jy, jz = ix + dx, iy + dy, iz + dz
                            if 0 <= jx < NX and 0 <= jy < NY and 0 <= jz < NZ:
                                lap += T[jx][jy][jz] - c
                        g = 0.0
                        if fonte:
                            db = dist_borda(ix, iy, iz)
                            g = 0.75 if db == 0 else (0.04 if db == 1 else 0.0)
                        N[ix][iy][iz] = min(1.15, c + dt * (alfa * lap + g))
            T = N
        if f % 2 == 0:
            TEMP[f] = [[[T[ix][iy][iz] for iz in range(NZ)] for iy in range(NY)] for ix in range(NX)]


def cor_temp(x):
    x = cl(x)
    azul, laranja, verm = Vector((0.04, 0.22, 1.0)), Vector((1.0, 0.55, 0.05)), Vector((1.0, 0.07, 0.03))
    return azul.lerp(laranja, x / 0.55) if x < 0.55 else laranja.lerp(verm, (x - 0.55) / 0.45)


def cor_camada(iz):
    if iz == NZ - 1:
        return Vector((1.0, 0.8, 0.38))
    return Vector((0.95, 0.72, 0.3)) if iz % 2 == 0 else Vector((0.62, 0.09, 0.04))


# ---------------------------------------------------------------- prato visto de cima
HOT = [Vector((80 - 0.44 + 0.22 * i, -0.44 + 0.22 * j, 0)) for i in range(5) for j in range(5) if (i + j) % 2 == 0]
TILES = [o for o in O if o.name.startswith("Pedaco")]
PR = O["Prato2Rig"]
TILE_LOC = {o.name: Vector(o.location) for o in TILES}
CALOR_TILE = {o.name: 0.0 for o in TILES}


def ang_prato(t):
    if t < 60.84:
        return 0.0
    a = t - 60.84
    return 1.5 * (a - 0.4 * (1 - math.exp(-a / 0.4)))


HEAT_TILE = {}
for f in range(NF):
    t = f / FPS - 0.3
    if 56.0 <= t < 64.0:
        ang = ang_prato(t)
        ca, sa = math.cos(ang), math.sin(ang)
        for o in TILES:
            l = TILE_LOC[o.name]
            w = Vector((80 + l.x * ca - l.y * sa, l.x * sa + l.y * ca, 0))
            if t >= 58.5:
                q = sum(math.exp(-((w - h).length / 0.085) ** 2) for h in HOT)
                CALOR_TILE[o.name] += q * 0.42 / FPS
        HEAT_TILE[f] = dict(CALOR_TILE)


# ---------------------------------------------------------------- estado
MOLS = [o for o in O if o.name.startswith("Mol") and o.type == "EMPTY"]
MOL0 = {o.name: Vector(o.location) for o in MOLS}
CALOR = [O[f"Calor{i}"] for i in range(30)]
BOLHAS = [O[f"Bolha{i}"] for i in range(18)]
ONDAS = [O[f"Onda{i}"] for i in range(14)]
ONDAS_LAS = [O[f"OndaLas{i}"] for i in range(8)]
ANEIS = [O[f"Anel{i}"] for i in range(4)]
CELS = {}
for o in O:
    if o.name.startswith("Cel"):
        ix, iy, iz = (int(x) for x in o.name[3:].split("_"))
        CELS[(ix, iy, iz)] = o
PINGOS = [O[f"Pingo{i}"] for i in range(3)]
MANCHAS = [(o, (int(o.name[5]) + int(o.name[6])) % 2 == 0) for o in O if o.name.startswith("Ponto")]
CASCA0 = {n: Vector(O[n].location) for n in ("CascaTopo", "CascaDir", "CavTeto")}
PAINEL0 = Vector(O["PainelRig"].location)
CHOQ = [O[f"ChocQuadro{i}"] for i in range(4)]
CHOQ0 = {o.name: Vector(o.location) for o in CHOQ}
FRENTE0 = Vector(O["FrenteRig"].location)


def estado(t):
    S, MAT, LUZ, COR = {}, {}, {}, {}
    lab = t < 16.22
    micro = 16.22 <= t < 32.38 or t >= 69.96
    # --- laboratório
    S["AntenaRig"] = ((-1.35, 1.6, 1.75), (0, 0, 0.9 * t), UM)
    pulso = 0.75 + 0.25 * math.sin(23 * t) * math.sin(7 * t)
    if lab:
        MAT["MO_Nucleo"] = 7 * pulso
        LUZ["LuzMag"] = 35 * pulso
        MAT["MO_Anel"] = 3.0
    elif micro and t >= 17.9:
        MAT["MO_Nucleo"] = 5 * pulso
        LUZ["LuzMag"] = 0
        MAT["MO_Anel"] = 0
    else:
        MAT["MO_Nucleo"] = 0
        LUZ["LuzMag"] = 0
        MAT["MO_Anel"] = 0
    for i, a in enumerate(ANEIS):
        if lab:
            ph = (t * 0.9 + i / 4) % 1
            r = 0.1 + 1.0 * ph
            S[a.name] = ((1.0, 0.85, 1.12), (0, 0, 0), (r, r * (1 - 0.6 * ph) + 0.4 * ph * r, r))
        else:
            S[a.name] = ((1.0, 0.85, -20), (0, 0, 0), ESC)
    # Zé (Percy)
    if t < 3.98 or 11.92 <= t < 14.28:
        zl = (0.5, 0.35, 0.0)
    elif t < 9.8:
        zl = (-0.45, 0.65, 0.0)
    elif t < 11.92:
        k = ease((t - 9.8) / 1.8)
        bob = 0.025 * abs(math.sin(9 * (t - 9.8))) if k < 1 else 0
        zl = (lerp(-0.45, 0.5, k), lerp(0.65, 0.35, k), bob)
    elif 63.56 <= t < 69.96:
        zl = (100.4, 0.45, 0.0)
    else:
        zl = (0.3, 0.45, -40.0)
    S["Ze"] = (zl, (0, 0, 0), UM)
    zb = O["ZeBracoRig"]
    if 65.4 <= t < 69.96:
        th = -2.75 * ease((t - 65.4) / 0.4)
    elif 12.9 <= t < 14.28:
        th = -1.2 * ease((t - 12.9) / 0.3)
    else:
        th = 0.0
    S["ZeBracoRig"] = (tuple(zb.location), (0, th, 0), UM)
    m = derrete(t)
    S["Chocolate"] = ((0, 0, 0.065 - 0.035 * m), (0, 0, 0.12 * m), (1 + 0.3 * m, 1 + 0.4 * m, 1 - 0.55 * m))
    for o in CHOQ:
        S[o.name] = (tuple(CHOQ0[o.name]), (0, 0, 0), UM if m < 0.25 else ESC)
    S["Mancha"] = ((0.1, -0.15, 1.08 - 0.05 * m), (0, 0, 0), (m * 1.1, 1, m))
    for i, p in enumerate(PINGOS):
        k = cl((m - 0.3) / 0.7)
        e = min(1.0, k * 3)
        S[p.name] = ((0.07 + 0.03 * i, -0.153, 1.08 - (0.05 + 0.05 * i) * k), (0, 0, 0), (e * 0.7, e * 0.7, e * 0.7 * (1 + 1.2 * k)))
    # --- micro-ondas de hoje
    kv = [ease((t - 17.0 - 0.15 * i) / 0.8) if t < 69.96 else 0.0 for i in range(4)]
    S["CascaTopo"] = (tuple(CASCA0["CascaTopo"] + Vector((0.05, 0.1, 0.9)) * kv[0]), (0.9 * kv[0], 0.4 * kv[0], 0), UM if kv[0] < 1 else ESC)
    S["CascaDir"] = (tuple(CASCA0["CascaDir"] + Vector((0.9, -0.2, 0.1)) * kv[1]), (0, -0.8 * kv[1], 0.3 * kv[1]), UM if kv[1] < 1 else ESC)
    S["CavTeto"] = (tuple(CASCA0["CavTeto"] + Vector((0, 0, 0.7)) * kv[2]), (0.6 * kv[2], 0, 0), UM if kv[2] < 1 else ESC)
    S["PainelRig"] = (tuple(PAINEL0 + Vector((0.3, -0.9, -0.2)) * kv[3]), (-0.9 * kv[3], 0, 0.6 * kv[3]), UM if kv[3] < 1 else ESC)
    kp = ease((t - 16.9) / 0.7) if t < 69.96 else 0.0
    S["PortaRig"] = ((-0.26, -0.2, 0.0), (0, 0, -1.95 * kp), UM)
    luz_on = (18.4 <= t < 32.38) or t >= 69.96
    LUZ["LuzCavidade"] = 3.0 if luz_on else 0.0
    MAT["MO_Porta"] = 0.9 if t >= 69.96 else 0.0
    giro = 0.7 * (t - 18.4) if (18.4 <= t < 32.38) else (0.7 * (t - 69.96) if t >= 69.96 else 0.0)
    S["PratoRig"] = ((-0.07, 0, 0.03), (0, 0, giro), UM)
    S["VentoinhaRig"] = ((0.18, -0.15, 0.14), (0, 25 * t if (18.0 <= t < 32.38 or t >= 69.96) else 0, 0), UM)
    MAT["MO_Onda"] = 7.0
    for i, o in enumerate(ONDAS):
        r = pacote(i, t)
        if r:
            S[o.name] = (tuple(r[0]), tuple(r[1]), r[2])
        else:
            S[o.name] = ((20, 0, -20), (0, 0, 0), ESC)
    # --- moléculas
    if 32.38 <= t < 40.6:
        amp = 0.15 + 0.4 * ease((t - 32.38) / 1.5) + 0.35 * ease((t - 33.9) / 0.8)
        treme = 0.06 * ease((t - 38.3) / 1.0)
        for o in MOLS:
            p0 = MOL0[o.name]
            ph = 2 * math.pi * 2.6 * t - 1.6 * (p0.x - 40)
            rr = random.Random(hash(o.name) + int(t * 30))
            jit = Vector((rr.uniform(-1, 1), 0, rr.uniform(-1, 1))) * treme
            S[o.name] = (tuple(p0 + jit), (0, amp * math.sin(ph), 0), UM)
        MAT["MO_FundoMol"] = 0.15 + 2.6 * ease((t - 38.2) / 2.0)
        x = 36.0 + ((t - 32.38) % 1.7) / 1.7 * 8.0
        S["OndaGrande"] = ((x, -0.9, 3.0), (0, 0, 0), UM if t < 38.3 else ESC)
        for i, c in enumerate(CALOR):
            if t >= 38.6:
                per = 1.6
                rr = random.Random(i)
                a = ((t - 38.6) + rr.uniform(0, per)) % per
                p = (40 + rr.uniform(-2.4, 2.4), -0.8, 0.2 + rr.uniform(0, 5.5) + a * 1.2)
                e = 1 - a / per
                S[c.name] = (p, (0, 0, 0), (e, e, e))
            else:
                S[c.name] = ((40, 0, -5), (0, 0, 0), ESC)
    else:
        for o in MOLS:
            S[o.name] = (tuple(MOL0[o.name]), (0, 0, 0), UM)
        MAT["MO_FundoMol"] = 0.15
        S["OndaGrande"] = ((40, 0, -20), (0, 0, 0), ESC)
        for c in CALOR:
            S[c.name] = ((40, 0, -5), (0, 0, 0), ESC)
    # --- lasanha em cubos
    kf = ease((t - 43.5) / 0.9)
    S["FrenteRig"] = (tuple(FRENTE0 + Vector((1.9, -0.5, 0.0)) * kf), (0, 0, -0.25 * kf), UM if kf < 1 else ESC)
    f = round((t + 0.3) * FPS)
    tg = TEMP.get(f - f % 2)
    kc = ease((t - 43.4) / 0.6)
    for (ix, iy, iz), o in CELS.items():
        temp = tg[ix][iy][iz] if (tg and t >= 40.0) else 0.0
        c = cor_camada(iz).lerp(cor_temp(temp), kc)
        COR[o.name] = (c.x, c.y, c.z)
    for i, o in enumerate(ONDAS_LAS):
        if 46.06 <= t < 52.0:
            per = 0.9
            a = ((t - 46.06) + i * per / 8) % per
            k = a / per
            lado = i % 3
            zz = 0.12 + 0.1 * (i % 4)
            if lado == 0:
                p, rot = (59.0 - 0.45 + 0.6 * k, 0.15, zz), (0, 0, 0)
            elif lado == 1:
                p, rot = (61.0 + 0.45 - 0.6 * k, 0.15, zz), (0, 0, math.pi)
            else:
                p, rot = (60.0 - 0.4 + 0.12 * i, 0.15, 1.15 - 0.6 * k), (0, math.pi / 2, 0)
            e = min(1.0, 4 * (1 - k)) * min(1.0, 6 * k)
            S[o.name] = (p, rot, (e, e, e))
        else:
            S[o.name] = ((60, 0, -20), (0, 0, 0), ESC)
    S["Regua2cm"] = ((60 - 0.55, -0.012, 0.565), (0, 0, 0), UM if 47.0 <= t < 48.7 else ESC)
    for i, b in enumerate(BOLHAS):
        if 52.9 <= t < 56.26:
            per = 0.55
            rr = random.Random(i * 7)
            a = ((t - 52.9) + rr.uniform(0, per)) % per
            ix = rr.choice((0, 1, 10, 11))
            x = 60 + (ix - 5.5) * 0.1 + rr.uniform(-0.04, 0.04)
            e = 0.6 + 1.6 * (a / per)
            S[b.name] = ((x, rr.uniform(0.02, 0.35), 0.545 + 0.05 * a / per), (0, 0, 0), (e, e, e * 0.8) if a < per * 0.9 else ESC)
        else:
            S[b.name] = ((60, 0, -5), (0, 0, 0), ESC)
    # --- prato visto de cima
    for o, quente in MANCHAS:
        ini = 58.4 if quente else 59.75
        e = ease((t - ini) / 0.3) if 56.0 <= t < 63.56 else 0.0
        S[o.name] = (tuple(o.location), (0, 0, 0), (e, e, 1.0) if e > 0 else ESC)
    MAT["MO_Quente"] = 3.5
    MAT["MO_Frio"] = 2.5
    S["Prato2Rig"] = ((80, 0, 0.02), (0, 0, ang_prato(t)), UM)
    ht = HEAT_TILE.get(f)
    for o in TILES:
        h = ht[o.name] if ht else 0.0
        c = cor_temp(h * 1.25)
        COR[o.name] = (c.x, c.y, c.z)
    return S, MAT, LUZ, COR


# ---------------------------------------------------------------- grava os quadros
cam = O["Camera"]
cam.rotation_mode = "QUATERNION"
for o in bpy.data.objects:
    if o.animation_data:
        o.animation_data_clear()
for m in bpy.data.materials:
    if m.node_tree and m.node_tree.animation_data:
        m.node_tree.animation_data_clear()
for l in bpy.data.lights:
    if l.animation_data:
        l.animation_data_clear()


def bsdf(m):
    for n in m.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            return n


ult = {}
for f in range(NF):
    t = f / FPS - 0.3
    S, MM, LL, CC = estado(t)
    for nome, (loc, rot, esc) in S.items():
        o = O[nome]
        for attr, val in (("location", loc), ("rotation_euler", rot), ("scale", esc)):
            v = tuple(round(x, 5) for x in val)
            ch = (nome, attr)
            if ult.get(ch) != v:
                setattr(o, attr, v)
                o.keyframe_insert(attr, frame=f)
                ult[ch] = v
    for nome, c in CC.items():
        v = tuple(round(x, 2) for x in c)
        ch = (nome, "cor")
        if ult.get(ch) != v:
            O[nome].color = (*v, 1.0)
            O[nome].keyframe_insert("color", frame=f)
            ult[ch] = v
    for mn, e in MM.items():
        ch = (mn, "em")
        v = round(e, 3)
        if ult.get(ch) != v:
            b = bsdf(bpy.data.materials[mn])
            b.inputs["Emission Strength"].default_value = v
            b.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
            ult[ch] = v
    for ln, e in LL.items():
        ch = (ln, "luz")
        v = round(e, 2)
        if ult.get(ch) != v:
            ld = bpy.data.lights[ln]
            ld.energy = v
            ld.keyframe_insert("energy", frame=f)
            ult[ch] = v
    p, a, lente = camera(t)
    q = (a - p).to_track_quat("-Z", "Y")
    vals = (tuple(round(x, 5) for x in p), tuple(round(x, 6) for x in q), round(lente, 3))
    if ult.get("cam") != vals:
        cam.location = p
        cam.rotation_quaternion = q
        cam.data.lens = lente
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        ult["cam"] = vals


def constante(idb):
    ad = getattr(idb, "animation_data", None)
    if not ad or not ad.action:
        return 0
    n = 0
    act = ad.action
    curvas = []
    if hasattr(act, "layers") and len(act.layers):
        for L in act.layers:
            for st in L.strips:
                for cb in st.channelbags:
                    curvas += list(cb.fcurves)
    elif hasattr(act, "fcurves"):
        curvas = list(act.fcurves)
    for fc in curvas:
        for k in fc.keyframe_points:
            k.interpolation = "CONSTANT"
            n += 1
    return n


tot = 0
for o in bpy.data.objects:
    tot += constante(o)
tot += constante(cam.data)
for l in bpy.data.lights:
    tot += constante(l)
for m in bpy.data.materials:
    if m.node_tree:
        tot += constante(m.node_tree)
result = {"keys": tot, "NF": NF}
