/* VIEW do cronômetro: escolhe tipo e tamanho (como o menu do programa em C) e faz os 3 algoritmos
 * "correrem" usando os tempos do resultados.json. O cronômetro mostra o tempo real da medição,
 * em reprodução acelerada (ou câmera lenta, se o teste for muito rápido). A corrida dura ~6 s na tela. */
window.App = window.App || {};
App.ViewCronometro = (() => {
  const $ = (s) => document.querySelector(s);
  let tipo = "aleatorio",
    n = 1000000,
    raf = 0,
    M;
  const p = (x, l = 2) => String(x).padStart(l, "0");
  const fmtT = (ms) => {
    const t = Math.floor(ms),
      h = Math.floor(t / 3600000);
    return (
      (h ? h + ":" : "") +
      p(Math.floor(t / 60000) % 60) +
      ":" +
      p(Math.floor(t / 1000) % 60) +
      "." +
      p(t % 1000, 3)
    );
  };
  function seg(el, itens, atual, fn) {
    el.innerHTML = itens
      .map(
        ([v, r]) =>
          `<button data-v="${v}" class="${v == atual ? "on" : ""}">${r}</button>`,
      )
      .join("");
    [...el.children].forEach(
      (b) =>
        (b.onclick = () => {
          [...el.children].forEach((x) => x.classList.toggle("on", x == b));
          fn(b.dataset.v);
        }),
    );
  }
  function montar(m) {
    M = m;
    seg($("#rt"), M.TIPOS, tipo, (v) => {
      tipo = v;
      preparar();
    });
    seg(
      $("#rn"),
      M.tamanhos().map((x) => [x, x.toLocaleString("pt-BR")]),
      n,
      (v) => {
        n = +v;
        preparar();
      },
    );
    preparar();
  }
  function preparar() {
    cancelAnimationFrame(raf);
    $("#sw").textContent = "00:00.000";
    $("#vx").textContent = "—";
    $("#lanes").innerHTML = M.ALGS.map(
      (a, i) =>
        `<div class="ln"><span class="nm">${a}</span><div class="tr"><i id="f${i}"></i></div><span class="tm" id="m${i}">aguardando</span></div>`,
    ).join("");
    const est = M.ALGS.some((a) => (M.tempo(tipo, a, n) || {}).estimado);
    $("#rnota").textContent = est
      ? "* Com 1.000.000 de elementos os algoritmos quadráticos levam dezenas de minutos; esses tempos são estimativas, calculadas a partir dos testes de 100.000 elementos."
      : "";
  }
  function executar() {
    preparar();
    const T = M.ALGS.map((a) => M.tempo(tipo, a, n) || { ms: 0 }),
      mx = Math.max(...T.map((x) => x.ms), 1e-4),
      vel = mx / 6000,
      t0 = performance.now(),
      ordem = [];
    $("#vx").textContent =
      vel >= 1
        ? `acelerado ${vel.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}×`
        : `câmera lenta ${(1 / vel).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}×`;
    (function q() {
      const t = Math.min(mx, (performance.now() - t0) * vel);
      $("#sw").textContent = fmtT(t);
      T.forEach((x, i) => {
        const pr = Math.min(1, t / Math.max(x.ms, 1e-4));
        $("#f" + i).style.width = pr * 100 + "%";
        if (pr >= 1 && !ordem.includes(i)) ordem.push(i);
        $("#m" + i).innerHTML =
          pr >= 1
            ? `<b>${ordem.indexOf(i) + 1}º</b> ${M.fmtTempo(x.ms)}${x.estimado ? " *" : ""}`
            : fmtT(t);
      });
      if (t < mx) raf = requestAnimationFrame(q);
    })();
  }
  return { montar, executar };
})();
