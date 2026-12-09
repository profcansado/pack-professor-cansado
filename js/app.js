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
  // Paleta por matéria (espelho do CSS) — usada pelo cartão de arte gerado por código.
  const SUBJ_COLORS = {
    "arte": ["#C2410C", "#F97316", "#FDEEE3"],
    "historia-da-arte": ["#5E1224", "#BE123C", "#F9E9EC"],
    "matematica": ["#1E2A6E", "#4F46E5", "#EBEEF6"],
    "lingua-portuguesa": ["#0F4C4C", "#0D9488", "#E6F1F1"],
    "ciencias": ["#0369A1", "#0EA5E9", "#E7F0F7"],
    "biologia": ["#166534", "#16A34A", "#E8F4EB"],
    "geografia": ["#92400E", "#D97706", "#FAF0E2"],
    "historia": ["#4C1D95", "#7C3AED", "#F0EAF9"],
    "lingua-inglesa": ["#0E7490", "#06B6D4", "#E4F2F5"],
    "quimica": ["#86198F", "#C026D3", "#F8E9F9"],
    "fisica": ["#1D4ED8", "#3B82F6", "#E8EEFB"],
    "sociologia": ["#BE185D", "#EC4899", "#FBE9F0"],
    "filosofia": ["#334155", "#64748B", "#E9EBEE"],
    "educacao-fisica": ["#15803D", "#22C55E", "#E9F5EC"],
    "ensino-religioso": ["#A16207", "#CA8A04", "#FBF3DC"],
    "projeto-de-vida": ["#065F46", "#059669", "#E5F1EC"],
    "cultura-popular": ["#B91C1C", "#EF4444", "#FBE9E9"]
  };
  // Cartão de arte por aula: bloco geométrico flat determinístico (nº da aula
  // + cor da matéria). Zero peso, sempre na paleta. Exibido no hero da aula
  // quando não houver ilustração própria da matéria.
  function artCardSVG(n, slug) {
    const c = SUBJ_COLORS[slug] || SUBJ_COLORS.matematica;
    const subj = c[0], accent = c[1], tint = c[2];
    const variant = ((Number(n) || 1) - 1) % 4;
    let shapes = "";
    if (variant === 0) {
      shapes = '<circle cx="150" cy="34" r="30" fill="' + accent + '"/><rect x="14" y="66" width="86" height="40" fill="' + subj + '"/><circle cx="52" cy="86" r="12" fill="#FFC400"/><rect x="118" y="76" width="68" height="10" fill="' + subj + '"/>';
    } else if (variant === 1) {
      shapes = '<rect x="0" y="0" width="200" height="26" fill="' + accent + '"/><polygon points="100,34 150,104 50,104" fill="' + subj + '"/><circle cx="158" cy="84" r="20" fill="#FFC400"/><rect x="14" y="96" width="60" height="8" fill="' + subj + '"/>';
    } else if (variant === 2) {
      shapes = '<circle cx="60" cy="60" r="44" fill="' + subj + '"/><circle cx="60" cy="60" r="22" fill="' + tint + '"/><circle cx="60" cy="60" r="9" fill="' + accent + '"/><rect x="126" y="18" width="58" height="84" fill="' + accent + '"/><rect x="126" y="18" width="58" height="12" fill="#FFC400"/>';
    } else {
      shapes = '<rect x="14" y="14" width="70" height="70" fill="' + subj + '"/><rect x="40" y="40" width="70" height="70" fill="' + accent + '" opacity="0.85"/><circle cx="150" cy="36" r="24" fill="#FFC400"/><rect x="126" y="86" width="60" height="10" fill="' + subj + '"/>';
    }
    return '<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cartão de arte da aula ' + n + '"><rect width="200" height="120" fill="' + tint + '"/>' + shapes + '</svg>';
  }
  // Marca a matéria no <body> para a paleta por matéria do CSS.
  // Rotas sem matéria (home, busca, prompts, extras, ENEM, login) limpam.
  function setMateria(slug) {
    if (slug) document.body.dataset.materia = slug;
    else delete document.body.dataset.materia;
  }
  // Extrai "Eu consigo" e "Pergunta-guia" da seção 2 do md da aula.
  // Devolve os textos e o md sem essas linhas (para não duplicar no cartão
  // da seção 2). Se a aula não tiver, devolve null — nada é inventado.
  function extractCallouts(md) {
    const eu = String(md || "").match(/\*\*Eu consigo:\*\*\s*([^\n]+)/);
    const pg = String(md || "").match(/\*\*Pergunta-guia:\*\*\s*([^\n]+)/);
    const clean = String(md || "")
      .replace(/\*\*Eu consigo:\*\*[^\n]*\n?/g, "")
      .replace(/\*\*Pergunta-guia:\*\*[^\n]*\n?/g, "");
    return { eu: eu && eu[1].trim(), pg: pg && pg[1].trim(), md: clean };
  }
  // Renderiza o md da aula como cartões de seção: cada "## N. Título" vira
  // <section class="sec-card"> com o número em círculo. A seção 9 (Gemini
  // + Flow) vira o cartão PROMPT índigo/amarelo; a seção 3 (BNCC) ganha o
  // cartão branco interno; a seção 10 (diário) é removida daqui (vai para a
  // caixa de diário) e o título "# Planejamento N" some (já está no hero).
  function renderLessonSections(md) {
    const body = String(md || "").replace(/\n## 10\.[\s\S]*$/, "").replace(/^#\s+[^\n]*\n/, "");
    const parts = body.split(/(?=^##\s+\d+\.)/m);
    return parts.map(part => {
      const m = part.match(/^##\s+(\d+)\.\s*(.*)/);
      if (!m) return PackMD.render(part);
      const n = Number(m[1]);
      const title = m[2].trim();
      const rest = part.replace(/^##\s+\d+\.\s*[^\n]*\n?/, "");
      const cls = n === 9 ? "sec-card ai" : "sec-card";
      let inner = PackMD.render(rest);
      if (n === 3) inner = '<div class="bncc-card">' + inner + '</div>';
      return '<section class="' + cls + '"><h2><span class="n">' + n + '</span> ' + esc(title) + '</h2>' + inner + '</section>';
    }).join("");
  }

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
  const NAV_ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
    materias: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>',
    prompts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
    extras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>',
    enem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>'
  };
  function topbar(active) {
    const on = (k) => active === k ? "active" : "";
    return `<header class="topbar${active === "home" ? " topbar-home" : ""}"><div class="topbar-inner">
      <a class="brand" href="#/"><span class="brand-mark">P</span>
        <span class="brand-name">Pack Professor Cansado<small>PLANEJAMENTOS BNCC</small></span></a>
      <form class="topbar-search" id="top-search"><input type="search" name="q" placeholder="Buscar planejamento, tema, matéria…" aria-label="Buscar"><button type="submit">Buscar</button></form>
      <nav class="topnav" aria-label="Navegação principal">
        <a href="#/" class="${on("home")}">Início</a>
        <a href="#/materias" class="${on("materias")}">Matérias</a>
        <a href="#/prompts" class="${on("prompts")}">Prompts</a>
        <a href="#/extras" class="${on("extras")}">Extras</a>
        <a href="#/enem" class="${on("enem")}">ENEM</a>
      </nav>
      <button class="btn-logout" id="btn-logout" aria-label="Sair" title="Sair">${NAV_ICONS.logout}</button>
    </div></header>
    <nav class="bottomnav" aria-label="Navegação principal">
      <a href="#/" class="${on("home")}">${NAV_ICONS.home}<span>Início</span></a>
      <a href="#/materias" class="${on("materias")}">${NAV_ICONS.materias}<span>Matérias</span></a>
      <a href="#/prompts" class="${on("prompts")}">${NAV_ICONS.prompts}<span>Prompts</span></a>
      <a href="#/extras" class="${on("extras")}">${NAV_ICONS.extras}<span>Extras</span></a>
      <a href="#/enem" class="${on("enem")}">${NAV_ICONS.enem}<span>ENEM</span></a>
    </nav>`;
  }
  function footer() {
    const vols = (D.manifest && D.manifest.volumes) || [];
    const lessons = vols.reduce((a, v) => a + (v.lessons ? v.lessons.length : 0), 0);
    const extras = (D.extras || []).length;
    return `<footer class="footer"><b>Pack Professor Cansado</b> · ${vols.length || 142} volumes · ${lessons || 3560} planejamentos BNCC · ${extras || 16} materiais extras<br>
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
        <li><b>${lessons || 3560} planejamentos</b> prontos de 50 minutos, do 1º ano ao Ensino Médio</li>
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
      <div class="empty">Você ainda não favoritou nada — explore as matérias abaixo.<br><br>Dentro de uma aula, toque em <b>♡ Favoritar</b> ou <b>✓ Já apliquei</b> para encontrá-la aqui rapidinho.<br><br><a class="btn btn-green btn-sm" href="#/materias">Explorar as matérias →</a></div>`}

      <h2 class="section-title">Navegue por matéria</h2>
      <p class="section-sub">Entre direto na matéria — todos os anos e níveis num só lugar.</p>
      <div class="grid">${subs.map(s => `<a class="card subject-card" data-subject="${s.slug}" href="#/materia/${s.slug}">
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
      <div class="grid">${subs.map(s => `<a class="card subject-card" data-subject="${s.slug}" href="#/materia/${s.slug}">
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
        <div class="grid">${byLevel[l].map(v => `<a class="card vol-card level-${l}" href="#/volume/${v.id}">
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
      <div class="grid">${vols.map(v => `<a class="card vol-card level-${levelId}" href="#/volume/${v.id}">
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
      const aplicadas = v.lessons.filter(l => isAplicada(v.id, l.n)).length;
      return `${topbar()}<main class="wrap">
        <div class="crumbs"><a href="#/">Início</a> › <a href="#/nivel/${v.level}">${esc(level ? level.label : "")}</a> › <a href="#/ano/${v.level}/${v.year}">${esc(v.yearLabel)}</a> › ${esc(v.subject)}</div>
        <div class="page-head volume-head"><h1>${esc(v.yearLabel)} · ${esc(v.subject)}</h1>
        <p>${v.lessons.length} planejamentos de 50 minutos · ${v.pages ? v.pages + " páginas no volume" : ""}</p>
        ${v.introMd ? `<div class="intro">${PackMD.render(v.introMd)}</div>` : ""}</div>
        <div class="volume-progress" role="progressbar" aria-valuenow="${aplicadas}" aria-valuemin="0" aria-valuemax="${v.lessons.length}" aria-label="Aulas aplicadas neste volume">
          <div class="lesson-progress-track"><div class="lesson-progress-fill" style="width:${v.lessons.length ? Math.round(aplicadas / v.lessons.length * 100) : 0}%"></div></div>
          <span class="lesson-progress-text">${aplicadas} de ${v.lessons.length} aulas aplicadas</span>
        </div>
        <div class="lesson-list">${v.lessons.map(l => `<a class="lesson-item" href="#/aula/${v.id}/${l.n}">
          <span class="lesson-num">${l.n}</span>
          <span><h3>${esc(l.title)}</h3>
          ${l.objective ? `<p>${esc(l.objective)}</p>` : ""}
          ${(l.bncc && l.bncc.length) ? `<span class="bncc">${l.bncc.map(c => `<span class="bncc-code">${esc(c)}</span>`).join("")}</span>` : ""}
          <span class="lesson-badges"><span class="lesson-badge">Aula ${l.n} de ${v.lessons.length}</span>${isFav(v.id, l.n) ? `<span class="lesson-state fav">♥ Favorita</span>` : ""}${isAplicada(v.id, l.n) ? `<span class="lesson-state apl">✓ Aplicada</span>` : ""}</span>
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
      const slug = v.subjectSlug || slugify(v.subject);
      const pct = Math.round(lesson.n / v.lessons.length * 100);
      const co = extractCallouts(lesson.md);
      return `${topbar()}<main class="wrap">
        <div class="crumbs"><a href="#/">Início</a> › <a href="#/nivel/${v.level}">${esc(level ? level.label : "")}</a> › <a href="#/ano/${v.level}/${v.year}">${esc(v.yearLabel)}</a> › <a href="#/volume/${v.id}">${esc(v.subject)}</a> › Aula ${lesson.n}</div>
        <div class="lesson-hero">
          <div class="hero-main">
            <div class="kicker">${esc(v.subject)} · ${esc(v.yearLabel)} · Aula ${lesson.n} de ${v.lessons.length}</div>
            <h1>${esc(lesson.title)}</h1>
            ${(lesson.bncc && lesson.bncc.length) ? `<span class="bncc">${lesson.bncc.map(c => `<span class="bncc-code">${esc(c)}</span>`).join("")}</span>` : ""}
            <div class="progress" role="progressbar" aria-valuenow="${lesson.n}" aria-valuemin="1" aria-valuemax="${v.lessons.length}" aria-label="Progresso neste volume"><i style="width:${pct}%"></i></div>
            <span class="progress-text">Aula ${lesson.n} de ${v.lessons.length} · ${pct}% do volume</span>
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
          </div>
          <img class="hero-img" src="${subjectImg(slug)}" alt="Ilustração de ${esc(v.subject)}" onerror="this.style.display='none';var a=this.nextElementSibling;if(a)a.style.display='block';">
          <div class="hero-art" style="display:none">${artCardSVG(lesson.n, slug)}</div>
        </div>
        ${(co.eu || co.pg) ? `<div class="lesson-callout">${co.eu ? `<div><b>★ Eu consigo:</b> ${esc(co.eu)}</div>` : ""}${co.pg ? `<div><b>? Pergunta-guia:</b> ${esc(co.pg)}</div>` : ""}</div>` : ""}
        <div class="copybar">
          <button class="btn btn-green" id="copy-all">⧉ Copiar aula completa</button>
          ${lesson.diary ? `<button class="btn btn-yellow" id="copy-diary">✎ Copiar texto do diário</button>` : ""}
          <a class="btn btn-outline" href="#/volume/${v.id}">← Voltar às ${v.lessons.length} aulas</a>
        </div>
        <article class="lesson-body">${renderLessonSections(co.md)}</article>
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

  // ---------- ENEM ----------
  const ENEM_THEMES = [
    { year: 2026, theme: "A valorização do Sistema Único de Saúde (SUS) como direito universal", abordagem: "Tese: o SUS é o maior sistema público de saúde do mundo e garante atendimento gratuito a todos, mas sofre com subfinanciamento e falta de profissionais. Repertório: a Constituição de 1988, art. 196 — saúde como direito de todos e dever do Estado — e a Lei 8.080/1990, que regula o SUS. Proposta: ampliar o financiamento e fortalecer a atenção básica, com mais equipes de saúde da família e redução das filas." },
    { year: 2025, theme: "Perspectivas acerca do envelhecimento na sociedade brasileira", abordagem: "Tese: o Brasil envelhece rápido e a sociedade ainda trata o idoso como peso, não como sujeito de direitos. Repertório: o Estatuto da Pessoa Idosa (Lei 10.741/2003) e os dados do IBGE — 10,9% da população com 65 anos ou mais em 2022. Proposta: políticas de envelhecimento ativo com Estado, família e sociedade, como centros de convivência e acessibilidade." },
    { year: 2024, theme: "Desafios para a valorização da herança africana no Brasil", abordagem: "Tese: a herança africana formou a cultura, a língua e a religiosidade do Brasil, mas ainda é pouco reconhecida. Repertório: a Lei 10.639/2003, que tornou obrigatório o ensino de história e cultura afro-brasileira; o samba e o candomblé como patrimônios. Proposta: ampliar a aplicação da lei nas escolas, com formação de professores e acervos sobre história africana." },
    { year: 2023, theme: "Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil", abordagem: "Tese: o cuidado sustenta a vida e a economia, mas é invisível porque é feito sobretudo por mulheres, sem remuneração. Repertório: a Constituição de 1988 (igualdade entre os gêneros) e os dados do IBGE sobre o tempo que as mulheres gastam em afazeres domésticos. Proposta: políticas de remuneração e divisão do cuidado, como creches públicas e licença parental compartilhada." },
    { year: 2022, theme: "Desafios para a valorização de comunidades e povos tradicionais no Brasil", abordagem: "Tese: povos indígenas, quilombolas e ribeirinhos guardam saberes e territórios essenciais, mas vivem sob ameaça. Repertório: a Constituição de 1988 (direitos territoriais) e a demarcação de terras indígenas. Proposta: acelerar a demarcação e garantir saúde e educação diferenciadas nas comunidades." },
    { year: 2021, theme: "Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil", abordagem: "Tese: sem registro civil, a pessoa não existe oficialmente e fica fora de direitos básicos. Repertório: a certidão de nascimento como porta de entrada da cidadania; o sub-registro no Brasil. Proposta: mutirões de registro e busca ativa em maternidades e comunidades isoladas." },
    { year: 2020, theme: "O estigma associado às doenças mentais na sociedade brasileira", abordagem: "Tese: o estigma afasta quem sofre de transtornos mentais do tratamento e do convívio. Repertório: a Reforma Psiquiátrica brasileira e a Lei 10.216/2001; campanhas como o Janeiro Branco. Proposta: ampliar os CAPS e levar educação sobre saúde mental às escolas." },
    { year: 2019, theme: "Democratização do acesso ao cinema no Brasil", abordagem: "Tese: o cinema é cultura e direito, mas salas e produções se concentram nas grandes cidades. Repertório: a Lei 13.006/2014 (exibição de filmes nacionais nas escolas) e o papel do cinema na formação crítica. Proposta: cineclubes e mostras gratuitas em escolas e espaços públicos do interior." },
    { year: 2018, theme: "Manipulação do comportamento do usuário pelo controle de dados na internet", abordagem: "Tese: plataformas usam dados pessoais para prever e influenciar o comportamento do usuário. Repertório: a Lei Geral de Proteção de Dados (LGPD, 2018) e o debate sobre o 'capitalismo de vigilância'. Proposta: educação digital nas escolas e fiscalização do uso de dados." },
    { year: 2017, theme: "Desafios para a formação educacional de surdos no Brasil", abordagem: "Tese: surdos têm direito à educação em Libras, mas faltam escolas bilíngues e intérpretes. Repertório: a Lei 10.436/2002, que reconhece a Libras como meio legal de comunicação. Proposta: ampliar escolas bilíngues e a formação de professores e intérpretes de Libras." },
    { year: 2016, theme: "Caminhos para combater a intolerância religiosa no Brasil", abordagem: "Tese: a intolerância religiosa fere a liberdade de crença garantida pela Constituição. Repertório: o art. 5º da Constituição (liberdade de consciência e de crença) e os casos de violência contra terreiros. Proposta: campanhas de respeito à diversidade religiosa e punição aos crimes de intolerância." },
    { year: 2015, theme: "A persistência da violência contra a mulher na sociedade brasileira", abordagem: "Tese: a violência contra a mulher persiste porque o machismo ainda é tolerado. Repertório: a Lei Maria da Penha (2006) e a Lei do Feminicídio (2015). Proposta: fortalecer a rede de proteção (delegacias da mulher, casas-abrigo) e a educação para a igualdade de gênero." }
  ];
  const ENEM_TREINO = [
    { n: 1, theme: "Desafios para a inclusão digital de idosos no Brasil", t1: "Para muitos idosos, o telefone celular é a ponte para a família, o banco e o médico. Mas letras pequenas, senhas que mudam o tempo todo e golpes cada vez mais convincentes transformam essa ponte em um obstáculo — e a exclusão digital vira exclusão social.", t2: "O Estatuto da Pessoa Idosa garante o direito ao respeito, à dignidade e à participação na vida comunitária. Garantir esses direitos hoje passa também por garantir o acesso às tecnologias que organizam a vida cotidiana.", estrutura: "1) Introdução: apresente o problema e sua tese — a exclusão digital isola o idoso. 2) Desenvolvimento 1: as barreiras (aparelhos pouco acessíveis, falta de ensino, medo de golpes). 3) Desenvolvimento 2: as consequências (isolamento, dependência, perda de autonomia). 4) Conclusão: proposta de intervenção — cursos gratuitos de tecnologia para idosos, com agentes públicos e materiais em letra grande." },
    { n: 2, theme: "Os impactos do consumo de alimentos ultraprocessados na saúde dos brasileiros", t1: "Biscoitos recheados, refrigerantes, salgadinhos e macarrão instantâneo ocupam cada vez mais espaço no prato dos brasileiros. São baratos, práticos e feitos para viciar — e o preço aparece depois, na saúde.", t2: "O Guia Alimentar para a População Brasileira classifica os alimentos pelo grau de processamento e recomenda que os ultraprocessados sejam evitados, dando preferência a alimentos in natura e minimamente processados.", estrutura: "1) Introdução: apresente o problema e sua tese — o ultraprocessado virou base da alimentação. 2) Desenvolvimento 1: as causas (preço baixo, praticidade, publicidade). 3) Desenvolvimento 2: as consequências (obesidade, diabetes e doenças do coração). 4) Conclusão: proposta de intervenção — rotulagem clara, taxação e alimentação saudável nas escolas." },
    { n: 3, theme: "Desafios para a preservação das línguas indígenas no Brasil", t1: "Centenas de línguas indígenas são faladas no Brasil, e muitas delas têm poucos falantes, quase sempre idosos. Quando uma língua some, some junto um modo inteiro de ver o mundo.", t2: "A Constituição de 1988 reconhece aos povos indígenas o direito de manter suas línguas, costumes e tradições, e garante o ensino fundamental também na língua materna indígena.", estrutura: "1) Introdução: apresente o problema e sua tese — cada língua que some é uma perda cultural. 2) Desenvolvimento 1: as causas (falta de registro e de ensino, pressão do português). 3) Desenvolvimento 2: as consequências (perda de saberes tradicionais e de identidade). 4) Conclusão: proposta de intervenção — escolas indígenas bilíngues, registro das línguas e produção de materiais didáticos." }
  ];
  const ENEM_QUIZ = [
    { area: "Linguagens", q: "Leia o texto:\n\n“Dona Lúcia sai de casa duas horas antes da consulta. Não é exagero: é que o ônibus 'passa quando quer', como ela diz, rindo — um riso que não esconde o cansaço. Quando o ônibus atrasa, ela perde a consulta. Quando perde a consulta, espera meses por outra.”\n\nA fala da personagem revela, principalmente:", opts: ["a satisfação com o transporte público da cidade.", "a naturalização da precariedade do transporte público.", "o desinteresse da personagem pela própria saúde.", "a preferência da personagem por consultas particulares.", "a pontualidade do transporte coletivo."], answer: 1, why: "O riso de dona Lúcia não é de satisfação: ela trata o atraso como algo normal, esperado. O texto critica a precariedade do transporte, que faz a personagem perder consultas." },
    { area: "Linguagens · Inglês", q: "Read the text:\n\n“In many Brazilian cities, community libraries run by volunteers do much more than lend books: they organize reading circles, help children with homework and offer a safe place to study after school.”\n\nAccording to the text, community libraries:", opts: ["only lend books to registered members.", "charge a monthly fee for their activities.", "offer reading circles, homework help and a study space.", "replace public schools in the neighborhoods.", "work only during school holidays."], answer: 2, why: "O texto diz que as bibliotecas fazem 'much more than lend books' e lista: círculos de leitura, ajuda com a lição de casa e um lugar seguro para estudar." },
    { area: "Matemática", q: "Uma receita de bolo para 8 pessoas usa 400 g de farinha. Para preparar a mesma receita para 20 pessoas, mantendo a proporção, serão necessários:", opts: ["800 g de farinha.", "1 kg de farinha.", "1,2 kg de farinha.", "1,5 kg de farinha.", "2 kg de farinha."], answer: 1, why: "400 g ÷ 8 pessoas = 50 g por pessoa. Para 20 pessoas: 20 × 50 g = 1.000 g, ou seja, 1 kg." },
    { area: "Matemática", q: "As notas de cinco alunos em uma prova foram: 6, 7, 8, 8 e 11. A média e a mediana dessas notas são, respectivamente:", opts: ["8 e 8.", "8 e 7.", "7 e 8.", "8,5 e 8.", "7,5 e 8."], answer: 0, why: "Média: (6 + 7 + 8 + 8 + 11) ÷ 5 = 40 ÷ 5 = 8. Mediana: com os valores ordenados (6, 7, 8, 8, 11), o valor central é 8." },
    { area: "Ciências da Natureza · Biologia", q: "Em uma cadeia alimentar, o capim é comido pelo gafanhoto, que é comido pelo sapo, que é comido pela cobra. Se os sapos desaparecerem dessa cadeia, o efeito mais provável é:", opts: ["os gafanhotos diminuírem e as cobras aumentarem.", "os gafanhotos aumentarem e as cobras diminuírem por falta de alimento.", "o capim desaparecer por falta de polinização.", "as cobras passarem a comer capim.", "nada mudar, pois cada espécie vive isolada."], answer: 1, why: "Sem o predador (sapo), a população de gafanhotos cresce; sem sua presa, as cobras ficam sem alimento e diminuem. É o efeito em cascata da cadeia alimentar." },
    { area: "Ciências da Natureza · Física", q: "Para aquecer 1 kg de água de 20 °C até 30 °C, são necessárias, aproximadamente, quantas calorias? (calor específico da água = 1 cal/g·°C)", opts: ["100 cal.", "1.000 cal.", "10.000 cal.", "100.000 cal.", "1.000.000 cal."], answer: 2, why: "Q = m · c · ΔT = 1.000 g × 1 cal/g·°C × 10 °C = 10.000 cal." },
    { area: "Ciências da Natureza · Química", q: "O vinagre usado na cozinha é uma solução de ácido acético em água. O grupo funcional que caracteriza o ácido acético é:", opts: ["a hidroxila (–OH) dos álcoois.", "a carbonila (C=O) das cetonas.", "a carboxila (–COOH).", "o grupo amino (–NH₂).", "o grupo éster (–COO–)."], answer: 2, why: "O ácido acético é CH₃COOH: sua fórmula termina no grupo –COOH, a carboxila, que define os ácidos carboxílicos." },
    { area: "Ciências Humanas · História", q: "No Brasil colonial, a principal atividade econômica do Nordeste durante o século XVI foi:", opts: ["a mineração de ouro.", "o cultivo da cana-de-açúcar nos engenhos.", "o cultivo do café.", "a extração da borracha.", "a criação de gado no sertão."], answer: 1, why: "A economia colonial do Nordeste se organizou em torno dos engenhos de açúcar, com mão de obra escravizada. A mineração é do século XVIII e o café, do século XIX." },
    { area: "Ciências Humanas · Geografia", q: "A urbanização brasileira se intensificou a partir da segunda metade do século XX, principalmente por causa:", opts: ["da mecanização do campo e da industrialização, que empurraram migrantes para as cidades.", "do aumento da natalidade nas áreas rurais.", "da proibição legal da migração interna.", "da expansão do extrativismo vegetal.", "da criação das capitanias hereditárias."], answer: 0, why: "A mecanização reduziu o trabalho no campo e as indústrias atraíram trabalhadores para as cidades — o êxodo rural que acelerou a urbanização." },
    { area: "Ciências Humanas · Sociologia", q: "Segundo a Constituição Federal de 1988, a educação é:", opts: ["direito de todos e dever do Estado e da família.", "dever exclusivo do Estado, sem participação da família.", "um privilégio de quem tem emprego formal.", "obrigação apenas das famílias.", "um direito restrito às crianças até 12 anos."], answer: 0, why: "É o art. 205 da Constituição: “A educação, direito de todos e dever do Estado e da família, será promovida e incentivada com a colaboração da sociedade”." }
  ];
  function viewEnem() {
    return `${topbar("enem")}<main class="wrap">
      <section class="hero">
        <div class="hero-text">
        <h1>ENEM — <em>tudo para o exame</em> num só lugar.</h1>
        <p>Temas de redação, treino, redações nota 1000 de verdade e um simulado interativo para testar o que você já sabe.</p>
        <div class="quick-chips">
          <button type="button" class="chip" data-scroll="temas">Temas de redação</button>
          <button type="button" class="chip" data-scroll="treino">Treino de redação</button>
          <button type="button" class="chip" data-scroll="nota1000">Redações nota 1000</button>
          <button type="button" class="chip" data-scroll="simulado">Simulado</button>
          <button type="button" class="chip" data-scroll="o-que-mais-cai">O que mais cai</button>
        </div>
        </div>
      </section>

      <h2 class="section-title" id="temas">Temas de redação — 2015 a 2026</h2>
      <p class="section-sub">Os temas oficiais do Enem, do mais recente ao mais antigo, cada um com uma ideia de como abordar.</p>
      <div class="grid">${ENEM_THEMES.map(t => `<article class="card" id="tema-${t.year}">
        <span class="tag">Enem ${t.year}</span>
        <h3>${esc(t.theme)}</h3>
        <p><b>Como abordar:</b> ${esc(t.abordagem)}</p></article>`).join("")}</div>

      <h2 class="section-title" id="treino">Treino de redação</h2>
      <p class="section-sub">Propostas de treino criadas para praticar — <b>não são temas oficiais de prova</b>. Escreva em até 30 linhas e confira com a checklist das 5 competências.</p>
      ${ENEM_TREINO.map(p => `<div class="card" style="margin-bottom:14px">
        <span class="tag yellow">Proposta de treino ${p.n}</span>
        <h3 style="margin-top:8px">${esc(p.theme)}</h3>
        <p class="x-category">Textos motivadores</p>
        <p><b>Texto I</b> — ${esc(p.t1)}</p>
        <p><b>Texto II</b> — ${esc(p.t2)}</p>
        <p class="x-category">Estrutura sugerida</p>
        <p>${esc(p.estrutura)}</p>
        <p class="x-category">Checklist — as 5 competências do Enem</p>
        <ul class="x-bullets">
          <li><b>Competência 1:</b> norma culta, sem erros graves de gramática e ortografia.</li>
          <li><b>Competência 2:</b> responda ao tema, sem fugir nem tangenciar.</li>
          <li><b>Competência 3:</b> argumentos com repertório (lei, dado, autor, fato histórico).</li>
          <li><b>Competência 4:</b> conectivos ligando as partes do texto.</li>
          <li><b>Competência 5:</b> proposta com agente, ação, meio e finalidade, respeitando os direitos humanos.</li>
        </ul></div>`).join("")}

      <h2 class="section-title" id="nota1000">Redações nota 1000 — de verdade</h2>
      <p class="section-sub">Textos que tiraram nota máxima no Enem 2023, publicados pelo Inep na Cartilha do Participante 2024. Leia, repare na estrutura e copie o método — não o texto.</p>
      <div class="x-box-objective"><b>Como é uma redação nota 1000?</b> São 5 competências, cada uma valendo 200 pontos: (1) domínio da escrita formal; (2) compreensão da proposta e repertório; (3) seleção e organização dos argumentos; (4) coesão — os conectivos; (5) proposta de intervenção respeitando os direitos humanos. Nota 1000 é 200 em todas as cinco.</div>

      <div class="card" style="margin-bottom:14px">
        <span class="tag green">Nota 1000 · Enem 2023</span>
        <h3 style="margin-top:8px">Amanda Teixeira Zampiris</h3>
        <p>Tema: “Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil”. Fonte: Inep, <i>A redação no Enem 2024: cartilha do participante</i> (CC BY-NC).</p>
        <details class="enem-details"><summary>Ler a redação completa</summary>
        <div class="enem-essay" style="margin-top:10px">
        <p>Na obra intitulada “Brasil, País do Futuro”, Stefan Zweig, autor austríaco, em sua visita ao Brasil, defendeu a ideia de que o país estava destinado a ser um dos mais importantes países do mundo no futuro. No entanto, 80 anos depois, as previsões do autor ainda não se concretizaram e os desafios para enfrentar a invisibilidade do trabalho de cuidado — realizado por mulheres — são entraves para isso. Observa-se, assim, que isso ocorre porque a negligência governamental e a permanência histórica impedem a resolução da questão.</p>
        <p>Sob este viés, é preciso atentar para a omissão estatal presente nessa problemática. Nessa perspectiva, o pensador Thomas Hobbes afirma que o Estado é responsável por garantir o bem-estar da população. Entretanto, isso não ocorre no Brasil, pois a falta de atuação das autoridades corrobora a permanência do trabalho de cuidado não remunerado e mal pago realizado, principalmente, por mulheres — que inclui cuidar de crianças e idosos, bem como os afazeres domésticos —, visto que o Governo não tem cumprido seu papel no sentido de assegurar os direitos básicos a esse grupo social, como o direito a um salário digno. Assim, as funções sociais e estatais são descumpridas, agravando o problema.</p>
        <p>Outrossim, a permanência histórica é fator importante como constituinte desse imbróglio. Nesse sentido, consoante ao pensamento do antropólogo Claude Lévi-Strauss, só é possível compreender adequadamente as ações coletivas por meio do entendimento dos eventos históricos. Desse modo, a questão da invisibilidade do trabalho de cuidado feito por mulheres majoritariamente pobres e vítimas de discriminação de gênero, mesmo que fortemente presente no século XXI, apresenta raízes indissociáveis à história brasileira — que foi marcada pelo machismo e pelo patriarcado —, uma vez que as atividades domésticas não pagas ainda são delegadas às pessoas do sexo feminino de forma quase que exclusiva.</p>
        <p>Faz-se necessário, portanto, que meios sejam criados para intervir nesse óbice. Logo, o Governo Federal — órgão responsável pela administração federal em todo território nacional — deve estabelecer políticas públicas que garantam a remuneração e a valorização do trabalho de cuidado, por meio da utilização de verbas governamentais para o pagamento de salários. Tal ação deve ser realizada com a finalidade de mitigar a invisibilidade dos afazeres domésticos realizados pela mulher na sociedade brasileira e, consequentemente, combater as raízes históricas presentes nessa questão. Dessarte, o Brasil poderá se tornar um “País do Futuro”, como defendido por Stefan Zweig.</p>
        <p style="color:var(--muted);font-size:13.5px">Texto reproduzido como o Inep publicou, com os desvios da participante.</p>
        </div></details>
        <p style="margin-top:12px"><b>O que a banca destacou:</b> excelente domínio da escrita formal e do texto dissertativo-argumentativo; projeto de texto com duas causas (omissão estatal e permanência histórica) e proposta de intervenção econômica completa; um único desvio apontado, de regência (“consoante ao”).</p>
      </div>

      <div class="card" style="margin-bottom:14px">
        <span class="tag green">Nota 1000 · Enem 2023</span>
        <h3 style="margin-top:8px">Lucas Malta de Carvalho</h3>
        <p>Tema: “Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil”. Fonte: Inep, <i>A redação no Enem 2024: cartilha do participante</i> (CC BY-NC).</p>
        <details class="enem-details"><summary>Ler a redação completa</summary>
        <div class="enem-essay" style="margin-top:10px">
        <p>A Constituição Federal de 1988, documento jurídico mais importante do país, garante o trabalho remunerado e a dignidade humana como direitos de todo cidadão brasileiro, além de estabelecer a igualdade entre os gêneros masculino e feminino na sociedade. Entretanto, nota-se que tal prerrogativa não tem se reverberado na prática, visto que ainda há uma invisibilidade do trabalho de cuidado realizado pela mulher no Brasil, o qual, muitas vezes, não apresenta retorno financeiro. Portanto, faz-se necessária a análise dos principais fatores que contribuem para esse triste cenário: o machismo e o descaso estatal.</p>
        <p>Em primeira análise, é importante destacar que a mulher ocupa uma posição subjugada na sociedade brasileira desde o período colonial, sendo encarregada dos afazeres domésticos e dos cuidados familiares. A partir desse contexto, após anos de inferiorização, as mulheres conquistaram diversos direitos sociopolíticos, como o direito ao voto e o trabalho remunerado. Todavia, mesmo com essas conquistas, ainda é notável que existe um machismo estrutural na sociedade contemporânea, já que, segundo o IBGE, as mulheres gastam o dobro de tempo com tarefas de cuidado, quando comparadas aos homens. Nesse sentido, por ser uma tradição enraizada na sociedade, o trabalho de cuidado realizado pela população feminina é ignorado por grande parte das pessoas.</p>
        <p>Ademais, é imperioso ressaltar que a invisibilidade e a desvalorização desse tipo de trabalho resultam, em alguns casos, na falta de remuneração, o que contraria o direito estabelecido na Constituição. De acordo com o filósofo Nicolau Maquiavel, o principal objetivo do governante é a manutenção do poder, deixando em segundo plano a busca pelo bem comum. Assim, é evidente que o Estado não se preocupa com a garantia dos direitos das mulheres, o que reflete na ausência de políticas públicas que assegurem uma remuneração digna àquelas que trabalham. Dessa forma, as mulheres se encontram desamparadas, ao mesmo tempo, pela sociedade e pelo governo.</p>
        <p>Portanto, é necessário promover ações concretas, as quais alterem o quadro de invisibilidade do trabalho de cuidado realizado pela população feminina. Logo, cabe às emissoras de TV, as quais são grandes formadoras de opinião da sociedade, realizar campanhas sobre a importância de lutar contra o machismo, por meio de anúncios publicitários, a fim de desconstruir ideias de subjugação presentes no Brasil contemporâneo. Além disso, o Governo Federal deve fiscalizar as relações de trabalho para garantir a remuneração feminina.</p>
        <p style="color:var(--muted);font-size:13.5px">Texto reproduzido como o Inep publicou, com os desvios do participante.</p>
        </div></details>
        <p style="margin-top:12px"><b>O que a banca destacou:</b> domínio da escrita e da estrutura dissertativo-argumentativa; duas causas (machismo e descaso estatal) e duas propostas (campanhas na mídia e fiscalização do trabalho); pequenos desvios apontados (“se reverberar” e “Período Colonial” com maiúscula).</p>
      </div>

      <h2 class="section-title" id="simulado">Simulado interativo</h2>
      <p class="section-sub">10 questões de treino no estilo Enem — <b>não são questões oficiais de prova</b>. Toque numa alternativa e veja na hora se acertou, com explicação. No fim, sua pontuação.</p>
      <div id="enem-quiz">
        <p class="quiz-progress" id="quiz-progress">Respondidas: 0 de 10</p>
        <div class="quiz-bar"><div class="quiz-bar-fill" id="quiz-bar-fill"></div></div>
        ${ENEM_QUIZ.map((item, qi) => `<div class="x-question" data-qbox="${qi}">
          <p class="x-q-text"><span class="x-q-num">${qi + 1}</span> <span class="x-q-points">${esc(item.area)}</span><br>${esc(item.q).replace(/\n/g, "<br>")}</p>
          <div class="x-options">${item.opts.map((opt, oi) => `<button type="button" class="quiz-option" data-q="${qi}" data-opt="${oi}"><b>${"ABCDE"[oi]})</b> ${esc(opt)}</button>`).join("")}</div>
          <div class="quiz-feedback"></div>
        </div>`).join("")}
        <div class="quiz-result" id="quiz-result"></div>
      </div>
      <p style="margin-top:14px">Quer treinar com provas de verdade? <a href="https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos" target="_blank" rel="noopener">Baixe as provas e gabaritos oficiais do Inep →</a></p>

      <h2 class="section-title" id="o-que-mais-cai">O que mais cai</h2>
      <p class="section-sub">O assunto mais frequente de cada disciplina, segundo o levantamento Raio-X Enem do SAS Educação, com as provas de 2009 a 2025. O Inep não divulga ranking oficial — os percentuais são calculados dentro de cada disciplina, por isso não servem para comparar uma com a outra.</p>
      <div class="enem-table-wrap"><table class="enem-table">
        <thead><tr><th>Disciplina</th><th>Assunto mais frequente</th><th>% na disciplina</th></tr></thead>
        <tbody>
          <tr><td>Matemática</td><td>Proporcionalidade direta e indireta</td><td>14,8%</td></tr>
          <tr><td>Língua Portuguesa</td><td>Competência leitora</td><td>46,2%</td></tr>
          <tr><td>Inglês</td><td>Estruturas linguísticas e aspectos discursivos em textos</td><td>42,3%</td></tr>
          <tr><td>Biologia</td><td>Desequilíbrio em ecossistemas</td><td>11,6%</td></tr>
          <tr><td>Física</td><td>Calorimetria</td><td>7,5%</td></tr>
          <tr><td>Química</td><td>Funções orgânicas</td><td>6,0%</td></tr>
          <tr><td>História</td><td>Brasil colonial</td><td>9,0%</td></tr>
          <tr><td>Geografia</td><td>Urbanização</td><td>6,8%</td></tr>
          <tr><td>Sociologia</td><td>Direito, cidadania e movimentos sociais</td><td>20,3%</td></tr>
          <tr><td>Filosofia</td><td>Filosofia política</td><td>12,8%</td></tr>
        </tbody>
      </table></div>
      <p style="color:var(--muted);font-size:14px">Dica de priorização: em Matemática, proporcionalidade e estatística, juntas, somam 27,4% das questões da disciplina. Em Língua Portuguesa, quase metade da prova é competência leitora — ler bem vale mais do que decorar regra.</p>
    </main>${footer()}`;
  }
  function bindEnem() {
    document.querySelectorAll("[data-scroll]").forEach(b => b.addEventListener("click", () => {
      const el = document.getElementById(b.dataset.scroll);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    const quiz = document.getElementById("enem-quiz");
    if (!quiz) return;
    let answered = 0, score = 0;
    const total = ENEM_QUIZ.length;
    const prog = document.getElementById("quiz-progress");
    const bar = document.getElementById("quiz-bar-fill");
    const result = document.getElementById("quiz-result");
    function updateProgress() {
      if (prog) prog.textContent = "Respondidas: " + answered + " de " + total;
      if (bar) bar.style.width = (answered / total * 100) + "%";
    }
    quiz.addEventListener("click", e => {
      const btn = e.target.closest(".quiz-option");
      if (!btn || btn.disabled) return;
      const qi = Number(btn.dataset.q);
      const oi = Number(btn.dataset.opt);
      const item = ENEM_QUIZ[qi];
      const box = quiz.querySelector('[data-qbox="' + qi + '"]');
      if (!box || box.dataset.done) return;
      box.dataset.done = "1";
      const options = box.querySelectorAll(".quiz-option");
      options.forEach(o => { o.disabled = true; });
      const correct = options[item.answer];
      if (oi === item.answer) { btn.classList.add("quiz-correct"); score++; }
      else { btn.classList.add("quiz-wrong"); if (correct) correct.classList.add("quiz-correct"); }
      const fb = box.querySelector(".quiz-feedback");
      if (fb) {
        fb.innerHTML = (oi === item.answer ? "<b>✓ Correto!</b> " : "<b>✕ Resposta certa: " + "ABCDE"[item.answer] + ".</b> ") + esc(item.why);
        fb.classList.add("show");
      }
      answered++;
      updateProgress();
      if (answered === total) {
        const msg = score === total ? "Perfeito! Você acertou todas — está pronto para o Enem." : score >= 7 ? "Muito bem! Revise as explicações das que errou e refaça." : score >= 4 ? "Bom começo! Leia as explicações e tente de novo para fixar." : "Recomece com calma: leia cada explicação e refaça o simulado.";
        result.innerHTML = "<h3>Sua pontuação: " + score + " de " + total + "</h3><p>" + msg + "</p><p><button type=\"button\" class=\"btn btn-green\" id=\"quiz-redo\">Refazer o simulado</button></p>";
        result.classList.add("show");
        const redo = document.getElementById("quiz-redo");
        if (redo) redo.addEventListener("click", () => { render(); const q = document.getElementById("simulado"); if (q) q.scrollIntoView(); });
        result.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
    updateProgress();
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
    setMateria(null);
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
    // Paleta por matéria: rotas de matéria/volume/aula usam a cor da matéria;
    // home, busca, prompts, extras e ENEM mantêm o índigo da marca.
    if (parts[0] === "materia") setMateria(parts[1]);
    else if (parts[0] === "volume" || parts[0] === "aula") { const _m = volById(parts[1]); setMateria(_m && _m.subjectSlug); }
    else setMateria(null);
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
    if (r === "enem") {
      app.innerHTML = viewEnem(); bindEnem(); bindChrome();
      if (a === "tema" && b) { const el = document.getElementById("tema-" + b); if (el) el.scrollIntoView(); else window.scrollTo(0, 0); }
      else window.scrollTo(0, 0);
      return;
    }
    app.innerHTML = viewNotFound(); bindChrome(); window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
