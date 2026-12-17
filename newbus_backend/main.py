#!/usr/bin/env python3
"""Central de Atendimento Virtual NEWBUS (CLI) — Viagens, Tarifas e Reservas."""

from __future__ import annotations

import json
import os
import re
import sys
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

API_BASE_URL = "http://localhost:3333"
API_VIAGENS_URL = f"{API_BASE_URL}/api/viagens"
API_RESERVAS_URL = f"{API_BASE_URL}/api/reservas"
DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"

ESTADOS_BR: dict[str, tuple[str, str]] = {
    "pb": ("PB", "Paraíba"),
    "paraiba": ("PB", "Paraíba"),
    "pe": ("PE", "Pernambuco"),
    "pernambuco": ("PE", "Pernambuco"),
    "rn": ("RN", "Rio Grande do Norte"),
    "rio grande do norte": ("RN", "Rio Grande do Norte"),
    "ce": ("CE", "Ceará"),
    "ceara": ("CE", "Ceará"),
    "al": ("AL", "Alagoas"),
    "alagoas": ("AL", "Alagoas"),
    "ba": ("BA", "Bahia"),
    "bahia": ("BA", "Bahia"),
}

VIAGENS_FALLBACK: list[dict[str, Any]] = [
    {"id": 1, "origem": "João Pessoa - PB", "destino": "Campina Grande - PB", "data": "2026-11-01", "horario": "06:00", "duracao": "1h 45m", "tipo": "Convencional", "empresa": "Expresso Paraibano", "preco": 32.00, "assentosDisponiveis": 15},
    {"id": 2, "origem": "João Pessoa - PB", "destino": "Campina Grande - PB", "data": "2026-11-01", "horario": "14:00", "duracao": "1h 40m", "tipo": "Executivo", "empresa": "Expresso Paraibano", "preco": 38.50, "assentosDisponiveis": 28},
    {"id": 3, "origem": "Campina Grande - PB", "destino": "João Pessoa - PB", "data": "2026-11-01", "horario": "08:30", "duracao": "1h 40m", "tipo": "Executivo", "empresa": "Viação Nordeste", "preco": 38.50, "assentosDisponiveis": 35},
    {"id": 4, "origem": "Campina Grande - PB", "destino": "João Pessoa - PB", "data": "2026-11-01", "horario": "18:15", "duracao": "1h 45m", "tipo": "Semi-Leito", "empresa": "Viação Nordeste", "preco": 44.00, "assentosDisponiveis": 8},
    {"id": 5, "origem": "Recife - PE", "destino": "João Pessoa - PB", "data": "2026-11-02", "horario": "10:00", "duracao": "2h 10m", "tipo": "Executivo", "empresa": "Progresso Viagens", "preco": 46.00, "assentosDisponiveis": 19},
    {"id": 6, "origem": "João Pessoa - PB", "destino": "Recife - PE", "data": "2026-11-02", "horario": "19:30", "duracao": "2h 15m", "tipo": "Leito Total", "empresa": "Progresso Viagens", "preco": 58.00, "assentosDisponiveis": 6},
    {"id": 7, "origem": "João Pessoa - PB", "destino": "Natal - RN", "data": "2026-11-03", "horario": "07:00", "duracao": "2h 50m", "tipo": "Executivo", "empresa": "Guanabara Linhas", "preco": 55.00, "assentosDisponiveis": 22},
    {"id": 8, "origem": "Natal - RN", "destino": "João Pessoa - PB", "data": "2026-11-03", "horario": "16:00", "duracao": "2h 50m", "tipo": "Semi-Leito", "empresa": "Guanabara Linhas", "preco": 59.00, "assentosDisponiveis": 14},
    {"id": 9, "origem": "Campina Grande - PB", "destino": "Patos - PB", "data": "2026-11-04", "horario": "11:30", "duracao": "2h 30m", "tipo": "Convencional", "empresa": "Viação Rio Tinto", "preco": 42.00, "assentosDisponiveis": 25},
    {"id": 10, "origem": "João Pessoa - PB", "destino": "Patos - PB", "data": "2026-11-04", "horario": "21:00", "duracao": "4h 20m", "tipo": "Leito Executivo", "empresa": "Guanabara Linhas", "preco": 68.00, "assentosDisponiveis": 12},
    {"id": 11, "origem": "João Pessoa - PB", "destino": "Sousa - PB", "data": "2026-11-05", "horario": "22:30", "duracao": "6h 15m", "tipo": "Leito Cama", "empresa": "Expresso Guanabara", "preco": 89.00, "assentosDisponiveis": 5},
    {"id": 12, "origem": "Campina Grande - PB", "destino": "Caruaru - PE", "data": "2026-11-05", "horario": "09:00", "duracao": "2h 00m", "tipo": "Convencional", "empresa": "Progresso Viagens", "preco": 35.00, "assentosDisponiveis": 30},
    {"id": 13, "origem": "Sousa - PB", "destino": "Cajazeiras - PB", "data": "2026-11-05", "horario": "07:30", "duracao": "0h 45m", "tipo": "Convencional", "empresa": "Viação Rio Tinto", "preco": 18.00, "assentosDisponiveis": 26},
    {"id": 14, "origem": "João Pessoa - PB", "destino": "Guarabira - PB", "data": "2026-11-06", "horario": "15:00", "duracao": "1h 50m", "tipo": "Convencional", "empresa": "Expresso Guarabirense", "preco": 26.50, "assentosDisponiveis": 31},
    {"id": 15, "origem": "Recife - PE", "destino": "Caruaru - PE", "data": "2026-11-06", "horario": "13:00", "duracao": "2h 15m", "tipo": "Executivo", "empresa": "Progresso Viagens", "preco": 39.00, "assentosDisponiveis": 18},
    {"id": 16, "origem": "Recife - PE", "destino": "Petrolina - PE", "data": "2026-11-07", "horario": "21:30", "duracao": "9h 30m", "tipo": "Leito Cama", "empresa": "Progresso Viagens", "preco": 135.00, "assentosDisponiveis": 9},
    {"id": 17, "origem": "Natal - RN", "destino": "Mossoró - RN", "data": "2026-11-07", "horario": "08:00", "duracao": "4h 15m", "tipo": "Executivo", "empresa": "Viação Nordeste", "preco": 62.00, "assentosDisponiveis": 20},
    {"id": 18, "origem": "Natal - RN", "destino": "Pipa - RN", "data": "2026-11-08", "horario": "10:30", "duracao": "1h 45m", "tipo": "Convencional", "empresa": "Expresso Litoral", "preco": 28.00, "assentosDisponiveis": 12},
    {"id": 19, "origem": "João Pessoa - PB", "destino": "Fortaleza - CE", "data": "2026-11-08", "horario": "19:00", "duracao": "9h 00m", "tipo": "Leito Total", "empresa": "Expresso Guanabara", "preco": 145.00, "assentosDisponiveis": 7},
    {"id": 20, "origem": "Juazeiro do Norte - CE", "destino": "Campina Grande - PB", "data": "2026-11-09", "horario": "20:15", "duracao": "6h 30m", "tipo": "Semi-Leito", "empresa": "Expresso Guanabara", "preco": 92.00, "assentosDisponiveis": 16},
    {"id": 21, "origem": "Recife - PE", "destino": "Maceió - AL", "data": "2026-11-09", "horario": "07:30", "duracao": "4h 00m", "tipo": "Executivo", "empresa": "Real Alagoas", "preco": 58.00, "assentosDisponiveis": 24},
    {"id": 22, "origem": "Maceió - AL", "destino": "Maragogi - AL", "data": "2026-11-10", "horario": "09:00", "duracao": "2h 20m", "tipo": "Convencional", "empresa": "Real Alagoas", "preco": 36.00, "assentosDisponiveis": 15},
    {"id": 23, "origem": "Recife - PE", "destino": "Salvador - BA", "data": "2026-11-10", "horario": "18:00", "duracao": "12h 00m", "tipo": "Leito Cama", "empresa": "Catedral Turismo", "preco": 175.00, "assentosDisponiveis": 8},
    {"id": 24, "origem": "Salvador - BA", "destino": "Feira de Santana - BA", "data": "2026-11-11", "horario": "14:30", "duracao": "1h 50m", "tipo": "Executivo", "empresa": "Rota Transportes", "preco": 33.00, "assentosDisponiveis": 29},
]


class Theme:
    """Cores ANSI opcionais para melhorar a legibilidade no terminal."""

    ENABLED = sys.stdout.isatty() and os.environ.get("NO_COLOR") is None

    @classmethod
    def wrap(cls, code: str, text: str) -> str:
        return f"\033[{code}m{text}\033[0m" if cls.ENABLED else text

    @classmethod
    def bold(cls, text: str) -> str:
        return cls.wrap("1", text)

    @classmethod
    def cyan(cls, text: str) -> str:
        return cls.wrap("36", text)

    @classmethod
    def green(cls, text: str) -> str:
        return cls.wrap("32", text)

    @classmethod
    def yellow(cls, text: str) -> str:
        return cls.wrap("33", text)

    @classmethod
    def muted(cls, text: str) -> str:
        return cls.wrap("90", text)


@dataclass
class SessaoAtendimento:
    """Mantém o estado das viagens exibidas, histórico e conexão Gemini/API."""

    viagens: list[dict[str, Any]]
    online: bool = False
    gemini_api_key: str = ""
    gemini_model: str = DEFAULT_GEMINI_MODEL
    ultimas_viagens: list[dict[str, Any]] = field(default_factory=list)
    historico: list[dict[str, str]] = field(default_factory=list)


def carregar_config_gemini() -> tuple[str, str]:
    """Obtém GEMINI_API_KEY e GEMINI_MODEL do ambiente ou de .env local."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    model = os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL

    env_path = Path(__file__).resolve().parent / ".env"
    if (not api_key or not os.environ.get("GEMINI_MODEL")) and env_path.is_file():
        try:
            for linha in env_path.read_text(encoding="utf-8").splitlines():
                linha_limpa = linha.strip()
                if not linha_limpa or linha_limpa.startswith("#") or "=" not in linha_limpa:
                    continue
                chave, valor = linha_limpa.split("=", 1)
                chave = chave.strip()
                valor = valor.strip().strip('"').strip("'")
                if chave == "GEMINI_API_KEY" and not api_key:
                    api_key = valor
                elif chave == "GEMINI_MODEL" and valor and not os.environ.get("GEMINI_MODEL"):
                    model = valor
        except OSError:
            pass

    return api_key, model


def normalizar_texto(texto: str) -> str:
    """Remove acentos e padroniza o texto para correspondência de busca."""
    sem_acentos = "".join(
        ch for ch in unicodedata.normalize("NFD", str(texto or ""))
        if unicodedata.category(ch) != "Mn"
    )
    return sem_acentos.lower().strip()


def formatar_preco(valor: float) -> str:
    """Formata valores monetários no padrão brasileiro."""
    return f"R$ {valor:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def carregar_viagens(api_url: str = API_VIAGENS_URL) -> tuple[list[dict[str, Any]], bool]:
    """Busca viagens ao vivo na API NEWBUS; retorna (lista, conectado_online)."""
    try:
        with urllib.request.urlopen(api_url, timeout=2.5) as resp:
            dados = json.loads(resp.read().decode("utf-8"))
            if isinstance(dados, list) and dados:
                return dados, True
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        pass
    return [dict(v) for v in VIAGENS_FALLBACK], False


def consultar_reserva_codigo(codigo: str) -> dict[str, Any] | None:
    """Consulta reserva existente na API pelo código do bilhete."""
    try:
        with urllib.request.urlopen(API_RESERVAS_URL, timeout=2.5) as resp:
            dados = json.loads(resp.read().decode("utf-8"))
            if isinstance(dados, list):
                for reserva in dados:
                    if str(reserva.get("codigoBilhete", "")).upper() == codigo.upper():
                        return reserva
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        pass
    return None


def filtrar_extras(lista: list[dict[str, Any]], texto: str) -> list[dict[str, Any]]:
    """Aplica filtros adicionais de turno e classe de ônibus encontrados na frase."""
    filtrada = list(lista)

    if re.search(r"\bmanha\b", texto):
        filtrada = [v for v in filtrada if 5 <= int(str(v["horario"]).split(":")[0]) < 12]
    elif re.search(r"\btarde\b", texto):
        filtrada = [v for v in filtrada if 12 <= int(str(v["horario"]).split(":")[0]) < 18]
    elif re.search(r"\bnoite\b|\bmadrugada\b", texto):
        filtrada = [
            v for v in filtrada
            if int(str(v["horario"]).split(":")[0]) >= 18 or int(str(v["horario"]).split(":")[0]) < 5
        ]

    if "leito cama" in texto:
        filtrada = [v for v in filtrada if "leito cama" in normalizar_texto(v.get("tipo", ""))]
    elif re.search(r"semi.?leito", texto):
        filtrada = [v for v in filtrada if "semi-leito" in normalizar_texto(v.get("tipo", ""))]
    elif "leito" in texto:
        filtrada = [v for v in filtrada if "leito" in normalizar_texto(v.get("tipo", ""))]
    elif "executivo" in texto:
        filtrada = [v for v in filtrada if "executivo" in normalizar_texto(v.get("tipo", ""))]
    elif "convencional" in texto:
        filtrada = [v for v in filtrada if "convencional" in normalizar_texto(v.get("tipo", ""))]

    return filtrada


def formatar_lista_viagens(
    lista: list[dict[str, Any]],
    limite: int = 8,
    sessao: SessaoAtendimento | None = None,
) -> str:
    """Formata opções numeradas com horário, empresa, assentos, valor padrão e PIX."""
    exibidas = lista[:limite]
    if sessao is not None:
        sessao.ultimas_viagens = exibidas

    linhas: list[str] = []
    for idx, v in enumerate(exibidas, start=1):
        preco = float(v["preco"])
        preco_pix = preco * 0.95
        vagas = int(v.get("assentosDisponiveis", 0))
        alerta_vagas = f"{vagas} vagas" if vagas > 8 else f"ULTIMAS {vagas} vagas!"
        tipo = v.get("tipo", "Convencional")
        duracao = v.get("duracao", "Direto")

        cabecalho = Theme.bold(f"[{idx}] {v['origem']} -> {v['destino']}")
        detalhes = f"    {v['data']} as {v['horario']} ({duracao}) | {tipo} | {v['empresa']} | {alerta_vagas}"
        tarifas = (
            f"    Tarifa: {Theme.cyan(formatar_preco(preco))}  |  "
            f"PIX (5% OFF): {Theme.green(formatar_preco(preco_pix))}  |  "
            f"Cartao: ate 12x"
        )
        linhas.append(f"{cabecalho}\n{detalhes}\n{tarifas}")

    rodape = Theme.muted("\n  Dica: digite o numero da opcao (ex: '1') para simular parcelas ou 'reservar 1'.")
    return "\n\n".join(linhas) + rodape


def formatar_detalhes_viagem(viagem: dict[str, Any]) -> str:
    """Exibe detalhamento completo de tarifa, parcelas e orientações da viagem escolhida."""
    preco = float(viagem["preco"])
    pix = preco * 0.95
    linhas = [
        Theme.bold(f"DETALHES DA VIAGEM: {viagem['origem']} -> {viagem['destino']}"),
        "-" * 60,
        f"  Empresa / Classe : {viagem['empresa']} ({viagem.get('tipo', 'Convencional')})",
        f"  Partida / Duracao: {viagem['data']} as {viagem['horario']} ({viagem.get('duracao', 'Direto')})",
        f"  Assentos Livres  : {viagem.get('assentosDisponiveis', '-')} lugares",
        "",
        Theme.bold("  Condicoes de Pagamento:"),
        f"    • PIX Instantaneo (5% OFF) : {Theme.green(formatar_preco(pix))}",
        f"    • Boleto / Cartao a vista  : {formatar_preco(preco)}",
        f"    • Cartao 3x sem juros      : 3x de {formatar_preco(preco / 3)}",
        f"    • Cartao 12x               : 12x de {formatar_preco(preco / 12)}",
        "-" * 60,
        "  Para emitir sua passagem aqui no terminal, digite 'reservar' seguido do numero da lista.",
    ]
    return "\n".join(linhas)


def processar_mensagem(
    mensagem: str,
    viagens: list[dict[str, Any]],
    sessao: SessaoAtendimento | None = None,
) -> str:
    """Interpreta a solicitação do cliente e gera resposta profissional com opções e tarifas."""
    texto = normalizar_texto(mensagem)
    if not texto:
        return "Como posso ajudar? Informe um destino (ex: Recife), 'baratas', 'até 50' ou 'ajuda'."

    # 1. Seleção numérica ou detalhamento da última lista exibida
    match_num = re.fullmatch(r"(?:detalhes?|opcao)?\s*(\d+)", texto)
    if match_num and sessao and sessao.ultimas_viagens:
        indice = int(match_num.group(1))
        if 1 <= indice <= len(sessao.ultimas_viagens):
            return formatar_detalhes_viagem(sessao.ultimas_viagens[indice - 1])
        return f"Escolha um número entre 1 e {len(sessao.ultimas_viagens)} da lista atual."

    # 2. Consulta de bilhete por código (NB-...)
    match_bilhete = re.search(r"\b(nb-[a-z0-9-]+)\b", texto)
    if match_bilhete:
        codigo = match_bilhete.group(1).upper()
        reserva = consultar_reserva_codigo(codigo)
        if reserva:
            return (
                f"Reserva {codigo} localizada:\n"
                f"  • Passageiro: {reserva.get('passageiroNome')}\n"
                f"  • Assento   : Nº {reserva.get('assento')}\n"
                f"  • Status    : {reserva.get('status')}"
            )
        return f"Nenhuma reserva encontrada para o código {codigo} no servidor ativo."

    # 3. Correspondência de cidades (rota Origem -> Destino ou cidade única)
    cidades_unicas = sorted({
        nome.split(" - ")[0].strip()
        for v in viagens
        for nome in (v["origem"], v["destino"])
    })
    cidades_encontradas = sorted(
        [(texto.index(normalizar_texto(c)), c) for c in cidades_unicas if normalizar_texto(c) in texto],
        key=lambda item: item[0],
    )
    nomes_citados = [c for _, c in cidades_encontradas]

    if len(nomes_citados) >= 2:
        origem_b = normalizar_texto(nomes_citados[0])
        destino_b = normalizar_texto(nomes_citados[1])
        matches = [
            v for v in viagens
            if origem_b in normalizar_texto(v["origem"]) and destino_b in normalizar_texto(v["destino"])
        ]
        filtradas = filtrar_extras(matches, texto)
        resultado = filtradas or matches
        if resultado:
            menor = min(float(v["preco"]) for v in resultado)
            return (
                f"Encontrei {len(resultado)} opção(ões) de {nomes_citados[0]} para {nomes_citados[1]} "
                f"(a partir de {formatar_preco(menor)} | {formatar_preco(menor * 0.95)} no PIX):\n\n"
                + formatar_lista_viagens(resultado, sessao=sessao)
            )
        alternativas = [v for v in viagens if origem_b in normalizar_texto(v["origem"])]
        return (
            f"Não há rota direta de {nomes_citados[0]} para {nomes_citados[1]} no momento.\n"
            f"Opções disponíveis saindo de {nomes_citados[0]}:\n\n"
            + formatar_lista_viagens(alternativas, limite=5, sessao=sessao)
        )

    if len(nomes_citados) == 1:
        cidade = nomes_citados[0]
        c_norm = normalizar_texto(cidade)
        matches = [
            v for v in viagens
            if c_norm in normalizar_texto(v["origem"]) or c_norm in normalizar_texto(v["destino"])
        ]
        filtradas = filtrar_extras(matches, texto)
        resultado = filtradas or matches
        if resultado:
            menor = min(float(v["preco"]) for v in resultado)
            return (
                f"Viagens envolvendo {cidade} ({len(resultado)} encontrada(s), "
                f"a partir de {formatar_preco(menor)}):\n\n"
                + formatar_lista_viagens(resultado, sessao=sessao)
            )

    # 4. Busca por Estado / UF
    for chave, (sigla, nome_estado) in ESTADOS_BR.items():
        if re.search(rf"\b{re.escape(chave)}\b", texto):
            no_estado = [v for v in viagens if f"- {sigla}" in v["origem"] or f"- {sigla}" in v["destino"]]
            if no_estado:
                menor = min(float(v["preco"]) for v in no_estado)
                return (
                    f"Opções em {nome_estado} ({sigla}) a partir de {formatar_preco(menor)}:\n\n"
                    + formatar_lista_viagens(no_estado, sessao=sessao)
                )

    # 5. Filtro por orçamento ("até 50", "menos de 60")
    match_orcamento = re.search(r"(?:ate|menos de|abaixo de|maximo|r\$)\s*(\d+(?:[.,]\d+)?)", texto)
    if match_orcamento:
        limite = float(match_orcamento.group(1).replace(",", "."))
        baratas = sorted([v for v in viagens if float(v["preco"]) <= limite], key=lambda x: float(x["preco"]))
        if baratas:
            return (
                f"Viagens até {formatar_preco(limite)} ({len(baratas)} opção(ões)):\n\n"
                + formatar_lista_viagens(baratas, sessao=sessao)
            )
        menor = min(float(v["preco"]) for v in viagens)
        return f"Não há tarifas até {formatar_preco(limite)}. O menor valor disponível hoje é {formatar_preco(menor)}."

    # 6. Filtro por classe ou turno isolados ("leito", "noite", "manha")
    por_extras = filtrar_extras(viagens, texto)
    if 0 < len(por_extras) < len(viagens):
        ordenadas = sorted(por_extras, key=lambda x: float(x["preco"]))
        return (
            f"Encontrei {len(ordenadas)} viagem(ns) com o filtro solicitado:\n\n"
            + formatar_lista_viagens(ordenadas, sessao=sessao)
        )

    # 7. Ofertas mais econômicas
    if any(p in texto for p in ("barat", "promoc", "ofert", "econom", "menor preco", "desconto")):
        top = sorted(viagens, key=lambda x: float(x["preco"]))
        return "Passagens mais econômicas disponíveis:\n\n" + formatar_lista_viagens(top, limite=6, sessao=sessao)

    # 8. Políticas de atendimento (Bagagem, Embarque, Cancelamento, Pagamento)
    if any(p in texto for p in ("bagag", "mala", "peso", "volume", "kg")):
        return (
            "Política de Bagagem NEWBUS:\n"
            "  • Bagageiro inferior: até 30 kg gratuitos por passageiro.\n"
            "  • Bagagem de mão: até 5 kg no compartimento superior."
        )

    if any(p in texto for p in ("embarq", "document", "rg", "cnh", "identidade", "bilhete")):
        return (
            "Orientações de Embarque:\n"
            "  • Apresente documento oficial com foto e o bilhete digital.\n"
            "  • Compareça à plataforma com 30 minutos de antecedência."
        )

    if any(p in texto for p in ("cancel", "remarc", "reembols", "troca", "estorn")):
        return (
            "Cancelamento e Remarcação:\n"
            "  • Solicite com até 3 horas de antecedência antes do embarque.\n"
            "  • O estorno acompanha o método escolhido (PIX ou cartão)."
        )

    if any(p in texto for p in ("pagament", "pix", "cartao", "credito", "boleto", "parcel")):
        return (
            "Formas de Pagamento NEWBUS:\n"
            "  • PIX Instantâneo: 5% de desconto automático e aprovação na hora.\n"
            "  • Cartão de Crédito: até 12x (3x sem juros).\n"
            "  • Boleto Bancário: pagamento em bancos, lotéricas ou app."
        )

    # 9. Catálogo completo
    if any(p in texto for p in ("tud", "tod", "opco", "viagen", "viagem", "preco", "valor", "rotas", "destin", "list")):
        return (
            f"Catálogo NEWBUS ({len(viagens)} viagens em PB, PE, RN, CE, AL e BA):\n\n"
            + formatar_lista_viagens(viagens, limite=len(viagens), sessao=sessao)
        )

    # 10. Saudação / Menu de ajuda
    if any(p in texto for p in ("oi", "ola", "bom dia", "boa tarde", "boa noite", "ajuda", "menu")):
        return (
            "Central de Atendimento NEWBUS — Como consultar:\n"
            "  • Cidade, estado ou rota : 'Recife', 'PB', 'João Pessoa para Natal'\n"
            "  • Preço e conforto       : 'baratas', 'até 50', 'leito', 'noite'\n"
            "  • Atendimento e políticas: 'pagamento', 'bagagem', 'embarque', 'cancelamento'\n"
            "  • Ações rápidas          : 'todas', número da opção ('1') ou 'reservar 1'"
        )

    return (
        "Não encontrei correspondência exata. Experimente digitar uma cidade ('Salvador', 'Natal'), "
        "um limite de valor ('até 60'), 'leito', 'baratas', 'todas' ou 'ajuda'."
    )


def realizar_reserva_terminal(sessao: SessaoAtendimento, indice: int) -> str:
    """Cria uma reserva real via API para a opção selecionada pelo usuário."""
    if not sessao.online:
        return "Reservas pelo terminal requerem o servidor NEWBUS ativo ('npm start' em localhost:3333)."

    if not (1 <= indice <= len(sessao.ultimas_viagens)):
        return f"Escolha um número válido entre 1 e {len(sessao.ultimas_viagens)}."

    viagem = sessao.ultimas_viagens[indice - 1]
    print(f"\nReserva selecionada: {viagem['origem']} -> {viagem['destino']} ({viagem['horario']})")
    nome = input("  Nome completo: ").strip()
    email = input("  E-mail       : ").strip()
    cpf = input("  CPF (opcional): ").strip()
    metodo = (input("  Pagamento [PIX / CARTAO / BOLETO] (padrão PIX): ").strip() or "PIX").upper()

    if not nome or not email:
        return "Reserva cancelada: nome completo e e-mail são obrigatórios."

    payload = json.dumps({
        "viagemId": viagem["id"],
        "passageiroNome": nome,
        "passageiroEmail": email,
        "passageiroCpf": cpf,
        "formaPagamento": metodo if metodo in {"PIX", "CARTAO", "BOLETO"} else "PIX",
    }).encode("utf-8")

    req = urllib.request.Request(
        API_RESERVAS_URL,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=4.0) as resp:
            dados = json.loads(resp.read().decode("utf-8"))
            reserva = dados.get("reserva", {})
            sessao.viagens, sessao.online = carregar_viagens()
            return (
                f"\nBilhete emitido com sucesso!\n"
                f"  • Código   : {reserva.get('codigoBilhete')}\n"
                f"  • Assento  : Nº {reserva.get('assento')}\n"
                f"  • Total    : {formatar_preco(float(reserva.get('valorPago', 0)))}\n"
                f"  • Pagamento: {reserva.get('formaPagamento')} ({reserva.get('status')})"
            )
    except urllib.error.HTTPError as err:
        return f"Não foi possível concluir a reserva (HTTP {err.code})."
    except urllib.error.URLError:
        return "Falha ao conectar ao servidor NEWBUS."


def consultar_gemini_cli(
    mensagem: str,
    sessao: SessaoAtendimento,
) -> str | None:
    """Consulta o Google Gemini REST API com catálogo real da NEWBUS e fallback automático."""
    if not sessao.gemini_api_key:
        return None

    catalogo = [
        {
            "id": v["id"],
            "origem": v["origem"],
            "destino": v["destino"],
            "data": v["data"],
            "horario": v["horario"],
            "duracao": v.get("duracao", "Direto"),
            "tipo": v.get("tipo", "Convencional"),
            "empresa": v["empresa"],
            "precoNormal": v["preco"],
            "precoPix5Off": round(float(v["preco"]) * 0.95, 2),
            "assentosDisponiveis": v.get("assentosDisponiveis", 0),
        }
        for v in sessao.viagens
    ]

    instrucao_sistema = (
        "Você é o Assistente Virtual oficial da NEWBUS (viagens de ônibus no Nordeste do Brasil). "
        "Responda em português do Brasil de forma profissional, clara e objetiva. "
        "Use apenas os dados reais do catálogo abaixo; nunca invente preços, rotas ou horários. "
        "Políticas: PIX tem 5% OFF; Cartão até 12x (3x sem juros); Boleto disponível; "
        "Bagagem até 30kg + 5kg de mão; Embarque 30min antes com documento oficial.\n"
        f"Catálogo: {json.dumps(catalogo, ensure_ascii=False)}"
    )

    contents: list[dict[str, Any]] = []
    for turno in sessao.historico[-6:]:
        contents.append({
            "role": "user" if turno["role"] == "user" else "model",
            "parts": [{"text": turno["text"][:600]}],
        })
    contents.append({"role": "user", "parts": [{"text": mensagem}]})

    payload = json.dumps({
        "systemInstruction": {"parts": [{"text": instrucao_sistema}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 700,
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "resposta": {"type": "STRING"},
                    "viagemIds": {"type": "ARRAY", "items": {"type": "INTEGER"}},
                },
                "required": ["resposta", "viagemIds"],
            },
        },
    }).encode("utf-8")

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{urllib.parse.quote(sessao.gemini_model, safe='')}:generateContent"
        if hasattr(urllib, "parse")
        else f"https://generativelanguage.googleapis.com/v1beta/models/{sessao.gemini_model}:generateContent"
    )
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": sessao.gemini_api_key,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=10.0) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(raw_text)
            texto_ia = str(parsed.get("resposta", "")).strip()
            ids = [int(i) for i in parsed.get("viagemIds", [])]
            selecionadas = [v for v in sessao.viagens if int(v["id"]) in ids][:6]
            if selecionadas:
                texto_ia += "\n\n" + formatar_lista_viagens(selecionadas, sessao=sessao)
            return texto_ia or None
    except (urllib.error.URLError, urllib.error.HTTPError, KeyError, IndexError, TimeoutError, json.JSONDecodeError, ValueError):
        return None


def exibir_banner(sessao: SessaoAtendimento) -> None:
    """Imprime o cabeçalho inicial de atendimento no terminal."""
    status = Theme.green("Conectado à API ao vivo") if sessao.online else Theme.yellow("Catálogo local (offline)")
    ia_status = (
        Theme.green(f"Gemini AI ativo ({sessao.gemini_model})")
        if sessao.gemini_api_key
        else Theme.muted("Modo Local (defina GEMINI_API_KEY no .env para ativar Gemini AI)")
    )
    print("=" * 68)
    print(Theme.bold("  NEWBUS • CENTRAL DE ATENDIMENTO AO CLIENTE (VIAGENS E TARIFAS)"))
    print("=" * 68)
    print(f"  Status : {status} | {len(sessao.viagens)} viagens em 6 estados")
    print(f"  IA     : {ia_status}")
    print("  Comandos: 'todas', 'baratas', 'ate 50', 'leito', 'pagamento', 'ajuda', 'sair'")
    print("=" * 68 + "\n")


def main() -> None:
    viagens, online = carregar_viagens()
    gemini_key, gemini_model = carregar_config_gemini()
    sessao = SessaoAtendimento(
        viagens=viagens,
        online=online,
        gemini_api_key=gemini_key,
        gemini_model=gemini_model,
    )
    exibir_banner(sessao)

    while True:
        try:
            entrada = input(Theme.bold("Você: ")).strip()
        except (EOFError, KeyboardInterrupt):
            print("\nAtendimento encerrado. A NEWBUS deseja uma excelente viagem!")
            break

        comando = normalizar_texto(entrada)
        if comando in {"sair", "exit", "quit", "tchau"}:
            print("Assistente NEWBUS: Obrigado pelo contato. Boa viagem!")
            break

        if comando == "limpar":
            os.system("cls" if os.name == "nt" else "clear")
            sessao.historico.clear()
            exibir_banner(sessao)
            continue

        match_reserva = re.fullmatch(r"reservar\s+(\d+)", comando)
        if match_reserva:
            resposta = realizar_reserva_terminal(sessao, int(match_reserva.group(1)))
            print(f"\n{Theme.cyan('Assistente NEWBUS:')}\n{resposta}\n")
            continue

        # Mantém comandos numéricos e consulta de bilhete diretos; demais perguntas usam Gemini se ativo
        resposta = None
        if sessao.gemini_api_key and not re.fullmatch(r"(?:detalhes?|opcao)?\s*\d+", comando):
            resposta = consultar_gemini_cli(entrada, sessao)

        if not resposta:
            resposta = processar_mensagem(entrada, sessao.viagens, sessao=sessao)

        sessao.historico.append({"role": "user", "text": entrada})
        sessao.historico.append({"role": "model", "text": resposta})
        print(f"\n{Theme.cyan('Assistente NEWBUS:')}\n{resposta}\n")


if __name__ == "__main__":
    main()
