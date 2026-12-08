window.PACK_DATA = window.PACK_DATA || {};
PACK_DATA.addVolume = PACK_DATA.addVolume || function (v) {
  PACK_DATA.volumesData = PACK_DATA.volumesData || {};
  PACK_DATA.volumesData[v.id] = v;
};
PACK_DATA.manifest = {
  "levels": [
    {
      "id": "fi",
      "label": "Ensino Fundamental I",
      "years": [
        {
          "id": "1o",
          "label": "1º ano"
        },
        {
          "id": "2o",
          "label": "2º ano"
        },
        {
          "id": "3o",
          "label": "3º ano"
        },
        {
          "id": "4o",
          "label": "4º ano"
        },
        {
          "id": "5o",
          "label": "5º ano"
        }
      ]
    },
    {
      "id": "fii",
      "label": "Ensino Fundamental II",
      "years": [
        {
          "id": "6o",
          "label": "6º ano"
        },
        {
          "id": "7o",
          "label": "7º ano"
        },
        {
          "id": "8o",
          "label": "8º ano"
        },
        {
          "id": "9o",
          "label": "9º ano"
        }
      ]
    },
    {
      "id": "em",
      "label": "Ensino Médio",
      "years": [
        {
          "id": "1a",
          "label": "1ª série"
        },
        {
          "id": "2a",
          "label": "2ª série"
        },
        {
          "id": "3a",
          "label": "3ª série"
        }
      ]
    }
  ],
  "volumes": [
    {
      "id": "1a-serie-biologia",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Biologia",
      "subjectSlug": "biologia",
      "pages": 49,
      "lessons": [
        "A célula: a menor unidade da vida",
        "A química da vida: água, carboidratos, proteínas e lipídios",
        "Fotossíntese e respiração celular: a troca que mantém a vida",
        "Ecologia: teia alimentar e o equilíbrio do ecossistema",
        "Evolução: seleção natural em ação"
      ]
    },
    {
      "id": "1a-serie-cultura-popular",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 60,
      "lessons": [
        "Cultura popular e identidade: o que é “popular” — e de quem é essa cultura?",
        "Folclore e literatura de cordel: a palavra do povo vira livro — e vira arte",
        "Música brasileira: samba, forró e MPB — a história do Brasil cantada",
        "Festas populares: junho, carnaval e as festas que param a cidade",
        "Patrimônio imaterial: o que não cabe num museu e precisa de gente viva"
      ]
    },
    {
      "id": "1a-serie-filosofia",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Filosofia",
      "subjectSlug": "filosofia",
      "pages": 48,
      "lessons": [
        "O que é filosofia? O espanto e a pergunta",
        "Do mito ao logos: o nascimento da filosofia",
        "Sócrates: a pergunta que desmonta a certeza",
        "Ética: o que é o bem e como viver bem",
        "Lógica: argumentar sem cair em falácia"
      ]
    },
    {
      "id": "1a-serie-fisica",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Física",
      "subjectSlug": "fisica",
      "pages": 46,
      "lessons": [
        "Movimento: velocidade no trânsito e no esporte",
        "Leis de Newton: força, inércia e ação e reação",
        "Energia: trabalho, cinética e potencial",
        "Gravitação: por que a Lua não cai?",
        "Hidrostática: pressão e empuxo"
      ]
    },
    {
      "id": "1a-serie-geografia",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 57,
      "lessons": [
        "Cartografia e espaço geográfico: o mapa como linguagem",
        "Relevo e clima: por que faz frio em Erechim e calor em Manaus",
        "População: quantos somos, quem somos e para onde vamos",
        "Urbanização: a cidade que cresce — e quem paga o preço",
        "Meio ambiente: o Brasil que a gente herda — e o que a gente faz com ele"
      ]
    },
    {
      "id": "1a-serie-historia",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 60,
      "lessons": [
        "Grécia e Roma: quem inventou a democracia — e para quem?",
        "Idade Média: o feudo, a Igreja e as cidades que voltaram",
        "Renascimento: o homem no centro — e a autoridade em xeque",
        "Expansão marítima: quem descobriu o quê — e a que preço?",
        "Brasil colonial: o engenho, a escravidão e a sociedade que herdamos"
      ]
    },
    {
      "id": "1a-serie-historia-da-arte",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 61,
      "lessons": [
        "Arte antiga: por que os povos pintavam na pedra?",
        "Arte medieval: a fé mandava — e a arte obedecia?",
        "Renascimento: o homem no centro — e o artista assina a obra",
        "Barroco: luz, drama e movimento",
        "Neoclassicismo e romantismo: razão contra emoção — e o barroco mineiro"
      ]
    },
    {
      "id": "1a-serie-lingua-inglesa",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 53,
      "lessons": [
        "Skimming & scanning — ler rápido, achar o essencial",
        "Fake news? Check it! — checagem de fontes",
        "My English, my voice — apresentar-se em inglês",
        "Songs that say something — música como discurso",
        "English at work — inglês no trabalho e no currículo"
      ]
    },
    {
      "id": "1a-serie-lingua-portuguesa",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 52,
      "lessons": [
        "Crônica: o cotidiano vira texto",
        "Conto: uma história inteira em poucas páginas",
        "Leitura e interpretação: ler nas entrelinhas",
        "Gramática aplicada: a sintaxe muda o sentido",
        "Literatura: Romantismo — o Brasil que se inventou",
        "Romance: ler um romance — narrador, tempo e personagem",
        "Poesia: ler poesia — eu lírico, imagem e som",
        "Texto dissertativo-argumentativo: ler a tese e os argumentos",
        "Notícia: ler notícia com desconfiança — fato, fonte e recorte",
        "Reportagem: ler reportagem — além do fato, o contexto",
        "Texto de divulgação científica: ler ciência com senso crítico",
        "Charge: ler charge — humor, imagem e crítica",
        "Anúncio publicitário: ler anúncio — o que ele vende além do produto",
        "Período composto: coordenação e subordinação — o efeito de ligar as ideias",
        "Regência verbal e nominal: quem manda na frase",
        "Concordância verbal e nominal: os casos que mais caem em prova",
        "Colocação pronominal: próclise, ênclise e mesóclise",
        "Pontuação: a vírgula e o ponto que mudam o sentido",
        "Coesão: conectivos e retomadas — o texto que anda",
        "Variação linguística: as muitas línguas dentro do português",
        "Figuras de linguagem: metáfora, metonímia, ironia e hipérbole",
        "Modernismo: a Semana de 22 — a quebra com o passado",
        "Dissertação argumentativa: planejar antes de escrever",
        "Texto de opinião nas redes sociais: dizer o que penso com fundamento",
        "Resenha crítica: escrever sobre um livro, um filme ou uma série",
        "Carta aberta: escrever para convencer a comunidade",
        "Artigo de opinião: defender um ponto de vista no jornal da escola",
        "Texto de divulgação científica: explicar ciência sem complicar",
        "Roteiro de vídeo: escrever um curta para as redes da escola",
        "Campanha de conscientização: criar cartaz e texto que mudam comportamento",
        "Revisão em pares: ler o texto do colega e devolver com critério",
        "Carta de apresentação e currículo: escrever para o mundo do trabalho",
        "Debate regrado: defender e refutar com argumentos",
        "Seminário: apresentar uma pesquisa em grupo",
        "Falar em público: apresentação oral sem ler o papel",
        "Entrevista: perguntar, ouvir e registrar",
        "Podcast: roteirizar e gravar um episódio",
        "Sarau: ler textos autorais em voz alta",
        "Discurso: escrever e proferir um discurso",
        "Mostra de textos: o portfólio da turma em cena"
      ]
    },
    {
      "id": "1a-serie-matematica",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 56,
      "lessons": [
        "Funções: a reta e a curva que explicam o mundo",
        "Progressões: o que cresce devagar e o que explode",
        "Geometria plana: área, perímetro e o chão da escola",
        "Trigonometria no triângulo retângulo: medir sem subir",
        "Estatística: a pesquisa é da turma, a conclusão também",
        "Função afim: taxa de variação, zero e sinal",
        "Função quadrática: vértice, raízes e estudo do sinal",
        "Equações e inequações do 1º grau: a balança e a régua",
        "Sistemas de equações lineares: duas incógnitas, um encontro",
        "Função exponencial: o crescimento que dobra",
        "Função logarítmica: a inversa que mede terremotos e acidez",
        "Função modular: o valor absoluto e o gráfico em V",
        "Funções definidas por partes: a conta de luz e o Imposto de Renda",
        "Conjuntos numéricos e intervalos: onde mora cada número",
        "Porcentagem: o fator multiplicativo, aumentos e descontos sucessivos",
        "Juros simples: o dinheiro que cresce em linha reta",
        "Juros compostos: o dinheiro que cresce em curva",
        "À vista ou a prazo: a matemática da decisão",
        "Soma dos termos da PA e da PG: quanto vale o total",
        "Inequações do 2º grau e o estudo do sinal",
        "Equações exponenciais e logarítmicas: desfazer o crescimento",
        "Projeto de fechamento: o orçamento da formatura",
        "Semelhança de triângulos: a foto, a sombra e o mapa",
        "Teorema de Tales: paralelas que cortam na mesma proporção",
        "Áreas que se somam: trapézio, polígono regular e figura composta",
        "Circunferência: comprimento, arco e setor circular",
        "Relações métricas no triângulo retângulo: a altura que nasce do triângulo",
        "Lei dos senos: quando o triângulo não é retângulo",
        "Lei dos cossenos: o lado que falta",
        "Ciclo trigonométrico: seno e cosseno dão a volta",
        "Prismas: volume e área total — a caixa que cabe",
        "Cilindros: o volume da lata e da caixa d'água",
        "Pirâmides e cones: por que o volume é um terço",
        "Esfera: a bola, o tanque e a área que envolve",
        "Grandezas e medidas: unidades, conversão e escala",
        "Tendência central: média, mediana e moda — qual conta a verdade?",
        "Dispersão: amplitude, variância e desvio padrão",
        "Histograma e box-plot: o gráfico que mostra a turma inteira",
        "Pesquisa amostral: planejar, coletar e concluir",
        "Probabilidade: espaço amostral, eventos e a chance de acontecer"
      ]
    },
    {
      "id": "1a-serie-projeto-de-vida",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 63,
      "lessons": [
        "Quem sou eu? O mapa de mim",
        "Meus valores: o que eu não negocio",
        "Meus sonhos: sonho grande, sonho possível",
        "Profissões que existem: o mapa do mundo do trabalho",
        "Meu primeiro plano: do sonho ao passo"
      ]
    },
    {
      "id": "1a-serie-quimica",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Química",
      "subjectSlug": "quimica",
      "pages": 52,
      "lessons": [
        "Matéria ao nosso redor: misturas e separação",
        "O átomo ao longo da história: modelos atômicos",
        "A tabela periódica é um mapa: ler a tabela",
        "Por que os átomos se juntam? Ligações químicas",
        "A reação aconteceu: evidências e conservação da massa"
      ]
    },
    {
      "id": "1a-serie-sociologia",
      "level": "em",
      "year": "1a",
      "yearLabel": "1ª série",
      "subject": "Sociologia",
      "subjectSlug": "sociologia",
      "pages": 50,
      "lessons": [
        "O que é sociologia? O olhar que estranha o óbvio",
        "Cultura: diversidade sem hierarquia",
        "Socialização: família, escola e mídia nos formam",
        "Desigualdade social: medir para entender",
        "Trabalho: o que o trabalho faz com a gente"
      ]
    },
    {
      "id": "1o-ano-arte",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 57,
      "lessons": [
        "Eu, minha turma e minha escola: meu retrato",
        "As cores",
        "Brinquedos e brincadeiras populares",
        "Música e dança popular: ciranda, samba de roda e frevo",
        "Arte popular brasileira: barro, cordel e xilogravura"
      ]
    },
    {
      "id": "1o-ano-ciencias",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 55,
      "lessons": [
        "Meu corpo e meus sentidos",
        "Seres vivos ao nosso redor",
        "A água que a gente usa",
        "Dia e noite",
        "Cuidados com o corpo"
      ]
    },
    {
      "id": "1o-ano-cultura-popular",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 57,
      "lessons": [
        "Brincadeiras populares",
        "Cantigas de roda",
        "Festa junina",
        "Brinquedos de antigamente",
        "Histórias da vovó"
      ]
    },
    {
      "id": "1o-ano-educacao-fisica",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 46,
      "lessons": [
        "Pega-pega e esconde-esconde: brincar com regra",
        "Amarelinha: pular, contar e equilibrar",
        "Ginástica: equilibrar, saltar e girar",
        "Dança de roda: ciranda e roda cantada",
        "Corrida de saco e boliche de garrafa: mirar e lançar"
      ]
    },
    {
      "id": "1o-ano-ensino-religioso",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 50,
      "lessons": [
        "Eu, você e nós: somos iguais e somos diferentes",
        "Meu nome, minha história",
        "Cada um do seu jeito: corpo, jeito e gostos",
        "Todas as formas de vida importam",
        "Sentimentos, lembranças e a minha família"
      ]
    },
    {
      "id": "1o-ano-geografia",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 50,
      "lessons": [
        "Minha casa e minha escola",
        "As ruas do meu bairro",
        "A paisagem",
        "Dia e noite",
        "Meios de transporte"
      ]
    },
    {
      "id": "1o-ano-historia",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 55,
      "lessons": [
        "Eu e minha família",
        "Eu cresci! Minha história em fotos",
        "Linha do tempo da minha vida",
        "Objetos e memórias da família",
        "A escola ontem e hoje"
      ]
    },
    {
      "id": "1o-ano-historia-da-arte",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 60,
      "lessons": [
        "O que é arte?",
        "Arte rupestre: as primeiras artes do mundo",
        "Arte indígena: grafismo e cores da terra",
        "As cores dos artistas",
        "O museu: a casa da arte"
      ]
    },
    {
      "id": "1o-ano-lingua-portuguesa",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 53,
      "lessons": [
        "O alfabeto e o som das letras",
        "Rimas e parlendas",
        "Leitura compartilhada: cantigas e quadrinhas",
        "Escrever o próprio nome",
        "Leitura compartilhada de uma história e reconto"
      ]
    },
    {
      "id": "1o-ano-matematica",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 48,
      "lessons": [
        "Contando até 20: os números da nossa turma",
        "As formas ao nosso redor: círculo, quadrado, triângulo e retângulo",
        "Juntar e tirar: adição e subtração com material concreto",
        "Mais, menos ou igual: comparar quantidades e números",
        "Medindo com o corpo: comprimentos, alturas e comparações"
      ]
    },
    {
      "id": "1o-ano-projeto-de-vida",
      "level": "fi",
      "year": "1o",
      "yearLabel": "1º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 49,
      "lessons": [
        "Quem sou eu? O meu nome e o meu retrato",
        "Minhas emoções têm nome",
        "Minha família: quem cuida de mim",
        "Meus amigos: brincar junto é melhor",
        "Meus sonhos: o que eu quero viver"
      ]
    },
    {
      "id": "2a-serie-biologia",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Biologia",
      "subjectSlug": "biologia",
      "pages": 51,
      "lessons": [
        "Genética: hereditariedade e o quadro de Punnett",
        "Biotecnologia: DNA, transgênicos e o que a ciência pode fazer",
        "Corpo humano: sistemas que conversam",
        "Saúde e doenças: sistema imune, vacinas e desinformação",
        "Microbiologia: o mundo invisível"
      ]
    },
    {
      "id": "2a-serie-cultura-popular",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 60,
      "lessons": [
        "Cultura afro-brasileira e indígena contemporânea: as matrizes são presente",
        "Capoeira e resistência: o corpo que lutou e continua lutando",
        "Cultura popular e mídia: do rádio ao celular — quem escolhe o sucesso?",
        "Funk, rap e hip-hop: a rua falando — e o preconceito ouvindo",
        "Projeto: mapeamento cultural da cidade — a turma sai da sala e registra o que vive"
      ]
    },
    {
      "id": "2a-serie-filosofia",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Filosofia",
      "subjectSlug": "filosofia",
      "pages": 47,
      "lessons": [
        "Platão: o mundo das ideias e a caverna",
        "Aristóteles: lógica, virtude e felicidade",
        "Fé e razão: a filosofia medieval",
        "Descartes: duvidar de tudo para achar certeza",
        "Empirismo: Locke, Hume e a experiência"
      ]
    },
    {
      "id": "2a-serie-fisica",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Física",
      "subjectSlug": "fisica",
      "pages": 49,
      "lessons": [
        "Calor: temperatura, dilatação e trocas de calor",
        "Máquinas térmicas: termodinâmica no motor",
        "Ondas: som, luz e o que vibra",
        "Óptica: espelhos, lentes e a visão",
        "Eletricidade: corrente, tensão e resistência"
      ]
    },
    {
      "id": "2a-serie-geografia",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 57,
      "lessons": [
        "Geopolítica: território, fronteira e poder — quem manda no mapa?",
        "Blocos econômicos: quem negocia junto, negocia mais forte",
        "Globalização: o mundo cabe no seu bolso — e o bolso de quem?",
        "Energia e recursos: quem tem energia, tem poder",
        "Migrações: ninguém deixa a casa onde nasceu à toa"
      ]
    },
    {
      "id": "2a-serie-historia",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 60,
      "lessons": [
        "Revolução Industrial: a máquina mudou o trabalho — e a vida de quem trabalha",
        "Independência do Brasil: o grito foi de quem — e quem pagou a conta?",
        "Segundo Reinado: o café pagava a monarquia — e a escravidão sustentava o café",
        "Abolição e Primeira República: a liberdade veio — e a conta ficou com quem?",
        "Primeira Guerra Mundial: a guerra que ninguém queria — e que todo mundo fez"
      ]
    },
    {
      "id": "2a-serie-historia-da-arte",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 61,
      "lessons": [
        "Vanguardas: por que um quadro todo preto pode ser arte?",
        "Semana de Arte Moderna de 1922: o Brasil vaiou — e depois aplaudiu",
        "Arte e indústria: quando a arte virou produto",
        "Fotografia e cinema: a máquina que mudou a arte",
        "Arte latino-americana: o mural, a cor e a identidade"
      ]
    },
    {
      "id": "2a-serie-lingua-inglesa",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 53,
      "lessons": [
        "Debate: agree or disagree? — o debate em inglês",
        "Opinion article — o artigo de opinião em inglês",
        "Media and power — quem ganha com a notícia?",
        "The world speaks English — variedades e preconceito linguístico",
        "Our campaign — uma campanha em inglês"
      ]
    },
    {
      "id": "2a-serie-lingua-portuguesa",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 55,
      "lessons": [
        "Dissertação argumentativa: tese, argumento, conclusão",
        "Mídia e fake news: cheque antes de compartilhar",
        "Coesão e coerência: o texto que não tropeça",
        "Literatura: Realismo e Naturalismo — Machado e Aluísio",
        "Debate: defender uma ideia em público",
        "Leitura: O Cortiço — o ambiente que manda nas pessoas",
        "Leitura: \"A Cartomante\", de Machado de Assis — a ironia até a última linha",
        "Leitura: poesia parnasiana — Olavo Bilac e o culto à forma",
        "Leitura: poesia simbolista — Cruz e Sousa e o som antes do sentido",
        "Leitura comparada: Parnasianismo × Simbolismo — dois poemas, dois mundos",
        "Leitura: pré-Modernismo — Lima Barreto e o Brasil que o Modernismo herdou",
        "Leitura: editorial de jornal — a opinião que não assina nome",
        "Leitura: resenha crítica — como o resenhista julga um livro",
        "Leitura: texto jurídico — ler a lei sem medo: o ECA",
        "Leitura: infográfico — os dados contam uma história",
        "Leitura: charge — rir, entender e criticar",
        "Análise linguística: período composto — coordenação e subordinação",
        "Análise linguística: regência e concordância — o verbo e o nome pedem companhia",
        "Análise linguística: colocação pronominal e pontuação — o lugar da palavra muda o sentido",
        "Análise linguística: modalização — o \"talvez\" que muda tudo",
        "Análise linguística: variação linguística — o português que muda de lugar para lugar",
        "Análise linguística: figuras de linguagem — metáfora, ironia e companhia",
        "Artigo de opinião: escrever para convencer o leitor do jornal",
        "Resenha crítica: avaliar um livro, um filme ou uma série por escrito",
        "Carta aberta: escrever para quem decide",
        "Abaixo-assinado: escrever para mobilizar",
        "Texto de divulgação científica: explicar ciência para quem não é da área",
        "Roteiro de vídeo: escrever para a tela",
        "Campanha de conscientização: criar cartaz, slogan e texto para mudar um comportamento",
        "Dissertação com repertório: a prova que vem de fora do senso comum",
        "Revisão e reescrita: o texto volta melhor",
        "Júri simulado: acusar e defender com argumento",
        "Seminário: apresentar um tema com clareza",
        "Entrevista: perguntar bem e responder bem",
        "Podcast: gravar um episódio em áudio",
        "Apresentação de projeto: o pitch",
        "Mesa-redonda: conversar com papéis diferentes sobre o mesmo tema",
        "Discurso: falar em público para convencer e emocionar",
        "Slam: a palavra falada no palco",
        "Mostra de textos e vozes: apresentar o portfólio da turma"
      ]
    },
    {
      "id": "2a-serie-matematica",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 55,
      "lessons": [
        "Matrizes e sistemas: a tabela que resolve",
        "Geometria espacial: quanto cabe, quanto gasta",
        "Trigonometria: o ciclo, a onda e o som",
        "Probabilidade: o que é sorte e o que é conta",
        "Análise combinatória: quantas senhas cabem no mundo?",
        "Determinante: o número que diz se o sistema tem solução",
        "Sistemas 3×3: escalonar até o fim",
        "Matriz inversa: desfazer a conta",
        "Permutação com repetição: anagramas de verdade",
        "Contar quando pode repetir: arranjo e combinação com repetição",
        "Binômio de Newton: o triângulo de Pascal",
        "Probabilidade condicional: saber muda a chance",
        "Eventos independentes e dependentes: multiplicar ou não",
        "Distribuição binomial: quantos acertos em n tentativas",
        "Função exponencial: crescer multiplicando",
        "Função logarítmica: desfazer a exponencial",
        "Função composta e inversa: função dentro de função",
        "PG e função exponencial: o juro é uma PG",
        "Juros compostos: o dinheiro que cresce sozinho",
        "Juros simples × compostos: quem ganha no tempo",
        "Taxas: nominal, efetiva e equivalente",
        "Financiamento: prestação, amortização e o preço real",
        "Prismas: quanto cabe no armário",
        "Pirâmides: o telhado e a ponta",
        "Cilindros e cones: a lata e o funil",
        "Esferas: a bola, o tanque e a densidade",
        "Troncos: quando o sólido é cortado",
        "Sólidos compostos e o princípio de Cavalieri",
        "Lei dos senos e dos cossenos: medir sem chegar perto",
        "Equações trigonométricas: quando o seno volta",
        "A função tangente e o gráfico das três funções",
        "Funções trigonométricas deslocadas: esticar, comprimir e deslocar a onda",
        "Distância entre dois pontos: o mapa vira conta",
        "Ponto médio e baricentro: o meio do caminho",
        "A reta no plano: inclinação e equação",
        "Área no plano cartesiano: o terreno desenhado",
        "Distribuição de frequências: a tabela que conta",
        "Medidas de tendência central e de dispersão: a média não conta tudo",
        "Ler gráficos e pesquisas: o que o gráfico esconde",
        "Probabilidade geométrica e simulação: quando o acaso vira área"
      ]
    },
    {
      "id": "2a-serie-projeto-de-vida",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 61,
      "lessons": [
        "Escolhas e consequências: a matriz da decisão",
        "O mercado de trabalho: como ele funciona de verdade",
        "Faculdade, técnico ou emprego? Três caminhos",
        "Dinheiro e futuro: o primeiro salário não some sozinho",
        "Redes e reputação: o currículo invisível"
      ]
    },
    {
      "id": "2a-serie-quimica",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Química",
      "subjectSlug": "quimica",
      "pages": 49,
      "lessons": [
        "Ácido ou base? O pH do nosso dia a dia",
        "A conta da reação: estequiometria na prática",
        "Soluções: concentração que dá para medir",
        "Energia nas reações: termoquímica",
        "O que acelera uma reação? Cinética química"
      ]
    },
    {
      "id": "2a-serie-sociologia",
      "level": "em",
      "year": "2a",
      "yearLabel": "2ª série",
      "subject": "Sociologia",
      "subjectSlug": "sociologia",
      "pages": 47,
      "lessons": [
        "Estratificação e mobilidade: subir, descer, ficar",
        "Instituições sociais: Estado, escola e família",
        "Poder e democracia: quem decide o quê",
        "Movimentos sociais: quando a rua fala",
        "Mídia e indústria cultural: quem forma a opinião"
      ]
    },
    {
      "id": "2o-ano-arte",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 56,
      "lessons": [
        "Retalhos, rendas e bordados: a arte do tecido",
        "Máscaras das festas populares: Bumba Meu Boi, Carnaval e Congada",
        "Cantigas, parlendas e trava-línguas: a voz da cultura popular",
        "Teatro de mamulengo e fantoches: a história contada com bonecos",
        "Grafismo indígena e arte afro-brasileira: padrões, cores da terra e matrizes do Brasil"
      ]
    },
    {
      "id": "2o-ano-ciencias",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 57,
      "lessons": [
        "As partes da planta",
        "Animais do nosso entorno",
        "O solo embaixo dos nossos pés",
        "Água e ar",
        "Saúde e higiene"
      ]
    },
    {
      "id": "2o-ano-cultura-popular",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 59,
      "lessons": [
        "Bumba Meu Boi",
        "Carnaval: a festa da rua",
        "Folclore: Saci, Cuca e Curupira",
        "Culinária brasileira",
        "Artesanato: barro, cesta e renda"
      ]
    },
    {
      "id": "2o-ano-educacao-fisica",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 47,
      "lessons": [
        "Queimada: jogar em equipe com regra e respeito",
        "Peteca e bola ao alvo: mirar com precisão",
        "Ginástica geral: nossa primeira coreografia",
        "Lutas de brincadeira: cabo de guerra e empurra-empurra",
        "Danças do nosso lugar: vanerão e dança gaúcha adaptada"
      ]
    },
    {
      "id": "2o-ano-ensino-religioso",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 50,
      "lessons": [
        "Os lugares onde a gente convive",
        "Cada família tem seu jeito",
        "Guardar memórias: fotos, músicas e álbuns",
        "Símbolos ao nosso redor",
        "Comidas que contam histórias"
      ]
    },
    {
      "id": "2o-ano-geografia",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 50,
      "lessons": [
        "Meu bairro, minha cidade",
        "Campo e cidade",
        "Mapas simples",
        "Pontos de referência",
        "Trabalho e profissões"
      ]
    },
    {
      "id": "2o-ano-historia",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 55,
      "lessons": [
        "Nossa comunidade",
        "Quem trabalha na comunidade",
        "Profissões de antigamente",
        "Brincadeiras de antigamente",
        "Fontes históricas: o baú das memórias"
      ]
    },
    {
      "id": "2o-ano-historia-da-arte",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 59,
      "lessons": [
        "Arte popular brasileira",
        "Mestre Vitalino e seus bonecos de barro",
        "Xilogravura e cordel",
        "Arte africana: máscaras, cores e ritmos",
        "Candido Portinari e o povo brasileiro"
      ]
    },
    {
      "id": "2o-ano-lingua-portuguesa",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 53,
      "lessons": [
        "Ler e entender um texto curto",
        "Ortografia: sons e letras",
        "O bilhete",
        "A lista e o convite",
        "Pontuação: ponto, interrogação e exclamação"
      ]
    },
    {
      "id": "2o-ano-matematica",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 47,
      "lessons": [
        "Números até 100: contar, comparar e ordenar",
        "Adição e subtração com reagrupamento: a dezena que vira unidade",
        "Multiplicação como soma de parcelas iguais: quantas vezes?",
        "Geometria: sólidos que rolam, sólidos que não rolam",
        "Dinheiro: moedas, cédulas e troco"
      ]
    },
    {
      "id": "2o-ano-projeto-de-vida",
      "level": "fi",
      "year": "2o",
      "yearLabel": "2º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 50,
      "lessons": [
        "Quando o sentimento aperta: o que eu faço?",
        "Somos diferentes — e isso é bom",
        "Cuidar de mim: corpo, descanso e segurança",
        "Ajudar o outro: a mão que alcança",
        "O que eu quero ser quando crescer"
      ]
    },
    {
      "id": "3a-serie-biologia",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Biologia",
      "subjectSlug": "biologia",
      "pages": 50,
      "lessons": [
        "Ecologia e sustentabilidade: a nossa pegada no planeta",
        "Evolução humana: de onde viemos",
        "Biotecnologia e ética: células-tronco, edição genética e o limite",
        "Fisiologia: o corpo em movimento",
        "Revisão e ENEM: maratona de questões"
      ]
    },
    {
      "id": "3a-serie-cultura-popular",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 61,
      "lessons": [
        "Indústria cultural e cultura de massa: quem fabrica o que a gente consome?",
        "Cultura popular e política: quando a festa vira palanque — e o palanque vira festa",
        "Patrimônio e turismo: a cultura vira destino — e o destino vira renda",
        "Projeto autoral: festival de cultura da escola — do roteiro ao palco",
        "ENEM e repertório cultural: a cultura popular como argumento — e como nota"
      ]
    },
    {
      "id": "3a-serie-filosofia",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Filosofia",
      "subjectSlug": "filosofia",
      "pages": 49,
      "lessons": [
        "Kant: o dever, a razão e a autonomia",
        "Nietzsche: a crítica da moral e a vontade de potência",
        "Existencialismo: Sartre, a liberdade e a escolha",
        "Filosofia política: contrato social e democracia",
        "Ética e tecnologia: IA, redes e o que decidimos"
      ]
    },
    {
      "id": "3a-serie-fisica",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Física",
      "subjectSlug": "fisica",
      "pages": 49,
      "lessons": [
        "Eletromagnetismo: motores, geradores e o ímã",
        "Ondas eletromagnéticas: rádio, luz e radiação",
        "Física moderna: relatividade e quântica, sem medo",
        "Energia elétrica: gerar, transmitir e consumir",
        "Física no ENEM: revisão e simulado cronometrado"
      ]
    },
    {
      "id": "3a-serie-geografia",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 58,
      "lessons": [
        "Brasil contemporâneo: um país, muitos Brasis",
        "Geopolítica mundial: o mundo depois da Guerra Fria — e o lugar do Brasil",
        "Desenvolvimento sustentável: o futuro não é um lugar — é uma decisão",
        "Questões ambientais globais: o planeta não espera a formatura",
        "Revisão e ENEM: os três anos numa aula — e a prova na mão"
      ]
    },
    {
      "id": "3a-serie-historia",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 61,
      "lessons": [
        "Era Vargas: o Estado que deu direitos — e calou quem discordava",
        "Segunda Guerra e Guerra Fria: o mundo se dividiu — e o Brasil ficou no meio",
        "Ditadura militar: 21 anos de censura e repressão — e 21 anos de resistência",
        "Redemocratização: o povo foi para a rua — e escreveu a Constituição",
        "História contemporânea e cidadania: a história chegou na sua mão"
      ]
    },
    {
      "id": "3a-serie-historia-da-arte",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 61,
      "lessons": [
        "Arte contemporânea: a obra sai do quadro — e vai para a rua",
        "Arte conceitual e performance: a ideia vale mais que o objeto",
        "Arte digital e IA: quando a máquina cria, quem é o autor?",
        "Crítica de arte: como ler uma obra e defender uma opinião",
        "ENEM e repertório: a arte na prova — e na redação"
      ]
    },
    {
      "id": "3a-serie-lingua-inglesa",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 54,
      "lessons": [
        "ENEM reading — ler com estratégia, não com medo",
        "False friends — os falsos cognatos",
        "Argument in English — tese, prova e conclusão",
        "Science in English — a ciência em inglês",
        "Simulado: reading race — simulado cronometrado"
      ]
    },
    {
      "id": "3a-serie-lingua-portuguesa",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 60,
      "lessons": [
        "Redação ENEM: a estrutura que vale 200 pontos por competência",
        "Repertório e proposta de intervenção: sair do senso comum",
        "Literatura brasileira moderna: 1922 e o Brasil que se olhou no espelho",
        "Interpretação avançada e revisão: ler o texto como corretor",
        "Simulado de redação ENEM: 1 hora, 1 tema, 1 texto",
        "Notícia: ler além da manchete — análise da notícia e do lead",
        "Editorial e artigo de opinião: análise do posicionamento do jornal",
        "Charge: leitura e análise do humor que argumenta",
        "Infográfico: leitura e análise de dados antes de opinar",
        "Modernismo 2ª geração: leitura de Graciliano Ramos e o sertão",
        "Modernismo 3ª geração: leitura e análise de João Cabral e Clarice Lispector",
        "Literatura contemporânea: leitura de Conceição Evaristo e a escrevivência",
        "Poesia concreta: leitura e análise do poema como objeto visual",
        "Período composto: análise da coordenação e da subordinação",
        "Regência verbal e nominal: análise de quem o verbo manda",
        "Concordância verbal e nominal: análise dos erros que a prova cobra",
        "Colocação pronominal: análise da próclise, da ênclise e da mesóclise",
        "Pontuação: análise da vírgula que muda o sentido",
        "Coesão: análise dos conectivos e da progressão temática",
        "Modalização: análise do grau de certeza do autor",
        "Variação linguística: análise das variedades e combate ao preconceito linguístico",
        "Fake news e pós-verdade: análise e checagem de textos de mídia",
        "Competência 1: a norma-padrão na prática — escrever sem perder ponto",
        "Competência 2: o tema na mira — delimitar, não tangenciar, não fugir",
        "Competência 3: os tipos de argumento — autoridade, dado, exemplo, causa e comparação",
        "Competência 4: a coesão — conectivos que ligam de verdade e progressão temática",
        "Competência 5: a proposta de intervenção que resolve — agente certo, ação viável, detalhamento",
        "Redação por partes: a introdução sem clichê — contextualizar com dado, fato ou pergunta",
        "Redação por partes: o desenvolvimento 1 — do argumento à prova",
        "Redação por partes: o desenvolvimento 2 — o segundo argumento sem repetir o primeiro",
        "Repertório sociocultural: o banco de repertório da turma — fichas de lei, dado, obra e fato",
        "Revisão e reescrita: da correção no estilo ENEM à versão final",
        "Redação completa: treino de fôlego — escrever a redação inteira com método e revisão",
        "Artigo de opinião: defender uma tese no jornal — produção de gênero argumentativo",
        "Debate regrado: defender e refutar com regras — argumentação oral",
        "Júri simulado: acusação e defesa — argumentar sob pressão",
        "Seminário: apresentar um tema com roteiro e apoio visual",
        "Apresentação de projeto: o pitch de 3 minutos — defender a proposta de intervenção falando",
        "Entrevista: responder bem e perguntar melhor — a entrevista de emprego e a entrevista jornalística",
        "Portfólio de produção: o que escrevi, o que falei, o que treino até o ENEM"
      ]
    },
    {
      "id": "3a-serie-matematica",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 57,
      "lessons": [
        "Geometria analítica: o plano vira mapa",
        "Números complexos: o número que não cabia na reta",
        "Polinômios: fatorar é desmontar para entender",
        "Matemática financeira: o juro mora no tempo",
        "Revisão e ENEM: ler a questão antes de calcular",
        "Forma trigonométrica: o número complexo vira ângulo",
        "Multiplicar é girar: De Moivre, potências e raízes",
        "Equações no plano complexo: as raízes viram polígono",
        "Dividir polinômios: o algoritmo da divisão e o resto que fala",
        "Equações polinomiais: o teorema das raízes racionais",
        "O teorema fundamental da álgebra: todo polinômio tem raízes",
        "Amortização: SAC x Price — quem paga menos juro?",
        "Investir: juro real, inflação e o dinheiro que encolhe",
        "Planejar o futuro: reserva de emergência e o plano financeiro de 1 ano",
        "Contar sem listar: princípio multiplicativo, permutação, arranjo e combinação",
        "Probabilidade: o espaço amostral e a chance de acontecer",
        "Probabilidade condicional e eventos sucessivos: a árvore que decide",
        "Combinatória e probabilidade no ENEM: as questões que mais caem",
        "Função composta e função inversa: a ida e a volta",
        "Ler o gráfico: crescimento, máximo, mínimo e taxa de variação",
        "Exponencial e logaritmo: o par que se espelha",
        "Funções periódicas: seno, cosseno e os ciclos da vida real",
        "Retas no plano: inclinação, paralelismo e perpendicularidade",
        "Circunferência: da equação geral à posição relativa",
        "Cônicas: parábola, elipse e hipérbole — as curvas que a física usa",
        "Regiões no plano: inequações, semiplanos e a área da cobertura",
        "Volumes de prismas e pirâmides: o princípio de Cavalieri",
        "Corpos redondos: cilindro, cone e esfera",
        "Sólidos inscritos e compostos: a esfera na caixa",
        "Áreas, escalas e mapas: medir o mundo sem sair do lugar",
        "O ciclo trigonométrico: o ângulo que dá a volta",
        "Funções seno e cosseno: o gráfico que se repete",
        "Equações trigonométricas e as leis do seno e do cosseno",
        "Média, moda, mediana e desvio padrão: o centro e a dispersão",
        "Gráficos da mídia: a escala que mente",
        "Amostras e inferência: o que 1.000 pessoas dizem de 200 milhões",
        "Probabilidade: o espaço amostral e a chance de cada evento",
        "Probabilidade condicional: a chance muda quando eu sei mais",
        "Taxas e índices: IDH, inflação e densidade — ler a notícia com a conta",
        "Revisão integrada: geometria e estatística no ENEM"
      ]
    },
    {
      "id": "3a-serie-projeto-de-vida",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 65,
      "lessons": [
        "Meu projeto de vida: o documento final",
        "ENEM e vestibular: um plano de estudo que cabe na sua vida",
        "Vida adulta: contas, documentos, direitos e deveres",
        "Cidadania e impacto: o que eu devolvo para o mundo",
        "Despedida e próximos passos: a carta para o eu do futuro"
      ]
    },
    {
      "id": "3a-serie-quimica",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Química",
      "subjectSlug": "quimica",
      "pages": 49,
      "lessons": [
        "Pilhas e baterias: eletroquímica que funciona",
        "Equilíbrio químico: a reação que vai e volta",
        "Química orgânica: o carbono e suas funções",
        "Polímeros e plásticos: usar, reciclar, repensar",
        "Radioatividade: energia, medicina e risco"
      ]
    },
    {
      "id": "3a-serie-sociologia",
      "level": "em",
      "year": "3a",
      "yearLabel": "3ª série",
      "subject": "Sociologia",
      "subjectSlug": "sociologia",
      "pages": 48,
      "lessons": [
        "Globalização: o mundo cabe no bolso",
        "Meio ambiente e sociedade: quem paga a conta",
        "Violência: números, causas e prevenção",
        "Gênero e raça: desigualdade que tem nome",
        "Cidadania e direitos humanos: o que é meu por direito"
      ]
    },
    {
      "id": "3o-ano-arte",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 59,
      "lessons": [
        "A paisagem brasileira: olhar, desenhar e pintar o lugar onde a gente vive",
        "Escultura com material reutilizado: o bicho que virou arte",
        "Quadrinhos e cordel ilustrado: contar uma história em 4 quadros",
        "Dança em grupo: frevo, maracatu e congada — o corpo que conta a festa",
        "Arte e meio ambiente: a instalação coletiva da turma"
      ]
    },
    {
      "id": "3o-ano-ciencias",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 55,
      "lessons": [
        "Animais e suas adaptações",
        "Solo e plantas",
        "Luz e sombra",
        "O som ao nosso redor",
        "Seres vivos e ambiente"
      ]
    },
    {
      "id": "3o-ano-cultura-popular",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 58,
      "lessons": [
        "Cordel e xilogravura",
        "Mamulengo: o teatro de bonecos",
        "Ciranda e frevo",
        "Festas do Brasil",
        "Lendas brasileiras"
      ]
    },
    {
      "id": "3o-ano-educacao-fisica",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 48,
      "lessons": [
        "Jogos do Brasil: peteca, queimada e barra-manteiga",
        "Jogos de matriz africana: terra-mar e pegue a calda",
        "Mini-futsal: o primeiro esporte de invasão",
        "Ginástica geral em grupo: coreografia com fitas e arcos",
        "Danças do Brasil: ciranda e carimbó adaptado"
      ]
    },
    {
      "id": "3o-ano-ensino-religioso",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 51,
      "lessons": [
        "Lugares sagrados do bairro e do Brasil",
        "O que acontece nos lugares sagrados",
        "Festas e celebrações de diferentes tradições",
        "Roupas e adereços que contam quem somos",
        "Símbolos e histórias: o que os símbolos contam"
      ]
    },
    {
      "id": "3o-ano-geografia",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 51,
      "lessons": [
        "O município onde eu moro",
        "Paisagens naturais e culturais",
        "Rios e relevo",
        "Mapas e legendas",
        "População"
      ]
    },
    {
      "id": "3o-ano-historia",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 57,
      "lessons": [
        "Povos indígenas: os primeiros desta terra",
        "Povos africanos e sua cultura",
        "Povos europeus e a chegada",
        "A história de Erechim",
        "Patrimônio, festas e tradições"
      ]
    },
    {
      "id": "3o-ano-historia-da-arte",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 60,
      "lessons": [
        "Tarsila do Amaral e o Abaporu",
        "Arte moderna brasileira: a Semana de 1922",
        "A paisagem na pintura",
        "Escultura: a arte que a gente pode rodear",
        "Arte e natureza: a terra também é tela"
      ]
    },
    {
      "id": "3o-ano-lingua-portuguesa",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 55,
      "lessons": [
        "A fábula e sua moral",
        "O conto: personagens, enredo e desfecho",
        "Produção de texto narrativo",
        "Ortografia: dígrafos e acentos",
        "Sinônimos e antônimos"
      ]
    },
    {
      "id": "3o-ano-matematica",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 50,
      "lessons": [
        "Números até 1000: milhar, centena, dezena e unidade",
        "Multiplicação e divisão: repartir e agrupar",
        "Frações simples: metade, terça parte e quarta parte",
        "Medidas de tempo: o relógio e o calendário",
        "Gráficos e tabelas: o que os dados contam"
      ]
    },
    {
      "id": "3o-ano-projeto-de-vida",
      "level": "fi",
      "year": "3o",
      "yearLabel": "3º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 51,
      "lessons": [
        "O que eu já sei sobre mim",
        "No lugar do outro: o que ele está sentindo?",
        "Juntos a gente vai mais longe",
        "Metas pequenas, passos de formiga",
        "Não deu certo — e agora?"
      ]
    },
    {
      "id": "4o-ano-arte",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 66,
      "lessons": [
        "Arte e patrimônio: o lugar onde a gente vive tem história",
        "Fotografia e olhar: fotografar com intenção",
        "Teatro e expressão: improvisar uma cena com corpo e voz",
        "Música e ritmo com criação: a nossa cantiga, o nosso ritmo",
        "Arte urbana e grafite: a cidade é a nossa tela"
      ]
    },
    {
      "id": "4o-ano-ciencias",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 57,
      "lessons": [
        "Cadeias alimentares",
        "Fotossíntese",
        "Rochas e solo",
        "A água e seu ciclo",
        "Energia"
      ]
    },
    {
      "id": "4o-ano-cultura-popular",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 61,
      "lessons": [
        "Cultura gaúcha",
        "Chimarrão e tradição",
        "Festas regionais do Brasil",
        "Música popular brasileira",
        "Patrimônio imaterial"
      ]
    },
    {
      "id": "4o-ano-educacao-fisica",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 48,
      "lessons": [
        "Jogos de matriz indígena: peteca, jogo do gavião e corrida de tora",
        "Vôlei adaptado: o esporte de rede e parede",
        "Taco e bets: o esporte de campo e taco",
        "Danças de matriz africana: maculelê e jongo adaptados",
        "Capoeira: luta, dança e cultura — sem contato"
      ]
    },
    {
      "id": "4o-ano-ensino-religioso",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 51,
      "lessons": [
        "Ritos do nosso dia a dia",
        "Ritos de passagem: nascer, crescer e despedir-se",
        "Como as pessoas expressam o que sentem e acreditam",
        "Solidariedade e cuidado: o que as tradições ensinam",
        "Honestidade e respeito: o que a arte conta sobre o sagrado"
      ]
    },
    {
      "id": "4o-ano-geografia",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 49,
      "lessons": [
        "Estados e regiões do Brasil",
        "O clima do Brasil",
        "Hidrografia",
        "Agricultura e indústria",
        "Urbanização"
      ]
    },
    {
      "id": "4o-ano-historia",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 60,
      "lessons": [
        "Brasil colonial: engenho e cana",
        "Escravidão e resistência: os quilombos",
        "A Independência do Brasil",
        "Imigração: quem veio morar no Brasil",
        "História do Rio Grande do Sul"
      ]
    },
    {
      "id": "4o-ano-historia-da-arte",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 60,
      "lessons": [
        "Arte colonial brasileira",
        "O barroco: ouro, curvas e emoção",
        "Fotografia e arte",
        "Grafite e arte urbana",
        "Patrimônio artístico"
      ]
    },
    {
      "id": "4o-ano-lingua-portuguesa",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 54,
      "lessons": [
        "A carta pessoal e a carta de reclamação",
        "A notícia: fato, local, data e participantes",
        "Produção e revisão de texto",
        "Gramática aplicada: concordância e pontuação",
        "Leitura crítica: o que o texto quer me convencer?"
      ]
    },
    {
      "id": "4o-ano-matematica",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 49,
      "lessons": [
        "Números até 10000: ler, escrever e decompor",
        "Operações: multiplicação e divisão com números maiores",
        "Frações e decimais: partes de um inteiro e décimos",
        "Perímetro e área na malha quadriculada",
        "Probabilidade: o que pode acontecer?"
      ]
    },
    {
      "id": "4o-ano-projeto-de-vida",
      "level": "fi",
      "year": "4o",
      "yearLabel": "4º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 51,
      "lessons": [
        "Eu pertenço: a minha turma, a minha escola, o meu lugar",
        "Toda escolha tem uma consequência",
        "Profissões: quem faz o quê na minha cidade",
        "Do sonho ao plano: a escada dos meus sonhos",
        "Palavras que ferem: o que é bullying e o que eu faço"
      ]
    },
    {
      "id": "5o-ano-arte",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 69,
      "lessons": [
        "Ler uma obra de arte: o que a imagem diz sem palavras",
        "Cartaz com opinião: a arte que diz alguma coisa",
        "Teatro de sombras: contar uma história com luz e silhueta",
        "Trilha sonora: a música que conta a história",
        "A nossa exposição: curadoria da turma"
      ]
    },
    {
      "id": "5o-ano-ciencias",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 58,
      "lessons": [
        "Corpo humano: os sistemas",
        "Reprodução das plantas",
        "Misturas",
        "Eletricidade e magnetismo",
        "Meio ambiente e sustentabilidade"
      ]
    },
    {
      "id": "5o-ano-cultura-popular",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 59,
      "lessons": [
        "Samba e capoeira",
        "Literatura de cordel",
        "Festas populares e religiosidade",
        "Cultura afro-brasileira",
        "Projeto: festa da cultura da turma"
      ]
    },
    {
      "id": "5o-ano-educacao-fisica",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 48,
      "lessons": [
        "Jogo e esporte: qual é a diferença? Nosso torneio",
        "Handebol adaptado: invasão com as mãos",
        "Ginástica geral: nossa apresentação coletiva",
        "Danças do mundo: um giro pelo planeta",
        "Circuito de aventura: superar desafios com segurança"
      ]
    },
    {
      "id": "5o-ano-ensino-religioso",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 50,
      "lessons": [
        "Histórias que explicam o mundo: mitos de criação",
        "A memória da nossa gente",
        "Quem conta, guarda: sábios e anciãos",
        "O que as histórias ensinam: modos de ser e de viver",
        "Convivência no bairro e na escola: diálogo e respeito"
      ]
    },
    {
      "id": "5o-ano-geografia",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 52,
      "lessons": [
        "O Brasil e suas regiões",
        "Relevo e clima",
        "População e cultura",
        "Meio ambiente",
        "Mapas do Brasil"
      ]
    },
    {
      "id": "5o-ano-historia",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 57,
      "lessons": [
        "Primeira República: o voto",
        "Era Vargas: o rádio, a fábrica",
        "Ditadura militar e redemocratização",
        "A Constituição de 1988",
        "Cidadania e direitos: eu sou cidadão"
      ]
    },
    {
      "id": "5o-ano-historia-da-arte",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 60,
      "lessons": [
        "Impressionismo: a luz vira pintura",
        "Arte contemporânea: tudo pode ser arte?",
        "Arte e tecnologia",
        "Curadoria e exposição",
        "Os grandes museus do mundo"
      ]
    },
    {
      "id": "5o-ano-lingua-portuguesa",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 54,
      "lessons": [
        "A crônica do cotidiano",
        "A reportagem: apurar, perguntar, escrever",
        "Argumentação: opinar e defender",
        "Produção de texto com coesão",
        "Interpretação avançada: ler nas entrelinhas"
      ]
    },
    {
      "id": "5o-ano-matematica",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 51,
      "lessons": [
        "Números decimais: décimos, centésimos e o dinheiro",
        "Porcentagem: 10%, 25%, 50%, 75% e 100%",
        "Frações equivalentes e comparação na reta numérica",
        "Volume e capacidade: quanto cabe?",
        "Estatística: pesquisa, gráficos e conclusões"
      ]
    },
    {
      "id": "5o-ano-projeto-de-vida",
      "level": "fi",
      "year": "5o",
      "yearLabel": "5º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 51,
      "lessons": [
        "Meu projeto de vida: o que importa para mim",
        "Metas para o próximo ano: o meu mapa",
        "Profissões e futuro: o mundo do trabalho",
        "Cidadania: eu faço parte — direitos, deveres e cuidado",
        "Despedida e novos começos: a carta para o meu eu do futuro"
      ]
    },
    {
      "id": "6o-ano-arte",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 69,
      "lessons": [
        "As quatro linguagens da Arte: o que é Arte?",
        "História da arte: uma viagem no tempo",
        "Arte e identidade: a colagem de quem eu sou",
        "Dança: o corpo fala — tempo, peso, fluência e espaço",
        "Projeto integrado: a cena completa",
        "Arte fora do museu: paredes e muros como suporte",
        "Muralismo mexicano e Portinari: o mural que conta a história do povo",
        "Do papel ao muro: projetar e ampliar uma imagem",
        "Arte rupestre: as primeiras imagens do Brasil e do mundo",
        "Técnicas rupestres: pintura, incisão e mãos em negativo",
        "Tintas da natureza: pigmentos naturais e têmpera de ovo",
        "Arte rupestre é arte? Arte, artefato e patrimônio cultural",
        "Grafite: origem, hip-hop e a rua como galeria",
        "Estêncil e lambe-lambe: a mensagem na parede da escola",
        "O teatro: os elementos da linguagem teatral",
        "Teatro de rua: a cidade como palco",
        "O jogo teatral: caminhar, observar e criar personagens",
        "As origens do teatro: rituais e o teatro primitivo",
        "Máscaras do mundo: nô, topeng, africanas e os mascarados",
        "O traje cerimonial do futuro",
        "O teatro na Grécia antiga: Téspis, o coro e o berço do teatro",
        "Tragédia e comédia: as máscaras gregas e Medeia",
        "Movimentos funcionais e expressivos: o corpo no dia a dia",
        "Mímica: contar histórias sem palavras",
        "A dança dos povos indígenas: Xondaro e Xapiri Xapiripê",
        "Danças circulares: a roda mais antiga do mundo",
        "Odissi: a dança sagrada da Índia e os gestos que contam histórias",
        "Danças de roda da minha família: a pesquisa",
        "Ciranda: a roda de Lia de Itamaracá",
        "Capoeira: a roda que é luta, dança e música",
        "Baião, xote, xaxado e forró: os ritmos que fazem o Brasil dançar",
        "Os sons que nos rodeiam: o que é som e como a gente ouve",
        "As propriedades do som: altura, intensidade, duração e timbre",
        "Notas musicais e pauta: como se escreve a música",
        "Ritmo, melodia e harmonia: os três elementos da música",
        "Os instrumentos musicais: como nascem e de que são feitos",
        "Música para todos: som, vibração e acessibilidade",
        "A voz é um instrumento: como a voz produz som e os tipos de voz",
        "Ópera e teatro musical: a voz em cena",
        "Como nascem as canções: compositor, letrista e intérprete"
      ]
    },
    {
      "id": "6o-ano-ciencias",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 55,
      "lessons": [
        "A célula: a menor parte da vida",
        "Seres vivos e classificação: os grupos da vida",
        "Ecossistemas: quem come quem",
        "Água e solo: o chão que a gente pisa",
        "O corpo humano: visão e sentidos"
      ]
    },
    {
      "id": "6o-ano-cultura-popular",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 61,
      "lessons": [
        "Cultura popular: o que é folclore e de onde ele vem",
        "Lendas e mitos: Curupira, Saci, Iara e Boitatá",
        "Música popular: samba e forró, escuta e ritmo",
        "Festas juninas: São João, quadrilha e comidas de milho",
        "Artesanato brasileiro: barro, renda e o trabalho do artesão"
      ]
    },
    {
      "id": "6o-ano-educacao-fisica",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 47,
      "lessons": [
        "Atletismo: correr, saltar e lançar",
        "Futsal com papéis: goleiro, defesa e ataque",
        "Capacidades físicas: força, velocidade, resistência e flexibilidade",
        "Jogos eletrônicos e o corpo: o que muda quando a gente joga?",
        "Aventura urbana: parkour adaptado com segurança"
      ]
    },
    {
      "id": "6o-ano-ensino-religioso",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 57,
      "lessons": [
        "Quantas crenças cabem no Brasil?",
        "O que os livros guardam?",
        "Ensinamentos para viver",
        "Mito, rito e símbolo",
        "O mesmo texto, jeitos diferentes de usar"
      ]
    },
    {
      "id": "6o-ano-geografia",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 51,
      "lessons": [
        "A paisagem e o lugar onde eu vivo",
        "Cartografia: do desenho ao mapa — escalas",
        "Relevo e hidrografia: a terra e a água",
        "Clima: tempo, clima e os climas do Brasil",
        "População e urbanização: a cidade que cresce"
      ]
    },
    {
      "id": "6o-ano-historia",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 58,
      "lessons": [
        "Pré-história: como viviam os primeiros humanos",
        "Egito e Mesopotâmia: os rios que fizeram civilizações",
        "Grécia antiga: a pólis, a democracia e a cidadania",
        "Roma antiga: do reino ao império",
        "Idade Média inicial: castelos, feudos e a vida no campo"
      ]
    },
    {
      "id": "6o-ano-historia-da-arte",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 66,
      "lessons": [
        "A arte nasceu na caverna",
        "Egito e Grécia: duas maneiras de ver o mundo",
        "Roma: o arco, a cidade e o império",
        "Idade Média: a catedral e a luz colorida",
        "Renascimento: olhar a natureza de novo"
      ]
    },
    {
      "id": "6o-ano-lingua-inglesa",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 52,
      "lessons": [
        "Hello! My name is… — saudações e apresentação",
        "Cognatos: o inglês que você já sabe",
        "My daily routine — a rotina em inglês",
        "Classroom English — comandos de sala em inglês",
        "English around me — o inglês no Brasil"
      ]
    },
    {
      "id": "6o-ano-lingua-portuguesa",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 50,
      "lessons": [
        "O conto: uma história com começo, meio e fim",
        "A fábula: a moral da história",
        "Ortografia e acentuação: escrever certo",
        "Produção de texto narrativo: meu conto",
        "Ler, interpretar e revisar: gramática aplicada ao texto",
        "Poema: ler em voz alta e sentir o som das palavras",
        "Tirinha: ler palavra e imagem juntas",
        "Notícia: ler, entender e checar a fonte",
        "Texto de divulgação científica: como o texto explica o difícil",
        "Crônica: o cotidiano virando literatura",
        "Relato de memórias: a voz de quem lembra",
        "Figuras de linguagem: o sentido por trás da palavra",
        "Pontuação: um sinal muda tudo",
        "Coesão: os fios que amarram o texto",
        "Variação linguística: cada um fala à sua maneira",
        "Anúncio publicitário: desmontando a persuasão",
        "Charge: a crítica em um quadro só",
        "Os modos e os tempos do verbo: o que o verbo conta",
        "Oração e período: quem faz o quê na frase",
        "Período simples e composto: frases curtas, frases longas",
        "Palavras da mesma família: prefixos, sufixos e palavras compostas",
        "Ler nas entrelinhas: o que o texto não diz",
        "Bilhete: escrever um recado claro para alguém de verdade",
        "Carta pessoal: escrever para alguém querido",
        "Relato pessoal: contar um fato que eu vivi",
        "Poema autoral: escrever versos com ritmo e imagem",
        "Cartaz: produzir um cartaz que convence",
        "Convite: escrever convites que ninguém recusa",
        "Texto instrucional: escrever uma receita (ou as regras de um jogo)",
        "Notícia: escrever e publicar no mural da turma",
        "Crônica: escrever sobre o dia a dia",
        "Entrevista: preparar o roteiro e entrevistar alguém da escola",
        "Apresentação oral: apresentar um tema com roteiro e apoio visual",
        "Debate: defender uma opinião em roda",
        "Sarau de poemas: ler em voz alta com entonação",
        "Dramatização: adaptar uma cena e encenar",
        "Resenha: escrever e recomendar um livro ou filme",
        "E-mail de solicitação: escrever um pedido formal à escola",
        "História em quadrinhos: criar uma HQ com balões e onomatopeias",
        "Jornal da turma: revisar, publicar e apresentar as nossas produções"
      ]
    },
    {
      "id": "6o-ano-matematica",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 51,
      "lessons": [
        "Números naturais: ler, escrever e operar sem medo",
        "Frações: parte do todo e fração de uma quantidade",
        "Números decimais: décimos, centésimos e as quatro operações",
        "Geometria: ângulos e polígonos — medir, classificar e desenhar",
        "Medidas: comprimento, massa, capacidade, tempo e área sem fórmulas",
        "Potenciação com números naturais: multiplicar o número por ele mesmo",
        "Raiz quadrada exata e quadrados perfeitos",
        "Múltiplos e divisores: quem divide quem",
        "Números primos e compostos: o crivo de Eratóstenes",
        "Decomposição em fatores primos",
        "MMC: o menor múltiplo comum em problemas",
        "MDC: o maior divisor comum em problemas",
        "Adição e subtração de frações com denominadores diferentes",
        "Frações, decimais e porcentagem na reta numérica: comparar e ordenar racionais",
        "Porcentagem: de 100 em 100 — fração, decimal e %",
        "Porcentagem em problemas: desconto, acréscimo e educação financeira",
        "Estimar e arredondar: a potência de 10 mais próxima",
        "Expressões numéricas: a ordem das operações",
        "Algoritmo e fluxograma: escrever o passo a passo",
        "Igualdade: a balança não pode desequilibrar",
        "O valor desconhecido: descobrir o número que falta",
        "Partilha em partes desiguais e razão",
        "Retas paralelas e perpendiculares: construir com régua e esquadro",
        "Triângulos: classificar por lados e por ângulos",
        "Quadriláteros: quem está dentro de quem",
        "Prismas e pirâmides: contar faces, vértices e arestas",
        "Plano cartesiano: o mapa dos pares ordenados",
        "Ampliação e redução: figuras semelhantes na malha",
        "Simetria: espelho, giro e deslizamento",
        "Meia-volta e volta completa: somar e subtrair ângulos",
        "Plantas baixas e vistas aéreas: desenhar a casa",
        "Volume com blocos: quantos cubinhos cabem",
        "Área do triângulo na malha quadriculada",
        "Tempo decorrido e temperatura: problemas do dia a dia",
        "Converter unidades: do milímetro ao quilômetro",
        "Ler tabelas e gráficos: o que o gráfico esconde e o que ele mostra",
        "Gráficos de colunas e barras: comparar e concluir",
        "Dados da mídia: ler a pesquisa e escrever o que ela mostra",
        "Probabilidade: chances com dados, moedas e sorteios",
        "Pesquisa da turma: planejar, coletar e mostrar os dados"
      ]
    },
    {
      "id": "6o-ano-projeto-de-vida",
      "level": "fii",
      "year": "6o",
      "yearLabel": "6º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 49,
      "lessons": [
        "Quem sou eu agora: mudar é normal",
        "Emoções na adolescência: dar nome ao que eu sinto",
        "Amizades: quem me faz bem",
        "Sonhos: o que eu quero para mim",
        "Metas: de sonho a meta"
      ]
    },
    {
      "id": "7o-ano-arte",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 68,
      "lessons": [
        "História da arte brasileira: do barroco ao modernismo",
        "Arte afro-brasileira: símbolos, estampa e resistência",
        "Arte indígena contemporânea: autoria, território e o fim do estereótipo",
        "Arte contemporânea: instalação e performance — quando a obra é uma ideia",
        "Música e identidade: estilos brasileiros, escuta crítica e o nosso jingle",
        "Coreografia: quem cria a dança — e com que música (ou sem ela)",
        "O encontro de culturas: danças indianas e samba no Samwaad",
        "Níveis espaciais: alto, médio e baixo — o corpo ocupa o espaço",
        "O balé nasceu na corte: Renascimento e balé cortesão",
        "O lago dos cisnes: uma história contada em dança",
        "O tutu, o figurino e Degas: a dança desenhada",
        "Uníssono, oposição e sucessão: o desenho da coreografia",
        "O intérprete-criador e a dança contemporânea",
        "Dança e literatura: o Tríptico sertanejo conta o sertão — e a luz em cena",
        "O corpo é um instrumento: Barbatuques e a percussão corporal",
        "Instrumentos de percussão: membranofones, idiofones e os instrumentos indígenas",
        "Stomp e o sapateado: música com objetos e com os pés",
        "A voz: como ela é produzida, a muda vocal e a saúde vocal",
        "Dublagem e efeitos sonoros: a voz e o som no cinema",
        "Moda de viola e música sertaneja: do sertanejo raiz ao universitário",
        "O canto coletivo: canto gregoriano, monofonia, polifonia e os naipes do coral",
        "A escrita da música: partitura, audiopartitura e o show de talentos",
        "Teatro sem palavras: o corpo conta a história",
        "Quem, onde, o quê: o jogo da cena muda",
        "A visualidade da cena: cenário, figurino e adereço",
        "Profissões do teatro: cenógrafo, figurinista e aderecista",
        "Cinema mudo: o corpo fala na tela",
        "Chorinho: a trilha que conta a história",
        "Mímica: o corpo que imita e inventa",
        "Commedia dell'arte: máscaras, tipos e improviso",
        "A arte de fazer rir: comédia, sátira e o texto teatral",
        "Obras que parecem ganhar vida: o hiper-realismo",
        "A linguagem tridimensional: modelar e moldar",
        "Escala e realismo: Ron Mueck e a modelagem 3D",
        "O corpo na história da arte: da Vênus de Willendorf ao Renascimento",
        "Padrões de beleza: quem decide o que é belo?",
        "Representatividade: o renascimento do Harlem e Histórias afro-atlânticas",
        "Surrealismo: imagens além do real",
        "Técnicas surrealistas: colagem, cubomania e caligrama",
        "Retrato e autorretrato: quem sou eu na imagem?"
      ]
    },
    {
      "id": "7o-ano-ciencias",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 56,
      "lessons": [
        "Biodiversidade: a vida em todo lugar",
        "Evolução: como a vida muda com o tempo",
        "Ecossistemas brasileiros: Mata Atlântica, Cerrado e Amazônia",
        "Fotossíntese e respiração: a troca que mantém a vida",
        "Saúde e doenças: vacina, prevenção e cuidado"
      ]
    },
    {
      "id": "7o-ano-cultura-popular",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 58,
      "lessons": [
        "Cordel e literatura popular: verso, rima e xilogravura",
        "Capoeira: história, roda, ginga e berimbau",
        "Bumba Meu Boi e as festas do Norte e do Nordeste",
        "Cultura gaúcha: chimarrão, pilcha, música e tradição",
        "Culinária regional: o mapa de sabores do Brasil"
      ]
    },
    {
      "id": "7o-ano-educacao-fisica",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 47,
      "lessons": [
        "Vôlei com rede: sacar, passar e atacar",
        "Lutas do Brasil: capoeira e jiu-jítsu brasileiro",
        "Danças urbanas: hip hop e passinho",
        "Meu treino, minha saúde: ginástica de condicionamento",
        "Ginástica rítmica adaptada: fita, arco e bola"
      ]
    },
    {
      "id": "7o-ano-ensino-religioso",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 62,
      "lessons": [
        "Como as pessoas falam com o sagrado?",
        "Festas de matriz indígena",
        "Festas de matriz africana",
        "Festas europeias e orientais",
        "Quem lidera, quem cuida?"
      ]
    },
    {
      "id": "7o-ano-geografia",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 53,
      "lessons": [
        "Brasil: território, regiões e fronteiras",
        "Agricultura e indústria: do campo à fábrica",
        "Urbanização: a cidade brasileira",
        "Meio ambiente: os biomas e as unidades de conservação",
        "Globalização: o Brasil no mundo"
      ]
    },
    {
      "id": "7o-ano-historia",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 57,
      "lessons": [
        "Feudalismo: senhor, servo e terra",
        "Expansão marítima: navios, mapas e o “Novo Mundo”",
        "Brasil colonial: engenho, açúcar e sociedade",
        "Escravidão e resistência: o tráfico e o quilombo",
        "Independência das Américas: novos países nascem"
      ]
    },
    {
      "id": "7o-ano-historia-da-arte",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 66,
      "lessons": [
        "Barroco brasileiro: ouro, curva e emoção",
        "Arte colonial: a imagem que ensinava",
        "Modernismo brasileiro: a Semana de 1922",
        "Tarsila e Portinari: o Brasil na tela",
        "Arte afro-brasileira: som, cor e fé"
      ]
    },
    {
      "id": "7o-ano-lingua-inglesa",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 50,
      "lessons": [
        "Interview time — entrevistar colegas, conhecer histórias",
        "Yesterday — o passado em inglês",
        "Reading detectives — inferência e ideia principal",
        "I can, you can — habilidades e o modal can",
        "English around the world — variação linguística"
      ]
    },
    {
      "id": "7o-ano-lingua-portuguesa",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 53,
      "lessons": [
        "Crônica: o dia a dia vira texto",
        "Notícia: o fato em primeiro lugar",
        "Coesão e coerência: a cola do texto",
        "Poesia: som, imagem e sentido",
        "Argumentação inicial: meu primeiro texto dissertativo",
        "Reportagem: ler, comparar fontes e desconfiar",
        "Conto de suspense: ler nas entrelinhas",
        "Divulgação científica: o texto que explica o mundo",
        "Charge: o humor que critica",
        "Anúncio publicitário: ler a persuasão",
        "Verbete: a palavra exata",
        "Tirinha e HQ: a história em quadrinhos",
        "Verbos: o tempo da história",
        "Adjetivos e advérbios: as palavras que colorem o texto",
        "Conjunções: o “mas” que vira o sentido",
        "Pontuação: o ponto que muda o sentido",
        "Ortografia e formação de palavras: por que se escreve assim?",
        "Variação linguística: a língua muda com quem fala",
        "Meme: ler além das palavras",
        "Entrevista: ouvir quem sabe",
        "Infográfico: ler números, palavras e imagens",
        "A oração por dentro: sujeito, predicado e concordância",
        "Carta do leitor: escrever para o jornal da escola",
        "Relato de experiência: contar o que vivi, do jeito que aconteceu",
        "Reportagem: apurar na escola, escrever e revisar",
        "Artigo de opinião: defender uma ideia para publicar",
        "Debate regrado: defender, ouvir e concluir",
        "Seminário: pesquisar, organizar e apresentar",
        "Entrevista: perguntar, ouvir e editar",
        "Podcast: roteiro, voz e gravação",
        "Anúncio de campanha: convencer com palavra e imagem",
        "Verbete de enciclopédia: definir com precisão",
        "Roteiro teatral: escrever o esquete e encenar",
        "Contação de causos: narrar em voz alta",
        "Júri simulado: argumentar com papéis definidos",
        "Resenha crítica: recomendar (ou não) com argumentos",
        "Texto instrucional: ensinar passo a passo",
        "Carta de solicitação: pedir com argumentos",
        "Texto de divulgação científica: explicar ciência em linguagem simples",
        "Mostra de produção: revisar, reescrever e publicar"
      ]
    },
    {
      "id": "7o-ano-matematica",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 47,
      "lessons": [
        "Números inteiros: do termômetro à reta numérica",
        "Porcentagem: desconto, acréscimo e o preço final",
        "Equações do 1º grau: a balança que equilibra",
        "Proporcionalidade: direta, inversa e a regra de três que não é regra",
        "Estatística: média, amplitude e a pesquisa da turma",
        "Múltiplos e divisores: quem divide quem",
        "Números primos e compostos: o crivo de Eratóstenes",
        "MMC e MDC: o menor múltiplo e o maior divisor",
        "Potências e raízes: multiplicar e desfazer",
        "Frações equivalentes e comparação: a mesma parte, outro nome",
        "Fração como operador: a fração de uma quantidade",
        "Racionais na reta numérica: frações e decimais no mesmo lugar",
        "Adição e subtração de racionais: frações e decimais",
        "Multiplicação e divisão de frações: inverter e multiplicar",
        "Decimais: multiplicar e dividir com vírgula",
        "Dízimas periódicas: o decimal que não termina",
        "Um problema, vários caminhos: resolver do mesmo jeito ou de jeitos diferentes",
        "Fluxograma: o passo a passo desenhado",
        "Expressões algébricas: a letra que vale um número",
        "Sequências: o padrão que se repete e o que não se repete",
        "Equações com frações e parênteses: a balança fica mais pesada",
        "Razão e proporção: quando duas razões são iguais",
        "Ângulos que se completam: complementares, suplementares e opostos pelo vértice",
        "Retas paralelas cortadas por uma transversal: correspondentes, alternos e colaterais",
        "Triângulos: construir, testar a existência e somar 180°",
        "A rigidez do triângulo: por que o telhado não balança",
        "O algoritmo do triângulo: o passo a passo em fluxograma",
        "Polígonos regulares: ângulos internos e externos sem fórmula",
        "O algoritmo do polígono regular: quadrado e triângulo equilátero em fluxograma",
        "Circunferência: o lugar geométrico e o compasso",
        "Simetria: translação, rotação e reflexão no papel e na arte",
        "Transformações no plano cartesiano: ampliar, reduzir e espelhar",
        "Medir de verdade: toda medida é aproximada",
        "Área de triângulos e quadriláteros: as fórmulas que nascem do retângulo",
        "Área por decomposição: desmontar a figura para calcular",
        "Volume do bloco retangular: m³, dm³ e cm³ na caixa",
        "O número π: a volta da circunferência",
        "Probabilidade: o experimento aleatório e o espaço amostral",
        "Probabilidade na prática: lançar, anotar e estimar pela frequência",
        "Censo ou amostra: quando não dá para perguntar a todo mundo"
      ]
    },
    {
      "id": "7o-ano-projeto-de-vida",
      "level": "fii",
      "year": "7o",
      "yearLabel": "7º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 50,
      "lessons": [
        "Autoconhecimento: o que mudou em mim",
        "Lidar com pressão: quando tudo pesa",
        "Respeito e diversidade: cada um de um jeito",
        "Profissões: o que cada trabalho faz no dia a dia",
        "Planejamento: meu plano de uma semana"
      ]
    },
    {
      "id": "8o-ano-arte",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 67,
      "lessons": [
        "Arte e mídias: o curta de 1 minuto",
        "Teatro: dramaturgia a partir de uma notícia",
        "Dança: fatores do movimento e danças urbanas — o corpo que analisa",
        "Arte, design e propaganda: ler a imagem que quer vender — e criar um cartaz de campanha",
        "Arte digital: criar com o celular, com ética e autoria",
        "Intervenção artística: JR e Mulheres são heroínas — a arte que ocupa a rua",
        "Lambe-lambe: a palavra colada na parede",
        "Documentário: a câmera que escuta o bairro",
        "Frans Post e o olhar estrangeiro: quem pinta o Brasil?",
        "Arte indígena contemporânea: Denilson Baniwa — quem conta a história",
        "Arte popular: Maria Auxiliadora — artista, artesão, artista popular",
        "Museus: o audioguia da nossa exposição",
        "Semana de Arte Moderna de 1922: Anita Malfatti e a ruptura",
        "Modernismo em revisão: Abdias do Nascimento e a colagem da identidade brasileira",
        "O auto: Auto da Compadecida — leitura dramática",
        "Gil Vicente e Bosch: o julgamento em cena",
        "O auto como catequização: teatro e poder",
        "O rei da vela: Oswald de Andrade e a sátira dos costumes",
        "Sonoplastia e direção musical: o som que conta a história",
        "Cenografia e figurino: o desenho como projeto",
        "Teatro e resistência: censura, Arena e Roda viva",
        "Teatro do Oprimido: Augusto Boal — o teatro que muda a cena",
        "Música e sociedade: a ópera — quando a música conta uma história no palco",
        "Romantismo e identidade nacional: o indígena idealizado — quem conta a história do Brasil?",
        "A orquestra: famílias de instrumentos, timbres e o Theatro Municipal",
        "Música barroca: Bach, o cravo e o piano — ouvir 300 anos de música",
        "Villa-Lobos e as lendas amazônicas: o Uirapuru — quando a floresta vira música",
        "Choros e Bachianas Brasileiras: erudito com sotaque brasileiro",
        "Criar uma letra sobre uma música de Bach: a canção que nasce de outra música",
        "Samba-exaltação, rádio e censura: quando a música vira propaganda do Brasil",
        "Samba-enredo e escolas de samba: a \"ópera popular\" — o nosso desfile",
        "Dança e literatura: Pai contra mãe — a dança urbana conta uma história",
        "Dança e palavra: Rainha — a mulher negra dança e declama",
        "Balé romântico e dança moderna: a ruptura — quando a dança quebra as regras",
        "Isadora Duncan: o corpo livre — dançar descalça, com o vento e com a natureza",
        "Loie Fuller: luz, figurino e tecnologia — quando a roupa vira tela",
        "Dança coral: dançar juntos, sem solista — o coro de Laban e Maria Duschenes",
        "Ballet Stagium e Kuarup: a dança que denuncia — o corpo contra a violência",
        "Dança-teatro de Pina Bausch: perguntas, cotidiano e emoção",
        "Dança-manifesto: o Grupo Grial, a terra e Ailton Krenak — dançar o que a gente defende"
      ]
    },
    {
      "id": "8o-ano-ciencias",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 58,
      "lessons": [
        "Corpo humano: os sistemas trabalham juntos",
        "Reprodução: como a vida continua",
        "Genética básica: por que somos parecidos",
        "Energia e matéria: de onde vem a energia",
        "Meio ambiente: o equilíbrio que a gente quebra"
      ]
    },
    {
      "id": "8o-ano-cultura-popular",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 59,
      "lessons": [
        "Samba e carnaval: escolas, enredo e bateria",
        "Cultura afro-brasileira: jongo, maracatu, congada e afoxé",
        "Arte indígena contemporânea: grafismo, cerâmica e artistas vivos",
        "Festas religiosas populares: fé que vira festa",
        "Patrimônio imaterial: o que o Brasil protege e por quê"
      ]
    },
    {
      "id": "8o-ano-educacao-fisica",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 50,
      "lessons": [
        "Torneio com papéis: jogador, árbitro e técnico",
        "Montar o meu treino: programas de exercícios físicos",
        "Alongamento e respiração: ginástica de conscientização corporal",
        "Danças de salão: forró e valsa adaptados",
        "Lutas do mundo: judô e boxe — história e respeito"
      ]
    },
    {
      "id": "8o-ano-ensino-religioso",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 61,
      "lessons": [
        "Crenças que movem escolhas",
        "Princípios éticos em tradições diferentes",
        "Religião e esfera pública",
        "Liberdade de pensamento, crença e convicção",
        "Religião nas mídias e nas tecnologias"
      ]
    },
    {
      "id": "8o-ano-geografia",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 55,
      "lessons": [
        "América Latina: paisagens, povos e recursos",
        "Estados Unidos: potência e liderança mundial",
        "Europa: território, cultura e integração",
        "África e Ásia: dois continentes, muitos mundos",
        "Blocos econômicos: Mercosul, União Europeia e os BRICS"
      ]
    },
    {
      "id": "8o-ano-historia",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 59,
      "lessons": [
        "Revolução Industrial: máquina, fábrica e cidade",
        "Independência do Brasil: o Grito e quem lutou",
        "Segundo Reinado: café, imigração e conflitos",
        "Abolição: a luta, a lei e o depois",
        "Primeira República: voto, coronelismo e revoltas"
      ]
    },
    {
      "id": "8o-ano-historia-da-arte",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 66,
      "lessons": [
        "Impressionismo: a luz que muda tudo",
        "Vanguardas europeias: quebrar a forma",
        "Surrealismo: o sonho dentro da tela",
        "Arte e fotografia: parar o tempo",
        "Design e propaganda: a arte que convence"
      ]
    },
    {
      "id": "8o-ano-lingua-inglesa",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 51,
      "lessons": [
        "My future plans — planos, previsões e sonhos",
        "What do you think? — opinião, paráfrase e respeito",
        "Reading between the lines — inferência e perspectivas",
        "Better, bigger, best — comparativos e superlativos",
        "Music in English — música, cultura e gestos"
      ]
    },
    {
      "id": "8o-ano-lingua-portuguesa",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 53,
      "lessons": [
        "Artigo de opinião: defender uma ideia em público",
        "Debate e argumentação: defender falando",
        "Intertextualidade: um texto dentro do outro",
        "Gramática: concordância e regência — o texto no trilho",
        "Leitura crítica de mídia: desconfie antes de compartilhar",
        "Estratégias de leitura: ler com objetivo — inferir, grifar e resumir",
        "Editorial: ler, identificar a tese e os argumentos",
        "Charge: ler imagem e palavra — humor, ironia e crítica",
        "Meme e gif: o humor da internet como texto",
        "Resenha crítica: ler para escolher o que ver, ler e ouvir",
        "Texto de divulgação científica: ler, entender e explicar com as próprias palavras",
        "Notícia e reportagem: ler o fato — editorias e enfoques",
        "Texto publicitário: ler o anúncio — o que ele vende além do produto",
        "Lei e estatuto: ler o texto da lei — artigos, incisos e direitos",
        "Conto: ler e analisar — narrador, personagens e suspense",
        "Poema: ler e ouvir — som, imagem e sentido",
        "Variação linguística e preconceito linguístico: quem fala \"errado\"?",
        "Orações subordinadas: ler o período — como as orações se encaixam",
        "Vozes verbais: ler quem faz e quem sofre a ação",
        "Pontuação e modalização: ler os sinais — como a vírgula muda o sentido",
        "Coesão: ler as amarras do texto — retomadas e articuladores",
        "Formação de palavras: ler palavras novas — composição, derivação e o hífen",
        "Resenha: escrever, avaliar e recomendar",
        "Carta aberta: escrever para quem decide",
        "Abaixo-assinado: escrever para mobilizar",
        "Conto: escrever uma história com virada",
        "Texto de divulgação científica: explicar ciência com clareza",
        "Roteiro de vídeo: escrever para a câmera",
        "Crônica: escrever o cotidiano com olhar",
        "Revisão e reescrita: o texto volta melhor",
        "Campanha publicitária: criar cartaz e anúncio",
        "Entrevista: perguntar, ouvir e transcrever",
        "Seminário: apresentar um tema com apoio visual",
        "Júri simulado: acusar e defender com provas",
        "Podcast: roteiro, voz e gravação",
        "Sarau: ler em voz alta com emoção",
        "Relato pessoal: contar uma experiência que marcou",
        "Notícia: escrever o fato com precisão",
        "Poema: escrever com imagens e ritmo",
        "Mostra de textos: revisar, escolher e publicar"
      ]
    },
    {
      "id": "8o-ano-matematica",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 49,
      "lessons": [
        "Números racionais: dízimas periódicas, fração geratriz e notação científica",
        "Equações e sistemas: duas incógnitas, uma reta e o ponto onde se encontram",
        "Geometria: o teorema de Pitágoras — medir sem régua",
        "Funções: quando uma grandeza depende da outra",
        "Probabilidade: espaço amostral, princípio multiplicativo e a chance de acontecer",
        "Potenciação: as propriedades que encurtam a conta",
        "Radiciação: a raiz é uma potência disfarçada",
        "Raízes aproximadas: onde mora o √2 na reta numérica",
        "Porcentagem: aumentos e descontos sucessivos",
        "Juro simples: o dinheiro que cresce com o tempo",
        "Números racionais na reta numérica: comparar, ordenar e localizar",
        "Expressões algébricas: o valor numérico",
        "Monômios: somar, multiplicar e dividir letras com números",
        "Polinômios: somar, subtrair e multiplicar",
        "Produtos notáveis: o quadrado da soma e o produto da soma pela diferença",
        "Fatoração: o fator comum em evidência",
        "Equação do 2º grau do tipo ax² = b",
        "Inequação do 1º grau: resolver e representar na reta",
        "Sequências não recursivas: a regra que gera o próximo termo",
        "Sequências recursivas: cada termo depende do anterior",
        "Grandezas proporcionais: a regra de três resolve",
        "Revisão: o torneio de Números e Álgebra",
        "Ângulos: a soma dos ângulos do triângulo e dos polígonos",
        "Triângulos congruentes: LLL, LAL e ALA — iguais ou só parecidos?",
        "Quadriláteros: as propriedades provadas pela congruência",
        "Transformações geométricas: translação, reflexão e rotação — o triângulo viajante",
        "Composição de transformações: o mosaico da turma",
        "Mediatriz e bissetriz: construir com régua e compasso",
        "Mediatriz e bissetriz como lugares geométricos: onde fica o ponto?",
        "Polígonos regulares e o hexágono: o algoritmo em fluxograma",
        "Área de quadriláteros e triângulos: medindo terrenos",
        "O círculo: comprimento da circunferência e área",
        "Volume do bloco retangular: quantos cubos cabem?",
        "Capacidade: litro, decímetro cúbico e metro cúbico — quantos litros cabem aqui?",
        "Volume de prismas e cilindros: a lata e o prisma",
        "Gráficos: qual gráfico usar? — barras, linhas ou setores?",
        "Média, moda e mediana: três centros, três histórias",
        "Amplitude: o quanto os dados espalham — a média sozinha engana",
        "Variável contínua e classes de frequência: as alturas da turma",
        "Pesquisa amostral: planejar, executar e contar a história dos dados"
      ]
    },
    {
      "id": "8o-ano-projeto-de-vida",
      "level": "fii",
      "year": "8o",
      "yearLabel": "8º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 50,
      "lessons": [
        "Identidade: quem eu sou e quem eu quero ser",
        "Escolhas e consequências: cada escolha tem um preço",
        "Futuro e profissões: o que o mundo do trabalho pede",
        "Saúde mental: cuidar da cabeça",
        "Cidadania digital: na internet, eu sou eu"
      ]
    },
    {
      "id": "9o-ano-arte",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Arte",
      "subjectSlug": "arte",
      "pages": 66,
      "lessons": [
        "Arte contemporânea: \"isso é arte?\"",
        "Arte e sociedade: a arte que fala do mundo",
        "Projeto autoral: a minha poética",
        "Arte e tecnologia: a imagem na era do celular",
        "Curadoria e exposição: a mostra de despedida do 9º ano",
        "O surgimento do rock: do blues e do country à guitarra elétrica",
        "Os Beatles: a canção pop e a escuta com partitura",
        "Pitty e “Admirável chip novo”: videoclipe, letra e juventude na era digital",
        "Jovem Guarda: a juventude brasileira nos anos 1960",
        "Tropicalismo: a renovação da MPB",
        "Rita Lee e os Mutantes: os pioneiros do rock brasileiro",
        "Música e censura: Chico Buarque, os festivais e a ditadura",
        "O rock brasileiro dos anos 1980: Legião, Titãs, Paralamas, Barão e Cazuza",
        "Novas experiências: sons do cotidiano, música concreta e trilha sonora",
        "Cildo Meireles e a instalação: entrar na obra",
        "Arte e meio ambiente: Frans Krajcberg e a arte com a natureza",
        "Videoarte: Nam June Paik e a televisão como material",
        "Arte pública e monumentos: quem a cidade homenageia?",
        "Intervenção urbana e cartografia afetiva: o mapa da minha cidade",
        "Projeções na cidade e na floresta: Roberta Carvalho e Regina Silveira",
        "Performance e happening: o corpo como obra",
        "Citação e ready-made: a Mona Lisa revisitada",
        "O palco italiano e os outros palcos: onde acontece o teatro?",
        "O rio vira palco: o Teatro da Vertigem e os espaços não convencionais",
        "O lugar conta a história: teatro num cemitério e num ônibus",
        "O público entra na cena: o teatro convivial",
        "Teatro-esporte: o improviso vira jogo",
        "A cena com sons da plateia: improvisar com o público",
        "Processo colaborativo: criar junto, do ensaio à estreia",
        "Teatro de grupo e a cidade como palco: a Cia. São Jorge de Variedades",
        "Do poema à cena: Patativa do Assaré e a Cia. do Tijolo",
        "Do palco italiano à rua: a dança sai do teatro",
        "O cortejo na cidade: dançar andando",
        "Trajeto sensível-poético: a cartografia da escola",
        "Danças urbanas: o break e os passos que têm nome",
        "Hip-hop: quatro linguagens, uma cultura",
        "Batalha de passos: dançar em roda",
        "Frevo: patrimônio que ferve",
        "Dança e tecnologia: o vídeo entra em cena",
        "Videodança: dançar para a câmera"
      ]
    },
    {
      "id": "9o-ano-ciencias",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Ciências",
      "subjectSlug": "ciencias",
      "pages": 56,
      "lessons": [
        "Química básica: átomos e tabela periódica",
        "Física: força e movimento",
        "Genética e hereditariedade: o que passa de pai para filho",
        "Evolução: Lamarck, Darwin e a seleção natural",
        "Sustentabilidade e mudanças climáticas"
      ]
    },
    {
      "id": "9o-ano-cultura-popular",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Cultura Popular Brasileira",
      "subjectSlug": "cultura-popular",
      "pages": 58,
      "lessons": [
        "Cultura popular e indústria cultural: quando a festa vira produto",
        "Funk e rap como expressão: a voz da quebrada",
        "Festas populares e turismo: quem ganha, quem perde?",
        "Projeto: documentário da cultura local — a turma vira cineasta",
        "Cultura popular e identidade: o que é ser brasileiro?"
      ]
    },
    {
      "id": "9o-ano-educacao-fisica",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Educação Física",
      "subjectSlug": "educacao-fisica",
      "pages": 46,
      "lessons": [
        "Esporte e mídia: doping, violência e fair play",
        "Esporte na comunidade: mapear e ocupar os espaços",
        "Corpo, beleza e saúde: o que a mídia vende e o que o corpo precisa",
        "Danças de salão: análise e criação",
        "Aventura na natureza: trilha, orientação e cuidado"
      ]
    },
    {
      "id": "9o-ano-ensino-religioso",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Ensino Religioso",
      "subjectSlug": "ensino-religioso",
      "pages": 63,
      "lessons": [
        "Cuidar da vida",
        "Viver e morrer: sentidos em diferentes tradições",
        "Coexistir é uma atitude ética",
        "Diálogo inter-religioso na prática",
        "Meu projeto de vida com valores"
      ]
    },
    {
      "id": "9o-ano-geografia",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Geografia",
      "subjectSlug": "geografia",
      "pages": 51,
      "lessons": [
        "Globalização: um mundo conectado",
        "Geopolítica: fronteiras, conflitos e poder",
        "Meio ambiente global: clima, energia e recursos",
        "Migrações: gente em movimento",
        "Desenvolvimento sustentável: o futuro é agora"
      ]
    },
    {
      "id": "9o-ano-historia",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "História",
      "subjectSlug": "historia",
      "pages": 58,
      "lessons": [
        "Primeira e Segunda Guerra Mundial: o mundo em guerra",
        "Era Vargas: trabalho, rádio e Estado Novo",
        "Ditadura civil-militar: o golpe e a resistência",
        "Redemocratização: Diretas Já e a Constituição de 1988",
        "História contemporânea e cidadania: o mundo de hoje"
      ]
    },
    {
      "id": "9o-ano-historia-da-arte",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "História da Arte",
      "subjectSlug": "historia-da-arte",
      "pages": 66,
      "lessons": [
        "Arte contemporânea: a galeria virou obra",
        "Arte conceitual: quando a ideia vale mais",
        "Arte digital: pixel, tela e código",
        "Arte e política: quando a obra toma partido",
        "Curadoria e mercado de arte: quem escolhe, quem compra"
      ]
    },
    {
      "id": "9o-ano-lingua-inglesa",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Língua Inglesa",
      "subjectSlug": "lingua-inglesa",
      "pages": 49,
      "lessons": [
        "Fact or opinion? — fato e opinião no jornal",
        "Advertising tricks — como a propaganda convence",
        "If I could… — condicionais 1 e 2",
        "Should, must, might — conselho, obrigação e possibilidade",
        "English and the world — o inglês global"
      ]
    },
    {
      "id": "9o-ano-lingua-portuguesa",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Língua Portuguesa",
      "subjectSlug": "lingua-portuguesa",
      "pages": 56,
      "lessons": [
        "Redação: a dissertação argumentativa",
        "Análise de textos jornalísticos: fake news e checagem",
        "Literatura brasileira: ler Machado, ler o Brasil",
        "Revisão e reescrita: o texto melhora na segunda vez",
        "Interpretação avançada: ler nas entrelinhas",
        "Conto: ler um conto, mapear a estrutura e interpretar o desfecho",
        "Crônica: ler a crônica, achar o olhar do cronista",
        "Poema: ler poesia, ouvir o som e sentir o sentido",
        "Divulgação científica: ler ciência, separar fato de opinião",
        "Infográfico: ler dados em imagem e texto",
        "Charge: ler a charge, decodificar a crítica",
        "Propaganda: ler o anúncio, desmontar a persuasão",
        "Resenha crítica: ler uma resenha, avaliar a avaliação",
        "Manifesto: ler um manifesto, desmontar o apelo",
        "Ensaio: ler um ensaio, seguir o raciocínio",
        "Texto legal: ler a lei, entender o direito",
        "Variação linguística: o mesmo recado em registros diferentes",
        "Período composto: desmontar a frase longa",
        "Regência e concordância: caçar os desvios, entender a regra",
        "Colocação pronominal: o pronome no lugar certo",
        "Pontuação: a vírgula que muda o sentido",
        "Coesão: os fios que ligam o texto",
        "Carta argumentativa ao jornal: escrever para quem decide",
        "Debate regrado: defender e refutar com turnos de fala",
        "Manifesto: escrever, revisar e ler em voz alta para a turma",
        "Júri simulado: julgar um caso com base no ECA",
        "Resenha crítica: escrever sobre um livro ou filme que a turma conhece",
        "Seminário: apresentar uma pesquisa para a turma",
        "Conto de suspense: escrever um conto com final surpreendente",
        "Entrevista: planejar, conduzir e apresentar uma entrevista",
        "Crônica argumentativa: escrever sobre um fato do cotidiano",
        "Podcast de opinião: gravar um episódio argumentativo",
        "Carta de solicitação: pedir uma mudança na escola ou no bairro",
        "Apresentação de projeto: propor uma solução para um problema da comunidade",
        "Texto de campanha: criar uma campanha de conscientização para a escola",
        "Enquete e pesquisa de opinião: levantar dados e apresentar os resultados",
        "Dissertação argumentativa com dados de pesquisa: argumentar com fontes",
        "Leitura expressiva: ler em voz alta com voz, ritmo e pausa",
        "Petição online: escrever, revisar e coletar assinaturas",
        "Mostra final: apresentar os melhores textos e falas da turma"
      ]
    },
    {
      "id": "9o-ano-matematica",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Matemática",
      "subjectSlug": "matematica",
      "pages": 51,
      "lessons": [
        "Números reais: os irracionais e a reta que não cabe nos racionais",
        "Funções quadráticas: a parábola — quando o gráfico faz uma curva",
        "Geometria analítica básica: ponto médio e distância no plano cartesiano",
        "Estatística e probabilidade: eventos dependentes e independentes, e o gráfico que engana",
        "Matemática financeira: percentuais sucessivos, juros e o preço do parcelamento",
        "Potências com expoentes fracionários e negativos: a raiz vira potência",
        "Radicais: simplificar, somar e multiplicar raízes",
        "Racionalização de denominadores: tirar a raiz de baixo da fração",
        "Notação científica: números gigantes e minúsculos",
        "Problemas com números reais: estimar, ordenar e arredondar sem calculadora",
        "Função afim: a reta — lei de formação e taxa de variação",
        "O gráfico da função afim: coeficiente angular, coeficiente linear e o zero da função",
        "Razão entre grandezas de espécies diferentes: velocidade, densidade e preço por quilo",
        "Proporcionalidade direta e inversa: quando dobra, dobra — e quando dobra, cai pela metade",
        "Escalas e divisão em partes proporcionais: o mapa e a herança",
        "Produtos notáveis: o quadrado da soma, da diferença e o produto da soma pela diferença",
        "Fatoração: desfazer o produto notável e colocar o fator comum em evidência",
        "Equações do 2º grau incompletas: quando falta o termo, a fatoração resolve",
        "Equações do 2º grau completas: a fórmula de Bhaskara e o discriminante",
        "Problemas com equações do 2º grau: modelar, resolver e descartar a raiz que não serve",
        "Sistemas com equação do 2º grau: duas equações, dois pares ordenados",
        "Função quadrática: as raízes da equação moram no gráfico da parábola",
        "Retas paralelas cortadas por uma transversal: os ângulos que se repetem",
        "Teorema de Tales: o feixe de paralelas e a proporção que atravessa",
        "Semelhança de polígonos: ampliar e reduzir sem deformar",
        "Semelhança de triângulos: os três casos que bastam",
        "Relações métricas no triângulo retângulo: a altura que divide tudo",
        "Pitágoras aplicado: a escada, a rampa e a diagonal",
        "Circunferência: ângulo central, ângulo inscrito e o arco que eles veem",
        "Arcos e setores circulares: o pedaço da pizza e o comprimento do arco",
        "Polígonos regulares: construir com régua e compasso e escrever o passo a passo",
        "Vistas ortogonais e perspectiva: desenhar o sólido que eu vejo",
        "Volume de prismas: quantos cubinhos cabem na caixa?",
        "Volume do cilindro: a lata, o tubo e a piscina",
        "A esfera: o volume da bola e a área da sua superfície",
        "Medidas muito grandes e muito pequenas: anos-luz, vírus e gigabytes",
        "Tabela de dupla entrada: cruzar os dados e ler o que eles escondem",
        "Média, mediana e moda: quando cada uma conta a verdade",
        "Pesquisa amostral I: planejar — quem eu pergunto e por quê",
        "Pesquisa amostral II: executar, analisar e apresentar o relatório"
      ]
    },
    {
      "id": "9o-ano-projeto-de-vida",
      "level": "fii",
      "year": "9o",
      "yearLabel": "9º ano",
      "subject": "Projeto de Vida",
      "subjectSlug": "projeto-de-vida",
      "pages": 50,
      "lessons": [
        "Meu projeto de vida: o que eu quero, em uma página",
        "Ensino Médio e futuro: o que muda no Ensino Médio",
        "Profissões e mercado: o mercado de trabalho de verdade",
        "Sonhos e planos de ação: do sonho ao plano",
        "Despedida do Fundamental: o que eu levo daqui"
      ]
    }
  ]
};
