# Anima a cena do elevador quadro a quadro (interpolação CONSTANT). Rodar depois de monta.py.
import bpy, math, random
from mathutils import Vector

sc = bpy.context.scene
FPS = 30
NF = sc.frame_end + 1
O = bpy.data.objects
TOPO, RP, H, HCP, XW, OX = 26.0, 0.8, 2.4, 2.2, 1.6, 60.0
YS = (-0.24, -0.08, 0.08, 0.24)
GOV = Vector((-1.0, 0.95, 25.2))


def cl(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(x):
    x = cl(x)
    return x * x * (3 - 2 * x)


def lerp(a, b, k):
    return a + (b - a) * k


def vl(a, b, k):
    return Vector(a).lerp(Vector(b), k)


# ---------------------------------------------------------------- queda (velocidade integrada)
def vel(t):
    if t < 37.4:
        return 0.0
    if t < 38.4:
        return 1.3 * (t - 37.4)
    if t < 45.6:
        return 1.3 + 0.4 * (t - 38.4) / 7.2
    if t < 47.8:
        return 1.7 * (1 - (t - 45.6) / 2.2)
    return 0.0


QUEDA = {}
z, tt, dt = 16.0, 37.4, 1 / 600
while tt < 50:
    QUEDA[round(tt, 4)] = z
    z -= vel(tt) * dt
    tt += dt
TQ = sorted(QUEDA)


def zqueda(t):
    if t <= 37.4:
        return 16.0
    i = min(len(TQ) - 1, int((t - 37.4) / dt))
    return QUEDA[TQ[i]]


def zc(t):
    if t < 1.2:
        return 14.4 - 0.3 * t
    if t < 4.4:
        u = t - 1.2
        return 14.04 - 0.12 * (1 - math.exp(-6 * u) * math.cos(16 * u))
    if t < 13.1:
        return lerp(13.92, 10.0, ease((t - 4.4) / 8.7))
    if t < 17.1:
        return lerp(10.0, 11.2, (t - 13.1) / 4.0)
    if t < 23.0:
        return lerp(11.2, 11.5, (t - 17.1) / 5.9)
    if t < 24.2:
        return 8.0
    if t < 26.0:
        return lerp(8.0, 16.0, ease((t - 24.2) / 1.8))
    if t < 37.4:
        return 16.0
    if t < 63.4:
        return zqueda(min(t, 49.9))
    return 0.0


def zw(t):
    if t < 37.3:
        return 22.0 - zc(t)
    if t < 63.4:
        return 6.0
    return 22.0 - zc(t)


def quebras(t):
    """tempo de quebra de cada cabo (None = inteiro)."""
    if 1.2 <= t < 4.4:
        return [1.2, None, None, None]
    if 37.3 <= t < 63.4:
        return [37.3 + 0.08 * i for i in range(4)]
    return [None] * 4


def zp(t):  # plataforma de Otis
    if t < 53.0:
        return 0.4
    if t < 57.8:
        return lerp(0.4, 4.0, ease((t - 53.0) / 4.8))
    if t < 60.35:
        return 4.0
    u = t - 60.35
    if u < 0.22:
        return 4.0 - 0.28 * (u / 0.22) ** 2
    return 3.72 + 0.04 * math.exp(-9 * (u - 0.22)) * math.sin(22 * (u - 0.22))


# ---------------------------------------------------------------- câmera: (t0, t1, pos0, pos1, alvo0, alvo1, lente, modo, suaviza)
# modo: "abs", "cab" (relativo à cabine), "plat" (relativo à plataforma)
TOM = [
    (0.0, 2.3, (0.9, -1.35, 2.75), (0.8, -1.38, 2.8), (0, 0, 4.6), (0, 0, 4.7), 18, "cab", False),
    (2.3, 4.4, (0.35, -3.6, 1.5), (0.35, -3.95, 1.6), (0, 0, 1.45), (0, 0, 1.5), 30, "cab", False),
    (4.4, 7.4, (0.4, -34, 7), (0.4, -28, 9), (0.4, 0, 13), (0.4, 0, 13.5), 32, "abs", False),
    (7.4, 9.5, (0.4, -28, 9), (0.4, -22, 10.5), (0.4, 0, 13.5), (0.4, 0, 13), 32, "abs", True),
    (9.5, 13.1, (-1.0, -6.5, 0.8), (-0.6, -6.2, 2.6), (0.2, 0, 2.5), (0.2, 0, 4.6), 28, "cab", False),
    (13.1, 17.1, (2.0, -4.6, 23.2), (1.6, -4.0, 24.0), (0.8, 0, 25.6), (0.8, 0.2, 25.9), 26, "abs", False),
    (17.1, 20.8, (2.2, -4.5, 24.0), (1.9, -5.0, 12.8), (1.6, 0, 25.0), (1.45, 0, 11.6), 26, "abs", True),
    (20.8, 23.0, (1.9, -5.0, 12.8), (1.8, -4.6, 12.6), (1.45, 0, 11.6), (1.45, 0, 11.6), 26, "abs", False),
    (23.0, 28.7, (0.7, -12.2, 12.3), (0.7, -12.8, 12.5), (0.75, 0, 12.4), (0.75, 0, 12.5), 30, "abs", False),
    (28.7, 35.8, (-1.35, -1.55, 20.5), (-1.3, -1.4, 20.9), (0, 0, 21.6), (0, 0, 21.8), 30, "abs", False),
    (35.8, 38.4, (1.0, -4.0, 19.2), (1.0, -4.4, 19.4), (0, 0, 19.3), (0, 0, 19.2), 24, "abs", False),
    (38.4, 42.6, (-0.5, -0.85, 24.6), (-0.58, -0.95, 24.8), (-1.0, 0.95, 25.2), (-1.0, 0.95, 25.2), 30, "abs", False),
    (42.6, 45.3, (0.1, -2.7, -0.95), (0.0, -2.5, -0.9), (-0.75, 0.4, -0.3), (-0.75, 0.4, -0.3), 24, "cab", False),
    (45.3, 48.2, (-0.45, -1.3, -0.3), (-0.5, -1.35, -0.28), (-0.95, 0, -0.5), (-0.95, 0, -0.5), 28, "cab", False),
    (48.2, 49.65, (0.3, -4.6, 1.4), (0.3, -4.9, 1.45), (0, 0, 1.2), (0, 0, 1.2), 30, "cab", False),
    (49.65, 53.0, (OX + 0.3, -11, 3.2), (OX + 0.3, -10, 3.4), (OX, 0, 3.4), (OX, 0, 3.4), 30, "abs", False),
    (53.0, 58.3, (OX + 1.2, -7.5, 1.0), (OX + 1.0, -7.0, 1.1), (OX, 0, 1.3), (OX, 0, 1.3), 30, "plat", False),
    (58.3, 60.1, (OX + 0.6, -2.8, 7.0), (OX + 0.6, -2.6, 7.0), (OX, 0, 7.2), (OX, 0, 7.2), 35, "abs", False),
    (60.1, 63.4, (OX + 0.8, -5.2, 4.8), (OX + 0.7, -4.8, 4.7), (OX, 0, 4.6), (OX, 0, 4.4), 30, "abs", False),
    (63.4, 99.0, (0.35, -4.4, 1.5), (0.3, -3.9, 1.45), (0, 0, 1.25), (0, 0, 1.25), 30, "abs", False),
]


def camera(t):
    for t0, t1, p0, p1, a0, a1, lente, modo, suave in TOM:
        if t0 <= t < t1:
            k = (t - t0) / (t1 - t0)
            k = ease(k) if suave else k
            p, a = vl(p0, p1, k), vl(a0, a1, k)
            if modo == "cab":
                off = Vector((0, 0, zc(t)))
                p, a = p + off, a + off
            elif modo == "plat":
                off = Vector((0, 0, zp(t)))
                p, a = p + off, a + off
            return p, a, lente
    return Vector((0, -5, 1)), Vector((0, 0, 1)), 30


# ---------------------------------------------------------------- estado de todos os objetos
FAISCAS = [O[f"Faisca{i}"] for i in range(24)]
PAINEIS = [O[f"Painel{k}"] for k in range(9)]
ESCONDE = (0.0, 0.0, 0.0)


def estado(t):
    S = {}  # nome -> (loc, rot, esc)
    M = {}  # material -> força de emissão
    c = zc(t)
    w = zw(t)
    S["CabineRig"] = ((0, 0, c), (0, 0, 0), (1, 1, 1))
    S["ContrapesoRig"] = ((XW, 0, w), (0, 0, 0), (1, 1, 1))
    tq = quebras(t)
    intacto = all(x is None for x in tq)
    # polia: gira com a cabine enquanto os cabos estão inteiros
    cref = c if t < 37.3 or t >= 63.4 else 16.0
    S["PoliaRig"] = ((0.8, 0, TOPO), (0, (cref - 14.0) / RP, 0), (1, 1, 1))
    # vigia: gira com a cabine (o cabo dele vai preso na cabine)
    S["VigiaRig"] = (tuple(GOV), (0, c / 0.32 if t < 63.4 else 0, 0), (1, 1, 1))
    rr = 0.12 + 0.12 * ease((t - 41.9) / 0.3) if 41.9 <= t < 63.4 else 0.12
    for s in (-1, 1):
        S[f"VigiaPeso{s}"] = ((s * rr, -0.12, 0), (0, 0, 0), (1, 1, 1))
    ka = ease((t - 43.35) / 0.3) if 43.35 <= t < 63.4 else 0.0
    S["AlavancaRig"] = ((-0.85, 0.95, -0.25), (0, -0.45 * ka, 0), (1, 1, 1))
    # cunhas
    kc = ease((t - 45.6) / 0.25) if 45.6 <= t < 63.4 else 0.0
    for s in (-1, 1):
        for f in (-1, 1):
            S[f"Cunha{s}_{f}"] = ((s * 0.95, f * (0.13 - 0.055 * kc), -0.45 + 0.08 * kc), (0, 0, 0), (1, 1, 1))
    if 45.6 <= t < 48.0:
        M["EL_Cunha"] = 1.2 * kc
    elif 48.0 <= t < 49.0:
        M["EL_Cunha"] = lerp(1.2, 0.4, t - 48.0)
    elif 49.0 <= t < 49.7:
        M["EL_Cunha"] = 0.4
    else:
        M["EL_Cunha"] = 0.0
    # faíscas
    for i, fo in enumerate(FAISCAS):
        if 45.7 <= t < 47.9:
            per = 0.32
            fase = i / len(FAISCAS) * per
            x = t - 45.7 + fase
            ciclo = int(x / per)
            idade = x - ciclo * per
            rnd = random.Random(i * 1000 + ciclo)
            s = -1 if i % 2 else 1
            p0 = Vector((s * 0.95, rnd.choice((-0.09, 0.09)), c - 0.5))
            v = Vector((s * rnd.uniform(0.4, 1.6), rnd.uniform(-1.6, -0.3), rnd.uniform(-0.4, 1.8)))
            p = p0 + v * idade + Vector((0, 0, -4.9 * idade * idade))
            e = max(0.05, 1 - idade / per) * rnd.uniform(0.7, 1.4)
            S[fo.name] = (tuple(p), (0, 0, 0), (e, e, e * 2.5))
        else:
            S[fo.name] = ((0, 0, -50), (0, 0, 0), ESCONDE)
    # cabos
    engate = c + H + 0.555
    flash = None
    for i, yy in enumerate(YS):
        tb = tq[i]
        if tb is None or t < tb:
            S[f"CaboSup{i}"] = ((0, yy, TOPO), (0, 0, 0), (1, 1, TOPO - engate))
            S[f"CaboInf{i}"] = ((0, yy, engate), (0, 0, 0), ESCONDE)
        else:
            a = t - tb
            ctb = zc(tb)
            zb = ctb + H + 0.555 + 1.6
            rec = 2.6 * (1 - math.exp(-5 * a))
            bal = 0.08 * math.exp(-2 * a) * math.sin(9 * a + i)
            S[f"CaboSup{i}"] = ((0, yy, TOPO), (bal, bal * 0.6, 0), (1, 1, max(0.05, TOPO - zb - rec)))
            lado = 1 if i % 2 == 0 else -1
            ang = min(1.35, a * 4.5)
            S[f"CaboInf{i}"] = ((0, yy, engate), (0, lado * ang, 0), (1, 1, 1.6))
            if a < 0.14:
                flash = (Vector((0, yy, zb)), 1 - a / 0.14)
    if flash:
        p, k = flash
        S["FlashCabo"] = (tuple(p), (0, 0, 0), (k * 1.3, k * 1.3, k * 1.3))
    else:
        S["FlashCabo"] = ((0, 0, -50), (0, 0, 0), ESCONDE)
    topo_cp = w + HCP + 0.06
    for i, yy in enumerate(YS):
        S[f"CaboCP{i}"] = ((XW, yy, TOPO), (0, 0, 0), (1, 1, TOPO - topo_cp))
    # brilho dos cabos
    for i in range(4):
        if 30.85 + 0.25 * i <= t < 32.1:
            e = 4.0
        elif 32.1 <= t < 35.8:
            e = 7.0 if i == 1 else 0.0
        else:
            e = 0.0
        M[f"EL_Cabo{i}"] = e
    # painéis da fachada
    for k, p in enumerate(PAINEIS):
        base = (0.4, -1.55, -0.1 + 3 * k + 1.5)
        ini = 7.6 + 0.13 * (8 - k)
        if t < 4.4 or t >= 9.6 and t >= ini + 0.75:
            S[p.name] = (base, (0, 0, 0), ESCONDE)
        elif t < ini:
            S[p.name] = (base, (0, 0, 0), (1, 1, 1))
        else:
            e = ease((t - ini) / 0.75)
            if e >= 1:
                S[p.name] = (base, (0, 0, 0), ESCONDE)
            else:
                S[p.name] = ((base[0], base[1] - 7 * e, base[2] + 1.5 * e), (-1.3 * e, 0, 0.4 * e * (1 if k % 2 else -1)), (1 - 0.7 * e,) * 3)
    # Zé
    S["Ze"] = ((0.3, 0.05, c + 0.14), (0, 0, 0), (1, 1, 1))
    zb_ = O["ZeBracoRig"]
    if 1.25 <= t < 4.4 or 37.4 <= t < 49.65:
        th = -2.6 + 0.12 * math.sin(14 * t)
    elif t >= 64.3:
        th = -(2.3 + 0.35 * math.sin(9 * t))
    else:
        th = 0.0
    S["ZeBracoRig"] = (tuple(zb_.location), (0, th, 0), (1, 1, 1))
    # Otis
    p_ = zp(t)
    S["PlataformaRig"] = ((OX, 0, p_), (0, 0, 0), (1, 1, 1))
    S["Otis"] = ((OX + 0.25, -0.2, p_ + 0.07), (0, 0, 0), (1, 1, 1))
    ob = O["OtisBracoRig"]
    if t >= 62.5:
        tho = -2.5 + 0.1 * math.sin(6 * t)
    elif 53.0 <= t < 58.3:
        tho = -0.8
    else:
        tho = 0.0
    S["OtisBracoRig"] = (tuple(ob.location), (0, tho, 0), (1, 1, 1))
    kt = ease((t - 59.35) / 0.15) if t >= 59.35 else 0.0
    for s in (-1, 1):
        S[f"PlatTrava{s}"] = ((s * (1.05 + 0.17 * kt), 0, 2.38), (0, 0, 0), (1, 1, 1))
    topo_plat = p_ + 2.5
    if t < 59.3:
        S["CordaSup"] = ((OX, 0, 8.0), (0, 0, 0), (1, 1, 8.0 - topo_plat))
        S["CordaInf"] = ((OX, 0, topo_plat), (0, 0, 0), ESCONDE)
        S["FlashCorda"] = ((OX, 0, -50), (0, 0, 0), ESCONDE)
    else:
        a = t - 59.3
        corte = 7.2
        S["CordaSup"] = ((OX, 0, 8.0), (0.1 * math.exp(-2 * a) * math.sin(8 * a), 0, 0), (1, 1, max(0.05, 8.0 - corte - 0.6 * (1 - math.exp(-6 * a)))))
        S["CordaInf"] = ((OX, 0, topo_plat), (0, min(1.25, a * 4), 0), (1, 1, corte - 6.5))
        if a < 0.14:
            k = 1 - a / 0.14
            S["FlashCorda"] = ((OX, 0, corte), (0, 0, 0), (k * 1.2,) * 3)
        else:
            S["FlashCorda"] = ((OX, 0, -50), (0, 0, 0), ESCONDE)
    return S, M


# ---------------------------------------------------------------- grava os quadros
cam = O["Camera"]
cam.rotation_mode = "QUATERNION"
for o in bpy.data.objects:
    if o.animation_data:
        o.animation_data_clear()
for m in bpy.data.materials:
    if m.node_tree and m.node_tree.animation_data:
        m.node_tree.animation_data_clear()


def bsdf(m):
    for n in m.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            return n


ult = {}
for f in range(NF):
    t = f / FPS - 0.3
    S, MM = estado(t)
    for nome, (loc, rot, esc) in S.items():
        o = O[nome]
        for attr, val in (("location", loc), ("rotation_euler", rot), ("scale", esc)):
            v = tuple(round(x, 5) for x in val)
            ch = (nome, attr)
            if ult.get(ch) != v:
                setattr(o, attr, v)
                o.keyframe_insert(attr, frame=f)
                ult[ch] = v
    for mn, e in MM.items():
        ch = (mn, "em")
        v = round(e, 4)
        if ult.get(ch) != v:
            b = bsdf(bpy.data.materials[mn])
            b.inputs["Emission Strength"].default_value = v
            b.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
            ult[ch] = v
    p, a, lente = camera(t)
    q = (a - p).to_track_quat("-Z", "Y")
    vals = (tuple(round(x, 5) for x in p), tuple(round(x, 6) for x in q), lente)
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
for m in bpy.data.materials:
    if m.node_tree:
        tot += constante(m.node_tree)
result = {"keys": tot, "NF": NF}
