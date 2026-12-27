"""Confere o pacote e monta o survival-pack.zip. Uso: python montar.py

Um arquivo faltando ou com nome errado não dá erro no jogo: só aparece o cubo roxo e preto. Por isso a conferência
vem antes, e com qualquer problema o zip não sai. O mesmo conteúdo gera sempre o mesmo zip, byte a byte, para os
jogadores não baixarem de novo à toa.

O pacote sai de seis pastas: assets/, dos plugins de fazenda; cosmeticos/pack/assets/, do Cosméticos; fauna/pack/assets/,
dos animais (gerada pelo BetterModel); bestiario/pack/assets/, do Atlas da Fauna; boss/pack/assets/, dos bosses; e noites/pack/assets/, das
criaturas das noites, dos arautos, do Aprendiz do Coveiro e da Lilith. Cada uma só pode ter os caminhos dela,
e nunca pode haver o mesmo arquivo em duas.
"""
import json
import re
import struct
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
# De minecraft: só entram os atlas, que o jogo soma aos dele. Qualquer outro arquivo tomaria o lugar de um do jogo.
# O Cosméticos e o Bestiário dividem o namespace submundo: o segundo só pode mexer no que tem bestiario no nome.
ORIGENS = {
    RAIZ / "assets": ("survival/", "minecraft/atlases/"),
    RAIZ / "cosmeticos" / "pack" / "assets": ("submundo/",),
    RAIZ / "fauna" / "pack" / "assets": ("bettermodel/",),
    RAIZ / "bestiario" / "pack" / "assets": ("submundo/font/bestiario", "submundo/items/bestiario/", "submundo/models/item/bestiario/",
                                             "submundo/textures/item/bestiario/", "submundo/textures/font/bestiario/"),
    RAIZ / "boss" / "pack" / "assets": ("bettermodel/items/model/", "bettermodel/models/model/", "bettermodel/textures/item/",
                                        "survival/items/cristal_", "survival/models/item/cristal_", "survival/textures/item/cristal_",
                                        "survival/items/estilhaco_", "survival/models/item/estilhaco_"),
    RAIZ / "noites" / "pack" / "assets": tuple(f"bettermodel/{pasta}/{nome}_" for pasta in ("items/model", "models/model", "textures/item")
                                               for nome in ("noite", "arauto", "aprendiz", "lilith")),
}
ZIP = RAIZ / "survival-pack.zip"
NOME = re.compile(r"[a-z0-9_./-]+")
problemas = []
pacote = {}  # caminho dentro de assets/ -> arquivo


def problema(arquivo, texto):
    problemas.append(f"{Path(arquivo).relative_to(RAIZ).as_posix()}: {texto}")


def ler(arquivo):
    try:
        dados = json.loads(arquivo.read_text(encoding="utf-8"))
        if isinstance(dados, dict):
            return dados
        problema(arquivo, "devia ser um objeto { }")
    except ValueError as erro:
        problema(arquivo, f"JSON inválido: {erro}")
    return {}


def achar(quem, ref, pasta, extensao):
    """O arquivo de uma referência como survival:item/queijo_minas, ou None se ela for do próprio jogo."""
    if not isinstance(ref, str):
        problema(quem, f"referência inválida: {ref}")
        return None
    espaco, _, caminho = ref.rpartition(":")
    if (espaco or "minecraft") == "minecraft":
        return None
    destino = f"{espaco}/{pasta}/{caminho}{extensao}"
    if destino not in pacote:
        problema(quem, f"{ref} não existe (falta {destino})")
        return None
    return pacote[destino]


def juntar():
    """Preenche o pacote com as duas origens. Dois nomes que só mudam na maiúscula também contam como repetidos."""
    vistos = {}
    for origem, permitidos in ORIGENS.items():
        for arquivo in sorted(a for a in origem.rglob("*") if a.is_file()):
            caminho = arquivo.relative_to(origem).as_posix()
            if not caminho.startswith(permitidos):
                problema(arquivo, f"em {origem.relative_to(RAIZ).as_posix()} só entra {' e '.join(permitidos)}")
            outro = vistos.setdefault(caminho.lower(), arquivo)
            if outro != arquivo:
                problema(arquivo, f"repetido: {outro.relative_to(RAIZ).as_posix()} já ocupa este lugar no pacote")
            pacote[caminho] = arquivo


def pastas_dos_atlas():
    """As pastas de textures/ que o jogo carrega para modelos: as dele e as dos atlas do pacote."""
    pastas = ["item/", "block/"]
    for atlas in ("items", "blocks"):
        arquivo = pacote.get(f"minecraft/atlases/{atlas}.json")
        for fonte in ler(arquivo).get("sources", []) if arquivo else []:
            if fonte.get("type") in ("directory", "minecraft:directory") and fonte.get("prefix") == f"{fonte.get('source')}/":
                pastas.append(fonte["prefix"])
            else:
                problema(arquivo, f"esperado só fontes directory com prefix igual a source/, e veio {fonte}")
    return tuple(pastas)


def modelos_do_item(no):
    """Todo modelo citado na definição, inclusive dentro de condições e seleções."""
    if isinstance(no, dict):
        if no.get("type") in ("model", "minecraft:model"):
            yield no.get("model")
        else:
            for valor in no.values():
                yield from modelos_do_item(valor)
    elif isinstance(no, list):
        for valor in no:
            yield from modelos_do_item(valor)


def conferir_item(arquivo):
    modelos = list(modelos_do_item(ler(arquivo).get("model")))
    if not modelos:
        problema(arquivo, "não aponta para nenhum modelo")
    for ref in modelos:
        achar(arquivo, ref, "models", ".json")


def conferir_modelo(arquivo, pastas):
    modelo = ler(arquivo)
    texturas = modelo.get("textures", {})
    for ref in texturas.values():
        if isinstance(ref, dict):
            ref = ref.get("sprite")
        if not str(ref).startswith("#"):
            if isinstance(ref, str) and ":" not in ref:
                problema(arquivo, f"textura {ref} sem survival: na frente (no Blockbench, ajuste o namespace e a pasta)")
            if achar(arquivo, ref, "textures", ".png") and not ref.partition(":")[2].startswith(pastas):
                problema(arquivo, f"textura {ref}: o jogo só carrega {', '.join(pastas)} (veja assets/minecraft/atlases)")
    if "parent" in modelo:
        achar(arquivo, modelo["parent"], "models", ".json")
    elif "particle" not in texturas:
        problema(arquivo, "sem a textura particle: as migalhas de quem come e as lascas de quem quebra sairiam roxas e pretas")
    for numero, elemento in enumerate(modelo.get("elements", []), 1):
        for ponta in ("from", "to"):
            if not all(-16 <= v <= 32 for v in elemento.get(ponta, [99])):
                problema(arquivo, f"elemento {numero}: {ponta} fora de -16 a 32: {elemento.get(ponta)}")
        for lado, face in elemento.get("faces", {}).items():
            chave = str(face.get("texture", "")).removeprefix("#")
            if chave not in texturas and "parent" not in modelo:
                problema(arquivo, f"elemento {numero}, face {lado}: textura #{chave} não está em textures")
            if not all(0 <= v <= 16 for v in face.get("uv", [0])):
                problema(arquivo, f"elemento {numero}, face {lado}: uv fora de 0 a 16: {face['uv']}")


def conferir_textura(arquivo, da_fonte=False):
    dados = arquivo.read_bytes()
    if dados[:8] != b"\x89PNG\r\n\x1a\n":
        problema(arquivo, "não é um PNG de verdade")
        return
    largura, altura = struct.unpack(">II", dados[16:24])
    if da_fonte:  # figura de fonte pode ter qualquer proporção, mas o jogo só aceita letra de até 256 pixels
        if max(largura, altura) > 256:
            problema(arquivo, f"figura de {largura}x{altura}: o jogo só aceita até 256x256 numa fonte")
        return
    if largura != altura and not arquivo.with_name(arquivo.name + ".mcmeta").is_file():
        problema(arquivo, f"textura de {largura}x{altura}: devia ser quadrada (ou animada, com .mcmeta)")


def conferir_fonte(arquivo):
    """Uma figura que falta numa fonte derruba a fonte inteira: o menu do atlas ficaria só com quadradinhos."""
    vistas = {}
    for fonte in ler(arquivo).get("providers", []):
        if fonte.get("type") != "bitmap":
            continue
        achar(arquivo, fonte.get("file", "").removesuffix(".png"), "textures", ".png")
        if fonte.get("ascent", 0) > fonte.get("height", 8):
            problema(arquivo, f"{fonte.get('file')}: ascent maior que height, e o jogo recusa a fonte")
        for letra in "".join(fonte.get("chars", [])).replace("\0", ""):
            if vistas.setdefault(letra, fonte.get("file")) != fonte.get("file") and "\ue000" <= letra <= "\uf8ff":
                problema(arquivo, f"a letra {ord(letra):04X} aparece em {vistas[letra]} e em {fonte.get('file')}")


def main():
    meta = ler(RAIZ / "pack.mcmeta").get("pack", {}) if (RAIZ / "pack.mcmeta").is_file() else {}
    if not {"description", "min_format", "max_format"} <= meta.keys():
        problemas.append("pack.mcmeta: falta description, min_format ou max_format")

    juntar()
    pastas = pastas_dos_atlas()
    for caminho, arquivo in sorted(pacote.items()):
        pasta = caminho.split("/")[1]
        if not NOME.fullmatch(caminho):
            problema(arquivo, "nome só pode ter a-z, 0-9, _ e - (sem maiúscula, acento ou espaço)")
        elif pasta == "items" and arquivo.suffix == ".json":
            conferir_item(arquivo)
        elif pasta == "models" and arquivo.suffix == ".json":
            conferir_modelo(arquivo, pastas)
        elif pasta == "font" and arquivo.suffix == ".json":
            conferir_fonte(arquivo)
        elif pasta == "textures" and arquivo.suffix == ".png":
            conferir_textura(arquivo, caminho.split("/")[2] == "font")
        elif arquivo.suffix not in (".json", ".mcmeta", ".ogg"):
            problema(arquivo, "este tipo de arquivo não vai no pacote (o .bbmodel fica na pasta blockbench)")

    if problemas:
        print("O pacote tem problemas e não foi montado:")
        print("\n".join(f"- {linha}" for linha in problemas))
        sys.exit(1)

    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as saida:
        for nome, arquivo in [("pack.mcmeta", RAIZ / "pack.mcmeta"),
                              *((f"assets/{caminho}", arquivo) for caminho, arquivo in sorted(pacote.items()))]:
            dados = arquivo.read_bytes()
            if arquivo.suffix in (".json", ".mcmeta"):
                dados = dados.replace(b"\r\n", b"\n")  # o git do Windows troca o fim de linha
            info = zipfile.ZipInfo(nome, (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o644 << 16
            saida.writestr(info, dados)
    print(f"{ZIP.name}: {len(pacote)} arquivos, {ZIP.stat().st_size} bytes")


main()
