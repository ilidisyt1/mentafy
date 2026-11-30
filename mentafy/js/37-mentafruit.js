/* Mentafy — Mentafruit (solo) : fais fusionner les fruits identiques pour en créer de plus gros.
   Aucune room, aucun Firebase : tout se passe dans le navigateur (record dans localStorage).
   Physique maison (cercles, gravité, rebonds, frottements). Fruits dessinés en SVG (voir FRU_FR).
   Réglages : FRU_R (rayons), FRU_PTS (points), FRU_LINE (ligne limite), FRU_GRAV (gravité). */

const FRU_W=380,FRU_H=560,FRU_LINE=98,FRU_DROPY=46,FRU_DT=1/120,FRU_GRAV=1900,FRU_ITER=5,FRU_K=116/89,FRU_OVER=2.4;
const FRU_R=[13,18,23,29,36,43,51,60,70,81,94];
const FRU_PTS=[1,3,6,10,15,21,28,36,45,55,66];

/* ───── Dessin des fruits (SVG maison) ───── */
const fruFace=(k,dy)=>{
  const E="#2a1b30";
  const eyes=k==="b"?`<path d="M33 50q5-7 10 0M57 50q5-7 10 0" fill="none" stroke="${E}" stroke-width="3" stroke-linecap="round"/>`
    :k==="e"?`<path d="M33 49h10M57 49h10" fill="none" stroke="${E}" stroke-width="3.2" stroke-linecap="round"/>`
    :`<circle cx="38" cy="48" r="4.3" fill="${E}"/><circle cx="62" cy="48" r="4.3" fill="${E}"/><circle cx="39.6" cy="46.3" r="1.5" fill="#fff"/><circle cx="63.6" cy="46.3" r="1.5" fill="#fff"/>`;
  const mouth=k==="b"?`<path d="M42 58q8 10 16 0z" fill="#7a2338" stroke="${E}" stroke-width="2.4" stroke-linejoin="round"/>`
    :k==="c"?`<ellipse cx="50" cy="60" rx="3.2" ry="3.8" fill="#7a2338"/>`
    :k==="d"?`<path d="M42 58q4 5 8 0q4 5 8 0" fill="none" stroke="${E}" stroke-width="2.6" stroke-linecap="round"/>`
    :`<path d="M43 57q7 8 14 0" fill="none" stroke="${E}" stroke-width="2.8" stroke-linecap="round"/>`;
  return `<g transform="translate(0 ${dy||0})"><ellipse cx="28" cy="58" rx="6" ry="3.8" fill="#ff5d7a" opacity=".42"/><ellipse cx="72" cy="58" rx="6" ry="3.8" fill="#ff5d7a" opacity=".42"/>${eyes}${mouth}</g>`;
};
const fruLeaf=(x,y,rot,sc)=>`<path d="M0 0q12-12 24-2q-10 12-24 2z" fill="#5ccb4f" stroke="#2c8a35" stroke-width="2.4" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${rot}) scale(${sc||1})"/>`;
const fruDots=(list,r,col,op)=>list.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${col}" opacity="${op}"/>`).join("");
const fruSvg=o=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 116 116"><defs><radialGradient id="g" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${o.l}"/><stop offset="1" stop-color="${o.b}"/></radialGradient><clipPath id="c"><circle cx="50" cy="50" r="40"/></clipPath></defs>${o.back||""}<circle cx="50" cy="50" r="42" fill="url(#g)" stroke="${o.s}" stroke-width="5"/><g clip-path="url(#c)">${o.mid||""}</g><ellipse cx="32" cy="29" rx="9" ry="5" fill="#fff" opacity=".42" transform="rotate(-38 32 29)"/>${o.front||""}${fruFace(o.f||"a",o.dy)}</svg>`;

const FRU_FR=[
  {n:"Cerise",c:"#e0245e",b:"#e0245e",l:"#ff7a9c",s:"#8f0f35",f:"c",
   front:`<path d="M50 9Q52-4 68-5" fill="none" stroke="#5a9a2a" stroke-width="4.5" stroke-linecap="round"/>${fruLeaf(64,-5,-20)}`},
  {n:"Fraise",c:"#ff4f6a",b:"#ff4f6a",l:"#ff9aa8",s:"#b3153a",f:"a",dy:5,
   mid:[[30,34],[50,30],[70,34],[22,50],[78,50],[28,72],[50,80],[72,72],[40,88],[60,88]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="1.9" ry="2.9" fill="#ffe6a8"/>`).join(""),
   front:`<path d="M28 14L40 21L50 7L60 21L72 14L64 29Q50 25 36 29Z" fill="#46b13a" stroke="#256f22" stroke-width="2.5" stroke-linejoin="round"/>`},
  {n:"Raisin",c:"#8a56d8",b:"#8a56d8",l:"#c3a0f5",s:"#4b2a96",f:"d",
   mid:fruDots([[30,68],[70,70],[50,82]],13,"#fff",.12),
   front:`<path d="M50 9L50-3" stroke="#7a4b24" stroke-width="5" stroke-linecap="round"/>${fruLeaf(52,0,-25,1.1)}`},
  {n:"Citron",c:"#ffe14a",b:"#ffe14a",l:"#fff3a0",s:"#c79a00",f:"b",
   back:`<path d="M11 43L-2 50L11 57Z" fill="#ffe14a" stroke="#c79a00" stroke-width="3.5" stroke-linejoin="round"/><path d="M89 43L102 50L89 57Z" fill="#ffe14a" stroke="#c79a00" stroke-width="3.5" stroke-linejoin="round"/>`,
   mid:fruDots([[24,34],[74,30],[20,66],[80,68],[50,86],[66,84]],1.6,"#c79a00",.45),
   front:fruLeaf(50,9,-50,1)},
  {n:"Orange",c:"#ff9a1f",b:"#ff9a1f",l:"#ffc873",s:"#c25a00",f:"a",
   mid:fruDots([[22,40],[30,74],[44,86],[64,84],[78,66],[80,38],[60,18],[36,20],[18,58]],2,"#d97706",.4),
   front:`<circle cx="50" cy="10" r="4.2" fill="#7a4a1d"/>${fruLeaf(52,8,-30,1)}`},
  {n:"Pomme",c:"#e63946",b:"#e63946",l:"#ff8f94",s:"#98121f",f:"c",
   front:`<path d="M50 12Q47 0 56-4" fill="none" stroke="#6b3f1d" stroke-width="4.5" stroke-linecap="round"/>${fruLeaf(54,-1,-18,1.1)}`},
  {n:"Poire",c:"#cddc4a",b:"#cddc4a",l:"#f1f7a0",s:"#85961a",f:"a",
   mid:fruDots([[26,38],[70,24],[78,56],[24,70],[40,84],[64,82],[56,20]],1.5,"#7a6a1a",.5),
   front:`<path d="M50 10Q46-2 54-8" fill="none" stroke="#6b3f1d" stroke-width="4" stroke-linecap="round"/>${fruLeaf(52,-4,-35,1)}`},
  {n:"Pêche",c:"#ffae86",b:"#ffae86",l:"#ffe0cc",s:"#d4673f",f:"b",
   mid:`<ellipse cx="74" cy="62" rx="26" ry="34" fill="#ff7a8a" opacity=".35"/><path d="M50 8Q68 50 50 92" fill="none" stroke="#e2805a" stroke-width="2.6" opacity=".7" stroke-linecap="round"/>`,
   front:`${fruLeaf(50,10,-60,1)}${fruLeaf(50,10,-130,.9)}`},
  {n:"Ananas",c:"#ffcb2f",b:"#ffcb2f",l:"#ffe98a",s:"#b87608",f:"a",
   mid:(()=>{let s="";for(let i=-100;i<=100;i+=20)s+=`<path d="M${i} 0L${i+100} 100M${i+100} 0L${i} 100" stroke="#e19a0c" stroke-width="2.2" opacity=".7" fill="none"/>`;return s})(),
   front:`<path d="M50 10L38-3L46 5L43-7L52 3L58-7L58 5L68-3L62 10Z" fill="#43b04b" stroke="#1f7a32" stroke-width="2.4" stroke-linejoin="round"/>`},
  {n:"Melon",c:"#bde57e",b:"#bde57e",l:"#eefac4",s:"#6a9a2a",f:"e",
   mid:`<g stroke="#86b845" stroke-width="2.4" fill="none" opacity=".9"><path d="M-5 28Q50 46 105 28M-5 50Q50 68 105 50M-5 72Q50 90 105 72"/><path d="M28-5Q40 50 28 105M50-5Q58 50 50 105M72-5Q60 50 72 105"/></g>`,
   front:`<path d="M50 9L50 1" stroke="#7a4b24" stroke-width="5" stroke-linecap="round"/><path d="M53 3Q62-4 70 2Q76 8 68 11" fill="none" stroke="#5a9a2a" stroke-width="3" stroke-linecap="round"/>`},
  {n:"Pastèque",c:"#2fae4c",b:"#2fae4c",l:"#7ee08a",s:"#116a2c",f:"b",
   mid:`<g stroke="#157a35" stroke-width="9" fill="none" opacity=".75"><path d="M24 0Q10 50 24 100"/><path d="M50 0Q40 50 50 100"/><path d="M76 0Q90 50 76 100"/></g>`}
];
FRU_FR.forEach(f=>f.svg=fruSvg(f));
let FRU_IMG=null;
function fruImgs(){
  if(FRU_IMG)return FRU_IMG;
  FRU_IMG=FRU_FR.map(f=>{const i=new Image();i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(f.svg);return i});
  return FRU_IMG;
}

/* ───── utilitaires ───── */
let FRG=null;
const fruBest=()=>{try{return+localStorage.getItem("mfy_mentafruit")||0}catch{return 0}};
const fruSetBest=v=>{try{localStorage.setItem("mfy_mentafruit",String(v))}catch{}};
const fruSnd=n=>{try{SND.play(n)}catch{}};
const fruPopSnd=lv=>{try{sfx(330+lv*55,.09)}catch{}};
const fruFx=(n=40)=>{try{confetti(innerWidth/2,220,n)}catch{}};
const fruRnd=()=>{const r=Math.random();return r<.3?0:r<.55?1:r<.78?2:r<.92?3:4};
function fruStop(){
  if(FRG){cancelAnimationFrame(FRG.raf);
    FRG.rs&&window.removeEventListener("resize",FRG.rs);
    FRG.mv&&window.removeEventListener("pointermove",FRG.mv);
    FRG.up&&window.removeEventListener("pointerup",FRG.up)}
  FRG=null;document.onkeydown=null}
function fruQuit(){fruStop();menu()}
function fruAim(g,x){const r=FRU_R[g.cur];g.x=Math.max(r+3,Math.min(FRU_W-r-3,x))}
function fruNew(g,lv,x,y){const r=FRU_R[lv];return{id:++g.id,lv,x,y,vx:0,vy:0,a:Math.random()*6.28,w:0,r,im:1/(r*r),t0:g.t,pop:-9,dead:false,sq:0,sqa:0,sqt:-9,ht:-9}}

/* ───── taille du jeu : s'adapte à l'écran (paysage = grand plateau + panneau à droite) ───── */
function fruFit(g){
  const root=$("#fru-root"),cv=$("#fru-cv");
  if(!root||!cv||!g.cx)return;
  const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1,
        vh=innerHeight/z,vw=innerWidth/z,
        land=matchMedia("(min-width:820px) and (orientation:landscape)").matches;
  let w;
  if(land)w=Math.min(960,(vh-(vh<600?64:96))*FRU_W/FRU_H,vw-460);
  else w=Math.min(vw-24,620,(vh-262)*FRU_W/FRU_H);
  w=Math.max(260,Math.floor(w));
  root.style.setProperty("--fru-bw",w+"px");
  const sc=Math.min(3,Math.max(1,w*z*(window.devicePixelRatio||1)/FRU_W)),pw=Math.round(FRU_W*sc),ph=Math.round(FRU_H*sc);
  if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
  g.cx.setTransform(pw/FRU_W,0,0,ph/FRU_H,0,0);
}

/* ───── point d'entrée (appelé par launchGame) ───── */
function fruitMode(){
  fruStop();fruImgs();
  const g=FRG={bodies:[],parts:[],txt:[],score:0,best:fruBest(),cur:fruRnd(),next:fruRnd(),x:FRU_W/2,cd:0,t:0,acc:0,last:0,clock:0,danger:0,over:false,combo:0,comboT:-9,undo:1,shake:1,snap:null,raf:0,id:0,max:0,hk:"",down:0,newBest:false,rings:[],flash:[],shk:0,sndT:0};
  $("#app").className="";
  $("#app").innerHTML=`<div class="fru" id="fru-root">
   <div class="fru-top"><button class="sec fru-quit" id="fru-quit">✕ Quitter</button><span class="pill">🍉 Mentafruit</span></div>
   <div class="fru-main">
    <div class="fru-hud">
      <div class="fru-sc s"><small>Score</small><b id="fru-score">0</b></div>
      <div class="fru-nx"><small>Suivant</small><span><img id="fru-next" alt=""></span></div>
      <div class="fru-sc r"><small>Record</small><b id="fru-best">${g.best}</b></div>
    </div>
    <div class="fru-bwrap"><div class="fru-bw" id="fru-bw"><canvas id="fru-cv"></canvas></div></div>
    <div class="fru-tools">
      <div class="fru-btns">
        <button type="button" class="fru-bt" id="fru-undo"><span class="fru-bt-i">↶</span><span class="fru-bt-l">Annuler</span><span class="fru-bt-n" id="fru-bu">1</span></button>
        <button type="button" class="fru-bt" id="fru-shake"><span class="fru-bt-i">🌪️</span><span class="fru-bt-l">Secouer</span><span class="fru-bt-n" id="fru-bs">1</span></button>
      </div>
      <div class="fru-evo" id="fru-evo">${FRU_FR.map((f,i)=>`<img src="${FRU_IMG[i].src}" alt="${f.n}" title="${f.n}">`).join('<i>›</i>')}</div>
      <small class="fru-help">Bouge ta souris (ou ton doigt) n’importe où pour viser, clique pour lâcher · deux fruits identiques fusionnent · ← → et Espace au clavier</small>
    </div>
   </div></div>`;
  const root=$("#fru-root"),cv=$("#fru-cv");
  g.cx=cv.getContext("2d");
  const px=e=>{const r=cv.getBoundingClientRect();return(e.clientX-r.left)*FRU_W/r.width};
  cv.oncontextmenu=()=>false;
  /* le fruit suit le curseur sur toute la page, même hors du bol */
  g.mv=e=>{FRG===g&&fruAim(g,px(e))};
  window.addEventListener("pointermove",g.mv);
  root.onpointerdown=e=>{if(e.button>0||(e.target.closest&&e.target.closest("button")))return;fruAim(g,px(e));g.down=1};
  g.up=e=>{if(FRG!==g||!g.down)return;g.down=0;fruAim(g,px(e));fruDrop(g)};
  window.addEventListener("pointerup",g.up);
  root.onpointercancel=()=>{g.down=0};
  g.rs=()=>fruFit(g);
  window.addEventListener("resize",g.rs);
  fruFit(g);
  $("#fru-quit").onclick=()=>{(g.over||g.score===0||confirm("Quitter la partie en cours ?"))&&fruQuit()};
  $("#fru-undo").onclick=()=>fruUndo(g);
  $("#fru-shake").onclick=()=>fruShake(g);
  document.onkeydown=e=>{
    if(FRG!==g)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();fruUndo(g);return}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key;
    if(k==="ArrowLeft"){e.preventDefault();fruAim(g,g.x-16)}
    else if(k==="ArrowRight"){e.preventDefault();fruAim(g,g.x+16)}
    else if(k===" "||k==="ArrowDown"){e.preventDefault();fruDrop(g)}
  };
  try{typeof logPlay==="function"&&logPlay("fruit")}catch{}
  fruSnd("launch");
  window.scrollTo(0,0);
  g.raf=requestAnimationFrame(fruLoop);
}

/* ───── actions ───── */
function fruDrop(g){
  if(g.over||g.cd>0)return;
  g.snap={bodies:g.bodies.map(b=>({...b})),score:g.score,cur:g.cur,next:g.next,id:g.id,combo:g.combo,comboT:g.comboT};
  g.bodies.push(fruNew(g,g.cur,g.x,FRU_DROPY));
  g.cur=g.next;g.next=fruRnd();g.cd=.55;
  fruSnd("tick");
}
function fruUndo(g){
  if(g.over||!g.snap||g.undo<1)return;
  const s=g.snap;
  g.bodies=s.bodies;g.score=s.score;g.cur=s.cur;g.next=s.next;g.id=s.id;g.combo=s.combo;g.comboT=s.comboT;
  g.cd=0;g.undo--;g.snap=null;g.danger=0;g.parts=[];g.txt=[];g.rings=[];g.flash=[];g.shk=0;
  fruAim(g,g.x);fruSnd("on");
}
function fruShake(g){
  if(g.over||g.shake<1)return;
  g.shake--;g.snap=null;
  for(const b of g.bodies){b.vy-=380+Math.random()*320;b.vx+=(Math.random()-.5)*360}
  fruSnd("dice");
}


/* ───── effets de contact ───── */
function fruSpk(g,x,y,n,v,cols){
  if(g.parts.length>240)return;
  for(let i=0;i<n;i++){
    const an=Math.random()*6.28,sp=60+Math.random()*Math.min(260,v*.55);
    g.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-40,l:.22+Math.random()*.22,m:.4,col:cols[i%cols.length],r:1.4+Math.random()*2.2,g:600})
  }
}
function fruBump(g,b,nx,ny,v){
  b.sq=Math.min(.15,.03+v/4200);b.sqa=Math.atan2(ny,nx);b.sqt=g.t;b.ht=g.t;
}
function fruHitSnd(g,v){
  if(v<190||g.t-g.sndT<.05)return;g.sndT=g.t;
  try{sfx(140+Math.min(260,v*.5),.035)}catch{}
}

/* ───── physique ───── */
function fruStep(g,dt){
  const B=g.bodies,n=B.length;
  g.t+=dt;
  for(let i=0;i<n;i++){const b=B[i];b.vy+=FRU_GRAV*dt;b.vx*=.9995;b.vy*=.9995;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;b.w*=.998}
  let mp=null;
  for(let it=0;it<FRU_ITER;it++){
    for(let i=0;i<n;i++){
      const a=B[i];
      for(let j=i+1;j<n;j++){
        const c=B[j],dx=c.x-a.x,dy=c.y-a.y,rs=a.r+c.r;
        if(dx>rs+2||dx<-rs-2||dy>rs+2||dy<-rs-2)continue;
        if(a.dead||c.dead)continue;
        const d2=dx*dx+dy*dy;
        if(it===0&&a.lv===c.lv&&d2<=(rs+1.5)*(rs+1.5)){a.dead=c.dead=true;(mp||(mp=[])).push([a,c]);continue}
        if(d2>=rs*rs)continue;
        const d=Math.sqrt(d2)||1e-4,nx=dx/d,ny=dy/d,ov=Math.max(rs-d-.05,0),ms=a.im+c.im;
        const cc=ov/ms*.9;
        a.x-=nx*cc*a.im;a.y-=ny*cc*a.im;c.x+=nx*cc*c.im;c.y+=ny*cc*c.im;
        const vn=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;let jn=0;
        if(vn<-110&&g.t-a.ht>.1&&g.t-c.ht>.1){
          const v=-vn;fruBump(g,a,nx,ny,v);fruBump(g,c,nx,ny,v);
          fruSpk(g,a.x+nx*a.r,a.y+ny*a.r,2+Math.min(6,(v/90)|0),v,["#fff","#fde68a",FRU_FR[a.lv].c,FRU_FR[c.lv].c]);
          fruHitSnd(g,v);
        }
        if(vn<0){
          jn=-vn*(vn<-150?1.12:1)/ms;
          a.vx-=jn*nx*a.im;a.vy-=jn*ny*a.im;c.vx+=jn*nx*c.im;c.vy+=jn*ny*c.im;
        }
        const tx=-ny,ty=nx,vt=(c.vx-a.vx)*tx+(c.vy-a.vy)*ty-c.w*c.r-a.w*a.r;
        let jt=-vt/(3*ms);const lim=.45*(jn+FRU_GRAV*FRU_DT/ms*.5);
        jt=Math.max(-lim,Math.min(lim,jt));
        a.vx-=jt*tx*a.im;a.vy-=jt*ty*a.im;c.vx+=jt*tx*c.im;c.vy+=jt*ty*c.im;
        a.w-=2*jt*a.im/a.r;c.w-=2*jt*c.im/c.r;
      }
    }
    for(let i=0;i<n;i++){
      const b=B[i],r=b.r;
      if(b.x<r){if(b.vx<-230&&g.t-b.ht>.1){fruBump(g,b,1,0,-b.vx);fruSpk(g,0,b.y,3,-b.vx,["#fff","#fde68a"])}b.x=r;if(b.vx<0)b.vx=b.vx<-140?-b.vx*.15:0}
      if(b.x>FRU_W-r){if(b.vx>230&&g.t-b.ht>.1){fruBump(g,b,1,0,b.vx);fruSpk(g,FRU_W,b.y,3,b.vx,["#fff","#fde68a"])}b.x=FRU_W-r;if(b.vx>0)b.vx=b.vx>140?-b.vx*.15:0}
      if(b.y>FRU_H-r){if(b.vy>240&&g.t-b.ht>.1){fruBump(g,b,0,1,b.vy);fruSpk(g,b.x,FRU_H,3+Math.min(4,(b.vy/200)|0),b.vy,["#fff","#fde68a","#fbcfe8"]);fruHitSnd(g,b.vy*.8)}b.y=FRU_H-r;if(b.vy>0)b.vy=b.vy>140?-b.vy*.15:0;b.vx*=.985;b.w+=(b.vx/r-b.w)*.15}
    }
  }
  if(mp){fruMerge(g,mp);g.bodies=g.bodies.filter(b=>!b.dead)}
}

function fruMerge(g,mp){
  for(const[a,c]of mp){
    const m1=a.r*a.r,m2=c.r*c.r,mt=m1+m2,x=(a.x*m1+c.x*m2)/mt,y=(a.y*m1+c.y*m2)/mt,lv=a.lv;
    if(g.t-g.comboT<.9)g.combo++;else g.combo=1;
    g.comboT=g.t;
    let pts;
    if(lv<FRU_R.length-1){
      const nb=fruNew(g,lv+1,x,y);
      nb.vx=(a.vx*m1+c.vx*m2)/mt;nb.vy=(a.vy*m1+c.vy*m2)/mt;nb.w=(a.w+c.w)/2;
      nb.t0=Math.min(a.t0,c.t0);nb.pop=g.t;
      nb.x=Math.max(nb.r,Math.min(FRU_W-nb.r,nb.x));nb.y=Math.min(FRU_H-nb.r,nb.y);
      g.bodies.push(nb);
      pts=FRU_PTS[lv+1]*g.combo;
      lv+1>g.max&&(g.max=lv+1);
      fruPopSnd(lv+1);
    }else{
      pts=100*g.combo;g.max=lv;
      fruFx(70);fruSnd("win");
    }
    g.score+=pts;
    g.txt.push({x,y:y-FRU_R[lv],s:"+"+pts+(g.combo>1?" ×"+g.combo:""),t:g.clock,big:g.combo>1});
    const col=FRU_FR[lv].c,k=8+lv;
    for(let i=0;i<k;i++){const an=Math.random()*6.28,sp=90+Math.random()*220;g.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-60,l:.55+Math.random()*.35,m:.9,col,r:2+Math.random()*3.5})}
    /* étoiles scintillantes + onde de choc + flash */
    for(let i=0,ns=4+Math.min(6,lv);i<ns;i++){const an=i/ns*6.28+Math.random()*.6,sp=110+Math.random()*170;g.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-30,l:.5+Math.random()*.3,m:.7,col:i%2?"#fff":"#fde047",r:3.5+Math.random()*3,star:1,rot:Math.random()*6.28,g:250})}
    const rr=FRU_R[Math.min(lv+1,FRU_R.length-1)];
    g.rings.push({x,y,r:rr*.8,rm:rr*1.9+16,t:g.clock,col,w:6});
    g.combo>1&&g.rings.push({x,y,r:rr*.5,rm:rr*2.6+22,t:g.clock+.05,col:"#fde047",w:4});
    g.flash.push({x,y,r:rr*2.1,t:g.clock});
    const sk=(lv>=5?2.5+(lv-5)*.9:0)+(g.combo>1?Math.min(4,g.combo):0);
    sk>g.shk&&(g.shk=sk);
  }
}

/* ───── boucle ───── */
function fruLoop(t){
  const g=FRG;
  if(!g||!$("#fru-cv"))return;
  g.raf=requestAnimationFrame(fruLoop);
  const dt=Math.min(.05,(t-g.last)/1e3||0);g.last=t;
  if(!g.over){
    g.acc+=dt;let n=0;
    while(g.acc>=FRU_DT&&n<8){fruStep(g,FRU_DT);g.acc-=FRU_DT;n++}
    n>=8&&(g.acc=0);
    fruLogic(g,dt);
  }
  fruDraw(g,dt);
  fruHud(g);
}

function fruLogic(g,dt){
  if(g.cd>0){g.cd-=dt;if(g.cd<=0){g.cd=0;fruAim(g,g.x)}}
  let risk=false;
  for(const b of g.bodies){if(g.t-b.t0>1.4&&b.y-b.r<FRU_LINE&&Math.abs(b.vy)<260){risk=true;break}}
  g.danger=risk?g.danger+dt:Math.max(0,g.danger-dt*2);
  if(g.score>g.best){g.best=g.score;g.newBest=true}
  g.danger>=FRU_OVER&&fruOver(g);
}

function fruHud(g){
  const k=g.score+"|"+g.best+"|"+g.next+"|"+g.undo+"|"+(g.snap?1:0)+"|"+g.shake+"|"+(g.over?1:0);
  if(k===g.hk)return;g.hk=k;
  const s=$("#fru-score"),b=$("#fru-best"),nx=$("#fru-next"),u=$("#fru-undo"),sh=$("#fru-shake");
  s&&(s.textContent=g.score);b&&(b.textContent=g.best);
  nx&&(nx.src=FRU_IMG[g.next].src);
  if(u){u.disabled=g.over||!g.snap||g.undo<1;$("#fru-bu").textContent=g.undo}
  if(sh){sh.disabled=g.over||g.shake<1;$("#fru-bs").textContent=g.shake}
}

function fruOver(g){
  if(g.over)return;
  g.over=true;g.cd=0;g.hk="";
  const old=fruBest(),rec=g.score>old&&g.score>0;
  rec&&fruSetBest(g.score);
  const bw=$("#fru-bw");
  if(bw){
    const ov=document.createElement("div");ov.className="fru-ov";
    ov.innerHTML=`<div class="fru-ovc"><div class="fru-ovi">${rec?"🏆":"🍉"}</div><h2>${rec?"Nouveau record !":"Partie terminée"}</h2>
      <div class="fru-ovs">${g.score}</div>
      <p>Plus gros fruit : <b>${FRU_FR[g.max].n}</b><img src="${FRU_IMG[g.max].src}" alt=""></p>
      <small>${rec?(old?"Ancien record : "+old:"Premier record !"):"Record : "+old}</small>
      <button class="fru-again" id="fru-again">🔁 Rejouer</button><button class="sec" id="fru-menu">← Retour aux jeux</button></div>`;
    bw.appendChild(ov);
    $("#fru-again").onclick=fruitMode;$("#fru-menu").onclick=fruQuit;
  }
  fruSnd(rec?"win":"lose");rec&&fruFx(80);
}

/* ───── rendu ───── */
function fruSprite(cx,lv,x,y,a,s,al,q,qa){
  const r=FRU_R[lv]*s,sz=r*2*FRU_K,im=FRU_IMG[lv];
  cx.save();cx.globalAlpha=al;cx.translate(x,y);
  if(q){cx.rotate(qa);cx.scale(1-q,1+q*.8);cx.rotate(a-qa)}else cx.rotate(a);
  if(im&&im.complete&&im.naturalWidth)cx.drawImage(im,-sz/2,-sz/2,sz,sz);
  else{cx.beginPath();cx.arc(0,0,r,0,7);cx.fillStyle=FRU_FR[lv].c;cx.fill()}
  cx.restore();
}

function fruDraw(g,dt){
  const cx=g.cx;g.clock+=dt;
  cx.save();
  if(g.shk>.15){cx.translate((Math.random()-.5)*2*g.shk,(Math.random()-.5)*2*g.shk);g.shk*=Math.pow(.002,dt)}else g.shk=0;
  /* fond */
  const gr=cx.createLinearGradient(0,0,0,FRU_H);gr.addColorStop(0,"#fff4d6");gr.addColorStop(1,"#ffe2a8");
  cx.fillStyle=gr;cx.fillRect(-12,-12,FRU_W+24,FRU_H+24);
  cx.fillStyle="rgba(255,255,255,.28)";
  for(let x=0;x<FRU_W;x+=44)cx.fillRect(x,-12,22,FRU_H+24);
  /* ligne limite */
  const dg=g.danger>0;
  cx.save();cx.setLineDash([14,10]);cx.lineWidth=3;
  cx.strokeStyle=dg?`rgba(239,68,68,${.55+.45*Math.abs(Math.sin(g.clock*8))})`:"rgba(219,39,119,.5)";
  cx.beginPath();cx.moveTo(8,FRU_LINE);cx.lineTo(FRU_W-8,FRU_LINE);cx.stroke();cx.restore();
  /* fruit tenu + guide */
  if(!g.over){
    const r=FRU_R[g.cur];
    if(g.cd<=0){
      let hy=FRU_H-r;
      for(const b of g.bodies){const dx=Math.abs(b.x-g.x),rr=b.r+r;if(dx<rr){const y=b.y-Math.sqrt(rr*rr-dx*dx);y<hy&&(hy=y)}}
      if(hy>FRU_DROPY+r+4){
        cx.save();cx.setLineDash([3,9]);cx.lineWidth=3;cx.lineCap="round";cx.strokeStyle="rgba(124,58,237,.5)";
        cx.beginPath();cx.moveTo(g.x,FRU_DROPY+r+4);cx.lineTo(g.x,hy);cx.stroke();cx.restore();
        fruSprite(cx,g.cur,g.x,hy,0,1,.2);
      }
      fruSprite(cx,g.cur,g.x,FRU_DROPY,0,1,1);
    }else{
      const k=1-g.cd/.55;
      fruSprite(cx,g.cur,g.x,FRU_DROPY,0,.5+.5*k,k);
    }
  }
  /* fruits */
  for(const b of g.bodies){
    const age=g.t-b.pop;
    const s=age>=0&&age<.3?1+.2*Math.sin(age/.3*Math.PI):1;
    const sa=g.t-b.sqt,q=sa<.5&&b.sq?b.sq*Math.exp(-sa*9)*Math.cos(sa*34):0;
    fruSprite(cx,b.lv,b.x,b.y,b.a,s,1,Math.abs(q)>.004?q:0,b.sqa);
  }
  /* flash de fusion */
  for(let i=g.flash.length-1;i>=0;i--){
    const f=g.flash[i],a=g.clock-f.t;
    if(a>.28){g.flash.splice(i,1);continue}
    if(a<0)continue;
    const k=a/.28,rad=f.r*(.6+.5*k),gg=cx.createRadialGradient(f.x,f.y,0,f.x,f.y,rad);
    gg.addColorStop(0,`rgba(255,255,255,${.85*(1-k)})`);gg.addColorStop(1,"rgba(255,255,255,0)");
    cx.fillStyle=gg;cx.beginPath();cx.arc(f.x,f.y,rad,0,7);cx.fill();
  }
  /* ondes de choc */
  for(let i=g.rings.length-1;i>=0;i--){
    const o=g.rings[i],a=g.clock-o.t;
    if(a>.45){g.rings.splice(i,1);continue}
    if(a<0)continue;
    const k=1-Math.pow(1-a/.45,3);
    cx.globalAlpha=1-a/.45;cx.lineWidth=Math.max(1,o.w*(1-a/.45));cx.strokeStyle=o.col;
    cx.beginPath();cx.arc(o.x,o.y,o.r+(o.rm-o.r)*k,0,7);cx.stroke();
  }
  cx.globalAlpha=1;
  /* particules */
  for(let i=g.parts.length-1;i>=0;i--){
    const p=g.parts[i];p.l-=dt;
    if(p.l<=0){g.parts.splice(i,1);continue}
    p.vy+=(p.g||900)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    cx.globalAlpha=Math.min(1,p.l/p.m*1.5);cx.fillStyle=p.col;
    if(p.star){
      const s=p.r*(.6+.8*Math.min(1,p.l/p.m));p.rot+=dt*6;
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.beginPath();
      cx.moveTo(0,-s*1.8);cx.lineTo(s*.45,-s*.45);cx.lineTo(s*1.8,0);cx.lineTo(s*.45,s*.45);cx.lineTo(0,s*1.8);cx.lineTo(-s*.45,s*.45);cx.lineTo(-s*1.8,0);cx.lineTo(-s*.45,-s*.45);cx.closePath();
      cx.fill();cx.restore();
    }else{cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}
  }
  cx.globalAlpha=1;
  /* textes flottants */
  cx.textAlign="center";cx.lineJoin="round";
  for(let i=g.txt.length-1;i>=0;i--){
    const q=g.txt[i],a=g.clock-q.t;
    if(a>1){g.txt.splice(i,1);continue}
    cx.globalAlpha=1-a*a;cx.font=`900 ${q.big?24:19}px system-ui,sans-serif`;
    cx.lineWidth=5;cx.strokeStyle="rgba(60,20,70,.85)";cx.fillStyle=q.big?"#fde047":"#fff";
    const y=q.y-a*40;cx.strokeText(q.s,q.x,y);cx.fillText(q.s,q.x,y);
  }
  cx.globalAlpha=1;
  cx.restore();
}
