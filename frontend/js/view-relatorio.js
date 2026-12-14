/* VIEW do relatório: tabelas, gráficos (Chart.js) e frases de análise */
window.App = window.App || {};
App.ViewRelatorio = (() => {
  const $ = (s) => document.querySelector(s);
  const CORES = {
    "selection sort": "#10f08a",
    "insertion sort": "#5ad7ff",
    "bubble sort": "#ffd166",
  };
  /* tabela Tamanho x Tempo de cada tipo de vetor (* = valor estimado) */
  function tabelas(M) {
    M.TIPOS.forEach(([k]) => {
      const ns = M.tamanhos();
      $("#t-" + k).innerHTML =
        `<table class="t"><thead><tr><th>n</th>${M.ALGS.map((a) => `<th>${a}</th>`).join("")}</tr></thead><tbody>${ns
          .map(
            (n) =>
              `<tr><td>${n.toLocaleString("pt-BR")}</td>${M.ALGS.map((a) => {
                const d = M.serie(k, a).find((x) => x.n == n);
                return d
                  ? `<td>${M.fmtTempo(d.ms)}${d.estimado ? " *" : ""}</td>`
                  : "<td>—</td>";
              }).join("")}</tr>`,
          )
          .join("")}</tbody></table>`;
    });
  }
  const eixo = (t) => ({
    type: "logarithmic",
    title: { display: true, text: t },
    grid: { color: "rgba(255,255,255,.07)" },
    ticks: {
      callback: (v) =>
        Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9
          ? v.toLocaleString("pt-BR")
          : "",
    },
  });
  function graficos(M) {
    if (!window.Chart) {
      document
        .querySelectorAll(".cht")
        .forEach(
          (c) =>
            (c.innerHTML =
              '<p class="nota">Gráfico indisponível (Chart.js não carregou — verifique a internet).</p>'),
        );
      return;
    }
    Chart.defaults.color = "#9fc5b6";
    Chart.defaults.font.family = "Inter, sans-serif";
    /* eixo do tempo: marcas em unidades redondas (ms, s, min, h), escritas em h/min/s */
    const MARCAS = [
      0.001, 0.01, 0.1, 1, 10, 100, 1000, 10000, 60000, 600000, 3600000,
    ];
    const eixoTempo = (t) => ({
      ...eixo(t),
      afterBuildTicks: (e) => {
        e.ticks = MARCAS.filter((v) => v >= e.min && v <= e.max).map(
          (value) => ({ value }),
        );
      },
      ticks: { callback: (v) => M.fmtTempo(v) },
    });
    const tip = {
      callbacks: {
        label: (c) =>
          `${c.dataset.label}: ${M.fmtTempo(c.raw.y !== undefined ? c.raw.y : c.raw)}${c.raw.est ? " (estimado)" : ""}`,
      },
    };
    /* linhas: tamanho x tempo, escala logarítmica nos dois eixos (tracejado = estimado) */
    M.TIPOS.forEach(
      ([k]) =>
        new Chart($("#g-" + k), {
          type: "line",
          data: {
            datasets: M.ALGS.map((a) => ({
              label: a,
              borderColor: CORES[a],
              backgroundColor: CORES[a],
              pointRadius: 4,
              tension: 0.2,
              data: M.serie(k, a).map((d) => ({
                x: d.n,
                y: Math.max(d.ms, 1e-4),
                est: !!d.estimado,
              })),
              segment: {
                borderDash: (c) => (c.p1.raw.est ? [6, 5] : undefined),
              },
            })),
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { x: eixo("Tamanho do vetor (n)"), y: eixoTempo("Tempo") },
            plugins: { tooltip: tip },
          },
        }),
    );
    /* barras: comparação no maior tamanho realmente medido de cada tipo */
    const N = Math.min(...M.TIPOS.map(([k]) => M.maiorReal(k)));
    new Chart($("#g-barras"), {
      type: "bar",
      data: {
        labels: M.TIPOS.map((t) => t[1]),
        datasets: M.ALGS.map((a) => ({
          label: a,
          backgroundColor: CORES[a],
          borderRadius: 6,
          data: M.TIPOS.map(([k]) =>
            Math.max(
              (M.serie(k, a).find((d) => d.n == N) || { ms: 0 }).ms,
              1e-4,
            ),
          ),
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { ...eixoTempo("Tempo"), min: 1e-3 },
          x: {
            grid: { display: false },
            title: {
              display: true,
              text: `Tipo do vetor (n = ${N.toLocaleString("pt-BR")})`,
            },
          },
        },
        plugins: { tooltip: tip },
      },
    });
  }
  const analise = (M) => {
    $("#analise").innerHTML = M.analise()
      .map((t) => `<li>${t}</li>`)
      .join("");
  };
  /* nota sobre estimativas: só aparece se o resultados.json tiver valores estimados */
  const notas = (M) => {
    $("#nota-est").innerHTML = M.temEstimativa()
      ? "As linhas com * são <b>estimativas</b>: com 1.000.000 de elementos os algoritmos quadráticos levam muitas horas, então calculamos esses valores a partir dos testes de 100.000. Para medir de verdade, é só rodar <code>ordenacao --benchmark 1000000 --completo</code> e trocar o <code>resultados.json</code>."
      : "Todos os tamanhos, inclusive o de 1.000.000 de elementos, foram <b>medidos de verdade</b>, sem estimativas.";
  };
  return { tabelas, graficos, analise, notas };
})();
