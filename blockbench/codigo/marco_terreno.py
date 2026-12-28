"""O Marco do SubMundo: o item que marca terrenos, no lugar da pá de ouro. Uso: python marco_terreno.py [foto.png]

Escreve o modelo, a textura, a ligação do item e o projeto do Blockbench. 16 unidades = 1 bloco, 1 pixel por unidade, frente no
norte. A haste é uma raiz; no aro de ouro, a bússola do agrimensor, mora um olho de ametista.
"""
import base64
import io
import json
import sys
import uuid
from pathlib import Path

import numpy as np
from PIL import Image

PACOTE = Path(__file__).resolve().parents[2]
SAIDA = PACOTE / "assets" / "survival"
NOME = "marco_terreno"
LUGAR = {"raiz": (0, 0), "cobre": (1, 0), "ouro": (2, 0), "gema": (3, 0), "pano": (0, 1), "pupila": (1, 1), "ferro": (2, 1), "luz": (3, 1), "couro": (0, 2)}


def h(*cores):
    return np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in cores], float)


COR = {
    "raiz": h("#1c1216", "#2a1b1f", "#3b272a", "#4f3634", "#654640"), "cobre": h("#1f4a44", "#2f6b60", "#46907f", "#63b39c", "#92d6bd"),
    "ouro": h("#6e4312", "#a26a1a", "#d19a2e", "#f0c552", "#ffe894"), "gema": h("#3a1360", "#5f2296", "#8a3cc8", "#b566ec", "#dca0ff", "#fbe6ff"),
    "pano": h("#2a0d38", "#43155a", "#5f2080", "#7e34a4", "#d8a83c"), "pupila": h("#08040c", "#12081a"),
    "ferro": h("#3a3a44", "#565864", "#7c808c", "#a9aeb8", "#dde2e8"), "luz": h("#c47cff", "#e2b4ff", "#fbeaff", "#ffffff"), "couro": h("#2b1b14", "#432b1e", "#5d3e2a", "#7a553a"),
}


def textura():
    s, y, x = np.random.default_rng(27), *np.mgrid[0:16, 0:16]
    r = lambda k=0.4: s.normal(0, k, (16, 16))
    veio = np.repeat(s.normal(0, 0.9, (1, 16)), 16, 0) + r(0.35)
    v = {
        "raiz": 1.9 + veio - (np.abs(x - 7.5) > 6) * 0.6, "cobre": 2.3 + np.kron(s.normal(0, 0.8, (8, 8)), np.ones((2, 2))) - y * 0.05,
        "ouro": 2.9 - y * 0.14 + r(0.3) + (x % 7 == 1) * 0.8, "gema": 2.1 + ((x + y) % 5 == 0) * 1.0 - ((x == 0) | (y == 0) | (x == 4) | (y == 4)) * 1.4 + r(0.25),
        "pano": np.where((x == 0) | (y >= 14), 4, 1.7 + (x % 4 == 1) * 0.8 - y * 0.06 + r(0.3)), "pupila": 0.4 + r(0.3), "ferro": 2.2 - np.abs(x - 7.5) * 0.12 + r(0.4) + (x == 5) * 1.2,
        "luz": 1.6 + r(0.6), "couro": 1.4 + ((x + y) % 4 < 2) * 1.0 + r(0.25),
    }
    img = np.zeros((64, 64, 3))
    for nome, (cx, cy) in LUGAR.items():
        p = COR[nome]
        img[cy * 16:cy * 16 + 16, cx * 16:cx * 16 + 16] = p[np.clip(np.round(v[nome]).astype(int), 0, len(p) - 1)]
    return img


class Peca:
    def __init__(self):
        self.elementos = []

    def cubo(self, nome, mat, centro, tam, giro=None, brilho=0):
        """giro = (eixo, graus, ponto)."""
        c, t = np.array(centro, float), np.array(tam, float)
        u, v = (q * 4 for q in LUGAR[mat])

        def uv(l, a):
            return [u, v, round(u + min(max(round(l), 1), 16) / 4, 3), round(v + min(max(round(a), 1), 16) / 4, 3)]

        faces = {f: {"uv": uv(t[0] if f in ("north", "south") else t[2], t[1]), "texture": "#0"} for f in ("north", "east", "south", "west")}
        faces |= {f: {"uv": uv(t[0], t[2]), "texture": "#0"} for f in ("up", "down")}
        e = {"name": nome, "from": [round(q, 3) for q in c - t / 2], "to": [round(q, 3) for q in c + t / 2]}
        if giro:
            e["rotation"] = {"angle": giro[1], "axis": giro[0], "origin": [round(q, 3) for q in giro[2]]}
        if brilho:
            e["light_emission"] = brilho
        self.elementos.append(e | {"faces": faces})

    def roda(self, nome, mat, y, alto, largo, brilho=0, base=0.0):
        """Um cilindro de oito lados: dois cubos cruzados."""
        for g in (0, 45):
            self.cubo(f"{nome}_{g}", mat, (8, y, 8), (largo, alto, largo - 0.02 * (g > 0)), ("y", g + base, (8, y, 8)), brilho)

    def haste(self):
        self.roda("ponta_fina", "ferro", -14.2, 2.2, 0.7)
        self.roda("ponta", "ferro", -12, 2.4, 1.4)
        self.roda("ponta_larga", "ferro", -10, 1.8, 2.1)
        self.roda("anel_baixo", "cobre", -8.6, 1.2, 2.9)
        for n, (y, alto, largo, graus, dx, dz) in enumerate(((-5.2, 6, 1.9, 8, 0.12, 0), (0, 5, 1.75, 30, -0.1, 0.1), (5, 6, 1.7, 14, 0, 0), (10.4, 6, 1.85, 38, 0.1, -0.1))):
            self.cubo(f"raiz_{n}", "raiz", (8 + dx, y, 8 + dz), (largo, alto, largo), ("y", graus, (8, y, 8)))
        # uma raiz mais fina que sobe enrolada, com pontos de luz
        for n in range(11):
            a, y = n * 0.95, -6.4 + n * 1.75
            px, pz = 8 + 1.15 * np.cos(a), 8 + 1.15 * np.sin(a)
            if not 2.6 < y < 8.4:
                self.cubo(f"cipo_{n}", "raiz", (px, y, pz), (0.8, 2.1, 0.8), ("y", float(np.degrees(-a)) % 45, (px, y, pz)))
                if n % 3 == 1:
                    self.cubo(f"broto_{n}", "luz", (8 + 1.7 * np.cos(a), y, 8 + 1.7 * np.sin(a)), (0.5, 0.7, 0.5), None, 12)
        self.roda("punho", "couro", 5.4, 5, 2.3)
        self.roda("punho_baixo", "ouro", 2.7, 0.7, 2.7)
        self.roda("punho_alto", "ouro", 8.1, 0.7, 2.7)

    def copa(self):
        self.roda("anel_alto", "cobre", 13.6, 1.3, 3)
        self.roda("calice", "ouro", 14.7, 0.9, 3.7)
        self.roda("calice_fundo", "raiz", 15.6, 1.1, 2.6)
        cx, cy = 8, 22
        R, comp = 5.4, 4.7
        for n, (dx, dy) in enumerate(((1, 0), (0, 1), (-1, 0), (0, -1))):
            tam = (1.25, comp, 1.5) if dx else (comp, 1.25, 1.5)
            self.cubo(f"aro_{n}", "ouro", (cx + dx * R, cy + dy * R, 8), tam)
        d = R * 0.7071
        for n, (dx, dy, g) in enumerate(((1, 1, 45), (-1, 1, -45), (-1, -1, 45), (1, -1, -45))):
            c = (cx + dx * d, cy + dy * d, 8)
            self.cubo(f"aro_canto_{n}", "ouro", c, (1.25, comp, 1.48), ("z", g, c))
            self.cubo(f"rebite_{n}", "cobre", c, (1, 1, 2.1), ("z", 45, c))
        # a rosa dos ventos: três pontas; a de cima, a do norte, é a maior e termina numa gema
        self.cubo("norte_pe", "ouro", (cx, cy + 6.7, 8), (2.2, 1.4, 1.7))
        self.cubo("norte", "ouro", (cx, cy + 7.9, 8), (1.3, 1.6, 1.2))
        self.cubo("norte_gema", "gema", (cx, cy + 9, 8), (1, 1, 1), ("z", 45, (cx, cy + 9, 8)), 11)
        for l in (-1, 1):
            self.cubo(f"lado_pe_{l}", "ouro", (cx + l * 6.5, cy, 8), (1.2, 2, 1.5))
            self.cubo(f"lado_{l}", "ouro", (cx + l * 7.5, cy, 8), (1.4, 1, 1))
            # raízes que sobem do cálice e seguram o aro
            for n, (px, py, alto, largo, g) in enumerate(((2.1, 16.4, 3.2, 1.3, 40), (4.2, 18.3, 3.2, 1.15, 38), (5.9, 20.5, 3, 0.95, 14), (6.35, 22.9, 2.4, 0.7, -8))):
                c = (cx + l * px, py, 8 + (0.55 if n else 0))
                self.cubo(f"garra_{l}_{n}", "raiz", c, (largo, alto, largo + 0.3), ("z", -l * g, c))
        # o olho
        c = (cx, cy, 8)
        self.cubo("olho", "gema", c, (5.4, 5.4, 1.3), ("z", 45, c), 7)
        self.cubo("olho_meio", "gema", c, (3.9, 3.9, 2.1), ("z", 45, c), 10)
        self.cubo("iris", "luz", c, (2.1, 2.1, 2.5), ("z", 45, c), 14)
        self.cubo("pupila", "pupila", c, (0.9, 3.9, 2.9))
        self.cubo("reflexo", "luz", (cx + 0.95, cy + 0.9, 8), (0.6, 0.6, 3.05), None, 15)

    def flamula(self):
        """A bandeirola de quem marca chão, presa no anel de cobre."""
        self.cubo("vareta", "cobre", (11, 13.4, 8), (4.6, 0.7, 0.7))
        self.cubo("vareta_ponta", "ouro", (13.5, 13.4, 8), (0.9, 1.2, 1.2))
        eixo = (11.4, 13, 8)
        self.cubo("pano", "pano", (11.4, 10.2, 8), (3.4, 5.8, 0.35), ("x", 6, eixo))
        for l, alto in ((-1, 2.6), (1, 1.7)):
            self.cubo(f"rasgo_{l}", "pano", (11.4 + l * 1.05, 7.3 - alto / 2, 8), (1.3, alto, 0.33), ("x", 6, eixo))
        self.cubo("selo", "luz", (11.4, 10.8, 8), (1.2, 1.2, 1.1), ("z", 45, (11.4, 10.8, 8)), 10)


MOSTRA = {
    "gui": {"rotation": [8, -18, -38], "translation": [-0.6, 0, 0], "scale": [0.5, 0.5, 0.5]}, "ground": {"translation": [0, 5, 0], "scale": [0.42, 0.42, 0.42]},
    "fixed": {"rotation": [0, 180, 45], "scale": [0.62, 0.62, 0.62]}, "head": {"translation": [0, 14, 0]},
    "thirdperson_righthand": {"rotation": [72, 0, 0], "translation": [0, 2.6, 1.2], "scale": [0.78, 0.78, 0.78]}, "thirdperson_lefthand": {"rotation": [72, 0, 0], "translation": [0, 2.6, 1.2], "scale": [0.78, 0.78, 0.78]},
    "firstperson_righthand": {"rotation": [6, 24, -6], "translation": [1.2, 1.4, 0], "scale": [0.56, 0.56, 0.56]}, "firstperson_lefthand": {"rotation": [6, -24, 6], "translation": [1.2, 1.4, 0], "scale": [0.56, 0.56, 0.56]},
}


def grava(caminho, dados):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


def fazer():
    p = Peca()
    p.haste()
    p.copa()
    p.flamula()
    img = Image.fromarray(textura().astype(np.uint8)).convert("RGBA")
    (SAIDA / "textures" / "item").mkdir(parents=True, exist_ok=True)
    img.save(SAIDA / "textures" / "item" / f"{NOME}.png", optimize=True)
    grava(SAIDA / "models" / "item" / f"{NOME}.json", {"credit": "SubMundoTM, gerado por blockbench/codigo/marco_terreno.py", "textures": {"0": f"survival:item/{NOME}", "particle": f"survival:item/{NOME}"}, "elements": p.elementos, "gui_light": "front", "display": MOSTRA})
    grava(SAIDA / "items" / f"{NOME}.json", {"model": {"type": "minecraft:model", "model": f"survival:item/{NOME}"}})
    # o projeto do Blockbench, para abrir e olhar
    b = io.BytesIO()
    img.save(b, "PNG")
    ids, els = [], []
    for e in p.elementos:
        i = str(uuid.uuid5(uuid.NAMESPACE_URL, e["name"]))
        ids.append(i)
        g = e.get("rotation")
        els.append({"name": e["name"], "uuid": i, "type": "cube", "from": e["from"], "to": e["to"], "autouv": 0, "light_emission": e.get("light_emission", 0), "origin": g["origin"] if g else [8, 8, 8],
                    "rotation": [g["angle"] if g and g["axis"] == a else 0 for a in "xyz"], "faces": {f: {"uv": [q * 4 for q in v["uv"]], "texture": 0} for f, v in e["faces"].items()}})
    grava(PACOTE / "blockbench" / f"{NOME}.bbmodel", {"meta": {"format_version": "4.10", "model_format": "java_block", "box_uv": False}, "name": NOME, "resolution": {"width": 64, "height": 64}, "elements": els, "outliner": ids, "display": MOSTRA,
          "textures": [{"name": f"{NOME}.png", "folder": "item", "namespace": "survival", "id": "0", "particle": True, "uv_width": 64, "uv_height": 64, "uuid": str(uuid.uuid5(uuid.NAMESPACE_URL, NOME)), "source": "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()}]})
    print(NOME, len(p.elementos), "peças")
    return p.elementos, np.array(img).astype(float)


def foto(elementos, tex, giro, alt, alvo=(8, 7.5, 8), longe=96, tam=(420, 720)):
    sys.path.append(str(PACOTE.parent / "fauna" / "oficina"))
    from foto import Camera, Foto
    lados = {"north": ((1, 1, 0), (-1, 0, 0)), "south": ((0, 1, 1), (1, 0, 0)), "east": ((1, 1, 1), (0, 0, -1)), "west": ((0, 1, 0), (0, 0, 1)), "up": ((0, 1, 0), (1, 0, 0)), "down": ((0, 0, 1), (1, 0, 0))}
    f = Foto(Camera(alvo, giro, alt, longe, tam=tam, ss=2), ((34, 28, 40), (66, 54, 70)))
    for e in elementos:
        a, b = np.array(e["from"], float), np.array(e["to"], float)
        R, o = np.eye(3), np.zeros(3)
        if "rotation" in e:
            q = np.radians(e["rotation"]["angle"])
            c, s = np.cos(q), np.sin(q)
            o = np.array(e["rotation"]["origin"], float)
            R = {"x": np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), "y": np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), "z": np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[e["rotation"]["axis"]]
        for nome, face in e["faces"].items():
            (canto, dir_), t = lados[nome], b - a
            p, d = a + np.array(canto) * t, np.array(dir_) * t
            baixo = np.array((0, -t[1], 0)) if nome not in ("up", "down") else np.array((0, 0, t[2] if nome == "up" else -t[2]))
            u0, v0, u1, v1 = (np.array(face["uv"]) * 4).round().astype(int)
            n = R @ np.cross(baixo, d)
            n /= np.linalg.norm(n) + 1e-9
            emite = "light_emission" in e
            f.face(R @ (p - o) + o, R @ d, R @ baixo, tex[v0:max(v1, v0 + 1), u0:max(u1, u0 + 1)], 1.0 if emite else 0.55 + 0.45 * max(0, n @ np.array((0.25, 0.85, -0.45))), emite)
    return f.imagem(0.55)


if __name__ == "__main__":
    elementos, tex = fazer()
    if len(sys.argv) > 1:
        from PIL import Image as I
        sys.path.append(str(PACOTE.parent / "fauna" / "oficina"))
        q = [foto(elementos, tex, 24, 8, (8, 8.6, 8), 104), foto(elementos, tex, 118, 14, (8, 8.6, 8), 104), foto(elementos, tex, 20, 10, (8, 21, 8), 54), foto(elementos, tex, 205, 20, (8, 20, 8), 58)]
        folha = I.new("RGB", (420 * 4, 720))
        for n, im in enumerate(q):
            folha.paste(im, (420 * n, 0))
        folha.save(sys.argv[1])
