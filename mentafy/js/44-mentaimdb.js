/* Mentafy — Mentaimdb (im*) : 1 contre 1, devine la note IMDb d’un film ou d’une série.
   Les deux joueurs cherchent la MÊME note en même temps. Chaque proposition reçoit « plus » ou « moins » (+ chaud/froid si IM.hot).
   TES indices (plus/moins, intervalle) restent visibles ; ceux de l’ADVERSAIRE sont cachés : tu ne vois son nombre que ~0,8 s (IM.ghost),
   puis il disparaît. L’historique complet des deux joueurs n’est dévoilé qu’à la fin de la manche.
   Affiches : API TMDB (clé IM_TMDB ci-dessous), mises en cache dans localStorage « mfy_improst ». Sans affiche : emoji de secours.
   Premier à IM.need manches gagne la partie. Données : 43-mentaimdb-data.js (IM_DATA).
   Ce fichier s’enregistre lui-même dans GAMES / GM (menu) : rien à ajouter dans 01 ou 09. Chargé AVANT 31. */

GAMES.imdb={name:"Mentaimdb",ic:"🎬",min:2,max:2,d:"2 joueurs · devine la note IMDb d’un film ou d’une série : plus… ou moins ?"};
GM.imdb={tag:"Réflexion",cats:"multi fast",pl:"2 joueurs",time:"5–10 min",art:["🎬","⭐","📺"],tl:"Quelle note IMDb ? C’est plus… ou moins ?",desc:"L’affiche d’un film ou d’une série s’affiche : devine sa note IMDb ! À chaque proposition, le jeu répond « plus » ou « moins » (et te dit si tu chauffes). Vous cherchez la même note en même temps, mais les essais de l’adversaire ne s’affichent qu’une fraction de seconde : à toi d’être attentif ! Le premier à trouver la note exacte gagne la manche. Premier à 3 manches gagne !",feat:["🖼️ Affiches des films","⬆️ Plus ou moins · 🔥 chaud/froid","👀 Essais adverses éphémères"]};
MH_NEW.imdb=1;
LOBTIPS.imdb=["Les deux joueurs cherchent la même note en même temps : va vite, mais pas n’importe comment.","Commence autour de 7 : la plupart des films et séries sont entre 6 et 8.5.","Chaque « plus » ou « moins » resserre l’intervalle : coupe-le en deux, comme une recherche dichotomique.","Les essais de l’adversaire ne restent qu’une fraction de seconde : garde un œil sur l’échelle !","Les nanars (Cats, The Room…) et les chefs-d’œuvre (Les Évadés, Le Parrain…) sont aux extrêmes."];

/* IM.hot = indice « brûlant / chaud / froid » sur TES essais (mets false pour ne garder que plus/moins)
   IM.ghost = durée (ms) pendant laquelle on voit le nombre proposé par l’adversaire */
const IM={need:3,rounds:5,reveal:6500,ghost:800,hot:true};
/* Clé API TMDB (lecture seule, publique côté navigateur : normal pour TMDB) */
const IM_TMDB="a57d7dba013eac7a60b8059fc2dd2f87",IM_IMG="https://image.tmdb.org/t/p/",IM_PK="mfy_improst";
let imTimer=null,imFx="",imEnt="",imPT=null,imSeen={k:"",n:0},imPop={v:0,until:0};
const imPC={},imPend={},imFail={};
try{Object.assign(imPC,JSON.parse(localStorage.getItem(IM_PK)||"{}"))}catch{}
const imSave=()=>{try{localStorage.setItem(IM_PK,JSON.stringify(imPC))}catch{}};

function imNew(ids){
  const n=IM_DATA.length,a=Array.from({length:n},(_,i)=>i);
  for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  const sc={};ids.slice(0,2).forEach(k=>sc[k]=0);
  return{ids:ids.slice(0,2),ord:a.slice(0,IM.rounds),rd:0,st:"play",need:IM.need,sc,t0:now()};
}
const imItem=S=>IM_DATA[S.ord[S.rd]]||IM_DATA[0],
  imTgt=S=>Math.round(imItem(S)[3]*10),
  imFmt=v=>(v/10).toFixed(1),
  imPct=v=>Math.max(0,Math.min(1,(v-10)/90));

function imParse(s){
  s=String(s||"").trim().replace(",",".");
  if(!/^\d{1,2}(\.\d)?$/.test(s))return 0;
  const v=Math.round(parseFloat(s)*10);
  return v>=10&&v<=100?v:0;
}

act.imGuess=v=>tx(c=>{
  const S=c.imdb;
  if(c.game!=="imdb"||c.phase!=="play"||!S||S.st!=="play"||!S.ids.includes(myId))return;
  if(!Number.isInteger(v)||v<10||v>100)return;
  S.g=S.g||{};
  const arr=S.g[myId]||[];
  if(arr.includes(v)||arr.length>=40)return;
  arr.push(v);S.g[myId]=arr;
  if(v===imTgt(S)){
    S.st="reveal";S.w=myId;S.rt=now();
    S.sc=S.sc||{};S.sc[myId]=(S.sc[myId]||0)+1;
    if(S.sc[myId]>=S.need){S.fin=myId;S.why="score";c.phase="end"}
  }
  return c;
});
act.imNext=rd=>tx(c=>{
  const S=c.imdb;
  if(c.game!=="imdb"||c.phase!=="play"||!S||S.st!=="reveal"||S.rd!==rd||hostId(c)!==myId)return;
  S.rd=rd+1;S.st="play";delete S.g;delete S.w;delete S.rt;
  return c;
});
act.imWin=why=>tx(c=>{
  const S=c.imdb;
  if(c.game!=="imdb"||c.phase!=="play"||!S)return;
  const opp=S.ids.find(k=>k!==myId);if(!opp)return;
  if(why==="forfait"){const p=c.players[opp];if(!(p&&p.gone&&(p.left||goneFor(opp)>=GRACE_MS-2e3)))return;S.fin=myId}
  else S.fin=opp;
  S.why=why;c.phase="end";
  return c;
});

/* ───── affiches (TMDB) ───── */
const imClean=t=>t.replace(/\s*\((?:anime|US|série)\)\s*/gi," ").replace(/[’]/g,"'").replace(/·/g,"-").trim();
function imFetch(it){
  const key=it[0];
  if(imPC[key]!==undefined)return Promise.resolve(imPC[key]);
  if(imPend[key])return imPend[key];
  if(imFail[key]&&Date.now()-imFail[key]<15000)return Promise.resolve(undefined);
  const kind=it[1]==="Série"?"tv":"movie",yk=kind==="tv"?"first_air_date_year":"year",q=encodeURIComponent(imClean(key));
  return imPend[key]=(async()=>{
    for(const withY of [1,0]){
      try{
        const r=await fetch(`https://api.themoviedb.org/3/search/${kind}?api_key=${IM_TMDB}&language=fr-FR&include_adult=false&query=${q}${withY?`&${yk}=${it[2]}`:""}`);
        if(!r.ok){imFail[key]=Date.now();return undefined}
        const j=await r.json(),res=(j.results||[]).filter(x=>x.poster_path);
        if(res.length){imPC[key]=res[0].poster_path;imSave();return imPC[key]}
      }catch{imFail[key]=Date.now();return undefined}
    }
    imPC[key]="";imSave();return"";
  })().finally(()=>{delete imPend[key]});
}
function imEnsure(S){
  const it=imItem(S);
  imPC[it[0]]===undefined&&imFetch(it).then(imPaint);
  const nx=IM_DATA[S.ord[S.rd+1]];   /* on prépare l’affiche de la manche suivante */
  nx&&imPC[nx[0]]===undefined&&imFetch(nx).then(p=>{p&&((new Image).src=IM_IMG+"w500"+p)});
}
function imPaint(){
  const S=R&&R.imdb;if(!S)return;
  const it=imItem(S),p=imPC[it[0]],box=document.getElementById("im-poster"),bg=document.getElementById("im-bg");
  if(!box||p===undefined)return;
  const ph=box.querySelector(".im-ph");ph&&ph.classList.remove("wait");
  if(p&&!box.querySelector("img")){
    const i=document.createElement("img");i.alt="";i.onload=()=>i.classList.add("ld");i.onerror=()=>i.remove();i.src=IM_IMG+"w500"+p;
    box.insertBefore(i,box.querySelector(".im-stamp"));
  }
  if(p&&bg){bg.style.backgroundImage=`url(${IM_IMG}w500${p})`;bg.classList.add("on")}
}

/* ───── affichage ───── */
const imTemp=d=>d===0?null:d<=2?["t5","🔥 Brûlant"]:d<=5?["t4","♨️ Très chaud"]:d<=10?["t3","☀️ Chaud"]:d<=20?["t2","🌤️ Tiède"]:d<=35?["t1","❄️ Froid"]:["t0","🧊 Glacial"];
function imList(a,T){
  a=a||[];
  if(!a.length)return'<li class="im-none">Aucune proposition pour l’instant</li>';
  return a.slice().reverse().map(v=>{
    const d=v===T?0:v<T?1:-1,tp=IM.hot?imTemp(Math.abs(v-T)):null;
    return`<li class="im-g ${d?d>0?"up":"dn":"ok"}"><b>${imFmt(v)}</b><span class="im-d">${d?d>0?"⬆️ C’est plus":"⬇️ C’est moins":"✅ Bonne note !"}</span>${tp?`<em class="im-t ${tp[0]}">${tp[1]}</em>`:""}</li>`;
  }).join("");
}
function imRng(a,T){
  let lo=10,hi=100;
  (a||[]).forEach(v=>{v<T?lo=Math.max(lo,v):v>T&&(hi=Math.min(hi,v))});
  return[lo,hi];
}
const imRange=(a,T)=>{const r=imRng(a,T);return`Entre <b>${imFmt(r[0])}</b> et <b>${imFmt(r[1])}</b>`};
const imMarks=(a,T)=>(a||[]).map(v=>`<i class="im-mk ${v<T?"up":v>T?"dn":"ok"}" style="--p:${imPct(v)}"></i>`).join("");
const imSl=(a,T)=>{const r=imRng(a,T);return`--lo:${imPct(r[0])};--hi:${imPct(r[1])}`};
const imCnt=n=>n?`🤔 ${n} essai${n>1?"s":""} déjà`:"💤 Pas encore d’essai";

function imHTML(){
  const S=R.imdb;if(!S)return"";
  const oppId=S.ids.find(k=>k!==myId),
    opp=R.players[oppId]||{name:"?",color:"#888"},
    meP=R.players[myId]||me,
    it=imItem(S),T=imTgt(S),
    gm=(S.g&&S.g[myId])||[],go=(S.g&&S.g[oppId])||[],
    sc=k=>(S.sc&&S.sc[k])||0,
    play=R.phase==="play"&&S.st==="play",
    reveal=R.phase==="play"&&S.st==="reveal",
    end=R.phase==="end",
    showT=reveal||end,
    pl=(p,id)=>`<div class="im-p${id===myId?" me":""}" style="${p.gone?"opacity:.45":""}">${avatar(p)}<div><b>${esc(p.name)}${id===myId?" <small>(toi)</small>":""}</b><small>${sc(id)} manche${sc(id)>1?"s":""} gagnée${sc(id)>1?"s":""}</small></div><span class="im-sc">${sc(id)}</span></div>`,
    pp=imPC[it[0]],ico=it[1]==="Série"?"📺":"🎬",
    enter=imEnt!==code+":"+S.t0+":"+S.rd+":"+S.st+":"+R.phase?" im-enter":"",
    left=imPop.until-performance.now(),popOn=play&&left>0,
    popStyle=popOn?`style="animation-delay:-${Math.max(0,IM.ghost-left)}ms"`:"";
  imEnsure(S);
  let mid;
  if(play){
    mid=`<form id="imf" class="im-form" autocomplete="off">
      <div class="im-in"><button type="button" class="im-st" data-s="-5">−0.5</button><button type="button" class="im-st" data-s="-1">−0.1</button>
        <input id="imv" type="text" inputmode="decimal" maxlength="4" placeholder="Ta note (1.0 à 10)" aria-label="Note proposée (1.0 à 10)">
        <button type="button" class="im-st" data-s="1">+0.1</button><button type="button" class="im-st" data-s="5">+0.5</button>
        <button type="submit" id="imgo">Valider</button></div>
      <div class="im-sl" id="imsl" style="${imSl(gm,T)}"><div class="im-mks" id="im-mks">${imMarks(gm,T)}</div>
        <i class="im-gh${popOn?" show":""}" id="im-gh" style="--p:${imPct(imPop.v)};${popOn?`animation-delay:-${Math.max(0,IM.ghost-left)}ms`:""}"><b style="background:${esc(opp.color||"#ec4899")}">${popOn?imFmt(imPop.v):""}</b></i>
        <input id="imr" class="im-rg" type="range" min="10" max="100" step="1" value="70" aria-label="Curseur de note"></div></form>`;
  }else if(reveal){
    const w=S.w===myId?meP.name:opp.name;
    mid=`<div class="banner center im-ban">${S.w===myId?"🎉":"😅"} <b>${esc(w)}</b> trouve la note !</div>
      <small class="center" style="display:block;margin:6px 0">Manche suivante dans quelques secondes…</small>
      ${hostId(R)===myId?'<button id="imnext" style="width:100%">Manche suivante ▶</button>':""}`;
  }else{
    const winN=S.fin===myId?meP.name:opp.name,
      t=S.why==="forfait"?`🏆 ${esc(winN)} gagne par forfait !`:S.why==="resign"?`🏳️ Abandon : ${esc(winN)} gagne !`:`🏆 ${esc(winN)} gagne ${sc(S.fin)} manches à ${sc(S.fin===myId?oppId:myId)} !`;
    mid=`<div class="banner center im-ban">${t}${S.why==="score"?`<br><small>Dernière note : ${esc(it[0])} = ⭐ ${imFmt(T)}</small>`:""}</div>
      ${hostId(R)===myId?'<button id="again" style="width:100%">Rejouer</button>':"<small>L’hôte peut relancer une partie.</small>"}`;
  }
  const oppCol=showT
    ?`<div class="card im-col op"><h3>${esc(opp.name)}</h3><div class="im-rn">Ses essais</div><ul class="im-l" id="im-op-l">${imList(go,T)}</ul></div>`
    :`<div class="card im-col op"><h3>${esc(opp.name)}</h3><div class="im-rn">🙈 Ses indices sont cachés</div>
        <div class="im-oppst"><div class="im-pop${popOn?" show":""}" id="im-op-pop" ${popStyle}>${popOn?imFmt(imPop.v):""}</div><div class="im-think" id="im-op-n">${imCnt(go.length)}</div></div></div>`;
  return`<div class="im${enter}">
    <div class="card im-top">${pl(meP,myId)}<div class="im-vs">VS</div>${pl(opp,oppId)}</div>
    <div class="card im-hero"><div class="im-bg${pp?" on":""}" id="im-bg"${pp?` style="background-image:url(${IM_IMG}w500${pp})"`:""}></div>
      <div class="im-poster" id="im-poster"><div class="im-ph${pp===undefined?" wait":""}">${ico}</div>${pp?`<img src="${IM_IMG}w500${pp}" alt="" onload="this.classList.add('ld')" onerror="this.remove()">`:""}
        <div class="im-stamp${showT?" show":""}"><span id="im-stn">⭐ ${imFmt(T)}</span></div></div>
      <div class="im-info"><span class="im-ty">${ico} ${it[1]} · ${it[2]}</span>
        <h2>${esc(it[0])}</h2>
        <small>${end?"Note IMDb : ⭐ "+imFmt(T):reveal?"Révélation…":"Manche "+(S.rd+1)+" · premier à "+S.need+" · devine sa note IMDb"}</small></div></div>
    <div class="card im-mid">${mid}</div>
    <div class="im-cols">
      <div class="card im-col me"><h3>Toi</h3><div class="im-rn" id="im-me-r">${showT?"":imRange(gm,T)}</div><ul class="im-l" id="im-me-l">${imList(gm,T)}</ul></div>
      ${oppCol}
    </div>
    <div class="card im-foot"><div class="emos">${(me.emotes&&me.emotes.length?me.emotes:EMOTES).map(e=>`<button class="em" data-e="${e}">${e}</button>`).join("")}</div>
      ${R.phase==="play"?`${opp.gone?'<button id="imforfait">🏆 Adversaire parti : gagner</button>':""}<button class="resign" id="imresign">🏳️ Abandonner</button>`:""}
      <small class="im-tm">Affiches : TMDB. Ce produit utilise l’API TMDB mais n’est ni approuvé ni certifié par TMDB.</small></div>
  </div>`;
}

/* nombre de l’adversaire : visible IM.ghost ms puis il s’efface (on ne voit JAMAIS son plus/moins) */
function imShowPop(v){
  const e=document.getElementById("im-op-pop"),g=document.getElementById("im-gh");
  if(e){e.textContent=imFmt(v);e.style.animationDelay="";e.className="im-pop";void e.offsetWidth;e.className="im-pop show"}
  if(g){g.style.setProperty("--p",imPct(v));g.style.animationDelay="";const b=g.firstElementChild;b&&(b.textContent=imFmt(v));g.className="im-gh";void g.offsetWidth;g.className="im-gh show"}
  clearTimeout(imPT);
  imPT=setTimeout(()=>{
    const e=document.getElementById("im-op-pop"),g=document.getElementById("im-gh");
    e&&(e.className="im-pop",e.textContent="");g&&(g.className="im-gh");imPop.until=0
  },IM.ghost+60);
}
function imOppSync(){
  const S=R&&R.imdb;if(!S||R.phase!=="play"||S.st!=="play")return;
  const oppId=S.ids.find(k=>k!==myId),go=(S.g&&S.g[oppId])||[],key=code+":"+S.t0+":"+S.rd;
  if(imSeen.k!==key){imSeen={k:key,n:go.length};imPop.until=0;return}
  if(go.length>imSeen.n){
    const v=go[go.length-1];imSeen.n=go.length;
    imPop={v,until:performance.now()+IM.ghost};
    imShowPop(v);sfx(330,.04,"sine");
  }
}

/* mise à jour sans tout redessiner (pour ne pas perdre la saisie en cours) */
function imLive(){
  const S=R&&R.imdb;if(!S||S.st!=="play")return;
  const oppId=S.ids.find(k=>k!==myId),T=imTgt(S),
    gm=(S.g&&S.g[myId])||[],go=(S.g&&S.g[oppId])||[],
    set=(id,h)=>{const e=document.getElementById(id);e&&e.innerHTML!==h&&(e.innerHTML=h)};
  set("im-me-l",imList(gm,T));set("im-me-r",imRange(gm,T));
  set("im-op-n",imCnt(go.length));set("im-mks",imMarks(gm,T));
  const sl=document.getElementById("imsl");
  if(sl){const r=imRng(gm,T);sl.style.setProperty("--lo",imPct(r[0]));sl.style.setProperty("--hi",imPct(r[1]))}
  imOppSync();
}

function imSend(raw){
  const S=R&&R.imdb;if(!S||R.phase!=="play"||S.st!=="play")return;
  const v=imParse(raw);
  if(!v){flash("Entre une note entre 1.0 et 10 (ex. 7.5)");return}
  if(((S.g&&S.g[myId])||[]).includes(v)){flash("Tu as déjà proposé "+imFmt(v));return}
  sfx(v<imTgt(S)?560:400,.06,"sine");
  const i=$("#imv");i&&(i.value="");
  act.imGuess(v);
}

/* compteur de la note qui monte jusqu’à la vraie valeur (suspense) */
function imCount(T,ms){
  const t0=performance.now(),f=t=>{
    const el=document.getElementById("im-stn");if(!el)return;
    const p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,3);
    el.textContent="⭐ "+imFmt(Math.round(10+(T-10)*e));
    p<1&&requestAnimationFrame(f)};
  const el=document.getElementById("im-stn");el&&(el.textContent="⭐ 1.0");
  requestAnimationFrame(f)
}

/* tout le jeu tient sur UN écran : on donne à .im la hauteur restante sous l’en-tête de la salle (pas de défilement) */
function imFit(){
  const e=document.querySelector(".im");if(!e)return;
  const sy=window.scrollY||document.documentElement.scrollTop||0,top=e.getBoundingClientRect().top+sy;
  e.style.minHeight=Math.max(470,Math.round(innerHeight-top-10))+"px"
}
addEventListener("resize",imFit);addEventListener("orientationchange",()=>setTimeout(imFit,250));

function imBind(){
  const S=R&&R.imdb;if(!S)return;
  imFit();setTimeout(imFit,250);
  imEnt=code+":"+S.t0+":"+S.rd+":"+S.st+":"+R.phase;
  imPaint();
  document.querySelectorAll("#im-poster img").forEach(i=>{i.complete&&i.naturalWidth&&i.classList.add("ld")});
  const f=$("#imf");
  if(f){
    const inp=$("#imv"),rg=$("#imr");
    rg.oninput=()=>{inp.value=(rg.value/10).toFixed(1)};
    inp.oninput=()=>{const v=imParse(inp.value);v&&(rg.value=v)};
    f.onsubmit=e=>{e.preventDefault();imSend(inp.value)};
    f.querySelectorAll(".im-st").forEach(b=>b.onclick=()=>{
      const cur=imParse(inp.value)||+rg.value,v=Math.max(10,Math.min(100,cur+(+b.dataset.s)));
      inp.value=imFmt(v);rg.value=v;sfx(300+v*3,.03,"sine")});
    matchMedia("(hover:hover) and (pointer:fine)").matches&&inp.focus();
  }
  const nx=$("#imnext");nx&&(nx.onclick=()=>{nx.disabled=!0;act.imNext(S.rd)});
  const rs=$("#imresign");rs&&(rs.onclick=()=>{confirm("Abandonner la partie ?")&&act.imWin("resign")});
  const ff=$("#imforfait");
  ff&&(ff.onclick=()=>{
    const o=S.ids.find(k=>k!==myId);
    if(o&&goneFor(o)<GRACE_MS-2e3)return flash("Laisse-lui encore "+goneWait(o)+" s pour se reconnecter…");
    act.imWin("forfait");
  });
  imTimer&&(clearTimeout(imTimer),imTimer=null);
  if(R.phase==="play"&&S.st==="reveal"){
    const rd=S.rd;
    imTimer=setTimeout(()=>{imTimer=null;R&&R.game==="imdb"&&R.imdb&&R.imdb.rd===rd&&R.imdb.st==="reveal"&&R.phase==="play"&&hostId(R)===myId&&act.imNext(rd)},IM.reveal);
  }
  imOppSync();
  const key=code+":"+S.t0+":"+S.rd+":"+S.st+":"+R.phase;
  if((S.st==="reveal"||R.phase==="end")&&imFx!==key){
    imFx=key;
    const win=(R.phase==="end"?S.fin:S.w)===myId;
    imCount(imTgt(S),1300);
    setTimeout(()=>{win?[523,659,784].forEach((q,k)=>setTimeout(()=>sfx(q,.16),k*100)):[330,262].forEach((q,k)=>setTimeout(()=>sfx(q,.2,"sawtooth"),k*130));
      win&&(()=>{try{confetti(innerWidth/2,innerHeight/3,70)}catch{}})()},1300);
  }
}
