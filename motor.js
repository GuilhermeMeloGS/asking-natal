// Motor do jogo (sem DOM): regras, tabuleiro, dados, baralho e turnos.
// Funciona no navegador (global `Motor`) e no Node (module.exports), para poder ser testado.
const Motor = (() => {
  const TOTAL = 50;                              // casa final
  const FACES_PASSOS = [1, 1, 2, 2, 3, 4];       // dado de casas: 2 lados "1", 2 lados "2", 1 lado "3", 1 lado "4"
  const TEMAS = ["entretenimento", "historia", "natal", "ciencias", "esportes", "geografia"]; // 1 face por tema
  const MIN_JOGADORES = 2, MAX_JOGADORES = 10;

  // Casas 1..49 com efeito (as demais são normais; a 50 é a final)
  const LAYOUT = {
    3: "reroll", 5: "avanca1", 7: "escolha", 9: "volta1", 10: "rival",
    12: "avanca2", 14: "reroll", 15: "escolha", 17: "volta1", 19: "descanso", 20: "avanca1",
    22: "rival", 24: "volta2", 26: "escolha", 27: "avanca1", 29: "reroll",
    31: "volta1", 33: "avanca2", 34: "rival", 36: "descanso", 38: "escolha", 39: "avanca1",
    41: "volta2", 43: "reroll"
  };

  const tipoCasa = n => (n >= TOTAL ? "final" : LAYOUT[n] || "normal");
  const sortear = (rng, arr) => arr[Math.floor(rng() * arr.length)];

  function embaralhar(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Baralho por tema: cada pergunta sai uma vez antes de qualquer repetição.
  // As alternativas são embaralhadas a cada compra (a posição da correta varia).
  function criarBaralho(cards, rng) {
    const todas = Object.fromEntries(TEMAS.map(t => [t, []]));
    for (const c of cards) for (const p of c.perguntas) todas[p.cat].push({ cardId: c.id, p });
    const filas = {};
    function comprar(tema) {
      if (!filas[tema] || !filas[tema].length) filas[tema] = embaralhar(todas[tema], rng);
      const { cardId, p } = filas[tema].pop();
      if (!p.opcoes) return { cat: p.cat, cardId, pergunta: p.pergunta, opcoes: null, resposta: p.resposta };
      const ordem = embaralhar([0, 1, 2, 3], rng);
      return {
        cat: p.cat, cardId, pergunta: p.pergunta,
        opcoes: ordem.map(i => p.opcoes[i]),
        resposta: ordem.indexOf(p.resposta)
      };
    }
    return { comprar, total: tema => todas[tema].length };
  }

  function novoJogo(jogadores, cards, rng = Math.random) {
    if (!Array.isArray(jogadores) || jogadores.length < MIN_JOGADORES || jogadores.length > MAX_JOGADORES)
      throw new Error(`O jogo precisa de ${MIN_JOGADORES} a ${MAX_JOGADORES} jogadores`);
    const pecas = jogadores.map(j => j.peca).filter(Boolean);
    if (new Set(pecas).size !== pecas.length) throw new Error("Cada jogador precisa de um bonequinho diferente");
    const estado = {
      jogadores: jogadores.map(j => ({ nome: j.nome, cor: j.cor, peca: j.peca || "", pos: 0, rerolls: 1, pular: false, escolha: null })),
      vez: 0, fase: "rolar", turno: null, vencedor: null, turnos: 1, rng,
      baralho: criarBaralho(cards, rng)
    };
    prepararVez(estado);
    return estado;
  }

  // Início da vez do jogador atual: define se o tema é sorteado ou escolhido (por ele ou pelo rival)
  function prepararVez(estado) {
    const n = estado.jogadores.length;
    const j = estado.jogadores[estado.vez];
    estado.turno = { passos: null, tema: null, temaFixo: false, pergunta: null, escolhedor: null };
    if (j.escolha === "self") { estado.fase = "escolher_tema"; estado.turno.escolhedor = estado.vez; }
    else if (j.escolha === "rival") { estado.fase = "escolher_tema"; estado.turno.escolhedor = (estado.vez + 1) % n; }
    else estado.fase = "rolar";
  }

  function exigirFase(estado, fase) {
    if (estado.fase !== fase) throw new Error(`Ação inválida na fase "${estado.fase}" (esperado "${fase}")`);
  }

  function escolherTema(estado, tema) {
    exigirFase(estado, "escolher_tema");
    if (!TEMAS.includes(tema)) throw new Error("Tema inválido");
    estado.turno.tema = tema;
    estado.turno.temaFixo = true;
    estado.jogadores[estado.vez].escolha = null;
    estado.fase = "rolar";
  }

  // Rola o dado de casas e, se o tema não foi escolhido, o dado de temas; sorteia a pergunta.
  function rolar(estado) {
    exigirFase(estado, "rolar");
    const t = estado.turno;
    t.passos = sortear(estado.rng, FACES_PASSOS);
    if (!t.temaFixo) t.tema = sortear(estado.rng, TEMAS);
    t.pergunta = estado.baralho.comprar(t.tema);
    estado.fase = "pergunta";
    return t;
  }

  // Reroll (cada jogador começa com 1; cada casa de reroll dá +1). alvo: "passos" | "tema" | "carta"
  function usarReroll(estado, alvo) {
    exigirFase(estado, "pergunta");
    const j = estado.jogadores[estado.vez];
    const t = estado.turno;
    if (j.rerolls < 1) throw new Error("Sem rerolls");
    if (alvo === "passos") t.passos = sortear(estado.rng, FACES_PASSOS);
    else if (alvo === "tema") {
      if (t.temaFixo) throw new Error("O tema foi escolhido e não pode ser rolado de novo");
      t.tema = sortear(estado.rng, TEMAS);
      t.pergunta = estado.baralho.comprar(t.tema);
    } else if (alvo === "carta") t.pergunta = estado.baralho.comprar(t.tema);
    else throw new Error("Alvo de reroll inválido");
    j.rerolls--;
    return t;
  }

  // Resolve a resposta. Acertou: anda `passos` casas e aplica o efeito da casa onde caiu.
  // Errou: fica parado. Efeitos de avançar/voltar não disparam a casa seguinte.
  function responder(estado, correta) {
    exigirFase(estado, "pergunta");
    const j = estado.jogadores[estado.vez];
    const res = { correta: !!correta, de: j.pos, para: j.pos, tipoCasa: null, efeito: null };
    if (correta) {
      j.pos = Math.min(TOTAL, j.pos + estado.turno.passos);
      res.para = j.pos;
      res.tipoCasa = tipoCasa(j.pos);
      switch (res.tipoCasa) {
        case "avanca1": case "avanca2": case "volta1": case "volta2": {
          const delta = { avanca1: 1, avanca2: 2, volta1: -1, volta2: -2 }[res.tipoCasa];
          const novo = Math.max(0, Math.min(TOTAL, j.pos + delta));
          res.efeito = { tipo: res.tipoCasa, de: j.pos, para: novo };
          j.pos = novo;
          break;
        }
        case "descanso": j.pular = true; break;
        case "reroll": j.rerolls++; break;
        case "escolha": j.escolha = "self"; break;
        case "rival": j.escolha = "rival"; break;
      }
    }
    if (j.pos >= TOTAL) { estado.vencedor = estado.vez; estado.fase = "fim_jogo"; }
    else estado.fase = "fim_vez";
    return res;
  }

  // Passa a vez. Quem está "descansando" perde a vez uma única vez. Retorna os avisos de vezes puladas.
  function proximaVez(estado) {
    exigirFase(estado, "fim_vez");
    const n = estado.jogadores.length;
    const avisos = [];
    for (let i = 0; i < n + 1; i++) {
      estado.vez = (estado.vez + 1) % n;
      const j = estado.jogadores[estado.vez];
      if (j.pular) { j.pular = false; avisos.push({ tipo: "descanso", jogador: estado.vez }); continue; }
      break;
    }
    estado.turnos++;
    prepararVez(estado);
    return avisos;
  }

  const api = {
    TOTAL, FACES_PASSOS, TEMAS, LAYOUT, MIN_JOGADORES, MAX_JOGADORES,
    tipoCasa, embaralhar, criarBaralho, novoJogo, escolherTema, rolar, usarReroll, responder, proximaVez
  };
  return api;
})();

if (typeof module !== "undefined" && module.exports) module.exports = Motor;
