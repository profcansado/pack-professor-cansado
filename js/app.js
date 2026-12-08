// Pack Professor Cansado — aplicativo do site (SPA, sem build, funciona em file://)
(function () {
  "use strict";
  window.PACK_DATA = window.PACK_DATA || {};
  const D = window.PACK_DATA;
  D.volumes = D.volumes || {};
  D.volumesData = D.volumesData || {};
  D._loaded = D._loaded || {};
  // Guarda os volumes nos dois mapas (o manifest.js usa volumesData;
  // o app usa volumes) para não depender da ordem de carregamento.
  D.addVolume = function (v) { D.volumes[v.id] = v; D.volumesData[v.id] = v; };

  const app = document.getElementById("app");
  const KIND_LABEL = { dinamicas: "Dinâmicas", prompts: "Prompts", atividades: "Atividades", avaliacoes: "Avaliações", leituras: "Leituras", kit: "Kit" };
  const LEVEL_LABEL = { fi: "Ensino Fundamental I", fii: "Ensino Fundamental II", em: "Ensino Médio" };

  // ---------- utilidades ----------
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function esc(s) { return PackMD.esc(s); }
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function copyText(text, msg) {
    const done = () => toast(msg || "Copiado! Cole onde quiser. ✓");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("Não consegui copiar automaticamente — selecione o texto manualmente."); }
    document.body.removeChild(ta);
  }
  function loadVolume(id) {
    if (D.volumes[id] || D.volumesData[id]) return Promise.resolve(D.volumes[id] || D.volumesData[id]);
    if (D._loaded[id]) return D._loaded[id];
    D._loaded[id] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "data/volumes/" + id + ".js";
      s.onload = () => (D.volumes[id] || D.volumesData[id]) ? resolve(D.volumes[id] || D.volumesData[id]) : reject(new Error("volume vazio: " + id));
      s.onerror = () => reject(new Error("não carregou: " + id));
      document.head.appendChild(s);
    });
    return D._loaded[id];
  }
  function rememberLesson(volId, n, title) {
    try {
      const item = { vol: volId, n, title, at: Date.now() };
      let list = JSON.parse(localStorage.getItem("pack-recentes") || "[]").filter(x => !(x.vol === volId && x.n === n));
      list.unshift(item); list = list.slice(0, 5);
      localStorage.setItem("pack-recentes", JSON.stringify(list));
    } catch (e) {}
  }
  function getRecentes() {
    try { return JSON.parse(localStorage.getItem("pack-recentes") || "[]"); } catch (e) { return []; }
  }
  function volById(id) {
    return (D.manifest && D.manifest.volumes || []).find(v => v.id === id);
  }

  // ---------- layout ----------
  function topbar(active) {
    return `<header class="topbar"><div class="topbar-inner">
      <a class="brand" href="#/"><span class="brand-mark">P</span>
        <span class="brand-name">Pack Professor Cansado<small>PLANEJAMENTOS BNCC</small></span></a>
      <form class="topbar-search" id="top-search"><input type="search" name="q" placeholder="Buscar planejamento, tema, matéria…" aria-label="Buscar"><button type="submit">Buscar</button></form>
      <nav>
        <a href="#/" class="${active === "home" ? "active" : ""}">Início</a>
        <a href="#/extras" class="${active === "extras" ? "active" : ""}">Extras</a>
      </nav>
      <button class="btn-logout" id="btn-logout">Sair</button>
    </div></header>`;
  }
  function footer() {
    return `<footer class="footer"><b>Pack Professor Cansado</b> · 142 volumes · 710 planejamentos BNCC · 16 materiais extras<br>
    Feito para professores — abra, leia, copie e aplique.</footer>`;
  }
  function bindChrome() {
    const f = document.getElementById("top-search");
    if (f) f.addEventListener("submit", e => {
      e.preventDefault();
      const q = f.q.value.trim();
      if (q) location.hash = "#/busca?q=" + encodeURIComponent(q);
    });
    const lo = document.getElementById("btn-logout");
    if (lo) lo.addEventListener("click", () => { PackAuth.logout(); location.hash = "#/login"; render(); });
  }

  // ---------- telas ----------
  function viewLogin() {
    return `<div class="login-screen"><div class="login-card">
      <div class="brand-mark">P</div>
      <h1>Pack Professor Cansado</h1>
      <p>Entre com seu acesso para abrir os planejamentos BNCC, os extras e copiar tudo o que precisar.</p>
      <form id="login-form">
        <label for="login-user">Usuário</label>
        <input id="login-user" type="text" autocomplete="username" placeholder="Seu usuário" required>
        <label for="login-pass">Senha</label>
        <input id="login-pass" type="password" autocomplete="current-password" placeholder="Sua senha" required>
        <div class="login-err" id="login-err">Usuário ou senha incorretos. Confira e tente de novo.</div>
        <button class="btn btn-green" type="submit">Entrar na plataforma</button>
      </form>
      <p class="login-note">Acesso exclusivo para quem adquiriu o Pack.<br>Perdeu a senha? Fale com o suporte no Instagram @profcansado.</p>
    </div></div>`;
  }
  function bindLogin() {
    const f = document.getElementById("login-form");
    if (!f) return;
    f.addEventListener("submit", e => {
      e.preventDefault();
      const ok = PackAuth.login(document.getElementById("login-user").value, document.getElementById("login-pass").value);
      if (ok) { location.hash = "#/"; render(); }
      else document.getElementById("login-err").classList.add("show");
    });
  }

  function viewHome() {
    const vols = (D.manifest && D.manifest.volumes) || [];
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    const extras = (D.extras || []).length;
    const recentes = getRecentes();
    const levels = (D.manifest && D.manifest.levels) || [];
    return `${topbar("home")}<main class="wrap">
      <section class="hero">
        <h1>O planejamento certo, <em>em segundos</em> — não em horas.</h1>
        <p>Busque por tema, matéria ou ano. Abra a aula, copie o texto e registre no diário sem retrabalho.</p>
        <form class="search-big" id="hero-search"><input type="search" name="q" placeholder="Ex.: frações, cordel, fotossíntese, ditado…" aria-label="Buscar planejamento"><button type="submit">Buscar</button></form>
        <div class="quick-chips">
          <a class="chip" href="#/busca?q=avalia%C3%A7%C3%A3o">Avaliação</a>
          <a class="chip" href="#/busca?q=leitura">Leitura</a>
          <a class="chip" href="#/busca?q=arte%20popular">Arte popular</a>
          <a class="chip" href="#/busca?q=experimento">Experimentos</a>
          <a class="chip" href="#/extras">Materiais extras</a>
        </div>
        <div class="hero-stats">
          <div><b>${vols.length || 142}</b>volumes</div>
          <div><b>${lessons || 710}</b>planejamentos</div>
          <div><b>${extras || 16}</b>materiais extras</div>
          <div><b>50 min</b>por aula</div>
        </div>
      </section>

      ${recentes.length ? `<h2 class="section-title">Continue de onde parou</h2>
      <p class="section-sub">Suas últimas aulas abertas.</p>
      <div class="lesson-list">${recentes.map(r => {
        const v = volById(r.vol);
        return `<a class="lesson-item" href="#/aula/${r.vol}/${r.n}">
          <span class="lesson-num">${r.n}</span>
          <span><h3>${esc(r.title)}</h3>
          <p>${v ? esc(v.yearLabel + " · " + v.subject) : ""}</p></span></a>`;
      }).join("")}</div>` : ""}

      <h2 class="section-title">Navegue por nível</h2>
      <p class="section-sub">Escolha o nível, depois o ano e a matéria.</p>
      <div class="grid">${levels.map(l => {
        const n = vols.filter(v => v.level === l.id).length;
        return `<a class="card level-${l.id}" href="#/nivel/${l.id}">
          <span class="tag">${l.years.length} anos/séries</span>
          <h3>${esc(l.label)}</h3>
          <p>${l.years.map(y => y.label).join(" · ")}</p>
          <div class="meta"><span><b>${n}</b> volumes</span><span><b>${n * 5}</b> planejamentos</span></div></a>`;
      }).join("")}</div>

      <h2 class="section-title">Materiais extras</h2>
      <p class="section-sub">Dinâmicas, avaliações, cadernos, prompts e o Kit Primeiras Semanas — tudo navegável e copiável.</p>
      <div class="grid">${(D.extras || []).slice(0, 6).map(x => `<a class="card" href="#/extra/${x.id}">
        <span class="tag green">${esc(KIND_LABEL[x.kind] || x.kind)}</span>
        <h3>${esc(x.title)}</h3><p>${esc(x.desc || "")}</p>
        <div class="meta">${(x.items && x.items.length) ? `<span><b>${x.items.length}</b> itens</span>` : `<span>Arquivo editável para download</span>`}<span>${x.pages ? x.pages + " páginas no PDF" : ""}</span></div></a>`).join("")}</div>
      <p style="margin-top:14px"><a class="btn btn-outline btn-sm" href="#/extras">Ver todos os extras →</a></p>
    </main>${footer()}`;
  }
  function bindHome() {
    const f = document.getElementById("hero-search");
    if (f) f.addEventListener("submit", e => {
      e.preventDefault();
      const q = f.q.value.trim();
      if (q) location.hash = "#/busca?q=" + encodeURIComponent(q);
    });
  }

  function viewNivel(levelId) {
    const level = ((D.manifest || {}).levels || []).find(l => l.id === levelId);
    if (!level) return viewNotFound();
    const vols = (D.manifest.volumes || []).filter(v => v.level === levelId);
    return `${topbar()}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › ${esc(level.label)}</div>
      <div class="page-head"><h1>${esc(level.label)}</h1>
      <p>${vols.length} volumes · ${vols.length * 5} planejamentos de 50 minutos</p></div>
      <div class="grid">${level.years.map(y => {
        const n = vols.filter(v => v.year === y.id).length;
        return `<a class="card level-${levelId}" href="#/ano/${levelId}/${y.id}">
          <span class="tag">${n} matérias</span><h3>${esc(y.label)}</h3>
          <p>${vols.filter(v => v.year === y.id).map(v => v.subject).join(" · ")}</p>
          <div class="meta"><span><b>${n * 5}</b> planejamentos</span></div></a>`;
      }).join("")}</div>
    </main>${footer()}`;
  }

  function viewAno(levelId, yearId) {
    const level = ((D.manifest || {}).levels || []).find(l => l.id === levelId);
    const year = level && level.years.find(y => y.id === yearId);
    if (!level || !year) return viewNotFound();
    const vols = (D.manifest.volumes || []).filter(v => v.level === levelId && v.year === yearId);
    return `${topbar()}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › <a href="#/nivel/${levelId}">${esc(level.label)}</a> › ${esc(year.label)}</div>
      <div class="page-head"><h1>${esc(year.label)} — ${esc(level.label)}</h1>
      <p>${vols.length} matérias · ${vols.length * 5} planejamentos</p></div>
      <div class="grid">${vols.map(v => `<a class="card level-${levelId}" href="#/volume/${v.id}">
        <span class="tag">${v.pages ? v.pages + " páginas" : "Volume"}</span>
        <h3>${esc(v.subject)}</h3><p>5 planejamentos prontos para aplicar</p>
        <div class="meta"><span><b>5</b> aulas</span><span>BNCC incluída</span></div></a>`).join("")}</div>
    </main>${footer()}`;
  }

  function viewVolume(id) {
    const meta = volById(id);
    if (!meta) return Promise.resolve(viewNotFound());
    return loadVolume(id).then(v => {
      const level = ((D.manifest || {}).levels || []).find(l => l.id === v.level);
      return `${topbar()}<main class="wrap">
        <div class="crumbs"><a href="#/">Início</a> › <a href="#/nivel/${v.level}">${esc(level ? level.label : "")}</a> › <a href="#/ano/${v.level}/${v.year}">${esc(v.yearLabel)}</a> › ${esc(v.subject)}</div>
        <div class="page-head"><h1>${esc(v.yearLabel)} · ${esc(v.subject)}</h1>
        <p>5 planejamentos de 50 minutos · ${v.pages ? v.pages + " páginas no volume" : ""}</p>
        ${v.introMd ? `<div class="intro">${PackMD.render(v.introMd)}</div>` : ""}</div>
        <div class="lesson-list">${v.lessons.map(l => `<a class="lesson-item" href="#/aula/${v.id}/${l.n}">
          <span class="lesson-num">${l.n}</span>
          <span><h3>${esc(l.title)}</h3>
          ${l.objective ? `<p>${esc(l.objective)}</p>` : ""}
          ${(l.bncc && l.bncc.length) ? `<span class="bncc">${l.bncc.map(c => `<span class="bncc-code">${esc(c)}</span>`).join("")}</span>` : ""}
          </span></a>`).join("")}</div>
      </main>${footer()}`;
    }).catch(() => viewError("Não consegui carregar este volume. Verifique sua conexão e tente de novo."));
  }

  function viewAula(volId, n) {
    const meta = volById(volId);
    if (!meta) return Promise.resolve(viewNotFound());
    return loadVolume(volId).then(v => {
      const lesson = v.lessons.find(l => l.n === Number(n));
      if (!lesson) return viewNotFound();
      rememberLesson(volId, lesson.n, lesson.title);
      const idx = v.lessons.indexOf(lesson);
      const prev = v.lessons[idx - 1], next = v.lessons[idx + 1];
      const level = ((D.manifest || {}).levels || []).find(l => l.id === v.level);
      return `${topbar()}<main class="wrap">
        <div class="crumbs"><a href="#/">Início</a> › <a href="#/nivel/${v.level}">${esc(level ? level.label : "")}</a> › <a href="#/ano/${v.level}/${v.year}">${esc(v.yearLabel)}</a> › <a href="#/volume/${v.id}">${esc(v.subject)}</a> › Aula ${lesson.n}</div>
        <div class="lesson-head">
          <span class="tag" style="display:inline-block;background:var(--indigo-soft);color:var(--indigo);font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 9px;text-transform:uppercase;letter-spacing:.3px">${esc(v.yearLabel)} · ${esc(v.subject)} · Aula ${lesson.n} de 5</span>
          <h1>${esc(lesson.title)}</h1>
          ${lesson.objective ? `<p class="obj"><strong>Objetivo:</strong> ${esc(lesson.objective.replace(/^Objetivo da aula\s*/i, ""))}</p>` : ""}
          ${(lesson.bncc && lesson.bncc.length) ? `<span class="bncc">${lesson.bncc.map(c => `<span class="bncc-code">${esc(c)}</span>`).join("")}</span>` : ""}
        </div>
        <div class="copybar">
          <button class="btn btn-green" id="copy-all">⧉ Copiar aula completa</button>
          ${lesson.diary ? `<button class="btn btn-yellow" id="copy-diary">✎ Copiar texto do diário</button>` : ""}
          <a class="btn btn-outline" href="#/volume/${v.id}">← Voltar às 5 aulas</a>
        </div>
        <article class="lesson-body">${PackMD.render(lesson.md)}</article>
        ${lesson.diary ? `<div class="diary-box"><h3>✎ Como registrar no diário</h3>
          <p>Texto pronto para copiar e colar no diário da turma.</p>
          <div class="diary-text" id="diary-text">${esc(lesson.diary)}</div>
          <p style="margin-top:12px"><button class="btn btn-yellow btn-sm" id="copy-diary-2">Copiar texto do diário</button></p>
        </div>` : ""}
        <div class="lesson-nav">
          ${prev ? `<a class="btn btn-outline prev" href="#/aula/${v.id}/${prev.n}">← Aula ${prev.n}: ${esc(prev.title)}</a>` : "<span></span>"}
          ${next ? `<a class="btn btn-outline next" href="#/aula/${v.id}/${next.n}">Aula ${next.n}: ${esc(next.title)} →</a>` : ""}
        </div>
      </main>${footer()}`;
    }).then(html => {
      // liga os botões de copiar depois de renderizar
      setTimeout(() => {
        const v = D.volumes[volId] || D.volumesData[volId];
        const lesson = v && v.lessons.find(l => l.n === Number(n));
        if (!lesson) return;
        const plain = PackMD.toPlain(lesson.md);
        const b1 = document.getElementById("copy-all");
        if (b1) b1.addEventListener("click", () => copyText(plain, "Aula completa copiada! ✓"));
        const doDiary = () => copyText(lesson.diary || "", "Texto do diário copiado! ✓");
        const b2 = document.getElementById("copy-diary");
        if (b2) b2.addEventListener("click", doDiary);
        const b3 = document.getElementById("copy-diary-2");
        if (b3) b3.addEventListener("click", doDiary);
      }, 0);
      return html;
    }).catch(() => viewError("Não consegui carregar esta aula. Verifique sua conexão e tente de novo."));
  }

  function viewExtras(filter) {
    const all = D.extras || [];
    const kinds = [...new Set(all.map(x => x.kind))];
    const list = filter ? all.filter(x => x.kind === filter) : all;
    return `${topbar("extras")}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › Materiais extras</div>
      <div class="page-head"><h1>Materiais extras</h1>
      <p>${all.length} materiais · ${all.reduce((a, x) => a + (x.items || []).length, 0)} itens navegáveis — abra, leia e copie.</p></div>
      <div class="filters">
        <button class="filter-btn ${!filter ? "active" : ""}" data-kind="">Todos</button>
        ${kinds.map(k => `<button class="filter-btn ${filter === k ? "active" : ""}" data-kind="${k}">${esc(KIND_LABEL[k] || k)}</button>`).join("")}
      </div>
      <div class="grid">${list.map(x => `<a class="card" href="#/extra/${x.id}">
        <span class="tag green">${esc(KIND_LABEL[x.kind] || x.kind)}</span>
        <h3>${esc(x.title)}</h3><p>${esc(x.desc || "")}</p>
        <div class="meta">${(x.items && x.items.length) ? `<span><b>${x.items.length}</b> itens</span>` : `<span>Arquivo editável para download</span>`}<span>${x.pages ? x.pages + " páginas no PDF" : ""}</span></div></a>`).join("")}</div>
      ${list.length === 0 ? `<div class="empty">Nenhum extra nesta categoria.</div>` : ""}
    </main>${footer()}`;
  }
  function bindExtras() {
    document.querySelectorAll(".filter-btn").forEach(b => b.addEventListener("click", () => {
      location.hash = b.dataset.kind ? "#/extras?kind=" + b.dataset.kind : "#/extras";
    }));
  }

  function viewExtra(id) {
    const x = (D.extras || []).find(e => e.id === id);
    if (!x) return viewNotFound();
    return `${topbar("extras")}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › <a href="#/extras">Materiais extras</a> › ${esc(x.title)}</div>
      <div class="page-head"><h1>${esc(x.title)}</h1><p>${esc(x.desc || "")}</p>
      <p><a class="btn btn-outline btn-sm" href="${esc(x.pdf || x.docx || "")}" target="_blank" rel="noopener">${x.docx ? "⬇ Baixar DOCX editável" : "⬇ Baixar PDF original (" + (x.pages ? x.pages + " páginas" : "PDF") + ")"}</a></p></div>
      ${(x.items || []).map((it, i) => `<details class="extra-item">
        <summary>${esc(it.title || ("Item " + (i + 1)))}</summary>
        ${it.text ? `<div class="item-text">${esc(it.text)}</div>
        <div class="item-actions"><button class="btn btn-green btn-sm" data-copy="${i}">⧉ Copiar este item</button></div>` : `<p style="color:var(--muted);font-size:14px">Texto disponível no PDF original (link acima).</p>`}
      </details>`).join("")}
    </main>${footer()}`;
  }
  function bindExtra(id) {
    const x = (D.extras || []).find(e => e.id === id);
    if (!x) return;
    document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
      const it = (x.items || [])[Number(b.dataset.copy)];
      if (it && it.text) copyText(it.title + "\n\n" + it.text, "Item copiado! ✓");
    }));
  }

  function viewBusca(q) {
    const nq = norm(q);
    const idx = D.searchIndex || [];
    const results = nq ? idx.filter(it => (it.text || "").indexOf(nq) !== -1 ||
      norm(it.title).indexOf(nq) !== -1 || norm(it.subject).indexOf(nq) !== -1) : [];
    // ordena: título exato primeiro, depois o resto
    results.sort((a, b) => (norm(b.title).indexOf(nq) === 0 ? 1 : 0) - (norm(a.title).indexOf(nq) === 0 ? 1 : 0));
    const shown = results.slice(0, 60);
    return `${topbar()}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › Busca</div>
      <div class="page-head"><h1>Resultados para “${esc(q)}”</h1></div>
      <form class="search-big" id="busca-form" style="box-shadow:none;border:1.5px solid var(--line)">
        <input type="search" name="q" value="${esc(q)}" aria-label="Buscar"><button type="submit">Buscar</button></form>
      <p class="search-meta">${results.length} planejamento(s) encontrado(s)${results.length > 60 ? " — mostrando os 60 primeiros" : ""}. Busca por título, tema, objetivo e código BNCC.</p>
      ${shown.length ? shown.map(r => {
        const v = volById(r.vol);
        return `<a class="result-item" href="#/aula/${r.vol}/${r.n}">
          <span class="path">${esc(r.yearLabel || "")} · ${esc(r.subject || "")} · Aula ${r.n}</span>
          <h3>${esc(r.title)}</h3>
          <p>${v ? esc(v.yearLabel + " · " + v.subject) : ""}</p></a>`;
      }).join("") : `<div class="empty">Nada por aqui com esse termo. Tente outra palavra — ex.: “fração”, “cordel”, “experimento”, “ditado”.</div>`}
    </main>${footer()}`;
  }
  function bindBusca() {
    const f = document.getElementById("busca-form");
    if (f) f.addEventListener("submit", e => {
      e.preventDefault();
      const q = f.q.value.trim();
      if (q) location.hash = "#/busca?q=" + encodeURIComponent(q);
    });
  }

  function viewNotFound() {
    return `${topbar()}<main class="wrap"><div class="empty"><h2 style="margin-top:0">Página não encontrada</h2>
      <p>O link pode ter mudado. Volte ao início e busque de novo.</p>
      <p><a class="btn btn-green btn-sm" href="#/">Voltar ao início</a></p></div></main>${footer()}`;
  }
  function viewError(msg) {
    return `${topbar()}<main class="wrap"><div class="empty"><h2 style="margin-top:0">Ops, algo falhou</h2>
      <p>${esc(msg)}</p><p><a class="btn btn-green btn-sm" href="#/">Voltar ao início</a></p></div></main>${footer()}`;
  }
  function viewLoading() {
    return `${topbar()}<main class="wrap"><div class="empty">Carregando…</div></main>${footer()}`;
  }

  // ---------- roteador ----------
  function parseHash() {
    const raw = (location.hash || "#/").replace(/^#\/?/, "");
    const [path, query] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    return { parts, query: new URLSearchParams(query || "") };
  }
  function render() {
    if (!PackAuth.isLoggedIn()) {
      app.innerHTML = viewLogin(); bindLogin(); window.scrollTo(0, 0); return;
    }
    const { parts, query } = parseHash();
    let html;
    if (parts.length === 0) { app.innerHTML = viewHome(); bindHome(); bindChrome(); window.scrollTo(0, 0); return; }
    const [r, a, b] = parts;
    if (r === "login") { location.hash = "#/"; return; }
    if (r === "nivel") { app.innerHTML = viewNivel(a); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "ano") { app.innerHTML = viewAno(a, b); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "volume") {
      app.innerHTML = viewLoading(); bindChrome();
      viewVolume(a).then(h => { app.innerHTML = h; bindChrome(); window.scrollTo(0, 0); });
      return;
    }
    if (r === "aula") {
      app.innerHTML = viewLoading(); bindChrome();
      viewAula(a, b).then(h => { app.innerHTML = h; bindChrome(); window.scrollTo(0, 0); });
      return;
    }
    if (r === "extras") { app.innerHTML = viewExtras(query.get("kind") || ""); bindExtras(); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "extra") { app.innerHTML = viewExtra(a); bindExtra(a); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "busca") { app.innerHTML = viewBusca(query.get("q") || ""); bindBusca(); bindChrome(); window.scrollTo(0, 0); return; }
    app.innerHTML = viewNotFound(); bindChrome(); window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
