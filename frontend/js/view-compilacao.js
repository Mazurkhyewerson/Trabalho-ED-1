/* VIEW da compilação: "Vagalumes na floresta" (versão 2).
 * - As 5 árvores são os arquivos; quanto mais linhas, mais alta a árvore.
 * - Cada vagalume é um pedaço do código (1 a cada 5 linhas) e deixa um rastro de luz.
 * - As 4 cabanas são as etapas do gcc: acendem, soltam uma onda de luz e mostram um número real.
 * - Os vagalumes mudam de cor a cada etapa. No fim, o ovo choca e o executável nasce como um Pokémon. */
window.App = window.App || {};
App.Viz = (() => {
  const cv = document.querySelector("#viz"),
    cx = cv.getContext("2d");
  const REF = [0.34, 0.5, 0.66, 0.82],
    NOME = ["Pré-processador", "Compilador", "Assembler", "Linker"],
    COR = ["#5ad7ff", "#ffd166", "#ff7ab6", "#c792ff"];
  let W = 0,
    H = 0,
    alvo = 0,
    lan = [0, 0, 0, 0],
    luz = [0, 0, 0, 0],
    choco = 0,
    vis = true,
    F = [],
    arq = [],
    ult = 0,
    spr = null,
    sprOk = false,
    ondas = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function medir() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
  }
  const arvX = (i) => W * (0.04 + (0.2 * (i + 0.5)) / arq.length),
    altura = (i) => Math.min(H * 0.5, 34 + Math.sqrt(arq[i].linhas) * 5);
  function iniciar() {
    arq = App.Model.arquivos();
    medir();
    F = [];
    arq.forEach((f, i) => {
      for (let k = 0; k < Math.ceil(f.linhas / 5); k++)
        F.push({
          i,
          x: arvX(i) + rnd(-18, 18),
          y: H * 0.6 + rnd(-60, 20),
          k: rnd(0.012, 0.05),
          fa: rnd(0, 6.3),
          am: rnd(3, 9),
          o: [rnd(-30, 30), rnd(-30, 30)],
          h: [],
        });
    });
    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(cv);
    addEventListener("resize", () => {
      medir();
      F.forEach((f) => {
        f.x = arvX(f.i) + rnd(-18, 18);
        f.y = H * 0.6 + rnd(-60, 20);
        f.h = [];
      });
    });
    requestAnimationFrame(frame);
  }
  function ir(i) {
    alvo = i;
    if (i >= 1 && i <= 4) {
      lan[i - 1] = 1;
      ondas.push({ x: W * REF[i - 1], y: H * 0.8 - 20, r: 0, c: COR[i - 1] });
    }
    if (i == 5) {
      choco = 0;
      spr = new Image();
      sprOk = false;
      spr.onload = () => (sprOk = true);
      spr.src =
        "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/" +
        ((1 + Math.random() * 649) | 0) +
        ".png";
      ondas.push({ x: W * 0.94, y: H * 0.8 - 20, r: 0, c: "#10f08a" });
      setTimeout(() => {
        choco = 1;
        ondas.push({ x: W * 0.94, y: H * 0.8 - 20, r: 0, c: "#ffffff" });
      }, 1500);
    }
  }
  function reset() {
    alvo = 0;
    lan = [0, 0, 0, 0];
    choco = 0;
    ondas = [];
  }
  function pino(x, base, h, cor, rim) {
    cx.fillStyle = cor;
    for (let y = 0; y < h; y += 3) {
      const w = (y / h) * h * 0.3 + 2;
      cx.fillRect(x - w, base - h + y, w * 2, 3);
    }
    cx.fillStyle = rim;
    for (let y = 0; y < h; y += 3)
      cx.fillRect(x - (y / h) * h * 0.3 - 2, base - h + y, 2, 3);
    cx.fillStyle = "#2a1c14";
    cx.fillRect(x - 2, base, 4, 6);
  }
  function cabana(x, base, l, cor) {
    const w = 38,
      h = 28;
    cx.fillStyle = "#1a2a2a";
    cx.fillRect(x - w / 2, base - h, w, h);
    cx.fillStyle = "#0e1a1c";
    for (let y = 0; y < 16; y += 4) {
      const q = w / 2 + 6 - y * 0.7;
      cx.fillRect(x - q, base - h - 16 + y, q * 2, 4);
    }
    cx.fillStyle = l > 0.5 ? cor : "#3a3a2a";
    cx.fillRect(x - 7, base - h + 6, 14, 12);
    cx.fillStyle = "rgba(0,0,0,.4)";
    cx.fillRect(x - 1, base - h + 6, 2, 12);
    cx.fillStyle = "#10141a";
    cx.fillRect(x + 10, base - 14, 8, 14);
  }
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!vis || !W) return;
    const dt = Math.min(2, (ts - (ult || ts)) / 16.67),
      t = ts / 1000,
      peq = W < 520;
    ult = ts;
    cx.clearRect(0, 0, W, H);
    const chao = H * 0.8,
      ovx = W * 0.94,
      ovy = chao - 20,
      E = App.Model.etapas();
    /* fundo: pinheiros distantes, névoa, chão e trilha */
    for (let x = -10; x < W; x += 26)
      pino(
        x + ((x * 7) % 13),
        chao - 6,
        38 + ((x * 11) % 17),
        "rgba(11,42,46,.55)",
        "rgba(29,90,78,.25)",
      );
    const g = cx.createLinearGradient(0, chao, 0, H);
    g.addColorStop(0, "rgba(8,30,28,.9)");
    g.addColorStop(1, "rgba(2,10,12,.95)");
    cx.fillStyle = g;
    cx.fillRect(0, chao, W, H);
    cx.fillStyle = "rgba(16,240,138,.4)";
    cx.fillRect(0, chao, W, 1);
    for (let x = W * 0.04; x < ovx; x += 14) {
      cx.fillStyle = `rgba(16,240,138,${0.12 + 0.12 * Math.sin(t * 3 - x * 0.05)})`;
      cx.fillRect(x, chao + 5, 6, 2);
    }
    /* árvores = arquivos */
    arq.forEach((f, i) => {
      pino(arvX(i), chao, altura(i), "#0b2a2e", "#2a7a64");
      cx.textAlign = "center";
      cx.font = (peq ? "9" : "10.5") + "px Inter,sans-serif";
      cx.fillStyle = f.cor;
      cx.fillText(f.nome, arvX(i), chao + 16 + (i % 2) * 13);
    });
    /* cabanas = etapas */
    REF.forEach((r, i) => {
      luz[i] += (lan[i] - luz[i]) * 0.07 * dt;
      const x = W * r,
        l = luz[i],
        y = chao - 34;
      const gl = cx.createRadialGradient(x, y, 0, x, y, 20 + 46 * l);
      gl.addColorStop(0, `rgba(255,230,140,${0.12 + 0.55 * l})`);
      gl.addColorStop(1, "rgba(255,230,140,0)");
      cx.fillStyle = gl;
      cx.beginPath();
      cx.arc(x, y, 20 + 46 * l, 0, 7);
      cx.fill();
      cabana(x, chao, l, COR[i]);
      cx.textAlign = "center";
      cx.font = "600 " + (peq ? "9" : "11.5") + "px Inter,sans-serif";
      cx.fillStyle = l > 0.5 ? COR[i] : "#5f7f74";
      cx.fillText(
        (alvo > i + 1 ? "✔ " : "") + NOME[i],
        x,
        chao - 62 - (peq ? (i % 2) * 12 : 0),
      );
      cx.font = (peq ? "9" : "10.5") + "px Inter,sans-serif";
      cx.fillStyle = `rgba(223,247,238,${0.15 + 0.8 * l})`;
      cx.fillText(
        l > 0.3 && E[i + 1] ? E[i + 1].rotulo : "",
        x,
        chao + 16 + (i % 2) * 13,
      );
    });
    /* ondas de luz */
    ondas = ondas.filter((o) => o.r < 90);
    ondas.forEach((o) => {
      o.r += 2.2 * dt;
      cx.strokeStyle = o.c;
      cx.globalAlpha = Math.max(0, 1 - o.r / 90);
      cx.lineWidth = 2;
      cx.beginPath();
      cx.ellipse(o.x, o.y, o.r, o.r * 0.5, 0, 0, 7);
      cx.stroke();
    });
    cx.globalAlpha = 1;
    /* ovo / Pokémon */
    const tremer = alvo == 5 && !choco ? Math.sin(t * 38) * 0.1 : 0;
    cx.save();
    cx.translate(ovx, ovy);
    cx.rotate(tremer);
    cx.fillStyle = alvo == 5 ? "#f1fff6" : "#6b8c80";
    cx.beginPath();
    cx.ellipse(0, 0, 15, 19, 0, 0, choco ? Math.PI : 7);
    cx.fill();
    if (!choco) {
      cx.fillStyle = "#10f08a";
      cx.fillRect(-7, -6, 4, 4);
      cx.fillRect(3, 2, 4, 4);
      cx.fillRect(-3, 9, 3, 3);
    }
    cx.restore();
    if (choco && sprOk) {
      const s = Math.min(70, spr.naturalWidth * 0.8),
        h = (spr.naturalHeight * s) / spr.naturalWidth;
      cx.imageSmoothingEnabled = false;
      cx.drawImage(
        spr,
        ovx - s / 2,
        ovy - h - 4 - Math.abs(Math.sin(t * 3)) * 8,
        s,
        h,
      );
      cx.textAlign = "center";
      cx.font = "600 11px Inter,sans-serif";
      cx.fillStyle = "#10f08a";
      cx.fillText("ordenacao pronto!", ovx, ovy + 34);
    } else {
      cx.textAlign = "center";
      cx.font = "10.5px Inter,sans-serif";
      cx.fillStyle = "#8fb3a6";
      cx.fillText("executável", ovx, ovy + 34);
    }
    /* vagalumes com rastro */
    cx.globalCompositeOperation = "lighter";
    F.forEach((f) => {
      let tx, ty;
      if (alvo == 0) {
        tx = arvX(f.i) + f.o[0];
        ty = chao - altura(f.i) * 0.6 + f.o[1] * 1.2;
      } else if (alvo <= 4) {
        tx = W * REF[alvo - 1] + f.o[0] * 0.9;
        ty = chao - 40 + f.o[1] * 0.9;
      } else {
        tx = ovx + f.o[0] * (choco ? 2.4 : 0.5);
        ty = ovy + f.o[1] * (choco ? 1.4 : 0.4) - (choco ? 30 : 0);
      }
      f.x += (tx - f.x) * f.k * dt;
      f.y += (ty - f.y) * f.k * dt;
      const x = f.x + Math.sin(t * 2 + f.fa) * f.am * 0.5,
        y = f.y + Math.cos(t * 1.6 + f.fa) * f.am * 0.5,
        c = alvo == 0 ? arq[f.i].cor : alvo <= 4 ? COR[alvo - 1] : "#10f08a";
      f.h.push([x, y]);
      if (f.h.length > 9) f.h.shift();
      cx.fillStyle = c;
      f.h.forEach((q, j) => {
        cx.globalAlpha = 0.05 + (0.3 * j) / f.h.length;
        cx.beginPath();
        cx.arc(q[0], q[1], 1 + j * 0.18, 0, 7);
        cx.fill();
      });
      cx.globalAlpha = 0.16;
      cx.beginPath();
      cx.arc(x, y, 9, 0, 7);
      cx.fill();
      cx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3 + f.fa);
      cx.beginPath();
      cx.arc(x, y, 2.3, 0, 7);
      cx.fill();
    });
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = "source-over";
  }
  return { iniciar, ir, reset };
})();
