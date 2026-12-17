"""Confere o pacote e monta o survival-pack.zip. Uso: python montar.py

Um arquivo faltando ou com nome errado não dá erro no jogo: só aparece o cubo roxo e preto. Por isso a conferência
vem antes, e com qualquer problema o zip não sai. O mesmo conteúdo gera sempre o mesmo zip, byte a byte, para os
jogadores não baixarem de novo à toa.
"""
import json
import re
import struct
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ASSETS = RAIZ / "assets"
ZIP = RAIZ / "survival-pack.zip"
NOME = re.compile(r"[a-z0-9_./-]+")
problemas = []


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
    arquivo = ASSETS / espaco / pasta / (caminho + extensao)
    if not arquivo.is_file():
        problema(quem, f"{ref} não existe (falta {arquivo.relative_to(RAIZ).as_posix()})")
        return None
    return arquivo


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


def conferir_modelo(arquivo):
    modelo = ler(arquivo)
    texturas = modelo.get("textures", {})
    for ref in texturas.values():
        if isinstance(ref, dict):
            ref = ref.get("sprite")
        if not str(ref).startswith("#"):
            if isinstance(ref, str) and ":" not in ref:
                problema(arquivo, f"textura {ref} sem survival: na frente (no Blockbench, ajuste o namespace e a pasta)")
            achar(arquivo, ref, "textures", ".png")
    if "parent" in modelo:
        achar(arquivo, modelo["parent"], "models", ".json")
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


def conferir_textura(arquivo):
    dados = arquivo.read_bytes()
    if dados[:8] != b"\x89PNG\r\n\x1a\n":
        problema(arquivo, "não é um PNG de verdade")
        return
    largura, altura = struct.unpack(">II", dados[16:24])
    if largura != altura and not arquivo.with_name(arquivo.name + ".mcmeta").is_file():
        problema(arquivo, f"textura de {largura}x{altura}: devia ser quadrada (ou animada, com .mcmeta)")


def main():
    pacote = ler(RAIZ / "pack.mcmeta").get("pack", {}) if (RAIZ / "pack.mcmeta").is_file() else {}
    if not {"description", "min_format", "max_format"} <= pacote.keys():
        problemas.append("pack.mcmeta: falta description, min_format ou max_format")

    arquivos = sorted(a for a in ASSETS.rglob("*") if a.is_file())
    for arquivo in arquivos:
        caminho = arquivo.relative_to(ASSETS).as_posix()
        pasta = caminho.split("/")[1]
        if not NOME.fullmatch(caminho):
            problema(arquivo, "nome só pode ter a-z, 0-9, _ e - (sem maiúscula, acento ou espaço)")
        elif pasta == "items" and arquivo.suffix == ".json":
            conferir_item(arquivo)
        elif pasta == "models" and arquivo.suffix == ".json":
            conferir_modelo(arquivo)
        elif pasta == "textures" and arquivo.suffix == ".png":
            conferir_textura(arquivo)
        elif arquivo.suffix not in (".json", ".mcmeta", ".ogg"):
            problema(arquivo, "este tipo de arquivo não vai no pacote (o .bbmodel fica na pasta blockbench)")

    if problemas:
        print("O pacote tem problemas e não foi montado:")
        print("\n".join(f"- {linha}" for linha in problemas))
        sys.exit(1)

    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as saida:
        for arquivo in [RAIZ / "pack.mcmeta", *arquivos]:
            dados = arquivo.read_bytes()
            if arquivo.suffix in (".json", ".mcmeta"):
                dados = dados.replace(b"\r\n", b"\n")  # o git do Windows troca o fim de linha
            info = zipfile.ZipInfo(arquivo.relative_to(RAIZ).as_posix(), (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o644 << 16
            saida.writestr(info, dados)
    print(f"{ZIP.name}: {len(arquivos)} arquivos, {ZIP.stat().st_size} bytes")


main()
