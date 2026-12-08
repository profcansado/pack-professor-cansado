# Site navegável — Pack Professor Cansado

Site estático (HTML/CSS/JS puros, sem build, sem dependências externas).
Funciona abrindo o arquivo no navegador ou com um servidor estático simples.

## Como abrir localmente

Opção 1 — direto no navegador:
- Abra `index.html` no navegador (Chrome, Edge, Firefox, Safari).
- Na tela de login, use o usuário e a senha provisórios (veja `js/auth.js`).

Opção 2 — com servidor local (recomendado para testar como ficará no ar):
```bash
cd site
python3 -m http.server 8123
# abrir http://localhost:8123
```

## Login (barreira simples)

- Arquivo: `js/auth.js` — usuário e senha estão como constantes bem visíveis no topo.
- Acesso dos compradores: usuário `professor` / senha `profcansado` (atemporal, sem ano).
- **TROCAR ANTES DE PUBLICAR.** É uma barreira fraca (GitHub Pages é estático e não
  tem login de verdade): qualquer pessoa com o link e a senha entra. Não há
  controle por comprador nem expiração.

## Estrutura

```
index.html            — shell da aplicação (SPA por hash)
css/style.css         — visual (índigo #1E2A6E, amarelo #FFC400, verde de CTA)
js/auth.js            — login simples (TROCAR A SENHA)
js/md.js              — mini renderizador de Markdown (sem dependências)
js/app.js             — roteador, busca, telas, botões de copiar
data/manifest.js      — níveis, anos, volumes, nº de páginas
data/search-index.js  — índice de busca (710 itens, sem acentos)
data/prompts.js       — 750 prompts prontos (gerado por tools/build_prompts.js)
data/volumes/*.js     — 142 arquivos, 1 por volume, com os 5 planejamentos
data/extras.js        — 16 extras, 259 itens navegáveis
assets/pdfs/          — 13 PDFs dos extras (download)
assets/docs/          — 3 DOCX das avaliações (download, editáveis)
assets/img/           — ilustrações flat: hero.webp + materias/<matéria>.webp (17)
tools/build_data.py   — conversor .md -> dados (reexecutável)
tools/build_prompts.js — extrator dos 750 prompts -> data/prompts.js (reexecutável)
tools/build_report.json — relatório da conversão dos planejamentos
```

## Recursos da plataforma

- Busca por título, tema, objetivo e código BNCC (insensível a acentos)
- Navegação por nível, por ano e por matéria (`#/materia/<slug>`, 17 matérias)
- Seção de prompts (`#/prompts`): 750 prompts com filtro por finalidade/matéria/busca,
  botão de copiar em cada um, no padrão visual do Pack (caixa índigo, borda amarela,
  selo PROMPT) + gerador guiado de prompt (ano, matéria, tema, tipo) com botão para
  abrir o Gemini gratuito — sem backend, sem chave de API
- Favoritos (♥) e "Já apliquei" (✓) por aula, salvos em localStorage; seção
  "Minhas aulas" na home
- Tamanho da letra da aula (A- / A / A+) persistido em localStorage e botão
  "Imprimir aula" (CSS @media print só com o conteúdo da aula)
- Cada aula: texto completo copiável + botão "Copiar aula completa" +
  caixa "Como registrar no diário" com botão próprio de copiar

## Conteúdo (verificado)

- 142 volumes · **710 planejamentos** (5 por volume, 50 min cada)
- 16 materiais extras · 259 itens navegáveis + 3 DOCX editáveis
- Busca por título, tema, objetivo e código BNCC (insensível a acentos)
- Cada aula: texto completo copiável + botão "Copiar aula completa" +
  caixa "Como registrar no diário" com botão próprio de copiar

## Pendências conhecidas

1. **10 planejamentos sem seção 10** (Arte 2º e 3º ano do Fundamental I):
   a fonte não tem "Como registrar no diário" — o site oculta o botão de
   copiar diário nessas 10 aulas. O texto precisa ser produzido, se quiserem.
2. **99 planejamentos sem código BNCC** (Projeto de Vida usa Competências
   Gerais; algumas aulas indicam conferir o código na rede). Nenhum código
   foi inventado.
3. Extração de texto dos extras tem pequenas limitações de layout
   (numeração solta nas Dinâmicas FI; tabelas de rotina do Kit linearizadas)
   — o PDF original continua disponível para download em cada extra.
4. **Verificação visual em navegador real NÃO foi feita** neste ambiente
   (sem navegador headless disponível): a renderização foi validada por
   testes em Node (Markdown -> HTML, 0 falhas em 710 aulas). Abrir e conferir
   visualmente login, home, um ano, uma aula e um extra no celular e no
   computador antes de publicar.

## Para publicar no GitHub Pages (falta fazer — agente principal)

1. Criar conta/repositório no GitHub (ex.: `profcansado.github.io` ou
   `pack-professor-cansado`).
2. Subir o conteúdo desta pasta `site/` na raiz (ou na branch `gh-pages`).
3. Ativar GitHub Pages nas configurações do repositório.
4. **Trocar a senha em `js/auth.js` antes de divulgar o link.**
5. Tamanho total do site: ~51 MB (a maior parte são os PDFs dos extras).
   Dentro do limite do GitHub Pages (1 GB por repositório).
6. O link do site deve ser entregue ao comprador após a compra
   (Kiwify/Hotmart) — não há entrega automática; a senha é a mesma para todos.
