/* Mentafy — Jeu Snake (sn*) — v3 : style « Snake Google », virages instantanés */
const SN_DEF={fruit:"1",obs:"0",edge:"wall",speed:"normal",grid:"M",theme:"day",color:"blue",poison:0,accel:0,ghost:0,rev:0};
const SN_GROUPS=[
{k:"fruit",l:"Fruits",o:[["1","🍎","1 fruit"],["3","🍒","3 fruits"],["5","🍇","5 fruits"]]},
{k:"obs",l:"Obstacles",o:[["0","🚫","Aucun"],["1","🧱","Quelques-uns"],["2","⛰️","Beaucoup"]]},
{k:"edge",l:"Bords",o:[["wall","🧱","Murs"],["wrap","🌀","Portails"]]},
{k:"speed",l:"Vitesse",o:[["slow","🐢","Lent"],["normal","🐍","Normal"],["fast","🐇","Rapide"]]},
{k:"grid",l:"Grille",o:[["S","","Petite"],["M","","Moyenne"],["L","","Grande"]]},
{k:"theme",l:"Décor",o:[["day","","Jour"],["night","","Nuit"],["snow","","Neige"],["lava","","Volcan"]]},
{k:"color",l:"Serpent",o:[["blue","","Bleu"],["green","","Vert"],["purple","","Violet"],["orange","","Orange"]]},
{k:"bonus",l:"Bonus",t:1,o:[["poison","🧪","Poison","−3 segments si tu le manges"],["accel","🚀","Accélère","Plus vite à chaque fruit"],["ghost","👻","Fantôme","Traverse ta propre queue"],["rev","🔄","Inversé","Les commandes sont inversées"]]}
];
const SN_TH={
day:{a:"#aad751",b:"#a2d149",bd:"#578a34",rk:["#8c8079","#a89c94","#6e635c"]},
night:{a:"#222d54",b:"#28365f",bd:"#0f1530",rk:["#5b679b","#7482bb","#434c78"]},
snow:{a:"#e9f5ff",b:"#d9ecfa",bd:"#8fb8d4",rk:["#a6d4ee","#d6efff","#7db3d2"]},
lava:{a:"#3a2222",b:"#432828",bd:"#e2501d",rk:["#241515","#3c2523","#e2501d"]}};
const SN_COL={blue:["#4674e9","#2f56bd"],green:["#2fbf5b","#1b8a3d"],purple:["#9b62ee","#6a37bb"],orange:["#ff8f1f","#c4630a"]};
const SN_FR=["apple","orange","cherry","strawberry","grapes","lemon"];
const SN_SPD={slow:170,normal:125,fast:85};
const SN_DIM={S:[12,10],M:[17,15],L:[24,20]};
const SN_KEYS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],z:[0,-1],s:[0,1],a:[-1,0],q:[-1,0],d:[1,0]};
const SN_I={
apple:'<svg viewBox="0 0 32 32"><circle cx="16" cy="18" r="11" fill="#ee4a22"/><ellipse cx="11.5" cy="13.5" rx="3" ry="2" fill="#fff" opacity=".35"/><path d="M16 8c0-3 1-4.5 3-5.5" stroke="#6b3b1a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M17 7c3-3 7-2 8-1-1 3-5 4-8 1z" fill="#5cb531"/></svg>',
trophy:'<svg viewBox="0 0 32 32"><path d="M9 4h14v8a7 7 0 0 1-14 0z" fill="#ffcf33"/><path d="M9 7H4c0 5 2 7 5 7M23 7h5c0 5-2 7-5 7" stroke="#ffcf33" stroke-width="2.4" fill="none"/><rect x="14" y="18" width="4" height="5" fill="#f5b400"/><rect x="9" y="23" width="14" height="4" rx="1.5" fill="#ffcf33"/></svg>',
pause:'<svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
play:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M7 4.5v15l12-7.5z"/></svg>',
playo:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M8 5v14l11-7z"/></svg>',
fs:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
vol:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9v6h4l5 4V5L7 9z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
mute:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9v6h4l5 4V5L7 9z"/><path d="M16 9l5 6M21 9l-5 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
x:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
gear:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>',
back:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>',
dice:'<svg viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#fff"/><g fill="#1255ce"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="16" r="1.8"/><circle cx="12" cy="12" r="1.8"/></g></svg>',
undo:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
hint:'<svg viewBox="0 0 160 160" width="150" height="150"><g fill="#fff"><rect x="40" y="12" width="26" height="26" rx="4"/><rect x="12" y="40" width="26" height="26" rx="4"/><rect x="40" y="40" width="26" height="26" rx="4"/><rect x="68" y="40" width="26" height="26" rx="4"/></g><g fill="#2c3d1c"><path d="M53 18l8 14H45z"/><path d="M18 53l14-8v16z"/><path d="M53 60l-8-14h16z"/><path d="M88 53l-14 8V45z"/></g><g fill="#fff"><rect x="92" y="62" width="17" height="62" rx="8.5"/><rect x="109" y="94" width="14" height="40" rx="7"/><rect x="123" y="100" width="13" height="34" rx="6.5"/><rect x="78" y="100" width="62" height="52" rx="24"/><ellipse cx="82" cy="118" rx="12" ry="18" transform="rotate(35 82 118)"/></g></svg>'
};
let SNC=null,SN=null,SN_VIS=null,SN_RS=null;
let SN_MUTE=(()=>{try{return localStorage.getItem("mfy_snake_mute")==="1"}catch{return!1}})();
const snLoad=()=>{try{return Object.assign({},SN_DEF,JSON.parse(localStorage.getItem("mfy_snake_cfg")||"{}"))}catch{return{...SN_DEF}}};
const snSave=()=>{try{localStorage.setItem("mfy_snake_cfg",JSON.stringify(SNC))}catch{}};
const snBest=()=>+(()=>{try{return localStorage.getItem("mfy_snake_best")}catch{return 0}})()||0;
const snSfx=(f,d,t)=>{SN_MUTE||sfx(f,d,t)};

function snStop(){
  if(SN){cancelAnimationFrame(SN.raf);clearTimeout(SN.to)}
  SN=null;document.onkeydown=null;
  if(SN_VIS){document.removeEventListener("visibilitychange",SN_VIS);SN_VIS=null}
  if(SN_RS){window.removeEventListener("resize",SN_RS);document.removeEventListener("fullscreenchange",SN_RS);SN_RS=null}
  try{document.fullscreenElement&&document.exitFullscreen()}catch{}
}

/* ───────── dessin plat façon Google ───────── */
function snEllipse(ctx,x,y,rx,ry,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.283);ctx.fill()}
function snFruit(ctx,k,x,y,r){
  const leaf=(lx,ly,s,rot)=>{ctx.save();ctx.translate(lx,ly);ctx.rotate(rot);ctx.fillStyle="#5cb531";ctx.beginPath();ctx.ellipse(s*.5,0,s*.55,s*.26,0,0,6.283);ctx.fill();ctx.restore()};
  const stem=(x1,y1,x2,y2,w)=>{ctx.strokeStyle="#6b3b1a";ctx.lineWidth=w;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
  const shine=(sx,sy,rx,ry)=>{ctx.save();ctx.translate(sx,sy);ctx.rotate(-.6);snEllipse(ctx,0,0,rx,ry,"rgba(255,255,255,.34)");ctx.restore()};
  if(k==="apple"){snEllipse(ctx,x,y+r*.08,r*.98,r*.92,"#ee4a22");snEllipse(ctx,x-r*.3,y-r*.08,r*.1,r*.2,"rgba(0,0,0,.08)");shine(x-r*.4,y-r*.25,r*.26,r*.14);stem(x,y-r*.78,x+r*.12,y-r*1.1,r*.14);leaf(x+r*.1,y-r*.95,r*.7,-.45)}
  else if(k==="orange"){snEllipse(ctx,x,y+r*.08,r*.96,r*.92,"#ff9a1f");shine(x-r*.4,y-r*.25,r*.26,r*.14);snEllipse(ctx,x,y-r*.82,r*.1,r*.07,"#7a4a12");leaf(x+r*.05,y-r*.82,r*.6,-.4)}
  else if(k==="lemon"){ctx.save();ctx.translate(x,y);ctx.rotate(-.5);snEllipse(ctx,0,0,r*1.02,r*.78,"#ffd93a");snEllipse(ctx,r*.98,0,r*.12,r*.1,"#ffd93a");snEllipse(ctx,-r*.98,0,r*.12,r*.1,"#ffd93a");snEllipse(ctx,-r*.25,-r*.3,r*.3,r*.12,"rgba(255,255,255,.4)");ctx.restore();leaf(x+r*.1,y-r*.6,r*.55,-.5)}
  else if(k==="cherry"){stem(x-r*.45,y+r*.2,x+r*.1,y-r*.95,r*.1);stem(x+r*.5,y+r*.3,x+r*.1,y-r*.95,r*.1);snEllipse(ctx,x-r*.45,y+r*.35,r*.52,r*.52,"#d3112f");snEllipse(ctx,x+r*.5,y+r*.45,r*.52,r*.52,"#c20e2a");shine(x-r*.6,y+r*.2,r*.15,r*.08);shine(x+r*.35,y+r*.3,r*.15,r*.08);leaf(x+r*.1,y-r*.92,r*.6,-.3)}
  else if(k==="strawberry"){ctx.fillStyle="#e8273f";ctx.beginPath();ctx.moveTo(x-r*.9,y-r*.45);ctx.bezierCurveTo(x-r*.95,y+r*.4,x-r*.3,y+r*.95,x,y+r*1.02);ctx.bezierCurveTo(x+r*.3,y+r*.95,x+r*.95,y+r*.4,x+r*.9,y-r*.45);ctx.bezierCurveTo(x+r*.5,y-r*.75,x-r*.5,y-r*.75,x-r*.9,y-r*.45);ctx.fill();ctx.fillStyle="#ffe27a";[[-.4,-.1],[.1,-.2],[.5,0],[-.15,.3],[.3,.4],[-.5,.3],[0,.7]].forEach(p=>{ctx.beginPath();ctx.ellipse(x+p[0]*r,y+p[1]*r,r*.06,r*.09,0,0,6.283);ctx.fill()});ctx.fillStyle="#4fae2b";[[-.5,-.75,-.5],[0,-.85,0],[.5,-.75,.5]].forEach(p=>{ctx.save();ctx.translate(x+p[0]*r,y+p[1]*r);ctx.rotate(p[2]);ctx.beginPath();ctx.ellipse(0,0,r*.34,r*.14,0,0,6.283);ctx.fill();ctx.restore()})}
  else if(k==="grapes"){[[-.5,-.35],[.1,-.45],[.65,-.3],[-.25,.1],[.35,.12],[0,.58]].forEach((p,i)=>{snEllipse(ctx,x+p[0]*r,y+p[1]*r,r*.46,r*.46,i%2?"#7a35c9":"#8a45d8");snEllipse(ctx,x+p[0]*r-r*.14,y+p[1]*r-r*.14,r*.1,r*.07,"rgba(255,255,255,.4)")});stem(x+r*.05,y-r*.7,x+r*.15,y-r*1.05,r*.14);leaf(x+r*.1,y-r*.95,r*.6,-.5)}
}
function snFlask(ctx,x,y,r){
  snEllipse(ctx,x,y+r*.22,r*.82,r*.78,"#8f3fd6");
  ctx.fillStyle="#b57ce8";ctx.fillRect(x-r*.26,y-r*.85,r*.52,r*.5);
  ctx.fillStyle="#7a4a1c";ctx.fillRect(x-r*.34,y-r*1.05,r*.68,r*.22);
  snEllipse(ctx,x-r*.3,y+r*.05,r*.18,r*.1,"rgba(255,255,255,.4)");
  snEllipse(ctx,x+r*.18,y+r*.4,r*.14,r*.14,"rgba(255,255,255,.35)");
}
function snRock(ctx,tk,x,y,cs){
  const c=(SN_TH[tk]||SN_TH.day).rk,w=cs*.8,r=cs*.2;
  const rr=(px,py,pw,ph,pr,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(px+pr,py);ctx.arcTo(px+pw,py,px+pw,py+ph,pr);ctx.arcTo(px+pw,py+ph,px,py+ph,pr);ctx.arcTo(px,py+ph,px,py,pr);ctx.arcTo(px,py,px+pw,py,pr);ctx.fill()};
  snEllipse(ctx,x,y+cs*.36,cs*.38,cs*.1,"rgba(0,0,0,.2)");
  if(tk==="lava"){ctx.save();ctx.shadowColor="#e2501d";ctx.shadowBlur=cs*.35;rr(x-w/2,y-w/2,w,w,r,c[0]);ctx.restore()}
  rr(x-w/2,y-w/2,w,w,r,c[0]);rr(x-w/2+cs*.07,y-w/2+cs*.07,w*.62,w*.36,r*.6,c[1]);
  ctx.fillStyle=c[2];ctx.globalAlpha=.55;ctx.fillRect(x-w/2+cs*.12,y+w*.18,w*.7,cs*.07);ctx.globalAlpha=1;
}
function snPaintBg(ctx,cols,rows,cs,th){for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){ctx.fillStyle=(x+y)%2?th.a:th.b;ctx.fillRect(x*cs,y*cs,cs,cs)}}
function snPaintSnake(ctx,runs,cs,col,d,o){
  o=o||{};const bw=cs*.72,h=runs[0][0];
  ctx.save();ctx.globalAlpha*=o.alpha==null?1:o.alpha;ctx.lineCap="round";ctx.lineJoin="round";
  const trace=(dx,dy)=>runs.forEach(r=>{ctx.beginPath();ctx.moveTo(r[0].x+dx,r[0].y+dy);for(let i=1;i<r.length;i++)ctx.lineTo(r[i].x+dx,r[i].y+dy);r.length===1&&ctx.lineTo(r[0].x+dx+.01,r[0].y+dy);ctx.stroke()});
  ctx.strokeStyle="rgba(0,0,0,.18)";ctx.lineWidth=bw;trace(0,cs*.08);
  ctx.strokeStyle=col[0];ctx.lineWidth=bw;trace(0,0);
  ctx.translate(h.x,h.y);ctx.rotate(Math.atan2(d.y,d.x));
  snEllipse(ctx,cs*.06,cs*.08,cs*.52,cs*.47,"rgba(0,0,0,.18)");
  snEllipse(ctx,cs*.06,0,cs*.55,cs*.5,col[0]);
  snEllipse(ctx,cs*.4,-cs*.1,cs*.028,cs*.028,"rgba(0,0,0,.22)");snEllipse(ctx,cs*.4,cs*.1,cs*.028,cs*.028,"rgba(0,0,0,.22)");
  [-1,1].forEach(sd=>{
    const ex=cs*.12,ey=sd*cs*.22;
    if(o.dead){ctx.strokeStyle="#102040";ctx.lineWidth=Math.max(1.5,cs*.06);ctx.beginPath();ctx.moveTo(ex-cs*.08,ey-cs*.08);ctx.lineTo(ex+cs*.08,ey+cs*.08);ctx.moveTo(ex+cs*.08,ey-cs*.08);ctx.lineTo(ex-cs*.08,ey+cs*.08);ctx.stroke();return}
    snEllipse(ctx,ex,ey,cs*.21,cs*.21,"#fff");snEllipse(ctx,ex+cs*.06,ey,cs*.105,cs*.105,"#10203a");
  });
  ctx.restore();
}

/* ───────── écran des modificateurs ───────── */
function snIcon(g,v,ic){
  if(g.k==="color")return `<i class="sn-dot" style="background:${SN_COL[v][0]};box-shadow:inset 0 -5px 0 ${SN_COL[v][1]}55"></i>`;
  if(g.k==="theme")return `<i class="sn-sw" style="--a:${SN_TH[v].a};--b:${SN_TH[v].b};--c:${SN_TH[v].bd}"></i>`;
  if(g.k==="grid")return `<i class="sn-gs sn-gs-${v}"></i>`;
  return `<i>${ic}</i>`;
}
function snCfgRender(){
  $("#sngrid").innerHTML=SN_GROUPS.map(g=>{
    const act=g.t?g.o.filter(o=>SNC[o[0]]):[g.o.find(o=>o[0]===SNC[g.k])||g.o[0]];
    const cur=g.t?(act.length?act.map(o=>o[2]).join(" · "):"Aucun"):act[0][2];
    return `<div class="sn-row"><div class="sn-rl"><b>${g.l}</b><small>${cur}</small></div><div class="sn-o">${g.o.map(([v,ic,tx2,ds])=>{
      const on=g.t?!!SNC[v]:SNC[g.k]===v;
      return `<button type="button" class="sn-opt${on?" on":""}" data-k="${g.t?v:g.k}" data-v="${v}" data-t="${g.t?1:0}" title="${tx2}${ds?" — "+ds:""}" aria-label="${tx2}" aria-pressed="${on}">${snIcon(g,v,ic)}</button>`}).join("")}</div></div>`}).join("")
    +(()=>{const a=SN_GROUPS[SN_GROUPS.length-1].o.filter(o=>SNC[o[0]]);return a.length?`<div class="sn-note">${a.map(o=>`<span>${o[1]} <b>${o[2]}</b> : ${o[3]}</span>`).join("")}</div>`:""})();
}
function snakeMode(){
  snStop();SNC=snLoad();$("#app").className="";
  $("#app").innerHTML=`${logo}<div class="card sn-cfg"><div class="sn-pan"><div class="sn-pt"><button type="button" class="sn-back" id="snquit" aria-label="Retour">${SN_I.back}</button><span>Snake</span><em>🏆 ${snBest()}</em></div><div id="sngrid"></div></div><div class="sn-btns"><button type="button" class="sn-pb" id="snplay">${SN_I.playo}<span>Jouer</span></button><button type="button" class="sn-pb" id="snrand">${SN_I.dice}<span>Aléatoire</span></button><button type="button" class="sn-pb" id="snreset">${SN_I.undo}<span>Réinitialiser</span></button></div></div>${credit}`;
  snCfgRender();
  $("#sngrid").onclick=e=>{const b=e.target.closest(".sn-opt");if(!b)return;const k=b.dataset.k;b.dataset.t==="1"?SNC[k]=SNC[k]?0:1:SNC[k]=b.dataset.v;snSave();snCfgRender()};
  $("#snplay").onclick=()=>snStart();
  $("#snrand").onclick=()=>{SN_GROUPS.forEach(g=>{g.t?g.o.forEach(o=>{SNC[o[0]]=Math.random()<.4?1:0}):SNC[g.k]=g.o[Math.floor(Math.random()*g.o.length)][0]});snSave();snCfgRender()};
  $("#snreset").onclick=()=>{SNC={...SN_DEF};snSave();snCfgRender()};
  $("#snquit").onclick=()=>menu();
}

/* ───────── logique de jeu ───────── */
function snFree(S){
  const occ=new Set;
  S.snake.forEach(p=>occ.add(p.x+","+p.y));S.obs.forEach(p=>occ.add(p.x+","+p.y));S.fruits.forEach(p=>occ.add(p.x+","+p.y));
  S.poison&&occ.add(S.poison.x+","+S.poison.y);
  const a=[];for(let y=0;y<S.rows;y++)for(let x=0;x<S.cols;x++)occ.has(x+","+y)||a.push({x,y});return a;
}
function snSpawnFruit(S,pref){
  const fr=snFree(S);if(!fr.length)return!1;
  const p=pref&&fr.find(q=>q.x===pref.x&&q.y===pref.y)||fr[Math.floor(Math.random()*fr.length)];
  S.fruits.push({x:p.x,y:p.y,e:S.fk||"apple",born:performance.now()});return!0;
}
function snHud(bump){
  const S=SN;if(!S)return;const a=$("#snsc");
  a&&(a.textContent=S.score);
  if(bump&&a){a.classList.remove("bump");void a.offsetWidth;a.classList.add("bump")}
}
function snResize(){
  const S=SN;if(!S)return;
  const g=$("#sng"),wrap=$("#snwrap"),cv=$("#sncv");if(!g||!wrap||!cv)return;
  const fsn=document.fullscreenElement===g,pad=(g.clientWidth||340)>520?22:12;
  wrap.style.padding=pad+"px";
  const bar=g.querySelector(".sn-bar"),bh=bar?bar.offsetHeight:60;
  const availW=(fsn?g.clientWidth:Math.min(g.clientWidth||340,760))-2*pad;
  const availH=(fsn?window.innerHeight:window.innerHeight-190)-bh-2*pad;
  const cs=Math.max(12,Math.floor(Math.min(availW/S.cols,availH/S.rows))),dpr=S.dpr,W=S.cols*cs,H=S.rows*cs;
  S.cell=cs;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";
  const bg=document.createElement("canvas");bg.width=W*dpr;bg.height=H*dpr;
  const bx=bg.getContext("2d");bx.setTransform(dpr,0,0,dpr,0,0);snPaintBg(bx,S.cols,S.rows,cs,SN_TH[S.c.theme]||SN_TH.day);S.bg=bg;
  S.ctx=cv.getContext("2d");
}
function snStart(){
  snStop();
  const c=SNC||(SNC=snLoad()),[cols,rows]=SN_DIM[c.grid]||SN_DIM.M;
  try{SND.ctx()}catch{}
  $("#app").className="still";
  $("#app").innerHTML=`${logo}<div class="sn-g" id="sng" data-th="${c.theme}"><div class="sn-bar"><span class="sn-bs">${SN_I.apple}<b id="snsc">0</b></span><span class="sn-bs">${SN_I.trophy}<b id="snbs">${snBest()}</b></span><span class="sp"></span><button type="button" class="sn-ib" id="snpause" aria-label="Pause">${SN_I.pause}</button><button type="button" class="sn-ib" id="snfs" aria-label="Plein écran">${SN_I.fs}</button><button type="button" class="sn-ib" id="snmute" aria-label="Son">${SN_MUTE?SN_I.mute:SN_I.vol}</button><button type="button" class="sn-ib" id="snset" aria-label="Modes">${SN_I.gear}</button><button type="button" class="sn-ib" id="snq" aria-label="Quitter">${SN_I.x}</button></div><div class="sn-wrap" id="snwrap"><canvas id="sncv"></canvas><div class="sn-ov" id="snov"></div></div><div class="sn-pad" id="snpad"><button type="button" data-d="0,-1" aria-label="Haut">▲</button><button type="button" data-d="-1,0" aria-label="Gauche">◀</button><button type="button" data-d="1,0" aria-label="Droite">▶</button><button type="button" data-d="0,1" aria-label="Bas">▼</button></div></div>${credit}`;
  const dpr=Math.min(window.devicePixelRatio||1,2),sy=Math.floor(rows/2),sx=Math.max(3,Math.floor(cols/4));
  const S=SN={c,cols,rows,cell:12,dpr,ctx:null,bg:null,fk:SN_FR[Math.floor(Math.random()*SN_FR.length)],dir:{x:1,y:0},q:[],snake:[{x:sx,y:sy},{x:sx-1,y:sy},{x:sx-2,y:sy}],prevHead:null,tailFrom:null,wrapped:!1,fruits:[],poison:null,poisonAt:0,obs:[],score:0,state:"ready",acc:0,last:0,t:1,tick:SN_SPD[c.speed]||125,base:SN_SPD[c.speed]||125,flash:null,raf:0,to:0,win:!1,deadAt:0,pausedAt:0};
  snResize();
  const nObs=c.obs==="1"?Math.round(cols*rows*.03):c.obs==="2"?Math.round(cols*rows*.07):0;
  for(let i=0,tries=0;i<nObs&&tries<500;tries++){
    const x=Math.floor(Math.random()*cols),y=Math.floor(Math.random()*rows);
    Math.abs(y-sy)<=1&&x<=Math.floor(cols*.75)||S.obs.some(o=>o.x===x&&o.y===y)||(S.obs.push({x,y}),i++);
  }
  const want=+c.fruit||1;
  for(snSpawnFruit(S,{x:Math.min(cols-2,Math.floor(cols*.7)),y:sy});S.fruits.length<want&&snSpawnFruit(S););
  $("#snq").onclick=()=>{snStop();menu()};
  $("#snset").onclick=()=>snakeMode();
  $("#snpause").onclick=snPause;
  $("#snmute").onclick=()=>{SN_MUTE=!SN_MUTE;try{localStorage.setItem("mfy_snake_mute",SN_MUTE?"1":"0")}catch{}$("#snmute").innerHTML=SN_MUTE?SN_I.mute:SN_I.vol};
  $("#snfs").onclick=()=>{const g=$("#sng");try{document.fullscreenElement?document.exitFullscreen():g.requestFullscreen&&g.requestFullscreen()}catch{}};
  $("#snov").innerHTML=`<div class="sn-hintbox">${SN_I.hint}</div>`;
  document.onkeydown=e=>{
    if(!SN)return;
    if(e.key===" "||e.key==="p"||e.key==="P"){e.preventDefault();snPause();return}
    if(e.key==="Enter"&&SN.state==="dead"){snStart();return}
    const k=e.key.length===1?e.key.toLowerCase():e.key,d=SN_KEYS[k];
    d&&(e.preventDefault(),e.repeat||snDir(d[0],d[1]));
  };
  $("#snpad").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();const d=b.dataset.d.split(",");snDir(+d[0],+d[1])});
  let tx2=0,ty=0;const wrap=$("#snwrap");
  wrap.addEventListener("touchstart",e=>{const q=e.touches[0];tx2=q.clientX;ty=q.clientY},{passive:!0});
  wrap.addEventListener("touchmove",e=>{const q=e.touches[0],dx=q.clientX-tx2,dy=q.clientY-ty;Math.max(Math.abs(dx),Math.abs(dy))<12||(Math.abs(dx)>Math.abs(dy)?snDir(dx>0?1:-1,0):snDir(0,dy>0?1:-1),tx2=q.clientX,ty=q.clientY)},{passive:!0});
  SN_VIS=()=>{document.hidden&&SN&&SN.state==="run"&&snPause()};
  document.addEventListener("visibilitychange",SN_VIS);
  SN_RS=()=>snResize();window.addEventListener("resize",SN_RS);document.addEventListener("fullscreenchange",SN_RS);
  S.raf=requestAnimationFrame(snLoop);
}

/* Virage instantané : appliqué tout de suite si le pas est déjà bien entamé, sinon à 35 % du pas au plus tard. */
function snDir(dx,dy){
  const S=SN;if(!S||S.state==="dead"||S.state==="pause")return;
  S.c.rev&&(dx=-dx,dy=-dy);
  const first=S.state==="ready";
  if(first){S.state="run";S.last=0;S.poisonAt=performance.now()+5e3;$("#snov").innerHTML=""}
  const l=S.q.length?S.q[S.q.length-1]:S.dir;
  if(dx===l.x&&dy===l.y||dx===-l.x&&dy===-l.y)return;
  S.q.length<2&&S.q.push({x:dx,y:dy});
  if(S.q.length===1&&(first||S.acc>=S.tick*.35)){S.acc=0;snStep()}
}
function snPause(){
  const S=SN;if(!S)return;
  if(S.state==="run"){S.state="pause";S.pausedAt=performance.now();$("#snov").innerHTML=`<div class="sn-hintbox sn-pz">${SN_I.play}<small>Espace pour reprendre</small></div>`;$("#snpause").innerHTML=SN_I.play}
  else if(S.state==="pause"){
    const d=performance.now()-S.pausedAt;S.poison&&(S.poison.exp+=d);S.poisonAt+=d;
    S.state="run";S.last=0;$("#snov").innerHTML="";$("#snpause").innerHTML=SN_I.pause;
  }
}
function snDie(win){
  const S=SN;S.state="dead";S.win=!!win;S.t=1;S.deadAt=performance.now();
  const best=snBest(),nb=S.score>best;
  if(nb)try{localStorage.setItem("mfy_snake_best",S.score)}catch{}
  const b=$("#snbs");b&&(b.textContent=Math.max(best,S.score));
  win?snSfx(880,.35,"triangle"):snSfx(150,.4,"sawtooth");
  S.to=setTimeout(()=>{
    if(SN!==S)return;const ov=$("#snov");
    ov&&(ov.innerHTML=`<div class="sn-end"><b class="sn-et">${win?"Grille complète !":"Perdu !"}</b><div class="sn-er"><span>${SN_I.apple}${S.score}</span><span>${SN_I.trophy}${Math.max(best,S.score)}</span></div>${nb&&S.score>0?'<div class="sn-nb">Nouveau record !</div>':""}<button type="button" class="sn-pb sn-re" id="snagain">${SN_I.undo}<span>Rejouer</span></button><div class="sn-act"><button type="button" class="sn-pb sn-sm" id="snset2">Modes</button><button type="button" class="sn-pb sn-sm" id="snq2">Quitter</button></div></div>`,
      $("#snagain").onclick=()=>snStart(),$("#snset2").onclick=()=>snakeMode(),$("#snq2").onclick=()=>{snStop();menu()});
  },win?200:650);
}
function snStep(){
  const S=SN,h=S.snake[0];
  S.q.length&&(S.dir=S.q.shift());
  let nx=h.x+S.dir.x,ny=h.y+S.dir.y,wrapped=!1;
  if(S.c.edge==="wrap"){
    if(nx<0){nx=S.cols-1;wrapped=!0}else if(nx>=S.cols){nx=0;wrapped=!0}
    if(ny<0){ny=S.rows-1;wrapped=!0}else if(ny>=S.rows){ny=0;wrapped=!0}
  }else if(nx<0||ny<0||nx>=S.cols||ny>=S.rows)return snDie();
  if(S.obs.some(o=>o.x===nx&&o.y===ny))return snDie();
  const fi=S.fruits.findIndex(f=>f.x===nx&&f.y===ny),grow=fi>=0;
  if(!S.c.ghost){const lim=S.snake.length-(grow?0:1);for(let i=0;i<lim;i++)if(S.snake[i].x===nx&&S.snake[i].y===ny)return snDie()}
  const now2=performance.now();
  S.prevHead={x:h.x,y:h.y};S.snake.unshift({x:nx,y:ny});S.wrapped=wrapped;
  if(grow){
    S.tailFrom=null;S.fruits.splice(fi,1);S.score++;
    S.c.accel&&(S.tick=Math.max(S.base*.5,S.tick-3));
    snSfx(620+Math.min(S.score,24)*18,.09,"triangle");
    const want=+S.c.fruit||1;for(;S.fruits.length<want&&snSpawnFruit(S););
    snHud(!0);
    if(!S.fruits.length)return snDie(!0);
  }else{
    S.tailFrom=S.snake.pop();
    if(S.poison&&S.poison.x===nx&&S.poison.y===ny){
      let k=3;for(;k-- >0&&S.snake.length>3;)S.snake.pop();
      S.tailFrom=null;S.score=Math.max(0,S.score-1);S.poison=null;S.poisonAt=now2+4e3+Math.random()*4e3;S.flash=now2;
      snSfx(200,.25,"square");snHud(!0);
    }
  }
}
function snLoop(ts){
  const S=SN;if(!S||!document.getElementById("sncv")){snStop();return}
  S.raf=requestAnimationFrame(snLoop);
  S.last||(S.last=ts);const dt=Math.min(ts-S.last,100);S.last=ts;
  if(S.state==="run"){
    S.acc+=dt;let n=0;
    while(S.state==="run"&&n<3){
      const early=S.q.length>0,thr=early?S.tick*.35:S.tick;
      if(S.acc<thr)break;
      S.acc=early?0:S.acc-S.tick;snStep();n++;
    }
    if(S.state==="run"){
      S.acc>S.tick&&(S.acc=0);S.t=Math.min(1,S.acc/S.tick);
      if(S.c.poison){
        if(!S.poison){
          if(ts>=S.poisonAt){const fr=snFree(S);if(fr.length>4){const p=fr[Math.floor(Math.random()*fr.length)];S.poison={x:p.x,y:p.y,born:ts,exp:ts+9e3}}}
        }else if(ts>S.poison.exp){S.poison=null;S.poisonAt=ts+4e3+Math.random()*4e3}
      }
    }
  }
  snDraw(ts);
}
function snDraw(ts){
  const S=SN,ctx=S.ctx;if(!ctx||!S.bg)return;
  const cs=S.cell,W=S.cols*cs,H=S.rows*cs,tk=S.c.theme,th=SN_TH[tk]||SN_TH.day,col=SN_COL[S.c.color]||SN_COL.blue;
  ctx.setTransform(S.dpr,0,0,S.dpr,0,0);ctx.clearRect(0,0,W,H);
  const dead=S.state==="dead"&&!S.win;
  if(dead){const a=ts-S.deadAt;if(a<350){const sh=(1-a/350)*cs*.18;ctx.translate((Math.random()-.5)*sh*2,(Math.random()-.5)*sh*2)}}
  ctx.drawImage(S.bg,0,0,W,H);
  if(S.c.edge==="wrap"){ctx.save();ctx.lineWidth=Math.max(3,cs*.12);ctx.strokeStyle="rgba(255,255,255,.75)";ctx.setLineDash([cs*.4,cs*.35]);ctx.lineDashOffset=-ts/70;ctx.strokeRect(ctx.lineWidth/2,ctx.lineWidth/2,W-ctx.lineWidth,H-ctx.lineWidth);ctx.restore()}
  S.obs.forEach(o=>snRock(ctx,tk,(o.x+.5)*cs,(o.y+.5)*cs,cs));
  S.fruits.forEach(f=>{const pop=Math.max(0,Math.min(1,(ts-f.born)/200)),cx=(f.x+.5)*cs,cy=(f.y+.5)*cs,e=1-Math.pow(1-pop,3);snEllipse(ctx,cx,cy+cs*.34,cs*.27*e,cs*.09*e,"rgba(0,0,0,.2)");snFruit(ctx,f.e,cx,cy,cs*.4*e)});
  if(S.poison){const p=S.poison;if(!(p.exp-ts<2e3&&Math.floor(ts/150)%2)){const cx=(p.x+.5)*cs,cy=(p.y+.5)*cs,e=Math.max(0,Math.min(1,(ts-p.born)/200));snEllipse(ctx,cx,cy+cs*.34,cs*.27*e,cs*.09*e,"rgba(0,0,0,.2)");snFlask(ctx,cx,cy,cs*.4*e)}}
  const sn=S.snake,n=sn.length,t=S.t,P=sn.map(p=>({x:(p.x+.5)*cs,y:(p.y+.5)*cs}));
  if(S.prevHead&&!S.wrapped)P[0]={x:(S.prevHead.x+(sn[0].x-S.prevHead.x)*t+.5)*cs,y:(S.prevHead.y+(sn[0].y-S.prevHead.y)*t+.5)*cs};
  if(S.tailFrom){const a=S.tailFrom,b=sn[n-1];Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1&&P.push({x:(a.x+(b.x-a.x)*t+.5)*cs,y:(a.y+(b.y-a.y)*t+.5)*cs})}
  const runs=[];let cur=[P[0]];
  for(let i=1;i<P.length;i++)Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y)>cs*1.5?(runs.push(cur),cur=[P[i]]):cur.push(P[i]);
  runs.push(cur);
  ctx.save();if(S.c.ghost)ctx.globalAlpha=.7;
  snPaintSnake(ctx,runs,cs,col,S.dir,{alpha:dead?.6:1,dead});
  ctx.restore();
  S.flash&&ts-S.flash<350&&(ctx.fillStyle=`rgba(180,60,220,${.35*(1-(ts-S.flash)/350)})`,ctx.fillRect(0,0,W,H));
}
