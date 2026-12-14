/* CONTROLLER: liga eventos do usuário ao Model e à View */
(() => {
  const {
      Model: M,
      View: V,
      Viz: VZ,
      ViewRelatorio: VR,
      ViewCronometro: VC,
    } = App,
    $ = (s) => document.querySelector(s),
    sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let yt,
    on = false,
    want = false,
    busy = false;
  const pronto = M.init();
  /* --- música (player do YouTube) --- */
  document.head.append(
    Object.assign(document.createElement("script"), {
      src: "https://www.youtube.com/iframe_api",
    }),
  );
  window.onYouTubeIframeAPIReady = async () => {
    await pronto;
    yt = new YT.Player("yt", {
      height: "1",
      width: "1",
      videoId: M.track(0),
      playerVars: { controls: 0 },
      events: {
        onReady: (e) => {
          e.target.setVolume(M.volume);
          if (want) e.target.playVideo();
        },
        onStateChange: (e) => {
          if (e.data == 0) go(1);
          if (e.data == 5) {
            /* vídeo carregado (pausado): já mostra o nome da faixa */
            const d = e.target.getVideoData();
            if (d && d.title) V.faixa(d.title, d.author, d.video_id);
          }
          if (e.data == 1) {
            const d = yt.getVideoData();
            V.faixa(d.title, d.author, d.video_id);
            on = true;
            V.botaoMusica(true);
          }
          if (e.data == 2) {
            on = false;
            V.botaoMusica(false);
          }
        },
      },
    });
  };
  function go(d) {
    if (!yt || !yt.loadVideoById) return;
    yt.loadVideoById(M.track(d));
    yt.setVolume(M.volume);
    on = true;
    V.botaoMusica(true);
  }
  /* a música começa pausada: só toca quando a pessoa clicar em ▶ */
  $("#start").onclick = () => V.fecharInicio();
  $("#mus").onclick = () => {
    if (!yt || !yt.playVideo) {
      /* player ainda carregando: guarda o pedido e toca quando ficar pronto */
      want = !want;
      V.botaoMusica(want);
      return;
    }
    on ? yt.pauseVideo() : yt.playVideo();
    on = !on;
    V.botaoMusica(on);
  };
  setInterval(() => {
    if (yt && yt.getCurrentTime && on)
      V.progresso(yt.getCurrentTime(), yt.getDuration());
  }, 500);
  $("#bar").onclick = (e) => {
    if (!yt || !yt.seekTo) return;
    const r = e.currentTarget.getBoundingClientRect();
    yt.seekTo(yt.getDuration() * ((e.clientX - r.left) / r.width), true);
  };
  $("#vol").oninput = (e) => {
    M.setVolume(+e.target.value);
    if (yt && yt.setVolume) yt.setVolume(+e.target.value);
  };
  pronto.then(() => ($("#vol").value = M.volume));
  V.botaoMusica(false);
  $("#prev").onclick = () => go(-1);
  $("#next").onclick = () => go(1);
  /* --- compilação (animação na floresta) --- */
  async function compilar() {
    if (busy) return;
    busy = true;
    const E = M.etapas();
    V.resetEtapas();
    VZ.reset();
    V.status("compilando…");
    for (let i = 0; i < E.length; i++) {
      V.marcarEtapa(i, "on");
      VZ.ir(i);
      V.titulo(E[i].cmd);
      await V.digitar(E[i].saida);
      await sleep(1100);
      V.marcarEtapa(i, "ok");
    }
    V.status("concluído ✔");
    busy = false;
  }
  $("#run").onclick = compilar;
  $("#go").onclick = () => VC.executar();
  /* --- pokémon --- */
  async function chamar(x, y) {
    V.addPokemon(await M.sprite(), x, y);
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("button,a,nav,#start")) chamar(e.clientX, e.clientY);
  });
  /* --- inicialização --- */
  V.iniciarFundo();
  V.efeitos();
  V.menuAtivo();
  M.carregar()
    .then(() => {
      V.abas(M.ARQUIVOS, (n) => V.mostrarCodigo(n, M.fonte(n)));
      V.mostrarCodigo("main.c", M.fonte("main.c"));
      V.comando(M.comando());
      V.desenharPipeline(M.etapas());
      VZ.iniciar();
      VC.montar(M);
      VR.tabelas(M);
      VR.graficos(M);
      VR.analise(M);
      VR.notas(M);
    })
    .catch(() =>
      V.status("abra pelo servidor (npm start) para carregar os arquivos"),
    );
  for (let i = 0; i < 3; i++) setTimeout(() => chamar(), i * 700);
})();
