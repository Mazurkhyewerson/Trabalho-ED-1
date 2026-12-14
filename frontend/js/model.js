/* MODEL: dados do projeto (código-fonte, compilação, resultados) e serviços (música, sprites). Não mexe na tela. */
window.App = window.App || {};
App.Model = (() => {
  const ARQUIVOS = ["main.c", "sort.h", "vetor.h", "tempo.h", "benchmark.h"];
  const ALGS = ["selection sort", "insertion sort", "bubble sort"];
  const TIPOS = [
    ["aleatorio", "Aleatório"],
    ["crescente", "Crescente"],
    ["decrescente", "Decrescente"],
  ];
  let fontes = {},
    comp = { files: [], etapas: [], comando: "" },
    dados = [];
  let volume = 15,
    videos = [
      "Nh_oj5hsAbs",
      "oWHqVrPFbVk",
      "z71n9VJHPIs",
      "B9gtpIYhRKU",
      "5ZczJc7kvec",
    ],
    idx = 0;
  const api = async (u, o) => {
    const r = await fetch(u, o);
    if (!r.ok) throw 0;
    return r.json();
  };
  async function init() {
    try {
      const c = await api("/api/config");
      volume = c.volume || 15;
      if (c.videos && c.videos.length) videos = c.videos;
    } catch (e) {}
  }
  /* carrega os arquivos .c/.h, os dados da compilação e os resultados do benchmark */
  async function carregar() {
    const get = (u) =>
      fetch(u).then((r) => {
        if (!r.ok) throw new Error(u);
        return r;
      });
    const [src, c, d] = await Promise.all([
      Promise.all(
        ARQUIVOS.map((n) => get("codigo/" + n).then((r) => r.text())),
      ),
      get("data/compilacao.json").then((r) => r.json()),
      get("data/resultados.json").then((r) => r.json()),
    ]);
    ARQUIVOS.forEach((n, i) => (fontes[n] = src[i]));
    comp = c;
    dados = d;
  }
  const serie = (t, a) =>
    dados
      .filter((d) => d.tipo == t && d.algoritmo == a)
      .sort((x, y) => x.n - y.n);
  const tamanhos = () =>
    [...new Set(dados.map((d) => d.n))].sort((a, b) => a - b);
  const fmt = (ms) =>
    ms < 1e-4
      ? "< 0,0001"
      : ms.toLocaleString("pt-BR", {
          maximumFractionDigits: ms >= 100 ? 0 : ms < 0.01 ? 4 : 3,
        });
  /* tempo em horas, minutos e segundos (abaixo de 1 segundo continua em milissegundos) */
  const fmtTempo = (ms) => {
    if (ms < 1000) return `${fmt(ms)} ms`;
    if (ms < 60000)
      return `${(ms / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} s`;
    const t = Math.round(ms / 1000),
      h = Math.floor(t / 3600),
      min = Math.floor((t % 3600) / 60),
      s = t % 60,
      p = (x) => String(x).padStart(2, "0");
    /* só mostra o que não é zero: "7 min 34 s", "10 min", "1 h 05 min" */
    return [
      h ? `${h} h` : "",
      min || (h && s) ? `${h ? p(min) : min} min` : "",
      s ? `${h || min ? p(s) : s} s` : "",
    ]
      .filter(Boolean)
      .join(" ");
  };
  const maiorReal = (t) =>
    Math.max(
      ...dados.filter((d) => d.tipo == t && !d.estimado).map((d) => d.n),
    );
  /* frases de análise geradas a partir dos números medidos (mudam sozinhas se você trocar o resultados.json) */
  function analise() {
    const out = [];
    TIPOS.forEach(([k, nome]) => {
      const N = maiorReal(k),
        r = ALGS.map((a) => ({
          a,
          ms: (serie(k, a).find((d) => d.n == N) || {}).ms,
        }))
          .filter((x) => x.ms != null)
          .sort((x, y) => x.ms - y.ms);
      if (r.length == 3)
        out.push(
          `<b>Vetor ${nome.toLowerCase()}</b> (n = ${N.toLocaleString("pt-BR")}): o mais rápido foi o ${r[0].a} (${fmtTempo(r[0].ms)}) e o mais lento o ${r[2].a} (${fmtTempo(r[2].ms)}), cerca de ${(r[2].ms / r[0].ms).toLocaleString("pt-BR", { maximumFractionDigits: r[2].ms / r[0].ms >= 100 ? 0 : 1 })}× mais lento.`,
        );
    });
    const s = serie("aleatorio", "selection sort").filter((d) => !d.estimado),
      a = s.find((d) => d.n == 10000),
      b = s.find((d) => d.n == 100000);
    if (a && b)
      out.push(
        `<b>Crescimento quadrático:</b> no selection sort com vetor aleatório, multiplicar n por 10 (10.000 → 100.000) multiplicou o tempo por ${(b.ms / a.ms).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}, coerente com o crescimento quadrático, em que o esperado seria cerca de 100×.`,
      );
    return out;
  }
  const setVolume = (v) => {
    volume = v;
  };
  const tempo = (t, a, n) => serie(t, a).find((d) => d.n == n);
  const temEstimativa = () => dados.some((d) => d.estimado);
  const track = (d) => {
    idx = (idx + d + videos.length) % videos.length;
    return videos[idx];
  };
  async function sprite() {
    try {
      return (await api("/api/pokemon")).sprite;
    } catch (e) {}
    return (
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/" +
      ((1 + Math.random() * 649) | 0) +
      ".gif"
    );
  }
  return {
    init,
    setVolume,
    tempo,
    temEstimativa,
    get volume() {
      return volume;
    },
    carregar,
    ARQUIVOS,
    ALGS,
    TIPOS,
    fonte: (n) => fontes[n],
    arquivos: () => comp.files,
    etapas: () => comp.etapas,
    comando: () => comp.comando,
    serie,
    tamanhos,
    maiorReal,
    fmt,
    fmtTempo,
    analise,
    track,
    sprite,
  };
})();
