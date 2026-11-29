/* VIEW da compilação: "Vagalumes na floresta".
 * Cada vagalume é um pedaço do código (1 a cada 5 linhas). Eles saem das árvores (os arquivos),
 * passam pelas 4 lanternas (pré-processador, compilador, assembler, linker) e, no fim,
 * chocam o ovo: o executável nasce como um Pokémon. */
window.App=window.App||{};
App.Viz=(()=>{
const cv=document.querySelector('#viz'),cx=cv.getContext('2d');
const REF=[.36,.52,.68,.84];                 /* posição (fração da largura) das lanternas */
let W=0,H=0,alvo=0,lan=[0,0,0,0],luz=[0,0,0,0],choco=0,vis=true,F=[],arq=[],ult=0,spr=null,sprOk=false;
const rnd=(a,b)=>a+Math.random()*(b-a);
function medir(){const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
const arvX=i=>W*(.04+.2*(i+.5)/arq.length);
function iniciar(){arq=App.Model.arquivos();medir();F=[];
  arq.forEach((f,i)=>{for(let k=0;k<Math.ceil(f.linhas/5);k++)F.push({i,x:arvX(i)+rnd(-18,18),y:H*.55+rnd(-60,30),k:rnd(.012,.05),fa:rnd(0,6.3),am:rnd(3,9),o:[rnd(-26,26),rnd(-26,26)]})});
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
  addEventListener('resize',()=>{medir();iniciar2()});requestAnimationFrame(frame)}
const iniciar2=()=>F.forEach(f=>{f.x=arvX(f.i)+rnd(-18,18);f.y=H*.55+rnd(-60,30)});
function ir(i){alvo=i;if(i>=1&&i<=4)lan[i-1]=1;
  if(i==5){choco=0;spr=new Image();sprOk=false;spr.onload=()=>sprOk=true;
    spr.src='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/'+(1+Math.random()*649|0)+'.png';
    setTimeout(()=>choco=1,1500)}}
function reset(){alvo=0;lan=[0,0,0,0];choco=0}
function pino(x,base,h){cx.fillStyle='#0b2a2e';for(let y=0;y<h;y+=3){const w=(y/h)*h*.28+2;cx.fillRect(x-w,base-h+y,w*2,3)}
  cx.fillStyle='#1d5a4e';for(let y=0;y<h;y+=3)cx.fillRect(x-(y/h)*h*.28-2,base-h+y,2,3);cx.fillStyle='#2a1c14';cx.fillRect(x-2,base,4,6)}
function frame(ts){requestAnimationFrame(frame);if(!vis||!W)return;
  const dt=Math.min(2,(ts-(ult||ts))/16.67),t=ts/1000;ult=ts;cx.clearRect(0,0,W,H);
  const chao=H*.8,ovx=W*.94,ovy=chao-20,peq=W<520;
  const g=cx.createLinearGradient(0,chao,0,H);g.addColorStop(0,'rgba(8,30,28,.85)');g.addColorStop(1,'rgba(2,10,12,.9)');cx.fillStyle=g;cx.fillRect(0,chao,W,H);
  cx.fillStyle='rgba(16,240,138,.35)';cx.fillRect(0,chao,W,1);
  /* árvores = arquivos */
  arq.forEach((f,i)=>{pino(arvX(i),chao,peq?60:78);if(!peq){cx.fillStyle=f.cor;cx.font='10px Inter,sans-serif';cx.textAlign='center';cx.fillText(f.nome,arvX(i),chao+14+(i%2)*13)}});
  /* lanternas = etapas */
  const E=App.Model.etapas();
  REF.forEach((r,i)=>{luz[i]+=(lan[i]-luz[i])*.07*dt;const x=W*r,y=H*.42,l=luz[i];
    cx.fillStyle='#2a1c14';cx.fillRect(x-2,y+10,4,chao-y-10);
    const gl=cx.createRadialGradient(x,y,0,x,y,16+34*l);gl.addColorStop(0,`rgba(255,230,140,${.15+.6*l})`);gl.addColorStop(1,'rgba(255,230,140,0)');
    cx.fillStyle=gl;cx.beginPath();cx.arc(x,y,16+34*l,0,7);cx.fill();
    cx.fillStyle=l>.5?'#ffe38a':'#5a4a2a';cx.fillRect(x-7,y-9,14,18);cx.fillStyle='rgba(0,0,0,.45)';cx.fillRect(x-7,y-1,14,2);
    if(!peq&&E[i+1]){cx.textAlign='center';cx.font='11px Inter,sans-serif';cx.fillStyle=l>.5?'#10f08a':'#5f7f74';cx.fillText(E[i+1].nome,x,y-26);
      cx.fillStyle=`rgba(223,247,238,${.2+.7*l})`;cx.fillText(l>.3?E[i+1].rotulo:'',x,y+34)}});
  /* ovo / Pokémon */
  const tremer=alvo==5&&!choco?Math.sin(t*38)*.1:0;cx.save();cx.translate(ovx,ovy);cx.rotate(tremer);
  cx.fillStyle=alvo==5?'#f1fff6':'#6b8c80';cx.beginPath();cx.ellipse(0,0,15,19,0,choco?0:0,choco?Math.PI:7);cx.fill();
  if(!choco){cx.fillStyle='#10f08a';cx.fillRect(-7,-6,4,4);cx.fillRect(3,2,4,4);cx.fillRect(-3,9,3,3)}cx.restore();
  if(choco&&sprOk){const s=Math.min(64,spr.naturalWidth*.8),h=spr.naturalHeight*s/spr.naturalWidth;cx.imageSmoothingEnabled=false;
    cx.drawImage(spr,ovx-s/2,ovy-h-4-Math.abs(Math.sin(t*3))*8,s,h);cx.textAlign='center';cx.font='11px Inter,sans-serif';cx.fillStyle='#10f08a';cx.fillText('ordenacao pronto!',ovx,ovy+30)}
  else if(!peq){cx.textAlign='center';cx.font='11px Inter,sans-serif';cx.fillStyle='#8fb3a6';cx.fillText('executável',ovx,ovy+34)}
  /* vagalumes */
  cx.globalCompositeOperation='lighter';
  F.forEach(f=>{let tx,ty;
    if(alvo==0){tx=arvX(f.i)+f.o[0];ty=H*.5+f.o[1]*1.5}else if(alvo<=4){tx=W*REF[alvo-1]+f.o[0]*.8;ty=H*.42+f.o[1]*.8}else{tx=ovx+f.o[0]*(choco?2.2:.5);ty=ovy+f.o[1]*(choco?1.4:.4)-(choco?30:0)}
    f.x+=(tx-f.x)*f.k*dt;f.y+=(ty-f.y)*f.k*dt;
    const x=f.x+Math.sin(t*2+f.fa)*f.am*.5,y=f.y+Math.cos(t*1.6+f.fa)*f.am*.5,c=alvo>=2?'#c8ffe6':arq[f.i].cor;
    cx.fillStyle=c;cx.globalAlpha=.16;cx.beginPath();cx.arc(x,y,9,0,7);cx.fill();cx.globalAlpha=.55+.4*Math.sin(t*3+f.fa);cx.beginPath();cx.arc(x,y,2.2,0,7);cx.fill()});
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
return{iniciar,ir,reset};
})();
