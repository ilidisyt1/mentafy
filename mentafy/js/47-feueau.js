/* Mentafy — Jeu MENTÉLÉMENT (anciennement Feu & Eau) (fe*) : coopération 2 joueurs EN LIGNE. Un joueur incarne le FEU, l'autre l'EAU.
   Chacun doit rejoindre sa porte : le feu traverse la lave, l'eau traverse l'eau, l'acide tue les deux.
   Plaques à presser (l'un tient, l'autre passe), portes, ascenseurs, ponts sur l'acide… 8 niveaux de plus en plus durs.
   Réseau : chaque joueur simule SON personnage et publie sa position (~15 fois/s) dans rooms/CODE/fep/ID ; l'état de la partie
   (niveau, essai, chrono, scores) est dans rooms/CODE/fe. Les plaques/portes sont recalculées localement depuis les 2 positions.
   Niveaux : tableau LEVELS ci-dessous (caractères : # mur · ~ eau · L lave · G acide · F porte du feu · W porte de l'eau · 1 départ feu · 2 départ eau
   · a-d plaques de groupe 0-3 ; gems = [ligne,col,'r' rouge feu | 'b' bleu eau] ; gates = [col,ligne,larg,haut,groupe,dx,dy] en cases : la barrière
   bouge de (dx,dy) cases quand une plaque du groupe est pressée). Grille 25×14. Styles : css/31-feueau.css. Chargé AVANT 31. */
(function(){
"use strict";
const T=32,CW=25,CH=14,PW=20,PH=28,SPD=3.1,JV=10.4,GRV=.55,MFALL=12,GSP=.03,STEP=1000/60,
  GCOL=["#f5c542","#b57bff","#3dd6c6","#ff7aa8"],
  LEVELS=[{"n":"Premiers pas","g":["#########################","#                       #","#                       #","#                       #","#                       #","#                       #","#                       #","#                       #","#                       #","#                       #","#                    F W#","# 1 2                F W#","#######~~~####LLL########","#########################"],"gems":[[12,15,"r"],[12,8,"b"],[11,11,"r"],[11,19,"b"]],"gates":[]},{"n":"L'escalier","g":["#########################","#                       #","#                       #","#                       #","#                     FW#","#                     FW#","#              ##~~#LL###","#              ##########","#        #####          #","#        #####          #","#   ####                #","# 12####                #","#########~~##############","#########################"],"gems":[[6,20,"r"],[6,17,"b"],[7,10,"r"],[7,12,"b"],[9,5,"r"],[9,6,"b"],[12,9,"b"]],"gates":[]},{"n":"Le portail","g":["#########################","#           #           #","#           #           #","#           #           #","#           #           #","#           #           #","#           #           #","#                       #","#                       #","#                       #","#                     FW#","# 12  a        a      FW#","#########~~########LL####","#########################"],"gems":[[12,20,"r"],[12,9,"b"],[11,8,"r"],[11,17,"b"]],"gates":[[12,7,1,5,0,0,-5]]},{"n":"Ascenseurs","g":["#########################","#                       #","#                       #","#                     FW#","#                     FW#","#       ######~~#   #####","#       #########   #####","#                       #","#                       #","#                       #","#                       #","#1a2                    #","#####   ##LLL####   #####","#########################"],"gems":[[4,12,"b"],[4,20,"b"],[12,11,"r"],[4,14,"b"],[4,16,"r"],[5,15,"b"],[11,13,"b"]],"gates":[[5,12,3,1,0,0,-7],[17,12,3,1,1,0,-7]]},{"n":"Pont d'acide","g":["#########################","#                       #","#                       #","#                       #","#                       #","#                       #","#                       #","#                       #","#                     FW#","#                     FW#","#                     ###","#12 a         a       ###","######LL#GGGG###LL#~~####","#########################"],"gems":[[12,19,"b"],[12,16,"r"],[11,13,"r"],[11,21,"b"],[11,8,"b"]],"gates":[[9,13,4,1,0,0,-1]]},{"n":"La chaîne","g":["#########################","#        #       #      #","#        #       #      #","#        #       #      #","#        #       #      #","#        #       #      #","#        #       #      #","#                       #","#                       #","#                       #","#                     FW#","#12   a    a          FW#","###LL#######~~#######G###","#########################"],"gems":[[11,15,"b"],[11,19,"b"],[12,3,"r"],[12,12,"b"],[11,7,"b"],[11,14,"r"],[11,20,"r"],[11,5,"b"]],"gates":[[9,7,1,5,0,0,-5],[17,7,1,5,1,0,-5]]},{"n":"Les colonnes","g":["#########################","#                       #","#                       #","# FW                    #","# FW                    #","#######LL##~~##G###     #","###################     #","#                    ####","#                    ####","#                ### ####","#                ### ####","#12          ### ### ####","#####LL##~~##############","#########################"],"gems":[[12,6,"r"],[12,9,"b"],[5,8,"r"],[5,11,"b"],[4,10,"r"],[4,13,"b"],[10,14,"b"],[8,18,"r"],[6,22,"b"]],"gates":[]},{"n":"Grand temple","g":["#########################","#                       #","#                       #","#                     FW#","#                     FW#","#       ####~~#L#   #####","#       #########   #####","#                       #","#                       #","#                       #","#                       #","#1a2                    #","#####   ##GGG#~~#   #####","#########################"],"gems":[[4,10,"b"],[4,20,"b"],[4,9,"r"],[4,14,"b"],[5,12,"b"],[5,15,"r"],[11,15,"b"],[12,11,"r"]],"gates":[[5,12,3,1,0,0,-7],[17,12,3,1,1,0,-7]]}];

/* ═════════════════ CŒUR (physique, sans DOM : testable) ═════════════════ */
function parse(def){
  const L={def,n:def.n,sol:new Uint8Array(CW*CH),lq:new Uint8Array(CW*CH),gems:def.gems.map(([r,c,t])=>({r,c,t,x:c*T+T/2,y:r*T+T/2})),plates:[],doors:{},sp:{},gates:[]},dr={F:[],W:[]};
  def.g.forEach((row,r)=>{for(let c=0;c<CW;c++){
    const ch=row[c],i=r*CW+c;
    if(ch==="#")L.sol[i]=1;
    else if(ch==="~")L.lq[i]=1;else if(ch==="L")L.lq[i]=2;else if(ch==="G")L.lq[i]=3;
    else if(ch==="F"||ch==="W")dr[ch].push([c,r]);
    else if(ch==="1")L.sp.F=[c,r];else if(ch==="2")L.sp.W=[c,r];
    else if(ch>="a"&&ch<="d")L.plates.push({c,r,g:ch.charCodeAt(0)-97});
  }});
  for(const k of["F","W"]){const a=dr[k],r0=Math.min(...a.map(x=>x[1])),r1=Math.max(...a.map(x=>x[1]));L.doors[k]={x:a[0][0]*T,y:r0*T,w:T,h:(r1-r0+1)*T}}
  L.gates=def.gates.map(([c,r,w,h,g,dx,dy])=>({x0:c*T,y0:r*T,x:c*T,y:r*T,w:w*T,h:h*T,g,dx:dx*T,dy:dy*T,t:0}));
  return L;
}
function hit(L,x,y,w,h){
  const c0=Math.floor(x/T),c1=Math.floor((x+w-.001)/T),r0=Math.floor(y/T),r1=Math.floor((y+h-.001)/T);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){if(c<0||c>=CW||r<0||r>=CH||L.sol[r*CW+c])return true}
  for(const g of L.gates)if(x<g.x+g.w&&x+w>g.x&&y<g.y+g.h&&y+h>g.y)return true;
  return false;
}
function spawn(L,el){const s=L.sp[el];return{x:s[0]*T+(T-PW)/2,y:(s[1]+1)*T-PH-.01,vx:0,vy:0,on:false,coy:0,f:1,wk:0}}
function step(L,p,i){
  const d=(i.r?1:0)-(i.l?1:0);
  p.vx=d*SPD;d&&(p.f=d,p.wk+=.35);
  p.coy=p.on?6:p.coy-1;
  if(i.j&&p.coy>0){p.vy=-JV;p.coy=0;p.on=false}
  p.vy=Math.min(MFALL,p.vy+GRV);
  let n=Math.ceil(Math.abs(p.vx)),sx=n?p.vx/n:0;
  for(let k=0;k<n;k++){if(!hit(L,p.x+sx,p.y,PW,PH))p.x+=sx;else break}
  n=Math.ceil(Math.abs(p.vy));const sy=p.vy/n;p.on=false;
  for(let k=0;k<n;k++){if(!hit(L,p.x,p.y+sy,PW,PH))p.y+=sy;else{if(p.vy>0)p.on=true;p.vy=0;break}}
}
/* 0 = vivant · 1/2/3 = tué par eau / lave / acide */
function dead(L,p,el){
  const x0=p.x+3,x1=p.x+PW-3,y0=p.y+6,y1=p.y+PH,c0=Math.floor(x0/T),c1=Math.floor(x1/T),r0=Math.floor(y0/T),r1=Math.floor((y1-.01)/T);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    if(c<0||c>=CW||r<0||r>=CH)continue;
    const q=L.lq[r*CW+c];if(!q)continue;
    if(y1>r*T+9&&y0<r*T+T&&(q===3||q===1&&el==="F"||q===2&&el==="W"))return q;
  }
  return 0;
}
function inDoor(L,p,el){const d=L.doors[el],cx=p.x+PW/2,cy=p.y+PH/2;return cx>d.x&&cx<d.x+d.w&&cy>d.y-4&&cy<d.y+d.h+4}
function platePressed(pl,p){return p.x+PW-2>pl.c*T+2&&p.x+2<pl.c*T+T-2&&p.y+PH>=pl.r*T+T-8&&p.y<pl.r*T+T}
/* pls : [{x,y,loc}] — la barrière ne se ferme jamais sur le joueur local, et l'emporte s'il est dessus */
function gateStep(L,act,pls){
  for(const g of L.gates){
    const want=act[g.g]?1:0;if(g.t===want)continue;
    const nt=want?Math.min(1,g.t+GSP):Math.max(0,g.t-GSP),nx=g.x0+g.dx*nt,ny=g.y0+g.dy*nt,dy=ny-g.y,car=[];let block=false;
    for(const p of pls){
      if(!p.loc)continue;
      if(dy&&p.x+PW>g.x&&p.x<g.x+g.w&&Math.abs(p.y+PH-g.y)<=3.5)car.push(p);
      else if(p.x<nx+g.w&&p.x+PW>nx&&p.y<ny+g.h&&p.y+PH>ny)block=true;
    }
    if(block)continue;
    g.t=nt;g.x=nx;g.y=ny;for(const p of car)p.y+=dy;
  }
}
window.FE_CORE={LEVELS,parse,hit,spawn,step,dead,inDoor,platePressed,gateStep,T,CW,CH,PW,PH};

/* ═════════════════ PARTIE EN LIGNE ═════════════════ */
if(typeof LOBTIPS!=="undefined")LOBTIPS.feueau=["Le feu traverse la lave, l\u2019eau traverse l\u2019eau : l\u2019autre doit sauter par-dessus. L\u2019acide vert tue tout le monde !","Une plaque ouvre une barrière tant que quelqu\u2019un reste dessus : l\u2019un tient, l\u2019autre passe, puis on se relaie.","Si l\u2019un des deux meurt, le niveau recommence pour les deux. Parlez-vous dans le chat vocal ou à côté !","Les diamants rouges sont pour le feu, les bleus pour l\u2019eau. Ils ne sont pas obligatoires mais ils comptent dans le score."];

window.feNew=function(ids){return{ord:ids.slice(0,2),lv:0,ep:0,t0:now()+2200,dt:0,ld:0}};

let raf=0,last=0,acc=0,cur="",Lv=null,A={F:null,W:null},role="",oid={F:"",W:""},got=new Set,inp={l:0,r:0,j:0},kb={l:0,r:0,j:0},tc={l:0,r:0,j:0},
  keysOn=0,cvEl=null,ctx=null,SC=1,bgC=null,wallC=null,vigC=null,banner=null,lastSend=0,lastStr="",dieSent="",finSent="",deadHint="",tHud=0,flashE=0,tAnim=0;
const isSpec=()=>typeof SPEC!=="undefined"&&!!SPEC,
  fmt=ms=>{ms=Math.max(0,Math.round(ms/1e3));return Math.floor(ms/60)+":"+String(ms%60).padStart(2,"0")},
  gemTot=L=>L.gems.length,
  rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};

function sfxx(a,b,c){try{typeof sfx==="function"&&sfx(a,b,c)}catch{}}

function playHTML(){
  return`<div id="fewrap" class="fe g-feueau"><div class="fe-hud"><span class="fe-pill" id="fe-lv">Niveau 1</span><span class="fe-pill" id="fe-role"></span><span class="fe-pill" id="fe-tm">0:00</span><span class="fe-pill" id="fe-gm">\u{1F48E} 0</span><span class="fe-pill" id="fe-dt">\u2620\uFE0F 0</span></div>
  <div class="fe-stage"><canvas id="fe-cv" width="${CW*T}" height="${CH*T}"></canvas></div>
  <div class="fe-ctl" id="fe-ctl"><div class="fe-pad"><button type="button" data-k="l" aria-label="Gauche">\u25C0</button><button type="button" data-k="r" aria-label="Droite">\u25B6</button></div><button type="button" class="fe-jump" data-k="j" aria-label="Sauter">\u25B2</button></div>
  <div class="fe-help">\u2328\uFE0F \u2190 \u2192 (ou Q / D) pour bouger · \u2191 (ou Z / Espace) pour sauter · Ensemble, vous gagnez : vous perdez ensemble !</div></div>`;
}
function endHTML(){
  const F=R.fe,N=LEVELS.length;let tt=0,gg=0,gm=0;
  const rows=LEVELS.map((l,i)=>{const r=F.res&&F.res[i];if(!r)return"";tt+=r.t;gg+=r.g;gm+=gemTot(parse(l));return`<div class="fe-rk"><span class="nm">${i+1}. ${esc(l.n)}</span><small>\u{1F48E} ${r.g}/${gemTot(parse(l))}${r.d?" · \u2620\uFE0F "+r.d:""}</small><b>${fmt(r.t)}</b></div>`}).join("");
  const pf=R.players[F.ord[0]],pw=R.players[F.ord[1]];
  return`<div id="fewrap" class="fe g-feueau"><div class="card fe-end"><h2>\u{1F525}\u{1F4A7} Mentélément terminé !</h2><div class="fe-win">Bravo ${pf?esc(pf.name):"?"} &amp; ${pw?esc(pw.name):"?"} !</div>
  <div class="fe-big">${fmt(tt)}</div><div class="fe-tot"><span>\u{1F48E} ${gg}/${gm}</span><span>\u2620\uFE0F ${F.dt||0} morts</span><span>\u{1F3C1} ${N} niveaux</span></div><div class="fe-rks">${rows}</div>
  ${hostId(R)===myId?'<button id="again" style="width:100%">Rejouer</button>':'<small class="mute">L\u2019hôte peut relancer une partie.</small>'}</div></div>`;
}
window.feRender=function(){
  const F=R.fe;
  if(!F)return'<div class="card center">Chargement\u2026</div>';
  if(R.phase==="end")return endHTML();
  if($("#fe-cv")&&$("#fewrap"))return null;
  cur="";return playHTML();
};
window.feBind=function(){
  installKeys();
  const app=$("#app");
  if(app){
    const on=!!(R&&R.phase==="play");
    app.classList.toggle("fe-on",on);feLock(on);
    if(on){const f=app.firstElementChild;f&&!f.classList.contains("card")&&f.id!=="fewrap"&&f.classList.add("fe-hide");const c=app.querySelector(":scope>.card");c&&c.classList.add("fe-top")}
  }
  const ct=$("#fe-ctl");
  ct&&ct.querySelectorAll("[data-k]").forEach(b=>{
    const k=b.dataset.k,on=e=>{e.preventDefault&&e.preventDefault(),tc[k]=1,b.classList.add("on")},off=()=>{tc[k]=0,b.classList.remove("on")};
    b.onpointerdown=on,b.onpointerup=off,b.onpointercancel=off,b.onpointerleave=off,b.oncontextmenu=e=>e.preventDefault();
  });
  if(R&&R.phase==="end"&&celeb!==code+"fe"){celeb=code+"fe";typeof confetti==="function"&&confetti(innerWidth/2,innerHeight/3,100)}
  R&&R.phase==="play"&&!raf&&(last=0,raf=requestAnimationFrame(loop));
};
/* Pendant la partie : la page ne doit ni défiler ni "swiper" (molette, pavé tactile, glissement du doigt) */
function feLock(on){
  const h=document.documentElement,b=document.body;if(!h)return;
  const was=h.classList.contains("fe-lock");
  h.classList.toggle("fe-lock",!!on);b&&b.classList.toggle("fe-lock",!!on);
  if(on&&!was){try{window.scrollTo(0,0)}catch{}}
}
function installKeys(){
  if(keysOn)return;keysOn=1;
  const stop=e=>{if(R&&R.game==="feueau"&&R.phase==="play"&&e.target&&e.target.closest&&e.target.closest("#fewrap"))e.preventDefault()};
  addEventListener("wheel",stop,{passive:false});addEventListener("touchmove",stop,{passive:false});
  addEventListener("gesturestart",stop,{passive:false});
  const map=k=>({ArrowLeft:"l",q:"l",a:"l",Q:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"j",z:"j",Z:"j",w:"j",W:"j"," ":"j"})[k],
    act=e=>R&&R.game==="feueau"&&R.phase==="play"&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||"");
  addEventListener("keydown",e=>{if(!act(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=map(e.key);k&&(kb[k]=1,e.preventDefault())});
  addEventListener("keyup",e=>{const k=map(e.key);k&&(kb[k]=0)});
  addEventListener("blur",()=>{kb.l=kb.r=kb.j=0;tc.l=tc.r=tc.j=0});
}

/* ───── Chargement d'un niveau / d'un nouvel essai ───── */
function load(F,k){
  const prev=cur;cur=k;Lv=parse(LEVELS[Math.min(F.lv,LEVELS.length-1)]);got=new Set();finSent=dieSent="";acc=0;
  oid={F:F.ord[0],W:F.ord[1]};role=isSpec()?"":oid.F===myId?"F":oid.W===myId?"W":"";
  A={};for(const el of["F","W"]){A[el]=Object.assign(spawn(Lv,el),{loc:el===role,d:0,rg:[],ix:0,iy:0,dead:0})}
  A.F.rx=A.F.x;A.F.ry=A.F.y;A.W.rx=A.W.x;A.W.ry=A.W.y;
  const t=now();
  if(F.ep===0){
    const pr=F.lv>0&&F.res&&F.res[F.lv-1];
    banner={until:t+2600,t1:"Niveau "+(F.lv+1)+" / "+LEVELS.length,t2:Lv.n,t3:pr?"\u2714 Niveau précédent : "+fmt(pr.t)+" · \u{1F48E} "+pr.g+(pr.d?" · \u2620\uFE0F "+pr.d:""):""};
    pr&&sfxx(660,.12);
  }else banner={until:t+1100,t1:"\u{1F480} Raté !",t2:F.why||"On recommence",t3:""};
  prev&&!F.ep&&0;
  bgC=wallC=vigC=null;PT=[];
}
function wantSC(){const w=cvEl&&cvEl.clientWidth||CW*T;return Math.min(3,Math.max(1,Math.round(w*(window.devicePixelRatio||1)/(CW*T)*4)/4))}
/* hash pseudo-aléatoire déterministe (même rendu à chaque partie, chez les deux joueurs) */
function hs(a,b,s){let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(s|0,1442695041))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return((h^(h>>>16))>>>0)/4294967296}
function archPath(c,x,y,w,h){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+Math.min(w/2,h));c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath()}

function buildLayers(){
  SC=wantSC();
  const W=CW*T,H=CH*T;
  const mk=()=>{const c=document.createElement("canvas");c.width=Math.round(W*SC);c.height=Math.round(H*SC);const x=c.getContext("2d");x.setTransform(SC,0,0,SC,0,0);return[c,x]};
  let [b,c]=mk();

  /* ── 1. FOND : nuit du temple, piliers lointains, étoiles, anneau de runes ── */
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1d2250");g.addColorStop(.55,"#131838");g.addColorStop(1,"#0a0d1e");c.fillStyle=g;c.fillRect(0,0,W,H);
  const gl=(x,y,r,col)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2)};
  gl(W*.1,H*.98,420,"rgba(255,110,40,.20)");gl(W*.9,H*.98,420,"rgba(50,150,255,.22)");gl(W*.5,H*.12,460,"rgba(140,110,255,.16)");
  for(let i=0;i<110;i++){const x=hs(i,1,7)*W,y=hs(i,2,7)*H*.85,s=hs(i,3,7);c.fillStyle="rgba(200,215,255,"+(.14+s*.5).toFixed(2)+")";const z=s>.88?2:1;c.fillRect(x,y,z,z)}
  c.save();c.translate(W/2,H*.4);c.strokeStyle="rgba(150,170,255,.075)";c.lineWidth=2;
  for(let k=0;k<3;k++){c.beginPath();c.arc(0,0,92+k*36,0,7);c.setLineDash(k===1?[3,9]:[28,12]);c.stroke()}
  c.setLineDash([]);c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4;c.moveTo(Math.cos(a)*60,Math.sin(a)*60);c.lineTo(Math.cos(a)*84,Math.sin(a)*84)}c.stroke();c.restore();
  for(let i=0;i<7;i++){
    const w=38+hs(i,4,3)*34,x=(i+.15+hs(i,5,3)*.7)*W/7-w/2,top=H*.16+hs(i,6,3)*H*.32;
    const pg=c.createLinearGradient(0,top,0,H);pg.addColorStop(0,"rgba(38,46,100,.60)");pg.addColorStop(1,"rgba(12,16,40,.75)");c.fillStyle=pg;
    c.beginPath();c.moveTo(x,H);c.lineTo(x,top+w/2);c.arc(x+w/2,top+w/2,w/2,Math.PI,0);c.lineTo(x+w,H);c.fill();
    c.strokeStyle="rgba(140,160,255,.10)";c.lineWidth=1.2;c.stroke();
    c.fillStyle=hs(i,7,3)>.5?"rgba(255,160,90,.16)":"rgba(110,170,255,.18)";rr(c,x+w/2-4,top+w/2+10,8,26,4);c.fill();
  }
  c.strokeStyle="rgba(255,255,255,.028)";c.lineWidth=1;
  for(let r=0;r<CH*2;r++){const y=r*16;c.beginPath();c.moveTo(0,y+.5);c.lineTo(W,y+.5);c.stroke();for(let x=(r%2)*16;x<W;x+=32){c.beginPath();c.moveTo(x+.5,y);c.lineTo(x+.5,y+16);c.stroke()}}
  bgC=b;

  /* ── 2. BLOCS : pierre taillée, mousse, vignes, fissures, runes lumineuses ── */
  [b,c]=mk();
  const S=(r,q)=>r<0||r>=CH||q<0||q>=CW||Lv.sol[r*CW+q];
  const plt=new Set(Lv.plates.map(p=>(p.r+1)*CW+p.c));
  for(let r=0;r<CH;r++)for(let q=0;q<CW;q++){
    if(!Lv.sol[r*CW+q])continue;
    const x=q*T,y=r*T,v=hs(q,r,1),eT=!S(r-1,q),eB=!S(r+1,q),eL=!S(r,q-1),eR=!S(r,q+1),inn=!(eT||eB||eL||eR),k=inn?.66:1;
    const bl=n=>Math.round(n*k);
    const gr=c.createLinearGradient(x,y,x,y+T);
    gr.addColorStop(0,"rgb("+bl(98+v*16)+","+bl(110+v*14)+","+bl(146+v*14)+")");gr.addColorStop(1,"rgb("+bl(60+v*10)+","+bl(70+v*10)+","+bl(100+v*10)+")");
    c.fillStyle=gr;c.fillRect(x,y,T,T);
    /* briques : 2 rangées décalées, chacune légèrement teintée et biseautée */
    const o0=(r%2)?8:24,o1=T-o0,sg=[[0,0,o0,16],[o0,0,T-o0,16],[0,16,o1,16],[o1,16,T-o1,16]];
    sg.forEach(([sx,sy,sw,sh],i)=>{
      const tv=hs(q*4+i,r,2)-.5;
      c.fillStyle=tv>0?"rgba(255,255,255,"+(tv*.16).toFixed(3)+")":"rgba(0,0,20,"+(-tv*.26).toFixed(3)+")";c.fillRect(x+sx,y+sy,sw,sh);
      c.fillStyle="rgba(255,255,255,.12)";c.fillRect(x+sx+1,y+sy+1,sw-2,1);c.fillRect(x+sx+1,y+sy+1,1,sh-2);
      c.fillStyle="rgba(4,8,24,.34)";c.fillRect(x+sx+1,y+sy+sh-2,sw-1,1.5);c.fillRect(x+sx+sw-2,y+sy+1,1.5,sh-1);
    });
    c.strokeStyle="rgba(5,9,26,.5)";c.lineWidth=1;c.beginPath();
    c.moveTo(x,y+16.5);c.lineTo(x+T,y+16.5);c.moveTo(x+o0+.5,y);c.lineTo(x+o0+.5,y+16);c.moveTo(x+o1+.5,y+16);c.lineTo(x+o1+.5,y+T);c.stroke();
    /* grains de pierre */
    c.fillStyle="rgba(255,255,255,.07)";for(let i=0;i<3;i++)c.fillRect(x+hs(q*3+i,r,9)*(T-3),y+hs(q*3+i,r,10)*(T-3),1.6,1.6);
    /* fissure */
    if(v>.9){c.strokeStyle="rgba(4,6,20,.6)";c.lineWidth=1;c.beginPath();c.moveTo(x+10,y+4);c.lineTo(x+14,y+12);c.lineTo(x+11,y+17);c.lineTo(x+16,y+27);c.stroke()}
    /* rune lumineuse */
    if(!eT&&hs(q,r,8)>.93){
      const col=hs(q,r,11)>.5?"#ffa45a":"#69c4ff";
      c.save();c.shadowColor=col;c.shadowBlur=9;c.strokeStyle=col;c.globalAlpha=.8;c.lineWidth=1.6;
      c.beginPath();c.moveTo(x+16,y+7);c.lineTo(x+23,y+16);c.lineTo(x+16,y+25);c.lineTo(x+9,y+16);c.closePath();c.moveTo(x+16,y+7);c.lineTo(x+16,y+25);c.stroke();
      c.fillStyle=col;c.beginPath();c.arc(x+16,y+16,1.8,0,7);c.fill();c.restore();
    }
    /* arêtes éclairées / ombrées là où le bloc touche le vide */
    if(eL){c.fillStyle="rgba(190,210,255,.20)";c.fillRect(x,y,1.6,T)}
    if(eR){c.fillStyle="rgba(0,0,12,.38)";c.fillRect(x+T-2,y,2,T)}
    if(eB){c.fillStyle="rgba(0,0,12,.5)";c.fillRect(x,y+T-3,T,3);c.fillStyle="rgba(150,170,255,.10)";c.fillRect(x,y+T-4,T,1)}
    if(eT){
      const deco=!plt.has(r*CW+q)&&!(r>0&&Lv.lq[(r-1)*CW+q]);
      /* mousse + herbe + fleurs */
      const mg=c.createLinearGradient(x,y,x,y+10);mg.addColorStop(0,"#a4e861");mg.addColorStop(.5,"#62b83c");mg.addColorStop(1,"#3a8228");
      c.fillStyle=mg;c.beginPath();c.moveTo(x,y);c.lineTo(x+T,y);
      for(let i=8;i>=0;i--)c.lineTo(x+i*4,y+5+hs(q*9+i,r,3)*5);
      c.closePath();c.fill();
      c.fillStyle="rgba(235,255,170,.75)";c.fillRect(x,y,T,2);
      c.fillStyle="rgba(0,40,0,.18)";for(let i=0;i<3;i++)c.fillRect(x+hs(q*3+i,r,12)*(T-6),y+4+hs(q,r+i,13)*4,5,1.5);
      for(let i=0;deco&&i<5;i++){
        const gx=x+2+hs(q*5+i,r,4)*(T-4),gh=3+hs(q*5+i,r,14)*4;
        c.fillStyle=i%2?"#8ed64e":"#6fc243";c.beginPath();c.moveTo(gx-1.6,y+.5);c.lineTo(gx+(hs(q+i,r,15)-.5)*2,y-gh);c.lineTo(gx+1.6,y+.5);c.fill();
      }
      if(deco&&hs(q,r,5)>.84){
        const fx=x+7+hs(q,r,6)*(T-14),fc=["#ff7aa8","#ffd54a","#ffffff","#c9a2ff"][Math.floor(hs(q,r,16)*4)];
        c.strokeStyle="#3f8a28";c.lineWidth=1.2;c.beginPath();c.moveTo(fx,y+1);c.lineTo(fx,y-3);c.stroke();
        c.fillStyle=fc;for(let p=0;p<5;p++){const a=p*1.2566;c.beginPath();c.arc(fx+Math.cos(a)*2,y-5+Math.sin(a)*2,1.5,0,7);c.fill()}
        c.fillStyle="#ffcf33";c.beginPath();c.arc(fx,y-5,1.1,0,7);c.fill();
      }
    }
    if(eB&&hs(q,r,17)>.5){
      const vx=x+5+hs(q,r,18)*(T-10),len=6+hs(q,r,19)*10;
      c.strokeStyle="#4a9632";c.lineWidth=1.6;c.beginPath();c.moveTo(vx,y+T-2);c.quadraticCurveTo(vx+3,y+T+len*.5,vx-1,y+T+len);c.stroke();
      c.fillStyle="#6fc243";c.beginPath();c.ellipse(vx-1,y+T+len,2.4,1.5,.6,0,7);c.fill();c.beginPath();c.ellipse(vx+2,y+T+len*.5,2,1.2,-.5,0,7);c.fill();
    }
  }
  wallC=b;

  /* ── 3. VIGNETTE (par-dessus tout) ── */
  [b,c]=mk();
  const vg=c.createRadialGradient(W/2,H/2,H*.38,W/2,H/2,W*.62);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(2,4,16,.55)");c.fillStyle=vg;c.fillRect(0,0,W,H);
  vigC=b;
}


/* ───── Boucle ───── */
function loop(ts){
  raf=0;
  const cv=$("#fe-cv");
  if(!R||R.game!=="feueau"||R.phase!=="play"||!R.fe||!cv){const a=$("#app");a&&a.classList.remove("fe-on");feLock(0);return}
  raf=requestAnimationFrame(loop);
  const F=R.fe,k=F.lv+"|"+F.ep;
  if(k!==cur||!Lv)load(F,k);
  if(cv!==cvEl){cvEl=cv;buildLayers();ctx=cv.getContext("2d");cv.width=Math.round(CW*T*SC);cv.height=Math.round(CH*T*SC)}
  else if(Math.abs(wantSC()-SC)>=.5){buildLayers();cv.width=Math.round(CW*T*SC);cv.height=Math.round(CH*T*SC)}
  if(!bgC)buildLayers();
  const dt=Math.min(50,last?ts-last:16);last=ts;acc+=dt;tAnim=ts/1000;
  let n=0;while(acc>=STEP&&n<5){tick(F);acc-=STEP;n++}
  acc>STEP*5&&(acc=0);
  netSend(F);draw();
  if(ts-tHud>250){tHud=ts;hud(F)}
}
function other(el){return el==="F"?"W":"F"}
function tick(F){
  if(!Lv)return;
  stepP();
  /* positions des autres (interpolées) */
  for(const el of["F","W"]){
    const a=A[el];
    if(a.loc)continue;
    const pk=R.fep&&R.fep[oid[el]];
    if(pk&&pk.k===cur){a.ix=pk.x;a.iy=pk.y;a.f=pk.f||1;a.d=pk.d?1:0;a.rg=typeof pk.g==="string"&&pk.g?pk.g.split(",").map(Number):[];a.mv=pk.m}
    else{a.ix=a.rx;a.iy=a.ry}
    a.rx+=(a.ix-a.rx)*.4;a.ry+=(a.iy-a.ry)*.4;
    a.x=a.rx;a.y=a.ry;
    a.vy=a.ry-(a.py===undefined?a.ry:a.py);a.py=a.ry;
    a.mv&&(a.wk+=.35);
  }
  /* plaques */
  const act={};
  for(const pl of Lv.plates)for(const el of["F","W"]){const a=A[el];if(!(a.loc&&a.dead)&&platePressed(pl,a)){act[pl.g]=1;pl.on=1;break}pl.on=0}
  for(const pl of Lv.plates){pl.on=0;for(const el of["F","W"]){const a=A[el];if(!(a.loc&&a.dead)&&platePressed(pl,a)){pl.on=1;break}}}
  gateStep(Lv,act,[A.F,A.W]);
  /* mon personnage */
  const a=A[role];
  if(role&&a&&!a.dead&&now()>=F.t0-600){
    const i={l:inp.l||kb.l||tc.l,r:inp.r||kb.r||tc.r,j:inp.j||kb.j||tc.j};
    step(Lv,a,i);
    a.mv=i.l||i.r?1:0;
    for(let g=0;g<Lv.gems.length;g++){
      const q=Lv.gems[g];
      if(q.t===(role==="F"?"r":"b")&&!got.has(g)&&Math.abs(a.x+PW/2-q.x)<15&&Math.abs(a.y+PH/2-q.y)<19){got.add(g);sfxx(880,.07);sfxx(1320,.07);burst(q.x,q.y,role==="F"?"#ff6a7a":"#6fd0ff",16,2.2)}
    }
    a.d=inDoor(Lv,a,role)?1:0;
    const dd=dead(Lv,a,role);
    if(dd){a.dead=dd;burst(a.x+PW/2,a.y+PH/2,role==="F"?"#ff8a2a":"#4db8ff",30,3.4);die(dd===3?"Tombé dans l\u2019acide !":dd===1?"Le feu n\u2019aime pas l\u2019eau !":"L\u2019eau n\u2019aime pas la lave !")}
  }else if(role&&a&&a.dead){}
  if(role)A[role].rg=[...got];
  fxActor("F",A.F);fxActor("W",A.W);
  /* niveau terminé : les deux dans leur porte */
  if(role&&finSent!==cur){
    const b=A[other(role)];
    if(A[role].d&&b.d&&!A[role].dead)finish(F)
  }
}
function die(why){
  if(dieSent===cur||!R||!R.fe)return;dieSent=cur;sfxx(130,.25,"sawtooth");
  const lv=R.fe.lv,ep=R.fe.ep;
  tx(c=>{const F=c.fe;if(!F||c.phase!=="play"||F.lv!==lv||F.ep!==ep)return;F.ep=ep+1;F.dt=(F.dt||0)+1;F.ld=(F.ld||0)+1;F.why=why;return c}).catch(()=>{});
}
function finish(F){
  finSent=cur;const lv=F.lv,ep=F.ep,g=A.F.rg.length+A.W.rg.length;
  tx(c=>{
    const P=c.fe;if(!P||c.phase!=="play"||P.lv!==lv||P.ep!==ep)return;
    P.res=P.res||{};P.res[lv]={t:Math.max(1,now()-P.t0),g,d:P.ld||0};
    if(lv+1>=LEVELS.length)c.phase="end";else{P.lv=lv+1;P.ep=0;P.t0=now()+2200;P.ld=0;P.why=null}
    return c;
  }).catch(()=>{finSent=""});
}
function netSend(F){
  if(!role||!A[role]||isSpec())return;
  const t=performance.now();if(t-lastSend<66)return;
  const a=A[role],o={k:cur,x:Math.round(a.x*2)/2,y:Math.round(a.y*2)/2,f:a.f,d:a.d?1:0,g:[...got].join(","),m:a.mv?1:0},s=JSON.stringify(o);
  if(s===lastStr&&t-lastSend<1200)return;
  lastSend=t;lastStr=s;
  roomRef&&roomRef.child("fep/"+myId).set(o).catch(()=>{});
}
function hud(F){
  const set=(id,v)=>{const e=$(id);e&&e.textContent!==v&&(e.textContent=v)};
  set("#fe-lv","Niveau "+(F.lv+1)+"/"+LEVELS.length+" · "+(Lv?Lv.n:""));
  const r=$("#fe-role");
  if(r){const v=role==="F"?"\u{1F525} Tu es le FEU":role==="W"?"\u{1F4A7} Tu es l\u2019EAU":"\u{1F440} Spectateur";r.textContent!==v&&(r.textContent=v,r.className="fe-pill "+(role==="F"?"fr":role==="W"?"wt":""))}
  set("#fe-tm","\u23F1\uFE0F "+fmt(now()-F.t0));
  const tg=Lv?gemTot(Lv):0,gc=Lv?(A.F.rg.length+A.W.rg.length):0;
  set("#fe-gm","\u{1F48E} "+gc+"/"+tg);
  set("#fe-dt","\u2620\uFE0F "+(F.dt||0));
}

/* ───── Particules (braises, gouttes, étincelles, poussière) ───── */
let PT=[];
function addP(x,y,vx,vy,life,col,sz,o){if(PT.length>340)PT.shift();PT.push(Object.assign({x,y,vx,vy,life,max:life,col,sz},o||{}))}
function burst(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(.4+Math.random())*(sp||2);addP(x,y,Math.cos(a)*s,Math.sin(a)*s-.6,26+Math.random()*24,col,1.6+Math.random()*2.2,{g:.05,sh:1})}}
function stepP(){for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g||0;p.vx*=p.fr||.98;if(--p.life<=0)PT.splice(i,1)}}
function drawP(c){
  c.save();c.globalCompositeOperation="lighter";
  for(const p of PT){const k=p.life/p.max;c.globalAlpha=Math.min(1,k*1.5);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,Math.max(.2,p.sz*(p.sh?k:.4+k*.6)),0,7);c.fill()}
  c.restore();
}
function fxActor(el,a){
  if(!a||a.loc&&a.dead)return;
  const cx=a.x+PW/2,by=a.y+PH,R2=Math.random;
  if(el==="F"){
    if(R2()<.3)addP(cx+(R2()-.5)*12,by-36-R2()*6,(R2()-.5)*.5,-.6-R2()*.8,28+R2()*20,R2()<.5?"#ff9a1f":"#ffd25a",1.2+R2()*1.9,{sh:1,fr:.99});
    if(a.mv&&R2()<.25)addP(cx-(a.f||1)*8,by-3,-(a.f||1)*.3,-.2,20,"#ff7a1a",1.8,{sh:1});
  }else{
    if(R2()<.14)addP(cx+(R2()-.5)*12,by-6,(R2()-.5)*.3,.4+R2()*.5,26+R2()*14,"#7fd6ff",1+R2()*1.5,{g:.04,sh:1});
    if(a.mv&&R2()<.22)addP(cx-(a.f||1)*8,by-3,-(a.f||1)*.4,-.3,22,"#9fe3ff",1.6,{g:.02,sh:1});
  }
  if((a.pv||0)>4.5&&a.vy<=.6){const col=el==="F"?"#ffb347":"#8fdcff";for(let i=0;i<8;i++)addP(cx+(R2()-.5)*14,by-1,(R2()-.5)*2.6,-R2()*1.1,18+R2()*12,col,1.5+R2()*1.6,{g:.03,sh:1})}
  a.pv=a.vy||0;
  if(a.d&&R2()<.35)addP(cx+(R2()-.5)*18,a.y+PH-4,(R2()-.5)*.4,-1-R2(),32,el==="F"?"#ffd27a":"#bfeaff",1.7,{sh:1});
}

/* ───── Décor animé ───── */
function drawMotes(c,t){
  const W=CW*T,H=CH*T;
  c.save();c.globalCompositeOperation="lighter";
  for(let i=0;i<28;i++){
    const sp=.4+hs(i,1,9)*.8,x=((hs(i,2,9)*W+Math.sin(t*.3*sp+i)*22)%W+W)%W,y=(((hs(i,3,9)*H-t*9*sp)%H)+H)%H,a=.10+.16*Math.pow(Math.sin(t*1.4+i),2);
    c.fillStyle=(i%3===0?"rgba(255,170,90,":i%3===1?"rgba(110,190,255,":"rgba(190,170,255,")+a.toFixed(3)+")";
    c.beginPath();c.arc(x,y,1.2+hs(i,4,9)*1.7,0,7);c.fill();
  }
  c.restore();
}

function drawLiquid(c,t){
  for(let r=0;r<CH;r++)for(let q=0;q<CW;q++){
    const k=Lv.lq[r*CW+q];if(!k)continue;
    const x=q*T,y=r*T+9,h=T-9;
    const P=k===1?["#6fd0ff","#1f78e8","#0b3a9c","#e3f7ff"]:k===2?["#ffe04a","#ff6a14","#b01a05","#fff4b0"]:["#dcff5a","#6cc51a","#2a620e","#f4ffb8"];
    const wy=xx=>y+Math.sin(t*2.4+xx*.28)*1.6+Math.sin(t*1.3+xx*.11)*1.2;
    if(k>1){
      const rgb=k===2?"255,120,30":"150,255,40",gg=c.createLinearGradient(0,y-20,0,y);
      gg.addColorStop(0,"rgba("+rgb+",0)");gg.addColorStop(1,"rgba("+rgb+","+(.24+Math.sin(t*3+q)*.06).toFixed(3)+")");
      c.fillStyle=gg;c.fillRect(x,y-20,T,20);
    }
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,P[0]);g.addColorStop(.35,P[1]);g.addColorStop(1,P[2]);
    c.fillStyle=g;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,wy(x));
    for(let i=1;i<=8;i++)c.lineTo(x+i*4,wy(x+i*4));
    c.lineTo(x+T,y+h);c.closePath();c.fill();
    /* crête brillante */
    c.strokeStyle=P[3];c.globalAlpha=.75;c.lineWidth=1.6;c.beginPath();c.moveTo(x,wy(x));for(let i=1;i<=8;i++)c.lineTo(x+i*4,wy(x+i*4));c.stroke();c.globalAlpha=1;
    /* reflets qui glissent */
    c.fillStyle="rgba(255,255,255,.16)";
    for(let i=0;i<2;i++){const lx=x+((t*(8+i*5)+q*13+i*17)%(T-10));rr(c,lx,y+5+i*6,8,2,1);c.fill()}
    /* bulles / braises */
    c.fillStyle=k===1?"rgba(230,250,255,.7)":k===2?"rgba(255,235,140,.85)":"rgba(235,255,160,.85)";
    const bx=x+((t*14+q*9+r*5)%24)+4,by=y+h-((t*10+q*7)%(h-3));c.beginPath();c.arc(bx,by,k===1?1.3:1.9,0,7);c.fill();
    if(k===1){const bx2=x+((t*9+q*5)%22)+5,by2=y+h-((t*7+q*11)%(h-3));c.beginPath();c.arc(bx2,by2,1.1,0,7);c.fill()}
  }
}

function drawGem(c,g,t){
  const f=g.t==="r",x=g.x,y=g.y+Math.sin(t*3+g.c)*2.2;
  const C=f?["#ffb0ba","#ff3b52","#a8112a"]:["#b8ecff","#35a8ff","#0f55c4"];
  c.save();
  const h=c.createRadialGradient(x,y,1,x,y,20);h.addColorStop(0,f?"rgba(255,80,100,.5)":"rgba(80,180,255,.5)");h.addColorStop(1,"rgba(0,0,0,0)");
  c.globalAlpha=.75+Math.sin(t*4+g.c)*.25;c.fillStyle=h;c.fillRect(x-20,y-20,40,40);c.globalAlpha=1;
  const P=(pts,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x+pts[0],y+pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(x+pts[i],y+pts[i+1]);c.closePath();c.fill()};
  P([-10,-2,-6,-8,-3,-2],C[1]);P([10,-2,6,-8,3,-2],C[1]);P([-6,-8,6,-8,3,-2,-3,-2],C[0]);
  P([-10,-2,-3,-2,0,10],C[1]);P([10,-2,3,-2,0,10],C[2]);P([-3,-2,3,-2,0,10],C[1]);
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1;c.beginPath();c.moveTo(x-6,y-8);c.lineTo(x+6,y-8);c.lineTo(x+10,y-2);c.lineTo(x,y+10);c.lineTo(x-10,y-2);c.closePath();c.stroke();
  /* étincelle */
  const s=Math.max(0,Math.sin(t*4+g.c*2));c.globalCompositeOperation="lighter";c.strokeStyle="rgba(255,255,255,"+(s*.9).toFixed(2)+")";c.lineWidth=1.4;
  const sx=x-3,sy=y-5,sz=2+s*4;c.beginPath();c.moveTo(sx-sz,sy);c.lineTo(sx+sz,sy);c.moveTo(sx,sy-sz);c.lineTo(sx,sy+sz);c.stroke();
  c.restore();
}

function drawDoors(c,t){
  for(const k of["F","W"]){
    const d=Lv.doors[k];
    archPath(c,d.x-3,d.y-5,d.w+6,d.h+5);
    const g=c.createLinearGradient(0,d.y-5,0,d.y+d.h);g.addColorStop(0,"#8290b4");g.addColorStop(1,"#3a4363");c.fillStyle=g;c.fill();
    c.strokeStyle="#141a2e";c.lineWidth=2;c.stroke();
    c.fillStyle="rgba(255,255,255,.18)";c.fillRect(d.x-3,d.y+14,2,d.h-14);
    c.fillStyle=k==="F"?"#ff9a3a":"#59b8ff";c.beginPath();c.moveTo(d.x+d.w/2-4,d.y-5);c.lineTo(d.x+d.w/2+4,d.y-5);c.lineTo(d.x+d.w/2,d.y+1);c.closePath();c.fill();
  }
  for(const k of["F","W"])portal(c,k,Lv.doors[k],A[k].d&&!A[k].dead,t);
}
function portal(c,k,d,on,t){
  const rgb=k==="F"?"255,138,42":"58,168,255",col=k==="F"?"#ff8a2a":"#3aa8ff";
  if(on){const h=c.createRadialGradient(d.x+d.w/2,d.y+d.h/2,4,d.x+d.w/2,d.y+d.h/2,70);h.addColorStop(0,"rgba("+rgb+",.5)");h.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=h;c.fillRect(d.x-60,d.y-50,d.w+120,d.h+100)}
  c.save();archPath(c,d.x,d.y-1,d.w,d.h+1);c.clip();
  c.fillStyle="#0a0e1e";c.fillRect(d.x,d.y-1,d.w,d.h+1);
  const g=c.createLinearGradient(0,d.y,0,d.y+d.h);
  if(on){g.addColorStop(0,"rgba("+rgb+",1)");g.addColorStop(1,"rgba(255,255,255,.95)")}else{g.addColorStop(0,"rgba("+rgb+",.42)");g.addColorStop(1,"rgba("+rgb+",.10)")}
  c.fillStyle=g;c.fillRect(d.x,d.y-1,d.w,d.h+1);
  for(let i=0;i<4;i++){
    const xx=d.x+((t*(on?26:10)+i*9)%(d.w+6))-3,lg=c.createLinearGradient(xx,0,xx+6,0);
    lg.addColorStop(0,"rgba(255,255,255,0)");lg.addColorStop(.5,"rgba(255,255,255,"+(on?.55:.18)+")");lg.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=lg;c.fillRect(xx,d.y,6,d.h);
  }
  c.restore();
  /* symbole */
  c.save();c.shadowColor=col;c.shadowBlur=on?18:7;
  const x=d.x+d.w/2,y=d.y+d.h/2-2+Math.sin(t*2+(k==="F"?0:2))*1.3,sg=c.createLinearGradient(0,y-12,0,y+12);
  if(k==="F"){sg.addColorStop(0,"#fff0b0");sg.addColorStop(1,"#ff5a14");c.fillStyle=sg;c.beginPath();c.moveTo(x,y-12);c.quadraticCurveTo(x+12,y+2,x+5,y+11);c.quadraticCurveTo(x,y+15,x-5,y+11);c.quadraticCurveTo(x-12,y+2,x,y-12);c.fill()}
  else{sg.addColorStop(0,"#f0fbff");sg.addColorStop(1,"#2f9bff");c.fillStyle=sg;c.beginPath();c.moveTo(x,y-12);c.bezierCurveTo(x+3,y-4,x+10,y,x+10,y+5);c.arc(x,y+5,10,0,Math.PI);c.bezierCurveTo(x-10,y,x-3,y-4,x,y-12);c.fill()}
  c.restore();
  c.save();c.shadowColor=col;c.shadowBlur=on?22:8;c.strokeStyle=col;c.lineWidth=2;archPath(c,d.x+1,d.y,d.w-2,d.h);c.stroke();c.restore();
}

function drawPlate(c,pl,t){
  const x=pl.c*T,y=pl.r*T+T,col=GCOL[pl.g],d=pl.on?2:6;
  if(pl.on){const h=c.createRadialGradient(x+T/2,y-2,2,x+T/2,y-2,34);h.addColorStop(0,col+"99");h.addColorStop(1,col+"00");c.fillStyle=h;c.fillRect(x-14,y-36,T+28,40)}
  else{c.save();c.globalAlpha=.25+.2*Math.sin(t*3+pl.c);const h=c.createRadialGradient(x+T/2,y-4,1,x+T/2,y-4,22);h.addColorStop(0,col);h.addColorStop(1,col+"00");c.fillStyle=h;c.fillRect(x-8,y-26,T+16,30);c.restore()}
  c.fillStyle="#121724";rr(c,x+1,y-7,T-2,7,2);c.fill();
  c.fillStyle="#2c3550";c.fillRect(x+1,y-7,T-2,1.5);
  const g=c.createLinearGradient(0,y-d-2,0,y);g.addColorStop(0,"#ffffff");g.addColorStop(.25,col);g.addColorStop(1,"rgba(0,0,0,.55)");
  c.fillStyle="#0e121c";rr(c,x+2,y-d-2,T-4,d+2,3);c.fill();
  c.fillStyle=g;rr(c,x+3,y-d-1,T-6,d+1,3);c.fill();
  c.fillStyle="rgba(255,255,255,.55)";c.fillRect(x+6,y-d-.5,T-12,1.4);
  c.fillStyle=pl.on?"#fff":col;c.fillRect(x+3,y-3,2,2);c.fillRect(x+T-5,y-3,2,2);
}

function drawGate(c,g,t){
  const col=GCOL[g.g];
  c.save();
  if(g.h<=T){ /* pont / ascenseur : plateforme métallique à bande d'énergie */
    const gr=c.createLinearGradient(0,g.y,0,g.y+g.h);gr.addColorStop(0,"#66738f");gr.addColorStop(1,"#232a3b");
    c.fillStyle=gr;rr(c,g.x,g.y,g.w,g.h,5);c.fill();
    c.save();c.shadowColor=col;c.shadowBlur=12;c.fillStyle=col;rr(c,g.x+3,g.y+1.5,g.w-6,4,2);c.fill();c.restore();
    c.fillStyle="rgba(255,255,255,.5)";c.fillRect(g.x+6,g.y+2.2,g.w-12,1);
    c.strokeStyle="rgba(0,0,0,.4)";c.lineWidth=1.4;c.beginPath();
    for(let x=g.x+4;x<g.x+g.w-8;x+=10){c.moveTo(x,g.y+g.h-3);c.lineTo(x+5,g.y+9);c.lineTo(x+10,g.y+g.h-3)}c.stroke();
    c.fillStyle="rgba(255,255,255,.28)";for(let x=g.x+7;x<g.x+g.w-4;x+=18){c.beginPath();c.arc(x,g.y+g.h-6,1.8,0,7);c.fill()}
    c.strokeStyle="rgba(255,255,255,.22)";c.lineWidth=1;rr(c,g.x+.5,g.y+.5,g.w-1,g.h-1,5);c.stroke();
  }else{ /* barrière : champ d'énergie entre deux socles */
    c.fillStyle="#1b212e";c.fillRect(g.x,g.y,g.w,g.h);
    const fg=c.createLinearGradient(g.x,0,g.x+g.w,0);fg.addColorStop(0,col+"55");fg.addColorStop(.5,col+"cc");fg.addColorStop(1,col+"55");
    c.save();c.shadowColor=col;c.shadowBlur=14;c.fillStyle=fg;c.fillRect(g.x+4,g.y+5,g.w-8,g.h-10);c.restore();
    c.fillStyle="rgba(255,255,255,.4)";for(let x=g.x+8;x<g.x+g.w-6;x+=8)c.fillRect(x,g.y+5,1.4,g.h-10);
    const sy=g.y+5+((t*40)%(g.h-10));c.fillStyle="rgba(255,255,255,.65)";c.fillRect(g.x+4,sy,g.w-8,2);
    const cap=(yy)=>{const cg=c.createLinearGradient(0,yy,0,yy+7);cg.addColorStop(0,"#7a88a6");cg.addColorStop(1,"#2b3347");c.fillStyle=cg;rr(c,g.x-1,yy,g.w+2,7,2);c.fill()};
    cap(g.y);cap(g.y+g.h-7);
    c.strokeStyle="rgba(255,255,255,.3)";c.lineWidth=1;c.strokeRect(g.x+.5,g.y+.5,g.w-1,g.h-1);
  }
  c.restore();
}

/* ───── Skins des personnages ───── */
function drawActor(c,el,a,t,dim){
  const cx=a.x+PW/2,by=a.y+PH,f=a.f||1,sw=Math.sin(a.wk||0)*3,vy=a.vy||0;
  const air=Math.min(.16,Math.abs(vy)*.016),sy=1+air+(a.mv||vy?0:Math.sin(t*4+(el==="F"?0:1.5))*.02),sx=1/sy,bob=a.mv&&!vy?Math.abs(Math.sin(a.wk||0))*1.6:0;
  c.save();c.globalAlpha=dim?.4:1;
  c.translate(cx,by-bob);c.scale(sx,sy);c.translate(-cx,-(by-bob));
  /* halo */
  c.save();c.globalCompositeOperation="lighter";
  const hg=c.createRadialGradient(cx,by-14,2,cx,by-14,el==="F"?30:26);
  hg.addColorStop(0,el==="F"?"rgba(255,150,40,.5)":"rgba(70,170,255,.38)");hg.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=hg;c.fillRect(cx-32,by-48,64,64);c.restore();
  /* pieds */
  c.fillStyle=el==="F"?"#8f2408":"#16399a";
  rr(c,cx-8+sw*.6,by-7,6,7,3);c.fill();rr(c,cx+2-sw*.6,by-7,6,7,3);c.fill();
  if(el==="F"){
    /* langues de flamme (derrière le corps) */
    const fl=(ox,h,ph,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(cx+ox-6,by-17);c.quadraticCurveTo(cx+ox-5,by-19-h*.5,cx+ox+Math.sin(t*10+ph)*2.4,by-21-h);c.quadraticCurveTo(cx+ox+5,by-19-h*.4,cx+ox+6,by-17);c.closePath();c.fill()};
    fl(-7,9+Math.sin(t*12)*2,0,"#e8431a");fl(7,9+Math.sin(t*12+2)*2,2,"#e8431a");
    fl(-3.5,15+Math.sin(t*11+1)*2.5,1,"#ff7a14");fl(3.5,14+Math.sin(t*11+3)*2.5,3,"#ff7a14");
    fl(0,20+Math.sin(t*9+.5)*3,.5,"#ffa31f");fl(0,12+Math.sin(t*10)*2,2.5,"#ffe27a");
    const g=c.createRadialGradient(cx-2,by-17,1.5,cx,by-14,14);g.addColorStop(0,"#fffbd8");g.addColorStop(.4,"#ffc83a");g.addColorStop(.8,"#ff6a14");g.addColorStop(1,"#d93a0c");
    c.fillStyle=g;c.beginPath();c.ellipse(cx,by-13.5,10.8,10,0,0,7);c.fill();
    c.strokeStyle="rgba(120,20,0,.35)";c.lineWidth=1;c.stroke();
    c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.ellipse(cx-5,by-19,2.4,1.4,-.5,0,7);c.fill();
  }else{
    const g=c.createLinearGradient(cx-10,a.y,cx+10,by-3);g.addColorStop(0,"#d2f6ff");g.addColorStop(.35,"#58beff");g.addColorStop(.75,"#2477e8");g.addColorStop(1,"#1648b0");
    c.fillStyle=g;c.beginPath();c.moveTo(cx,a.y+1);c.bezierCurveTo(cx+3,a.y+8,cx+10.8,by-24,cx+10.8,by-13);c.arc(cx,by-13,10.8,0,Math.PI);c.bezierCurveTo(cx-10.8,by-24,cx-3,a.y+8,cx,a.y+1);c.fill();
    c.strokeStyle="rgba(10,40,130,.45)";c.lineWidth=1;c.stroke();
    c.fillStyle="rgba(255,255,255,.65)";c.beginPath();c.ellipse(cx-5.2,by-19,1.9,4,-.3,0,7);c.fill();
    c.beginPath();c.arc(cx-3.2,by-9.5,1,0,7);c.fill();
    c.strokeStyle="rgba(255,255,255,.4)";c.lineWidth=1;c.beginPath();c.ellipse(cx,by-3.5,8+Math.sin(t*5)*1.2,2,0,0,7);c.stroke();
    /* petite bulle qui orbite */
    const ba=t*2.2;c.fillStyle="rgba(200,240,255,.65)";c.beginPath();c.arc(cx+Math.cos(ba)*13,by-30+Math.sin(ba)*3,1.8,0,7);c.fill();
  }
  /* visage */
  const ey=by-(el==="F"?14:13),bl=((t+(el==="F"?0:1.3))%3.6)>3.46;
  if(bl){c.strokeStyle="#1b1b2a";c.lineWidth=1.6;c.lineCap="round";c.beginPath();c.moveTo(cx-6.2,ey);c.lineTo(cx-1.8,ey);c.moveTo(cx+1.8,ey);c.lineTo(cx+6.2,ey);c.stroke()}
  else{
    c.fillStyle="#fff";c.beginPath();c.arc(cx-4,ey,3.7,0,7);c.arc(cx+4,ey,3.7,0,7);c.fill();
    c.fillStyle="#17172a";c.beginPath();c.arc(cx-4+f*1.3,ey+.5,2,0,7);c.arc(cx+4+f*1.3,ey+.5,2,0,7);c.fill();
    c.fillStyle="#fff";c.beginPath();c.arc(cx-4.6+f*1.3,ey-.4,.8,0,7);c.arc(cx+3.4+f*1.3,ey-.4,.8,0,7);c.fill();
  }
  if(el==="W"){c.fillStyle="rgba(255,130,170,.4)";c.beginPath();c.ellipse(cx-7.2,ey+3.8,2,1.2,0,0,7);c.ellipse(cx+7.2,ey+3.8,2,1.2,0,0,7);c.fill()}
  c.strokeStyle="#17172a";c.fillStyle="#17172a";c.lineWidth=1.4;c.lineCap="round";
  if(vy<-1){c.beginPath();c.ellipse(cx+f*1.2,ey+6,1.5,1.9,0,0,7);c.fill()}
  else{c.beginPath();c.arc(cx+f*1.2,ey+4,2.5,.15*Math.PI,.85*Math.PI);c.stroke()}
  c.restore();
}

function banner2(c,b){
  const t=now(),k=Math.min(1,(b.until-t)/400);if(t>=b.until)return;
  const W=CW*T,H=CH*T;
  c.save();c.globalAlpha=Math.max(0,Math.min(1,k));
  const bg=c.createLinearGradient(W/2-190,0,W/2+190,0);bg.addColorStop(0,"rgba(60,24,12,.88)");bg.addColorStop(.5,"rgba(10,14,34,.9)");bg.addColorStop(1,"rgba(10,34,70,.88)");
  c.fillStyle=bg;rr(c,W/2-190,H/2-62,380,124,18);c.fill();
  const bd=c.createLinearGradient(W/2-190,0,W/2+190,0);bd.addColorStop(0,"#ff8a2a");bd.addColorStop(1,"#3aa8ff");c.strokeStyle=bd;c.lineWidth=2.5;rr(c,W/2-190,H/2-62,380,124,18);c.stroke();
  c.textAlign="center";c.fillStyle="#c8d4ff";c.font="700 15px system-ui,sans-serif";c.fillText(b.t1,W/2,H/2-30);
  c.fillStyle="#fff";c.font="800 30px system-ui,sans-serif";c.shadowColor="rgba(120,170,255,.6)";c.shadowBlur=12;c.fillText(b.t2,W/2,H/2+8);c.shadowBlur=0;
  b.t3&&(c.font="600 14px system-ui,sans-serif",c.fillStyle="#fde68a",c.fillText(b.t3,W/2,H/2+38));
  c.restore();
}
function draw(){
  if(!ctx||!Lv||!bgC)return;
  const c=ctx,t=tAnim,W=CW*T,H=CH*T;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cvEl.width,cvEl.height);
  c.setTransform(SC,0,0,SC,0,0);
  c.drawImage(bgC,0,0,W,H);
  drawMotes(c,t);
  drawDoors(c,t);
  drawLiquid(c,t);
  for(const pl of Lv.plates)drawPlate(c,pl,t);
  const taken=new Set(got);for(const el of["F","W"])if(!A[el].loc)for(const g of A[el].rg)taken.add(g);
  Lv.gems.forEach((g,i)=>{taken.has(i)||drawGem(c,g,t)});
  for(const g of Lv.gates)drawGate(c,g,t);
  c.drawImage(wallC,0,0,W,H);
  for(const el of["F","W"]){const a=A[el];(!a.loc||!a.dead)&&drawActor(c,el,a,t,false)}
  drawP(c);
  vigC&&c.drawImage(vigC,0,0,W,H);
  if(role&&A[role].dead){c.save();c.textAlign="center";c.fillStyle="#fff";c.font="800 26px system-ui,sans-serif";c.shadowColor="#000";c.shadowBlur=8;c.fillText("\u{1F480} Raté !",W/2,70);c.restore()}
  /* l'autre est-il toujours là ? */
  const F=R.fe,o=role?A[other(role)]:null,op=o&&R.players[oid[other(role)]];
  if(op&&op.gone){c.save();c.textAlign="center";c.fillStyle="#fca5a5";c.font="700 16px system-ui,sans-serif";c.shadowColor="#000";c.shadowBlur=6;c.fillText("\u26A0\uFE0F "+op.name+" est déconnecté\u2026",W/2,34);c.restore()}
  banner&&banner2(c,banner);
  if(now()<F.t0-300&&role){const n=Math.ceil((F.t0-now())/1e3);c.save();c.textAlign="center";c.fillStyle="rgba(255,255,255,.92)";c.font="900 54px system-ui,sans-serif";c.shadowColor="#000";c.shadowBlur=10;c.fillText(n>0?String(n):"",W/2,H/2+110);c.restore()}
}

})();
