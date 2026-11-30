/* Mentafy — Jeu Bomb (bomb*) — v2 : refonte visuelle, bombBlast() (manquait : plantait l’affichage après une explosion), classement final */
function bombIndex(i){if(i=+i,BOMB_IDX[i])return BOMB_IDX[i];const c=BOMB_CATEGORIES[i];if(!c)return null;const m=new Map;return c.a.forEach(e=>{const al=e.split("|").map(bombNormalize).filter(Boolean),key=al[0];key&&al.forEach(x=>{m.has(x)||m.set(x,key);const z=x.replace(/ /g,"");z!==x&&!m.has(z)&&m.set(z,key)})}),BOMB_IDX[i]=m}const bombTotal=i=>{const m=bombIndex(i);return m?new Set(m.values()).size:0};function bombNear(a,b,max){if(Math.abs(a.length-b.length)>max)return!1;let prev=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const cur=[i];let min=i;for(let j=1;j<=b.length;j++){const v=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));cur[j]=v,v<min&&(min=v)}if(min>max)return!1;prev=cur}return prev[b.length]<=max}function bombFind(cat,raw){const m=bombIndex(cat),a0=bombNormalize(raw);if(!m||!a0)return"";const t0=bombStrip(a0);for(const t of[a0,t0,a0.replace(/ /g,"")]){if(!t)continue;if(m.has(t))return m.get(t);const sg=t.replace(/(s|x)$/,"");if(sg.length>2&&m.has(sg))return m.get(sg)}if(t0.length>=6){const max=t0.length>=11?2:1;for(const[al,key]of m)if(al.length>=5&&bombNear(al,t0,max))return key}return""}const bombDuration=()=>6e4+Math.floor(Math.random()*60001);function bombSetCat(B){let cu=Array.isArray(B.cu)?B.cu.slice():[];cu.length>=BOMB_CATEGORIES.length&&(cu=[]);const pool=BOMB_CATEGORIES.map((_,i2)=>i2).filter(i2=>!cu.includes(i2)),i=pool[Math.floor(Math.random()*pool.length)];B.cat=i,B.prompt=BOMB_CATEGORIES[i].q,B.cu=cu.concat(i),B.answers={}}function bombFuse(B,lead){const s=now()+lead;B.st=s,B.dl=s+bombDuration()}const bombNewRound=ids=>{const B={alive:ids.slice(),turn:ids[Math.floor(Math.random()*ids.length)],round:0,lastLoser:"",winner:"",n:0};return bombSetCat(B),bombFuse(B,3600),B};function bombAlive(room){const B=room.bomb||{};return(Array.isArray(B.alive)?B.alive:Object.values(B.alive||{})).filter(id=>room.players&&room.players[id]&&!room.players[id].gone)}function bombDue(){if(!R||R.game!=="bomb"||R.phase!=="play"||!R.bomb)return!1;const B=R.bomb,al=bombAlive(R);return now()>=B.dl||al.length<=1||!al.includes(B.turn)||bombIdle(R)>=BOMB_IDLE+BOMB_WARN}const BOMB_IDLE=1e4,BOMB_WARN=0;function bombIdle(room){const B=room.bomb;return now()-Math.max(B.ta||0,B.st||0)}function bombMood(B,t){let h=((B.round|0)+3)*2654435761;for(const c of String(B.turn||""))h=h*31+c.charCodeAt(0)>>>0;h=h+Math.floor(t/2400)*40503>>>0,h=(h^h>>>13)>>>0,h=Math.imul(h,1274126177)>>>0;const m=(h>>>8)%100;return m<38?0:m<66?1:m<86?2:3}function bombPing(){const t=now();if(!(t-bombPingAt<3e3)){bombPingAt=t;try{myRef.child("act").set(t)}catch{}}}const bombMuted=()=>{try{return localStorage.getItem("mentafy_bomb_mute")==="1"}catch{return!1}},bombCol=p=>p&&/^#[0-9a-f]{3,8}$/i.test(p.color||"")?p.color:"#a78bfa",BOMB_HELP="Un mot valide, pas encore donn\xE9, passe la bombe au joueur suivant.";let bombDraft="",bombDraftFor="",bombMsgT=0,bombTickAt=0,bombWarnAt=0,bombPingAt=0;function bombBoomSound(){if(!bombMuted())try{AC=AC||new(window.AudioContext||window.webkitAudioContext),AC.state==="suspended"&&AC.resume();const t=AC.currentTime,len=Math.floor(AC.sampleRate*.5),buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.2);const ns=AC.createBufferSource();ns.buffer=buf;const lp2=AC.createBiquadFilter();lp2.type="lowpass",lp2.frequency.setValueAtTime(2400,t),lp2.frequency.exponentialRampToValueAtTime(200,t+.45);const g=AC.createGain();g.gain.setValueAtTime(.32,t),g.gain.exponentialRampToValueAtTime(.001,t+.5),ns.connect(lp2),lp2.connect(g),g.connect(AC.destination),ns.start(t);const o=AC.createOscillator(),g2=AC.createGain();o.type="sine",o.frequency.setValueAtTime(140,t),o.frequency.exponentialRampToValueAtTime(38,t+.4),g2.gain.setValueAtTime(.4,t),g2.gain.exponentialRampToValueAtTime(.001,t+.45),o.connect(g2),g2.connect(AC.destination),o.start(t),o.stop(t+.46)}catch{}}function bombExplosion(name){document.body.classList.remove("bomb-shake"),document.body.offsetWidth,document.body.classList.add("bomb-shake"),setTimeout(()=>document.body.classList.remove("bomb-shake"),600);let rays="";for(let i=0;i<16;i++)rays+=`<i style="--a:${Math.round(i*360/16)}deg;--l:${90+Math.floor(Math.random()*110)}px;--d:${(Math.random()*.08).toFixed(2)}s"></i>`;let deb="";for(let i=0;i<28;i++){const an=Math.random()*6.283,v=140+Math.random()*330;deb+=`<b style="--dx:${Math.round(Math.cos(an)*v)}px;--dy:${Math.round(Math.sin(an)*v-70)}px;--r:${Math.round(Math.random()*720-360)}deg;--s:${(.5+Math.random()*1.1).toFixed(2)};--d:${(Math.random()*.1).toFixed(2)}s;--h:${Math.floor(Math.random()*52)}"></b>`}let smoke="";for(let i=0;i<6;i++)smoke+=`<s style="--x:${Math.round((Math.random()-.5)*260)}px;--d:${(.1+Math.random()*.35).toFixed(2)}s;--z:${(1+Math.random()*1.3).toFixed(2)}"></s>`;const o=document.createElement("div");o.className="bomb-boom",o.innerHTML=`<div class="bb-flash"></div><div class="bb-ring"></div><div class="bb-ring r2"></div>${smoke}${rays}${deb}<div class="bb-core">\u{1F4A5}</div><div class="bb-name">\u{1F480} ${name?esc(name)+" saute !":"BOOM !"}</div>`,document.body.appendChild(o),setTimeout(()=>o.remove(),2100),bombBoomSound()}const bombHeat=(B,t)=>Math.max(0,Math.min(1,(t-(B.st||0))/Math.max(1e3,B.dl-(B.st||0)))),bombStage=f=>f<.5?0:f<.75?1:f<.9?2:3;function bombList(x){return Array.isArray(x)?x.slice():Object.values(x||{})}

/* Stats locales (aucune donnée en plus dans Firebase) : mots par joueur et ordre d'élimination, déduits de ce que ce navigateur voit passer */
let bombSt={c:"",sc:{},seen:{},out:[],lr:-1,ak:""};
function bombTrack(B){
  if(bombSt.c!==code){bombSt={c:code,sc:{},seen:{},out:[],lr:-1,ak:""}}
  const ak=(B.cat)+"|"+(B.round|0)+"|"+bombList(B.cu).length;
  if(bombSt.ak!==ak){bombSt.ak=ak;bombSt.seen={}}
  for(const [k,v] of Object.entries(B.answers||{})){if(bombSt.seen[k])continue;bombSt.seen[k]=1;const u=v&&typeof v=="object"?v.u:v;if(u)bombSt.sc[u]=(bombSt.sc[u]||0)+1}
  if(B.exAt&&B.lastLoser&&bombSt.lr!==B.exAt){bombSt.lr=B.exAt;bombSt.out.includes(B.lastLoser)||bombSt.out.push(B.lastLoser)}
}
function bombBlast(){return'<div class="bm-blast"><i></i><i class="w2"></i><span>\u{1F4A5}</span></div>'}
function bombSVG(){return`<svg class="bm-svg" viewBox="0 0 200 220" aria-hidden="true"><defs>
    <radialGradient id="nbb" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="#52525b"/><stop offset=".45" stop-color="#1f1f26"/><stop offset="1" stop-color="#050507"/></radialGradient>
    <radialGradient id="bgs"><stop offset="0" stop-color="#fff9c4"/><stop offset=".35" stop-color="#fbbf24"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
    <radialGradient id="bgh" cx="50%" cy="50%" r="50%"><stop offset=".45" stop-color="#ef4444" stop-opacity="0"/><stop offset="1" stop-color="#f97316" stop-opacity=".95"/></radialGradient></defs>
    <ellipse cx="100" cy="209" rx="60" ry="6" fill="#000" opacity=".32"/>
    <circle cx="100" cy="140" r="64" fill="url(#nbb)"/><circle class="bm-heat" cx="100" cy="140" r="64" fill="url(#bgh)"/>
    <path class="bm-crack" d="M130 94 L119 113 L131 125 L120 143 L128 156" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="68" cy="104" rx="19" ry="9" fill="#fff" opacity=".22" transform="rotate(-35 68 104)"/>
    <circle cx="100" cy="140" r="20" fill="#18181b" stroke="#facc15" stroke-width="3"/><text x="100" y="149" text-anchor="middle" font-size="25" fill="#fafafa">\u2620</text>
    <rect x="90" y="64" width="20" height="14" rx="3" fill="#3f3f46"/><rect x="78" y="74" width="44" height="22" rx="6" fill="#71717a"/><rect x="78" y="74" width="44" height="7" rx="3.5" fill="#fff" opacity=".35"/>
    <path class="bm-fz bm-fuse" pathLength="100" d="M100 66 C100 44 138 48 166 26" fill="none" stroke="#3b2a14" stroke-width="7" stroke-linecap="round" stroke-dasharray="100 200"/>
    <path class="bm-fz" pathLength="100" d="M100 66 C100 44 138 48 166 26" fill="none" stroke="#d6b988" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="100 200"/>
    <g class="bm-spark" transform="translate(166 26)"><g class="bm-sp"><circle r="15" fill="url(#bgs)"/><circle r="4" fill="#fff"/></g></g></svg>`}
function bombHTML(){
  const B=R.bomb;
  if(!B)return'<div class="card center"><p class="sub">Pr\u00e9paration de la bombe\u2026</p></div>';
  bombTrack(B);const alive=bombAlive(R),t=now(),cnt=bombSt.sc;
  if(R.phase==="end"){
    const w=R.players[B.winner],lo=R.players[B.lastLoser],rd=(B.round||0)+1,n2=B.n||0;
    const out=bombSt.out.filter(id=>R.players[id]&&id!==B.winner).reverse();
    const rank=(w?[B.winner]:[]).concat(out);
    const rows=rank.map((id,i)=>`<div class="bm-rk${i===0&&w?" win":""}"><span class="bm-rn">${i===0&&w?"\u{1F3C6}":i+1}</span>${avatar(R.players[id],"sm")}<b>${esc(R.players[id].name)}</b><small>\u270D\uFE0F ${cnt[id]|0}</small></div>`).join("");
    return`<div class="bomb-end card center"><div class="bomb-big">${w?"\u{1F3C6}":"\u{1F4A5}"}</div><h2>${w?`${esc(w.name)} remporte la partie !`:"La bombe a explos\u00e9 !"}</h2><p>${lo?`Derni\u00e8re victime : ${esc(lo.name)}.`:""}</p><div class="bomb-stats"><span>\u{1F4A3} ${rd} manche${rd>1?"s":""}</span><span>\u270D\uFE0F ${n2} mot${n2>1?"s":""} trouv\u00e9${n2>1?"s":""}</span></div>${rows?`<div class="bm-rks">${rows}</div>`:""}${hostId(R)===myId?'<button id="again" style="width:100%">Rejouer</button>':"<small>L\u2019h\u00f4te peut relancer une partie.</small>"}</div>`;
  }
  const holder=R.players[B.turn]||{name:"?"},mine=B.turn===myId&&alive.includes(myId),
    cat=BOMB_CATEGORIES[+B.cat]||{q:B.prompt||"Citez des mots",t:""},
    pre=t<(B.st||t),f=pre?0:bombHeat(B,t),boom=!!(B.exAt&&t-B.exAt<1700),dk=(B.round||0)+"|"+B.turn;
  bombDraftFor!==dk&&(bombDraftFor=dk,bombDraft="");
  const msg=mine?"\u{1F525} \u00c0 toi ! R\u00e9ponds vite":`${esc(holder.name)} a la bombe\u2026`,
    ids=order(R).filter(id=>R.players[id]&&!R.players[id].gone),n=Math.max(1,ids.length),
    nx=alive.length>1&&alive.includes(B.turn)?R.players[alive[(alive.indexOf(B.turn)+1)%alive.length]]:null,
    ring=ids.map((id,i)=>{const p=R.players[id],on=id===B.turn&&alive.includes(id),out=!alive.includes(id),a=-Math.PI/2+i*2*Math.PI/n,c=cnt[id]|0;
      return`<div class="bm-pl${on?" on":""}${out?" out":""}${id===myId?" me":""}" data-pid="${esc(id)}" style="left:${(50+36*Math.cos(a)).toFixed(1)}%;top:${(50+36*Math.sin(a)).toFixed(1)}%"><div class="bm-av">${avatar(p,"sm")}${out?'<i class="bm-sk">\u{1F480}</i>':""}${on?'<span class="bm-t" id="bm-t"></span>':""}</div><b>${esc(p.name)}</b>${c&&!out?`<em class="bm-c">\u270D\uFE0F ${c}</em>`:""}</div>`}).join(""),
    ans=Object.entries(B.answers||{}).map(([k,v])=>v&&typeof v=="object"?{k,w:v.w||k,u:v.u,t:v.t||0}:{k,w:k,u:v,t:0}).sort((a,b)=>b.t-a.t),
    chips=ans.map((a,i)=>`<span class="bw-chip${i===0?" last":""}" data-k="${esc(a.k)}" style="--c:${bombCol(R.players[a.u])}" title="${esc((R.players[a.u]||{name:""}).name)}">${esc(a.w)}</span>`).join(""),
    note=B.sw&&t-B.sw<3500?`<div class="bomb-note" style="animation-delay:-${Math.max(0,(t-B.sw)/1e3).toFixed(2)}s">\u2728 Nouvelle cat\u00e9gorie !</div>`:"",
    form=mine?`<div class="bm-form"><div class="bomb-form"><input id="bomb-input" type="text" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Ta r\u00e9ponse\u2026" value="${esc(bombDraft)}"${pre?" disabled":""}><button id="bomb-send"${pre?" disabled":""}>Valider</button></div><div class="bomb-help">${BOMB_HELP}</div></div>`
      :`<div class="bomb-wait">${alive.includes(myId)?"\u23F3 Pr\u00e9pare-toi, la bombe pourrait arriver chez toi\u2026":"\u{1F480} Tu es \u00e9limin\u00e9. Regarde la suite !"}</div>`;
  const host=typeof isOwner=="function"&&isOwner();
  return`<div class="bm${mine?" mine":""}" data-stage="${pre?0:bombStage(f)}" style="--heat:${f.toFixed(3)}">
    <div class="bm-top"><span class="bm-pill">\u{1F4A3} Manche ${(B.round||0)+1}</span><span class="bm-pill">\u{1F465} ${alive.length}/${ids.length}</span>${cat.t?`<span class="bm-pill cat">${cat.e||"\u{1F3F7}\uFE0F"} ${esc(cat.t)}</span>`:""}${host?'<button class="sec bm-skipq" id="bomb-skipq" title="Changer de question (h\u00f4te)">\u{1F504} Question</button>':""}<button class="sec bomb-snd" id="bomb-snd" title="Son">${bombMuted()?"\u{1F507}":"\u{1F50A}"}</button></div>
    <div class="bm-q">${esc(cat.q)}</div>
    <div class="bm-stage"><div class="bm-ring${n>7?" many":""}">${ring}<div class="bm-center"><div class="bomb-fig"${boom?` data-until="${B.exAt+1700}"`:""}>${boom?bombBlast():bombSVG()}</div></div></div></div>
    <div class="bm-side">
      <div class="bm-status"><span id="bomb-cd" data-msg="${msg}">${pre?"\u{1F4A3} La bombe s\u2019active\u2026":msg}</span> <b id="bm-n"></b></div>
      ${nx&&!pre?`<div class="bm-next">\u27A1\uFE0F Ensuite : ${esc(nx.name)}</div>`:""}
      <div class="bm-bar"><i id="bm-bar"></i></div>
      ${form}
      ${B.exAt&&t-B.exAt<3200&&B.lastLoser&&R.players[B.lastLoser]?`<div class="bomb-kaboom" style="animation-delay:-${Math.max(0,(t-B.exAt)/1e3).toFixed(2)}s">\u{1F4A5} ${esc(R.players[B.lastLoser].name)} a explos\u00e9 !</div>`:""}
      ${note}
      <div class="bm-ul">Mots d\u00e9j\u00e0 donn\u00e9s (${ans.length})</div>
      ${chips?`<div class="bm-used">${chips}</div>`:'<div class="bomb-empty">Aucun mot pour l\u2019instant. Lance-toi !</div>'}
    </div>
  </div>`}
function bombSubmit(){
  const el=$("#bomb-input");
  if(!el||!R||R.phase!=="play"||!R.bomb||R.bomb.turn!==myId||now()<(R.bomb.st||0))return;
  const raw=el.value.trim();
  if(!raw){bombMsg("\u00c9cris une r\u00e9ponse.",!0);return}
  const k=bombFind(R.bomb.cat,raw);
  if(!k){bombMsg("\u00c7a ne correspond pas \u00e0 la cat\u00e9gorie.",!0);return}
  if(R.bomb.answers&&R.bomb.answers[k]){bombMsg("D\u00e9j\u00e0 donn\u00e9 ! Cherche un autre mot.",!0,k);return}
  el.value="",bombDraft="",act.bombSubmit(raw).catch(()=>bombMsg("Impossible de valider la r\u00e9ponse.",!0))}
function bombMsg(t,bad,k){
  const h=document.querySelector(".bomb-help"),i=$("#bomb-input");
  if(h&&(h.textContent=t,h.classList.add("badmsg"),clearTimeout(bombMsgT),bombMsgT=setTimeout(()=>{const x=document.querySelector(".bomb-help");x&&(x.textContent=BOMB_HELP,x.classList.remove("badmsg"))},1700)),i&&bad&&(i.classList.remove("bad"),i.offsetWidth,i.classList.add("bad")),k){
    const c=[...document.querySelectorAll(".bw-chip")].find(x=>x.dataset.k===k);
    c&&(c.classList.remove("dupe"),c.offsetWidth,c.classList.add("dupe"),c.scrollIntoView({block:"nearest"}))}}
function bombSkipQ(){
  if(!R||R.game!=="bomb"||R.phase!=="play"||!R.bomb||!isOwner())return;
  const cur=R.bomb.cat;
  tx(c=>{const B=c.bomb;if(!B||c.phase!=="play"||order(c)[0]!==myId||B.cat!==cur)return;bombSetCat(B);B.sw=now();B.ta=now();return c}).catch(()=>{})}
function bombBind(){
  const bi=$("#bomb-input");
  if(bi&&(bi.onkeydown=e=>{e.key==="Enter"&&(e.preventDefault(),bombSubmit())},bi.oninput=()=>{bombDraft=bi.value},!bi.disabled)){bi.focus();const n=bi.value.length;try{bi.setSelectionRange(n,n)}catch{}}
  const bs=$("#bomb-send");bs&&(bs.onclick=bombSubmit);
  const sq=$("#bomb-skipq");sq&&(sq.onclick=()=>{sq.disabled=!0,setTimeout(()=>{sq.disabled=!1},1200),bombSkipQ()});
  const bm=$("#bomb-snd");bm&&(bm.onclick=()=>{try{localStorage.setItem("mentafy_bomb_mute",bombMuted()?"0":"1")}catch{}bm.textContent=bombMuted()?"\u{1F507}":"\u{1F50A}"})}
