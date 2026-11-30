/* Mentafy — Thème Noël : neige qui tombe, guirlande lumineuse, collines enneigées.
   Les couleurs et le reste du thème sont dans css/27-noel.css (classe body.noel-on).
   Le thème est actif sur tous les écrans SAUF dans les jeux (noelIsGame) et peut être coupé dans Paramètres → Thème (PREF.noel).
   Dépend de : PREF (28-sons-prefs-effets.js), R (room en cours). Chargé AVANT 31-init-demarrage.js. */

var NOEL={cv:null,ctx:null,raf:0,fl:[],w:0,h:0,mode:"",t0:0,timer:0,lw:0};

/* Écrans de jeu où le thème ne doit PAS s'afficher : room en cours ou racine d'un jeu solo dans #app */
var NOEL_GAME_SEL="#app .cb,#app .chess-layout,#app .bm,#app .bomb,#app .wf,#app .wfs,#app .uno,#app .pdu,#app .mb,#app .fru,#app .wbw,#app .lf,#app .uc,#app #cv,#app .speed-game,.wf-theme";
function noelIsGame(){
  try{
    const a=document.getElementById("app");
    if(a&&a.classList.contains("mh"))return false;
    if(typeof R!=="undefined"&&R)return true;
    return !!document.querySelector(NOEL_GAME_SEL);
  }catch{return false}
}

function noelEnsure(){
  let fx=document.getElementById("noel-fx");
  if(fx)return fx;
  fx=document.createElement("div");fx.id="noel-fx";fx.setAttribute("aria-hidden","true");
  fx.innerHTML='<canvas id="noel-snow"></canvas><div id="noel-lights"></div>';
  document.body.appendChild(fx);
  const bg=document.querySelector(".bg");
  if(bg&&!bg.querySelector(".noel-hills")){const h=document.createElement("div");h.className="noel-hills";bg.appendChild(h)}
  NOEL.cv=document.getElementById("noel-snow");NOEL.ctx=NOEL.cv.getContext("2d");
  return fx;
}

/* ── Guirlande : fil en festons + ampoules placées sur la courbe ── */
function noelLights(){
  const box=document.getElementById("noel-lights");if(!box)return;
  const W=box.clientWidth||innerWidth;
  if(W===NOEL.lw&&box.firstChild)return;
  NOEL.lw=W;
  const S=Math.max(190,Math.min(280,W/5)),sag=13,n=Math.ceil(W/S)+1,cols=["#ff4d5e","#ffd166","#3ddc97","#5cc8ff","#ff9fd0"];
  let p="M0 4",b="";
  for(let s=0;s<n;s++){
    const x0=s*S;
    p+=" Q"+(x0+S/2)+" "+(4+2*sag)+" "+(x0+S)+" 4";
    for(let j=0;j<6;j++){
      const t=(j+.5)/6,x=x0+t*S,y=4+4*sag*t*(1-t),k=s*6+j;
      b+='<i style="left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;--c:'+cols[k%5]+';--d:'+(((k*37)%20)/10)+'s"></i>';
    }
  }
  box.innerHTML='<svg width="'+n*S+'" height="'+(sag+8)+'"><path d="'+p+'" fill="none" stroke-width="2"/></svg>'+b;
}

/* ── Neige : canvas plein écran, pointer-events:none ── */
function noelResize(){
  const c=NOEL.cv;if(!c)return;
  const w=c.clientWidth||innerWidth,h=c.clientHeight||innerHeight,d=Math.min(window.devicePixelRatio||1,2);
  NOEL.w=w;NOEL.h=h;c.width=Math.round(w*d);c.height=Math.round(h*d);
  NOEL.ctx.setTransform(d,0,0,d,0,0);
  const small=matchMedia("(max-width:700px)").matches,
    n=Math.max(28,Math.min(small?45:110,Math.round(w*h/(small?16000:13000))));
  while(NOEL.fl.length<n)NOEL.fl.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2.2+.8,v:Math.random()*28+22,p:Math.random()*6.28,s:Math.random()*.8+.3});
  NOEL.fl.length=n;
  NOEL.fl.forEach(f=>{f.x=Math.min(f.x,w);f.y=Math.min(f.y,h)});
}
function noelDraw(dt,t){
  const x=NOEL.ctx,w=NOEL.w,h=NOEL.h;
  x.clearRect(0,0,w,h);
  x.fillStyle="#fff";
  for(const f of NOEL.fl){
    if(dt){f.y+=f.v*dt;f.x+=Math.sin(t/1400+f.p)*f.s*22*dt;if(f.y>h+4){f.y=-4;f.x=Math.random()*w}if(f.x>w+4)f.x=-4;if(f.x<-4)f.x=w+4}
    x.globalAlpha=Math.min(.9,.32+f.r*.2);
    x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill();
  }
  x.globalAlpha=1;
}
function noelLoop(ts){
  NOEL.raf=requestAnimationFrame(noelLoop);
  if(document.hidden){NOEL.t0=ts;return}
  const dt=Math.min(.05,(ts-(NOEL.t0||ts))/1e3);NOEL.t0=ts;
  noelDraw(dt,ts);
}
function noelStop(){
  cancelAnimationFrame(NOEL.raf);NOEL.raf=0;NOEL.mode="";
  if(NOEL.ctx&&NOEL.cv)NOEL.ctx.clearRect(0,0,NOEL.w,NOEL.h);
}
function noelStart(){
  noelEnsure();
  const calm=(typeof PREF!=="undefined"&&PREF.anim==="min")||matchMedia("(prefers-reduced-motion:reduce)").matches,mode=calm?"calm":"snow";
  noelLights();
  if(NOEL.mode===mode)return;
  noelStop();NOEL.mode=mode;
  noelResize();
  if(calm){noelDraw(0,0);return}   /* animations réduites : quelques flocons fixes */
  NOEL.t0=0;NOEL.raf=requestAnimationFrame(noelLoop);
}

/* ── Active / coupe le thème selon l'écran affiché ── */
function noelSync(){
  const b=document.body;if(!b)return;
  const want=typeof PREF!=="undefined"&&!!PREF.noel&&!PREF.hw&&!noelIsGame();
  if(want!==b.classList.contains("noel-on"))b.classList.toggle("noel-on",want);
  want?noelStart():noelStop();
}
function noelSoon(){
  if(NOEL.timer)return;
  NOEL.timer=setTimeout(()=>{NOEL.timer=0;noelSync()},180);
}

(function noelInit(){
  try{
    noelEnsure();
    const app=document.getElementById("app");
    if(app)new MutationObserver(noelSoon).observe(app,{childList:true,attributes:true,attributeFilter:["class"]});
    let rt=0;
    addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(document.body.classList.contains("noel-on")){noelResize();noelLights()}},200)});
    noelSync();
    setTimeout(noelSync,600);   /* l'appli peut afficher son premier écran juste après le chargement */
  }catch(e){console.error(e)}
})();
