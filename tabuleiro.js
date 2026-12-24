// Tabuleiro em SVG: trilha de neve sinuosa com decoração natalina.
// Depende de Motor (tipoCasa, TOTAL). Expõe Tabuleiro.criar(container, jogadores).
const Tabuleiro = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const W = 1000, H = 800;
  const XL = 120, XR = 880, Y0 = 700, DY = 150, R = DY / 2, LINHAS = 5;
  const L = XR - XL;
  const COMPRIMENTO = LINHAS * L + (LINHAS - 1) * Math.PI * R;

  const CASAS = {
    descanso: { icone: "😴", cor: "#9fb4c7", titulo: "Descanso: perde a próxima vez" },
    avanca1:  { icone: "⏩", cor: "#43a047", sufixo: "+1", titulo: "Avance 1 casa" },
    avanca2:  { icone: "⏭️", cor: "#2e7d32", sufixo: "+2", titulo: "Avance 2 casas" },
    volta1:   { icone: "⏪", cor: "#e65100", sufixo: "−1", titulo: "Volte 1 casa" },
    volta2:   { icone: "⏮️", cor: "#bf360c", sufixo: "−2", titulo: "Volte 2 casas" },
    escolha:  { icone: "🎯", cor: "#f9a825", titulo: "Escolha o tema na próxima vez" },
    rival:    { icone: "🎭", cor: "#8e24aa", titulo: "O próximo jogador escolhe o seu tema na próxima vez" },
    reroll:   { icone: "🔁", cor: "#00acc1", titulo: "Ganhe 1 reroll" }
  };
  const CORES_NORMAIS = [
    { fundo: "#d84040", texto: "#fff" }, { fundo: "#f6faff", texto: "#35506b" },
    { fundo: "#2f9e57", texto: "#fff" }, { fundo: "#f6faff", texto: "#35506b" }
  ];
  const OFFSETS = [[-14, -13], [14, -13], [-14, 13], [14, 13], [0, 0], [0, 29]];
  // 7 a 10 fichas na mesma casa: 4 fileiras (3-2-3-2)
  const OFFSETS_10 = [[-22, -27], [0, -27], [22, -27], [-11, -9], [11, -9], [-22, 9], [0, 9], [22, 9], [-11, 27], [11, 27]];

  function svg(tag, attrs = {}, ...filhos) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) e.setAttribute(k, String(v));
    for (const f of filhos.flat()) if (f != null && f !== false) e.append(f);
    return e;
  }
  const texto = (attrs, conteudo) => { const t = svg("text", attrs); t.textContent = conteudo; return t; };

  // Ponto da trilha a uma distância `s` do início (retas horizontais ligadas por semicírculos)
  function pontoEm(s) {
    let resto = Math.max(0, Math.min(COMPRIMENTO, s));
    for (let k = 0; k < LINHAS; k++) {
      if (resto <= L) return { x: k % 2 === 0 ? XL + resto : XR - resto, y: Y0 - k * DY };
      resto -= L;
      if (k < LINHAS - 1) {
        const arco = Math.PI * R;
        if (resto <= arco) {
          const phi = resto / R, cx = k % 2 === 0 ? XR : XL, cy = Y0 - k * DY - DY / 2;
          const th = k % 2 === 0 ? Math.PI / 2 - phi : Math.PI / 2 + phi;
          return { x: cx + R * Math.cos(th), y: cy + R * Math.sin(th) };
        }
        resto -= arco;
      }
    }
    return { x: XR, y: Y0 - (LINHAS - 1) * DY };
  }

  function caminhoD() {
    let d = `M${XL},${Y0}`;
    for (let k = 0; k < LINHAS; k++) {
      d += ` L${k % 2 === 0 ? XR : XL},${Y0 - k * DY}`;
      if (k < LINHAS - 1) d += ` A${R},${R} 0 0 ${k % 2 === 0 ? 0 : 1} ${k % 2 === 0 ? XR : XL},${Y0 - (k + 1) * DY}`;
    }
    return d;
  }

  /* ----- Decoração (desenhada com origem na base do objeto) ----- */
  const g = (x, y, s, ...filhos) => svg("g", { transform: `translate(${x},${y}) scale(${s})` }, ...filhos);

  function arvore(x, y, s = 1) {
    return g(x, y, s,
      svg("rect", { x: -5, y: -9, width: 10, height: 9, fill: "#6d4c41" }),
      svg("polygon", { points: "-24,-8 24,-8 0,-36", fill: "#1b5e20" }),
      svg("polygon", { points: "-19,-30 19,-30 0,-55", fill: "#2e7d32" }),
      svg("polygon", { points: "-14,-49 14,-49 0,-70", fill: "#43a047" }),
      svg("polygon", { points: "0,-80 3,-73 10,-73 4,-69 6,-62 0,-66 -6,-62 -4,-69 -10,-73 -3,-73", fill: "#ffd54f" }),
      [[-9, -16, "#e53935"], [11, -20, "#ffd54f"], [-6, -38, "#ffd54f"], [7, -42, "#e53935"], [0, -58, "#42a5f5"], [-12, -12, "#42a5f5"]]
        .map(([cx, cy, c]) => svg("circle", { cx, cy, r: 3, fill: c })));
  }
  function boneco(x, y, s = 1) {
    return g(x, y, s,
      svg("circle", { cx: 0, cy: -14, r: 14, fill: "#fff", stroke: "#cfe3f1", "stroke-width": 1 }),
      svg("circle", { cx: 0, cy: -38, r: 10.5, fill: "#fff", stroke: "#cfe3f1", "stroke-width": 1 }),
      svg("circle", { cx: 0, cy: -56, r: 8, fill: "#fff", stroke: "#cfe3f1", "stroke-width": 1 }),
      svg("rect", { x: -9, y: -70, width: 18, height: 6, fill: "#263238" }),
      svg("rect", { x: -5, y: -80, width: 10, height: 11, fill: "#263238" }),
      svg("circle", { cx: -3, cy: -58, r: 1.3, fill: "#222" }), svg("circle", { cx: 3, cy: -58, r: 1.3, fill: "#222" }),
      svg("polygon", { points: "0,-55 10,-53 0,-52", fill: "#ff9800" }),
      svg("rect", { x: -9, y: -49, width: 18, height: 4, rx: 2, fill: "#e53935" }),
      [-40, -32, -22, -14].map(cy => svg("circle", { cx: 0, cy, r: 1.5, fill: "#455a64" })));
  }
  function presente(x, y, cor, s = 1) {
    return g(x, y, s,
      svg("rect", { x: -15, y: -24, width: 30, height: 24, rx: 2, fill: cor }),
      svg("rect", { x: -3, y: -24, width: 6, height: 24, fill: "#ffd54f" }),
      svg("rect", { x: -15, y: -15, width: 30, height: 5, fill: "#ffd54f" }),
      svg("ellipse", { cx: -6, cy: -28, rx: 6, ry: 4, fill: "none", stroke: "#ffd54f", "stroke-width": 3 }),
      svg("ellipse", { cx: 6, cy: -28, rx: 6, ry: 4, fill: "none", stroke: "#ffd54f", "stroke-width": 3 }));
  }
  function bengala(x, y, s = 1) {
    const d = "M0,0 V-40 a11,11 0 0 1 22,0";
    return g(x, y, s,
      svg("path", { d, fill: "none", stroke: "#fff", "stroke-width": 8, "stroke-linecap": "round" }),
      svg("path", { d, fill: "none", stroke: "#e53935", "stroke-width": 8, "stroke-dasharray": "6 8" }));
  }

  // Pseudo-aleatório determinístico (o desenho é sempre o mesmo)
  function lcg(semente) { let s = semente; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

  function decoracao() {
    const d = svg("g", { class: "decoracao" });
    const base = k => Y0 - k * DY - DY / 2 + 34;   // chão de cada faixa entre as linhas
    const faixas = [
      [["arvore", 230], ["presente", 330, "#e53935"], ["boneco", 440], ["arvore", 560, 0.9], ["presente", 650, "#1e88e5"], ["arvore", 770]],
      [["boneco", 210], ["arvore", 320], ["presente", 410, "#8e24aa"], ["bengala", 500], ["arvore", 620, 0.9], ["presente", 720, "#e53935"], ["boneco", 810, 0.9]],
      [["arvore", 240], ["presente", 340, "#43a047"], ["arvore", 450, 0.9], ["boneco", 560], ["presente", 660, "#e53935"], ["arvore", 780]],
      [["boneco", 230], ["arvore", 330], ["presente", 430, "#1e88e5"], ["arvore", 540, 0.9], ["bengala", 640], ["boneco", 760, 0.9]]
    ];
    faixas.forEach((itens, k) => itens.forEach(([tipo, x, a, b]) => {
      const y = base(k);
      if (tipo === "arvore") d.append(arvore(x, y, (a || 1) * 0.82));
      else if (tipo === "boneco") d.append(boneco(x, y, (a || 1) * 0.8));
      else if (tipo === "presente") d.append(presente(x, y, a, 0.95));
      else if (tipo === "bengala") d.append(bengala(x, y, 0.95));
    }));
    return d;
  }

  function luzes() {
    const cores = ["#ef5350", "#ffd54f", "#42a5f5", "#66bb6a"];
    const yAt = x => 24 + 20 * Math.sin((((x - 20) % 160) / 160) * Math.PI);
    const pts = [];
    for (let x = 20; x <= 980; x += 10) pts.push(`${x},${yAt(x).toFixed(1)}`);
    const grupo = svg("g", { class: "luzes" }, svg("polyline", { points: pts.join(" "), fill: "none", stroke: "#2b3a42", "stroke-width": 2 }));
    for (let x = 40, i = 0; x <= 960; x += 40, i++) {
      const y = yAt(x), c = cores[i % cores.length];
      grupo.append(svg("circle", { cx: x, cy: y + 7, r: 9, fill: c, opacity: 0.25 }),
        svg("ellipse", { cx: x, cy: y + 7, rx: 4.5, ry: 6, fill: c }));
    }
    return grupo;
  }

  function cenario(defs) {
    const c = svg("g", { class: "cenario" });
    defs.append(
      svg("linearGradient", { id: "ceu", x1: 0, y1: 0, x2: 0, y2: 1 },
        svg("stop", { offset: "0", "stop-color": "#0b1f3a" }), svg("stop", { offset: "0.65", "stop-color": "#1c4f7c" }), svg("stop", { offset: "1", "stop-color": "#3a7ca5" })),
      svg("filter", { id: "sombra", x: "-30%", y: "-30%", width: "160%", height: "170%" },
        svg("feDropShadow", { dx: 0, dy: 2, stdDeviation: 2, "flood-color": "#000", "flood-opacity": 0.45 })));
    c.append(svg("rect", { width: W, height: H, rx: 22, fill: "url(#ceu)" }));
    const rnd = lcg(7);
    for (let i = 0; i < 70; i++)
      c.append(svg("circle", { cx: (rnd() * W).toFixed(0), cy: (rnd() * 70).toFixed(0), r: (0.6 + rnd() * 1.4).toFixed(1), fill: "#fff", opacity: (0.3 + rnd() * 0.6).toFixed(2) }));
    c.append(svg("circle", { cx: 930, cy: 60, r: 26, fill: "#fff8d6", opacity: 0.9 }));
    // morros de neve ao fundo e chão
    c.append(
      svg("path", { d: `M0,730 Q150,660 330,720 T700,715 T1000,690 V${H} H0 Z`, fill: "#bcd7ea", opacity: 0.55 }),
      svg("path", { d: `M0,765 Q200,730 420,760 T800,755 T1000,745 V${H} H0 Z`, fill: "#f4f9fd" }),
      svg("path", { d: `M0,${H - 12} Q250,${H - 34} 500,${H - 14} T1000,${H - 18} V${H} H0 Z`, fill: "#dcecf7" }));
    return c;
  }

  function neve() {
    const rnd = lcg(21);
    const gr = svg("g", { class: "neve", "pointer-events": "none" });
    for (let i = 0; i < 45; i++) {
      const r = 1.6 + rnd() * 2.6;
      gr.append(svg("circle", {
        cx: (rnd() * W).toFixed(0), cy: -10, r: r.toFixed(1), fill: "#fff", opacity: (0.5 + rnd() * 0.45).toFixed(2),
        style: `animation-duration:${(7 + rnd() * 9).toFixed(1)}s;animation-delay:-${(rnd() * 14).toFixed(1)}s`
      }));
    }
    return gr;
  }

  function desenharCasa(n, p) {
    const tipo = Motor.tipoCasa(n), info = CASAS[tipo];
    const cls = `casa tipo-${tipo}`;
    if (tipo === "final") {
      return svg("g", { class: cls, transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`, filter: "url(#sombra)" },
        svg("title", {}, ""),
        svg("circle", { r: 42, fill: "#ffd54f", stroke: "#fff", "stroke-width": 4 }),
        svg("circle", { r: 34, fill: "none", stroke: "#c62828", "stroke-width": 3, "stroke-dasharray": "6 5" }),
        texto({ y: -3, "text-anchor": "middle", "font-size": 24 }, "🏁"),
        texto({ y: 17, "text-anchor": "middle", "font-size": 10.5, "font-weight": 800, fill: "#7a1f1f" }, "CHEGADA"));
    }
    const grupo = svg("g", { class: cls, transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`, filter: "url(#sombra)" });
    const t = svg("title"); t.textContent = `Casa ${n}${info ? ": " + info.titulo : ""}`; grupo.append(t);
    if (!info) {
      const c = CORES_NORMAIS[n % CORES_NORMAIS.length];
      grupo.append(svg("rect", { x: -28, y: -28, width: 56, height: 56, rx: 11, fill: c.fundo, stroke: "#fff", "stroke-width": 2.5 }),
        texto({ y: 7, "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: c.texto }, String(n)));
    } else {
      grupo.append(svg("circle", { r: 31, fill: info.cor, stroke: "#ffd54f", "stroke-width": 4 }),
        texto({ y: info.sufixo ? -2 : 8, "text-anchor": "middle", "font-size": info.sufixo ? 20 : 26 }, info.icone));
      if (info.sufixo) grupo.append(texto({ y: 18, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: "#fff" }, info.sufixo));
      grupo.append(svg("circle", { cx: -23, cy: -23, r: 10, fill: "#fff", stroke: "#ffd54f", "stroke-width": 1.5 }),
        texto({ x: -23, y: -19.5, "text-anchor": "middle", "font-size": 10.5, "font-weight": 800, fill: "#35506b" }, String(n)));
    }
    return grupo;
  }

  function criar(container, jogadores) {
    container.replaceChildren();
    const defs = svg("defs");
    const raiz = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Tabuleiro do jogo Asking, versão natal", class: "svg-tabuleiro" }, defs);
    raiz.append(cenario(defs), luzes(), decoracao());

    // trilha de neve
    const d = caminhoD();
    raiz.append(svg("path", { d, fill: "none", stroke: "#7fa9c9", "stroke-width": 78, "stroke-linecap": "round", "stroke-linejoin": "round" }),
      svg("path", { d, fill: "none", stroke: "#eaf4fb", "stroke-width": 68, "stroke-linecap": "round", "stroke-linejoin": "round" }));

    // casas
    const posicoes = [];
    for (let i = 0; i <= Motor.TOTAL; i++) posicoes.push(pontoEm(((i + 0.5) * COMPRIMENTO) / (Motor.TOTAL + 1)));
    const inicio = posicoes[0];
    const camadaCasas = svg("g", { id: "casas" });
    for (let n = 1; n <= Motor.TOTAL; n++) camadaCasas.append(desenharCasa(n, posicoes[n]));
    raiz.append(camadaCasas,
      svg("g", { class: "inicio-svg", transform: `translate(${inicio.x.toFixed(1)},${inicio.y.toFixed(1)})`, filter: "url(#sombra)" },
        svg("circle", { r: 40, fill: "#fb8c00", stroke: "#fff", "stroke-width": 4 }),
        texto({ y: -4, "text-anchor": "middle", "font-size": 20 }, "🚩"),
        texto({ y: 16, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: "#fff" }, "INÍCIO")));

    // fichas dos jogadores
    const camadaFichas = svg("g", { id: "fichas-svg" });
    const fichas = jogadores.map(j => {
      const f = svg("g", { class: "ficha-svg", filter: "url(#sombra)" },
        svg("title", {}, ""),
        svg("circle", { class: "anel", r: 17, fill: "#fff", stroke: j.cor, "stroke-width": 5 }),
        texto({ y: 7, "text-anchor": "middle", "font-size": 21 }, j.peca || j.nome.charAt(0).toUpperCase()));
      f.querySelector("title").textContent = j.nome;
      camadaFichas.append(f);
      return f;
    });
    raiz.append(camadaFichas, neve());
    container.append(raiz);

    // posiciona as fichas; várias na mesma casa ficam lado a lado
    let ultimaVez = -1;
    function atualizar(casasDosJogadores, vez) {
      const ocupantes = {};
      casasDosJogadores.forEach((c, i) => { (ocupantes[c] = ocupantes[c] || []).push(i); });
      for (const [casa, lista] of Object.entries(ocupantes)) {
        lista.forEach((i, idx) => {
          const base = posicoes[Number(casa)];
          const tabela = lista.length > 6 ? OFFSETS_10 : OFFSETS;
          const off = lista.length === 1 ? [0, 0] : tabela[idx % tabela.length];
          const escala = lista.length === 1 ? 1 : lista.length > 6 ? 0.62 : 0.8;   // várias na mesma casa: pinos menores
          fichas[i].style.transform = `translate(${(base.x + off[0]).toFixed(1)}px, ${(base.y + off[1]).toFixed(1)}px) scale(${escala})`;
        });
      }
      fichas.forEach((f, i) => f.classList.toggle("ativa", i === vez));
      // ficha da vez fica por cima; só reordena ao mudar a vez, para não interromper a transição de movimento
      if (fichas[vez] && vez !== ultimaVez) { camadaFichas.append(fichas[vez]); ultimaVez = vez; }
    }
    return { atualizar, posicoes };
  }

  return { criar, pontoEm, COMPRIMENTO };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Tabuleiro;
