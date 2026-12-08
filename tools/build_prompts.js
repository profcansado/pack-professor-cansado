// Extrai os prompts prontos do Pack para data/prompts.js (uso na rota #/prompts).
// Fontes: seção 9 ("Como fazer com Gemini gratuito + Flow gratuito") de cada
// planejamento em data/volumes/*.js + os 2 extras de prompts em data/extras.js.
// Não inventa nada: só recorta o texto que já existe nas fontes.
// Uso: node tools/build_prompts.js
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

function norm(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function clean(s) {
  return String(s || "").replace(/\s+/g, " ").trim();
}

// Categoria por palavras-chave do texto do prompt.
function inferCat(text) {
  const t = norm(text);
  if (/\bavaliar|avaliacao|prova|nota|verificar (se|o que)|rubrica|gabarito|corrigir|correcao\b/.test(t)) return "avaliar";
  if (/\badapt|inclus|dificuldade|deficiencia|tdah|autismo|acessib/.test(t)) return "adaptar";
  if (/\batividade|folha|exercicio|imprim|ficha|caca-palavras|cruzadinha|jogo\b/.test(t)) return "atividade";
  if (/\brelatorio|registro|diario|parecer|ata\b/.test(t)) return "relatorio";
  if (/\bpergunta|revisao|roteiro de|quiz|revisar\b/.test(t)) return "revisao";
  return "planejar";
}

const CAT_LABEL = {
  planejar: "Planejar aula",
  atividade: "Criar atividade",
  avaliar: "Avaliar",
  adaptar: "Adaptar e incluir",
  revisao: "Revisão e perguntas",
  relatorio: "Relatórios e registros",
};

// ---------- 1. prompts das aulas (seção 9) ----------
global.window = {};
global.PACK_DATA = { volumesData: {} };
PACK_DATA.addVolume = (v) => { PACK_DATA.volumesData[v.id] = v; };

const volFiles = fs.readdirSync(path.join(root, "data", "volumes")).filter(f => f.endsWith(".js"));
const prompts = [];
let lessonsTotal = 0, lessonsWithPrompt = 0, lessonsWithout = [];

for (const f of volFiles) {
  eval(fs.readFileSync(path.join(root, "data", "volumes", f), "utf8"));
}
for (const id of Object.keys(PACK_DATA.volumesData)) {
  const v = PACK_DATA.volumesData[id];
  for (const lesson of v.lessons || []) {
    lessonsTotal++;
    const md = lesson.md || "";
    const i9 = md.indexOf("## 9.");
    if (i9 < 0) { lessonsWithout.push(id + "#" + lesson.n); continue; }
    const i10 = md.indexOf("## 10.", i9);
    const sec9 = md.slice(i9, i10 < 0 ? undefined : i10);
    // Bloco do prompt: linhas "> ..." depois de "Prompt pronto para o Gemini"
    const lines = sec9.split("\n");
    const quote = [];
    let inQuote = false;
    for (const line of lines) {
      if (/Prompt pronto para o Gemini/.test(line)) { inQuote = true; continue; }
      if (inQuote) {
        if (/^\s*>\s?/.test(line)) quote.push(line.replace(/^\s*>\s?/, ""));
        else if (quote.length && /^\s*\*\*/.test(line)) break; // próxima subseção
        else if (quote.length && line.trim() === "") break;
      }
    }
    const prompt = clean(quote.join(" "));
    if (!prompt) { lessonsWithout.push(id + "#" + lesson.n); continue; }
    // Ideia de vídeo do Flow (opcional)
    let flow = "";
    const fi = sec9.indexOf("Ideia de vídeo curto no Flow gratuito:");
    if (fi >= 0) {
      flow = clean(sec9.slice(fi).split("\n").slice(1).join(" ")).slice(0, 400);
    }
    lessonsWithPrompt++;
    prompts.push({
      id: "aula:" + v.id + ":" + lesson.n,
      title: lesson.title,
      cat: inferCat(prompt),
      subject: v.subject,
      yearLabel: v.yearLabel,
      level: v.level,
      vol: v.id,
      n: lesson.n,
      prompt,
      flow,
      source: "aula",
    });
  }
}

// ---------- 2. prompts dos extras ----------
global.PACK_DATA = { extras: [] };
eval(fs.readFileSync(path.join(root, "data", "extras.js"), "utf8"));
const EXTRA_CATS = {
  planejamento: "planejar", atividade: "atividade", avaliacao: "avaliar",
  adaptacao: "adaptar", revisao: "revisao", relatorio: "relatorio",
};
for (const extraId of ["prompts-gemini", "prompts-atividades-imprimiveis"]) {
  const x = PACK_DATA.extras.find(e => e.id === extraId);
  if (!x) continue;
  (x.items || []).forEach((it, i) => {
    const text = String(it.text || "");
    // Categoria explícita no marcador (ex.: "★   PLANEJAMENTO")
    let cat = extraId === "prompts-atividades-imprimiveis" ? "atividade" : null;
    const m = text.match(/★\s*([A-ZÃÕÇÉÍ]+)/);
    if (m) cat = EXTRA_CATS[norm(m[1])] || cat;
    // Corpo do prompt: entre o marcador "✦ PROMPT" e a próxima seção em maiúsculas
    const lines = text.split("\n");
    const body = [];
    let started = false;
    for (const line of lines) {
      if (/✦\s*PROMPT/.test(line)) { started = true; continue; }
      if (started) {
        if (/^(COMO ADAPTAR|COMO USAR|EXEMPLO DE RESULTADO)\b/.test(line.trim())) break;
        body.push(line);
      }
    }
    let prompt = clean(body.join(" "));
    // Remove resto de "Gemini gratuito" solto no início
    prompt = prompt.replace(/^Gemini gratuito\s*/i, "");
    if (!prompt) return;
    // "Para que serve" (só no caderno)
    let purpose = "";
    const pm = text.match(/PARA QUE SERVE:\s*([\s\S]*?)(?=\n\s*✦ PROMPT|\n\s*COMO)/);
    if (pm) purpose = clean(pm[1]);
    prompts.push({
      id: "extra:" + extraId + ":" + i,
      title: it.title,
      cat: cat || inferCat(prompt),
      subject: "",
      yearLabel: "",
      level: "",
      vol: "",
      n: 0,
      prompt,
      flow: "",
      source: "extra",
      extraId,
      purpose,
    });
  });
}

const out = "window.PACK_DATA = window.PACK_DATA || {};\n" +
  "PACK_DATA.prompts = " + JSON.stringify(prompts) + ";\n" +
  "PACK_DATA.promptCats = " + JSON.stringify(CAT_LABEL) + ";\n";
fs.writeFileSync(path.join(root, "data", "prompts.js"), out);

const byCat = {};
prompts.forEach(p => { byCat[p.cat] = (byCat[p.cat] || 0) + 1; });
console.log("aulas:", lessonsTotal, "| com prompt:", lessonsWithPrompt, "| sem prompt:", lessonsWithout.length);
if (lessonsWithout.length) console.log("sem prompt:", lessonsWithout.slice(0, 20).join(", "));
console.log("prompts totais:", prompts.length, "| por categoria:", JSON.stringify(byCat));
console.log("arquivo:", path.join(root, "data", "prompts.js"), "|", (fs.statSync(path.join(root, "data", "prompts.js")).size / 1024).toFixed(0), "KB");
