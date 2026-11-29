# Monta a cena do elevador no Blender (rodar dentro do Blender com exec).
# Narração: tempo t (s) -> quadro f = round((t+0.3)*30).
import bpy, math, random, bmesh
from mathutils import Vector, Euler, Matrix

random.seed(7)
sc = bpy.context.scene
FPS = 30
DUR_T = 69.2
NF = round((DUR_T + 0.3) * FPS) + 30  # quadros 0..NF-1


def tf(t):
    return round((t + 0.3) * FPS)


# ---------------------------------------------------------------- limpeza
keep = {"Ze", "ZeTronco", "ZePernaE", "ZePernaD", "ZeCabelo", "ZeCabeca", "ZeBracoRig", "ZeBracoE", "ZeBracoD"}
for o in list(bpy.data.objects):
    if o.name not in keep:
        bpy.data.objects.remove(o)
for o in bpy.data.objects:
    if o.animation_data:
        o.animation_data_clear()
for m in list(bpy.data.materials):
    if m.users == 0 and m.name.startswith("EL_"):
        bpy.data.materials.remove(m)

col = sc.collection


def bsdf(m):
    for n in m.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            return n


def mat(nome, cor, metal=0.0, rug=0.5, emis=None, forca=0.0):
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    m.use_nodes = True
    b = bsdf(m)
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rug
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1)
        b.inputs["Emission Strength"].default_value = forca
    return m


M = {
    "aco": mat("EL_Aco", (0.62, 0.64, 0.68), 1.0, 0.28),
    "acoEsc": mat("EL_AcoEscuro", (0.18, 0.19, 0.21), 0.9, 0.45),
    "latao": bpy.data.materials["Latao"],
    "vermelho": mat("EL_Vermelho", (0.75, 0.06, 0.05), 0.2, 0.35),
    "azul": mat("EL_Azul", (0.06, 0.22, 0.85), 0.3, 0.35),
    "concreto": mat("EL_Concreto", (0.06, 0.065, 0.08), 0.0, 0.85),
    "faixa": mat("EL_Faixa", (0.35, 0.36, 0.4), 0.0, 0.6),
    "fachada": mat("EL_Fachada", (0.2, 0.19, 0.2), 0.0, 0.8),
    "janela": mat("EL_Janela", (1.0, 0.75, 0.35), 0, 0.4, (1.0, 0.72, 0.32), 6.0),
    "janelaOff": mat("EL_JanelaOff", (0.05, 0.06, 0.09), 0.2, 0.2),
    "cabineDentro": mat("EL_CabineDentro", (0.55, 0.5, 0.42), 0.6, 0.35),
    "piso": mat("EL_Piso", (0.09, 0.08, 0.08), 0.0, 0.6),
    "luzTeto": mat("EL_LuzTeto", (1, 0.95, 0.85), 0, 0.5, (1.0, 0.93, 0.8), 12.0),
    "amarelo": mat("EL_Amarelo", (1.0, 0.78, 0.05), 0.1, 0.4),
    "preto": mat("EL_Preto", (0.02, 0.02, 0.02), 0.0, 0.6),
    "cunha": mat("EL_Cunha", (1.0, 0.28, 0.0), 0.2, 0.35, (1.0, 0.25, 0.0), 0.0),
    "faisca": mat("EL_Faisca", (1, 0.3, 0.0), 0, 0.5, (1.0, 0.3, 0.0), 4.0),
    "flash": mat("EL_Flash", (1, 1, 1), 0, 0.5, (1.0, 0.95, 0.8), 30.0),
    "chao": mat("EL_Chao", (0.07, 0.07, 0.08), 0.0, 0.9),
    "madeira": bpy.data.materials["Madeira"],
    "madeiraClara": bpy.data.materials["MadeiraClara"],
    "cortina": mat("EL_Cortina", (0.35, 0.05, 0.05), 0.0, 0.8),
    "corda": mat("EL_Corda", (0.55, 0.42, 0.25), 0.0, 0.9),
    "casaco": mat("EL_Casaco", (0.04, 0.04, 0.05), 0.0, 0.7),
}
# cabos: um material por cabo para acender um de cada vez
CABOM = [mat(f"EL_Cabo{i}", (0.7, 0.72, 0.75), 1.0, 0.25, (1.0, 0.82, 0.1), 0.0) for i in range(4)]


def novo(nome, mesh_fn, loc=(0, 0, 0), m=None, parent=None):
    bm = bmesh.new()
    mesh_fn(bm)
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    col.objects.link(o)
    o.location = loc
    if m:
        me.materials.append(m)
    if parent:
        o.parent = parent
    for p in me.polygons:
        p.use_smooth = False
    return o


def caixa(nome, tam, loc, m=None, parent=None, origem=(0, 0, 0)):
    sx, sy, sz = tam
    ox, oy, oz = origem

    def fn(bm):
        r = bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
        bmesh.ops.translate(bm, vec=(-ox * sx / 2, -oy * sy / 2, -oz * sz / 2), verts=bm.verts)

    return novo(nome, fn, loc, m, parent)


def cil(nome, r, prof, loc, m=None, parent=None, eixo="z", seg=32, origem=0.0, liso=True):
    def fn(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=prof)
        bmesh.ops.translate(bm, vec=(0, 0, -origem * prof / 2), verts=bm.verts)
        if eixo == "y":
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
        elif eixo == "x":
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))

    o = novo(nome, fn, loc, m, parent)
    if liso:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def esfera(nome, r, loc, m=None, parent=None):
    def fn(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)

    o = novo(nome, fn, loc, m, parent)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def vazio(nome, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(nome, None)
    col.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def meio_toro(nome, R, r, loc, m):
    def fn(bm):
        segs, anel = 48, 10
        rings = []
        for i in range(segs + 1):
            a = math.pi * i / segs  # 0..pi, por cima
            c = Vector((R * math.cos(a), 0, R * math.sin(a)))
            n = Vector((math.cos(a), 0, math.sin(a)))
            ring = []
            for j in range(anel):
                b = 2 * math.pi * j / anel
                v = c + n * (r * math.cos(b)) + Vector((0, r * math.sin(b), 0))
                ring.append(bm.verts.new(v))
            rings.append(ring)
        for i in range(segs):
            for j in range(anel):
                bm.faces.new((rings[i][j], rings[i][(j + 1) % anel], rings[i + 1][(j + 1) % anel], rings[i + 1][j]))

    o = novo(nome, fn, loc, m)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


# ---------------------------------------------------------------- poço e prédio
TOPO = 26.0  # centro da polia
XC, XW = 0.0, 1.6  # cabos da cabine e do contrapeso
RP = 0.8
caixa("ChaoRua", (80, 60, 0.2), (0, -20, -1.4), M["chao"])
caixa("FundoPoco", (4.0, 2.8, 0.2), (0.4, 0, -1.3), M["concreto"])
caixa("ParedeFundo", (4.0, 0.2, 30), (0.4, 1.45, 13.5), M["concreto"])
caixa("ParedeE", (0.2, 3.0, 30), (-1.7, 0, 13.5), M["concreto"])
caixa("ParedeD", (0.2, 3.0, 30), (2.5, 0, 13.5), M["concreto"])
for k in range(10):
    caixa(f"Faixa{k}", (4.0, 0.05, 0.12), (0.4, 1.33, -0.2 + 3 * k), M["faixa"])
    caixa(f"PortaAndar{k}", (1.3, 0.04, 2.2), (0.0, 1.33, 1.0 + 3 * k), M["acoEsc"])
caixa("LajeMaquina", (4.2, 3.0, 0.3), (0.4, 0, 27.6), M["concreto"])
# trilhos
for s in (-1, 1):
    caixa(f"Trilho{'E' if s < 0 else 'D'}", (0.06, 0.12, 29), (0.95 * s, 0, 13.2), M["acoEsc"])
    caixa(f"TrilhoAba{'E' if s < 0 else 'D'}", (0.16, 0.03, 29), (0.95 * s + 0.08 * s, 0, 13.2), M["acoEsc"])
for s in (-1, 1):
    caixa(f"TrilhoCP{s}", (0.05, 0.06, 29), (XW, 0.42 * s, 13.2), M["acoEsc"])
# blocos laterais do prédio (fachada com janelas)
for nome, x0, x1 in (("PredioE", -5.5, -1.8), ("PredioD", 2.6, 6.3)):
    cx = (x0 + x1) / 2
    caixa(nome, (x1 - x0, 3.2, 28.2), (cx, 0, 12.7), M["fachada"])
    for k in range(9):
        for c in range(2):
            x = x0 + (x1 - x0) * (0.27 + 0.46 * c)
            mj = M["janela"] if random.random() < 0.55 else M["janelaOff"]
            caixa(f"{nome}Jan{k}_{c}", (1.0, 0.05, 1.3), (x, -1.62, 0.6 + 3 * k), mj)
caixa("Telhado", (12.2, 3.6, 0.4), (0.4, 0, 28.0), M["concreto"])
# painéis da frente do poço (somem em "tirar as paredes")
PAINEIS = []
for k in range(9):
    p = caixa(f"Painel{k}", (4.3, 0.2, 3.0), (0.4, -1.55, -0.1 + 3 * k + 1.5), M["fachada"])
    jan = caixa(f"PainelJan{k}", (1.6, 0.05, 1.3), (0.0, -0.12, -0.3), M["janela"] if k % 3 else M["janelaOff"], parent=p)
    PAINEIS.append(p)

# ---------------------------------------------------------------- máquina no topo
PoliaRig = vazio("PoliaRig", (0.8, 0, TOPO))
cil("Polia", RP, 0.7, (0, 0, 0), M["latao"], PoliaRig, eixo="y", seg=64)
cil("PoliaCubo", 0.22, 0.8, (0, 0, 0), M["acoEsc"], PoliaRig, eixo="y")
for i in range(4):
    raio = caixa(f"PoliaRaio{i}", (1.3, 0.74, 0.12), (0, 0, 0), M["vermelho"], PoliaRig)
    raio.rotation_euler = (0, i * math.pi / 4, 0)
for yy in (-0.24, -0.08, 0.08, 0.24):
    meio_toro(f"CaboArco{yy}", RP + 0.03, 0.026, (0.8, yy, TOPO), M["aco"])
cil("Motor", 0.5, 1.0, (0.8, 1.0, TOPO), M["vermelho"], eixo="y")
cil("MotorTampa", 0.38, 0.06, (0.8, 1.52, TOPO), M["acoEsc"], eixo="y")
caixa("MotorBase", (1.6, 1.6, 0.6), (0.8, 0.7, TOPO - 0.95), M["acoEsc"])

# ---------------------------------------------------------------- cabine
Cab = vazio("CabineRig", (0, 0, 14))
W, D, H = 1.6, 1.5, 2.4
caixa("CabPiso", (W, D, 0.14), (0, 0, 0.07), M["piso"], Cab)
caixa("CabTeto", (W, D, 0.12), (0, 0, H - 0.06), M["aco"], Cab)
caixa("CabFundo", (W, 0.08, H), (0, D / 2 - 0.04, H / 2), M["cabineDentro"], Cab)
caixa("CabLadoE", (0.08, D, H), (-W / 2 + 0.04, 0, H / 2), M["cabineDentro"], Cab)
caixa("CabLadoD", (0.08, D, H), (W / 2 - 0.04, 0, H / 2), M["cabineDentro"], Cab)
caixa("CabLuz", (1.0, 0.6, 0.02), (0, 0, H - 0.13), M["luzTeto"], Cab)
caixa("CabCorrimao", (1.2, 0.05, 0.05), (0, D / 2 - 0.14, 0.95), M["latao"], Cab)
for s in (-1, 1):
    caixa(f"CabMoldura{s}", (0.1, 0.1, H), (s * (W / 2 - 0.05), -D / 2 + 0.05, H / 2), M["latao"], Cab)
    caixa(f"CabPainel{s}", (0.05, 0.02, 0.4), (W / 2 - 0.2, -D / 2 + 0.02, 1.2), M["preto"], Cab) if s > 0 else None
caixa("CabTravessa", (2.1, 0.22, 0.22), (0, 0, H + 0.3), M["vermelho"], Cab)
for s in (-1, 1):
    caixa(f"CabMontante{s}", (0.12, 0.2, H + 0.7), (s * 0.95 * 0.92, 0, (H + 0.4) / 2 - 0.15), M["vermelho"], Cab)
    caixa(f"CabTravessaBaixo{s}", (0.5, 0.22, 0.2), (s * 0.78, 0, -0.18), M["vermelho"], Cab)
caixa("CabEngate", (0.7, 0.62, 0.15), (0, 0, H + 0.48), M["acoEsc"], Cab)
luz_cab = bpy.data.lights.new("LuzCabine", "POINT")
luz_cab.energy = 120
luz_cab.color = (1.0, 0.9, 0.75)
lc = bpy.data.objects.new("LuzCabine", luz_cab)
col.objects.link(lc)
lc.parent = Cab
lc.location = (0, -0.2, H - 0.4)
# freio de segurança (cunhas) embaixo da cabine, nos dois trilhos
CUNHAS = []
for s in (-1, 1):
    caixa(f"FreioCaixa{s}", (0.34, 0.5, 0.12), (s * 0.95, 0, -0.24), M["acoEsc"], Cab)
    for f in (-1, 1):
        c = caixa(f"Cunha{s}_{f}", (0.12, 0.08, 0.32), (s * 0.95, f * 0.13, -0.45), M["cunha"], Cab)
        CUNHAS.append((c, s, f))
# alavanca ligada ao cabo do vigia
Alav = vazio("AlavancaRig", (-0.85, 0.95, -0.25), Cab)
caixa("Alavanca", (0.5, 0.06, 0.06), (-0.2, 0, 0), M["amarelo"], Alav)
caixa("AlavancaHaste", (0.06, 0.06, 0.35), (0.0, -0.45, 0.0), M["amarelo"], Alav)

# cabos da cabine (superior desce da polia, inferior sobe da cabine)
CSUP, CINF = [], []
YS = (-0.24, -0.08, 0.08, 0.24)
for i, yy in enumerate(YS):
    s = cil(f"CaboSup{i}", 0.026, 1.0, (XC, yy, TOPO), CABOM[i], eixo="z", seg=10, origem=1.0)  # origem no topo
    n = cil(f"CaboInf{i}", 0.026, 1.0, (XC, yy, 14 + H + 0.55), CABOM[i], eixo="z", seg=10, origem=-1.0)  # origem embaixo
    CSUP.append(s)
    CINF.append(n)
CW = []
for i, yy in enumerate(YS):
    CW.append(cil(f"CaboCP{i}", 0.026, 1.0, (XW, yy, TOPO), M["aco"], eixo="z", seg=10, origem=1.0))
FLASH = esfera("FlashCabo", 0.25, (0, 0, 0), M["flash"])

# ---------------------------------------------------------------- contrapeso
CP = vazio("ContrapesoRig", (XW, 0, 8))
HCP = 2.2
caixa("CPMoldura", (0.12, 0.9, HCP), (0, 0, HCP / 2), M["aco"], CP)
for k in range(7):
    caixa(f"CPBloco{k}", (0.5, 0.75, 0.26), (0, 0, 0.2 + k * 0.29), M["azul"], CP)
caixa("CPTopo", (0.56, 0.9, 0.12), (0, 0, HCP), M["aco"], CP)

# ---------------------------------------------------------------- vigia de velocidade (limitador)
GOV = (-1.0, 0.95, 25.2)
GovRig = vazio("VigiaRig", GOV)
cil("Vigia", 0.32, 0.12, (0, 0, 0), M["vermelho"], GovRig, eixo="y", seg=48)
cil("VigiaCubo", 0.07, 0.2, (0, 0, 0), M["acoEsc"], GovRig, eixo="y")
PESOS = []
for s in (-1, 1):
    b = caixa(f"VigiaBraco{s}", (0.36, 0.04, 0.04), (0, -0.1, 0), M["aco"], GovRig)
    p = esfera(f"VigiaPeso{s}", 0.07, (s * 0.12, -0.12, 0), M["amarelo"], GovRig)
    PESOS.append((p, s))
caixa("VigiaSuporte", (0.5, 0.3, 0.9), (GOV[0], GOV[1] + 0.2, GOV[2] - 0.6), M["acoEsc"])
for xx in (GOV[0] - 0.32, GOV[0] + 0.32):
    cil(f"CaboVigia{xx:.2f}", 0.014, GOV[2] + 0.6, (xx, GOV[1], (GOV[2] - 0.6) / 2), M["aco"], seg=8)
cil("PoliaTensora", 0.32, 0.12, (GOV[0], GOV[1], -0.6), M["acoEsc"], eixo="y")
# para-choques no fundo do poço
cil("ParaChoque", 0.22, 0.9, (0, 0, -0.75), M["amarelo"])
cil("ParaChoqueCP", 0.18, 0.7, (XW, 0, -0.85), M["amarelo"])

# faíscas
FAISCAS = [esfera(f"Faisca{i}", 0.025, (0, 0, -50), M["faisca"]) for i in range(24)]

# ---------------------------------------------------------------- Zé dentro da cabine
ZE = bpy.data.objects["Ze"]
ZEB = bpy.data.objects["ZeBracoRig"]
ZEB0 = ZEB.location.copy() - ZE.location  # braço relativo ao Zé (em coordenadas do pai)

# ---------------------------------------------------------------- cena de 1854 (x = 60)
OX = 60.0
caixa("OtisChao", (14, 10, 0.2), (OX, 0, -0.1), M["madeira"])
caixa("OtisCortina", (14, 0.2, 12), (OX, 3.2, 5), M["cortina"])
for s in (-1, 1):
    caixa(f"OtisPoste{s}", (0.3, 0.3, 8.4), (OX + 1.45 * s, 0, 4.2), M["madeira"])
    for k in range(26):
        caixa(f"OtisDente{s}_{k}", (0.08, 0.2, 0.08), (OX + 1.27 * s, 0, 0.5 + k * 0.28), M["aco"])
caixa("OtisViga", (3.4, 0.35, 0.35), (OX, 0, 8.4), M["madeira"])
cil("OtisRoldana", 0.25, 0.14, (OX, 0, 8.0), M["acoEsc"], eixo="y")
Plat = vazio("PlataformaRig", (OX, 0, 4.0))
caixa("PlatTabua", (2.5, 1.9, 0.14), (0, 0, 0), M["madeiraClara"], Plat)
for s in (-1, 1):
    caixa(f"PlatHaste{s}", (0.1, 0.1, 2.5), (s * 1.15, 0, 1.25), M["madeira"], Plat)
caixa("PlatTopo", (2.4, 0.14, 0.14), (0, 0, 2.5), M["madeira"], Plat)
caixa("PlatMola", (2.2, 0.06, 0.05), (0, 0, 2.38), M["aco"], Plat)
TRAVAS = []
for s in (-1, 1):
    TRAVAS.append((caixa(f"PlatTrava{s}", (0.16, 0.1, 0.08), (s * 1.05, 0, 2.38), M["aco"], Plat), s))
caixa("PlatCaixote1", (0.6, 0.6, 0.6), (-0.65, 0.3, 0.37), M["madeira"], Plat)
caixa("PlatCaixote2", (0.45, 0.45, 0.45), (-0.62, 0.3, 0.9), M["madeira"], Plat)
caixa("PlatBarril", (0.5, 0.5, 0.7), (0.65, 0.45, 0.42), M["madeira"], Plat)
CORDA_SUP = cil("CordaSup", 0.04, 1.0, (OX, 0, 8.0), M["corda"], seg=10, origem=1.0)
CORDA_INF = cil("CordaInf", 0.04, 1.0, (OX, 0, 6.5), M["corda"], seg=10, origem=-1.0)
FLASH2 = esfera("FlashCorda", 0.22, (OX, 0, -50), M["flash"])
# Otis = cópia do Zé com casaco preto, cartola e barba
OT = {}
mapa = {}
for nome in ["Ze", "ZeTronco", "ZePernaE", "ZePernaD", "ZeCabelo", "ZeCabeca", "ZeBracoRig", "ZeBracoE", "ZeBracoD"]:
    o = bpy.data.objects[nome]
    c = o.copy()
    if c.data:
        c.data = o.data.copy()
    col.objects.link(c)
    c.name = nome.replace("Ze", "Otis")
    mapa[o] = c
for o, c in mapa.items():
    if o.parent:
        c.parent = mapa[o.parent]
        c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
for nome in ("OtisTronco", "OtisBracoE", "OtisBracoD"):
    ob = bpy.data.objects[nome]
    ob.data.materials.clear()
    ob.data.materials.append(M["casaco"])
OTIS = bpy.data.objects["Otis"]
OTISB = bpy.data.objects["OtisBracoRig"]
cab = bpy.data.objects["OtisCabeca"]
cart = cil("OtisCartola", 0.15, 0.36, (0, 0, 0), M["casaco"], seg=24)
aba = cil("OtisAba", 0.24, 0.03, (0, 0, 0), M["casaco"], seg=24)
barba = esfera("OtisBarba", 0.13, (0, 0, 0), bpy.data.materials["Cabelo"] if "Cabelo" in bpy.data.materials else M["preto"])
for o, d in ((cart, (0, 0, 0.32)), (aba, (0, 0, 0.15)), (barba, (0, -0.1, -0.08))):
    o.parent = OTIS
    o.location = Vector((ZE.location.x, ZE.location.y, 0)) * 0 + Vector(d) + Vector((0, 0, 1.62 + 0.0))
barba.scale = (1.0, 0.6, 0.9)

# ---------------------------------------------------------------- câmera e luzes
cam_d = bpy.data.cameras.new("Camera")
cam = bpy.data.objects.new("Camera", cam_d)
col.objects.link(cam)
sc.camera = cam
cam_d.sensor_fit = "AUTO"
cam_d.clip_end = 300
for o in [o for o in bpy.data.objects if o.type == "LIGHT" and o.name != "LuzCabine"]:
    bpy.data.objects.remove(o)


def luz(nome, tipo, en, loc, cor=(1, 1, 1), tam=None, parent=None, rot=None):
    l = bpy.data.lights.new(nome, tipo)
    l.energy = en
    l.color = cor
    if tam and tipo == "AREA":
        l.size = tam
    o = bpy.data.objects.new(nome, l)
    col.objects.link(o)
    o.location = loc
    if rot:
        o.rotation_euler = rot
    if parent:
        o.parent = parent
    return o


luz("LuzCamera", "AREA", 140, (0.8, 0.6, 0.3), (1.0, 0.97, 0.92), 2.5, cam)
luz("LuzTopo", "AREA", 650, (0.4, -2.0, 27.0), (0.85, 0.9, 1.0), 3.0, rot=(math.radians(30), 0, 0))
luz("LuzMeio", "AREA", 380, (0.4, -2.4, 14.0), (0.85, 0.9, 1.0), 4.0, rot=(math.radians(80), 0, 0))
luz("LuzBaixo", "AREA", 320, (0.4, -2.4, 3.0), (0.85, 0.9, 1.0), 4.0, rot=(math.radians(80), 0, 0))
luz("LuzRua", "AREA", 2600, (0.4, -26, 6.0), (0.55, 0.65, 1.0), 12.0, rot=(math.radians(80), 0, 0))
luz("LuzOtis", "AREA", 3000, (OX - 3, -6, 9), (1.0, 0.85, 0.65), 6.0, rot=(math.radians(50), 0, math.radians(-25)))
luz("LuzOtis2", "AREA", 900, (OX + 4, -4, 3), (1.0, 0.9, 0.8), 4.0, rot=(math.radians(70), 0, math.radians(40)))

r = sc.render
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        r.engine = eng
        break
    except Exception:
        pass
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100
r.fps = FPS
sc.frame_start, sc.frame_end = 0, NF - 1
try:
    sc.eevee.taa_render_samples = 32
except Exception:
    pass
r.image_settings.file_format = "JPEG"
r.image_settings.quality = 92
r.filepath = "E:/remotion-temp/elevador_q/q"
try:
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = -0.3
except Exception:
    pass
result = {"ok": True, "NF": NF}
