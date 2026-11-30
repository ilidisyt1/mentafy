/* Mentafy — Mentabutton (solo) : DÉSAMORCE LA BOMBE. Un gros bouton, une consigne par niveau, UNE SEULE VIE.
   Le verdict ne tombe qu'à la FIN du chrono (aucun « check » immédiat) ; si c'est faux, la bombe explose.
   Jeu en PAYSAGE : sur téléphone, plein écran paysage ; sinon la scène est tournée de 90°.
   Réglages : MB_PAL (paliers de niveaux : nom + teinte), MB_PHRASES, MB_TARGETS, les fonctions MB_F.* (un type de défi chacune)
   et la table MB_T (niveau d'apparition + fréquence). Record : localStorage « mfy_mentabutton ». Chargé AVANT 31-init-demarrage.js */

const MB_LIVES=1,MB_SEG=32,MB_KEY="mfy_mentabutton";
/* Paliers : à partir du niveau `from`, nom + teinte (0 = rouge, 25 = orange) du décor et de l'anneau */
const MB_PAL=[{from:1,n:"Apprenti",h:12},{from:5,n:"Artificier",h:26},{from:10,n:"Démineur",h:0},{from:15,n:"Expert",h:34},{from:20,n:"Maître",h:350},{from:30,n:"Légende",h:18}];
const mbPal=lv=>{let p=MB_PAL[0];for(const x of MB_PAL)if(lv>=x.from)p=x;return p};

/* Phrases du défi « Clique pour chaque mot » (le nombre de mots est compté automatiquement) */
const MB_PHRASES=[
"Clique pour chaque mot de cette phrase",
"Un clic par mot de ce texte",
"Appuie autant de fois qu'il y a de mots ici",
"Chaque mot de cette phrase vaut un clic",
"Un petit clic pour chaque mot",
"Tu dois cliquer une fois par mot",
"Clique sur le bouton pour chaque mot écrit dessus",
"Compte bien les mots de cette phrase avant de cliquer",
"Attention à appuyer exactement le bon nombre de fois",
"Cette phrase est très courte",
"Un clic par mot, pas un de plus",
"Appuie pour chaque mot de cette longue phrase qui ne finit jamais vraiment",
"Mentabutton adore les gens qui savent compter",
"Si tu lis bien, tu cliqueras bien"
];
/* Défis « repère » : [nom, emoji cible, emojis pièges] */
const MB_TARGETS=[
{n:"un rat",ic:"🐀",bad:["🐭","🐹","🦔","🐿️","🐇","🐈"]},
{n:"une pomme",ic:"🍎",bad:["🍐","🍌","🍇","🍓","🍊","🍋"]},
{n:"une grenouille",ic:"🐸",bad:["🐢","🐊","🦎","🐍","🐛"]},
{n:"un fantôme",ic:"👻",bad:["💀","🤡","👽","🎃","🤖"]},
{n:"une étoile",ic:"⭐",bad:["🌙","☀️","🌈","☁️","❄️"]},
{n:"un chat",ic:"🐱",bad:["🐶","🐰","🦊","🐻","🐼"]},
{n:"une pizza",ic:"🍕",bad:["🍔","🌭","🍟","🥪","🌮"]}
];
const MB_TONES=[{n:"vert",t:"green",e:"🟢"},{n:"rouge",t:"red",e:"🔴"},{n:"bleu",t:"blue",e:"🔵"},{n:"orange",t:"orange",e:"🟠"},{n:"violet",t:"purple",e:"🟣"},{n:"jaune",t:"yellow",e:"🟡"}];
/* Mots du défi « un clic par lettre » */
const MB_WORDS=["ami","chat","lune","pomme","robot","tigre","banane","fusée","dragon","girafe","bouton","cuisine","voiture","fromage","musique","chocolat","aventure"];
/* Temps en plus (le jeu allait trop vite) : MB_EXTRA = ms ajoutées aux défis « en clics » ; MB_SLOW = ms ajoutées par élément des défis en série ; MB_READ = temps de lecture avant une série */
const MB_EXTRA=1500,MB_SLOW=700,MB_READ=4000;
const MB_STROOP=[{w:"ROUGE",c:"#ef4444"},{w:"VERT",c:"#4ade80"},{w:"BLEU",c:"#60a5fa"},{w:"JAUNE",c:"#facc15"}];
const MB_TRAPS=["NE CLIQUE PAS","NE TOUCHE À RIEN","N'APPUIE PAS","SURTOUT, NE CLIQUE PAS","PAS TOUCHE !","ATTENDS…"];
const MB_OK=["Désamorcée !","Câble coupé !","Ouf, juste à temps !","Sang-froid parfait !","Bien joué !","Sauvé !"];

let MB=null;

/* ───── petits utilitaires ───── */
const mbBest=()=>{try{return+localStorage.getItem(MB_KEY)||0}catch{return 0}};
const mbSetBest=v=>{try{localStorage.setItem(MB_KEY,String(v))}catch{}};
const mbSnd=n=>{try{SND.play(n)}catch{}};
const mbBeep=(f,d)=>{try{sfx(f,d)}catch{}};
const mbConf=(n=40)=>{try{confetti(innerWidth/2,innerHeight/2,n)}catch{}};
const mbR=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const mbPick=a=>a[Math.floor(Math.random()*a.length)];
const mbTok=s=>(s.match(/\S+/g)||[]).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
const mbDur=(lv,min)=>Math.max((min||560)+MB_SLOW,1300+MB_SLOW-lv*30);   /* durée d'un élément d'une série (ms) */
function mbT(fn,ms){const M=MB;if(!M)return;M.tos.push(setTimeout(()=>{MB===M&&fn()},ms))}

/* ───── génération des défis ───── */
/* mbSeq : fabrique une série de `len` éléments (mk reçoit l'élément précédent) avec au moins minNeed « clics attendus » */
function mbSeq(len,mk,minNeed,minZero){
  for(let g=0;g<60;g++){const a=[];for(let i=0;i<len;i++)a.push(mk(a[i-1]));
    if(a.filter(x=>x.need).length>=(minNeed==null?2:minNeed)&&a.filter(x=>!x.need).length>=(minZero||0))return a}
  return a0(len,mk)
}
function a0(len,mk){const a=[];for(let i=0;i<len;i++)a.push(mk(a[i-1]));return a}
function mbStream(id,title,text,items,lv,o){
  const ms=mbDur(lv,o&&o.min);items=items.map(x=>Object.assign({ms},x));
  return Object.assign({id,k:"stream",title,text,items,read:MB_READ,tot:items.length*ms},o||{})
}
const mbLen=lv=>Math.min(16,6+Math.floor(lv/2));

const MB_F={
  /* Clique une fois par mot de la phrase affichée */
  words(lv){
    const mx=Math.min(14,7+Math.floor(lv/2)),pool=MB_PHRASES.filter(p=>mbTok(p)>=2&&mbTok(p)<=mx),
      p=mbPick(pool.length?pool:MB_PHRASES.slice(0,3)),n=mbTok(p),per=Math.max(330,560-lv*12);
    return{id:"words",k:"count",title:mbPick(["Un clic par mot de la phrase","Compte les mots, puis clique"]),text:p,n,gap:0,ms:2200+n*per,exp:n+" mots = "+n+" clics"}
  },
  /* Clique N fois (calcul de plus en plus vicieux) */
  math(lv){
    let t,n;const r=lv<3?0:mbR(0,lv<6?3:5);
    if(r===0){n=mbR(2,Math.min(8,3+lv));t="Clique "+n+" fois"}
    else if(r===1){const a=mbR(1,5),b=mbR(1,Math.min(7,3+Math.floor(lv/2)));n=a+b;t="Clique "+a+" + "+b+" fois"}
    else if(r===2){const a=mbR(4,12),b=mbR(1,a-2);n=a-b;t="Clique "+a+" − "+b+" fois"}
    else if(r===3){let a,b;do{a=mbR(2,4);b=mbR(2,4)}while(a*b>12);n=a*b;t="Clique "+a+" × "+b+" fois"}
    else if(r===4){const a=2*mbR(2,6);n=a/2;t="Clique la moitié de "+a+" fois"}
    else{const k=mbR(2,4);n=k*3;t="Clique le triple de "+k+" fois"}
    return{id:"math",k:"count",title:"Fais le calcul, puis clique le résultat",text:t,n,gap:0,ms:2400+n*Math.max(330,560-lv*12),exp:"Il fallait cliquer "+n+" fois"}
  },
  /* Ne rien faire */
  trap(lv){
    return{id:"trap",k:"count",title:"Ne fais RIEN",text:mbPick(MB_TRAPS),n:0,gap:0,ms:Math.max(2600,4000-lv*60),exp:"Il ne fallait pas cliquer"}
  },
  /* Clique très vite N fois */
  rapid(lv){
    const n=mbR(3,Math.min(8,3+Math.floor(lv/4))),gap=Math.max(260,430-lv*6);
    return{id:"rapid",k:"count",title:"Enchaîne les clics",text:"Clique "+n+" fois TRÈS vite",n,gap,ms:3800,exp:"Il fallait "+n+" clics très rapides"}
  },
  /* Clique TRÈS lentement */
  slow(lv){
    const n=mbR(3,Math.min(5,3+Math.floor(lv/6)));
    return{id:"slow",k:"count",title:"Clique lentement",text:"Clique "+n+" fois TRÈS lentement",sub:"1 seconde entre chaque",n,gap:3200,minGap:1000,ms:2200+n*1800,exp:"Il fallait "+n+" clics espacés d'1 seconde"}
  },
  /* Compte les éclairs puis clique autant de fois */
  flash(lv){
    const n=mbR(2,Math.min(8,3+Math.floor(lv/3)));
    return{id:"flash",k:"count",title:"Compte les éclairs ⚡ puis clique autant de fois",text:"Compte les éclairs",text2:"Clique autant de fois !",fl:n,fi:760,n,gap:0,ms:2600+n*420,exp:"Il y avait "+n+" éclairs"}
  },
  /* Clique pour chaque emoji cible dans la rangée */
  emoji(lv){
    const s=mbPick(MB_TARGETS),len=mbR(6,Math.min(15,8+Math.floor(lv/2)));let arr,n;
    do{arr=[];n=0;for(let i=0;i<len;i++){if(Math.random()<.4){arr.push(s.ic);n++}else arr.push(mbPick(s.bad))}}while(n<2||n>9);
    return{id:"emoji",k:"count",title:"Compte les "+s.ic+" dans la rangée, puis clique autant de fois",text:"Clique pour chaque "+s.ic,sub:arr.join(" "),n,gap:0,ms:3500+len*380+n*Math.max(300,500-lv*10),exp:n+" "+s.ic+" = "+n+" clics"}
  },
  /* Un clic par lettre du mot */
  letters(lv){
    const mx=Math.min(9,4+Math.floor(lv/2)),pool=MB_WORDS.filter(w=>[...w].length<=mx),w=mbPick(pool.length?pool:MB_WORDS.slice(0,5)),n=[...w].length;
    return{id:"letters",k:"count",title:"Un clic par LETTRE du mot",text:w.toUpperCase(),sub:"compte les lettres",n,gap:0,ms:2600+n*Math.max(330,560-lv*12),exp:w.toUpperCase()+" = "+n+" lettres"}
  },
  /* Clique autant de fois que ton niveau */
  self(lv){
    const n=lv;
    return{id:"self",k:"count",title:"Regarde le numéro du niveau",text:"Clique autant de fois que ton numéro de niveau",sub:"regarde en haut",n,gap:0,ms:2800+n*Math.max(330,560-lv*12),exp:"Niveau "+lv+" = "+lv+" clics"}
  },
  /* Retiens le nombre affiché, puis clique-le */
  memo(lv){
    const n=mbR(2,Math.min(9,3+Math.floor(lv/4)));
    return{id:"memo",k:"count",memo:n,mt:1500,title:"Retiens le nombre",text:"Retiens ce nombre",text2:"Clique le nombre retenu !",n,gap:0,ms:2400+n*Math.max(330,560-lv*12),exp:"Le nombre était "+n}
  },
  /* Trois chiffres : clique celui du milieu / le plus grand / le plus petit */
  digits(lv){
    let d;do{d=[mbR(1,9),mbR(1,9),mbR(1,9)]}while(new Set(d).size<3);
    const m=mbPick(["mid","max","min"]),n=m==="mid"?d[1]:m==="max"?Math.max(...d):Math.min(...d),
      t={mid:"le chiffre du MILIEU",max:"le PLUS GRAND chiffre",min:"le PLUS PETIT chiffre"}[m];
    return{id:"digits",k:"count",title:"Lis bien",text:"Clique "+t,sub:d.join("  ·  "),n,gap:0,ms:2800+n*Math.max(330,560-lv*12),exp:"Il fallait cliquer "+n+" fois"}
  },
  /* Reproduis (ou modifie) le nombre de clics du niveau précédent */
  echo(lv){
    const M=MB,L=M.lastN,opts=["same","same","plus"];
    if(L>=2)opts.push("minus");if(L<=5)opts.push("double");
    const r=mbPick(opts);let n,t;
    if(r==="same"){n=L;t="Clique autant de fois qu'au niveau précédent"}
    else if(r==="plus"){n=L+1;t="Clique 1 fois DE PLUS qu'au niveau précédent"}
    else if(r==="minus"){n=L-1;t="Clique 1 fois DE MOINS qu'au niveau précédent"}
    else{n=L*2;t="Clique le DOUBLE du niveau précédent"}
    return{id:"echo",k:"count",title:"Souviens-toi : combien de clics au niveau d'avant ?",text:t,n,gap:0,ms:2800+n*Math.max(330,560-lv*12),exp:"Au niveau d'avant : "+L+" clic"+(L>1?"s":"")+" → il fallait "+n}
  },
  /* Clique pile quand le compteur arrive à 0 */
  sync(lv){
    const sec=mbR(3,5);
    return{id:"sync",k:"sync",title:"Clique PILE quand le compteur arrive à 0",text:"Clique quand le compteur arrive à 0",at:sec*1000,pre:2000,win:Math.max(260,460-lv*8),ms:0,exp:"Il fallait cliquer sur le 0"}
  },
  /* Reste appuyé N secondes puis relâche */
  hold(lv){
    const blind=lv>=8&&Math.random()<.5,sec=Math.min(6,2+Math.floor(lv/5)+mbR(0,1));
    return{id:"hold",k:"hold",title:blind?"Compte dans ta tête : maintiens sans voir le temps":"Maintiens le bouton enfoncé, puis relâche",blind,sec,lo:blind?sec*1000-450:sec*1000,hi:sec*1000+(blind?450:900),ms:sec*1000+4200,
      text:blind?"Maintiens "+sec+" secondes… sans voir le temps":"Maintiens appuyé "+sec+" secondes puis relâche",exp:"Il fallait tenir "+sec+" s"}
  },
  /* Un clic quand tu vois l'animal / l'objet cible (ou l'inverse) */
  animal(lv){
    const s=mbPick(MB_TARGETS),inv=lv>=8&&Math.random()<.4;
    const items=mbSeq(mbLen(lv),prev=>{
      const pt=prev&&prev.t,isT=!pt&&Math.random()<.42;let f;
      do{f=isT?s.ic:mbPick(s.bad)}while(prev&&prev.f.big===f);
      return{f:{big:f},t:isT,need:(inv?!isT:isT)?1:0}
    },2,1);
    return mbStream("animal","Reste concentré",inv?"Clique sur TOUT sauf "+s.n+" "+s.ic:"Clique à chaque fois que tu vois "+s.n+" "+s.ic,items,lv,
      {sub:inv?"tout sauf "+s.ic:s.ic+" = clique",cap:inv?"Tout sauf "+s.n+" "+s.ic:s.n.replace(/^./,c=>c.toUpperCase())+" "+s.ic+" = clique",no:inv?"C'était "+s.n+" !":"Ce n'était pas "+s.n+" !",miss:"Tu as raté ton clic !"})
  },
  /* Clique quand le bouton prend la bonne couleur (ou toutes sauf celle-là) */
  colors(lv){
    const T=mbPick(MB_TONES),inv=lv>=6&&Math.random()<.4;
    const items=mbSeq(mbLen(lv),prev=>{
      let c;do{c=Math.random()<(inv?.6:.4)?T:mbPick(MB_TONES)}while(prev&&prev.f.tone===c.t);
      return{f:{tone:c.t},need:(inv?c.t!==T.t:c.t===T.t)?1:0}
    },2,1);
    return mbStream("colors","Regarde la couleur du bouton",inv?"Le bouton change de couleur : clique SAUF quand il est "+T.n:"Le bouton change de couleur : clique seulement quand il est "+T.n,items,lv,
      {sub:inv?"tout sauf "+T.e:T.e+" = clique",cap:inv?"Clique sauf quand c'est "+T.n:"Clique quand c'est "+T.n,no:inv?"C'était "+T.n+" !":"Mauvaise couleur !",miss:"Tu as raté une couleur !"})
  },
  /* Clique selon une règle sur les nombres */
  nums(lv){
    const R=mbPick([{t:"nombre pair",f:n=>n%2===0,e:"pair"},{t:"nombre impair",f:n=>n%2===1,e:"impair"},{t:"multiple de 3",f:n=>n%3===0,e:"mult. de 3"},{t:"nombre plus grand que 10",f:n=>n>10,e:"> 10"}]);
    const all=Array.from({length:20},(_,i)=>i+1),yes=mbPick(all.filter(R.f)),no=mbPick(all.filter(n=>!R.f(n)));
    const items=mbSeq(mbLen(lv),prev=>{
      let n;do{n=mbR(1,20)}while(prev&&prev.n===n);
      return{n,f:{big:String(n)},need:R.f(n)?1:0}
    },2,1);
    return mbStream("nums","Réfléchis vite","Des nombres défilent : clique pour chaque "+R.t,items,lv,
      {min:720,sub:"ex : "+yes+" → clique, "+no+" → non",cap:"Clique pour chaque "+R.t,no:"Ce n'était pas un "+R.t+" !",miss:"Tu as raté un "+R.t+" !"})
  },
  /* Clique quand le même chiffre apparaît deux fois de suite */
  same(lv){
    const items=mbSeq(mbLen(lv)+2,prev=>{
      let n;if(prev&&Math.random()<.35)n=prev.n;else{do{n=mbR(1,9)}while(prev&&prev.n===n)}
      return{n,f:{big:String(n)},need:prev&&prev.n===n?1:0}
    },2,2);
    return mbStream("same","Regarde bien","Des chiffres défilent : clique quand le MÊME chiffre apparaît 2 fois de suite",items,lv,
      {min:700,sub:"ex : 4 puis 4 → clique",cap:"Même chiffre qu'avant = clique",no:"Ce n'était pas le même chiffre !",miss:"Tu as raté un doublon !"})
  },
  /* Clique quand le mot est écrit dans sa vraie couleur */
  stroop(lv){
    const items=mbSeq(mbLen(lv),prev=>{
      const i=mbR(0,3),m=Math.random()<.4,j=m?i:(i+mbR(1,3))%4;
      return{f:{txt:MB_STROOP[i].w,color:MB_STROOP[j].c},need:m?1:0}
    },2,1);
    return mbStream("stroop","Méfie-toi des couleurs","Un mot de couleur apparaît : clique seulement si le mot est écrit dans la couleur qu'il dit",items,lv,
      {min:760,sub:"ex : ROUGE écrit en rouge",cap:"Mot = couleur ? Clique !",tone:"dark",no:"La couleur ne correspondait pas !",miss:"Tu as raté un mot !"})
  }
};

/* Table des défis : [id, niveau d'apparition de base, fréquence]. Le niveau d'apparition est décalé au hasard (−1 à +1) à chaque partie. */
const MB_T=[["words",1,3],["math",1,3],["hold",1,2],["trap",1,2],["animal",2,3],["letters",2,2],["emoji",3,2],["colors",3,2],["rapid",3,2],["slow",3,2],["sync",3,2],["self",3,2],["echo",3,3],["memo",4,2],["flash",4,2],["nums",5,2],["same",5,2],["digits",6,2],["stroop",8,2]];
const MB_XT=new Set(["words","math","rapid","flash","emoji","hold","letters","self","echo","memo","digits"]);   /* défis qui reçoivent MB_EXTRA secondes en plus */
function mbUnl(){const u={};MB_T.forEach(a=>{u[a[0]]=Math.max(1,a[1]+mbR(-1,1))});return u}
function mbMake(lv,prev){
  const M=MB;if(!M.unl)M.unl=mbUnl();
  const ok=id=>id==="echo"?(M.lastOk&&M.lastN>=1&&M.lastN<=9):id==="self"?lv<=9:true;
  let pool=MB_T.filter(a=>(M.unl[a[0]]||1)<=lv&&a[0]!==prev&&ok(a[0]));
  const p2=pool.filter(a=>a[0]!==M.prev2);if(p2.length>=3)pool=p2;
  if(!pool.length)pool=[["words",1,1]];
  const tot=pool.reduce((s,a)=>s+a[2],0);let r=Math.random()*tot,id=pool[0][0];
  for(const a of pool){if((r-=a[2])<0){id=a[0];break}}
  const c=MB_F[id](lv);
  if(MB_XT.has(id)&&c.ms)c.ms+=MB_EXTRA;
  if(c.k==="count"&&c.ms&&!c.minGap)c.ms=Math.round(c.ms*Math.max(.72,1-lv*.01));
  return c
}

/* ───── point d'entrée (appelé par launchGame) ───── */
function mbMode(skipIntro){
  mbStop();
  MB={lv:1,lives:MB_LIVES,cleared:0,streak:0,best:mbBest(),rec0:mbBest(),st:"intro",live:0,tos:[],raf:0,ch:null,prev:"",hid:0};
  $("#app").className="";
  document.body.classList.add("mb-on");
  $("#app").innerHTML='<div class="mb" id="mb"><div class="mb-st" id="mb-st"></div></div>';
  window.addEventListener("resize",mbFit);window.addEventListener("orientationchange",mbFit);
  document.addEventListener("fullscreenchange",mbFit);
  try{window.visualViewport&&window.visualViewport.addEventListener("resize",mbFit)}catch{}
  document.addEventListener("visibilitychange",mbVis);
  try{if(window.ResizeObserver){MB.ro=new ResizeObserver(()=>mbFit());MB.ro.observe($("#mb"))}}catch{}
  mbFit();
  skipIntro?mbBegin():mbIntro()
}
function mbStop(){
  const M=MB;MB=null;
  if(M){cancelAnimationFrame(M.raf);M.tos.forEach(clearTimeout);try{M.ro&&M.ro.disconnect()}catch{}}
  window.removeEventListener("resize",mbFit);window.removeEventListener("orientationchange",mbFit);
  document.removeEventListener("fullscreenchange",mbFit);
  try{window.visualViewport&&window.visualViewport.removeEventListener("resize",mbFit)}catch{}
  document.removeEventListener("visibilitychange",mbVis);
  document.onkeydown=null;document.onkeyup=null;
  document.body.classList.remove("mb-on");
  if(M){try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch{}
    try{document.fullscreenElement&&document.exitFullscreen()}catch{}}
}
function mbQuit(){mbStop();menu()}

/* Scène toujours en paysage : si l'écran est à la verticale, on la tourne de 90° */
function mbFit(){
  const root=$("#mb"),st=$("#mb-st");if(!root||!st)return;
  /* on mesure le conteneur (et non la fenêtre) : fiable même si la page a un zoom / une mise à l'échelle */
  const w=root.clientWidth||innerWidth,h=root.clientHeight||innerHeight,p=h>w,W=p?h:w,H=p?w:h;
  if(p){st.style.width=W+"px";st.style.height=H+"px";st.style.left=w+"px";st.style.top="0px";st.style.transformOrigin="0 0";st.style.transform="rotate(90deg)"}
  else{st.style.width="100%";st.style.height="100%";st.style.left="0px";st.style.top="0px";st.style.transform="none"}
  st.style.setProperty("--u",Math.min(H/100,W/175)+"px")
}
/* Plein écran + verrouillage paysage (téléphones Android ; ignoré ailleurs) */
function mbFs(){
  try{if(!matchMedia("(pointer:coarse)").matches)return;
    const e=document.documentElement,p=e.requestFullscreen?e.requestFullscreen({navigationUI:"hide"}):null;
    Promise.resolve(p).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape")).catch(()=>{});
    setTimeout(mbFit,300);setTimeout(mbFit,1000)}catch{}
}
/* Onglet caché pendant un défi : on le relance proprement au retour (aucune vie perdue) */
function mbVis(){
  const M=MB;if(!M)return;
  if(document.hidden){M.hid=1;return}
  if(!M.hid)return;M.hid=0;
  if(M.st==="play"||M.st==="read"||M.st==="flash"||M.st==="memo")mbStartCh()
}

/* ───── écran d'accueil ───── */
function mbIntro(){
  const b=mbBest(),st=$("#mb-st");
  st.innerHTML=`<div class="mb-tun"><i></i><i></i><i></i></div><div class="mb-card"><div class="mb-box">
    <div class="mb-mini"><i></i><span>💣</span></div>
    <h2>Mentabutton</h2>
    <p class="mb-lead">Une bombe, un bouton, un chrono. À chaque niveau : <b>lis la consigne, agis… puis attends la fin du chrono.</b> Le verdict tombe à zéro.</p>
    <div class="mb-rules"><div><b>💥 1 seule vie</b><small>une erreur = explosion</small></div><div><b>⏱ Verdict à zéro</b><small>aucun check avant la fin</small></div><div><b>🏆 Paliers</b><small>Apprenti → Légende</small></div></div>
    ${b?`<span class="mb-pill">🏅 Ton record : niveau ${b}</span>`:""}
    <button type="button" class="mb-go" id="mb-play">▶ Jouer</button>
    <button type="button" class="mb-sec" id="mb-back">← Retour aux jeux</button>
    <small class="mb-hint">📱 Le jeu se joue en paysage : l’écran se tourne tout seul.</small>
  </div></div>`;
  $("#mb-play").onclick=mbBegin;
  $("#mb-back").onclick=mbQuit
}

/* ───── début de partie ───── */
function mbBegin(){
  const M=MB;if(!M)return;
  mbFs();mbSnd("launch");
  try{typeof logPlay==="function"&&logPlay("mentabutton")}catch{}
  M.lv=1;M.lives=MB_LIVES;M.cleared=0;M.streak=0;M.prev="";M.prev2="";M.lastN=0;M.lastOk=0;M.unl=mbUnl();M.rec0=mbBest();M.best=M.rec0;
  mbBuild();mbNext()
}
function mbBuild(){
  const M=MB,st=$("#mb-st");
  st.className="mb-st";
  st.innerHTML=`<div class="mb-tun"><i></i><i></i><i></i><i></i></div>
  <div class="mb-hud"><button type="button" class="mb-ib" id="mb-q" aria-label="Quitter">✕</button>
    <div class="mb-lv"><small>NIVEAU</small><b id="mb-lvn">1</b></div><div class="mb-clk" id="mb-clk">--.-</div></div>
  <div class="mb-pal" id="mb-pal"></div>
  <div class="mb-cap" id="mb-cap"></div>
  <div class="mb-wrap" id="mb-wrap">
    <svg class="mb-ring" id="mb-ring" viewBox="-60 -60 120 120" aria-hidden="true"></svg>
    <div class="mb-glow"></div>
    <button type="button" class="mb-btn" id="mb-btn" data-tone="main" aria-label="Bouton"><span class="mb-sheen"></span><span class="mb-face" id="mb-face"></span></button>
    <div class="mb-fx" id="mb-fx"></div>
  </div>
  <div class="mb-ban" id="mb-ban"></div>
  <div class="mb-pop" id="mb-pop"></div>
  <div class="mb-fl" id="mb-fl"></div>`;
  let s="";for(let i=0;i<MB_SEG;i++){
    const a0=(-90+i*360/MB_SEG+2.2)*Math.PI/180,a1=(-90+(i+1)*360/MB_SEG-2.2)*Math.PI/180,r=50;
    s+=`<path class="on" d="M${(r*Math.cos(a0)).toFixed(2)} ${(r*Math.sin(a0)).toFixed(2)}A${r} ${r} 0 0 1 ${(r*Math.cos(a1)).toFixed(2)} ${(r*Math.sin(a1)).toFixed(2)}"/>`}
  $("#mb-ring").innerHTML=s;
  M.segs=[...document.querySelectorAll("#mb-ring path")];
  const b=$("#mb-btn");
  b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}mbDown()});
  b.addEventListener("pointerup",mbUp);b.addEventListener("pointercancel",mbUp);
  b.addEventListener("contextmenu",e=>e.preventDefault());
  $("#mb-q").onclick=mbQuit;
  document.onkeydown=e=>{
    if(e.code==="Escape"||e.key==="Escape")return;
    if((e.code==="Space"||e.key===" "||e.key==="Enter")&&MB&&MB.live){e.preventDefault();e.repeat||mbDown()}};
  document.onkeyup=e=>{if((e.code==="Space"||e.key===" "||e.key==="Enter")&&MB&&MB.live){e.preventDefault();mbUp()}};
  M.live=1;
  cancelAnimationFrame(M.raf);M.raf=requestAnimationFrame(mbLoop)
}


/* ───── affichage ───── */
function mbFace(o){
  const f=$("#mb-face");if(!f)return;o=o||{};
  const L=(o.txt||"").length,sz=o.big?"":L<=12?"s1":L<=24?"s2":L<=44?"s3":"s4";
  f.innerHTML=(o.big?`<b class="mb-b">${esc(o.big)}</b>`:o.txt?`<b class="mb-t ${sz}"${o.color?` style="color:${o.color}"`:""}>${esc(o.txt)}</b>`:"")+(o.sub?`<i class="mb-s">${esc(o.sub)}</i>`:"");
  f.classList.remove("pop");void f.offsetWidth;f.classList.add("pop")
}
function mbTone(t){const b=$("#mb-btn");b&&(b.dataset.tone=t||"main")}
function mbCap(t){const c=$("#mb-cap");c&&(c.textContent=t||"")}
function mbClk(t){const e=$("#mb-clk");if(e){MB.tx=t;e.textContent=t}}
function mbTimer(ms){
  const M=MB,e=$("#mb-clk");if(!M||!e)return;
  const txt=ms==null?"--.-":(Math.max(0,ms)/1000).toFixed(1).padStart(4,"0");
  if(M.tx!==txt){M.tx=txt;e.textContent=txt}
  const lo=ms!=null&&ms<3000&&M.st==="play";
  if(M.lo!==lo){M.lo=lo;e.classList.toggle("low",lo);$("#mb-st").classList.toggle("lo",lo)}
  if(lo||(ms!=null&&M.st==="play"))mbTick(ms)
}
/* tic-tac de la bombe : 1/s, puis 2/s, puis 4/s quand le temps presse */
function mbTick(ms){
  const M=MB,iv=ms>3000?1000:ms>1500?500:250,k=iv+":"+Math.floor(ms/iv);
  if(M.tk!==k){M.tk=k;mbBeep(ms>3000?700:ms>1500?820:980,.025)}
}
function mbBlast(){
  const fx=$("#mb-fx");if(!fx)return;
  [0,.12,.28].forEach(d=>{const e=document.createElement("i");e.className="mb-bo";e.style.setProperty("--d",d+"s");fx.appendChild(e);setTimeout(()=>e.remove(),1500)})
}
function mbBan(t,cls){const b=$("#mb-ban");if(!b)return;b.className="mb-ban"+(cls?" "+cls:"")+(t.length>34?" sm":"");b.textContent=t}
function mbRing(fr,mode){
  const M=MB;if(!M||!M.segs)return;fr=Math.max(0,Math.min(1,fr));
  const lit=Math.ceil(fr*MB_SEG-1e-6);if(M.rl===lit&&M.rm===mode)return;M.rl=lit;M.rm=mode;
  const r=$("#mb-ring");r.classList.toggle("fill",mode==="fill");r.classList.toggle("warn",mode==="drain"&&fr<.28);
  M.segs.forEach((p,i)=>p.setAttribute("class",i<lit?"on":"off"))
}
function mbFlashFx(k){const f=$("#mb-fl");if(!f)return;f.className="mb-fl";void f.offsetWidth;f.classList.add(k)}
function mbSpark(n,cols,pw){
  const fx=$("#mb-fx");if(!fx||fx.children.length>70)return;
  for(let i=0;i<n;i++){const a=Math.random()*6.283,d=(pw||22)*(.5+Math.random()*.7),e=document.createElement("i");
    e.className="mb-sp";e.style.cssText=`--dx:${(Math.cos(a)*d).toFixed(1)};--dy:${(Math.sin(a)*d).toFixed(1)};--c:${cols[i%cols.length]}`;
    fx.appendChild(e);setTimeout(()=>e.remove(),700)}
}
function mbRipple(){
  const fx=$("#mb-fx");if(!fx||fx.children.length>70)return;
  const r=document.createElement("i");r.className="mb-rip";fx.appendChild(r);setTimeout(()=>r.remove(),600)
}
function mbPop(t){const p=$("#mb-pop");if(!p)return;p.textContent=t;p.className="mb-pop";void p.offsetWidth;p.classList.add("on")}
function mbShowItem(f){
  if(f.big!=null)mbFace({big:f.big});
  else if(f.txt!=null)mbFace({txt:f.txt,color:f.color});
  else if(f.tone){mbTone(f.tone);mbFace({})}
}

/* ───── déroulement ───── */
function mbNext(){
  const M=MB;if(!M)return;
  const st=$("#mb-st"),pal=mbPal(M.lv);st.className="mb-st";
  st.style.setProperty("--h",pal.h);
  const n=$("#mb-lvn");n.textContent=M.lv;n.classList.remove("pop");void n.offsetWidth;n.classList.add("pop");
  const pl=$("#mb-pal");if(pl)pl.textContent="💣 Palier "+pal.n;
  if(M.lv>1&&pal.from===M.lv){mbPop("Palier : "+pal.n);mbConf(40);mbBeep(520,.12);mbT(()=>mbBeep(780,.16),130)}
  M.ch=mbMake(M.lv,M.prev);M.prev2=M.prev;M.prev=M.ch.id;
  mbStartCh()
}

function mbStartCh(){
  const M=MB,c=M.ch,t=performance.now();
  Object.assign(M,{cnt:0,cl:[],err:"",lastP:0,hOn:0,hn:0,hd:0,ii:0,ic:0,fp:-1,rl:-1,rm:"",clk:0,tk:null,lo:false,tx:""});
  $("#mb-st").classList.remove("ok","ko","lo","boom");
  mbBan("");mbTone("main");mbCap("");
  mbFace({txt:c.text,sub:c.sub});
  $("#mb-btn").classList.remove("dn","hit");
  mbTimer(null);
  M.t0=t;
  if(c.k==="stream"){M.st="read";mbRing(0,"fill")}
  else if(c.fl){M.st="flash";mbRing(1,"drain")}
  else if(c.memo){M.st="memo";mbFace({big:String(c.memo)});mbRing(1,"drain")}
  else if(c.k==="sync"){M.st="play";M.t0=t+c.pre;M.tEnd=M.t0+c.at+c.win;M.tot=c.pre+c.at+c.win;mbRing(1,"drain")}
  else{M.st="play";M.tEnd=t+c.ms;mbRing(1,"drain")}
}

function mbItemStart(t){
  const M=MB,c=M.ch,it=c.items[M.ii];
  M.ic=0;M.iEnd=t+it.ms;mbShowItem(it.f)
}
function mbLoop(){
  const M=MB;if(!M)return;
  M.raf=requestAnimationFrame(mbLoop);
  const c=M.ch,t=performance.now();
  if(M.st==="read"){
    const fr=(t-M.t0)/c.read;mbRing(fr,"fill");mbTimer(null);
    if(fr>=1){M.st="play";M.ii=0;M.sS=t;M.sEnd=t+c.tot;
      if(c.tone)mbTone(c.tone);
      mbCap(c.cap||"");mbItemStart(t);mbBeep(520,.06)}
  }else if(M.st==="memo"){
    mbTimer(null);
    if(t-M.t0>=c.mt){M.st="play";M.t0=t;M.tEnd=t+c.ms;mbFace({txt:c.text2});mbRing(1,"drain");mbBeep(600,.08)}
  }else if(M.st==="flash"){
    mbTimer(null);
    const d=t-M.t0-900;if(d<0)return;
    const idx=Math.floor(d/c.fi),ph=(d-idx*c.fi)<340?1:0;
    if(idx>=c.fl){M.st="play";M.t0=t;M.tEnd=t+c.ms;mbFace({txt:c.text2});mbRing(1,"drain");mbBeep(600,.08);return}
    const key=idx*2+ph;
    if(key!==M.fp){M.fp=key;
      if(ph){mbFace({big:"⚡"});mbBeep(640+idx*50,.09);mbSpark(8,["#fde047","#fff"],24);mbFlashFx("fz")}
      else mbFace({txt:"…"})}
  }else if(M.st==="play"){
    if(c.k==="count"){
      const rem=M.tEnd-t;mbRing(rem/c.ms,"drain");mbTimer(rem);
      if(rem<=0)mbEnd()
    }else if(c.k==="sync"){
      const rem=c.at-(t-M.t0),sh=Math.max(0,Math.round(rem/1000)),left=M.tEnd-t;
      mbRing(left/M.tot,"drain");mbTimer(left);
      if(t>=M.t0&&sh!==M.fp){M.fp=sh;mbFace({big:String(sh)})}
      if(left<=0)mbEnd()
    }else if(c.k==="stream"){
      const rem=M.sEnd-t;mbRing(rem/c.tot,"drain");mbTimer(rem);
      if(t>=M.iEnd){
        const it=c.items[M.ii];
        if(!M.err){
          if(M.ic<it.need)M.err=c.miss||"Raté !";
          else if(M.ic>it.need)M.err=it.need?"Un seul clic suffit !":(c.no||"Il ne fallait pas cliquer !")}
        M.ii++;
        if(M.ii>=c.items.length){mbEnd();return}
        mbItemStart(M.iEnd)
      }
    }else if(c.k==="hold"){
      const rem=M.tEnd-t;
      if(M.hOn){mbRing(c.blind?0:(t-M.hS)/(c.sec*1000),"fill")}else mbRing(rem/c.ms,"drain");
      mbTimer(c.blind&&M.hOn?null:rem);
      if(rem<=0)mbEnd()
    }
  }
}
/* Verdict : appelé UNIQUEMENT quand le chrono est fini */
function mbJudge(){
  const M=MB,c=M.ch,n=M.cnt,cl=M.cl;
  if(c.k==="count"){
    if(c.n===0)return n?"Il ne fallait pas cliquer !":"";
    if(n<c.n)return"Pas assez de clics !";
    if(n>c.n)return"Trop de clics !";
    for(let i=1;i<cl.length;i++){const d=cl[i]-cl[i-1];
      if(c.minGap&&d<c.minGap)return"Trop vite ! 1 seconde entre les clics";
      if(c.gap&&d>c.gap)return"Trop lent entre les clics !"}
    return""
  }
  if(c.k==="stream")return M.err;
  if(c.k==="sync"){
    if(!cl.length)return"Tu n'as pas cliqué !";
    if(cl.length>1)return"Un seul clic suffisait !";
    const rem=c.at-(cl[0]-M.t0);
    return Math.abs(rem)<=c.win?"":(rem>0?"Trop tôt !":"Trop tard !")
  }
  if(c.k==="hold"){
    if(M.hOn)return"Tu n'as pas relâché !";
    if(!M.hn)return"Il fallait appuyer !";
    if(M.hn>1)return"Un seul appui !";
    return M.hd<c.lo?"Trop tôt !":M.hd>c.hi?"Trop long !":""
  }
  return""
}
function mbEnd(){
  const M=MB;if(!M||M.st!=="play")return;
  if(M.hOn){M.hd=performance.now()-M.hS}
  const e=mbJudge();
  e?mbFail(e):mbWin(MB_OK[mbR(0,MB_OK.length-1)])
}

/* ───── appui / relâchement ───── */
function mbDown(){
  const M=MB;if(!M||!M.live)return;
  const b=$("#mb-btn");b&&b.classList.add("dn");
  if(M.st==="res")return;
  mbRipple();
  if(M.st!=="play"){mbBeep(260,.04);return}
  const c=M.ch,t=performance.now();M.clk++;
  /* aucun verdict ici : on enregistre seulement le geste */
  if(c.k==="sync"){M.cl.push(t);mbHit(1)}
  else if(c.k==="count"){M.cnt++;M.cl.push(t);M.lastP=t;mbHit(M.cnt)}
  else if(c.k==="stream"){M.ic++;mbHit(M.ii+1)}
  else if(c.k==="hold"){if(!M.hOn){M.hOn=1;M.hS=t;M.hn++;mbBeep(400,.06)}}
}

function mbUp(){
  const M=MB;if(!M)return;
  const b=$("#mb-btn");b&&b.classList.remove("dn");
  if(M.st==="play"&&M.ch.k==="hold"&&M.hOn){M.hd=performance.now()-M.hS;M.hOn=0;mbBeep(360,.05)}
}

function mbHit(k){
  const b=$("#mb-btn");if(b){b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit")}
  mbBeep(480+Math.min(k||0,12)*45,.06);mbSpark(6,["#fff","hsl(var(--h) 90% 70%)"],18)
}

/* ───── victoire / défaite ───── */
function mbWin(msg){
  const M=MB;if(!M||M.st==="res"||M.st==="over")return;
  M.st="res";M.cleared++;M.streak++;M.lv++;M.lastN=M.clk;M.lastOk=1;
  if(M.cleared>M.best){M.best=M.cleared;mbSetBest(M.best)}
  const st=$("#mb-st");st.classList.remove("lo");st.classList.add("ok");$("#mb-btn").classList.remove("dn");
  mbRing(1,"drain");mbFace({big:"✓"});mbTone("main");mbCap("");mbClk("SAFE");$("#mb-clk").classList.remove("low");
  mbFlashFx("ok");mbSpark(28,["#4ade80","#fde047","#fff","#38bdf8"],36);
  mbBan(M.streak>=3?"🔥 "+msg+" · série de "+M.streak:msg,"ok");
  mbBeep(660,.1);mbT(()=>mbBeep(880,.14),110);
  const pal=M.cleared%5===0;
  if(pal){mbPop("🔥 "+M.cleared+" niveaux !");mbConf(70);mbT(()=>mbBeep(1100,.2),260)}
  mbT(mbNext,pal?1500:1100)
}

function mbFail(msg){
  const M=MB;if(!M||M.st==="res"||M.st==="over")return;
  const c=M.ch,st=$("#mb-st");
  M.st="res";M.lives=0;M.streak=0;M.lastOk=0;
  st.classList.remove("lo");st.classList.add("ko","boom");$("#mb-btn").classList.remove("dn");
  mbFace({big:"💥"});mbCap("");mbRing(0,"drain");mbClk("00.0");$("#mb-clk").classList.remove("low");
  mbFlashFx("bo");mbBlast();mbSpark(44,["#ef4444","#fb923c","#fde047","#fff"],48);
  mbBan(msg+(c&&c.exp?" · "+c.exp:""),"ko");
  mbBeep(110,.5);mbT(()=>mbBeep(70,.55),90);
  try{navigator.vibrate&&navigator.vibrate([260,70,260])}catch{}
  mbT(mbOver,2600)
}

function mbOver(){
  const M=MB;if(!M)return;
  M.st="over";M.live=0;
  const nr=M.cleared>M.rec0&&M.cleared>0,o=document.createElement("div");
  o.className="mb-over";
  o.innerHTML=`<div class="mb-box"><div class="mb-ic">💥</div><h2>La bombe a explosé</h2>
    <div class="mb-score"><b>${M.cleared}</b><small>niveau${M.cleared>1?"x":""} désamorcé${M.cleared>1?"s":""} · palier ${mbPal(M.cleared+1).n}</small></div>
    ${nr?'<span class="mb-pill nr">🏅 Nouveau record !</span>':`<span class="mb-pill">🏅 Record : niveau ${M.best}</span>`}
    <button type="button" class="mb-go" id="mb-again">▶ Rejouer</button>
    <button type="button" class="mb-sec" id="mb-menu">← Retour aux jeux</button></div>`;
  $("#mb-st").appendChild(o);
  $("#mb-again").onclick=()=>{mbSnd("launch");o.remove();mbBegin()};
  $("#mb-menu").onclick=mbQuit;
  if(nr){mbConf(90);mbBeep(880,.15);mbT(()=>mbBeep(1175,.25),160)}else mbBeep(300,.25)
}
