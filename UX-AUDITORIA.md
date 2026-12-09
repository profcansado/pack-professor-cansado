# Auditoria de UX — Plataforma Pack Professor Cansado

Data: 2026-12-08 · Autor: designer de UX (subagente) · Escopo: site estático
`~/workspace/pack-professor-cansado/site` (index.html, js/app.js, js/md.js, css/style.css)
Público: professores brasileiros, maioria no celular. Base: 142 volumes, 3.500 planejamentos.

## O que já está bom (manter)

- Fluxo principal é direto: buscar → abrir a aula → copiar → diário. Botões de copiar
  no topo da aula, com confirmação (toast).
- Identidade visual consistente (índigo/amarelo/verde) e cartões com sombra e hover.
- Busca por tema/matéria/ano com tolerância a acento; atalhos por tema na home.
- "Continue de onde parou", favoritos e "Já apliquei" salvos no aparelho.
- Controles de fonte A-/A/A+ e impressão com CSS próprio.
- Estados vazios úteis em busca, prompts e extras; erro de login claro.
- Tabelas Markdown agora renderizam (correção anterior) e o rodapé do volume não
  polui mais a aula nem o diário.

## Achados por tela (prioridade: P0 = corrige agora, P1 = importante, P2 = depois)

### Geral / todas as telas
- **P0 — Contagens desatualizadas (erro de dado na tela).** Rodapé, página de
  matérias, cartões de matéria/ano/nível ainda dizem "710 planejamentos" e
  "5 aulas" fixos (`n * 5`). Com 20/40 aulas por volume, o número exibido está
  errado e mina a confiança. Corrigir para contar a partir do manifesto.
- **P1 — Alvos de toque pequenos no celular.** Links do menu do topo (~30 px de
  altura), botões `.btn` (~40 px) e filtros ficam abaixo dos ~44 px recomendados.
- **P1 — Sem indicador de carregamento real.** `viewLoading` é só o texto
  "Carregando…" — num 4G fraco o professor não sabe se travou.
- **P2 — Toast sem `aria-live`.** Leitor de tela não anuncia "copiado".

### Login
- **P1 — Zero contexto antes de entrar.** A tela só pede usuário/senha; quem
  abre pela primeira vez não vê o que a plataforma contém nem para que serve.
  Faltam 2–3 linhas factuais (quantidade de planejamentos, busca, cópia).
- P2 — "Sair" no topo é o único caminho de volta ao login; ok, mas o botão é
  pequeno no celular.

### Home
- **P1 — Sem estado vazio em "Minhas aulas".** Sem favoritos/aplicadas, a seção
  some por completo — o professor novo nunca descobre que existe.
- P2 — "Navegue por nível" usa `n * 5` (ver P0) e o texto do cartão não diz
  o que há dentro de cada nível além dos anos.
- Bom: hero com busca grande, atalhos por matéria, estatísticas reais.

### Matérias / Matéria / Nível / Ano
- **P1 — Cartões repetem o mesmo texto.** "5 planejamentos prontos para aplicar"
  em todos os cartões de volume não informa nada; com 20/40 aulas, o número
  real por volume é a informação útil.
- P2 — Na página de matéria, os volumes aparecem agrupados por nível sem
  contagem de aulas por ano no título do grupo.

### Volume (lista de aulas)
- **P0 — Objetivos inteiros em listas de 20–40 aulas.** Cada item mostra o
  objetivo completo; com 40 aulas a página vira um muro de texto impossível
  de escanear. Limitar a 2 linhas (line-clamp).
- P2 — A lista não mostra progresso (quantas já apliquei/favoritas neste volume).

### Aula (a tela mais importante)
- **P0 — Seções 1–10 sem hierarquia visual.** Todos os `h2` são iguais
  (mesmo tamanho, mesma cor); numa aula longa o professor se perde ao rolar.
  Dar a cada seção um cabeçalho de passo bem marcado (fundo + acento amarelo).
- **P0 — "Aula X de Y" quase invisível.** É só um selo pequeno no cabeçalho;
  não há noção de progresso no volume. Adicionar barra de progresso.
- **P1 — Barra de ações grudada no topo no celular.** `.copybar` fixa em
  `top:118px`, mas o topo no celular tem ~130 px de altura (marca + menu +
  busca) — a barra pode ficar escondida atrás do topo. Ajustar o deslocamento.
- **P1 — "Copiar aula completa" e "Copiar texto do diário" competem no mesmo
  tamanho.** No celular, os 3 botões embrulham sem hierarquia; o primário
  deveria dominar a linha.
- P1 — Navegação anterior/próxima no rodapé usa títulos longos e some no
  meio de botões iguais; rotular "Anterior/Próxima" com mais clareza.
- P2 — A seção 1 (Série/Disciplina/Tema) repete o que o cabeçalho já diz.
- Bom: diário em caixa amarela destacada, fonte ajustável, imprimir limpo.

### Busca
- **P1 — Busca de frase exata.** "frações 5 ano" não retorna nada porque o
  termo inteiro precisa aparecer junto. Professores buscam com várias palavras;
  exigir que TODAS apareçam (AND por palavra) resolve a maioria dos casos.
- **P1 — Resultado repete a mesma informação duas vezes** (caminho + parágrafo
  com ano/matéria idênticos), sem mostrar do que a aula trata.
- P2 — Limite de 60 resultados sem paginação; aceitável, mas sem "ver mais".

### Prompts
- Bom: gerador com campos claros, cards com selo e cópia por prompt.
- P2 — 3.500 prompts carregados de uma vez em `prompts.js` (~3,7 MB); a lista
  pagina em 30/60, ok. O campo de busca só filtra depois de carregar tudo.

### Extras
- Bom: filtros por tipo, itens expansíveis com cópia individual.
- P2 — Link de download some se o item não tiver `pdf` nem `docx` (href vazio).

### Impressão
- P1 — Tabelas dentro de `.table-wrap` podem ser cortadas ao imprimir
  (overflow escondido). Liberar o overflow e reduzir a fonte da tabela no print.

## Priorização (o que esta auditoria implementa)

1. Contagens reais em rodapé, matérias, matéria, ano, nível e cartões de volume.
2. Hierarquia de seções na aula (cabeçalho de passo) + barra de progresso "Aula X de Y".
3. Busca com AND por palavra + resultado sem duplicação.
4. Volume: objetivos com 2 linhas (line-clamp) para escanear 20–40 aulas.
5. Estado vazio útil em "Minhas aulas" + contexto factual no login.
6. Toque mínimo ~44 px (menu, botões, filtros) + correção do topo da barra de ações no celular.
7. Spinner de carregamento, toast com aria-live, tabelas liberadas na impressão.

## Fica para depois (registrado, não implementado)

- Progresso por volume (quantas aulas já apliquei de 20/40) na página do volume.
- "Ver mais" na busca e ordenação por relevância além do prefixo do título.
- Sugerir aulas relacionadas ao fim da aula ("quem viu esta aula também abriu…").
- Cache/offline (service worker) para abrir a aula sem internet na escola.
- Revisão do contraste fino (`--muted` em textos pequenos) e foco visível de teclado.
- Download do extra sem arquivo associado (href vazio) — corrigir nos dados.
