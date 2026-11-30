"""Gera o pacote de prompts A6 do vídeo do Elixir Sulfanilamida.

Saídas nesta pasta: plan.json (formato a6-reference-plan-v1, para o checador da skill)
e prompts_flow.md (o pacote para colar no Flow).
"""
import json
from pathlib import Path

AQUI = Path(__file__).parent

STYLE = (
    "A6 Amber Noir two-dimensional illustrated storytelling, vertical 9:16. Every person is a stick-figure "
    "character with a compact matte-black perfectly round head joined to the body by a short black neck, two "
    "small cream-white round eyes and a compact cream line mouth, simplified black hands without fingers detail "
    "and thin black legs ending in simple black shoes, with a thin warm amber rim light along the silhouette. "
    "Angular flat illustrated shapes with restrained cel shading, warm amber lamp light and deep plum-purple "
    "shadows, layered full-color 1930s setting, cinematic suspense mood. Not glossy 3D, not photoreal people."
)

CAST = {
    "quimico": "an adult male chemist stick figure in a wrinkled beige lab coat over a dark vest, round gold "
               "wire-rimmed glasses on the black round head and a small wine-red bow tie",
    "mae": "an adult woman stick figure in a 1930s slate-blue dress with a white collar, a small black hair bun "
           "on the back of the black round head",
    "crianca": "a small child stick figure in cream striped pajamas with a dark red scarf wrapped around the neck",
    "fiscal": "an adult male inspector stick figure in a long charcoal-gray trench coat and a charcoal fedora hat "
              "on the black round head, holding a small brass flashlight",
    "balconista": "an adult male pharmacy clerk stick figure in a white short coat and a dark green bow tie",
}

FRASCO = ("a small amber-brown glass bottle with a cork stopper and a plain blank cream paper label with no "
          "writing, filled with pink raspberry-colored syrup")

CONSTRAINTS = ("No written words, letters, numbers or logos anywhere, labels stay blank. No extra limbs, no "
               "detached heads, no floating neck, no realistic human skin or faces, no blood, no injury, no "
               "bodies, no watermark, no captions.")

# id, tempo, fala, elenco, mundo, composição, restrições extras, movimento
CENAS = [
    ("c01-teste-do-sabor", "0–5 s", "Gancho: \"Esse xarope foi testado no sabor, na cor e no cheiro. Só ninguém testou se ele matava.\"",
     f"Only the chemist: {CAST['quimico']}. He sits at a wooden desk and holds up {FRASCO} toward the lamp with his right hand; his left hand holds a small silver spoon.",
     "A dim 1930s laboratory office at night: one green-shaded brass desk lamp casts a warm amber pool on the desk, glass flasks and stacked notebooks in the background fade into deep plum shadow.",
     "Medium close-up from slightly below, the chemist in the center-left, the glowing bottle in the upper right third catching the lamp light. Empty dark space at the top for a title added later.",
     "",
     "Static camera with a very slow push in. The chemist sniffs the bottle, tastes one drop from the spoon and gives a small satisfied nod. He does not speak; his mouth stays a small still line. Lamp light flickers softly."),
    ("c02-a-mistura", "5–14 s", "\"Estados Unidos, 1937. Uma empresa queria vender um remédio contra infecções, a sulfanilamida, em versão líquida. O químico dissolveu o pó num solvente adocicado e pôs sabor de framboesa.\"",
     f"Only the chemist: {CAST['quimico']}. He stands at a lab bench holding a small glass beaker of white powder above a round glass flask of clear liquid.",
     "A 1930s chemistry lab: wooden bench, brass Bunsen burner, glass flasks, a rack of test tubes and a small bottle of pink flavoring drops, amber light from a hanging lamp, plum shadows on tiled walls.",
     "Medium shot at bench height, chemist on the left in profile, the round flask in the center foreground, the pink drops bottle on the right.",
     "",
     "Static camera. The chemist pours the white powder into the clear liquid and swirls the flask, then adds a few pink drops; the liquid turns raspberry pink. Calm, focused, no speaking."),
    ("c03-o-solvente", "14–21 s", "\"Só que o problema estava no solvente. Era dietilenoglicol, um líquido usado como anticongelante. E ele é um veneno.\"",
     "No characters, only objects.",
     "The same 1930s lab bench at night: the round glass flask of raspberry-pink syrup stands next to a plain dented metal can without any label, with a simple embossed drawing of a car radiator and a snowflake on its side. Amber lamp light, deep plum shadows creeping in from the edges.",
     "Close-up insert at bench level, the metal can on the left, the pink flask on the right, shallow stage with dark background.",
     "",
     "Very slow push in toward the metal can. The lamp light flickers and dims slightly, and the plum shadows grow across the bench. Tense, quiet, no characters."),
    ("c04-a-farmacia", "21–26 s", "\"O xarope chegou a quinze estados.\"",
     f"Only the clerk: {CAST['balconista']}. He stands behind a wooden counter placing a row of bottles on a shelf.",
     f"A 1930s American pharmacy interior: tall dark wood shelves full of identical bottles, each {FRASCO}, a brass cash register, a large shop window showing a dusk street with a vintage delivery truck, amber interior light and plum dusk outside.",
     "Medium-wide shot from the customer side of the counter, the clerk in the center, the shelves behind him, the window on the right edge.",
     "",
     "Static camera. The clerk lines up the amber bottles on the shelf one by one; outside the window the old delivery truck drives past. No speaking."),
    ("c05a-a-colherada", "26–30 s", "\"Muitos pacientes eram crianças com dor de garganta.\"",
     f"Two characters: {CAST['mae']}, sitting on the edge of a bed, and {CAST['crianca']}, lying in bed under a quilt. The mother holds {FRASCO} in one hand and a spoon in the other.",
     "A small 1930s bedroom at night: an iron bed with a patchwork quilt, a bedside table with a small amber lamp, a window with thin curtains and a dark plum night outside.",
     "Medium shot from the foot of the bed, the mother on the left, the child propped on the pillow on the right, the lamp between them.",
     "",
     "Static camera. The mother gently gives the child a spoonful of the pink syrup; the child swallows and lies back on the pillow. Tender and quiet, no speaking."),
    ("c05b-a-cama-vazia", "30–33 s", "\"Mais de cem pessoas morreram.\"",
     "No characters.",
     f"The same small 1930s bedroom at night, now empty: the iron bed is neatly made with the patchwork quilt and no one in it, {FRASCO} stands alone on the bedside table under the small amber lamp, thin curtains, deep plum night.",
     "Wide shot from the doorway, the empty bed in the center, the lone bottle catching the lamp light.",
     "Show absence only: no person, no body, no silhouette in the bed.",
     "Static camera. The curtain moves slightly in a breeze and the lamp light slowly dims. Silent, sad, nobody appears."),
    ("c06-os-fiscais", "33–38 s", "\"Quase todos os fiscais do governo saíram atrás dos frascos, de porta em porta.\"",
     f"The inspector in front: {CAST['fiscal']}, standing at a front door; in the background two more inspectors in the same charcoal trench coats and fedoras walk along the street with flashlights.",
     "A 1930s small-town residential street at night: wooden houses with porches, a single street lamp casting an amber cone, wet pavement, deep plum sky.",
     "Medium-wide shot from the sidewalk, the main inspector on the right at a porch door, the street lamp on the left, the other inspectors small in the background.",
     "",
     "Static camera. The inspector knocks on the door; the door opens a little and a hand passes him an amber bottle, which he puts into a wooden crate. Flashlight beams sweep in the background. No speaking."),
    ("c07-a-multa", "38–48 s", "\"E aqui vem o absurdo: nenhuma lei exigia teste de segurança. A empresa só foi punida porque chamou o produto de \"elixir\", e elixir tinha que ter álcool.\"",
     "Only black simplified stick-figure hands, no full character.",
     f"A 1930s government office desk under an amber desk lamp: {FRASCO} lies on its side next to a brass magnifying glass, a stack of papers, a rubber stamp and an ink pad; dark plum wood-paneled wall behind.",
     "Top-down three-quarter close-up of the desk, the bottle in the center, magnifying glass over its blank label, the stamp on the right.",
     "",
     "Slow push in. A black stick-figure hand moves the magnifying glass over the blank label, then another hand presses the rubber stamp onto a paper, and a single small coin drops onto the desk and spins. No speaking."),
    ("c08-a-lei", "48–56 s", "\"Por isso, em 1938, saiu a lei que obriga todo remédio novo a provar que é seguro antes de ser vendido.\"",
     "Only black simplified stick-figure hands, no full character.",
     "A grand 1930s government hall at sunrise: tall windows let golden morning light in, a white domed building visible through the window, a heavy wooden desk with a large blank parchment document and a fountain pen.",
     "Medium close-up of the desk with the window and dome behind, the document in the center.",
     "Warmer and brighter than the other scenes: golden sunrise replaces the plum night.",
     "Slow push in. A black stick-figure hand signs the blank document with the fountain pen and presses a red wax seal onto it as sunlight grows brighter. No speaking."),
    ("c09-hoje", "56–62 s", "\"Manda para quem acha que remédio nasce pronto.\"",
     "Only black simplified stick-figure hands, no full character.",
     "A clean, bright modern laboratory: white bench, neat rows of test tubes, a clipboard with three drawn check marks and no writing, a modern amber medicine bottle with a white child-safety cap, soft warm light with gentle plum accents in the corners.",
     "Medium close-up of the bench, the clipboard on the left, the modern bottle in the center front.",
     "Check marks are simple drawn ticks, not letters.",
     "Slow pull back. A black stick-figure hand ticks the last check mark on the clipboard and sets the modern bottle down in the center. Calm, reassuring, no speaking."),
]


def main():
    imagens, md = [], []
    for cid, tempo, fala, elenco, mundo, comp, extra, mov in CENAS:
        restr = CONSTRAINTS + (" " + extra if extra else "")
        imagens.append({
            "id": cid,
            "purpose": "shot_first_frame",
            "reference_inputs": [{"source": "package", "asset_id": "apartment-style", "role": "style"}],
            "image_prompt": {"style": STYLE, "cast": elenco, "world": mundo,
                             "composition": comp, "constraints": restr},
            "motion_prompt": mov,
        })
        img = " ".join([STYLE, elenco, mundo, comp, restr])
        md.append(f"## {cid} · {tempo}\n\n**Fala:** {fala}\n\n**1) Imagem inicial (Flow → Imagem, 9:16, com a referência de estilo `apartment-style-example.png`):**\n\n```\n{img}\n```\n\n**2) Vídeo (Flow → Vídeo → Frames → Start = a imagem acima):**\n\n```\n{mov} Keep the same characters, clothes, colors and A6 amber and plum drawing style as the start frame. No text, no dialogue.\n```\n")
    plano = {"schema": "a6-reference-plan-v1",
             "status": "Elixir Sulfanilamida, roteiro aprovado em 29/11/2026; imagens ainda não geradas",
             "images": imagens}
    (AQUI / "plan.json").write_text(json.dumps(plano, ensure_ascii=False, indent=2), encoding="utf-8")
    cab = ("# Elixir Sulfanilamida · pacote de prompts A6 Amber Noir\n\n"
           "Roteiro e fontes: `roteiros/elixir_sulfanilamida.md`. Referência de estilo (só desenho e luz): "
           "`E:\\Downloads\\Videos\\ferramentas\\stickman-video-director\\skills\\directing-stickman-videos\\assets\\a6\\apartment-style-example.png`.\n\n"
           "Ordem: gerar a imagem inicial de cada cena, conferir o desenho e depois gerar o vídeo com ela no Start. "
           "Os bonecos não falam; narração, efeitos e legenda entram na montagem.\n\n")
    (AQUI / "prompts_flow.md").write_text(cab + "\n".join(md), encoding="utf-8")
    print(len(imagens), "cenas")


if __name__ == "__main__":
    main()
