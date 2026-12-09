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
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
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
    D._loaded[id] = PackData.loadVolume(id).then(() => {
      if (D.volumes[id] || D.volumesData[id]) return D.volumes[id] || D.volumesData[id];
      throw new Error("volume vazio: " + id);
    }).catch((e) => { delete D._loaded[id]; throw e; });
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
  function slugify(s) {
    return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  // Matérias do Pack, com contagens (17 no manifesto: Ciências e Biologia são matérias distintas).
  function subjects() {
    const map = {};
    (D.manifest.volumes || []).forEach(v => {
      const s = v.subject;
      map[s] = map[s] || { name: s, slug: v.subjectSlug || slugify(s), vols: 0, lessons: 0, levels: [] };
      map[s].vols++; map[s].lessons += (v.lessons ? v.lessons.length : 5);
      if (map[s].levels.indexOf(v.level) < 0) map[s].levels.push(v.level);
    });
    return Object.values(map).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }
  function subjectBySlug(slug) { return subjects().find(s => s.slug === slug); }
  function subjectImg(slug) { return "assets/img/materias/" + slug + ".webp"; }

  // ---------- favoritos / já apliquei (localStorage) ----------
  const LS_FAV = "pack_favoritos", LS_APL = "pack_aplicadas", LS_FONT = "pack_fonte";
  function loadList(key) { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; } }
  function saveList(key, list) { try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {} }
  function isFav(vol, n) { return loadList(LS_FAV).some(x => x.vol === vol && x.n === n); }
  function isAplicada(vol, n) { return loadList(LS_APL).some(x => x.vol === vol && x.n === n); }
  function toggleInList(key, vol, n, title) {
    const list = loadList(key);
    const i = list.findIndex(x => x.vol === vol && x.n === n);
    if (i >= 0) list.splice(i, 1); else list.unshift({ vol, n, title, at: Date.now() });
    saveList(key, list);
    return i < 0;
  }
  // ---------- tamanho da fonte da aula ----------
  function getFontStep() {
    const s = parseInt(localStorage.getItem(LS_FONT) || "0", 10);
    return isNaN(s) ? 0 : Math.max(-1, Math.min(2, s));
  }
  function applyFontStep(step) {
    try { localStorage.setItem(LS_FONT, String(step)); } catch (e) {}
    const px = [15, 16.5, 18.5, 20.5][step + 1];
    document.querySelectorAll(".lesson-body").forEach(el => { el.style.fontSize = px + "px"; });
    const r = document.getElementById("font-reset");
    if (r) r.classList.toggle("active", step === 0);
  }

  // ---------- prompts (carregamento preguiçoso) ----------
  function loadPrompts() {
    if (D.prompts) return Promise.resolve(D.prompts);
    if (D._promptsLoading) return D._promptsLoading;
    D._promptsLoading = PackData.loadPrompts().then(() => {
      if (D.prompts) return D.prompts;
      throw new Error("prompts vazios");
    }).catch((e) => { D._promptsLoading = null; throw e; });
    return D._promptsLoading;
  }

  // ---------- layout ----------
  function topbar(active) {
    return `<header class="topbar"><div class="topbar-inner">
      <a class="brand" href="#/"><span class="brand-mark">P</span>
        <span class="brand-name">Pack Professor Cansado<small>PLANEJAMENTOS BNCC</small></span></a>
      <form class="topbar-search" id="top-search"><input type="search" name="q" placeholder="Buscar planejamento, tema, matéria…" aria-label="Buscar"><button type="submit">Buscar</button></form>
      <nav>
        <a href="#/" class="${active === "home" ? "active" : ""}">Início</a>
        <a href="#/materias" class="${active === "materias" ? "active" : ""}">Matérias</a>
        <a href="#/prompts" class="${active === "prompts" ? "active" : ""}">Prompts</a>
        <a href="#/extras" class="${active === "extras" ? "active" : ""}">Extras</a>
      </nav>
      <button class="btn-logout" id="btn-logout">Sair</button>
    </div></header>`;
  }
  function footer() {
    const vols = (D.manifest && D.manifest.volumes) || [];
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    const extras = (D.extras || []).length;
    return `<footer class="footer"><b>Pack Professor Cansado</b> · ${vols.length || 142} volumes · ${lessons || 3500} planejamentos BNCC · ${extras || 16} materiais extras<br>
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
    if (lo) lo.addEventListener("click", () => { PackAuth.logout().catch(function () {}).finally(function () { location.hash = "#/login"; render(); }); });
  }

  // ---------- telas ----------
  const LOGIN_ERRORS = {
    invalid: "E-mail ou senha incorretos. Confira e tente de novo.",
    banned: "Este acesso foi bloqueado porque a compra foi reembolsada ou contestada. Se você comprou novamente, fale com o suporte no Instagram @profcansado.",
    network: "Não consegui falar com o servidor de acesso. Confira a conexão e tente de novo.",
    unconfigured: "O acesso por comprador ainda está em configuração. Tente de novo em instantes."
  };
  function showLoginError(id, code) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = LOGIN_ERRORS[code] || LOGIN_ERRORS.invalid;
    el.classList.add("show");
  }
  function viewLogin() {
    const vols = (D.manifest && D.manifest.volumes) || [];
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    const unconfigured = !PackAuth.configured();
    return `<div class="login-screen"><div class="login-card">
      <div class="brand-mark">P</div>
      <h1>Pack Professor Cansado</h1>
      <p>Entre com o e-mail da sua compra para abrir os planejamentos BNCC, os extras e copiar tudo o que precisar.</p>
      <ul class="login-facts">
        <li><b>${lessons || 3500} planejamentos</b> prontos de 50 minutos, do 1º ano ao Ensino Médio</li>
        <li>Busque por tema, matéria ou código BNCC e abra a aula em segundos</li>
        <li>Copie a aula completa e o texto pronto para o diário</li>
      </ul>
      ${unconfigured ? `<div class="login-err show">O acesso por comprador ainda está em configuração. Tente de novo em instantes.</div>` : ""}
      <form id="login-form">
        <label for="login-email">E-mail da compra</label>
        <input id="login-email" type="email" autocomplete="username" placeholder="voce@exemplo.com" required>
        <label for="login-pass">Senha</label>
        <input id="login-pass" type="password" autocomplete="current-password" placeholder="Sua senha" required>
        <div class="login-err" id="login-err">E-mail ou senha incorretos. Confira e tente de novo.</div>
        <button class="btn btn-green" type="submit">Entrar na plataforma</button>
      </form>
      <p class="login-links"><a href="#" id="login-forgot">Primeiro acesso ou esqueci a senha</a></p>
      <form id="reset-form" class="login-reset" hidden>
        <label for="reset-email">E-mail da compra</label>
        <input id="reset-email" type="email" autocomplete="email" placeholder="voce@exemplo.com" required>
        <div class="login-ok" id="reset-ok">Enviamos um link para criar sua senha. Confira a caixa de entrada (e o spam).</div>
        <div class="login-err" id="reset-err">Não consegui enviar o link. Confira o e-mail e tente de novo.</div>
        <button class="btn btn-outline" type="submit">Enviar link para criar a senha</button>
      </form>
      <p class="login-note">Acesso exclusivo para quem adquiriu o Pack. O acesso é pessoal e intransferível.<br>Precisa de ajuda? Fale com o suporte no Instagram @profcansado.</p>
    </div></div>`;
  }
  function bindLogin() {
    const f = document.getElementById("login-form");
    if (f) f.addEventListener("submit", async function (e) {
      e.preventDefault();
      const btn = f.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      const r = await PackAuth.login(
        document.getElementById("login-email").value,
        document.getElementById("login-pass").value
      );
      if (btn) btn.disabled = false;
      if (r.ok) { location.hash = "#/"; render(); }
      else showLoginError("login-err", r.error);
    });
    const forgot = document.getElementById("login-forgot");
    const resetForm = document.getElementById("reset-form");
    if (forgot && resetForm) forgot.addEventListener("click", function (e) {
      e.preventDefault();
      resetForm.hidden = !resetForm.hidden;
      const email = document.getElementById("login-email");
      const re = document.getElementById("reset-email");
      if (!resetForm.hidden && email && re && email.value) re.value = email.value;
      if (!resetForm.hidden && re) re.focus();
    });
    if (resetForm) resetForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const btn = resetForm.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      const r = await PackAuth.requestPasswordReset(document.getElementById("reset-email").value);
      if (btn) btn.disabled = false;
      const okEl = document.getElementById("reset-ok");
      const errEl = document.getElementById("reset-err");
      if (errEl) errEl.classList.remove("show");
      if (r.ok) { if (okEl) okEl.classList.add("show"); }
      else if (errEl) showLoginError("reset-err", r.error);
    });
  }

  // Tela de "defina sua nova senha" (link de recuperação do e-mail).
  function viewSetPassword() {
    return `<div class="login-screen"><div class="login-card">
      <div class="brand-mark">P</div>
      <h1>Defina sua nova senha</h1>
      <p>Você chegou pelo link do e-mail. Crie uma senha só sua para entrar na plataforma.</p>
      <form id="setpass-form">
        <label for="setpass-1">Nova senha</label>
        <input id="setpass-1" type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres" required minlength="6">
        <label for="setpass-2">Repita a nova senha</label>
        <input id="setpass-2" type="password" autocomplete="new-password" placeholder="Repita a senha" required minlength="6">
        <div class="login-err" id="setpass-err">Não consegui definir a senha. O link pode ter expirado — peça outro na tela de login.</div>
        <div class="login-err" id="setpass-mismatch">As senhas não são iguais.</div>
        <button class="btn btn-green" type="submit">Salvar senha e entrar</button>
      </form>
      <p class="login-note">O acesso é pessoal e intransferível.</p>
    </div></div>`;
  }
  function bindSetPassword(tokens) {
    const f = document.getElementById("setpass-form");
    if (!f) return;
    f.addEventListener("submit", async function (e) {
      e.preventDefault();
      const p1 = document.getElementById("setpass-1").value;
      const p2 = document.getElementById("setpass-2").value;
      const mm = document.getElementById("setpass-mismatch");
      const err = document.getElementById("setpass-err");
      if (mm) mm.classList.remove("show");
      if (err) err.classList.remove("show");
      if (p1 !== p2) { if (mm) mm.classList.add("show"); return; }
      const btn = f.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      const r = await PackAuth.setPasswordWithRecovery(tokens, p1);
      if (btn) btn.disabled = false;
      if (r.ok) { location.hash = "#/"; render(); }
      else if (err) err.classList.add("show");
    });
  }

  function viewHome() {
    const vols = (D.manifest && D.manifest.volumes) || [];
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    const extras = (D.extras || []).length;
    const recentes = getRecentes();
    const favoritos = loadList(LS_FAV);
    const aplicadas = loadList(LS_APL);
    const subs = subjects();
    const levels = (D.manifest && D.manifest.levels) || [];
    return `${topbar("home")}<main class="wrap">
      <section class="hero">
        <div class="hero-text">
        <h1>O planejamento certo, <em>em segundos</em> — não em horas.</h1>
        <p>Busque por tema, matéria ou ano. Abra a aula, copie o texto e registre no diário sem retrabalho.</p>
        <form class="search-big" id="hero-search"><input type="search" name="q" placeholder="Ex.: frações, cordel, fotossíntese, ditado…" aria-label="Buscar planejamento"><button type="submit">Buscar</button></form>
        <div class="chip-groups">
          <div class="chip-group"><span class="chip-group-label">Língua Portuguesa</span>
            <a class="chip" href="#/busca?q=leitura">Leitura</a>
            <a class="chip" href="#/busca?q=ditado">Ditado</a></div>
          <div class="chip-group"><span class="chip-group-label">Matemática</span>
            <a class="chip" href="#/busca?q=fra%C3%A7%C3%B5es">Frações</a></div>
          <div class="chip-group"><span class="chip-group-label">Ciências</span>
            <a class="chip" href="#/busca?q=experimento">Experimentos</a>
            <a class="chip" href="#/busca?q=fotoss%C3%ADntese">Fotossíntese</a></div>
          <div class="chip-group"><span class="chip-group-label">Arte</span>
            <a class="chip" href="#/busca?q=arte%20popular">Arte popular</a></div>
          <div class="chip-group"><span class="chip-group-label">Para todas as matérias</span>
            <a class="chip" href="#/busca?q=avalia%C3%A7%C3%A3o">Avaliação</a>
            <a class="chip" href="#/extras">Materiais extras</a>
            <a class="chip" href="#/prompts">Prompts com IA</a></div>
        </div>
        <div class="hero-stats">
          <div><b>${vols.length || 142}</b>volumes</div>
          <div><b>${lessons || 710}</b>planejamentos</div>
          <div><b>${extras || 16}</b>materiais extras</div>
          <div><b>50 min</b>por aula</div>
        </div>
        </div>
        <img class="hero-img" src="assets/img/hero.webp" alt="Mesa de professora com planejamentos, livros e notebook" loading="lazy">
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

      ${(favoritos.length || aplicadas.length) ? `<h2 class="section-title">Minhas aulas</h2>
      <p class="section-sub">Suas aulas favoritas e as que você já aplicou — salvas neste aparelho.</p>
      ${favoritos.length ? `<h3 class="mini-title">♥ Favoritas</h3>
      <div class="lesson-list">${favoritos.map(r => {
        const v = volById(r.vol);
        return `<div class="lesson-item"><a class="lesson-link" href="#/aula/${r.vol}/${r.n}">
          <span class="lesson-num">${r.n}</span>
          <span><h3>${esc(r.title)}</h3>
          <p>${v ? esc(v.yearLabel + " · " + v.subject) : ""}</p></span></a>
          <button class="btn-remove" data-unfav="${esc(r.vol)}:${r.n}" title="Remover dos favoritos" aria-label="Remover dos favoritos">✕</button></div>`;
      }).join("")}</div>` : ""}
      ${aplicadas.length ? `<h3 class="mini-title">✓ Já apliquei</h3>
      <div class="lesson-list">${aplicadas.map(r => {
        const v = volById(r.vol);
        return `<div class="lesson-item"><a class="lesson-link" href="#/aula/${r.vol}/${r.n}">
          <span class="lesson-num">${r.n}</span>
          <span><h3>${esc(r.title)}</h3>
          <p>${v ? esc(v.yearLabel + " · " + v.subject) : ""}</p></span></a>
          <button class="btn-remove" data-unapl="${esc(r.vol)}:${r.n}" title="Desmarcar como aplicada" aria-label="Desmarcar como aplicada">✕</button></div>`;
      }).join("")}</div>` : ""}` : `<h2 class="section-title">Minhas aulas</h2>
      <p class="section-sub">Suas aulas favoritas e as que você já aplicou ficam aqui, salvas neste aparelho.</p>
      <div class="empty">Você ainda não salvou nenhuma aula. Dentro de uma aula, toque em <b>♡ Favoritar</b> ou <b>✓ Já apliquei</b> para encontrá-la aqui rapidinho.<br><br><a class="btn btn-green btn-sm" href="#/materias">Procurar uma aula →</a></div>`}

      <h2 class="section-title">Navegue por matéria</h2>
      <p class="section-sub">Entre direto na matéria — todos os anos e níveis num só lugar.</p>
      <div class="grid">${subs.map(s => `<a class="card subject-card" href="#/materia/${s.slug}">
        <img class="subject-img" src="${subjectImg(s.slug)}" alt="Ilustração de ${esc(s.name)}" loading="lazy">
        <h3>${esc(s.name)}</h3>
        <p>${s.levels.map(l => LEVEL_LABEL[l] || l).join(" · ")}</p>
        <div class="meta"><span><b>${s.vols}</b> volumes</span><span><b>${s.lessons}</b> planejamentos</span></div></a>`).join("")}</div>

      <h2 class="section-title">Navegue por nível</h2>
      <p class="section-sub">Escolha o nível, depois o ano e a matéria.</p>
      <div class="grid">${levels.map(l => {
        const n = vols.filter(v => v.level === l.id).length;
        const lessonsL = vols.filter(v => v.level === l.id).reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
        return `<a class="card level-${l.id}" href="#/nivel/${l.id}">
          <span class="tag">${l.years.length} anos/séries</span>
          <h3>${esc(l.label)}</h3>
          <p>${l.years.map(y => y.label).join(" · ")}</p>
          <div class="meta"><span><b>${n}</b> volumes</span><span><b>${lessonsL}</b> planejamentos</span></div></a>`;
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
    document.querySelectorAll("[data-unfav]").forEach(b => b.addEventListener("click", () => {
      const [vol, n] = b.dataset.unfav.split(":");
      saveList(LS_FAV, loadList(LS_FAV).filter(x => !(x.vol === vol && x.n === Number(n))));
      toast("Removida dos favoritos.");
      render();
    }));
    document.querySelectorAll("[data-unapl]").forEach(b => b.addEventListener("click", () => {
      const [vol, n] = b.dataset.unapl.split(":");
      saveList(LS_APL, loadList(LS_APL).filter(x => !(x.vol === vol && x.n === Number(n))));
      toast("Desmarcada como aplicada.");
      render();
    }));
  }

  function viewMaterias() {
    const subs = subjects();
    const lessons = (D.manifest.volumes || []).reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    return `${topbar("materias")}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › Matérias</div>
      <div class="page-head"><h1>Navegue por matéria</h1>
      <p>${subs.length} matérias · ${D.manifest.volumes.length} volumes · ${lessons} planejamentos — escolha a matéria e veja todos os anos.</p></div>
      <div class="grid">${subs.map(s => `<a class="card subject-card" href="#/materia/${s.slug}">
        <img class="subject-img" src="${subjectImg(s.slug)}" alt="Ilustração de ${esc(s.name)}" loading="lazy">
        <h3>${esc(s.name)}</h3>
        <p>${s.levels.map(l => LEVEL_LABEL[l] || l).join(" · ")}</p>
        <div class="meta"><span><b>${s.vols}</b> volumes</span><span><b>${s.lessons}</b> planejamentos</span></div></a>`).join("")}</div>
    </main>${footer()}`;
  }

  function viewMateria(slug) {
    const s = subjectBySlug(slug);
    if (!s) return viewNotFound();
    const vols = (D.manifest.volumes || []).filter(v => v.subject === s.name);
    const byLevel = {};
    vols.forEach(v => { (byLevel[v.level] = byLevel[v.level] || []).push(v); });
    return `${topbar("materias")}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › <a href="#/materias">Matérias</a> › ${esc(s.name)}</div>
      <div class="page-head subject-head">
        <img class="subject-head-img" src="${subjectImg(s.slug)}" alt="Ilustração de ${esc(s.name)}">
        <div><h1>${esc(s.name)}</h1>
        <p>${s.vols} volumes · ${s.lessons} planejamentos de 50 minutos · ${s.levels.map(l => LEVEL_LABEL[l] || l).join(" · ")}</p></div>
      </div>
      ${["fi", "fii", "em"].filter(l => byLevel[l]).map(l => `
        <h2 class="section-title">${esc(LEVEL_LABEL[l] || l)}</h2>
        <div class="grid">${byLevel[l].map(v => `<a class="card level-${l}" href="#/volume/${v.id}">
          <span class="tag">${esc(v.yearLabel)}</span>
          <h3>${esc(v.yearLabel)} · ${esc(v.subject)}</h3><p>${(v.lessons || []).length} planejamentos prontos para aplicar</p>
          <div class="meta"><span><b>${(v.lessons || []).length}</b> aulas</span><span>BNCC incluída</span></div></a>`).join("")}</div>`).join("")}
    </main>${footer()}`;
  }

  function viewNivel(levelId) {
    const level = ((D.manifest || {}).levels || []).find(l => l.id === levelId);
    if (!level) return viewNotFound();
    const vols = (D.manifest.volumes || []).filter(v => v.level === levelId);
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    return `${topbar()}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › ${esc(level.label)}</div>
      <div class="page-head"><h1>${esc(level.label)}</h1>
      <p>${vols.length} volumes · ${lessons} planejamentos de 50 minutos</p></div>
      <div class="grid">${level.years.map(y => {
        const yearVols = vols.filter(v => v.year === y.id);
        const n = yearVols.length;
        const lessonsY = yearVols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
        return `<a class="card level-${levelId}" href="#/ano/${levelId}/${y.id}">
          <span class="tag">${n} matérias</span><h3>${esc(y.label)}</h3>
          <p>${vols.filter(v => v.year === y.id).map(v => v.subject).join(" · ")}</p>
          <div class="meta"><span><b>${lessonsY}</b> planejamentos</span></div></a>`;
      }).join("")}</div>
    </main>${footer()}`;
  }

  function viewAno(levelId, yearId) {
    const level = ((D.manifest || {}).levels || []).find(l => l.id === levelId);
    const year = level && level.years.find(y => y.id === yearId);
    if (!level || !year) return viewNotFound();
    const vols = (D.manifest.volumes || []).filter(v => v.level === levelId && v.year === yearId);
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    return `${topbar()}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › <a href="#/nivel/${levelId}">${esc(level.label)}</a> › ${esc(year.label)}</div>
      <div class="page-head"><h1>${esc(year.label)} — ${esc(level.label)}</h1>
      <p>${vols.length} matérias · ${lessons} planejamentos</p></div>
      <div class="grid">${vols.map(v => `<a class="card level-${levelId}" href="#/volume/${v.id}">
        <span class="tag">${v.pages ? v.pages + " páginas" : "Volume"}</span>
        <h3>${esc(v.subject)}</h3><p>${(v.lessons || []).length} planejamentos prontos para aplicar</p>
        <div class="meta"><span><b>${(v.lessons || []).length}</b> aulas</span><span>BNCC incluída</span></div></a>`).join("")}</div>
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
        <p>${v.lessons.length} planejamentos de 50 minutos · ${v.pages ? v.pages + " páginas no volume" : ""}</p>
        ${v.introMd ? `<div class="intro">${PackMD.render(v.introMd)}</div>` : ""}</div>
        <div class="lesson-list">${v.lessons.map(l => `<a class="lesson-item" href="#/aula/${v.id}/${l.n}">
          <span class="lesson-num">${l.n}</span>
          <span><h3>${esc(l.title)}</h3>
          ${l.objective ? `<p>${esc(l.objective)}</p>` : ""}
          ${(l.bncc && l.bncc.length) ? `<span class="bncc">${l.bncc.map(c => `<span class="bncc-code">${esc(c)}</span>`).join("")}</span>` : ""}
          </span></a>`).join("")}</div>
        ${v.materialsMd ? `<div class="materials-box"><h3>🧰 Lista de materiais gerais</h3>${PackMD.render(v.materialsMd.replace(/^#[^\n]*\n/, ""))}</div>` : ""}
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
          <span class="tag" style="display:inline-block;background:var(--indigo-soft);color:var(--indigo);font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 9px;text-transform:uppercase;letter-spacing:.3px">${esc(v.yearLabel)} · ${esc(v.subject)} · Aula ${lesson.n} de ${v.lessons.length}</span>
          <h1>${esc(lesson.title)}</h1>
          ${lesson.objective ? `<p class="obj"><strong>Objetivo:</strong> ${esc(lesson.objective.replace(/^Objetivo da aula\s*/i, ""))}</p>` : ""}
          ${(lesson.bncc && lesson.bncc.length) ? `<span class="bncc">${lesson.bncc.map(c => `<span class="bncc-code">${esc(c)}</span>`).join("")}</span>` : ""}
        </div>
        <div class="lesson-progress" role="progressbar" aria-valuenow="${lesson.n}" aria-valuemin="1" aria-valuemax="${v.lessons.length}" aria-label="Progresso neste volume">
          <div class="lesson-progress-track"><div class="lesson-progress-fill" style="width:${Math.round(lesson.n / v.lessons.length * 100)}%"></div></div>
          <span class="lesson-progress-text">Aula ${lesson.n} de ${v.lessons.length} · ${Math.round(lesson.n / v.lessons.length * 100)}% do volume</span>
        </div>
        <div class="copybar">
          <button class="btn btn-green" id="copy-all">⧉ Copiar aula completa</button>
          ${lesson.diary ? `<button class="btn btn-yellow" id="copy-diary">✎ Copiar texto do diário</button>` : ""}
          <a class="btn btn-outline" href="#/volume/${v.id}">← Voltar às ${v.lessons.length} aulas</a>
        </div>
        <div class="lesson-tools">
          <button class="btn btn-outline btn-sm" id="btn-fav">${isFav(v.id, lesson.n) ? "♥ Favoritada" : "♡ Favoritar"}</button>
          <button class="btn btn-outline btn-sm" id="btn-aplicada">${isAplicada(v.id, lesson.n) ? "✓ Aplicada" : "✓ Já apliquei"}</button>
          <span class="font-tools" role="group" aria-label="Tamanho da letra">
            <button class="btn btn-outline btn-sm" id="font-dec" title="Diminuir a letra">A-</button>
            <button class="btn btn-outline btn-sm" id="font-reset" title="Tamanho normal da letra">A</button>
            <button class="btn btn-outline btn-sm" id="font-inc" title="Aumentar a letra">A+</button>
          </span>
          <button class="btn btn-outline btn-sm" id="btn-print">🖨 Imprimir aula</button>
        </div>
        <article class="lesson-body">${PackMD.render(lesson.md.replace(/\n## 10\.[\s\S]*$/, ""))}</article>
        ${lesson.diary ? `<div class="diary-box"><h3>✎ Como registrar no diário</h3>
          <p>Texto pronto para copiar e colar no diário da turma.</p>
          <div class="diary-text" id="diary-text">${esc(lesson.diary)}</div>
          <p style="margin-top:12px"><button class="btn btn-yellow btn-sm" id="copy-diary-2">Copiar texto do diário</button></p>
        </div>` : ""}
        <div class="lesson-nav">
          ${prev ? `<a class="btn btn-outline prev" href="#/aula/${v.id}/${prev.n}"><span class="nav-label">← Aula anterior</span><span class="nav-title">Aula ${prev.n}: ${esc(prev.title)}</span></a>` : "<span></span>"}
          ${next ? `<a class="btn btn-outline next" href="#/aula/${v.id}/${next.n}"><span class="nav-label">Próxima aula →</span><span class="nav-title">Aula ${next.n}: ${esc(next.title)}</span></a>` : ""}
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
        // favoritos / já apliquei
        const bf = document.getElementById("btn-fav");
        if (bf) bf.addEventListener("click", () => {
          const on = toggleInList(LS_FAV, v.id, lesson.n, lesson.title);
          bf.textContent = on ? "♥ Favoritada" : "♡ Favoritar";
          toast(on ? "Aula salva nos favoritos. ♥" : "Aula removida dos favoritos.");
        });
        const ba = document.getElementById("btn-aplicada");
        if (ba) ba.addEventListener("click", () => {
          const on = toggleInList(LS_APL, v.id, lesson.n, lesson.title);
          ba.textContent = on ? "✓ Aplicada" : "✓ Já apliquei";
          toast(on ? "Marcada como aplicada. ✓" : "Desmarcada como aplicada.");
        });
        // tamanho da letra
        applyFontStep(getFontStep());
        const fd = document.getElementById("font-dec");
        if (fd) fd.addEventListener("click", () => applyFontStep(getFontStep() - 1));
        const fr = document.getElementById("font-reset");
        if (fr) fr.addEventListener("click", () => applyFontStep(0));
        const fi = document.getElementById("font-inc");
        if (fi) fi.addEventListener("click", () => applyFontStep(getFontStep() + 1));
        // imprimir
        const bp = document.getElementById("btn-print");
        if (bp) bp.addEventListener("click", () => window.print());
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
        ${it.text ? (typeof PackExtras !== "undefined" ? `<div class="item-body">${PackExtras.format(it.text)}</div>` : `<div class="item-text">${esc(it.text)}</div>`)
        + `<div class="item-actions"><button class="btn btn-green btn-sm" data-copy="${i}">⧉ Copiar este item</button></div>` : `<p style="color:var(--muted);font-size:14px">Texto disponível no PDF original (link acima).</p>`}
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
    // Busca por palavras: TODAS as palavras precisam aparecer (título, tema,
    // objetivo ou matéria). "frações 5 ano" funciona; a ordem não importa.
    const words = nq.split(/\s+/).filter(Boolean);
    const hay = it => (it.text || "") + " " + norm(it.title) + " " + norm(it.subject) + " " + norm(it.yearLabel || "");
    const results = words.length ? idx.filter(it => words.every(w => hay(it).indexOf(w) !== -1)) : [];
    // ordena: título começando pela primeira palavra primeiro, depois o resto
    const first = words[0] || "";
    results.sort((a, b) => (norm(b.title).indexOf(first) === 0 ? 1 : 0) - (norm(a.title).indexOf(first) === 0 ? 1 : 0));
    const shown = results.slice(0, 60);
    return `${topbar()}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › Busca</div>
      <div class="page-head"><h1>Resultados para “${esc(q)}”</h1></div>
      <form class="search-big" id="busca-form" style="box-shadow:none;border:1.5px solid var(--line)">
        <input type="search" name="q" value="${esc(q)}" aria-label="Buscar"><button type="submit">Buscar</button></form>
      <p class="search-meta">${results.length} planejamento(s) encontrado(s)${results.length > 60 ? " — mostrando os 60 primeiros" : ""}. Busca por título, tema, objetivo e código BNCC.</p>
      ${shown.length ? shown.map(r => {
        return `<a class="result-item" href="#/aula/${r.vol}/${r.n}">
          <span class="path">${esc(r.yearLabel || "")} · ${esc(r.subject || "")} · Aula ${r.n}</span>
          <h3>${esc(r.title)}</h3></a>`;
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

  // ---------- prompts (#/prompts) ----------
  const GEN_TYPES = {
    planejamento: "Planejamento de aula",
    atividade: "Atividade pronta",
    avaliacao: "Avaliação",
    adaptacao: "Adaptação",
  };
  function buildGeneratedPrompt(type, ano, materia, tema) {
    const t = (tema || "").trim() || "[TEMA]";
    const m = materia || "Todas as disciplinas";
    const a = (ano || "").trim();
    const aDo = !a ? "" : ((/ª/.test(a) ? "da " : "do ") + a);
    const aPhrase = aDo ? " " + aDo : "";
    if (type === "atividade") return "Você é um professor de " + m + aPhrase + " no Brasil. Crie uma atividade pronta para aplicar sobre o tema " + t + ", para alunos" + aPhrase + ". A atividade deve ter: título, objetivo em uma frase, materiais simples, passo a passo numerado para ler em voz alta para a turma, e como verificar se os alunos aprenderam. Se for atividade para imprimir, formate como folha A4 em preto e branco, com cabeçalho Nome, Data e Turma. Linguagem simples e direta, de professor para professor.";
    if (type === "avaliacao") return "Você é um professor de " + m + aPhrase + " no Brasil. Crie uma avaliação curta sobre o tema " + t + ", para alunos" + aPhrase + ": 5 questões variadas (múltipla escolha, resposta curta e uma aberta), com gabarito e o que observar em cada resposta. A avaliação deve verificar se o aluno entendeu o conteúdo, sem prova longa. Linguagem simples e direta.";
    if (type === "adaptacao") return "Você é um professor de " + m + aPhrase + " no Brasil. Adapte uma aula sobre o tema " + t + " para uma turma com alunos em ritmos diferentes, incluindo alunos com dificuldade de leitura e com TDAH. Dê 3 adaptações práticas: uma para quem tem mais dificuldade, uma para quem termina rápido e uma para a avaliação. Use linguagem simples, sem termos técnicos, e só materiais simples. Não invente códigos da BNCC.";
    return "Você é um professor experiente de " + m + aPhrase + " no Brasil. Monte um plano de aula completo de 50 minutos sobre o tema " + t + ". O plano deve ter: 1) objetivo da aula em uma frase; 2) a habilidade BNCC trabalhada, descrita sem inventar código — se souber o código exato, cite; se não souber, descreva só a habilidade; 3) metodologia passo a passo com o tempo de cada momento (acolhimento, apresentação do conteúdo, prática, fechamento); 4) lista de materiais simples; 5) uma atividade pronta para aplicar; 6) como verificar se os alunos aprenderam. Linguagem simples, direta, de professor para professor.";
  }
  let promptState = { cat: "", q: "", subject: "", shown: 30 };
  let promptFiltered = [];
  function promptCard(p, i) {
    const cats = D.promptCats || {};
    const meta = [cats[p.cat] || p.cat, p.subject, p.yearLabel].filter(Boolean).join(" · ");
    const src = p.source === "aula"
      ? `<a href="#/aula/${p.vol}/${p.n}">Ver a aula →</a>`
      : `<a href="#/extra/${p.extraId || ""}">Ver no extra →</a>`;
    return `<article class="prompt-card">
      <div class="prompt-seal-row"><span class="prompt-seal">✦ PROMPT</span><span class="prompt-free">Gemini gratuito + Flow gratuito</span></div>
      <h3>${esc(p.title)}</h3>
      <p class="prompt-meta">${esc(meta)}${p.purpose ? " — " + esc(p.purpose) : ""}</p>
      <p class="prompt-text">${esc(p.prompt)}</p>
      ${p.flow ? `<p class="prompt-flow">🎬 <b>Vídeo no Flow gratuito:</b> ${esc(p.flow)}</p>` : ""}
      <div class="prompt-actions">
        <button class="btn btn-yellow btn-sm" data-copy-prompt="${i}">⧉ Copiar prompt</button>
        ${src}
      </div>
    </article>`;
  }
  function renderPromptList() {
    const list = document.getElementById("prompt-list");
    const count = document.getElementById("prompt-count");
    const more = document.getElementById("prompt-more");
    if (!list) return;
    const q = norm(promptState.q);
    promptFiltered = (D.prompts || []).filter(p => {
      if (promptState.cat && p.cat !== promptState.cat) return false;
      if (promptState.subject && p.subject !== promptState.subject) return false;
      if (q && (norm(p.title) + " " + norm(p.prompt) + " " + norm(p.subject)).indexOf(q) === -1) return false;
      return true;
    });
    const shown = promptFiltered.slice(0, promptState.shown);
    list.innerHTML = shown.map((p, i) => promptCard(p, i)).join("") ||
      `<div class="empty">Nenhum prompt com esses filtros. Tente outra palavra ou limpe os filtros.</div>`;
    if (count) count.textContent = shown.length + " de " + promptFiltered.length + " prompts · " + (D.prompts || []).length + " no total";
    if (more) more.style.display = promptFiltered.length > promptState.shown ? "" : "none";
    list.querySelectorAll("[data-copy-prompt]").forEach(b => b.addEventListener("click", () => {
      const p = promptFiltered[Number(b.dataset.copyPrompt)];
      if (p) copyText(p.prompt, "Prompt copiado! Cole no Gemini gratuito. ✓");
    }));
  }
  function viewPrompts() {
    return loadPrompts().then(() => {
      const cats = D.promptCats || {};
      const subs = subjects();
      const levels = (D.manifest && D.manifest.levels) || [];
      const anoOpts = levels.map(l => l.years.map(y => `<option value="${esc(y.label + " do " + l.label)}">${esc(y.label)} — ${esc(l.label)}</option>`).join("")).join("");
      return `${topbar("prompts")}<main class="wrap">
      <div class="crumbs"><a href="#/">Início</a> › Prompts com IA</div>
      <div class="page-head"><h1>Prompts prontos com IA gratuita</h1>
      <p>${(D.prompts || []).length} prompts do Pack reunidos: os da seção 9 de cada planejamento e os 2 cadernos de prompts. Copie, cole no Gemini gratuito e receba o material pronto — sem pagar nada.</p></div>

      <section class="gen-box">
        <h2>Gerador de prompt</h2>
        <p>Escolha ano, matéria, tema e tipo de conteúdo. O site monta o prompt completo — <b>copie e cole no Gemini gratuito</b>, que devolve o material pronto.</p>
        <form id="gen-form" class="gen-form">
          <label>Ano / série
            <select id="gen-ano"><option value="">Não especificar</option>${anoOpts}</select></label>
          <label>Matéria
            <select id="gen-materia"><option value="">Todas as disciplinas</option>${subs.map(s => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join("")}</select></label>
          <label>Tema da aula
            <input id="gen-tema" type="text" placeholder="Ex.: fotossíntese, frações, cordel" autocomplete="off"></label>
          <label>Tipo de conteúdo
            <select id="gen-tipo">${Object.keys(GEN_TYPES).map(k => `<option value="${k}">${GEN_TYPES[k]}</option>`).join("")}</select></label>
          <button class="btn btn-green" type="submit">Gerar prompt</button>
        </form>
        <div id="gen-result" hidden>
          <div class="prompt-card">
            <div class="prompt-seal-row"><span class="prompt-seal">✦ PROMPT</span><span class="prompt-free">Gemini gratuito + Flow gratuito</span></div>
            <p class="prompt-text" id="gen-text"></p>
            <div class="prompt-actions">
              <button class="btn btn-yellow btn-sm" id="gen-copy">⧉ Copiar prompt</button>
              <a class="btn btn-green btn-sm" href="https://gemini.google.com" target="_blank" rel="noopener">Abrir Gemini gratuito ↗</a>
            </div>
          </div>
        </div>
      </section>

      <h2 class="section-title">Todos os prompts</h2>
      <p class="section-sub">Filtre por finalidade, matéria ou palavra — cada prompt tem botão de copiar.</p>
      <div class="filters" id="prompt-cat-filters">
        <button class="filter-btn ${!promptState.cat ? "active" : ""}" data-cat="">Todas</button>
        ${Object.keys(cats).map(k => `<button class="filter-btn ${promptState.cat === k ? "active" : ""}" data-cat="${k}">${esc(cats[k])}</button>`).join("")}
      </div>
      <div class="prompt-search">
        <input type="search" id="prompt-q" placeholder="Buscar no prompt… ex.: ditado, frações, inclusão" aria-label="Buscar prompt" value="${esc(promptState.q)}">
        <select id="prompt-subject" aria-label="Filtrar por matéria">
          <option value="">Todas as matérias</option>
          ${subs.map(s => `<option value="${esc(s.name)}" ${promptState.subject === s.name ? "selected" : ""}>${esc(s.name)}</option>`).join("")}
        </select>
      </div>
      <p class="search-meta" id="prompt-count"></p>
      <div id="prompt-list"></div>
      <p style="text-align:center"><button class="btn btn-outline" id="prompt-more">Ver mais prompts</button></p>
    </main>${footer()}`;
    }).catch(() => viewError("Não consegui carregar os prompts. Verifique sua conexão e tente de novo."));
  }
  function bindPrompts() {
    const gf = document.getElementById("gen-form");
    if (gf) gf.addEventListener("submit", e => {
      e.preventDefault();
      const text = buildGeneratedPrompt(
        document.getElementById("gen-tipo").value,
        document.getElementById("gen-ano").value,
        document.getElementById("gen-materia").value,
        document.getElementById("gen-tema").value
      );
      const res = document.getElementById("gen-result");
      document.getElementById("gen-text").textContent = text;
      if (res) res.hidden = false;
      const gc = document.getElementById("gen-copy");
      if (gc) gc.onclick = () => copyText(text, "Prompt copiado! Cole no Gemini gratuito. ✓");
      if (res) res.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    document.querySelectorAll("#prompt-cat-filters .filter-btn").forEach(b => b.addEventListener("click", () => {
      promptState.cat = b.dataset.cat; promptState.shown = 30;
      document.querySelectorAll("#prompt-cat-filters .filter-btn").forEach(x => x.classList.toggle("active", x === b));
      renderPromptList();
    }));
    const q = document.getElementById("prompt-q");
    if (q) q.addEventListener("input", () => { promptState.q = q.value.trim(); promptState.shown = 30; renderPromptList(); });
    const s = document.getElementById("prompt-subject");
    if (s) s.addEventListener("change", () => { promptState.subject = s.value; promptState.shown = 30; renderPromptList(); });
    const more = document.getElementById("prompt-more");
    if (more) more.addEventListener("click", () => { promptState.shown += 60; renderPromptList(); });
    renderPromptList();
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
    return `${topbar()}<main class="wrap"><div class="empty"><div class="spinner" aria-hidden="true"></div><p>Carregando…</p></div></main>${footer()}`;
  }

  // ---------- roteador ----------
  function parseHash() {
    const raw = (location.hash || "#/").replace(/^#\/?/, "");
    const [path, query] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    return { parts, query: new URLSearchParams(query || "") };
  }
  async function render() {
    // Link de recuperação de senha do e-mail: abre a tela de
    // definir nova senha antes de qualquer outra coisa.
    const recovery = PackAuth.recoveryTokens();
    if (recovery) {
      app.innerHTML = viewSetPassword(); bindSetPassword(recovery); window.scrollTo(0, 0); return;
    }
    let logged = PackAuth.isLoggedIn();
    if (!logged) logged = await PackAuth.ensureSession();
    if (!logged) {
      app.innerHTML = viewLogin(); bindLogin(); window.scrollTo(0, 0); return;
    }
    // Sessão válida no navegador: confere no servidor em segundo
    // plano (conta banida derruba o login sem travar a tela).
    PackAuth.validateSession().then(function (ok) {
      if (!ok && PackAuth.isLoggedIn() === false) render();
    }).catch(function () {});
    // Os dados iniciais (manifest/busca/extras) carregam aqui —
    // no modo trancado (fase 2) só depois do login.
    if (!PackData.ready()) {
      app.innerHTML = viewLoading(); bindChrome();
      try { await PackData.boot(); }
      catch (e) {
        app.innerHTML = `${topbar()}<main class="wrap"><div class="empty"><p>Não consegui carregar os planejamentos.</p><p><button class="btn btn-green" id="retry-load">Tentar de novo</button></p></div></main>${footer()}`;
        const b = document.getElementById("retry-load");
        if (b) b.addEventListener("click", function () { render(); });
        return;
      }
    }
    const { parts, query } = parseHash();
    let html;
    if (parts.length === 0) { app.innerHTML = viewHome(); bindHome(); bindChrome(); window.scrollTo(0, 0); return; }
    const [r, a, b] = parts;
    if (r === "login") { location.hash = "#/"; return; }
    if (r === "nivel") { app.innerHTML = viewNivel(a); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "materias") { app.innerHTML = viewMaterias(); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "materia") { app.innerHTML = viewMateria(a); bindChrome(); window.scrollTo(0, 0); return; }
    if (r === "prompts") {
      app.innerHTML = viewLoading(); bindChrome();
      viewPrompts().then(h => { app.innerHTML = h; bindPrompts(); bindChrome(); window.scrollTo(0, 0); });
      return;
    }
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
