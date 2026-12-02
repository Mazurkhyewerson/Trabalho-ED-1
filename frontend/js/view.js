/* VIEW: tudo o que desenha ou mexe na tela (canvas, DOM, animações) */
window.App = window.App || {};
App.View = (() => {
  const $ = (s) => document.querySelector(s),
    sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function iniciarFundo() {
    /* ===== FLORESTA (pixel art) ===== */
    const LY = [...document.querySelectorAll(".layer")],
      CL = $(".cl");
    let comp = document.createElement("canvas");
    function rnd(s) {
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    }
    function blob(c, x, y, rx, ry) {
      for (let dy = Math.floor(-ry); dy <= ry; dy++) {
        const w = rx * Math.sqrt(1 - (dy / ry) ** 2);
        c.fillRect((x - w) | 0, (y + dy) | 0, (w * 2) | 0, 1);
      }
    }
    function cloud(ctx, x, y, s, seed) {
      const R = rnd(seed),
        w = (s * 3) | 0,
        h = (s * 1.2) | 0,
        t = document.createElement("canvas");
      t.width = w;
      t.height = h;
      const c = t.getContext("2d"),
        bl = [];
      for (let i = 0; i < 9; i++)
        bl.push([
          w * (0.15 + 0.7 * R()),
          h * (0.5 + 0.12 * R()),
          s * (0.35 + 0.45 * R()),
          s * (0.16 + 0.2 * R()),
        ]);
      c.fillStyle = "#5f8fc8";
      bl.forEach((b) => blob(c, b[0], b[1] + 3, b[2], b[3]));
      c.fillStyle = "#a9cdf0";
      bl.forEach((b) => blob(c, b[0], b[1], b[2], b[3] * 0.85));
      ctx.globalAlpha = 0.28 + R() * 0.14;
      ctx.drawImage(t, x | 0, y | 0);
      ctx.globalAlpha = 1;
    }
    function tree(c, x, base, h, col, lt, R) {
      const t = Math.max(5, (h / 7) | 0),
        mw = h * 0.3;
      for (let y = 0; y < h; y++) {
        const w = Math.max(
          1,
          ((((y % t) / t) * 0.45 + 0.55) * (y / h) * mw + (R() - 0.5) * 2.5) |
            0,
        );
        c.fillStyle = col;
        c.fillRect(x - w, base - h + y, w * 2 + 1, 1);
        c.fillStyle = lt;
        for (let k = 0; k < w * 0.3; k++)
          c.fillRect(x + (((R() * 2 - 1) * w) | 0), base - h + y, 1, 1);
      }
    }
    function forest() {
      const H = 400,
        W = Math.max(160, Math.round((H * innerWidth) / innerHeight)),
        R = rnd(11);
      LY.forEach((c) => {
        c.width = W;
        c.height = H;
      });
      CL.width = W * 2;
      CL.height = H;
      const [a, f, m, n] = LY.map((c) => c.getContext("2d")),
        T = [18, 48, 93],
        B = [44, 114, 190];
      for (let y = 0; y < H; y++) {
        const p = Math.min(1, y / (H * 0.62));
        a.fillStyle = `rgb(${T.map((v, i) => (v + (B[i] - v) * p) | 0)})`;
        a.fillRect(0, y, W, 1);
      }
      for (let i = 0; i < 170; i++) {
        const x = (R() * W) | 0,
          y = (R() * H * 0.58) | 0,
          v = R();
        a.fillStyle = `rgba(255,255,255,${0.4 + v * 0.6 * (1 - y / (H * 0.6))})`;
        a.fillRect(x, y, 1, 1);
        if (v > 0.9) {
          a.fillRect(x - 1, y, 3, 1);
          a.fillRect(x, y - 1, 1, 3);
        }
      }
      const cx = CL.getContext("2d");
      for (let i = 0; i < 9; i++) {
        const x = R() * W,
          y = H * (0.08 + R() * 0.4),
          s = 26 + R() * 40;
        for (const o of [-W, 0, W]) cloud(cx, x + o, y, s, i * 7 + 3);
      }
      [
        [f, 0.66, "#3496bd", "#52b2d2", 40, 62, 9, 14],
        [f, 0.72, "#2e86b8", "#4aa4cc", 50, 80, 10, 15],
        [f, 0.78, "#2569ab", "#3a86bd", 60, 95, 11, 16],
        [m, 0.88, "#1d4f8e", "#2f6fae", 80, 130, 14, 22],
        [m, 0.96, "#153b78", "#245a96", 100, 160, 16, 24],
        [n, 1.04, "#0f2859", "#1a427a", 120, 190, 28, 44],
        [n, 1.1, "#0b1b45", "#14305f", 130, 200, 40, 60],
      ].forEach(([c, bf, col, lt, h0, h1, s0, s1]) => {
        const base = (bf * H) | 0;
        c.fillStyle = col;
        c.fillRect(0, base, W, H - base);
        for (let x = -10; x < W + 10; x += s0 + R() * (s1 - s0))
          tree(c, x | 0, base, (h0 + R() * (h1 - h0)) | 0, col, lt, R);
      });
      comp = document.createElement("canvas");
      comp.width = W;
      comp.height = H;
      const q = comp.getContext("2d");
      q.drawImage(LY[0], 0, 0);
      q.drawImage(CL, 0, 0, W, H, 0, 0, W, H);
      q.drawImage(LY[1], 0, 0);
      q.drawImage(LY[2], 0, 0);
      q.drawImage(LY[3], 0, 0);
    }
    let alvo = 0,
      atual = 0;
    function par() {
      alvo = scrollY / Math.max(1, document.body.scrollHeight - innerHeight);
    }
    (function suave() {
      atual += (alvo - atual) * 0.08;
      LY.forEach(
        (c, i) =>
          (c.style.transform = `scale(1.08) translateY(${-atual * [0.2, 0.5, 0.8, 1.1][i] * innerHeight * 0.03}px)`),
      );
      requestAnimationFrame(suave);
    })();
    addEventListener("scroll", par, { passive: true });
    par();
    /* ===== VIDRO EMBAÇADO COM GOTAS ===== */
    const rc = $("#rain"),
      rx = rc.getContext("2d");
    let D = [];
    function rs() {
      rc.width = innerWidth;
      rc.height = innerHeight;
      forest();
    }
    rs();
    let lw = innerWidth,
      lh = innerHeight,
      tr;
    addEventListener("resize", () => {
      clearTimeout(tr);
      tr = setTimeout(() => {
        if (innerWidth != lw || Math.abs(innerHeight - lh) > 160) {
          lw = innerWidth;
          lh = innerHeight;
          rs();
        }
      }, 250);
    });
    function drop() {
      const big = Math.random() < 0.55;
      D.push({
        x: Math.random() * rc.width,
        y: Math.random() * rc.height,
        r: big ? 3.5 + Math.random() * 6 : 1.5 + Math.random() * 2,
        vy: big && Math.random() < 0.4 ? 0.3 + Math.random() * 1.2 : 0,
        age: 0,
        life: 400 + Math.random() * 600,
      });
    }
    function lens(d, k) {
      const w = d.r,
        h = d.r * 1.3,
        sx = comp.width / rc.width,
        sy = comp.height / rc.height;
      rx.save();
      rx.beginPath();
      rx.ellipse(d.x, d.y, w, h, 0, 0, 7);
      rx.clip();
      rx.translate(d.x, d.y);
      rx.scale(-1, -1);
      rx.drawImage(
        comp,
        (d.x - w / k) * sx,
        (d.y - h / k) * sy,
        ((2 * w) / k) * sx,
        ((2 * h) / k) * sy,
        -w,
        -h,
        2 * w,
        2 * h,
      );
      rx.restore();
    }
    (function loop() {
      rx.clearRect(0, 0, rc.width, rc.height);
      if (D.length < (innerWidth < 700 ? 55 : 150) && Math.random() < 0.5)
        drop();
      D = D.filter((d) => d.age < d.life && d.y < rc.height + 30);
      const sx = comp.width / rc.width,
        sy = comp.height / rc.height;
      for (const d of D) {
        d.age++;
        const a = Math.min(1, d.age / 25, (d.life - d.age) / 70);
        if (d.vy) {
          if (d.y0 == null) d.y0 = d.y;
          d.y += d.vy;
          if (Math.random() < 0.02) d.vy *= 0.4 + Math.random() * 1.2;
        }
        rx.globalAlpha = a;
        if (d.vy && d.y - d.y0 > 2) {
          const tw = d.r * 0.8;
          rx.drawImage(
            comp,
            (d.x - tw / 2) * sx,
            d.y0 * sy,
            tw * sx,
            (d.y - d.y0) * sy,
            d.x - tw / 2,
            d.y0,
            tw,
            d.y - d.y0,
          );
        }
        lens(d, 1.8);
        rx.lineWidth = 1;
        rx.strokeStyle = "rgba(235,247,255,.55)";
        rx.beginPath();
        rx.ellipse(d.x, d.y, d.r, d.r * 1.3, 0, 3.5, 4.9);
        rx.stroke();
        rx.strokeStyle = "rgba(0,8,25,.45)";
        rx.beginPath();
        rx.ellipse(d.x, d.y, d.r, d.r * 1.3, 0, 0.3, 1.9);
        rx.stroke();
        rx.fillStyle = "rgba(255,255,255,.6)";
        rx.beginPath();
        rx.arc(
          d.x - d.r * 0.35,
          d.y - d.r * 0.55,
          Math.max(0.6, d.r * 0.16),
          0,
          7,
        );
        rx.fill();
      }
      rx.globalAlpha = 1;
      requestAnimationFrame(loop);
    })();
  }
  function menuAtivo() {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting)
            document
              .querySelectorAll("nav a")
              .forEach((a) =>
                a.classList.toggle("on", a.hash == "#" + e.target.id),
              );
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("section").forEach((s) => io.observe(s));
  }
  const desenharPipeline = (E) => {
    $("#pipe").innerHTML = E.map(
      (e) => `<div class="st"><i>${e.icone}</i>${e.nome}</div>`,
    ).join("");
  };
  const RX =
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*")|(#\s*\w+)|\b(int|void|static|const|char|double|unsigned|struct|typedef|enum|for|while|do|if|else|break|continue|return|sizeof|switch|case|define)\b|\b(\d+)\b/g;
  const esc = (t) =>
    t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const colorir = (t) =>
    esc(t).replace(
      RX,
      (m, c, s, p, k) =>
        `<span class="${c ? "c1" : s ? "s" : p ? "p" : k ? "k" : "n"}">${m}</span>`,
    );
  const mostrarCodigo = (nome, t) => {
    $("#src").innerHTML = colorir(t);
    $("#fn").textContent = nome;
    $("#src").scrollTop = 0;
  };
  function abas(lista, fn) {
    const box = $("#abas");
    box.innerHTML = lista.map((n) => `<button>${n}</button>`).join("");
    const bs = [...box.children];
    bs.forEach(
      (b) =>
        (b.onclick = () => {
          bs.forEach((x) => x.classList.toggle("on", x == b));
          fn(b.textContent);
        }),
    );
    bs[0].classList.add("on");
  }
  const comando = (t) => {
    $("#cmd").textContent = "$ " + t;
  };
  const resetEtapas = () =>
    document.querySelectorAll(".st").forEach((n) => (n.className = "st"));
  const marcarEtapa = (i, est) => {
    document.querySelectorAll(".st")[i].className = "st " + est;
  };
  const status = (t) => {
      $("#td").textContent = t;
    },
    titulo = (t) => {
      $("#tt").textContent = t;
    };
  async function digitar(t) {
    const el = $("#term");
    el.textContent = "";
    const p = Math.max(1, (t.length / 90) | 0);
    for (let i = 0; i < t.length; i += p) {
      el.textContent = t.slice(0, i + p);
      await sleep(14);
    }
  }
  const P = $("#pk"),
    ativos = [];
  const fallback = () =>
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="hsl(${(Math.random() * 360) | 0} 70% 60%)" d="M2 1h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/><path fill="#fff" d="M2 3h1v1h-1zM5 3h1v1h-1z"/></svg>`,
    );
  const ESC = 1,
    MAX = 80,
    GRAV = 0.55; /* ESC = zoom do sprite; MAX = tamanho máximo (px) do maior lado */
  function addPokemon(src, x, y) {
    if (ativos.length >= (innerWidth < 700 ? 8 : 16))
      ativos.shift().el.remove();
    const el = new Image();
    el.className = "pk";
    el.style.visibility = "hidden";
    P.append(el);
    const o = {
      el,
      x: 0,
      y: -200,
      vy: 0,
      vx: (0.35 + Math.random() * 0.8) * (Math.random() < 0.5 ? -1 : 1),
      st: "fall",
      w: 72,
      h: 72,
      sq: 0,
      pausa: 0,
    };
    el.onload = () => {
      const nw = el.naturalWidth || 36,
        nh = el.naturalHeight || 36,
        k = Math.min(
          ESC,
          (MAX * (innerWidth < 700 ? 0.7 : 1)) / Math.max(nw, nh),
        );
      o.w = nw * k;
      o.h = nh * k;
      el.style.width = o.w + "px";
      el.style.height = o.h + "px";
      el.style.transformOrigin = "50% 100%";
      o.x = Math.max(
        0,
        Math.min(
          x == null ? Math.random() * innerWidth : x - o.w / 2,
          innerWidth - o.w,
        ),
      );
      o.y = y == null ? -o.h - 20 : Math.max(-o.h, y - o.h / 2);
      el.style.visibility = "visible";
      ativos.push(o);
    };
    el.onerror = () => {
      if (!el.dataset.f) {
        el.dataset.f = 1;
        el.src = fallback();
      }
    };
    el.src = src || fallback();
  }
  let ult = performance.now();
  (function fisica(t) {
    const dt = Math.min(2, (t - ult) / 16.67),
      chao = innerHeight;
    ult = t;
    for (const o of ativos) {
      if (o.st == "fall") {
        o.vy += GRAV * dt;
        o.y += o.vy * dt;
        if (o.y + o.h >= chao) {
          o.y = chao - o.h;
          o.sq = 1;
          if (o.vy > 6) o.vy = -o.vy * 0.35;
          else {
            o.vy = 0;
            o.st = "walk";
          }
        }
      } else if (o.st == "walk") {
        o.x += o.vx * dt;
        if (o.x < 0 || o.x > innerWidth - o.w) {
          o.vx *= -1;
          o.x = Math.max(0, Math.min(o.x, innerWidth - o.w));
        }
        if (Math.random() < 0.003) {
          o.st = "idle";
          o.pausa = 60 + Math.random() * 140;
        }
      } else if (--o.pausa <= 0) {
        o.st = "walk";
        if (Math.random() < 0.4) o.vx *= -1;
      }
      o.sq *= 0.88;
      o.el.style.transform = `translate(${o.x}px,${o.y}px) scale(${(o.vx > 0 ? -1 : 1) * (1 + o.sq * 0.16)},${1 - o.sq * 0.22})`;
    }
    requestAnimationFrame(fisica);
  })(performance.now());
  const IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    pause:
      '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
  };
  const botaoMusica = (on) => {
    $("#mus").innerHTML = on ? IC.pause : IC.play;
  };
  function faixa(t, a, id) {
    const np = $("#np");
    np.textContent = t;
    $("#au").textContent = a || "YouTube";
    if (id) $("#cap").src = "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg";
    requestAnimationFrame(() => {
      const d = np.scrollWidth - $("#inf").clientWidth;
      np.classList.toggle("mq", d > 0);
      np.style.setProperty("--d", -d + "px");
    });
  }
  const progresso = (c, d) => {
    $("#bi").style.width = d ? (100 * c) / d + "%" : "0";
  };
  const fecharInicio = () => $("#start").remove();
  function efeitos() {
    const pg = $("#prog");
    addEventListener(
      "scroll",
      () => {
        pg.style.transform = `scaleX(${scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`;
      },
      { passive: true },
    );
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    document
      .querySelectorAll(".tag,h1,h2,.sub,.card,.pipe,.win")
      .forEach((el, i) => {
        el.classList.add("rv");
        el.style.setProperty("--d", (i % 6) * 0.08 + "s");
        io.observe(el);
      });
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest && e.target.closest(".card");
      if (c) {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--mx", e.clientX - r.left + "px");
        c.style.setProperty("--my", e.clientY - r.top + "px");
      }
    });
    const fl = () => {
      const f = $("#flash");
      f.classList.remove("on");
      void f.offsetWidth;
      f.classList.add("on");
      setTimeout(fl, 12000 + Math.random() * 20000);
    };
    setTimeout(fl, 6000);
  }
  return {
    efeitos,
    iniciarFundo,
    menuAtivo,
    desenharPipeline,
    mostrarCodigo,
    abas,
    comando,
    resetEtapas,
    marcarEtapa,
    status,
    titulo,
    digitar,
    addPokemon,
    faixa,
    progresso,
    botaoMusica,
    fecharInicio,
  };
})();
