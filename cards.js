// Categorias na ordem fixa das faixas de cada carta (estilo jogo Master)
const CATEGORIAS = {
  entretenimento: { nome: "Entretenimento",      cor: "#e91e8c", texto: "#fff" },
  historia:       { nome: "História",            cor: "#f57c00", texto: "#fff" },
  natal:          { nome: "Natal",               cor: "#d32f2f", texto: "#fff" },
  ciencias:       { nome: "Ciências",            cor: "#2e9e44", texto: "#fff" },
  esportes:       { nome: "Esportes",            cor: "#1e88e5", texto: "#fff" },
  geografia:      { nome: "Geografia e Viagens", cor: "#f2c200", texto: "#222" }
};

// q(categoria, pergunta, resposta, opcoes?)
// Com opções: "resposta" é o índice da opção correta. Sem opções: "resposta" é o texto.
const q = (cat, pergunta, resposta, opcoes) => ({ cat, pergunta, resposta, opcoes });

// Cada carta: 6 perguntas, uma de cada tópico, na ordem de CATEGORIAS
const CARDS = [
  { id: 1, perguntas: [
    q("entretenimento", "Em Dragon Ball, qual é o planeta natal de Goku?", 1, ["Namekusei", "Planeta Vegeta", "Terra", "Yardrat"]),
    q("historia", "Em que ano o Brasil proclamou sua independência?", 2, ["1500", "1808", "1822", "1889"]),
    q("natal", "Quantas renas puxam o trenó do Papai Noel, sem contar Rudolph?", 1, ["6", "8", "9", "12"]),
    q("ciencias", "Qual é o símbolo químico do ouro?", 1, ["Ag", "Au", "Or", "Fe"]),
    q("esportes", "Qual seleção venceu a Copa do Mundo masculina de 2022?", 1, ["França", "Argentina", "Brasil", "Croácia"]),
    q("geografia", "Qual é a capital da Austrália?", "Camberra (Canberra)")
  ]},
  { id: 2, perguntas: [
    q("entretenimento", "Qual banda lançou o álbum “The Dark Side of the Moon”?", 2, ["Led Zeppelin", "The Beatles", "Pink Floyd", "Queen"]),
    q("historia", "Qual civilização construiu Machu Picchu?", 2, ["Maia", "Asteca", "Inca", "Olmeca"]),
    q("natal", "De qual país é originário o panetone?", 0, ["Itália", "França", "Portugal", "Alemanha"]),
    q("ciencias", "Qual organela é a principal responsável pela respiração celular?", 2, ["Ribossomo", "Lisossomo", "Mitocôndria", "Complexo de Golgi"]),
    q("esportes", "Quantos jogadores de cada time ficam em quadra ao mesmo tempo no basquete?", "5 jogadores"),
    q("geografia", "Qual é o maior oceano do planeta?", 3, ["Atlântico", "Índico", "Ártico", "Pacífico"])
  ]},
  { id: 3, perguntas: [
    q("entretenimento", "Qual anime tem como protagonista Monkey D. Luffy?", 2, ["Naruto", "Bleach", "One Piece", "Fairy Tail"]),
    q("historia", "Quem foi o primeiro presidente do Brasil?", 1, ["Getúlio Vargas", "Deodoro da Fonseca", "Floriano Peixoto", "Dom Pedro II"]),
    q("natal", "Em que data se celebra o Natal?", "25 de dezembro"),
    q("ciencias", "Qual é o planeta do Sistema Solar mais próximo do Sol?", 0, ["Mercúrio", "Vênus", "Marte", "Terra"]),
    q("esportes", "Quantas Copas do Mundo masculinas o Brasil já ganhou?", 1, ["4", "5", "6", "3"]),
    q("geografia", "Qual é o maior país do mundo em área?", 2, ["Canadá", "China", "Rússia", "Estados Unidos"])
  ]},
  { id: 4, perguntas: [
    q("entretenimento", "Qual estúdio de animação criou “A Viagem de Chihiro”?", "Studio Ghibli"),
    q("historia", "Em que ano começou a Segunda Guerra Mundial?", 1, ["1914", "1939", "1941", "1945"]),
    q("natal", "Qual personagem de Charles Dickens é um avarento que muda de atitude no Natal?", 1, ["Oliver Twist", "Ebenezer Scrooge", "David Copperfield", "Fagin"]),
    q("ciencias", "Qual é o resultado de 15 × 15?", "225"),
    q("esportes", "Quem é conhecido como o “Rei do Futebol”?", 1, ["Maradona", "Pelé", "Zico", "Ronaldo"]),
    q("geografia", "Qual rio atravessa a cidade de Paris?", 2, ["Tâmisa", "Reno", "Sena", "Danúbio"])
  ]},
  { id: 5, perguntas: [
    q("entretenimento", "Em Star Wars, quem revela ser o pai de Luke Skywalker?", 2, ["Obi-Wan Kenobi", "Yoda", "Darth Vader", "Han Solo"]),
    q("historia", "Qual civilização antiga construiu as pirâmides de Gizé?", "Egípcia"),
    q("natal", "Em qual país fica a Vila do Papai Noel, em Rovaniemi?", 1, ["Noruega", "Finlândia", "Islândia", "Suécia"]),
    q("ciencias", "Qual é a fórmula química da água?", 1, ["CO₂", "H₂O", "O₂", "NaCl"]),
    q("esportes", "Em qual esporte se disputa o torneio de Wimbledon?", "Tênis"),
    q("geografia", "Qual é a capital do Canadá?", 1, ["Toronto", "Ottawa", "Vancouver", "Montreal"])
  ]},
  { id: 6, perguntas: [
    q("entretenimento", "Em qual série da Netflix aparece a personagem Eleven?", 1, ["Dark", "Stranger Things", "Wednesday", "The Witcher"]),
    q("historia", "Quem comandou a esquadra que chegou ao Brasil em 1500?", "Pedro Álvares Cabral"),
    q("natal", "Quais foram os presentes dos Reis Magos a Jesus, segundo a tradição?", 1, ["Ouro, prata e bronze", "Ouro, incenso e mirra", "Trigo, vinho e mel", "Ouro, pérolas e seda"]),
    q("ciencias", "Qual é a unidade de força no Sistema Internacional?", 2, ["Joule", "Watt", "Newton", "Pascal"]),
    q("esportes", "Em qual cidade ocorreram os Jogos Olímpicos de 2016?", "Rio de Janeiro"),
    q("geografia", "Qual é a montanha mais alta do mundo acima do nível do mar?", 1, ["K2", "Monte Everest", "Kilimanjaro", "Aconcágua"])
  ]},
  { id: 7, perguntas: [
    q("entretenimento", "Qual cantor é conhecido como o “Rei do Pop”?", "Michael Jackson"),
    q("historia", "Qual muro, derrubado em 1989, dividia uma cidade alemã?", 0, ["Muro de Berlim", "Muralha da China", "Muro de Adriano", "Muro das Lamentações"]),
    q("natal", "Qual é o título original, em alemão, da canção “Noite Feliz”?", 0, ["Stille Nacht", "Jingle Bells", "O Tannenbaum", "White Christmas"]),
    q("ciencias", "Quantos ossos tem o corpo humano adulto?", 1, ["186", "206", "226", "256"]),
    q("esportes", "Quantos jogadores de cada time ficam em quadra no vôlei?", "6 jogadores"),
    q("geografia", "Qual é o menor país do mundo em área?", 1, ["Mônaco", "Vaticano", "San Marino", "Malta"])
  ]},
  { id: 8, perguntas: [
    q("entretenimento", "Qual é o nome verdadeiro do Homem de Ferro, nos filmes da Marvel?", 1, ["Bruce Wayne", "Tony Stark", "Steve Rogers", "Peter Parker"]),
    q("historia", "Qual imperador francês foi derrotado na Batalha de Waterloo?", "Napoleão Bonaparte"),
    q("natal", "Qual cidade é associada ao nascimento de Jesus, segundo a Bíblia?", 2, ["Jerusalém", "Nazaré", "Belém", "Roma"]),
    q("ciencias", "Qual gás as plantas absorvem durante a fotossíntese?", "Gás carbônico (CO₂)"),
    q("esportes", "Qual piloto brasileiro, tricampeão de Fórmula 1, morreu em 1994?", 1, ["Nelson Piquet", "Ayrton Senna", "Emerson Fittipaldi", "Rubens Barrichello"]),
    q("geografia", "Qual país tem o formato de uma bota no mapa?", "Itália")
  ]},
  { id: 9, perguntas: [
    q("entretenimento", "Qual banda britânica foi formada por John, Paul, George e Ringo?", "The Beatles"),
    q("historia", "Qual era o sistema de escrita dos antigos egípcios?", 1, ["Cuneiforme", "Hieróglifos", "Rúnico", "Latino"]),
    q("natal", "Qual santo inspirou a figura do Papai Noel?", 1, ["São Francisco", "São Nicolau", "São Jorge", "São Pedro"]),
    q("ciencias", "Qual é o elemento químico mais abundante do universo?", 2, ["Oxigênio", "Hélio", "Hidrogênio", "Carbono"]),
    q("esportes", "Qual país é o berço do judô?", "Japão"),
    q("geografia", "Qual é o maior deserto quente do mundo?", 1, ["Gobi", "Saara", "Kalahari", "Atacama"])
  ]},
  { id: 10, perguntas: [
    q("entretenimento", "Qual animação da Disney tem a música “Let It Go”?", "Frozen"),
    q("historia", "Quem liderou a expedição que chegou à América em 1492?", 1, ["Vasco da Gama", "Cristóvão Colombo", "Pedro Álvares Cabral", "Marco Polo"]),
    q("natal", "Em que ano foi lançado o filme “Esqueceram de Mim”?", 1, ["1985", "1990", "1995", "2000"]),
    q("ciencias", "Qual é a velocidade aproximada da luz no vácuo?", 2, ["30.000 km/s", "150.000 km/s", "300.000 km/s", "1.000.000 km/s"]),
    q("esportes", "Qual país sediou a primeira Copa do Mundo de futebol, em 1930?", "Uruguai"),
    q("geografia", "Qual país tem mais fusos horários, contando seus territórios ultramarinos?", 2, ["Rússia", "Estados Unidos", "França", "China"])
  ]}
];
