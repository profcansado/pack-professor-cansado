// Mini renderizador de Markdown (sem dependências, funciona em file://).
// Suporta: títulos #, ##, ###, negrito, itálico, listas, listas
// numeradas, citações >, links, regra ---, tabelas | e parágrafos.
const PackMD = (function () {
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function inline(s) {
    let out = esc(s);
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    return out;
  }
  function render(md) {
    const lines = String(md || "").replace(/\r\n?/g, "\n").split("\n");
    let html = "", i = 0;
    let inList = null; // 'ul' | 'ol'
    function closeList() {
      if (inList) { html += "</" + inList + ">"; inList = null; }
    }
    while (i < lines.length) {
      let line = lines[i];
      if (/^\s*$/.test(line)) { closeList(); i++; continue; }
      let m;
      if ((m = line.match(/^###\s+(.*)/))) { closeList(); html += "<h3>" + inline(m[1]) + "</h3>"; i++; continue; }
      if ((m = line.match(/^##\s+(.*)/))) { closeList(); html += "<h2>" + inline(m[1]) + "</h2>"; i++; continue; }
      if ((m = line.match(/^#\s+(.*)/))) { closeList(); html += "<h2 class=\"h1\">" + inline(m[1]) + "</h2>"; i++; continue; }
      if (/^---+\s*$/.test(line)) { closeList(); html += "<hr>"; i++; continue; }
      if ((m = line.match(/^>\s?(.*)/))) {
        closeList();
        const parts = [m[1]];
        while (i + 1 < lines.length && (m = lines[i + 1].match(/^>\s?(.*)/))) { parts.push(m[1]); i++; }
        html += "<blockquote>" + parts.map(inline).join("<br>") + "</blockquote>";
        i++; continue;
      }
      if ((m = line.match(/^\s*[-*]\s+(.*)/))) {
        if (inList !== "ul") { closeList(); html += "<ul>"; inList = "ul"; }
        html += "<li>" + inline(m[1]) + "</li>"; i++; continue;
      }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)/))) {
        if (inList !== "ol") { closeList(); html += "<ol>"; inList = "ol"; }
        html += "<li>" + inline(m[1]) + "</li>"; i++; continue;
      }
      // Tabela Markdown: linha de cabecalho | ... | seguida de |---|---|
      if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length &&
          /^\s*\|[\s:|-]*-+:?\s*\|/.test(lines[i + 1]) && lines[i + 1].indexOf("-") >= 0) {
        closeList();
        const cells = (s) => s.trim().replace(/^\||\|$/g, "").split("|").map(c => inline(c.trim()));
        const head = cells(line);
        html += "<div class=\"table-wrap\"><table><thead><tr>" +
          head.map(c => "<th>" + c + "</th>").join("") + "</tr></thead><tbody>";
        i += 2;
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i]) &&
               !/^\s*\|[\s:|-]*-/.test(lines[i])) {
          const row = cells(lines[i]);
          html += "<tr>" + row.map(c => "<td>" + c + "</td>").join("") + "</tr>";
          i++;
        }
        html += "</tbody></table></div>";
        continue;
      }
      // Parágrafo (junta linhas seguidas)
      closeList();
      const parts = [line];
      while (i + 1 < lines.length && !/^\s*$/.test(lines[i + 1]) &&
             !/^(#{1,3}\s|>\s?|---+\s*$|\s*[-*]\s|\s*\d+[.)]\s|\s*\|)/.test(lines[i + 1])) {
        parts.push(lines[++i]);
      }
      html += "<p>" + parts.map(inline).join("<br>") + "</p>";
      i++;
    }
    closeList();
    return html;
  }
  // Texto puro (para copiar): remove marcações Markdown.
  function toPlain(md) {
    return String(md || "")
      .replace(/^#{1,3}\s+/gm, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^>\s?/gm, "")
      .replace(/^---+\s*$/gm, "")
      .replace(/^\s*[-*]\s+/gm, "• ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  return { render, toPlain, esc };
})();
