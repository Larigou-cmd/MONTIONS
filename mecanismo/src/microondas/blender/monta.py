# Monta a cena do micro-ondas no Blender (rodar dentro do Blender com exec, a partir do microondas.blend
# que tem o Zé). Narração: tempo t (s) -> quadro f = round((t+0.3)*30).
# Áreas: laboratório 1945 (x=0), micro-ondas (x=20), moléculas (x=40), lasanha em cubos (x=60),
# prato visto de cima (x=80), Radarange (x=100).
import bpy, math, random, bmesh
from mathutils import Vector, Matrix

random.seed(11)
sc = bpy.context.scene
FPS = 30
DUR_T = 75.92
NF = round((DUR_T + 0.3) * FPS) + 30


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
    if m.users == 0:
        bpy.data.materials.remove(m)
for me in list(bpy.data.meshes):
    if me.users == 0:
        bpy.data.meshes.remove(me)
for c in list(bpy.data.curves):
    if c.users == 0:
        bpy.data.curves.remove(c)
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


def mat_objcor(nome, forca):
    """Material que usa a cor do objeto (obj.color) na base e na emissão."""
    m = bpy.data.materials.get(nome) or bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    b = bsdf(m)
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    nt.links.new(oi.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(oi.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = forca
    b.inputs["Roughness"].default_value = 0.45
    return m


M = {
    "chao": mat("MO_Chao", (0.08, 0.07, 0.06), 0.0, 0.8),
    "parede": mat("MO_Parede", (0.22, 0.2, 0.17), 0.0, 0.9),
    "paredeCoz": mat("MO_ParedeCozinha", (0.05, 0.06, 0.08), 0.0, 0.8),
    "bancada": mat("MO_Bancada", (0.12, 0.12, 0.13), 0.1, 0.35),
    "madeira": bpy.data.materials["Madeira"],
    "verdeMilitar": mat("MO_VerdeMilitar", (0.16, 0.2, 0.14), 0.4, 0.55),
    "cinza": mat("MO_Cinza", (0.5, 0.52, 0.55), 0.85, 0.35),
    "cinzaEsc": mat("MO_CinzaEsc", (0.1, 0.11, 0.12), 0.7, 0.45),
    "cobre": mat("MO_Cobre", (0.95, 0.45, 0.22), 1.0, 0.28),
    "ima": mat("MO_Ima", (0.25, 0.25, 0.28), 0.6, 0.5),
    "tela": mat("MO_Tela", (0.1, 0.6, 0.2), 0, 0.3, (0.2, 1.0, 0.35), 3.0),
    "nucleo": mat("MO_Nucleo", (1, 0.4, 0.1), 0, 0.4, (1.0, 0.42, 0.08), 0.0),
    "onda": mat("MO_Onda", (0.2, 0.8, 1.0), 0, 0.4, (0.25, 0.85, 1.0), 0.0),
    "anel": mat("MO_Anel", (1.0, 0.55, 0.15), 0, 0.4, (1.0, 0.55, 0.15), 0.0),
    "jaleco": mat("MO_Jaleco", (0.88, 0.88, 0.85), 0.0, 0.7),
    "chocolate": mat("MO_Chocolate", (0.05, 0.02, 0.008), 0.0, 0.75),
    "papel": mat("MO_Papel", (0.75, 0.08, 0.06), 0.0, 0.5),
    "mancha": mat("MO_Mancha", (0.18, 0.08, 0.03), 0.0, 0.25),
    "carcaca": mat("MO_Carcaca", (0.78, 0.79, 0.8), 0.6, 0.3),
    "cavidade": mat("MO_Cavidade", (0.62, 0.62, 0.6), 0.7, 0.4),
    "porta": mat("MO_Porta", (0.02, 0.02, 0.025), 0.2, 0.1, (1.0, 0.75, 0.35), 0.0),
    "painel": mat("MO_Painel", (0.03, 0.03, 0.035), 0.3, 0.3),
    "visor": mat("MO_Visor", (0.1, 0.9, 0.4), 0, 0.3, (0.2, 1.0, 0.45), 4.0),
    "botao": mat("MO_Botao", (0.25, 0.26, 0.28), 0.2, 0.4),
    "vidro": mat("MO_Vidro", (0.65, 0.75, 0.75), 0.0, 0.05),
    "louca": mat("MO_Louca", (0.92, 0.9, 0.86), 0.0, 0.3),
    "massa": mat("MO_Massa", (0.95, 0.72, 0.3), 0.0, 0.55),
    "molho": mat("MO_Molho", (0.6, 0.08, 0.03), 0.0, 0.4),
    "queijo": mat("MO_Queijo", (1.0, 0.78, 0.35), 0.0, 0.35),
    "O": mat("MO_Oxigenio", (0.85, 0.08, 0.06), 0.0, 0.25),
    "H": mat("MO_Hidrogenio", (0.95, 0.95, 0.97), 0.0, 0.25),
    "fundoMol": mat("MO_FundoMol", (0.2, 0.08, 0.03), 0, 0.8, (1.0, 0.3, 0.05), 0.0),
    "brasa": mat("MO_Brasa", (1, 0.5, 0.1), 0, 0.5, (1.0, 0.45, 0.08), 6.0),
    "branco": mat("MO_BrancoLuz", (1, 1, 1), 0, 0.5, (1, 1, 1), 5.0),
    "amarelo": mat("MO_Amarelo", (1.0, 0.8, 0.05), 0.1, 0.4, (1.0, 0.8, 0.05), 1.5),
    "pisoCav": mat("MO_PisoCav", (0.06, 0.06, 0.07), 0.6, 0.4),
    "quente": mat("MO_Quente", (1, 0.1, 0.05), 0, 0.5, (1.0, 0.12, 0.04), 0.0),
    "frio": mat("MO_Frio", (0.1, 0.3, 1.0), 0, 0.5, (0.1, 0.35, 1.0), 0.0),
    "radarange": mat("MO_Radarange", (0.42, 0.44, 0.45), 0.75, 0.4),
    "celula": mat_objcor("MO_Celula", 0.55),
}


def novo(nome, mesh_fn, loc=(0, 0, 0), m=None, parent=None, liso=False):
    bm = bmesh.new()
    mesh_fn(bm)
    me = bpy.data.meshes.new(nome)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nome, me)
    col.objects.link(o)
    if parent:
        o.parent = parent
    o.location = loc
    if m:
        me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = liso
    return o


def caixa(nome, tam, loc, m=None, parent=None):
    sx, sy, sz = tam

    def fn(bm):
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)

    return novo(nome, fn, loc, m, parent)


def cil(nome, r, prof, loc, m=None, parent=None, eixo="z", seg=32, r2=None, liso=True):
    def fn(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=prof)
        if eixo == "y":
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
        elif eixo == "x":
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))

    return novo(nome, fn, loc, m, parent, liso)


def esfera(nome, r, loc, m=None, parent=None, sub=2):
    def fn(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)

    return novo(nome, fn, loc, m, parent, True)


def toro(nome, R, r, loc, m, parent=None, eixo="y"):
    def fn(bm):
        segs, anel = 48, 8
        rings = []
        for i in range(segs):
            a = 2 * math.pi * i / segs
            c = Vector((R * math.cos(a), 0, R * math.sin(a)))
            n = c.normalized()
            ring = [bm.verts.new(c + n * (r * math.cos(2 * math.pi * j / anel)) + Vector((0, r * math.sin(2 * math.pi * j / anel), 0))) for j in range(anel)]
            rings.append(ring)
        for i in range(segs):
            for j in range(anel):
                bm.faces.new((rings[i][j], rings[i][(j + 1) % anel], rings[(i + 1) % segs][(j + 1) % anel], rings[(i + 1) % segs][j]))
        if eixo == "z":
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))

    return novo(nome, fn, loc, m, parent, True)


def senoide(nome, comp, amp, ciclos, r, m, parent=None):
    """Tubo fino em forma de onda, ao longo do eixo x local, centrado na origem."""
    def fn(bm):
        n, anel = 80, 6
        rings = []
        for i in range(n + 1):
            u = i / n
            x = (u - 0.5) * comp
            env = math.sin(math.pi * u)  # pacote: some nas pontas
            z = amp * env * math.sin(2 * math.pi * ciclos * u)
            rings.append([bm.verts.new((x, r * math.cos(2 * math.pi * j / anel), z + r * math.sin(2 * math.pi * j / anel))) for j in range(anel)])
        for i in range(n):
            for j in range(anel):
                bm.faces.new((rings[i][j], rings[i][(j + 1) % anel], rings[i + 1][(j + 1) % anel], rings[i + 1][j]))

    return novo(nome, fn, (0, 0, 0), m, parent, True)


def vazio(nome, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(nome, None)
    col.objects.link(o)
    if parent:
        o.parent = parent
    o.location = loc
    return o


def magnetron(pref, loc, esc, parent=None):
    """Magnetron: ânodo de cobre, aletas, ímãs em cima e embaixo, antena com cúpula."""
    rig = vazio(pref + "Rig", loc, parent)
    rig.scale = (esc, esc, esc)
    cil(pref + "Anodo", 0.035, 0.07, (0, 0, 0), M["cobre"], rig, seg=32)
    cil(pref + "Nucleo", 0.02, 0.072, (0, -0.02, 0), M["nucleo"], rig, seg=24)
    for k in range(7):
        caixa(f"{pref}Aleta{k}", (0.11, 0.11, 0.003), (0, 0, -0.03 + k * 0.01), M["cinza"], rig)
    for s in (-1, 1):
        cil(f"{pref}Ima{s}", 0.05, 0.022, (0, 0, s * 0.05), M["ima"], rig, seg=32)
    cil(pref + "Antena", 0.012, 0.04, (0, 0, 0.08), M["cinza"], rig, seg=16)
    esfera(pref + "Cupula", 0.016, (0, 0, 0.1), M["cinzaEsc"], rig)
    return rig


# ---------------------------------------------------------------- 1) laboratório de 1945 (x = 0)
caixa("LabChao", (14, 10, 0.1), (0, 1, -0.05), M["chao"])
caixa("LabParede", (14, 0.2, 6), (0, 3.2, 3), M["parede"])
for k in range(5):
    caixa(f"LabRodape{k}", (14, 0.05, 0.08), (0, 3.08, 0.6 + 1.1 * k), M["madeira"])
# console de radar
caixa("Console", (1.1, 0.7, 1.75), (-1.35, 1.6, 0.875), M["verdeMilitar"])
cil("ConsoleTela", 0.22, 0.03, (-1.35, 1.24, 1.3), M["tela"], eixo="y", seg=40)
for i in range(3):
    for j in range(2):
        cil(f"ConsoleDial{i}{j}", 0.05, 0.03, (-1.65 + 0.3 * i, 1.24, 0.75 - 0.22 * j), M["cinza"], eixo="y", seg=24)
DishRig = vazio("AntenaRig", (-1.35, 1.6, 1.75))
cil("AntenaMastro", 0.03, 0.5, (0, 0, 0.25), M["cinza"], DishRig, seg=12)


def prato_fn(bm):
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=12, radius=0.35)
    for v in list(bm.verts):
        if v.co.y > 0.02:
            bm.verts.remove(v)
    bmesh.ops.scale(bm, vec=(1, 0.45, 1), verts=bm.verts)


dish = novo("AntenaPrato", prato_fn, (0, 0.05, 0.62), M["cinza"], DishRig, True)
dish.rotation_euler = (math.radians(-20), 0, 0)
# bancada com o magnetron grande
caixa("BancadaTampo", (1.5, 0.75, 0.06), (1.0, 0.85, 0.9), M["madeira"])
for sx in (-1, 1):
    for sy in (-1, 1):
        caixa(f"BancadaPe{sx}{sy}", (0.06, 0.06, 0.87), (1.0 + 0.68 * sx, 0.85 + 0.32 * sy, 0.435), M["madeira"])
MAG1 = magnetron("Mag1", (1.0, 0.85, 1.12), 2.4)
cil("Mag1Cabo", 0.015, 0.9, (1.45, 0.95, 0.95), M["cinzaEsc"], eixo="x", seg=8)
caixa("FonteAlta", (0.5, 0.4, 0.45), (1.55, 1.0, 1.155), M["verdeMilitar"])
cil("FonteLampada", 0.035, 0.03, (1.4, 0.79, 1.25), M["nucleo"], eixo="y", seg=16)
ANEIS = [toro(f"Anel{i}", 1.0, 0.012, (1.0, 0.85, 1.12), M["anel"], eixo="y") for i in range(4)]
for a in ANEIS:
    a.scale = (0, 0, 0)
luz_mag = bpy.data.lights.new("LuzMag", "POINT")
luz_mag.color = (1.0, 0.5, 0.15)
luz_mag.energy = 0
lm = bpy.data.objects.new("LuzMag", luz_mag)
col.objects.link(lm)
lm.location = (1.0, 0.6, 1.15)

# Zé vira Percy: jaleco branco, bolso e chocolate
ZE = bpy.data.objects["Ze"]
for n in ("ZeTronco", "ZeBracoE", "ZeBracoD"):
    ob = bpy.data.objects[n]
    ob.data.materials.clear()
    ob.data.materials.append(M["jaleco"])
caixa("JalecoSaia", (0.44, 0.28, 0.34), (0, 0, 0.66), M["jaleco"], ZE)
caixa("JalecoGola", (0.2, 0.02, 0.16), (0, -0.135, 1.34), M["papel"], ZE).scale = (1, 1, 1)
bpy.data.objects["JalecoGola"].data.materials[0] = M["cinzaEsc"]
caixa("Bolso", (0.13, 0.012, 0.1), (0.1, -0.142, 1.13), M["jaleco"], ZE)
ChocRig = vazio("ChocolateRig", (0.1, -0.137, 1.12), ZE)
caixa("Chocolate", (0.075, 0.016, 0.13), (0, 0, 0.065), M["chocolate"], ChocRig)
caixa("ChocolatePapel", (0.078, 0.018, 0.06), (0, 0, 0.03), M["papel"], ChocRig)
for i in range(4):
    caixa(f"ChocQuadro{i}", (0.03, 0.004, 0.025), (-0.018 + 0.036 * (i % 2), -0.009, 0.085 + 0.032 * (i // 2)), M["chocolate"], ChocRig)
MANCHA = caixa("Mancha", (0.1, 0.004, 0.14), (0.1, -0.15, 1.04), M["mancha"], ZE)
MANCHA.scale = (0, 0, 0)
PINGOS = [esfera(f"Pingo{i}", 0.012, (0.07 + 0.03 * i, -0.152, 1.08), M["chocolate"], ZE) for i in range(3)]
for p in PINGOS:
    p.scale = (0, 0, 0)

# ---------------------------------------------------------------- 2) micro-ondas de hoje (x = 20)
caixa("CozChao", (10, 8, 0.1), (20, 1, -0.05), M["chao"])
caixa("CozParede", (10, 0.2, 5), (20, 1.0, 2.5), M["paredeCoz"])
caixa("CozBancada", (3.0, 0.9, 0.9), (20, 0.45, 0.45), M["bancada"])
MW = vazio("MicroRig", (20, 0.3, 0.9))
WX, WY, WZ = 0.26, 0.2, 0.31  # meia largura, meia profundidade, altura
# cavidade (fica)
caixa("CavPiso", (0.34, 0.36, 0.01), (-0.07, 0, 0.02), M["cavidade"], MW)
caixa("CavFundo", (0.34, 0.01, 0.24), (-0.07, 0.18, 0.14), M["cavidade"], MW)
caixa("CavEsq", (0.01, 0.36, 0.24), (-0.24, 0, 0.14), M["cavidade"], MW)
caixa("CavSepara", (0.01, 0.36, 0.24), (0.1, 0, 0.14), M["cavidade"], MW)
caixa("CavFuro", (0.003, 0.06, 0.04), (0.094, 0, 0.21), M["cinzaEsc"], MW)
caixa("Base", (0.52, 0.4, 0.02), (0, 0, 0.01), M["carcaca"], MW)
for sx in (-1, 1):
    for sy in (-1, 1):
        cil(f"Pezinho{sx}{sy}", 0.015, 0.01, (0.22 * sx, 0.16 * sy, -0.003), M["painel"], MW, seg=12)
# compartimento: magnetron, guia de ondas, transformador, ventoinha
MAG2 = magnetron("Mag2", (0.18, -0.02, 0.15), 0.85, MW)
caixa("Guia", (0.09, 0.07, 0.045), (0.145, -0.0, 0.215), M["cinza"], MW)
caixa("Transformador", (0.1, 0.1, 0.09), (0.18, 0.12, 0.065), M["cinzaEsc"], MW)
for k in range(5):
    caixa(f"TrafoBobina{k}", (0.104, 0.104, 0.008), (0.18, 0.12, 0.03 + 0.017 * k), M["cobre"], MW)
VENT = vazio("VentoinhaRig", (0.18, -0.15, 0.14), MW)
for i in range(4):
    p = caixa(f"Pa{i}", (0.07, 0.004, 0.02), (0, 0, 0), M["cinzaEsc"], VENT)
    p.rotation_euler = (0, i * math.pi / 4, 0)
cil("VentoinhaCubo", 0.012, 0.02, (0, 0, 0), M["cinza"], VENT, eixo="y", seg=12)
# prato giratório e lasanha
PRATO = vazio("PratoRig", (-0.07, 0, 0.03), MW)
cil("PratoVidro", 0.145, 0.006, (0, 0, 0), M["vidro"], PRATO, seg=48)
caixa("Travessa", (0.17, 0.12, 0.035), (0, 0, 0.02), M["louca"], PRATO)
caixa("LasanhaMolho", (0.155, 0.105, 0.012), (0, 0, 0.04), M["molho"], PRATO)
caixa("LasanhaQueijo", (0.14, 0.09, 0.006), (0, 0, 0.047), M["queijo"], PRATO)
# carcaça (some em "aqui atrás")
CASCA = {
    "CascaTopo": caixa("CascaTopo", (0.52, 0.4, 0.012), (0, 0, WZ - 0.006), M["carcaca"], MW),
    "CascaDir": caixa("CascaDir", (0.012, 0.4, 0.3), (WX - 0.006, 0, 0.16), M["carcaca"], MW),
    "CascaEsq": caixa("CascaEsq", (0.012, 0.4, 0.3), (-WX + 0.006, 0, 0.16), M["carcaca"], MW),
    "CavTeto": caixa("CavTeto", (0.34, 0.36, 0.01), (-0.07, 0, 0.26), M["cavidade"], MW),
}
PortaRig = vazio("PortaRig", (-0.26, -0.2, 0.0), MW)  # dobradiça na esquerda
caixa("PortaMoldura", (0.36, 0.02, 0.3), (0.18, -0.01, 0.16), M["painel"], PortaRig)
caixa("PortaVidro", (0.27, 0.004, 0.2), (0.17, -0.021, 0.165), M["porta"], PortaRig)
caixa("PortaPuxador", (0.012, 0.025, 0.2), (0.33, -0.03, 0.16), M["carcaca"], PortaRig)
PainelRig = vazio("PainelRig", (0.18, -0.2, 0.16), MW)
caixa("Painel", (0.16, 0.02, 0.3), (0, -0.01, 0), M["painel"], PainelRig)
caixa("Visor", (0.11, 0.004, 0.035), (0, -0.021, 0.1), M["visor"], PainelRig)
for i in range(3):
    for j in range(3):
        caixa(f"Botao{i}{j}", (0.03, 0.006, 0.02), (-0.04 + 0.04 * i, -0.022, 0.03 - 0.035 * j), M["botao"], PainelRig)
cil("Botao Giro", 0.028, 0.02, (0, -0.03, -0.1), M["carcaca"], PainelRig, eixo="y", seg=24)
luz_cav = bpy.data.lights.new("LuzCavidade", "POINT")
luz_cav.color = (1.0, 0.82, 0.5)
luz_cav.energy = 0
lcav = bpy.data.objects.new("LuzCavidade", luz_cav)
col.objects.link(lcav)
lcav.parent = MW
lcav.location = (-0.07, -0.05, 0.22)
# pacotes de onda
ONDAS = []
for i in range(14):
    o = senoide(f"Onda{i}", 0.09, 0.014, 2.5, 0.0028, M["onda"])
    o.scale = (0, 0, 0)
    ONDAS.append(o)

# ---------------------------------------------------------------- 3) moléculas de água (x = 40)
caixa("MolFundo", (12, 0.1, 14), (40, 3.0, 3.0), M["fundoMol"])
MOLS = []
for i in range(5):
    for j in range(7):
        rig = vazio(f"Mol{i}_{j}", (40 - 1.8 + 0.9 * i + random.uniform(-0.12, 0.12), random.uniform(-0.3, 0.6), 0.3 + 0.9 * j + random.uniform(-0.12, 0.12)))
        esfera(f"MolO{i}_{j}", 0.27, (0, 0, 0), M["O"], rig)
        for s in (-1, 1):
            a = math.radians(52.25) * s
            esfera(f"MolH{i}_{j}_{s}", 0.17, (0.32 * math.sin(a), -0.04, -0.32 * math.cos(a)), M["H"], rig)
        MOLS.append(rig)
CALOR = [esfera(f"Calor{i}", 0.05, (40, 0, -5), M["brasa"], sub=1) for i in range(30)]
ONDA_MOL = senoide("OndaGrande", 4.2, 0.35, 3.0, 0.03, M["onda"])
ONDA_MOL.scale = (0, 0, 0)

# ---------------------------------------------------------------- 4) lasanha em cubos (x = 60)
caixa("LasMesa", (6, 5, 0.1), (60, 1.5, -0.05), M["madeira"])
caixa("LasTravessa", (1.36, 0.96, 0.04), (60, 0, 0.02), M["louca"])
NX, NY, NZ, CEL = 12, 8, 5, 0.1
CELS = {}
for ix in range(NX):
    for iy in range(NY):
        for iz in range(NZ):
            o = caixa(f"Cel{ix}_{iy}_{iz}", (CEL * 0.97,) * 3, (60 + (ix - (NX - 1) / 2) * CEL, (iy - (NY - 1) / 2) * CEL, 0.04 + CEL / 2 + iz * CEL), M["celula"])
            CELS[(ix, iy, iz)] = o
FrenteRig = vazio("FrenteRig", (60, 0, 0))
for (ix, iy, iz), o in CELS.items():
    if iy < NY // 2:
        o.parent = FrenteRig
        o.location = o.location - FrenteRig.location
BOLHAS = [esfera(f"Bolha{i}", 0.02, (60, 0, -5), M["molho"], sub=1) for i in range(18)]
REGUA = caixa("Regua2cm", (0.1, 0.006, 0.012), (60 - 0.55, -0.02, 0.6), M["branco"])
REGUA.scale = (0, 0, 0)
ONDAS_LAS = []
for i in range(8):
    o = senoide(f"OndaLas{i}", 0.4, 0.05, 2.5, 0.01, M["onda"])
    o.scale = (0, 0, 0)
    ONDAS_LAS.append(o)

# ---------------------------------------------------------------- 5) prato visto de cima (x = 80)
caixa("TopoPiso", (1.2, 1.2, 0.02), (80, 0, -0.01), M["pisoCav"])
for s in (-1, 1):
    caixa(f"TopoParedeX{s}", (0.03, 1.2, 0.2), (80 + 0.6 * s, 0, 0.1), M["cavidade"])
    caixa(f"TopoParedeY{s}", (1.2, 0.03, 0.2), (80, 0.6 * s, 0.1), M["cavidade"])
MANCHAS = []
for i in range(5):
    for j in range(5):
        quente = (i + j) % 2 == 0
        o = cil(f"Ponto{i}{j}", 0.085, 0.004, (80 - 0.44 + 0.22 * i, -0.44 + 0.22 * j, 0.004), M["quente"] if quente else M["frio"], seg=32)
        o.scale = (0, 0, 0)
        MANCHAS.append((o, quente))
PRATO2 = vazio("Prato2Rig", (80, 0, 0.02))
cil("Prato2Vidro", 0.47, 0.012, (0, 0, 0), M["vidro"], PRATO2, seg=64)
TILES = []
for anel, (r, n) in enumerate(((0.0, 1), (0.13, 8), (0.26, 14), (0.38, 20))):
    for k in range(n):
        a = 2 * math.pi * (k + 0.5 * anel) / n
        o = caixa(f"Pedaco{anel}_{k}", (0.075, 0.075, 0.04), (r * math.cos(a), r * math.sin(a), 0.03), M["celula"], PRATO2)
        o.rotation_euler = (0, 0, a)
        TILES.append(o)

# ---------------------------------------------------------------- 6) Radarange de 1947 (x = 100)
caixa("RadChao", (10, 8, 0.1), (100, 1, -0.05), M["chao"])
caixa("RadParede", (10, 0.2, 6), (100, 2.2, 3), M["parede"])
RadRig = vazio("RadarangeRig", (99.75, 0.6, 0))
caixa("RadCorpo", (0.7, 0.65, 1.8), (0, 0, 0.9), M["radarange"], RadRig)
caixa("RadPorta", (0.5, 0.03, 0.42), (0, -0.335, 1.3), M["cinzaEsc"], RadRig)
caixa("RadPuxador", (0.06, 0.05, 0.03), (0.2, -0.36, 1.3), M["cinza"], RadRig)
caixa("RadPlaca", (0.36, 0.01, 0.08), (0, -0.33, 1.62), M["papel"], RadRig)
for i in range(3):
    cil(f"RadDial{i}", 0.035, 0.03, (-0.15 + 0.15 * i, -0.34, 0.95), M["cinza"], RadRig, eixo="y", seg=20)
caixa("RadGrade", (0.5, 0.01, 0.5), (0, -0.33, 0.45), M["cinzaEsc"], RadRig)
for s in (-1, 1):
    cil(f"RadCano{s}", 0.025, 1.6, (0.38 * s, 0.15, 0.85), M["cobre"], RadRig, seg=12)
caixa("RadTopo", (0.74, 0.69, 0.04), (0, 0, 1.82), M["cinza"], RadRig)
caixa("ReguaAltura", (0.03, 0.03, 1.82), (99.2, 0.3, 0.91), M["amarelo"])
for k in range(10):
    caixa(f"ReguaTraco{k}", (0.08, 0.032, 0.012), (99.2, 0.3, 0.2 * k), M["amarelo"])
caixa("ReguaTopo", (0.16, 0.034, 0.02), (99.2, 0.3, 1.82), M["amarelo"])

# ---------------------------------------------------------------- câmera e luzes
cam_d = bpy.data.cameras.new("Camera")
cam = bpy.data.objects.new("Camera", cam_d)
col.objects.link(cam)
sc.camera = cam
cam_d.sensor_fit = "AUTO"
cam_d.clip_start = 0.01
cam_d.clip_end = 200


def luz(nome, tipo, en, loc, cor=(1, 1, 1), tam=None, parent=None, rot=None):
    l = bpy.data.lights.new(nome, tipo)
    l.energy = en
    l.color = cor
    if tam and tipo == "AREA":
        l.size = tam
    o = bpy.data.objects.new(nome, l)
    col.objects.link(o)
    if parent:
        o.parent = parent
    o.location = loc
    if rot:
        o.rotation_euler = rot
    return o


luz("LuzCamera", "AREA", 8, (0.3, 0.3, 0.2), (1.0, 0.97, 0.92), 1.0, cam)
luz("LabChave", "AREA", 900, (-1.5, -3.5, 4.0), (1.0, 0.88, 0.7), 4.0, rot=(math.radians(50), 0, math.radians(-20)))
luz("LabRecorte", "AREA", 300, (2.5, 2.5, 3.0), (0.8, 0.85, 1.0), 2.0, rot=(math.radians(-50), 0, math.radians(140)))
luz("CozChave", "AREA", 120, (19.4, -1.4, 2.0), (0.9, 0.93, 1.0), 2.0, rot=(math.radians(55), 0, math.radians(-15)))
luz("CozRecorte", "AREA", 80, (21.2, 0.9, 1.8), (1.0, 0.7, 0.45), 1.0, rot=(math.radians(-40), 0, math.radians(130)))
luz("MolLuz", "AREA", 1500, (40, -6, 6), (1, 0.95, 0.9), 6.0, rot=(math.radians(55), 0, 0))
luz("LasChave", "AREA", 350, (59.0, -2.5, 2.5), (1, 0.95, 0.9), 2.5, rot=(math.radians(55), 0, math.radians(-20)))
luz("LasRecorte", "AREA", 150, (61.5, 1.5, 2.0), (0.8, 0.85, 1.0), 1.5, rot=(math.radians(-45), 0, math.radians(140)))
luz("TopoLuz", "AREA", 160, (80, -0.3, 2.2), (1, 0.95, 0.9), 1.5)
luz("RadChave", "AREA", 1000, (98.5, -3.0, 3.5), (1.0, 0.88, 0.7), 4.0, rot=(math.radians(55), 0, math.radians(-25)))
luz("RadRecorte", "AREA", 300, (101.5, 1.5, 3.0), (0.8, 0.85, 1.0), 2.0, rot=(math.radians(-50), 0, math.radians(140)))

w = sc.world or bpy.data.worlds.new("Mundo")
sc.world = w
w.use_nodes = True
bg = [n for n in w.node_tree.nodes if n.type == "BACKGROUND"][0]
bg.inputs[0].default_value = (0.01, 0.01, 0.013, 1)
bg.inputs[1].default_value = 1.0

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
r.filepath = "E:/remotion-temp/microondas_q/q"
try:
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = -0.3
except Exception:
    pass
result = {"ok": True, "NF": NF, "objs": len(bpy.data.objects)}
