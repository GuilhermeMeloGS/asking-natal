// Interface do jogo de tabuleiro. Depende de: CATEGORIAS e CARDS (cards.js + lotes) e Motor (motor.js).
(() => {
  const $ = s => document.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const LETRAS = ["A", "B", "C", "D"];
  const PALETA = ["#e53935", "#1e88e5", "#43a047", "#fdd835", "#8e24aa", "#fb8c00", "#00acc1", "#ec407a", "#795548", "#9ccc65"];
  const PECAS = [
    { emoji: "🎅", nome: "Papai Noel" }, { emoji: "🤶", nome: "Mamãe Noel" }, { emoji: "🧝", nome: "Elfo" },
    { emoji: "🧝‍♀️", nome: "Elfa" }, { emoji: "🦌", nome: "Rena" }, { emoji: "⛄", nome: "Boneco de neve" },
    { emoji: "🎄", nome: "Pinheirinho" }, { emoji: "🎁", nome: "Presente" }, { emoji: "🔔", nome: "Sino" },
    { emoji: "⭐", nome: "Estrela" }, { emoji: "❄️", nome: "Floco de neve" }, { emoji: "🍪", nome: "Biscoito" },
    { emoji: "🥛", nome: "Leite" }, { emoji: "🧦", nome: "Meia" }, { emoji: "🕯️", nome: "Vela" },
    { emoji: "👼", nome: "Anjinho" }, { emoji: "🐧", nome: "Pinguim" }, { emoji: "🧸", nome: "Ursinho" },
    { emoji: "🧣", nome: "Cachecol" }, { emoji: "🍭", nome: "Pirulito" }
  ];
  const EMOJI_TEMA = { entretenimento: "🎬", historia: "🏛️", natal: "🎄", ciencias: "🔬", esportes: "⚽", geografia: "🌍" };
  let jogo = null, config = null, visual = [], ocupado = false, ui = novoUi(), logMsgs = [], tab = null;

  function novoUi() { return { rolando: false, escolhida: null, revelada: false, respondido: false, mensagem: null }; }

  // Cria elementos sem innerHTML: strings viram nós de texto (sem risco de injeção)
  function el(tag, props = {}, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "vars") for (const [nome, valor] of Object.entries(v)) e.style.setProperty(nome, valor);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, "");
      else e.setAttribute(k, v);
    }
    for (const f of filhos.flat()) if (f != null && f !== false) e.append(f);
    return e;
  }

  const corValida = c => /^#[0-9a-fA-F]{6}$/.test(c);
  const jogadorAtual = () => jogo.jogadores[jogo.vez];

  /* ---------- Configuração ---------- */
  function montarConfig() {
    const lista = $("#lista-jogadores");
    const anteriores = [...lista.querySelectorAll(".jogador-config")].map(l => ({
      nome: l.querySelector(".nome").value, cor: l.querySelector(".cor").value, peca: l.dataset.peca
    }));
    const qtd = parseInt($("#qtd").value, 10);
    lista.replaceChildren();
    const usadas = new Set();
    for (let i = 0; i < qtd; i++) {
      const ant = anteriores[i] || (config && config[i]);
      let peca = ant && ant.peca;
      if (!PECAS.some(p => p.emoji === peca) || usadas.has(peca)) peca = PECAS.find(p => !usadas.has(p.emoji)).emoji;
      usadas.add(peca);
      lista.append(el("div", { class: "jogador-config", "data-peca": peca },
        el("span", { class: "num" }, String(i + 1)),
        el("button", { type: "button", class: "btn-peca", title: "Escolher o bonequinho", "aria-label": `Bonequinho do jogador ${i + 1}`, onclick: e => abrirSeletor(e.currentTarget.parentElement) }, peca),
        el("input", { type: "text", class: "nome", maxlength: "20", value: ant ? ant.nome : `Jogador ${i + 1}`, "aria-label": `Nome do jogador ${i + 1}` }),
        el("input", { type: "color", class: "cor", value: ant ? ant.cor : PALETA[i], "aria-label": `Cor do jogador ${i + 1}` })
      ));
    }
  }

  function lerConfig() {
    const linhas = [...document.querySelectorAll(".jogador-config")];
    const jogadores = linhas.map(l => ({ nome: l.querySelector(".nome").value.trim().replace(/\s+/g, " "), cor: l.querySelector(".cor").value.toLowerCase(), peca: l.dataset.peca }));
    if (jogadores.some(j => !j.nome)) return { erro: "Todos os jogadores precisam de um nome." };
    if (jogadores.some(j => !corValida(j.cor))) return { erro: "Cor inválida." };
    if (new Set(jogadores.map(j => j.nome.toLowerCase())).size !== jogadores.length) return { erro: "Os nomes precisam ser diferentes." };
    if (new Set(jogadores.map(j => j.cor)).size !== jogadores.length) return { erro: "Cada jogador precisa de uma cor diferente." };
    if (jogadores.some(j => !PECAS.some(p => p.emoji === j.peca)) || new Set(jogadores.map(j => j.peca)).size !== jogadores.length)
      return { erro: "Cada jogador precisa de um bonequinho diferente." };
    return { jogadores };
  }

  /* ---------- Seletor de bonequinho ---------- */
  function abrirSeletor(linha) {
    const outras = new Set([...document.querySelectorAll(".jogador-config")].filter(l => l !== linha).map(l => l.dataset.peca));
    $("#grade-pecas").replaceChildren(...PECAS.map(p => el("button", {
      type: "button", class: p.emoji === linha.dataset.peca ? "atual" : "", disabled: outras.has(p.emoji), title: p.nome,
      onclick: () => {
        linha.setAttribute("data-peca", p.emoji);
        linha.querySelector(".btn-peca").textContent = p.emoji;
        $("#seletor-peca").hidden = true;
      }
    }, el("span", { class: "emoji" }, p.emoji), p.nome)));
    $("#seletor-peca").hidden = false;
    const atual = $("#grade-pecas .atual");
    if (atual) atual.focus();
  }

  /* ---------- Início / fim ---------- */
  function mostrarTela(qual) {
    $("#tela-config").hidden = qual !== "config";
    $("#tela-jogo").hidden = qual !== "jogo";
  }

  function iniciar(jogadores) {
    config = jogadores;
    jogo = Motor.novoJogo(jogadores, CARDS);
    visual = jogadores.map(() => 0);
    ui = novoUi();
    ocupado = false;
    logMsgs = [];
    $("#vitoria").hidden = true;
    mostrarTela("jogo");
    tab = Tabuleiro.criar($("#tabuleiro"), jogo.jogadores);
    addLog();
    renderTudo();
  }

  function renderFichas() { tab.atualizar(visual, jogo.vez); }

  /* ---------- Placar, log e painel ---------- */
  function renderPlacar() {
    const p = $("#placar");
    p.replaceChildren(el("h3", { style: "margin:0 0 8px;font-size:14px;opacity:.8" }, "Jogadores"));
    jogo.jogadores.forEach((j, i) => {
      const estados = (j.pular ? " 😴" : "") + (j.escolha === "self" ? " 🎯" : "") + (j.escolha === "rival" ? " 🎭" : "");
      p.append(el("div", { class: `jogador-placar${i === jogo.vez ? " atual" : ""}` },
        el("span", { class: "ficha", vars: { "--cor": j.cor } }, j.peca),
        el("span", { class: "nome" }, j.nome),
        el("span", { class: "info" }, `casa ${j.pos} · 🔁 ${j.rerolls}${estados}`)));
    });
  }

  // Histórico: só mostra se o jogador errou ou avançou (e quanto)
  function addLog(item) {
    if (item) { logMsgs.unshift(item); logMsgs = logMsgs.slice(0, 40); }
    const badge = m => {
      if (!m.ok) return el("span", { class: "badge errou" }, "❌ errou");
      if (m.delta > 0) return el("span", { class: "badge ganhou" }, `▲ avançou ${m.delta} casa${m.delta > 1 ? "s" : ""}`);
      if (m.delta < 0) return el("span", { class: "badge neutro" }, `▼ recuou ${-m.delta} casa${m.delta < -1 ? "s" : ""}`);
      return el("span", { class: "badge neutro" }, "ficou na mesma casa");
    };
    const itens = logMsgs.length
      ? logMsgs.map(m => el("li", { vars: { "--cor": m.cor } }, el("span", { class: "quem" }, m.nome), badge(m)))
      : [el("li", { class: "vazio" }, "Nenhuma jogada ainda.")];
    $("#log").replaceChildren(el("h3", {}, "Histórico"), el("ul", { class: "historico" }, itens));
  }

  const temaBtn = (tema, onclick) => el("button", {
    class: "btn-tema", vars: { "--cor": CATEGORIAS[tema].cor, "--txt": CATEGORIAS[tema].texto }, onclick
  }, `${EMOJI_TEMA[tema]} ${CATEGORIAS[tema].nome}`);

  function dadoPassosEl(valor, id) {
    return el("div", { class: "bloco-dado" }, el("div", { class: "dado passos", id }, String(valor)), "Casas");
  }
  function dadoTemaEl(tema, id) {
    const cat = CATEGORIAS[tema];
    return el("div", { class: "bloco-dado" },
      el("div", { class: "dado tema", id, vars: { "--cor": cat.cor, "--txt": cat.texto } }, EMOJI_TEMA[tema], el("small", {}, cat.nome)), "Tema");
  }
  function pintarDadoTema(d, tema) {
    const cat = CATEGORIAS[tema];
    d.style.setProperty("--cor", cat.cor); d.style.setProperty("--txt", cat.texto);
    d.replaceChildren(EMOJI_TEMA[tema], el("small", {}, cat.nome));
  }

  function blocoPergunta() {
    const q = jogo.turno.pergunta;
    const cat = CATEGORIAS[q.cat];
    const card = el("div", { class: "pergunta-card", vars: { "--cor": cat.cor, "--txt": cat.texto } },
      el("div", { class: "pergunta-topo" }, `${EMOJI_TEMA[q.cat]} ${cat.nome}`),
      el("p", { class: "pergunta-texto" }, q.pergunta));
    if (q.opcoes) {
      card.append(el("ul", { class: "opcoes" }, q.opcoes.map((op, i) => {
        let cls = "";
        if (ui.respondido) cls = i === q.resposta ? "certa" : i === ui.escolhida ? "errada" : "";
        return el("li", {}, el("button", { class: cls, disabled: ui.respondido || ocupado, onclick: () => aoResponderOpcao(i) },
          el("b", {}, `${LETRAS[i]})`), op));
      })));
    } else {
      const livre = el("div", { class: "livre" });
      if (!ui.revelada) {
        livre.append(el("p", { class: "dica" }, "Responda em voz alta e depois confira a resposta."),
          el("button", { class: "btn-sec", onclick: aoMostrarResposta }, "👀 Mostrar resposta"));
      } else {
        livre.append(el("div", { class: "resposta-livre" }, `Resposta: ${q.resposta}`));
        if (!ui.respondido)
          livre.append(el("div", { class: "duas" },
            el("button", { class: "btn-acertou", onclick: () => aplicarResposta(true) }, "✅ Acertou"),
            el("button", { class: "btn-errou", onclick: () => aplicarResposta(false) }, "❌ Errou")));
      }
      card.append(livre);
    }
    return card;
  }

  function renderPainel() {
    const p = $("#painel-turno");
    p.replaceChildren();
    if (!jogo || jogo.fase === "fim_jogo" && !ui.mensagem) return;
    const j = jogadorAtual(), t = jogo.turno;
    p.append(el("h2", { class: "vez" }, el("span", { class: "ficha", vars: { "--cor": j.cor } }, j.peca), `Vez de ${j.nome}`),
      el("div", { class: "status" }, `Casa ${j.pos} · 🔁 ${j.rerolls} reroll(s)`));

    if (jogo.fase === "escolher_tema") {
      const escolhedor = jogo.jogadores[t.escolhedor];
      p.append(el("p", {}, t.escolhedor === jogo.vez
        ? `🎯 ${j.nome}, escolha o tema da sua pergunta:`
        : `🎭 ${escolhedor.nome} escolhe o tema de ${j.nome}:`),
        el("div", { class: "grade-temas" }, Motor.TEMAS.map(tema => temaBtn(tema, () => aoEscolherTema(tema)))));
      return;
    }

    if (jogo.fase === "rolar") {
      if (t.temaFixo) p.append(el("p", {}, `Tema escolhido: ${EMOJI_TEMA[t.tema]} ${CATEGORIAS[t.tema].nome}`));
      if (ui.rolando) {
        p.append(el("div", { class: "dados" }, dadoPassosEl("?", "dado-passos"), t.temaFixo ? null : dadoTemaEl("natal", "dado-tema")));
      } else {
        p.append(el("button", { class: "btn-grande", style: "width:100%", disabled: ocupado, onclick: aoRolar },
          t.temaFixo ? "🎲 Rolar o dado de casas" : "🎲 Rolar os dados"));
      }
      return;
    }

    // fases "pergunta" e "fim_vez": mostra dados e pergunta
    p.append(el("div", { class: "dados" }, dadoPassosEl(t.passos, "dado-passos"),
      t.temaFixo ? el("div", { class: "bloco-dado" }, el("div", { class: "dado tema", vars: { "--cor": CATEGORIAS[t.tema].cor, "--txt": CATEGORIAS[t.tema].texto } },
        EMOJI_TEMA[t.tema], el("small", {}, CATEGORIAS[t.tema].nome)), "Tema escolhido") : dadoTemaEl(t.tema, "dado-tema")));

    if (jogo.fase === "pergunta" && !ui.respondido) {
      const sem = j.rerolls < 1 || ocupado;
      p.append(el("div", { class: "linha-reroll" }, `Usar 1 reroll (você tem ${j.rerolls}):`,
        el("button", { disabled: sem, onclick: () => aoReroll("passos") }, "🎲 Dado de casas"),
        el("button", { disabled: sem || t.temaFixo, title: t.temaFixo ? "O tema foi escolhido" : "", onclick: () => aoReroll("tema") }, "🎯 Dado de tema"),
        el("button", { disabled: sem, onclick: () => aoReroll("carta") }, "🃏 Trocar carta")));
    }
    p.append(blocoPergunta());

    if (ui.mensagem) p.append(el("div", { class: `mensagem ${ui.mensagem.ok ? "ok" : "ruim"}` }, ui.mensagem.texto));
    if (jogo.fase === "fim_vez")
      p.append(el("button", { class: "btn-proximo", disabled: ocupado, onclick: aoProximaVez }, "Próximo jogador ▶"));
  }

  function renderTudo() { renderFichas(); renderPlacar(); renderPainel(); }

  /* ---------- Ações ---------- */
  function aoEscolherTema(tema) {
    if (ocupado) return;
    Motor.escolherTema(jogo, tema);
    renderTudo();
  }

  async function aoRolar() {
    if (ocupado) return;
    ocupado = true;
    ui.rolando = true;
    renderPainel();
    const dp = $("#dado-passos"), dt = $("#dado-tema");
    for (let i = 0; i < 11; i++) {
      dp.textContent = String(Motor.FACES_PASSOS[Math.floor(Math.random() * Motor.FACES_PASSOS.length)]);
      if (dt) pintarDadoTema(dt, Motor.TEMAS[Math.floor(Math.random() * Motor.TEMAS.length)]);
      await sleep(80);
    }
    Motor.rolar(jogo);
    ui.rolando = false;
    ocupado = false;
    renderPainel();
  }

  function aoReroll(alvo) {
    if (ocupado || ui.respondido) return;
    Motor.usarReroll(jogo, alvo);
    renderTudo();
  }

  function aoMostrarResposta() { ui.revelada = true; renderPainel(); }

  function aoResponderOpcao(i) {
    if (ocupado || ui.respondido) return;
    ui.escolhida = i;
    aplicarResposta(i === jogo.turno.pergunta.resposta);
  }

  async function animarPassos(i, de, para) {
    const dir = Math.sign(para - de);
    for (let p = de + dir; dir !== 0 && (dir > 0 ? p <= para : p >= para); p += dir) {
      visual[i] = p; renderFichas(); await sleep(230);
    }
  }

  function descrever(res, nome, passos) {
    if (!res.correta) return { ok: false, texto: `❌ ${nome} errou e fica na casa ${res.de}.` };
    let m = `✅ ${nome} acertou e andou ${res.para - res.de} casa(s) até a casa ${res.para}.`;
    const proximo = jogo.jogadores[(jogo.vez + 1) % jogo.jogadores.length].nome;
    switch (res.tipoCasa) {
      case "descanso": m += " 😴 Casa de descanso: perde a próxima vez."; break;
      case "reroll": m += " 🔁 Ganhou 1 reroll!"; break;
      case "escolha": m += " 🎯 Na próxima vez, escolhe o tema."; break;
      case "rival": m += ` 🎭 Na próxima vez, ${proximo} escolhe o tema.`; break;
      case "avanca1": case "avanca2": m += ` ⏩ Avançou mais ${res.efeito.para - res.efeito.de} e vai para a casa ${res.efeito.para}.`; break;
      case "volta1": case "volta2": m += ` ⏪ Voltou ${res.efeito.de - res.efeito.para} e vai para a casa ${res.efeito.para}.`; break;
      case "final": m += " 🏁 Chegou ao fim!"; break;
    }
    if (res.efeito && res.efeito.para >= Motor.TOTAL) m += " 🏁 Chegou ao fim!";
    return { ok: true, texto: m };
  }

  async function aplicarResposta(correta) {
    if (ocupado || ui.respondido) return;
    ocupado = true;
    ui.respondido = true;
    ui.revelada = true;
    const i = jogo.vez;
    const res = Motor.responder(jogo, correta);
    ui.mensagem = descrever(res, jogo.jogadores[i].nome, jogo.turno.passos);
    // histórico: só errou/avançou e quanto (avanço líquido, incluindo efeito da casa)
    const posFinal = res.efeito ? res.efeito.para : res.para;
    addLog({ nome: jogo.jogadores[i].nome, cor: jogo.jogadores[i].cor, ok: res.correta, delta: Math.min(posFinal, Motor.TOTAL) - res.de });
    renderPainel();
    await animarPassos(i, res.de, res.para);
    if (res.efeito) { await sleep(350); await animarPassos(i, res.efeito.de, res.efeito.para); }
    ocupado = false;
    renderTudo();
    if (jogo.fase === "fim_jogo") {
      $("#texto-vitoria").textContent = `🏆 ${jogo.jogadores[jogo.vencedor].nome} chegou à casa ${Motor.TOTAL} e venceu!`;
      $("#vitoria").hidden = false;
    }
  }

  function aoProximaVez() {
    if (ocupado) return;
    Motor.proximaVez(jogo);
    ui = novoUi();
    renderTudo();
  }

  /* ---------- Eventos ---------- */
  $("#qtd").addEventListener("change", montarConfig);
  $("#comecar").addEventListener("click", () => {
    const r = lerConfig();
    $("#erro-config").textContent = r.erro || "";
    if (!r.erro) iniciar(r.jogadores);
  });
  $("#novo-jogo").addEventListener("click", () => {
    if (window.confirm("Abandonar a partida atual e configurar um novo jogo?")) mostrarTela("config");
  });
  $("#fechar-peca").addEventListener("click", () => { $("#seletor-peca").hidden = true; });
  $("#seletor-peca").addEventListener("click", e => { if (e.target.id === "seletor-peca") $("#seletor-peca").hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("#seletor-peca").hidden = true; });
  $("#jogar-de-novo").addEventListener("click", () => iniciar(config));
  $("#reconfigurar").addEventListener("click", () => { $("#vitoria").hidden = true; mostrarTela("config"); });

  montarConfig();
})();
