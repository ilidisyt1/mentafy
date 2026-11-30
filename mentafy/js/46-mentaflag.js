/* Mentafy — Jeu Mentaflag (flg*) : devine le pays de chaque drapeau et écris son nom SANS FAUTE (touche Entrée pour valider).
   • SOLO : sans room, record dans localStorage (mfy_mentaflag).
   • 2 à 10 joueurs : room Firebase (nœuds : fl = partie, flc = propositions, flcfg = réglages). Le plus rapide gagne le plus de points.
   Drapeaux : images flagcdn.com (aucune clé API). Liste des pays : 45-mentaflag-data.js. Styles : css/30-mentaflag.css.
   Tout est dans une fonction fermée pour ne pas entrer en conflit avec les autres fichiers ; seules les fonctions
   flagMode, flgNew, flgRender, flgBind, flgLobbyHTML et flgLobBind sont publiques. Chargé AVANT 31. */
(function(){
"use strict";

const IMG=(c,w)=>"https://flagcdn.com/w"+(w||640)+"/"+c+".png",
  ALL=[],MAP={},
  REV_MS=1500,   /* durée d'affichage de la réponse avant le drapeau suivant (1,5 s) */
  RING=119.4;    /* circonférence du cercle du chrono */

/* ───── Données : pays, noms acceptés (comparaison stricte : accents, majuscules, tirets et articles ignorés, mais AUCUNE faute tolérée) ───── */
const N=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/æ/g,"ae").replace(/&/g," et ")
  .replace(/[^a-z0-9]+/g," ").trim().replace(/\bste\b/g,"sainte").replace(/\bst\b/g,"saint").replace(/^(le|la|les|l|el|the)\s+/,"").replace(/\s+/g,"");
(window.FLG_RAW||[]).forEach(s=>{
  const p=String(s).split("|"),o={c:p[0],n:p[1],a:[p[1]].concat(p[2]?p[2].split("/"):[]),lv:+p[3]===1?1:2};
  o.k=new Set(o.a.map(N)),ALL.push(o),MAP[o.c]=o;
});
const match=(g,e)=>{const x=N(g);return!!x&&!!e&&e.k.has(x)};

/* ───── Réglages ───── */
const GROUPS=[
  {k:"diff",l:"Niveau",o:[["easy","\u{1F642}","Facile"],["hard","\u{1F525}","Difficile"]]},
  {k:"n",l:"Drapeaux",o:[["10","","10"],["20","","20"],["30","","30"]]},
  {k:"t",l:"Temps par drapeau",o:[["10","","10 s"],["15","","15 s"],["20","","20 s"],["30","","30 s"]]}
];
const cfgOf=c=>(c=c||{},{diff:c.diff==="hard"?"hard":"easy",n:[10,20,30].includes(+c.n)?+c.n:10,t:[10,15,20,30].includes(+c.t)?+c.t:20}),
  groupsHTML=cfg=>`<div class="fl-cfg">${GROUPS.map(g=>`<div class="fl-row"><span>${g.l}</span><div class="fl-chips">${g.o.map(([v,ic,tx])=>`<button type="button" class="sec fl-opt${String(cfg[g.k])===v?" on":""}" data-fk="${g.k}" data-fv="${v}">${ic?`<i>${ic}</i>`:""}${tx}</button>`).join("")}</div></div>`).join("")}</div>`,
  shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  seenL=()=>{try{return JSON.parse(localStorage.getItem("mfy_flg_seen")||"[]")}catch{return[]}},
  /* Facile = pays les plus connus, avec un indice de lettres · Difficile = tous les pays, sans aucun indice */
  pick=(cfg,useSeen)=>{
    const pool=ALL.filter(e=>cfg.diff==="hard"||e.lv===1);
    if(!useSeen)return shuf(pool);
    const seen=new Set(seenL());
    return shuf(pool.filter(e=>!seen.has(e.c))).concat(shuf(pool.filter(e=>seen.has(e.c))));
  },
  hintOf=(n,first)=>{let f=!first;return[...n].map(ch=>ch===" "?"\xA0\xA0":/[\p{L}\p{N}]/u.test(ch)?f?"_":(f=!0,ch.toUpperCase()):ch).join(" ")},
  imgHTML=c=>`<img id="fl-img" class="fl-flag" src="${IMG(c,640)}" referrerpolicy="no-referrer" alt="" draggable="false" onerror="this.outerHTML='<div class=&quot;fl-fb&quot;>\u{1F6A9} Image indisponible</div>'">`,
  preload=c=>{if(!c)return;const im=new Image;im.referrerPolicy="no-referrer",im.src=IMG(c,640)},
  medal=i=>["\u{1F947}","\u{1F948}","\u{1F949}"][i]||"#"+(i+1),
  isSpec=()=>typeof SPEC!=="undefined"&&!!SPEC,
  dotsHTML=(i,n)=>Array.from({length:n},(_,k)=>`<i class="${k<i?"done":k===i?"cur":""}"></i>`).join(""),
  ringHTML=t=>`<div class="fl2-ring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" cx="22" cy="22" r="19"/><circle class="fg" id="fl-ring" cx="22" cy="22" r="19"/></svg><b id="fl-tm">${t}</b></div>`,
  setRing=(frac,left)=>{
    const r=$("#fl-ring"),tm=$("#fl-tm");
    r&&(r.style.strokeDashoffset=(RING*(1-Math.max(0,Math.min(1,frac)))).toFixed(1));
    tm&&(tm.parentNode.classList.toggle("low",left!==null&&left<=5&&left>0))
  },
  /* saisie : on valide avec la touche Entrée (pas de bouton) */
  inputHTML=(ph,dis)=>`<div class="fl2-input"><input type="text" id="fl-in" maxlength="60" enterkeyhint="go" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${ph}" ${dis?"disabled":""}><kbd>\u21B5</kbd></div>`,
  bindEnter=fn=>{const i=$("#fl-in");i&&(i.onkeydown=e=>{e.key==="Enter"&&(e.preventDefault(),fn())})};

if(typeof LOBTIPS!=="undefined")LOBTIPS.mentaflag=["Écris le nom du pays sans faute puis appuie sur Entrée : les accents, les majuscules et les tirets n\u2019ont aucune importance.","Plus tu réponds vite, plus tu gagnes de points. Les trois premiers ont même un bonus !","En facile, les lettres du nom s\u2019affichent peu à peu. En difficile, aucun indice.","Certains drapeaux se ressemblent (Indonésie / Monaco, Roumanie / Tchad) : les deux réponses sont acceptées."];

/* Thème Noël : la neige ne doit pas tomber pendant le jeu solo (si 42-noel.js expose NOEL_GAME_SEL) */
try{if(typeof NOEL_GAME_SEL!=="undefined"){Array.isArray(NOEL_GAME_SEL)?NOEL_GAME_SEL.push(".fl-solo"):typeof NOEL_GAME_SEL==="string"&&(NOEL_GAME_SEL+=",.fl-solo")}}catch{}

/* ═════════════════ Choix du mode (solo / room) ═════════════════ */
window.flagMode=function(){
  let cfg;try{cfg=cfgOf(JSON.parse(localStorage.getItem("mfy_flg_cfg")||"{}"))}catch{cfg=cfgOf({})}
  const d=document.createElement("div");
  d.className="modal";
  d.innerHTML=`<div class="card center wide g-mentaflag"><h2>\u{1F6A9} Mentaflag</h2><small>Devine le pays de chaque drapeau et écris son nom sans faute : plus tu es rapide, plus tu gagnes de points !</small>${groupsHTML(cfg)}<small class="mute" id="flg-rec"></small><button id="flg-solo">\u{1F464} Jouer en solo</button><button class="sec" id="flg-multi">\u{1F465} Créer une room (2 à 10 joueurs)</button><button class="sec" id="flg-x">Annuler</button></div>`;
  const showRec=()=>{const r=recs()[recKey(cfg)],e=d.querySelector("#flg-rec");e&&(e.textContent=r?"\u{1F3C5} Ton record en solo avec ces réglages : "+r+" pts":"")};
  d.onclick=e=>{
    if(e.target===d||e.target.id==="flg-x")return d.remove();
    const b=e.target.closest("[data-fk]");
    if(b){const k=b.dataset.fk;cfg[k]=k==="diff"?b.dataset.fv:+b.dataset.fv,b.parentNode.querySelectorAll("[data-fk]").forEach(x=>x.classList.toggle("on",x===b)),showRec();return}
    const save=()=>{try{localStorage.setItem("mfy_flg_cfg",JSON.stringify(cfg))}catch{}};
    if(e.target.id==="flg-solo"){save(),d.remove();const c2=Object.assign({},cfg);typeof mfIntro==="function"?mfIntro("Mentaflag",()=>soloStart(c2)):soloStart(c2);return}
    if(e.target.id==="flg-multi"){save(),d.remove(),createRoom("mentaflag",0,{flcfg:{diff:cfg.diff,n:cfg.n,t:cfg.t}})}
  };
  document.body.appendChild(d),showRec();
};

/* ═════════════════ MULTIJOUEUR ═════════════════ */
window.flgNew=function(ids,c){
  const cfg=cfgOf(c.flcfg),Q=pick(cfg,!1).slice(0,cfg.n).map(e=>e.c),st=now()+4500,z=()=>Object.fromEntries(ids.map(k=>[k,0]));
  return{ord:ids,n:Q.length,q:Q,idx:0,T:cfg.t,stage:"q",st,dl:st+cfg.t*1e3,sc:z(),cc:z(),tt:z()};
};

window.flgLobbyHTML=function(){
  const c=cfgOf(R.flcfg);
  return hostId(R)===myId
    ?`<div class="card center g-mentaflag" id="fl-cfg"><label>\u{1F6A9} RÉGLAGES DE LA PARTIE</label>${groupsHTML(c)}<small class="mute">Écris le nom du pays sans faute : le plus rapide gagne le plus de points.</small></div>`
    :`<div class="card center"><label>\u{1F6A9} RÉGLAGES DE LA PARTIE</label><div class="dash-stats" style="justify-content:center"><span>${c.diff==="hard"?"\u{1F525} Difficile":"\u{1F642} Facile"}</span><span>\u{1F6A9} ${c.n} drapeaux</span><span>\u23F1\uFE0F ${c.t} s</span></div><small class="mute">${c.diff==="hard"?"Tous les pays · aucun indice":"Pays connus · indice de lettres"}</small></div>`;
};
window.flgLobBind=function(){
  const g=$("#fl-cfg");
  g&&(g.onclick=e=>{const b=e.target.closest("[data-fk]");if(!b)return;const k=b.dataset.fk;roomRef.child("flcfg/"+k).set(k==="diff"?b.dataset.fv:+b.dataset.fv)});
};

let key="",pend=!1,lastWrong=0,lastFound=0,low=0;
const sb=()=>{
  const K=R.fl;
  return K.ord.map(id=>({id,p:R.players[id],s:K.sc&&K.sc[id]||0})).filter(x=>x.p).sort((a,b)=>b.s-a.s).map((x,i)=>{
    const f=K.found&&K.found[x.id];
    return`<div class="fl2-pl${f?" ok":""}${x.p.gone?" g":""}${x.id===myId?" me":""}"><span class="rk">${i<3&&x.s?medal(i):"#"+(i+1)}</span>${avatar(x.p,"sm")}<span class="nm">${esc(x.p.name)}</span>${f?`<em>\u2714 ${esc(f.s)}s</em>`:""}<b>${x.s}</b></div>`;
  }).join("");
},
/* seules les 4 dernières propositions sont affichées sous la zone de saisie */
feed=()=>Object.values(R.flc||{}).sort((a,b)=>(a.ts||0)-(b.ts||0)).slice(-4).map(m=>m.k==="s"
  ?`<div class="fl2-m s">\u{1F389} ${esc(m.name)} a trouvé en ${esc(m.s)}s <b>+${esc(m.p)}</b></div>`
  :`<div class="fl2-m"><b>${esc(m.name)}</b> ${esc(m.text)}</div>`).join(""),
endCard=(rows,foot)=>`<div class="card fl2-end"><h2>\u{1F3C6} Classement final</h2>${rows}${foot}</div>`,
endHTML=()=>{
  const K=R.fl,rk=K.ord.map(id=>({id,p:R.players[id],s:K.sc&&K.sc[id]||0,c:K.cc&&K.cc[id]||0,t:K.tt&&K.tt[id]||0})).filter(x=>x.p).sort((a,b)=>b.s-a.s||b.c-a.c||a.t-b.t),w=rk[0];
  return`<div id="flwrap" class="fl2 g-mentaflag">${endCard(
    (w?`<div class="fl2-win">${w.id===myId?"\u{1F3C6} Tu gagnes !":"\u{1F6A9} "+esc(w.p.name)+" gagne !"}</div>`:"")+rk.map((x,i)=>`<div class="fl2-rk${i===0?" first":""}"><span class="m">${medal(i)}</span>${avatar(x.p,"sm")}<span class="nm">${esc(x.p.name)}${x.id===myId?" <small>(toi)</small>":""}</span><small>${x.c}/${K.n} · ${x.c?(x.t/x.c).toFixed(1):"–"}s</small><b>${x.s}<small> pts</small></b></div>`).join(""),
    hostId(R)===myId?'<button id="again" style="width:100%">Rejouer</button>':"<small class=\"mute\">L\u2019hôte peut relancer une partie.</small>")}</div>`;
};

window.flgRender=function(){
  const K=R.fl;
  if(!K)return'<div class="card center">Chargement\u2026</div>';
  const mf=K.found&&K.found[myId]?1:0,k2=R.phase+"|"+K.idx+"|"+K.stage+"|"+mf,nf=Object.keys(K.found||{}).length;
  if(k2===key&&$("#flwrap")){
    const s=$("#fl-sb");s&&(s.innerHTML=sb());
    const f=$("#fl-feed");f&&(f.innerHTML=feed());
    return nf>lastFound&&typeof sfx==="function"&&sfx(700,.08),lastFound=nf,null;
  }
  if(key=k2,lastFound=nf,R.phase==="end")return endHTML();
  const c0=K.q[K.idx],e=MAP[c0],rev=K.stage==="rev",pre=now()<K.st,spec=isSpec(),mine=K.found&&K.found[myId];
  let low2;
  if(rev){
    const fl=Object.entries(K.found||{}).map(([id,f])=>({id,f,p:R.players[id]})).filter(x=>x.p).sort((a,b)=>a.f.r-b.f.r);
    low2=`<div class="fl2-rev"><div class="fl2-ans">${esc(e?e.n:"?")}</div><div class="fl2-found">${fl.length?fl.map(x=>`<span class="fl2-fc">${["\u{1F947}","\u{1F948}","\u{1F949}"][x.f.r-1]||"\u2714"} <b>${esc(x.p.name)}</b> <small>${esc(x.f.s)}s</small> <em>+${esc(x.f.p)}</em></span>`).join(""):'<span class="mute">Personne n\u2019a trouvé \u{1F605}</span>'}</div></div>`;
  }else low2=`<div class="fl-hint" id="fl-hint"></div>${spec?'<div class="fl-msg">\u{1F440} Tu regardes la partie</div>':inputHTML(mf?"\u2705 Trouvé ! Attends les autres\u2026":"Nom du pays, puis Entrée",mf||pre)}<div class="fl2-feed" id="fl-feed">${feed()}</div>`;
  return`<div id="flwrap" class="fl2 g-mentaflag"><div class="fl2-players" id="fl-sb">${sb()}</div>
  <div class="card fl2-stage"><div class="fl2-top"><div class="fl2-dots">${dotsHTML(K.idx,K.n)}</div>${ringHTML(K.T)}</div>
  <div class="fl2-flagbox${rev?mine?" good":" bad":""}"><div class="fl2-glow"></div>${imgHTML(c0)}<div class="fl-cd" id="fl-cd" style="display:${pre&&!rev&&K.idx===0?"flex":"none"}"></div>${rev&&mine?`<div class="fl2-pts">+${esc(mine.p)}</div>`:""}</div>
  <div class="fl2-lower">${low2}</div></div></div>`;
};

window.flgBind=function(){
  const K=R.fl;if(!K)return;
  bindEnter(guess);
  if(R.phase==="end"&&celeb!==code+"flg"&&(celeb=code+"flg",confetti(innerWidth/2,innerHeight/3,80)),R.phase==="play")for(let k=1;k<=2;k++)preload(K.q[K.idx+k]);
};

function guess(){
  const i=$("#fl-in");
  if(!i||!R||!R.fl||isSpec())return;
  const txt=i.value.trim().slice(0,60);
  if(!txt)return;
  const K=R.fl,n0=now();
  if(R.phase!=="play"||K.stage!=="q"||n0<K.st||n0>=K.dl||K.found&&K.found[myId])return;
  const ix=K.idx,e=MAP[K.q[ix]],TS=firebase.database.ServerValue.TIMESTAMP;
  if(match(txt,e)){
    i.value="";
    tx(c=>{
      const P=c.fl;
      if(!P||c.phase!=="play"||P.stage!=="q"||P.idx!==ix||P.found&&P.found[myId])return;
      const n=now();
      if(n<P.st||n>=P.dl)return;
      const rank=Object.keys(P.found||{}).length,rem=(P.dl-n)/(P.dl-P.st),pts=Math.round(100+800*rem)+([100,50,25][rank]||0),el=(n-P.st)/1e3;
      return P.found=P.found||{},P.found[myId]={p:pts,s:Math.round(el*10)/10,r:rank+1},P.sc=P.sc||{},P.sc[myId]=(P.sc[myId]||0)+pts,P.cc=P.cc||{},P.cc[myId]=(P.cc[myId]||0)+1,P.tt=P.tt||{},P.tt[myId]=Math.round(((P.tt[myId]||0)+el)*10)/10,c;
    }).then(r=>{
      if(r&&r.committed){
        const f=((r.snapshot.val()||{}).fl||{}).found,m=f&&f[myId];
        m&&roomRef.child("flc").push({k:"s",name:me.name,s:m.s,p:m.p,ts:TS}),sfx(660,.12),sfx(990,.14);
      }
    }).catch(()=>{});
    return;
  }
  /* mauvaise réponse : le texte est gardé (et sélectionné) pour pouvoir corriger une faute d'orthographe */
  i.parentNode.classList.remove("fl-shake"),i.parentNode.offsetWidth,i.parentNode.classList.add("fl-shake");
  now()-lastWrong<600||(lastWrong=now(),i.select(),sfx(160,.08,"sawtooth"),roomRef.child("flc").push({k:"m",by:myId,name:me.name,text:txt,ts:TS}).catch(()=>{}));
}

/* affichage : compte à rebours, cercle du chrono, indice (mis à jour 5 fois par seconde sans redessiner la page) */
setInterval(()=>{
  if(!R||R.game!=="mentaflag"||R.phase!=="play"||!R.fl)return;
  const K=R.fl,n=now(),T=K.T*1e3,tm=$("#fl-tm");
  if(!tm)return;
  const e=MAP[K.q[K.idx]];
  if(!e)return;
  const hard=cfgOf(R.flcfg).diff==="hard",cd=$("#fl-cd"),inp=$("#fl-in"),hint=$("#fl-hint");
  if(K.stage==="rev"){tm.textContent="\u2714",setRing(0,null);return}
  if(n<K.st){cd&&K.idx===0&&(cd.style.display="flex",cd.textContent=Math.max(1,Math.ceil((K.st-n)/1e3))),tm.textContent=K.T,setRing(1,null),inp&&(inp.disabled=!0);return}
  cd&&cd.style.display!=="none"&&(cd.style.display="none");
  const left=Math.max(0,Math.ceil((K.dl-n)/1e3)),el=(n-K.st)/1e3;
  tm.textContent=left,setRing((K.dl-n)/T,left);
  const dis=!!(K.found&&K.found[myId])||n>=K.dl;
  inp&&inp.disabled!==dis&&(inp.disabled=dis,dis||inp.focus()),
  hint&&(hint.textContent=hard?"":hintOf(e.n,el>K.T/2));
},200);

/* l'hôte fait avancer la partie : fin de la question, révélation, question suivante */
setInterval(()=>{
  if(!R||R.game!=="mentaflag"||R.phase!=="play"||!R.fl||isSpec()||hostId(R)!==myId||pend)return;
  const K=R.fl,n=now(),al0=K.ord.filter(id=>R.players[id]&&!R.players[id].gone),
    all=K.stage==="q"&&al0.length>0&&al0.every(id=>K.found&&K.found[id]);
  al0.length<2?low||(low=n):low=0;
  const lowOk=al0.length<2&&low&&n-low>12e3;
  (n>=K.dl||all||lowOk)&&(pend=!0,tx(c=>{
    const K2=c.fl;
    if(!K2||c.phase!=="play")return;
    const n2=now(),al=K2.ord.filter(id=>c.players[id]&&!c.players[id].gone);
    if(al.length<2&&lowOk)return c.phase="end",c;
    if(K2.stage==="q")return n2>=K2.dl||al.length>0&&al.every(id=>K2.found&&K2.found[id])?(K2.stage="rev",K2.dl=n2+REV_MS,c):void 0;
    if(K2.stage==="rev"&&n2>=K2.dl)return K2.idx+1>=K2.n?(c.phase="end",c):(K2.idx++,K2.stage="q",K2.st=n2+800,K2.dl=K2.st+K2.T*1e3,K2.found=null,c.flc=null,c);
  }).catch(()=>{}).finally(()=>pend=!1));
},250);

/* ═════════════════ SOLO ═════════════════ */
let S=null,sT=null;
const recKey=c=>c.diff+"-"+c.n+"-"+c.t;
function recs(){try{return JSON.parse(localStorage.getItem("mfy_mentaflag")||"{}")||{}}catch{return{}}}

function soloStart(cfg){
  const Q=pick(cfg,!0).slice(0,cfg.n).map(e=>e.c);
  try{localStorage.setItem("mfy_flg_seen",JSON.stringify(seenL().concat(Q).slice(-150)))}catch{}
  S={cfg,q:Q,i:0,score:0,cc:0,tt:0,streak:0,best:0,stage:"q",st:Date.now()+3000,dl:0,res:null,nt:0,rec:recs()[recKey(cfg)]||0};
  S.dl=S.st+cfg.t*1e3,clearInterval(sT),sT=setInterval(soloTick,100),soloDraw();
}

function soloDraw(){
  if(!S)return;
  const e=MAP[S.q[S.i]],rev=S.stage==="rev",showCd=!rev&&S.i===0&&Date.now()<S.st;
  let lower;
  if(rev){
    const r=S.res;
    lower=`<div class="fl2-rev"><div class="fl2-ans">${esc(e.n)}</div><div class="fl2-found">${r.ok?`<span class="fl2-fc">\u2714 <b>Bravo !</b> <small>${r.s}s</small> <em>+${r.pts}</em></span>`:`<span class="fl2-fc bad">${r.why==="skip"?"\u23ED Passé":"\u23F1\uFE0F Temps écoulé"}</span>`}</div></div>`;
  }else lower=`<div class="fl-hint" id="fl-hint"></div>${inputHTML("Nom du pays, puis Entrée",Date.now()<S.st)}<div class="fl-msg" id="fl-msg"></div><div class="fl2-skipw"><button type="button" class="fl2-skip" id="fls-skip">Passer ce drapeau \u23ED</button></div>`;
  $("#app").className="room-wide",
  $("#app").innerHTML=`${typeof logo!=="undefined"?logo:""}<div class="fl2 fl-solo g-mentaflag" id="fls">
  <div class="fl2-players"><span class="fl2-stat">\u2B50 <b>${S.score}</b> pts</span><span class="fl2-stat">\u{1F525} série <b>${S.streak}</b></span>${S.rec?`<span class="fl2-stat">\u{1F3C5} record <b>${Math.max(S.rec,S.score)}</b></span>`:""}<button class="sec fl2-quit" id="fls-quit">Quitter</button></div>
  <div class="card fl2-stage"><div class="fl2-top"><div class="fl2-dots">${dotsHTML(S.i,S.q.length)}</div>${ringHTML(S.cfg.t)}</div>
  <div class="fl2-flagbox${rev?S.res.ok?" good":" bad":""}"><div class="fl2-glow"></div>${imgHTML(S.q[S.i])}<div class="fl-cd" id="fl-cd" style="display:${showCd?"flex":"none"}"></div>${rev&&S.res.ok?`<div class="fl2-pts">+${S.res.pts}</div>`:""}</div>
  <div class="fl2-lower">${lower}</div></div></div>`;
  $("#fls-quit").onclick=()=>{if(confirm("Quitter la partie ?"))soloQuit()};
  const sk=$("#fls-skip");sk&&(sk.onclick=()=>{S&&S.stage==="q"&&Date.now()>=S.st&&soloReveal(!1,"skip")});
  bindEnter(soloSubmit),preload(S.q[S.i+1]),soloTick();
}

function soloTick(){
  if(!S)return;
  if(!$("#fls")){clearInterval(sT),sT=null;return}
  const tm=$("#fl-tm");
  if(S.stage!=="q"){tm&&(tm.textContent="\u2714"),setRing(0,null);return}
  const n=Date.now(),cd=$("#fl-cd"),inp=$("#fl-in"),hint=$("#fl-hint");
  if(n<S.st){cd&&S.i===0&&(cd.style.display="flex",cd.textContent=Math.max(1,Math.ceil((S.st-n)/1e3))),tm&&(tm.textContent=S.cfg.t),setRing(1,null),inp&&(inp.disabled=!0);return}
  if(n>=S.dl)return soloReveal(!1,"time");
  cd&&cd.style.display!=="none"&&(cd.style.display="none");
  const left=Math.max(0,Math.ceil((S.dl-n)/1e3)),el=(n-S.st)/1e3;
  tm&&(tm.textContent=left),setRing((S.dl-n)/(S.cfg.t*1e3),left),
  inp&&inp.disabled&&(inp.disabled=!1,inp.focus()),
  hint&&(hint.textContent=S.cfg.diff==="hard"?"":hintOf(MAP[S.q[S.i]].n,el>S.cfg.t/2));
}

function soloSubmit(){
  if(!S||S.stage!=="q"||Date.now()<S.st)return;
  const i=$("#fl-in"),txt=i?i.value.trim():"";
  if(!txt)return;
  if(match(txt,MAP[S.q[S.i]]))return i.value="",soloReveal(!0);
  const w=i.parentNode;
  w.classList.remove("fl-shake"),w.offsetWidth,w.classList.add("fl-shake"),i.select(),sfx(160,.08,"sawtooth");
  const m=$("#fl-msg");m&&(m.textContent="\u274C Ce n\u2019est pas ça… ou il y a une faute d\u2019orthographe !");
}

function soloReveal(ok,why){
  if(!S||S.stage!=="q")return;
  const n=Date.now(),el=Math.round((Math.min(n,S.dl)-S.st)/100)/10;
  if(ok){
    S.streak++,S.best=Math.max(S.best,S.streak);
    const pts=Math.round(100+800*Math.max(0,(S.dl-n)/(S.dl-S.st)))+Math.min(4,S.streak-1)*25;
    S.score+=pts,S.cc++,S.tt=Math.round((S.tt+el)*10)/10,S.res={ok:1,pts,s:el},sfx(660,.12),sfx(990,.14);
  }else S.streak=0,S.res={ok:0,why},sfx(160,.12,"sawtooth");
  S.stage="rev",clearTimeout(S.nt),S.nt=setTimeout(soloNext,REV_MS),soloDraw();
}

function soloNext(){
  if(!S||S.stage!=="rev")return;
  clearTimeout(S.nt);
  if(++S.i>=S.q.length)return soloEnd();
  S.stage="q",S.res=null,S.st=Date.now()+500,S.dl=S.st+S.cfg.t*1e3,soloDraw();
}

function soloEnd(){
  clearInterval(sT),sT=null;
  const k=recKey(S.cfg),R0=recs(),prev=R0[k]||0,isRec=S.score>prev&&S.score>0;
  if(isRec)try{R0[k]=S.score,localStorage.setItem("mfy_mentaflag",JSON.stringify(R0))}catch{}
  const cfg=S.cfg,st=S;
  $("#app").className="room-wide",
  $("#app").innerHTML=`${typeof logo!=="undefined"?logo:""}<div class="fl2 fl-solo g-mentaflag" id="fls"><div class="card fl2-end"><h2>\u{1F6A9} Partie terminée !</h2><div class="fl2-win">${isRec?"\u{1F3C5} Nouveau record !":"\u2B50 Score final"}</div><div class="fl-big">${st.score} <small>pts</small></div><div class="fl2-found" style="justify-content:center"><span class="fl2-fc">\u2714 ${st.cc}/${st.q.length} trouvés</span><span class="fl2-fc">\u23F1\uFE0F ${st.cc?(st.tt/st.cc).toFixed(1):"–"}s en moyenne</span><span class="fl2-fc">\u{1F525} série max : ${st.best}</span></div><small class="mute">${isRec?"Ancien record : "+prev+" pts":"Ton record avec ces réglages : "+prev+" pts"}</small><button id="fls-again" style="width:100%">Rejouer</button><button class="sec" id="fls-cfg" style="width:100%">Changer les réglages</button><button class="sec" id="fls-menu" style="width:100%">Retour au menu</button></div></div>`;
  $("#fls-again").onclick=()=>soloStart(cfg),$("#fls-cfg").onclick=()=>{S=null,menu(),window.flagMode()},$("#fls-menu").onclick=soloQuit;
  st.cc>=Math.ceil(st.q.length/2)&&typeof confetti==="function"&&confetti(innerWidth/2,innerHeight/3,isRec?110:60);
  S.stage="end";
}

function soloQuit(){
  S&&clearTimeout(S.nt),clearInterval(sT),sT=null,S=null,menu();
}
})();
