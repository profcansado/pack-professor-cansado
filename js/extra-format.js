// PackExtras — formata o texto bruto dos extras (extração de PDF) em HTML
// desenhado: cartões de metadados, seções com hierarquia, passos numerados,
// questões, gabarito e notas. Não altera os dados: só apresentação.
// Uso: PackExtras.format(texto) -> string HTML (já escapada onde precisa).
const PackExtras = (function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function inline(s) {
    let out = esc(s);
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    return out;
  }
  const SYM = "[✎✦★♥◆●■▲◎◷✉✓❖✿]";
  function stripSym(s) { return String(s).replace(new RegExp("^\\s*" + SYM + "\\s*"), "").trim(); }

  const SECTION_KIND = {
    "PASSO A PASSO": "steps",
    "OBJETIVO": "objective",
    "DICA DO PROFESSOR": "tip",
    "VARIAÇÃO": "variation",
    "MATERIAIS": "materials",
    "COMO REGISTRAR NO DIÁRIO": "diary",
    "COMO ADAPTAR": "default",
    "COMO USAR": "default",
    "COMO APLICAR": "default",
    "EXEMPLO DE RESULTADO": "sample",
    "VAMOS CONVERSAR?": "questions",
    "ANOTAÇÕES DO PROFESSOR": "notes",
    "HABILIDADE BNCC TRABALHADA": "bncc",
    "CRITÉRIOS DE CORREÇÃO": "teacher",
    "CRITÉRIOS DE CORREÇÃO — PARA O PROFESSOR": "teacher",
    "GABARITO": "teacher",
    "GABARITO — SOMENTE PARA O PROFESSOR": "teacher",
    "PARA FECHAR": "closing",
    "TRECHO": "default",
  };
  const SECTION_LABEL = {
    steps: "Passo a passo", objective: "Objetivo", tip: "Dica do professor",
    variation: "Variação", materials: "Materiais", diary: "Como registrar no diário",
    sample: "Exemplo de resultado", questions: "Vamos conversar?",
    notes: "Anotações do professor", bncc: "Habilidade BNCC trabalhada",
    teacher: "", closing: "Para fechar", default: "",
  };
  // Caixa visual por tipo de seção (a seção de passos não tem caixa própria).
  const BOX_KIND = {
    tip: "x-box-tip", diary: "x-box-diary", variation: "x-box-var",
    sample: "x-box-sample", teacher: "x-teacher", notes: "x-box-notes",
    objective: "x-box-objective", bncc: "x-box-bncc",
  };
  // Seções "só para o professor": caixa tracejada com selo.
  const TEACHER_SECTIONS = new Set(["CRITÉRIOS DE CORREÇÃO", "CRITÉRIOS DE CORREÇÃO — PARA O PROFESSOR", "GABARITO", "GABARITO — SOMENTE PARA O PROFESSOR"]);

  function isAllCaps(s) {
    const t = stripSym(s);
    return t.length >= 3 && t.length <= 70 && !/[a-zà-ÿ]/.test(t) && /[A-ZÀ-Ý]/.test(t);
  }
  function sectionOf(line) {
    const t = stripSym(line);
    if (SECTION_KIND[t]) return t;
    // "G ABARITO" (espaço espúrio da extração) -> "GABARITO"
    const deglitch = t.replace(/^([A-Z])\s+(?=[A-Z]{4})/, "$1");
    if (SECTION_KIND[deglitch]) return deglitch;
    // "PARA QUE SERVE:" / "COMO USAR:" etc. com dois-pontos no fim
    if (/^[A-ZÀ-Ý][A-ZÀ-Ý\s—–?-]{2,}:$/.test(t)) return t;
    // Gabarito / critérios com sufixo de ano/matéria ("GABARITO — 6º ANO · ARTE")
    if (/^GABARITO\b/.test(t)) return "GABARITO";
    if (/^CRITÉRIOS DE CORREÇÃO\b/.test(t)) return "CRITÉRIOS DE CORREÇÃO";
    // Folha do aluno (kit de diagnósticos): passos numerados da folha.
    if (/^FOLHA DO ALUNO\b/.test(t)) return t;
    return null;
  }
  function sectionKind(key) {
    if (SECTION_KIND[key]) return SECTION_KIND[key];
    if (/^FOLHA DO ALUNO\b/.test(key)) return "steps";
    if (/^PARA QUE SERVE/.test(key)) return "intro-label";
    return "default";
  }

  // Divide um texto corrido em frases (para reconstruir passos de dinâmica).
  // Só corta depois de . ! ? … quando o próximo trecho começa com maiúscula,
  // aspas, dígito ou parêntese — aspas de fala no meio da frase não cortam.
  function splitSentences(text) {
    const out = [];
    const re = /[\s\S]*?[.!?…]["”)]?(?=\s+[A-ZÀ-Ý0-9“"(\[]|\s*$)/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const s = m[0].trim();
      if (s) out.push(s);
      if (re.lastIndex >= text.length) break;
    }
    const rest = text.slice(out.join(" ").length).trim();
    if (rest) out.push(rest);
    return out;
  }

  // Junta linhas quebradas da extração num texto corrido.
  function joinLines(lines) {
    return lines.map(l => l.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }
  // Junta linhas de um parágrafo: continua enquanto a linha anterior não
  // termina com pontuação de frase.
  function joinParagraph(lines) {
    let out = "";
    for (const raw of lines) {
      const t = raw.trim();
      if (!t) continue;
      out = out ? out + " " + t : t;
    }
    return out.replace(/\s+/g, " ").trim();
  }

  function parseSteps(lines) {
    // Estilo kit: "1. Texto" / "1) Texto"
    const kitRe = /^\s*\d{1,2}[.)]\s+/;
    // Estilo atividades: "01 Texto"
    const numRe = /^\s*\d{2}\s+/;
    const hasKit = lines.filter(l => kitRe.test(l)).length >= 2;
    const hasNum = lines.filter(l => numRe.test(l)).length >= 2;
    if (hasKit || hasNum) {
      const re = hasKit ? kitRe : numRe;
      const steps = [];
      let cur = null;
      for (const raw of lines) {
        const t = raw.trim();
        if (!t) continue;
        if (re.test(raw)) {
          if (cur) steps.push(cur);
          cur = t.replace(/^\d{1,2}[.)]?\s+/, "");
        } else if (cur !== null) {
          cur += " " + t;
        } else {
          cur = t;
        }
      }
      if (cur) steps.push(cur);
      return { steps: steps.map(s => s.replace(/\s+/g, " ").trim()).filter(Boolean), ok: true };
    }
    // Estilo dinâmicas FII/EM: o número lidera cada passo (" 1     Texto..."),
    // e a continuação vem indentada na linha seguinte. Um passo pode ter
    // mais de uma frase — por isso o número (e não a frase) delimita.
    const leadRe = /^\s*\d{1,2}\s{2,}\S/;
    const firstStepLine = lines.find(l => l.trim());
    if (firstStepLine && leadRe.test(firstStepLine)) {
      const steps = [];
      let cur = null;
      for (const raw of lines) {
        const t = raw.trim();
        if (!t) continue;
        const m = t.match(/^(\d{1,2})\s{2,}(.*)$/);
        if (m) { if (cur) steps.push(cur); cur = m[2].trim(); }
        else if (cur !== null) cur += " " + t;
        else cur = t;
      }
      if (cur) steps.push(cur);
      return { steps: steps.map(s => s.replace(/\s+/g, " ").trim()).filter(Boolean), ok: true };
    }
    // Estilo dinâmicas FI: números soltos ou no início da linha, intercalados.
    // Remove os marcadores, junta o texto e reconstroi os passos por frase.
    // ("✓" solto no fim de uma linha é artefato da extração e é ignorado.)
    const nums = [];
    const cleaned = [];
    for (const raw of lines) {
      const t = raw.trim();
      if (!t) continue;
      if (/^\d{1,2}\s*[✓✔✗×]?$/.test(t)) { nums.push(Number(t.match(/\d+/)[0])); continue; }
      const m = t.match(/^(\d{1,2})\s{2,}(.*)$/);
      if (m) {
        nums.push(Number(m[1]));
        const rest = m[2].trim().replace(/^[✓✔✗×]\s*/, "").trim();
        if (rest) cleaned.push(rest);
        continue;
      }
      cleaned.push(t);
    }
    const text = joinLines(cleaned);
    const sentences = splitSentences(text);
    const maxNum = nums.length ? Math.max.apply(null, nums) : 0;
    if (maxNum > 0 && sentences.length === maxNum) {
      return { steps: sentences, ok: true };
    }
    // Fallback: devolve o texto corrido como parágrafos (sem numeração falsa).
    return { steps: [], ok: false, fallbackText: text };
  }

  function parseHeaderCols(headerLine, valueLine) {
    const LABEL_FIX = { "SÉRIE INDICADA": "Série indicada", "TEMPO": "Tempo", "MATERIAIS": "Materiais" };
    const labels = headerLine.split(/\s{2,}/).map(s => s.trim()).filter(Boolean);
    if (labels.length < 2) return null;
    const cols = [];
    let pos = 0;
    for (let i = 0; i < labels.length; i++) {
      const at = headerLine.indexOf(labels[i], pos);
      const next = i + 1 < labels.length ? headerLine.indexOf(labels[i + 1], at + labels[i].length) : valueLine.length;
      const val = (valueLine || "").slice(at, next).trim().replace(/\s+/g, " ");
      cols.push({ label: LABEL_FIX[labels[i]] || labels[i], value: val });
      pos = at + labels[i].length;
    }
    if (!cols.some(c => c.value)) return null;
    return cols;
  }

  function formatWithStats(text) {
    const stats = { stepsOk: 0, stepsFallback: 0, blocks: 0, types: {} };
    const html = format(text, stats);
    return { html, stats };
  }

  function format(text, stats) {
    let rawLines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
    // remove linhas vazias do fim
    while (rawLines.length && !rawLines[rawLines.length - 1].trim()) rawLines.pop();
    // Artefatos da ilustração do PDF: linhas muito indentadas (coluna da
    // direita) com o rótulo "Ilustração da dinâmica" ou falas soltas curtas
    // ("Oi!", "?", "~~~"). As citações reais são longas e ficam.
    rawLines = rawLines.filter(l => {
      const ind = (l.match(/^ +/) || [""])[0].length;
      if (ind < 40) return true;
      const t = l.trim();
      if (/^Ilustração (da|do|de|dos|das) /.test(t)) return false;
      if (t.length <= 4) return false;
      return true;
    });
    const blocks = [];
    let i = 0;
    let section = null; // {key, kind}

    function pushSection(key, origLabel) {
      const kind = sectionKind(key);
      const label = SECTION_LABEL[kind] || key.charAt(0) + key.slice(1).toLowerCase();
      section = { key, kind };
      blocks.push({ type: "section", key, kind, label, origLabel: origLabel || key, teacher: TEACHER_SECTIONS.has(key) });
    }
    function isSectionLine(line) {
      const t = stripSym(line);
      if (/^[A-Za-z]\)\s/.test(t)) return null; // "B) 1/3" não é seção
      if (t.endsWith(",") || t.endsWith(".")) return null; // verso de poema
      const key = sectionOf(line);
      if (key) return key;
      return null;
    }

    // ---------- topo do item (antes da primeira seção) ----------
    // Cabeçalho numa só linha (dinâmicas FII/EM): "Série: 6º ano  Tempo: 15 min  Materiais: Nenhum"
    {
      let hi = -1, m = null;
      for (let k = 0; k < 3 && k < rawLines.length; k++) {
        m = rawLines[k].match(/Série:\s*(.+?)\s+Tempo:\s*(.+?)\s+Materiais:\s*(.+)$/i);
        if (m) { hi = k; break; }
      }
      if (hi >= 0) {
        blocks.push({ type: "cols", cols: [
          { label: "Série indicada", value: m[1].trim() },
          { label: "Tempo", value: m[2].trim() },
          { label: "Materiais", value: m[3].trim() },
        ]});
        i = hi + 1;
      }
    }
    // Cabeçalho em colunas (dinâmicas): SÉRIE INDICADA / TEMPO / MATERIAIS.
    // Alguns itens trazem antes uma linha solta de página/categoria ("11 ... DESAFIO EM EQUIPE").
    {
      let hi = -1;
      for (let k = 0; k < 3 && k < rawLines.length; k++) {
        if (/SÉRIE INDICADA/.test(rawLines[k]) && /TEMPO/.test(rawLines[k])) { hi = k; break; }
      }
      if (hi >= 0) {
        if (hi > 0) {
          const stray = rawLines.slice(0, hi).map(l => l.replace(/^\s*\d+\s*/, "").trim()).filter(Boolean).join(" ");
          if (stray) blocks.push({ type: "category", label: stray });
        }
        const cols = parseHeaderCols(rawLines[hi], rawLines[hi + 1] || "");
        if (cols) { blocks.push({ type: "cols", cols }); i = hi + 2; }
      }
    }
    // Linha de meta com " · " (avaliações, kit, prompts)
    if (i < rawLines.length && /Tempo sugerido:/.test(rawLines[i])) {
      const chips = rawLines[i].split("·").map(s => s.trim()).filter(Boolean)
        .map(s => { const m = s.match(/^([^:]+):\s*(.+)$/); return m ? { label: m[1].trim(), value: m[2].trim() } : { label: "", value: s }; });
      blocks.push({ type: "meta", chips }); i++;
    }
    // Linha de categoria com símbolo (★ PLANEJAMENTO, ♥ ACOLHIMENTO · ..., ◎ DIAGNÓSTICO · ...)
    // (o selo "✦ PROMPT" não entra aqui: é tratado no corpo.)
    if (i < rawLines.length && /^\s*[✎✦★♥◆●■▲◎◷✉✓]/.test(rawLines[i]) && !/PROMPT/.test(rawLines[i])) {
      const t = rawLines[i].trim();
      if (/·/.test(t)) {
        const parts = t.split("·").map(s => stripSym(s)).filter(Boolean);
        blocks.push({ type: "meta", chips: parts.map((p, ix) => ({ label: ix === 0 ? "" : "", value: p })) });
      } else {
        blocks.push({ type: "category", label: stripSym(t) });
      }
      i++;
    }
    // Linha de meta com "•" (Língua Portuguesa • Fundamental I...)
    if (i < rawLines.length && /•/.test(rawLines[i]) && !/^\s*•/.test(rawLines[i]) && rawLines[i].trim().length < 90) {
      const parts = rawLines[i].split("•").map(s => s.trim()).filter(Boolean);
      if (parts.length >= 2) { blocks.push({ type: "meta", chips: parts.map(p => ({ label: "", value: p })) }); i++; }
    }
    // Linha do autor (leituras)
    if (i < rawLines.length && /DOMÍNIO PÚBLICO/.test(rawLines[i])) {
      blocks.push({ type: "author", text: rawLines[i].trim() }); i++;
    }

    // ---------- corpo ----------
    let buf = []; // linhas de parágrafo em curso
    let bullets = [];
    let questions = [];
    let curQ = null;
    let stepsBuf = [];
    function flushPara() {
      if (buf.length) { blocks.push({ type: "para", text: joinParagraph(buf) }); buf = []; }
    }
    function flushBullets() {
      if (bullets.length) { blocks.push({ type: "bullets", items: bullets }); bullets = []; }
    }
    function flushQuestions() {
      if (curQ) { questions.push(curQ); curQ = null; }
      if (questions.length) { blocks.push({ type: "questions", items: questions }); questions = []; }
    }
    function flushSteps() {
      if (!stepsBuf.length) return;
      const r = parseSteps(stepsBuf);
      stepsBuf = [];
      if (r.ok && r.steps.length) { blocks.push({ type: "steps", items: r.steps }); if (stats) stats.stepsOk++; }
      else if (r.fallbackText) { blocks.push({ type: "para", text: r.fallbackText }); if (stats) stats.stepsFallback++; }
    }

    while (i < rawLines.length) {
      const raw = rawLines[i];
      const t = raw.trim();
      if (!t) { flushPara(); flushBullets(); i++; continue; }

      // DICA + VARIAÇÃO em duas colunas (extração de PDF): uma linha traz os
      // dois cabeçalhos e as linhas seguintes intercalam as duas colunas.
      if (/DICA DO PROFESSOR/.test(raw) && /VARIAÇÃO/.test(raw)) {
        flushPara(); flushBullets(); flushQuestions(); flushSteps();
        const cut = raw.indexOf("VARIAÇÃO");
        const bar = raw.lastIndexOf("■", cut);
        const boundary = bar >= 0 ? bar : cut;
        const left = [], right = [];
        let j = i + 1;
        while (j < rawLines.length) {
          const l = rawLines[j];
          if (!l.trim()) break;
          if (isSectionLine(l)) break;
          const tt = l.trim();
          if (/^Combine as regras/.test(tt) || /^Dobre ou recorte/.test(tt)) break;
          const lp = l.slice(0, boundary).trim();
          const rp = l.slice(boundary).replace(/^■\s*/, "").trim();
          if (lp) left.push(lp);
          if (rp) right.push(rp);
          j++;
        }
        if (left.length) { pushSection("DICA DO PROFESSOR"); blocks.push({ type: "para", text: joinParagraph(left) }); }
        if (right.length) { pushSection("VARIAÇÃO"); blocks.push({ type: "para", text: joinParagraph(right) }); }
        i = j; continue;
      }

      // Seção nova?
      const secKey = isSectionLine(raw);
      if (secKey) {
        flushPara(); flushBullets(); flushQuestions(); flushSteps();
        pushSection(secKey, stripSym(raw)); i++; continue;
      }

      // Linha de selo do prompt ("✦ PROMPT ... Gemini gratuito")
      if (/✦\s*PROMPT/.test(raw)) {
        flushPara(); flushBullets();
        blocks.push({ type: "prompt-seal" }); i++; continue;
      }
      // "PARA QUE SERVE:" com texto na mesma linha ou nas seguintes
      if (/^PARA QUE SERVE:/.test(t) || /^Para que serve:/.test(t)) {
        flushPara();
        const after = t.replace(/^Para que serve:/i, "").trim();
        const lines = after ? [after] : [];
        let j = i + 1;
        while (j < rawLines.length && rawLines[j].trim() && !isSectionLine(rawLines[j]) && !/✦\s*PROMPT/.test(rawLines[j])) { lines.push(rawLines[j]); j++; }
        blocks.push({ type: "intro", label: "Para que serve", text: joinParagraph(lines) });
        i = j; continue;
      }
      // Campos de preenchimento sem dois-pontos (avaliações FII/EM): "Nome ... Data" / "Turma ... Nº ... Nota _____ / 10,0"
      if (/^\s*Nome\s{2,}Data\s*$/.test(raw)) {
        flushPara();
        const fields = [{ label: "Nome", value: "" }, { label: "Data", value: "" }];
        const next = rawLines[i + 1] || "";
        if (/Turma/.test(next) && /Nota/.test(next)) {
          fields.push({ label: "Turma", value: "" });
          fields.push({ label: "Nº", value: "" });
          const mn = next.match(/Nota\s*(.+)$/);
          fields.push({ label: "Nota", value: mn ? mn[1].trim() : "" });
          i += 2;
        } else i += 1;
        blocks.push({ type: "form", fields });
        continue;
      }
      // Campos de preenchimento (avaliação / folha do aluno): Nome / Turma / Data / Pontuação
      if (/Nome:/.test(raw) && /(Turma:|Data:|Pontuação:)/.test(raw)) {
        flushPara();
        const fields = [];
        const scan = (line) => {
          for (const lab of ["Nome", "Turma", "Data", "Pontuação"]) {
            const m = line.match(new RegExp(lab + ":\\s*([^A-ZÀ-Ý]*?)(?=\\s*(?:Nome|Turma|Data|Pontuação):|$)"));
            if (m && !fields.some(f => f.label === lab)) {
              fields.push({ label: lab, value: (m[1] || "").trim() });
            }
          }
        };
        scan(raw);
        const next = rawLines[i + 1] || "";
        if (/Data:|Pontuação:/.test(next) && !/Nome:/.test(next)) { scan(next); i += 2; } else i += 1;
        blocks.push({ type: "form", fields });
        continue;
      }
      // Linha "chave: valor" (Objetivo:, Materiais:, BNCC:, Habilidade BNCC trabalhada:, Código da habilidade:)
      const kv = t.match(/^(Objetivo|Materiais|BNCC|Tempo sugerido|Pontuação total|Habilidade BNCC(?: trabalhada)?|Código da habilidade):\s*(.+)$/);
      if (kv && section !== "steps") {
        flushPara(); flushBullets();
        const lines = [kv[2]];
        let j = i + 1;
        // A continuação é só o texto enrolado: pára em nova chave, campo de
        // preenchimento, questão, seção, bullet ou alternativa.
        while (j < rawLines.length && rawLines[j].trim() && !isSectionLine(rawLines[j])
          && !/^\s*(•|\d+[.)]|[a-z]\))/.test(rawLines[j])
          && !/^(Objetivo|Materiais|BNCC|Tempo sugerido|Pontuação total|Habilidade BNCC|Código da habilidade):/.test(rawLines[j].trim())
          && !/Nome:/.test(rawLines[j]) && !/^\s*Nome\s{2,}Data\s*$/.test(rawLines[j])
          && !/^Questão\s+\d+\s*\(/.test(rawLines[j].trim())) { lines.push(rawLines[j]); j++; }
        const kind = kv[1] === "Objetivo" ? "objective" : (/BNCC/.test(kv[1]) ? "bncc" : "kv");
        blocks.push({ type: kind, label: kv[1], text: joinParagraph(lines) });
        i = j; continue;
      }
      // Citação (linha toda entre aspas)
      if (/^“[^”]{10,}”\.?$/.test(t)) {
        flushPara(); flushBullets();
        blocks.push({ type: "quote", text: t }); i++; continue;
      }
      // Nota de fechamento conhecida
      if (/^Combine as regras antes de começar/.test(t) || /^Dobre ou recorte esta caixa/.test(t)) {
        flushPara(); flushBullets();
        blocks.push({ type: "note", text: t }); i++; continue;
      }
      // Linha BNCC sem dois-pontos ("BNCC — EF15LP03: DESCRIÇÃO..."): vira bloco BNCC.
      if (/^BNCC\b/.test(t)) {
        flushPara(); flushBullets();
        const lines = [t];
        let j = i + 1;
        while (j < rawLines.length && rawLines[j].trim() && !isSectionLine(rawLines[j]) && !/^\s*(•|\d+[.)]|[a-z]\))/.test(rawLines[j])) { lines.push(rawLines[j]); j++; }
        const text = joinParagraph(lines).replace(/^BNCC\s*[—–-]?\s*/, "");
        const m = text.match(/^([A-Z]{2}\d{2}[A-Z]{2,3}\d{2,3})[:\s—–-]*\s*(.+)$/);
        blocks.push(m ? { type: "bncc", code: m[1], text: m[2] } : { type: "bncc", text });
        i = j; continue;
      }
      // Conteúdo conforme a seção atual
      const kind = section ? section.kind : null;
      if (kind === "steps") {
        stepsBuf.push(raw); i++; continue;
      }
      if (kind === "bncc") {
        flushPara();
        const lines = [raw];
        let j = i + 1;
        while (j < rawLines.length && rawLines[j].trim() && !isSectionLine(rawLines[j]) && !/^\s*\d+[.)]\s+/.test(rawLines[j])) { lines.push(rawLines[j]); j++; }
        const text = joinParagraph(lines);
        const m = text.match(/^([A-Z]{2}\d{2}[A-Z]{2,3}\d{2,3})\s*[—–-]\s*(.+)$/);
        blocks.push(m ? { type: "bncc", code: m[1], text: m[2] } : { type: "para", text });
        // A seção BNCC tem um só bloco; o que vem depois (questões) não é BNCC.
        section = { key: section.key, kind: "default" };
        i = j; continue;
      }
      if (kind === "teacher" && /GABARITO/.test(section.key)) {
        const m = t.match(/^(\d+)[.)]\s+(.+)$/);
        if (m) {
          flushPara();
          blocks.push({ type: "answer", num: m[1], text: m[2].trim() });
          i++; continue;
        }
      }
      if (kind === "teacher" || kind === "default" || kind === "questions" || kind === "sample" || kind === "notes") {
        // bullets "•"
        if (/^•\s+/.test(t)) {
          flushPara();
          const lines = [t.replace(/^•\s+/, "")];
          let j = i + 1;
          while (j < rawLines.length && rawLines[j].trim() && !isSectionLine(rawLines[j]) && !/^\s*•\s+/.test(rawLines[j]) && !/^\s*\d+[.)]\s+/.test(rawLines[j])) { lines.push(rawLines[j]); j++; }
          bullets.push(joinParagraph(lines));
          i = j; continue;
        }
      }
      // Questões numeradas (avaliações, fora de seção de passos)
      if (kind !== "steps") {
        const qm = t.match(/^(\d+)[.)]\s+(.+)$/);
        if (qm && (kind === null || kind === "default" || kind === "bncc")) {
          flushPara(); flushBullets();
          if (curQ) questions.push(curQ);
          curQ = { num: qm[1], text: qm[2].trim(), options: [], matches: [] };
          i++; continue;
        }
        // Formato FII/EM: "Questão 1 (1.0 ponto)" + texto na linha seguinte.
        const qm2 = t.match(/^Questão\s+(\d+)\s*\(([^)]+)\)\s*(.*)$/);
        if (qm2 && (kind === null || kind === "default" || kind === "bncc")) {
          flushPara(); flushBullets();
          if (curQ) questions.push(curQ);
          curQ = { num: qm2[1], points: qm2[2].trim(), text: (qm2[3] || "").trim(), options: [], matches: [] };
          i++; continue;
        }
        if (curQ) {
          const om = t.match(/^([a-z])\)\s+(.+)$/);
          if (om) { curQ.options.push({ letter: om[1], text: om[2].trim() }); i++; continue; }
          const mm = t.match(/^(\d+)[.)]\s+(.+?)\s{2,}([a-z])\)\s+(.+)$/);
          if (mm) { curQ.matches.push({ left: mm[2].trim(), rightLetter: mm[3], right: mm[4].trim() }); i++; continue; }
          // continuação da questão
          curQ.text += " " + t; i++; continue;
        }
      }
      // Linha de marcadores (linha do tempo "2010 ... 2020 ... HOJE ... 2030"):
      // vários tokens curtos separados por espaços largos.
      if (isAllCaps(raw) && !isSectionLine(raw)) {
        const parts = t.split(/\s{2,}/).map(s => s.trim()).filter(Boolean);
        if (parts.length >= 2 && parts.every(p => p.length <= 14)) {
          flushPara(); flushBullets();
          blocks.push({ type: "timeline", items: parts });
          i++; continue;
        }
      }
      // Verso de poema: corrida de 3+ linhas em caixa alta (não-seção).
      // Fica DEPOIS do despacho por seção: respostas de gabarito e
      // alternativas em caixa alta ("3. CA-SA; BO-LA; GA-TO.") não são verso.
      if (isAllCaps(raw) && !isSectionLine(raw)) {
        let run = 0;
        while (i + run < rawLines.length && isAllCaps(rawLines[i + run]) && !isSectionLine(rawLines[i + run]) && !rawLines[i + run].trim().endsWith("?")) run++;
        if (run >= 3) {
          flushPara(); flushBullets();
          blocks.push({ type: "verse", lines: rawLines.slice(i, i + run).map(l => l.trim()) });
          i += run; continue;
        }
        // Linha avulsa em caixa alta (ex.: título de bilhete): vira título.
        // (alternativas de questão, "B) 1/3", não entram aqui.)
        if (!/^[A-E]\)\s/.test(t)) {
          flushPara(); flushBullets();
          blocks.push({ type: "title", text: stripSym(t) });
          i++; continue;
        }
      }
      buf.push(raw);
      i++;
    }
    flushPara(); flushBullets(); flushQuestions(); flushSteps();

    // ---------- render ----------
    function secHead(b) {
      let label;
      if (b.teacher) label = b.origLabel || b.label;
      else if (/^FOLHA DO ALUNO/.test(b.key)) label = b.origLabel || b.label;
      else label = SECTION_LABEL[b.kind] || b.label;
      if (b.kind === "teacher") return `<h3 class="x-sec x-sec-teacher"><span class="x-seal-teacher">Só para o professor</span> ${esc(label)}</h3>`;
      return `<h3 class="x-sec">${esc(label)}</h3>`;
    }
    let html = "";
    let openBox = null;
    function closeBox() { if (openBox) { html += "</div>"; openBox = null; } }
    let openPrompt = false;
    function closePrompt() { if (openPrompt) { html += "</div>"; openPrompt = false; } }
    const TOP_TYPES = new Set(["category", "title", "author", "meta", "cols", "form", "intro", "prompt-seal"]);
    for (const b of blocks) {
      if (b.type === "section") {
        closeBox(); closePrompt();
        const box = BOX_KIND[b.kind];
        if (box) { html += `<div class="${box}">`; openBox = box; }
        html += secHead(b);
        if (b.kind === "notes") html += `<div class="x-notes-lines" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>`;
        continue;
      }
      if (b.type === "prompt-seal") {
        closeBox(); closePrompt();
        html += `<div class="x-prompt-seal"><span class="x-seal">✦ PROMPT</span><span class="x-prompt-free">Gemini gratuito</span></div><div class="x-prompt-box">`;
        openPrompt = true;
        continue;
      }
      if (TOP_TYPES.has(b.type)) { closeBox(); closePrompt(); }
      switch (b.type) {
        case "category":
          html += `<p class="x-category">${esc(b.label)}</p>`; break;
        case "title":
          html += `<p class="x-title">${esc(b.text)}</p>`; break;
        case "author":
          html += `<p class="x-author">${esc(b.text)}</p>`; break;
        case "meta":
          html += `<div class="x-meta">${b.chips.map(c => `<span class="x-chip">${c.label ? `<b>${esc(c.label)}:</b> ` : ""}${esc(c.value)}</span>`).join("")}</div>`; break;
        case "cols":
          html += `<div class="x-cols">${b.cols.map(c => `<div class="x-col"><span class="x-col-label">${esc(c.label)}</span><span class="x-col-value">${esc(c.value)}</span></div>`).join("")}</div>`; break;
        case "form":
          html += `<div class="x-form">${b.fields.map(f => `<div class="x-field"><span class="x-field-label">${esc(f.label)}:</span><span class="x-field-line">${esc(f.value)}</span></div>`).join("")}</div>`; break;
        case "intro":
          html += `<p class="x-intro"><b>${esc(b.label)}:</b> ${inline(b.text)}</p>`; break;
        case "para":
          html += `<p class="x-para">${inline(b.text)}</p>`; break;
        case "objective":
          html += `<p class="x-objective">${inline(b.text)}</p>`; break;
        case "kv":
          html += `<p class="x-kv"><b>${esc(b.label)}:</b> ${inline(b.text)}</p>`; break;
        case "bncc": {
          const code = b.code || (b.text.match(/^([A-Z]{2}\d{2}[A-Z]{2,3}\d{2,3})\s*[—–-]\s*/) || [])[1];
          const text = b.code ? b.text : b.text.replace(/^[A-Z]{2}\d{2}[A-Z]{2,3}\d{2,3}\s*[—–-]\s*/, "");
          html += `<p class="x-bncc">${code ? `<span class="bncc-code">${esc(code)}</span> ` : `<b>Habilidade BNCC:</b> `}${inline(text)}</p>`;
          break;
        }
        case "timeline":
          html += `<div class="x-timeline">${b.items.map(s => `<span class="x-tl-item">${esc(s)}</span>`).join(`<span class="x-tl-arrow" aria-hidden="true">→</span>`)}</div>`; break;
        case "steps":
          html += `<ol class="x-steps">${b.items.map(s => `<li>${inline(s)}</li>`).join("")}</ol>`; break;
        case "bullets":
          html += `<ul class="x-bullets">${b.items.map(s => `<li>${inline(s)}</li>`).join("")}</ul>`; break;
        case "questions":
          html += b.items.map(q => `<div class="x-question"><p class="x-q-text"><span class="x-q-num">${esc(q.num)}</span> ${q.points ? `<span class="x-q-points">${esc(q.points)}</span> ` : ""}${inline(q.text)}</p>` +
            (q.options.length ? `<div class="x-options">${q.options.map(o => `<span class="x-option"><b>${esc(o.letter)})</b> ${inline(o.text)}</span>`).join("")}</div>` : "") +
            (q.matches.length ? `<div class="x-match">${q.matches.map(m => `<div class="x-match-row"><span>${inline(m.left)}</span><span class="x-match-arrow">→</span><span><b>${esc(m.rightLetter)})</b> ${inline(m.right)}</span></div>`).join("")}</div>` : "") +
            `</div>`).join("");
          break;
        case "answer":
          html += `<p class="x-answer"><span class="x-q-num">${esc(b.num)}</span> ${inline(b.text)}</p>`; break;
        case "quote":
          html += `<blockquote class="x-quote">${inline(b.text)}</blockquote>`; break;
        case "verse":
          html += `<div class="x-verse">${b.lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>`; break;
        case "note":
          html += `<p class="x-note">${inline(b.text)}</p>`; break;
        default:
          html += `<p class="x-para">${inline(b.text || "")}</p>`;
      }
    }
    closeBox(); closePrompt();
    if (stats) {
      stats.blocks = blocks.length;
      for (const b of blocks) stats.types[b.type] = (stats.types[b.type] || 0) + 1;
    }
    return html;
  }

  return { format, formatWithStats };
})();
