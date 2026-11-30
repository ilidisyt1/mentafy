/* Mentafy — Amis : demandes, liste, statut en ligne, rejoindre / observer, chat privé, invitations en salle d'attente (notif façon téléphone), ajout direct pour les admins.
   Dépend de : db, me, R, esc, $, rid, GAMES, avatar, flash, SND, joinRoom, specRoom, presData, PSID (fichiers 01 → 29).
   Chargé AVANT 31-init-demarrage.js. Aucune modification de 09-lobby-menu.js n'est nécessaire (menu() est « enveloppée » en bas). */

/* Jeux qu'un ami ne peut PAS observer (infos cachées : mains, rôles, secrets, votes anonymes) */
const FR_NOSPEC=["mentawolf","mentuno","guess","vote"];
/* Invitations : durée de vie d'une invitation, délai avant de pouvoir relancer un ami, durée d'affichage de la notif (ms) */
const FR_INV_TTL=18e4,FR_INV_CD=12e3,FR_NOTIF_MS=3e4;
/* Présence : signal de vie envoyé toutes les FR_BEAT ms ; un statut plus vieux que FR_STALE ms est considéré hors ligne */
const FR_BEAT=25e3,FR_STALE=9e4;

const FRD={
  uid:"",on:false,tok:"",
  friends:{},prof:{},stat:{},reqs:{},last:{},lastReady:{},dmr:{},names:{},newF:{},
  refs:[],pRefs:{},sRefs:{},lRefs:{},
  ready:{f:false,r:false},
  code:"",pn:"",pa:"",ss:"",sref:null,connRef:null,connFn:null,
  ui:{open:false,tab:"list",chat:null,chatBuilt:null,q:"",res:null,busy:false,msg:"",draft:""},
  dm:{fid:null,q:null,fn:null,msgs:{}},
  inv:{in:{},out:{},sent:{},seen:{},room:"",tm:0},
  searchTok:0,sendT:0,t:0,beatT:0,beatI:0,beatX:[],evOn:false
};

const frdNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
const frdTS=()=>firebase.database.ServerValue.TIMESTAMP;
const frdErrTxt=e=>/permission/i.test((e&&e.message)||"")?"Accès refusé : publie les nouvelles règles Firebase des amis.":"Réseau indisponible, réessaie.";
const frdToast=m=>{try{typeof flash==="function"&&flash(m)}catch{}};
const frdSnd=n=>{try{SND.play(n)}catch{}};
const frdAv=(p,size)=>{
  try{if(typeof avatar==="function")return avatar({name:p.n||"?",av:p.av||"",color:p.c||"#8b5cf6",uid:p.uid||""},size||"sm")}catch{}
  return `<span class="frd-av0">${esc(String(p.n||"?")[0]||"?").toUpperCase()}</span>`;
};
const frdName=fid=>(FRD.prof[fid]&&FRD.prof[fid].n)||FRD.names[fid]||"Un joueur";
const frdDmRef=fid=>{const [a,b]=[FRD.uid,fid].sort();return db.ref("dm/"+a+"/"+b)};
const frdTime=ts=>{if(!ts)return"";try{return new Date(+ts).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}catch{return""}};
const frdGenCode=()=>{const A="ABCDEFGHJKMNPQRSTUVWXYZ23456789";return Array.from({length:6},()=>A[Math.floor(Math.random()*A.length)]).join("")};

/* ───────────── Démarrage / arrêt ───────────── */
function frdStop(){
  try{frdInvWipe()}catch{}
  FRD.on=false;FRD.tok="";
  FRD.refs.forEach(r=>{try{r.off()}catch{}});FRD.refs=[];
  Object.values(FRD.pRefs).forEach(r=>{try{r.off()}catch{}});Object.values(FRD.sRefs).forEach(r=>{try{r.off()}catch{}});
  Object.values(FRD.lRefs).forEach(o=>{try{o.q.off("value",o.fn)}catch{}});
  try{FRD.connRef&&FRD.connFn&&FRD.connRef.off("value",FRD.connFn)}catch{}
  clearInterval(FRD.beatI);FRD.beatI=0;FRD.beatX.forEach(clearTimeout);FRD.beatX=[];
  if(FRD.sref){try{FRD.sref.onDisconnect().cancel();FRD.sref.remove().catch(()=>{})}catch{}}
  frdDmStop();
  Object.assign(FRD,{uid:"",friends:{},prof:{},stat:{},reqs:{},last:{},lastReady:{},dmr:{},names:{},newF:{},pRefs:{},sRefs:{},lRefs:{},
    ready:{f:false,r:false},code:"",pn:"",pa:"",ss:"",sref:null,connRef:null,connFn:null,inv:{in:{},out:{},sent:{},seen:{},room:"",tm:0}});
  FRD.ui=Object.assign(FRD.ui,{open:false,chat:null,chatBuilt:null,res:null,busy:false,msg:"",q:"",draft:"",tab:"list"});
  const ov=document.getElementById("frd-ov");ov&&ov.remove();
  frdInvClose();frdNotifsClear();
  frdUINow();
}

function frdStart(u){
  frdStop();
  if(!db||!u||!u.uid)return;
  FRD.uid=u.uid;FRD.on=true;
  const tok=FRD.tok=rid(),ok=()=>FRD.on&&FRD.tok===tok,
    watch=(ref,fn)=>{FRD.refs.push(ref);ref.on("value",s=>{ok()&&fn(s)},()=>{})};

  frdProfileInit();

  watch(db.ref("friends/"+u.uid),s=>{
    const v=s.val()||{},old=FRD.friends;
    if(FRD.ready.f)Object.keys(v).forEach(f=>{if(!old[f])FRD.newF[f]=1});
    FRD.friends=v;FRD.ready.f=true;
    frdSyncFriends();frdInvProcess();frdUI();
  });
  watch(db.ref("freq/"+u.uid),s=>{
    const v=s.val()||{},old=FRD.reqs;
    Object.keys(v).forEach(f=>{FRD.names[f]=v[f]&&v[f].n||FRD.names[f];
      if(FRD.ready.r&&!old[f]){frdToast("👋 "+(v[f]&&v[f].n||"Un joueur")+" veut devenir ton ami");frdSnd("join")}});
    FRD.reqs=v;FRD.ready.r=true;frdUI();
  });
  watch(db.ref("dmr/"+u.uid),s=>{FRD.dmr=s.val()||{};frdUI()});
  watch(db.ref("finv/"+u.uid),s=>{FRD.inv.in=s.val()||{};frdInvProcess()});

  FRD.sref=db.ref("status/"+u.uid+"/"+PSID);
  FRD.connRef=db.ref(".info/connected");
  FRD.connFn=FRD.connRef.on("value",s=>{
    if(!ok()||!s.val()||!FRD.sref)return;
    FRD.sref.onDisconnect().remove();FRD.ss="";frdStatSync();
    /* Après une reconnexion, un ancien onDisconnect « zombie » peut effacer le statut juste après : on le réécrit à 5 s et 20 s */
    FRD.beatX.forEach(clearTimeout);
    FRD.beatX=[5e3,2e4].map(d=>setTimeout(()=>{ok()&&frdBeat()},d));
  });
  /* Signal de vie régulier + à chaque retour sur l'appli (onglet réaffiché, réseau revenu) */
  clearInterval(FRD.beatI);
  FRD.beatI=setInterval(()=>{if(!ok())return;frdBeat();frdUI()},FR_BEAT);
  if(!FRD.evOn){
    FRD.evOn=true;
    const wake=()=>{if(FRD.on)frdBeat()};
    document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&wake()});
    window.addEventListener("focus",wake);
    window.addEventListener("online",wake);
    window.addEventListener("pageshow",wake);
  }
}

/* ───────────── Profil public (pseudo + code ami) ───────────── */
async function frdProfileInit(){
  const u=FRD.uid;let code="";
  try{code=(await db.ref("profiles/"+u+"/code").once("value")).val()||""}catch{}
  if(!code){
    for(let i=0;i<4;i++){
      const c=frdGenCode();
      try{const x=await db.ref("profiles").orderByChild("code").equalTo(c).limitToFirst(1).once("value");if(!x.exists()){code=c;break}}
      catch{code=c;break}
    }
    code=code||frdGenCode();
  }
  if(FRD.uid!==u)return;
  FRD.code=code;frdProfileWrite();frdUI();
}
function frdProfileWrite(){
  if(!FRD.on||!FRD.code)return;
  FRD.pn=me.name;FRD.pa=me.av;
  db.ref("profiles/"+FRD.uid).set({
    n:String(me.name||"Joueur").slice(0,30),nl:frdNorm(me.name).slice(0,30),
    av:String(me.av||"").slice(0,200),c:me.color||"#8b5cf6",code:FRD.code,t:frdTS()
  }).catch(()=>{});
}

/* ───────────── Statut (en ligne / dans une room) ───────────── */
function frdBeat(){FRD.ss="";frdStatSync()}
function frdStatSync(){
  if(!FRD.on||!FRD.sref)return;
  frdInvCleanup();
  let d;try{d=presData()}catch{return}
  const sig=[d.n,d.g,d.r,d.h,d.s].join("|");
  if(sig!==FRD.ss){
    FRD.ss=sig;
    FRD.sref.set({n:d.n,g:d.g,r:d.r,h:d.h,s:d.s,t:frdTS()}).catch(()=>{});
  }
  (me.name!==FRD.pn||me.av!==FRD.pa)&&frdProfileWrite();
}
function frdStatus(fid){
  const T=now(),ss=Object.values(FRD.stat[fid]||{}).filter(x=>x&&typeof x==="object"&&!(typeof x.t==="number"&&T-x.t>FR_STALE));
  if(!ss.length)return{on:false};
  const x=ss.find(v=>v.r&&!v.s)||ss[0],G=GAMES[x.g];
  if(x.r&&G&&/^[a-z0-9]{5}$/.test(x.r))return{on:true,g:x.g,r:x.r,h:x.h,G};
  return{on:true,obs:!!x.s};
}
function frdStatTxt(s){
  if(!s.on)return"Hors ligne";
  if(s.r)return(s.h==="lobby"?"⏳ Salle d’attente":s.h==="end"?"🏁 Fin de partie":"▶️ En partie")+" · "+s.G.name;
  return s.obs?"👁️ En observation":"🟢 En ligne";
}
function frdJoinInfo(s){
  if(!s.r)return null;
  if(s.h==="lobby")return{label:"Rejoindre",ok:true};
  return FR_NOSPEC.includes(s.g)?{label:"En cours",ok:false}:{label:"👁️ Regarder",ok:true};
}

/* ───────────── Synchronisation des écouteurs par ami ───────────── */
function frdSyncFriends(){
  const ids=Object.keys(FRD.friends),tok=FRD.tok;
  ids.forEach(fid=>{
    if(FRD.pRefs[fid])return;
    const pr=db.ref("profiles/"+fid),sr=db.ref("status/"+fid),lq=frdDmRef(fid).limitToLast(1);
    FRD.pRefs[fid]=pr;FRD.sRefs[fid]=sr;
    pr.on("value",s=>{
      if(FRD.tok!==tok)return;
      const v=s.val();v&&(FRD.prof[fid]=Object.assign({uid:fid},v),FRD.names[fid]=v.n);
      if(FRD.newF[fid]){delete FRD.newF[fid];frdToast("🤝 "+frdName(fid)+" est maintenant ton ami !");frdSnd("join")}
      frdUI();
    },()=>{});
    sr.on("value",s=>{if(FRD.tok!==tok)return;FRD.stat[fid]=s.val()||{};frdUI()},()=>{});
    const fn=lq.on("value",s=>{
      if(FRD.tok!==tok)return;
      let m=null;s.forEach(c=>{m=c.val()});
      const prev=FRD.last[fid];FRD.last[fid]=m;
      if(m&&FRD.lastReady[fid]&&m.by!==FRD.uid&&(!prev||prev.ts!==m.ts)&&!(FRD.ui.open&&FRD.ui.chat===fid)){
        frdToast("💬 "+frdName(fid)+" : "+String(m.text||"").slice(0,50));frdSnd("tick");
      }
      FRD.lastReady[fid]=true;frdUI();
    },()=>{FRD.lastReady[fid]=true});
    FRD.lRefs[fid]={q:lq,fn};
  });
  Object.keys(FRD.pRefs).forEach(fid=>{
    if(FRD.friends[fid])return;
    try{FRD.pRefs[fid].off();FRD.sRefs[fid].off();const o=FRD.lRefs[fid];o&&o.q.off("value",o.fn)}catch{}
    delete FRD.pRefs[fid];delete FRD.sRefs[fid];delete FRD.lRefs[fid];
    delete FRD.prof[fid];delete FRD.stat[fid];delete FRD.last[fid];delete FRD.lastReady[fid];
    if(FRD.ui.chat===fid){FRD.ui.chat=null;frdDmStop()}
  });
}
const frdUnread=fid=>{const m=FRD.last[fid];return !!m&&m.by!==FRD.uid&&(+m.ts||0)>(+FRD.dmr[fid]||0)};

/* ───────────── Actions ───────────── */
async function frdSearch(){
  const raw=FRD.ui.q.trim();
  if(raw.length<2){FRD.ui.msg="Tape au moins 2 caractères.";FRD.ui.res=null;frdRender(true);return}
  const tok=++FRD.searchTok;
  FRD.ui.busy=true;FRD.ui.msg="";frdRender(true);
  let list=[];
  try{
    if(/^[A-Za-z0-9]{6}$/.test(raw)){
      const s=await db.ref("profiles").orderByChild("code").equalTo(raw.toUpperCase()).limitToFirst(1).once("value");
      s.forEach(c=>{list.push(Object.assign({uid:c.key},c.val()))});
    }
    if(!list.length){
      const n=frdNorm(raw),s=await db.ref("profiles").orderByChild("nl").startAt(n).endAt(n+"\uf8ff").limitToFirst(12).once("value");
      s.forEach(c=>{list.push(Object.assign({uid:c.key},c.val()))});
    }
    list=list.filter(x=>x.uid!==FRD.uid&&x.n);
    await Promise.all(list.map(async x=>{
      if(FRD.friends[x.uid]){x.state="friend";return}
      if(FRD.reqs[x.uid]){x.state="incoming";return}
      try{x.state=(await db.ref("freq/"+x.uid+"/"+FRD.uid).once("value")).exists()?"sent":"none"}catch{x.state="none"}
    }));
  }catch(e){
    if(tok!==FRD.searchTok)return;
    FRD.ui.busy=false;FRD.ui.res=null;FRD.ui.msg=frdErrTxt(e);frdRender(true);return;
  }
  if(tok!==FRD.searchTok)return;
  FRD.ui.busy=false;FRD.ui.res=list;frdRender(true);
}
async function frdSend(uid){
  const x=(FRD.ui.res||[]).find(r=>r.uid===uid);if(!x)return;
  if(FRD.reqs[uid])return frdAccept(uid);
  try{
    await db.ref("freq/"+uid+"/"+FRD.uid).set({n:String(me.name||"Joueur").slice(0,30),av:String(me.av||"").slice(0,200),c:me.color||"#8b5cf6",at:frdTS()});
    x.state="sent";frdToast("📨 Demande envoyée à "+x.n);frdSnd("tick");
  }catch(e){frdToast(frdErrTxt(e))}
  frdRender(true);
}
async function frdCancel(uid){
  try{await db.ref("freq/"+uid+"/"+FRD.uid).remove();const x=(FRD.ui.res||[]).find(r=>r.uid===uid);x&&(x.state="none")}catch(e){frdToast(frdErrTxt(e))}
  frdRender(true);
}
async function frdAccept(from){
  const r=FRD.reqs[from];if(!r)return;
  try{
    await db.ref("friends/"+FRD.uid+"/"+from).set({at:frdTS()});
    try{await db.ref("friends/"+from+"/"+FRD.uid).set({at:frdTS()})}
    catch(e){await db.ref("friends/"+FRD.uid+"/"+from).remove().catch(()=>{});throw e}
    await db.ref("freq/"+FRD.uid+"/"+from).remove();
  }catch(e){frdToast(frdErrTxt(e))}
}
function frdDecline(from){db.ref("freq/"+FRD.uid+"/"+from).remove().catch(e=>frdToast(frdErrTxt(e)))}
async function frdRemove(fid){
  if(!confirm("Retirer "+frdName(fid)+" de tes amis ?"))return;
  try{
    await db.ref("friends/"+FRD.uid+"/"+fid).remove();
    await db.ref("friends/"+fid+"/"+FRD.uid).remove();
    frdToast("Ami retiré");
  }catch(e){frdToast(frdErrTxt(e))}
}
function frdJoin(fid){
  const s=frdStatus(fid),j=frdJoinInfo(s);
  if(!j){frdToast(frdName(fid)+" n’est dans aucune room.");return}
  if(!j.ok){frdToast("🔒 Cette partie ne peut pas être observée (infos cachées).");return}
  if(R){frdToast("Quitte d’abord ta partie en cours.");return}
  frdClose();
  !$("#err")&&menu();
  s.h==="lobby"?joinRoom(s.r):specRoom(s.r,true);
}

/* ───────────── Chat privé ───────────── */
function frdDmStop(){
  try{FRD.dm.q&&FRD.dm.fn&&FRD.dm.q.off("value",FRD.dm.fn)}catch{}
  FRD.dm={fid:null,q:null,fn:null,msgs:{}};
}
function frdDmStart(fid){
  frdDmStop();
  const q=frdDmRef(fid).limitToLast(80);
  FRD.dm={fid,q,fn:null,msgs:{}};
  FRD.dm.fn=q.on("value",s=>{
    if(FRD.dm.fid!==fid)return;
    FRD.dm.msgs=s.val()||{};frdChatList();frdMarkRead(fid);
  },()=>{FRD.dm.msgs={};frdChatList()});
}
function frdMarkRead(fid){
  if(!(FRD.ui.open&&FRD.ui.chat===fid))return;
  const last=Math.max(0,...Object.values(FRD.dm.msgs||{}).filter(m=>m&&m.by!==FRD.uid).map(m=>+m.ts||0));
  if(last>(+FRD.dmr[fid]||0)){
    FRD.dmr[fid]=now();
    db.ref("dmr/"+FRD.uid+"/"+fid).set(frdTS()).catch(()=>{});
    frdUI();
  }
}
function frdOpenChat(fid){
  if(!FRD.friends[fid])return;
  FRD.ui.chat=fid;FRD.ui.chatBuilt=null;FRD.ui.draft="";
  frdDmStart(fid);frdRender(true);
  setTimeout(()=>{const i=$("#frd-in");i&&i.focus({preventScroll:true})},60);
}
function frdCloseChat(){FRD.ui.chat=null;FRD.ui.chatBuilt=null;frdDmStop();frdRender(true)}
async function frdSendMsg(){
  const i=$("#frd-in"),fid=FRD.ui.chat;if(!i||!fid)return;
  const t=i.value.trim();if(!t)return;
  const n=Date.now();if(n-FRD.sendT<350)return;FRD.sendT=n;
  i.value="";FRD.ui.draft="";
  try{await frdDmRef(fid).push().set({by:FRD.uid,text:t.slice(0,300),ts:frdTS()})}
  catch(e){frdToast(frdErrTxt(e));i.value=t;FRD.ui.draft=t}
}
function frdDelMsg(id){
  const fid=FRD.ui.chat;if(!fid||!id)return;
  const m=FRD.dm.msgs[id];if(!m||m.by!==FRD.uid)return;
  confirm("Supprimer ce message ?")&&frdDmRef(fid).child(id).remove().catch(e=>frdToast(frdErrTxt(e)));
}
function frdChatList(){
  const el=$("#frd-msgs");if(!el)return;
  const near=el.scrollHeight-el.scrollTop-el.clientHeight<70||!el.dataset.init;
  const L=Object.entries(FRD.dm.msgs||{}).filter(([,m])=>m&&typeof m==="object"&&m.text).sort((a,b)=>(+a[1].ts||9e15)-(+b[1].ts||9e15));
  let prev=null;
  el.innerHTML=L.length?L.map(([id,m])=>{
    const mine=m.by===FRD.uid,grp=prev&&prev.by===m.by&&Math.abs((+m.ts||0)-(+prev.ts||0))<18e4;prev=m;
    return `<div class="frd-m${mine?" mine":""}${grp?" grp":""}"><div class="frd-bub">${esc(m.text)}<span class="frd-t">${frdTime(m.ts)}</span>${mine?`<button type="button" class="frd-del" data-a="del" data-m="${esc(id)}" title="Supprimer">🗑</button>`:""}</div></div>`;
  }).join(""):`<div class="frd-empty">Aucun message.<br>Dis bonjour à ${esc(frdName(FRD.ui.chat))} 👋</div>`;
  el.dataset.init="1";
  near&&(el.scrollTop=el.scrollHeight);
}

/* ───────────── Panneau (fenêtre) ───────────── */
function frdOpen(tab){
  if(!FRD.on){frdToast("Les amis ne sont pas encore prêts, réessaie dans un instant.");return}
  FRD.ui.open=true;tab&&(FRD.ui.tab=tab);FRD.ui.chat=null;FRD.ui.chatBuilt=null;
  let ov=document.getElementById("frd-ov");
  if(!ov){
    ov=document.createElement("div");ov.id="frd-ov";ov.className="frd-ov";
    ov.innerHTML='<div class="frd-box" role="dialog" aria-modal="true" aria-label="Amis"><div class="frd-top"><div id="frd-head"></div><button type="button" class="sec frd-x" data-a="close" aria-label="Fermer">✕</button></div><div id="frd-main"></div></div>';
    document.body.appendChild(ov);
    ov.onclick=e=>{if(e.target===ov)return frdClose();frdAct(e)};
    ov.addEventListener("input",e=>{
      if(e.target.id==="frd-q")FRD.ui.q=e.target.value.slice(0,30);
      else if(e.target.id==="frd-in")FRD.ui.draft=e.target.value.slice(0,300);
    });
    ov.addEventListener("keydown",e=>{
      e.stopPropagation();
      if(e.key==="Escape")return frdClose();
      if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){
        if(e.target.id==="frd-q"){e.preventDefault();frdSearch()}
        else if(e.target.id==="frd-in"){e.preventDefault();frdSendMsg()}
      }
    });
    ov.addEventListener("keyup",e=>e.stopPropagation());
  }
  frdRender(true);
}
function frdClose(){
  FRD.ui.open=false;FRD.ui.chat=null;FRD.ui.chatBuilt=null;frdDmStop();
  const ov=document.getElementById("frd-ov");ov&&ov.remove();frdUI();
}

function frdRowHTML(fid){
  const p=Object.assign({uid:fid},FRD.prof[fid]||{n:frdName(fid)}),s=frdStatus(fid),j=frdJoinInfo(s),un=frdUnread(fid);
  return `<div class="frd-row${s.on?" on":""}"><div class="frd-av">${frdAv(p)}<i class="frd-dot${s.on?" on":""}"></i></div><div class="frd-info"><b>${esc(p.n||"Joueur")}</b><small>${esc(frdStatTxt(s))}</small></div><div class="frd-act">${j?`<button type="button" class="frd-join" data-a="join" data-f="${esc(fid)}"${j.ok?"":" disabled"}>${j.label}</button>`:""}<button type="button" class="sec frd-ib" data-a="chat" data-f="${esc(fid)}" title="Discuter">💬${un?'<i class="frd-un"></i>':""}</button><button type="button" class="sec frd-ib" data-a="rm" data-f="${esc(fid)}" title="Retirer">🗑️</button></div></div>`;
}
function frdSortedFriends(){
  return Object.keys(FRD.friends).sort((a,b)=>{
    const sa=frdStatus(a),sb=frdStatus(b),ra=sa.on?(sa.r?2:1):0,rb=sb.on?(sb.r?2:1):0;
    return rb-ra||String(frdName(a)).localeCompare(String(frdName(b)),"fr");
  });
}
function frdTabsHTML(){
  const nf=Object.keys(FRD.friends).length,nr=Object.keys(FRD.reqs).length;
  return [["list","Amis"+(nf?" ("+nf+")":"")],["req","Demandes"+(nr?`<i class="frd-badge">${nr}</i>`:"")],["add","Ajouter"]]
    .map(([k,t])=>`<button type="button" class="frd-tab${FRD.ui.tab===k?" on":""}" data-a="tab" data-t="${k}">${t}</button>`).join("");
}
function frdBodyHTML(){
  const t=FRD.ui.tab;
  if(t==="list"){
    const ids=frdSortedFriends();
    return ids.length?`<div class="frd-list">${ids.map(frdRowHTML).join("")}</div>`
      :`<div class="frd-empty">Tu n’as pas encore d’amis ici.<br><small>Va dans « Ajouter » pour envoyer une demande.</small><br><button type="button" class="frd-join" data-a="tab" data-t="add" style="margin-top:12px">➕ Ajouter un ami</button></div>`;
  }
  if(t==="req"){
    const ids=Object.keys(FRD.reqs).sort((a,b)=>(+FRD.reqs[b].at||0)-(+FRD.reqs[a].at||0));
    return ids.length?`<div class="frd-list">${ids.map(id=>{
      const r=FRD.reqs[id]||{};
      return `<div class="frd-row"><div class="frd-av">${frdAv({n:r.n,av:r.av,c:r.c,uid:id})}</div><div class="frd-info"><b>${esc(r.n||"Joueur")}</b><small>veut devenir ton ami</small></div><div class="frd-act"><button type="button" class="frd-join" data-a="acc" data-f="${esc(id)}">✔ Accepter</button><button type="button" class="bad frd-ib" data-a="dec" data-f="${esc(id)}" title="Refuser">✕</button></div></div>`;
    }).join("")}</div>`:`<div class="frd-empty">Aucune demande en attente.</div>`;
  }
  const res=FRD.ui.res,adm=typeof ACCESS!=="undefined"&&!!ACCESS.admin;
  let out="";
  if(res)out=res.length?`<div class="frd-list">${res.map(x=>{
    let b;
    if(x.state==="friend")b='<span class="frd-tag">✔ Déjà ami</span>';
    else if(x.state==="incoming")b=`<button type="button" class="frd-join" data-a="acc" data-f="${esc(x.uid)}">✔ Accepter</button>`;
    else if(x.state==="sent")b=(adm?`<button type="button" class="frd-join" data-a="direct" data-f="${esc(x.uid)}" title="Ajouter sans attendre l’acceptation">⚡ Direct</button>`:"")+`<button type="button" class="sec" data-a="cancel" data-f="${esc(x.uid)}">⏳ Annuler</button>`;
    else b=(adm?`<button type="button" class="frd-join" data-a="direct" data-f="${esc(x.uid)}" title="Ajouter sans attendre l’acceptation">⚡ Direct</button>`:"")+`<button type="button" class="${adm?"sec":"frd-join"}" data-a="send" data-f="${esc(x.uid)}">${adm?"📨 Demande":"➕ Ajouter"}</button>`;
    return `<div class="frd-row"><div class="frd-av">${frdAv(x)}</div><div class="frd-info"><b>${esc(x.n)}</b><small>Code ${esc(x.code||"")}</small></div><div class="frd-act">${b}</div></div>`;
  }).join("")}</div>`:`<div class="frd-empty">Aucun joueur trouvé.<br><small>Vérifie l’orthographe ou demande son code ami.</small></div>`;
  return `<div class="frd-me"><small>TON CODE AMI</small><div class="frd-code"><b>${esc(FRD.code||"…")}</b><button type="button" class="sec" data-a="copy">📋 Copier</button></div><small>Donne-le à un ami pour qu’il t’ajoute.</small></div>
  <div class="frd-search"><input type="text" id="frd-q" maxlength="30" placeholder="Pseudo ou code ami…" autocomplete="off" spellcheck="false" value="${esc(FRD.ui.q)}"><button type="button" data-a="search"${FRD.ui.busy?" disabled":""}>${FRD.ui.busy?"…":"🔎"}</button></div>
  ${FRD.ui.msg?`<div class="err" style="min-height:0">${esc(FRD.ui.msg)}</div>`:""}${out}`;
}

function frdChatHeadHTML(fid){
  const p=Object.assign({uid:fid},FRD.prof[fid]||{n:frdName(fid)}),s=frdStatus(fid),j=frdJoinInfo(s);
  return `<button type="button" class="sec frd-ib" data-a="back" title="Retour">←</button><div class="frd-av">${frdAv(p)}<i class="frd-dot${s.on?" on":""}"></i></div><div class="frd-info"><b>${esc(p.n||"Joueur")}</b><small>${esc(frdStatTxt(s))}</small></div>${j?`<button type="button" class="frd-join" data-a="join" data-f="${esc(fid)}"${j.ok?"":" disabled"}>${j.label}</button>`:""}`;
}

function frdRender(force){
  const ov=document.getElementById("frd-ov");if(!ov)return;
  const ae=document.activeElement,keep=ae&&ov.contains(ae)&&ae.id?{id:ae.id,s:ae.selectionStart,e:ae.selectionEnd}:null,
    head=$("#frd-head"),main=$("#frd-main"),fid=FRD.ui.chat;
  if(fid){
    if(!FRD.friends[fid]){FRD.ui.chat=null;return frdRender(true)}
    head.innerHTML='<label>💬 DISCUSSION</label>';
    if(FRD.ui.chatBuilt!==fid){
      main.innerHTML=`<div class="frd-chead" id="frd-chead"></div><div class="frd-msgs" id="frd-msgs"></div><div class="frd-compose"><input type="text" id="frd-in" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Écrire un message…" value="${esc(FRD.ui.draft)}"><button type="button" data-a="sendm" title="Envoyer">➤</button></div>`;
      FRD.ui.chatBuilt=fid;frdChatList();
    }
    $("#frd-chead").innerHTML=frdChatHeadHTML(fid);
    return;
  }
  head.innerHTML='<label>👥 AMIS</label><h2>Mes amis</h2>';
  if(FRD.ui.chatBuilt!==null||!$("#frd-tabs")){
    main.innerHTML='<div class="frd-tabs" id="frd-tabs"></div><div class="frd-body" id="frd-body"></div>';FRD.ui.chatBuilt=null;force=true;
  }
  $("#frd-tabs").innerHTML=frdTabsHTML();
  if(force||FRD.ui.tab!=="add")$("#frd-body").innerHTML=frdBodyHTML();
  if(keep){const n=document.getElementById(keep.id);if(n&&n!==document.activeElement){n.focus({preventScroll:true});try{n.setSelectionRange(keep.s,keep.e)}catch{}}}
  else if(force&&FRD.ui.tab==="add"){const q=$("#frd-q");q&&!FRD.ui.res&&q.focus({preventScroll:true})}
}

/* ───────────── Clics (panneau) ───────────── */
function frdAct(e){
  const b=e.target.closest("[data-a]");if(!b||b.disabled)return;
  const a=b.dataset.a,f=b.dataset.f;
  if(a==="close")return frdClose();
  if(a==="open")return frdOpen(FRD.ui.tab==="add"?"list":undefined);
  if(a==="openadd")return frdOpen("add");
  if(a==="tab"){FRD.ui.tab=b.dataset.t;FRD.ui.msg="";return frdRender(true)}
  if(a==="join")return frdJoin(f);
  if(a==="chat"){if(!FRD.ui.open)frdOpen("list");return frdOpenChat(f)}
  if(a==="back")return frdCloseChat();
  if(a==="rm")return frdRemove(f);
  if(a==="acc")return frdAccept(f);
  if(a==="dec")return frdDecline(f);
  if(a==="send")return frdSend(f);
  if(a==="cancel")return frdCancel(f);
  if(a==="search")return frdSearch();
  if(a==="sendm"){frdSendMsg();const i=$("#frd-in");i&&i.focus({preventScroll:true});return}
  if(a==="del")return frdDelMsg(b.dataset.m);
  if(a==="invx")return frdInvClose();
  if(a==="invite")return frdInvSend(f);
  if(a==="invadd"){frdInvClose();return frdOpen("add")}
  if(a==="direct")return frdAddDirect(f);
  if(a==="copy"){
    const c=FRD.code;if(!c)return;
    (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(c):Promise.reject()).then(()=>frdToast("📋 Code copié : "+c)).catch(()=>frdToast("Ton code ami : "+c));
  }
}

/* ───────────── Bouton dans le menu ───────────── */
function frdUI(){clearTimeout(FRD.t);FRD.t=setTimeout(frdUINow,40)}
function frdUINow(){
  const bd=$("#frd-btn .frd-badge");
  if(bd){
    const n=Object.keys(FRD.reqs).length+Object.keys(FRD.friends).filter(frdUnread).length;
    bd.textContent=n>9?"9+":n;bd.hidden=!n;
  }
  if(FRD.ui.open)frdRender(false);
  if(document.getElementById("frd-inv"))frdInvRender();
}
function frdInject(){
  const bar=$(".hx-bar-a");
  if(bar&&!$("#frd-btn")){
    const b=document.createElement("button");
    b.type="button";b.id="frd-btn";b.className="sec frd-btn";b.title="Amis";
    b.innerHTML='<span>👥</span><b>Amis</b><i class="frd-badge" hidden></i>';
    b.onclick=()=>frdOpen();
    bar.insertBefore(b,bar.firstChild);
  }
  const old=$("#frd-strip");old&&old.remove();
  frdUINow();
}

/* ───────────── Invitations en salle d'attente (notification façon téléphone) ─────────────
   Données : finv/<destinataire>/<expéditeur> = {n,av,c,g,r,at}. L'invitation disparaît quand l'expéditeur quitte la salle,
   lance la partie, se déconnecte, ou quand le destinataire clique ✕ / ✓ (ou après quelques minutes). */
function frdInvWipe(){
  if(!FRD.uid)return;
  Object.keys(FRD.inv.out||{}).forEach(f=>{try{db.ref("finv/"+f+"/"+FRD.uid).remove().catch(()=>{})}catch{}});
  FRD.inv.out={};FRD.inv.sent={};
}
function frdInvCleanup(){
  const p=document.getElementById("frd-inv");
  p&&(!R||SPEC||R.phase!=="lobby")&&frdInvClose();
  if(!Object.keys(FRD.inv.out).length)return;
  if(R&&!SPEC&&R.phase==="lobby"&&code===FRD.inv.room)return;
  frdInvWipe();
}

/* ── Côté expéditeur : bouton + liste des amis à inviter ── */
function frdInvInject(){
  const ex=document.getElementById("frd-invbtn");
  if(!FRD.on||!R||SPEC||R.phase!=="lobby"){ex&&ex.remove();return}
  if(ex)return;
  const G=GAMES[R.game];if(!G||G.max<2)return;
  if(Object.values(R.players||{}).filter(p=>p&&!p.gone).length>=G.max)return;
  const b=document.createElement("button");
  b.type="button";b.id="frd-invbtn";b.className="sec frd-invbtn";b.innerHTML="👥 Inviter des amis";
  b.onclick=frdInvOpen;
  const bar=$(".lob-bar"),pl=$(".lob-pl"),lob=$(".lob");
  if(bar)bar.appendChild(b);
  else if(pl&&pl.parentNode)pl.parentNode.insertBefore(b,pl);
  else if(lob)lob.appendChild(b);
}
function frdInvOpen(){
  if(!FRD.on||!R||SPEC||R.phase!=="lobby")return;
  let ov=document.getElementById("frd-inv");
  if(!ov){
    ov=document.createElement("div");ov.id="frd-inv";ov.className="frd-ov";
    ov.innerHTML='<div class="frd-box frd-invbox" role="dialog" aria-modal="true" aria-label="Inviter des amis"><div class="frd-top"><div><label>👥 INVITER</label><h2>Inviter des amis</h2></div><button type="button" class="sec frd-x" data-a="invx" aria-label="Fermer">✕</button></div><div class="frd-body" id="frd-invbody"></div></div>';
    document.body.appendChild(ov);
    ov.onclick=e=>{if(e.target===ov)return frdInvClose();frdAct(e)};
    ov.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")frdInvClose()});
    ov.addEventListener("keyup",e=>e.stopPropagation());
  }
  frdInvRender();
  const x=ov.querySelector(".frd-x");x&&x.focus({preventScroll:true});
}
function frdInvClose(){clearTimeout(FRD.inv.tm);const o=document.getElementById("frd-inv");o&&o.remove()}
function frdInvRender(){
  const ov=document.getElementById("frd-inv");if(!ov)return;
  if(!FRD.on||!R||SPEC||R.phase!=="lobby")return frdInvClose();
  const body=document.getElementById("frd-invbody");if(!body)return;
  const inRoom=new Set(Object.values(R.players||{}).filter(p=>p&&!p.gone&&p.uid).map(p=>p.uid)),
    ids=Object.keys(FRD.friends).sort((a,b)=>{
      const ra=frdStatus(a).on?1:0,rb=frdStatus(b).on?1:0;
      return rb-ra||String(frdName(a)).localeCompare(String(frdName(b)),"fr");
    }),t=Date.now();
  let pend=0;
  const rows=ids.map(fid=>{
    const p=Object.assign({uid:fid},FRD.prof[fid]||{n:frdName(fid)}),s=frdStatus(fid),
      here=inRoom.has(fid)||(s.r&&s.r===code),left=(FRD.inv.sent[fid]||0)+FR_INV_CD-t;
    let b;
    if(here)b='<span class="frd-tag">✔ Dans la salle</span>';
    else if(!s.on)b='<button type="button" class="frd-join" disabled>Hors ligne</button>';
    else if(left>0){b='<button type="button" class="frd-join" disabled>✔ Invité</button>';pend=Math.max(pend,left)}
    else b=`<button type="button" class="frd-join" data-a="invite" data-f="${esc(fid)}">${FRD.inv.sent[fid]?"🔁 Relancer":"📨 Inviter"}</button>`;
    return `<div class="frd-row${s.on?" on":""}"><div class="frd-av">${frdAv(p)}<i class="frd-dot${s.on?" on":""}"></i></div><div class="frd-info"><b>${esc(p.n||"Joueur")}</b><small>${esc(frdStatTxt(s))}</small></div><div class="frd-act">${b}</div></div>`;
  });
  const st=body.scrollTop,G=GAMES[R.game];
  body.innerHTML=ids.length
    ?`<small class="frd-invsub">${G.ic} ${esc(G.name)} · tes amis reçoivent une notification et peuvent te rejoindre en un clic.</small><div class="frd-list">${rows.join("")}</div>`
    :`<div class="frd-empty">Tu n’as pas encore d’amis à inviter.<br><button type="button" class="frd-join" data-a="invadd" style="margin-top:12px">➕ Ajouter un ami</button></div>`;
  body.scrollTop=st;
  clearTimeout(FRD.inv.tm);
  pend&&(FRD.inv.tm=setTimeout(frdInvRender,pend+80));
}
async function frdInvSend(fid){
  if(!FRD.on||!R||SPEC||R.phase!=="lobby"||!FRD.friends[fid])return;
  if(!frdStatus(fid).on){frdToast(frdName(fid)+" n’est pas en ligne.");return}
  const t=Date.now();
  if(t-(FRD.inv.sent[fid]||0)<FR_INV_CD)return;
  FRD.inv.sent[fid]=t;FRD.inv.room=code;frdInvRender();
  const ref=db.ref("finv/"+fid+"/"+FRD.uid);
  try{
    await ref.set({n:String(me.name||"Joueur").slice(0,30),av:String(me.av||"").slice(0,200),c:me.color||"#8b5cf6",g:R.game,r:code,at:frdTS()});
    try{ref.onDisconnect().remove()}catch{}
    FRD.inv.out[fid]=1;
    frdToast("📨 Invitation envoyée à "+frdName(fid));frdSnd("tick");
  }catch(e){delete FRD.inv.sent[fid];frdToast(frdErrTxt(e));frdInvRender()}
}

/* ── Côté destinataire : notification en haut de l'écran ── */
function frdInvProcess(){
  if(!FRD.on||!FRD.ready.f)return;
  const v=FRD.inv.in||{},t=now();
  Object.keys(v).forEach(from=>{
    const i=v[from];
    if(!i||typeof i!=="object"||from===FRD.uid||!FRD.friends[from])return;
    const age=t-(+i.at||t);
    if(age>FR_INV_TTL||!GAMES[i.g]||!/^[a-z0-9]{5}$/.test(String(i.r||""))){
      db.ref("finv/"+FRD.uid+"/"+from).remove().catch(()=>{});return;
    }
    if(R&&!SPEC&&code===i.r)return;
    const key=i.r+"|"+i.at;
    if(FRD.inv.seen[from]===key)return;
    FRD.inv.seen[from]=key;frdNotif(from,i);
  });
  document.querySelectorAll("#frd-notifs .frd-notif").forEach(n=>{if(!v[n.dataset.f])frdNotifClose(n.dataset.f)});
}
function frdNotif(from,i){
  let box=document.getElementById("frd-notifs");
  if(!box){
    box=document.createElement("div");box.id="frd-notifs";box.className="frd-notifs";
    box.setAttribute("aria-live","polite");document.body.appendChild(box);
    box.addEventListener("click",frdNotifClick);
  }
  frdNotifClose(from,true);
  const G=GAMES[i.g],p={n:String(i.n||"Un ami").slice(0,30),av:i.av,c:i.c,uid:from},
    el=document.createElement("div");
  el.className="frd-notif";el.dataset.f=from;el.setAttribute("role","alert");
  el.innerHTML=`<div class="frd-nt-app"><span>👥 Mentafy</span><small>maintenant</small></div><div class="frd-nt-main"><div class="frd-av">${frdAv(p)}</div><div class="frd-info"><b>${esc(p.n)}</b><small>t’invite à jouer à ${G.ic} ${esc(G.name)}</small></div><div class="frd-act"><button type="button" class="bad frd-ib" data-a="ndec" data-f="${esc(from)}" aria-label="Refuser" title="Refuser">✕</button><button type="button" class="frd-ib frd-nt-ok" data-a="nacc" data-f="${esc(from)}" aria-label="Rejoindre" title="Rejoindre">✓</button></div></div><i class="frd-nt-bar" style="animation-duration:${FR_NOTIF_MS}ms"></i>`;
  /* glisser vers le haut pour fermer */
  let y0=null;
  el.addEventListener("touchstart",e=>{y0=e.touches[0].clientY;el.style.transition="none"},{passive:true});
  el.addEventListener("touchmove",e=>{
    if(y0===null)return;
    const d=Math.min(0,e.touches[0].clientY-y0);
    el.style.transform="translateY("+d+"px)";el.style.opacity=String(Math.max(.3,1+d/120));
  },{passive:true});
  el.addEventListener("touchend",e=>{
    if(y0===null)return;
    const d=e.changedTouches[0].clientY-y0;y0=null;el.style.transition="";
    if(d<-45)frdInvDismiss(from);else{el.style.transform="";el.style.opacity=""}
  });
  box.prepend(el);
  [...box.querySelectorAll(".frd-notif")].slice(3).forEach(n=>frdInvDismiss(n.dataset.f));
  el._t=setTimeout(()=>frdInvDismiss(from),FR_NOTIF_MS);
  frdSnd("join");
  try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch{}
}
function frdNotifClose(from,instant){
  const el=[...document.querySelectorAll("#frd-notifs .frd-notif")].find(n=>n.dataset.f===from);
  if(!el)return;
  clearTimeout(el._t);
  if(instant){el.remove();return}
  el.classList.add("out");setTimeout(()=>el.remove(),260);
}
function frdNotifsClear(){
  const b=document.getElementById("frd-notifs");
  if(!b)return;
  b.querySelectorAll(".frd-notif").forEach(n=>clearTimeout(n._t));b.remove();
}
function frdInvDismiss(from){
  if(FRD.inv.in)delete FRD.inv.in[from];
  if(FRD.uid)db.ref("finv/"+FRD.uid+"/"+from).remove().catch(()=>{});
  frdNotifClose(from);
}
function frdNotifClick(e){
  const b=e.target.closest("[data-a]");if(!b)return;
  const a=b.dataset.a,f=b.dataset.f;
  if(a==="ndec")return frdInvDismiss(f);
  if(a==="nacc")return frdInvAccept(f);
}
function frdInvAccept(from){
  const i=(FRD.inv.in||{})[from];
  if(!i){frdNotifClose(from);return}
  if(R){frdToast("Quitte d’abord ta partie en cours.");return}
  const room=String(i.r||"");
  if(!/^[a-z0-9]{5}$/.test(room)){frdInvDismiss(from);return}
  frdInvDismiss(from);
  frdClose();frdInvClose();
  !$("#err")&&menu();
  joinRoom(room);
}

/* ───────────── Admin : ajout d'ami direct (sans acceptation) ───────────── */
async function frdAddDirect(uid){
  if(typeof ACCESS==="undefined"||!ACCESS.admin||!FRD.on)return;
  const x=(FRD.ui.res||[]).find(r=>r.uid===uid);
  if(!x||FRD.friends[uid])return;
  try{
    await db.ref("friends/"+FRD.uid+"/"+uid).set({at:frdTS()});
    try{await db.ref("friends/"+uid+"/"+FRD.uid).set({at:frdTS()})}
    catch(e){await db.ref("friends/"+FRD.uid+"/"+uid).remove().catch(()=>{});throw e}
    db.ref("freq/"+FRD.uid+"/"+uid).remove().catch(()=>{});
    db.ref("freq/"+uid+"/"+FRD.uid).remove().catch(()=>{});
    x.state="friend";frdSnd("join");
  }catch(e){frdToast(frdErrTxt(e))}
  frdRender(true);
}

/* ───────────── Branchements sur le code existant ───────────── */
const _frdMenu0=menu;
menu=function(){const r=_frdMenu0.apply(this,arguments);try{frdInject()}catch(e){console.error(e)}return r};

const _frdPres0=presSync;
presSync=function(){const r=_frdPres0.apply(this,arguments);try{frdStatSync()}catch{}return r};

const _frdOff0=accessOff;
accessOff=function(){try{frdStop()}catch{}return _frdOff0.apply(this,arguments)};

const _frdInit0=initAccess;
initAccess=async function(u){
  const r=await _frdInit0.apply(this,arguments);
  try{if(u&&!ACCESS.banned&&auth.currentUser&&auth.currentUser.uid===u.uid)frdStart(u)}catch(e){console.error(e)}
  return r;
};

const _frdRoom0=renderRoom;
renderRoom=function(){const r=_frdRoom0.apply(this,arguments);try{frdInvInject()}catch(e){console.error(e)}return r};
