/* CONTROLLER: liga eventos do usuário ao Model e à View */
(()=>{
const {Model:M,View:V}=App,$=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let yt,on=false,want=false,busy=false;const pronto=M.init();
/* --- música (player do YouTube) --- */
document.head.append(Object.assign(document.createElement('script'),{src:'https://www.youtube.com/iframe_api'}));
window.onYouTubeIframeAPIReady=async()=>{await pronto;
  yt=new YT.Player('yt',{height:'1',width:'1',videoId:M.track(0),playerVars:{controls:0},events:{onReady:e=>{e.target.setVolume(M.volume);if(want)e.target.playVideo()},onStateChange:e=>{if(e.data==0)go(1);if(e.data==1)V.nomeFaixa(yt.getVideoData().title)}}})};
function go(d){if(!yt||!yt.loadVideoById)return;yt.loadVideoById(M.track(d));yt.setVolume(M.volume);on=true;V.botaoMusica(true)}
$('#start').onclick=()=>{V.fecharInicio();want=on=true;if(yt&&yt.playVideo){yt.setVolume(M.volume);yt.playVideo()}};
$('#mus').onclick=()=>{if(!yt||!yt.playVideo)return;on?yt.pauseVideo():yt.playVideo();on=!on;V.botaoMusica(on)};
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
/* --- compilação --- */
async function compilar(){if(busy)return;busy=true;M.setCode(V.lerCodigo());V.status('chamando o gcc…');await M.real().catch(()=>{});
  const E=M.etapas();V.resetEtapas();
  for(let i=0;i<E.length;i++){V.marcarEtapa(i,'on');V.titulo(E[i].cmd);await V.digitar(E[i].saida);await sleep(500);V.marcarEtapa(i,'ok')}
  V.status('concluído ✔');busy=false}
$('#run').onclick=compilar;
/* --- pokémon --- */
async function chamar(x,y){V.addPokemon(await M.sprite(),x,y)}
document.addEventListener('click',e=>{if(!e.target.closest('button,a,nav,#start'))chamar(e.clientX,e.clientY)});
/* --- inicialização --- */
V.iniciarFundo();V.efeitos();V.menuAtivo();V.desenharPipeline(M.etapas());V.mostrarCodigo(M.getCode());
M.loadRemoteCode().then(t=>t&&V.mostrarCodigo(t));
for(let i=0;i<3;i++)setTimeout(()=>chamar(),i*700);
})();
