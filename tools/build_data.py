#!/usr/bin/env python3
"""Converte os planejamentos .md do Pack Professor Cansado em arquivos de
dados JavaScript para o site estático.

Fontes (somente leitura, nunca alteradas):
  ../volume1-fundamental-I/*.md   (55 volumes, 1o-5o ano)
  ../volume2-fundamental-II/*.md  (48 volumes, 6o-9o ano)
  ../volume3-ensino-medio/*.md    (39 volumes, 1a-3a serie)
  ../catalogo-verificado-pagina-vendas.md  (n. de paginas por volume)

Saida (neste diretorio site/):
  data/manifest.js          -> PACK_DATA.manifest (niveis + lista de volumes)
  data/volumes/<id>.js      -> PACK_DATA.addVolume({...}) (um por volume)
  data/search-index.js      -> PACK_DATA.searchIndex (um item por planejamento)

Uso:  python3 build_data.py
Roda de novo a qualquer momento: a saida e regenerada do zero.
"""
import json
import re
import unicodedata
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent          # .../site
PACK = BASE.parent                                     # .../pack-professor-cansado
OUT = BASE / "data"
VOL_DIR = OUT / "volumes"

LEVELS = [
    ("fi", "Ensino Fundamental I",
     [("1o", "1º ano"), ("2o", "2º ano"), ("3o", "3º ano"),
      ("4o", "4º ano"), ("5o", "5º ano")]),
    ("fii", "Ensino Fundamental II",
     [("6o", "6º ano"), ("7o", "7º ano"), ("8o", "8º ano"), ("9o", "9º ano")]),
    ("em", "Ensino Médio",
     [("1a", "1ª série"), ("2a", "2ª série"), ("3a", "3ª série")]),
]
YEAR_TO_LEVEL = {}
YEAR_TO_LABEL = {}
for lid, _llabel, years in LEVELS:
    for yid, ylabel in years:
        YEAR_TO_LEVEL[yid] = lid
        YEAR_TO_LABEL[yid] = ylabel

SOURCES = [
    PACK / "volume1-fundamental-I",
    PACK / "volume2-fundamental-II",
    PACK / "volume3-ensino-medio",
]

# Normalizacoes do nome bonito da materia (extraido do "**Disciplina:**" da
# introducao de cada .md) para o nome usado no catalogo / na pagina de vendas.
SUBJECT_NORMALIZE = {
    "Cultura Popular Brasileira (transversal)": "Cultura Popular Brasileira",
    "Língua Portuguesa / Redação": "Língua Portuguesa",
}

BNCC_RE = re.compile(r"\b(?:EF\d{2}|EM13)[A-Z]{2,3}\d{2,3}\b")
PLAN_RE = re.compile(r"^# Planejamento (\d+) — (.*)$", re.M)
SECTION_RE = re.compile(r"^## (\d+)\.", re.M)
DISCIPLINA_RE = re.compile(r"^\*\*Disciplina:\*\*\s*(.+?)\s*$", re.M)
TEMA_RE = re.compile(r"^-\s*\*\*Tema:\*\*\s*(.+?)\s*$", re.M)


def parse_catalog(path):
    """Extrai {(level, subject, year_token): pages} do catalogo verificado.

    Linhas do tipo:  - Arte: 1º 57p, 2º 56p, 3º 59p, 4º 66p, 5º 69p
    O bloco de nivel e identificado pelo cabecalho "## Fundamental I" etc.
    """
    pages = {}
    level = None
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^## (Fundamental I|Fundamental II|Ensino Médio)\b", line)
        if m:
            level = {"Fundamental I": "fi",
                     "Fundamental II": "fii",
                     "Ensino Médio": "em"}[m.group(1)]
            continue
        m = re.match(r"^- (.+?):\s*(.+)$", line)
        if m and level:
            subject, rest = m.group(1).strip(), m.group(2)
            for ym in re.finditer(r"(\d+)[ºª]\s+(\d+)p", rest):
                year_num, n = ym.group(1), int(ym.group(2))
                # token de ano: "1o".."9o" no Fundamental, "1a".."3a" no Medio
                suffix = "a" if level == "em" else "o"
                pages[(level, subject, f"{year_num}{suffix}")] = n
    return pages


def strip_md_inline(text):
    """Texto puro: remove negrito/italico/codigo/links e marcacoes de citacao."""
    text = re.sub(r"^>\s?", "", text, flags=re.M)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)   # [texto](url)
    text = text.replace("**", "").replace("__", "")
    text = re.sub(r"(?<!\w)\*([^*]+)\*(?!\w)", r"\1", text)
    text = text.replace("`", "")
    return text


def plain_text(block):
    """Converte um bloco markdown em texto puro, colapsando linhas em branco."""
    lines = []
    for raw in block.strip().splitlines():
        line = strip_md_inline(raw).strip()
        lines.append(line)
    # colapsa linhas em branco duplicadas e remove as das pontas
    out, prev_blank = [], True
    for line in lines:
        blank = line == ""
        if blank and prev_blank:
            continue
        out.append(line)
        prev_blank = blank
    while out and out[-1] == "":
        out.pop()
    return "\n".join(out)


def first_paragraph(block):
    """Primeiro paragrafo de um bloco (ate a primeira linha em branco)."""
    paras = re.split(r"\n\s*\n", block.strip())
    return plain_text(paras[0]) if paras else ""


def normalize_search(text):
    """Minusculas, sem acentos, espacos colapsados (busca insensivel a acento)."""
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    text = text.lower()
    return re.sub(r"\s+", " ", text).strip()


def split_sections(lesson_md):
    """Divide o markdown de um planejamento em {n_secao: texto}."""
    parts = SECTION_RE.split(lesson_md)
    # parts = [antes da 1a secao, "1", texto1, "2", texto2, ...]
    sections = {}
    for i in range(1, len(parts) - 1, 2):
        sections[int(parts[i])] = parts[i + 1]
    return sections


def parse_volume(path, pages_map, anomalies):
    vol_id = path.stem
    m = re.match(r"^(\d[oa])-(?:ano|serie)-(.+)$", vol_id)
    if not m:
        raise ValueError(f"Nome de arquivo fora do padrao: {path.name}")
    year, subject_slug = m.group(1), m.group(2)
    level = YEAR_TO_LEVEL[year]
    year_label = YEAR_TO_LABEL[year]

    text = path.read_text(encoding="utf-8")

    # --- introducao: tudo antes do primeiro "# Planejamento"
    first_plan = PLAN_RE.search(text)
    intro_md = text[: first_plan.start()] if first_plan else text

    dm = DISCIPLINA_RE.search(text)
    subject = dm.group(1) if dm else subject_slug
    subject = SUBJECT_NORMALIZE.get(subject, subject)

    pages = pages_map.get((level, subject, year))

    # --- planejamentos
    plan_matches = list(PLAN_RE.finditer(text))
    lessons = []
    for idx, pm in enumerate(plan_matches):
        n = int(pm.group(1))
        title = pm.group(2).strip()
        start = pm.start()
        end = plan_matches[idx + 1].start() if idx + 1 < len(plan_matches) else len(text)
        lesson_md = text[start:end]  # exato, sem cortar nada

        sections = split_sections(lesson_md)
        missing = [s for s in range(1, 11) if s not in sections]
        if missing:
            anomalies.append(
                {"vol": vol_id, "n": n, "title": title,
                 "missing_sections": missing})

        sec1 = sections.get(1, "")
        sec2 = sections.get(2, "")
        sec3 = sections.get(3, "")
        sec10 = sections.get(10, "")

        tema_m = TEMA_RE.search(sec1)
        tema = strip_md_inline(tema_m.group(1)).strip() if tema_m else ""
        objective = first_paragraph(sec2) if sec2 else ""
        bncc = list(dict.fromkeys(BNCC_RE.findall(sec3))) if sec3 else []
        diary = plain_text(sec10) if sec10 else ""
        # Separador `---` entre planejamentos: gruda no fim da seção 10 e
        # vira "—" literal no fim da caixa de diário na plataforma. O `md`
        # da aula carrega o mesmo separador no fim — tira dos dois (o mesmo
        # corte já era feito para a última aula no rodapé, abaixo).
        diary = re.sub(r"\n---+\s*$", "", diary).rstrip()
        lesson_md = re.sub(r"\n---+\s*$", "", lesson_md).rstrip() + "\n"

        lessons.append({
            "n": n, "title": title, "objective": objective,
            "bncc": bncc, "md": lesson_md, "diary": diary,
            "_tema": tema,  # interno, so para o indice de busca
        })

    # --- rodape do volume: o indice e a lista de materiais gerais ficam
    # no fim do arquivo, colados na ultima aula. Eles sao informacao do
    # VOLUME (a pagina do volume ja lista as aulas), nao da aula: tirar
    # da ultima aula e guardar a lista de materiais como campo do volume.
    # Sem isso o indice vira texto cru com | na pagina da aula.
    materials_md = ""
    if lessons:
        last = lessons[-1]
        m_idx = re.search(r"^# Índice dos \d+ planejamentos\s*$", last["md"], re.M)
        if m_idx:
            foot = last["md"][m_idx.start():]
            m_mat = re.search(r"^# Lista de materiais gerais.*$", foot, re.M)
            if m_mat:
                materials_md = foot[m_mat.start():].strip()
            last["md"] = re.sub(r"\n---+\s*$", "", last["md"][:m_idx.start()]).rstrip() + "\n"
            d_idx = re.search(r"# Índice dos \d+ planejamentos", last["diary"])
            if d_idx:
                last["diary"] = re.sub(r"\n---+\s*$", "", last["diary"][:d_idx.start()]).rstrip() + "\n"

    volume = {
        "id": vol_id, "level": level, "year": year, "yearLabel": year_label,
        "subject": subject, "subjectSlug": subject_slug, "pages": pages,
        "introMd": intro_md, "materialsMd": materials_md, "lessons": lessons,
    }
    return volume


def js_literal(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2)


def main():
    pages_map = parse_catalog(PACK / "catalogo-verificado-pagina-vendas.md")
    anomalies = []
    volumes = []
    files_no_5 = []

    md_files = []
    for src in SOURCES:
        md_files.extend(sorted(src.glob("*.md")))
    md_files.sort(key=lambda p: p.stem)

    for path in md_files:
        vol = parse_volume(path, pages_map, anomalies)
        if len(vol["lessons"]) != 5:
            files_no_5.append((vol["id"], len(vol["lessons"])))
        volumes.append(vol)

    # ---------- saida ----------
    VOL_DIR.mkdir(parents=True, exist_ok=True)
    for old in VOL_DIR.glob("*.js"):
        old.unlink()

    # manifest.js
    manifest = {
        "levels": [
            {"id": lid, "label": llabel,
             "years": [{"id": yid, "label": ylabel} for yid, ylabel in years]}
            for lid, llabel, years in LEVELS
        ],
        "volumes": [
            {"id": v["id"], "level": v["level"], "year": v["year"],
             "yearLabel": v["yearLabel"], "subject": v["subject"],
             "subjectSlug": v["subjectSlug"], "pages": v["pages"],
             "lessons": [l["title"] for l in v["lessons"]]}
            for v in volumes
        ],
    }
    (OUT / "manifest.js").write_text(
        "window.PACK_DATA = window.PACK_DATA || {};\n"
        "PACK_DATA.addVolume = PACK_DATA.addVolume || function (v) {\n"
        "  PACK_DATA.volumesData = PACK_DATA.volumesData || {};\n"
        "  PACK_DATA.volumesData[v.id] = v;\n"
        "};\n"
        "PACK_DATA.manifest = " + js_literal(manifest) + ";\n",
        encoding="utf-8")

    # volumes/<id>.js
    for v in volumes:
        vol_out = {k: val for k, val in v.items() if k != "_tema"}
        vol_out["lessons"] = [
            {k: val for k, val in lesson.items() if k != "_tema"}
            for lesson in v["lessons"]
        ]
        (VOL_DIR / f"{v['id']}.js").write_text(
            "window.PACK_DATA = window.PACK_DATA || {};\n"
            f"PACK_DATA.addVolume({js_literal(vol_out)});\n",
            encoding="utf-8")

    # search-index.js
    index = []
    for v in volumes:
        for lesson in v["lessons"]:
            raw = " ".join([lesson["title"], lesson["_tema"],
                            lesson["objective"], " ".join(lesson["bncc"])])
            index.append({
                "id": f"{v['id']}#{lesson['n']}",
                "vol": v["id"], "n": lesson["n"], "title": lesson["title"],
                "subject": v["subject"], "yearLabel": v["yearLabel"],
                "level": v["level"], "text": normalize_search(raw),
            })
    (OUT / "search-index.js").write_text(
        "window.PACK_DATA = window.PACK_DATA || {};\n"
        "PACK_DATA.searchIndex = " + js_literal(index) + ";\n",
        encoding="utf-8")

    # ---------- relatorio ----------
    n_lessons = sum(len(v["lessons"]) for v in volumes)
    n_empty_md = sum(1 for v in volumes for l in v["lessons"] if not l["md"].strip())
    n_empty_diary = sum(1 for v in volumes for l in v["lessons"] if not l["diary"].strip())
    n_no_pages = sum(1 for v in volumes if v["pages"] is None)
    n_no_bncc = sum(1 for v in volumes for l in v["lessons"] if not l["bncc"])
    n_no_objective = sum(1 for v in volumes for l in v["lessons"] if not l["objective"])

    report = {
        "volumes": len(volumes),
        "lessons": n_lessons,
        "files_without_5_lessons": files_no_5,
        "anomalies_missing_sections": anomalies,
        "empty_md": n_empty_md,
        "empty_diary": n_empty_diary,
        "volumes_without_pages": n_no_pages,
        "lessons_without_bncc": n_no_bncc,
        "lessons_without_objective": n_no_objective,
    }
    (BASE / "tools" / "build_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Volumes: {len(volumes)}")
    print(f"Planejamentos: {n_lessons}")
    print(f"Arquivos sem 5 planejamentos: {files_no_5 or 'nenhum'}")
    print(f"Planejamentos com secoes faltando: {len(anomalies)}")
    for a in anomalies:
        print(f"  - {a['vol']}#{a['n']} '{a['title']}': faltam secoes {a['missing_sections']}")
    print(f"md vazios: {n_empty_md} | diary vazios: {n_empty_diary} | "
          f"volumes sem paginas: {n_no_pages} | sem BNCC: {n_no_bncc} | "
          f"sem objetivo: {n_no_objective}")


if __name__ == "__main__":
    main()
