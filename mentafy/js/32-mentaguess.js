/* Mentafy — Mentaguess : « Qui est-ce ? » (gu*, GU_*) — 24 personnages, questions par catégorie, bot facile/difficile — chrono GU_ASK / GU_ELIM */
const GU_N=24,GU_ASK=30,GU_ELIM=6,
GU_SKIN=["#ffe3cc","#f5c9a2","#c98f60","#8b5a3c"],
GU_SKS=["#f0bfa0","#e0a577","#b07442","#6a412a"],
GU_HAIR=["#1d1d26","#5b3a23","#ebc45c","#c9521f","#b4bac4","#3b82f6"],
GU_HAIRN=["noirs","bruns","blonds","roux","gris","bleus"],
GU_EYE=["#5a3a1c","#3b86cf","#3d9b5c"],
GU_EYEN=["marron","bleus","verts"],
GU_SHIRT=["#e11d48","#2563eb","#16a34a","#f5c518","#8b5cf6","#f97316"],
GU_SHIRTN=["rouge","bleu","vert","jaune","violet","orange"],
GU_HAT=["#ef4444","#2563eb","#10b981","#f59e0b","#8b5cf6","#334155"],
GU_HATD=["#b91c1c","#1e40af","#047857","#b45309","#6d28d9","#0f172a"],
GU_BG=[["#2a1b5e","#5b34a8"],["#0f3a4d","#1d7a93"],["#4a1d3f","#9a3478"],["#17402f","#2f8a62"],["#4a2c14","#9a6028"],["#1b2a5e","#3d58b8"]],
GU_NM=[["Léo","Hugo","Yanis","Karim","Malik","Théo","Noah","Adam","Lucas","Rayan","Omar","Jules","Elias","Nico","Tom","Ravi"],["Léa","Inès","Sofia","Yasmine","Emma","Jade","Lina","Maya","Chloé","Nour","Zoé","Anaïs","Sara","Camille","Lola","Mia"]],
GU_QC=[["gen","🚻","Genre"],["hair","💇","Cheveux"],["hcol","🎨","Couleur"],["skin","🖐️","Peau"],["eyes","👁️","Yeux"],["acc","🕶️","Accessoires"],["face","🧔","Visage"],["cloth","👕","Haut"]],
GU_Q=[],
guQ=(k,cat,t,f)=>GU_Q.push({k,cat,t,f});
guQ("g0","gen","Ton personnage est-il un homme ?",c=>c.g===0);
guQ("g1","gen","Ton personnage est-il une femme ?",c=>c.g===1);
guQ("hs0","hair","Ton personnage est-il chauve ?",c=>c.hs===0);
guQ("hs1","hair","Ton personnage a-t-il les cheveux courts ?",c=>c.hs===1);
guQ("hs2","hair","Ton personnage a-t-il les cheveux longs ?",c=>c.hs===2);
guQ("hs3","hair","Ton personnage a-t-il les cheveux bouclés (afro) ?",c=>c.hs===3);
guQ("hs4","hair","Ton personnage a-t-il un chignon ?",c=>c.hs===4);
GU_HAIRN.forEach((n,i)=>guQ("hc"+i,"hcol","Ton personnage a-t-il les cheveux "+n+" ?",c=>c.hc===i));
["très claire","claire","mate","foncée"].forEach((n,i)=>guQ("sk"+i,"skin","Ton personnage a-t-il la peau "+n+" ?",c=>c.sk===i));
GU_EYEN.forEach((n,i)=>guQ("ey"+i,"eyes","Ton personnage a-t-il les yeux "+n+" ?",c=>c.ey===i));
guQ("gl","acc","Ton personnage porte-t-il des lunettes ?",c=>c.gl>0);
guQ("gl1","acc","Ses lunettes sont-elles rondes (vue) ?",c=>c.gl===1);
guQ("gl2","acc","Ton personnage porte-t-il des lunettes de soleil ?",c=>c.gl===2);
guQ("ht","acc","Ton personnage porte-t-il quelque chose sur la tête ?",c=>c.ht>0);
guQ("ht1","acc","Ton personnage porte-t-il une casquette ?",c=>c.ht===1);
guQ("ht2","acc","Ton personnage porte-t-il un bonnet ?",c=>c.ht===2);
guQ("ht3","acc","Ton personnage porte-t-il un haut-de-forme ?",c=>c.ht===3);
guQ("er","acc","Ton personnage porte-t-il des boucles d’oreilles ?",c=>c.er===1);
guQ("bd","face","Ton personnage a-t-il une barbe ?",c=>c.bd===1);
guQ("mu","face","Ton personnage a-t-il une moustache ?",c=>c.mu===1);
guQ("fh","face","Ton personnage a-t-il des poils au visage ?",c=>c.bd===1||c.mu===1);
guQ("sm","face","Ton personnage sourit-il avec les dents ?",c=>c.sm===1);
guQ("fr","face","Ton personnage a-t-il des taches de rousseur ?",c=>c.fr===1);
guQ("lp","face","Ton personnage porte-t-il du rouge à lèvres ?",c=>c.lp===1);
GU_SHIRTN.forEach((n,i)=>guQ("sh"+i,"cloth","Ton personnage porte-t-il un haut "+n+" ?",c=>c.sh===i));
const GU_QM=Object.fromEntries(GU_Q.map(q=>[q.k,q]));

/* ---------- génération des 24 personnages (identique chez les 2 joueurs grâce à la graine) ---------- */
function guRng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function guW(r,w){let t=r()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){t-=w[i];if(t<=0)return i}return w.length-1}
function guOne(r){const g=r()<.5?0:1,hs=guW(r,g?[.04,.2,.42,.17,.17]:[.14,.52,.08,.26,0]),c={g,hs,hc:hs?guW(r,[.26,.24,.2,.12,.08,.1]):-1,sk:guW(r,[.2,.3,.28,.22]),ey:guW(r,[.5,.27,.23]),gl:guW(r,[.68,.17,.15]),ht:guW(r,[.72,.11,.09,.08]),bd:!g&&r()<.28?1:0,mu:!g&&r()<.22?1:0,er:r()<(g?.45:.15)?1:0,sm:r()<.5?1:0,sh:Math.floor(r()*6),fr:r()<.18?1:0,lp:g&&r()<.4?1:0,hcol:Math.floor(r()*6),bg:Math.floor(r()*6)};return c}
const guKey=c=>[c.g,c.hs,c.hc,c.sk,c.ey,c.gl,c.ht,c.bd,c.mu,c.er,c.sm,c.sh,c.fr,c.lp].join(".");
function guGen(seed){let best=null,bs=1e9;for(let at=0;at<400;at++){const r=guRng(seed+at*7919),L=[],seen=new Set;let guard=0;while(L.length<GU_N&&guard++<2000){const c=guOne(r),k=guKey(c);seen.has(k)||(seen.add(k),L.push(c))}if(L.length<GU_N)continue;let bad=0;const gm=L.filter(c=>c.g===0).length;(gm<8||gm>16)&&(bad+=3);for(const q of GU_Q){const y=L.filter(q.f).length;(y<1||y>GU_N-1)&&bad++}if(bad<bs&&(bs=bad,best=L,!bad))break}const r2=guRng(seed^0x9e3779b9),pool=GU_NM.map(a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(r2()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b});return best.map(c=>({...c,n:pool[c.g].shift()||"?"}))}
let guCache={s:-1,c:null};const guChars=seed=>guCache.s===seed?guCache.c:(guCache={s:seed,c:guGen(seed)}).c;

/* ---------- dessin d’un personnage (SVG) : style « sticker » à gros contours ---------- */
function guMix(h,t,a){const n=parseInt(h.slice(1),16),T=t==="w"?255:0,f=x=>Math.round(x+(T-x)*a).toString(16).padStart(2,"0");return"#"+f(n>>16)+f(n>>8&255)+f(n&255)}
function guFace(c){
const sk=GU_SKIN[c.sk],ss=GU_SKS[c.sk],sd=guMix(ss,"k",.3),hr=c.hc<0?"#3d2c24":GU_HAIR[c.hc],hrl=guMix(hr,"w",.34),sh=GU_SHIRT[c.sh],shd=guMix(sh,"k",.26),hat=GU_HAT[c.hcol],hatd=GU_HATD[c.hcol],eye=GU_EYE[c.ey],eyd=guMix(eye,"k",.45),bw=guMix(hr,"k",.12),O="#24153a",lip=c.lp?"#e11d48":O,
L=(d,w)=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="${w||2.6}" stroke-linecap="round" stroke-linejoin="round"/>`,
P=(d,f,w)=>`<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w||2.6}" stroke-linecap="round" stroke-linejoin="round"/>`,
U=(a,f)=>a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${O}" stroke-width="5.2"/>`).join("")+a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join("");
let s='<svg class="gu-svg" viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="50" cy="68" r="46" fill="#fff" opacity=".15"/>';
/* cheveux arrière */
c.hs===2&&(s+=P("M22 56C12 6 88 6 78 56C85 76 87 98 83 112L17 112C13 98 15 76 22 56Z",hr));
c.hs===3&&(s+=U([[50,38,29],[27,52,11.5],[73,52,11.5],[23,34,11],[77,34,11],[33,17,12],[67,17,12],[50,12,12]],hr)+`<path d="M34 11Q42 6 52 8M19 31Q21 24 27 20M73 20Q79 23 81 31" fill="none" stroke="${hrl}" stroke-width="2.2" stroke-linecap="round"/>`);
c.hs===4&&(s+=U([[50,12,10.5]],hr)+`<path d="M44 8Q48 5 53 6" fill="none" stroke="${hrl}" stroke-width="2" stroke-linecap="round"/>`);
/* buste */
s+=`<path d="M8 122C8 102 24 94 50 94S92 102 92 122Z" fill="${sh}"/><path d="M64 95.5C82 99 92 107 92 122H71C73 110 70 101 64 95.5Z" fill="${shd}"/>`+L("M8 122C8 102 24 94 50 94S92 102 92 122");
c.hs===2&&(s+=P("M23 62C14 80 15 99 26 109C35 101 35 82 31 68Z",hr)+P("M77 62C86 80 85 99 74 109C65 101 65 82 69 68Z",hr));
s+=`<rect x="41" y="74" width="18" height="26" rx="7" fill="${ss}" stroke="${O}" stroke-width="2.6"/><path d="M37.5 95Q50 114 62.5 95Z" fill="${ss}"/>`+L("M37.5 95Q50 114 62.5 95",2.2)+`<ellipse cx="50" cy="80" rx="10" ry="5.5" fill="${sd}" opacity=".5"/>`;
/* oreilles + tête */
for(const x of[25.5,74.5])s+=`<circle cx="${x}" cy="55" r="5.8" fill="${sk}" stroke="${O}" stroke-width="2.4"/><ellipse cx="${x}" cy="55.5" rx="2" ry="3.2" fill="${ss}"/>`;
s+=`<ellipse cx="50" cy="52" rx="25" ry="28" fill="${ss}"/><ellipse cx="48.5" cy="51" rx="22.5" ry="26" fill="${sk}"/><ellipse cx="50" cy="52" rx="25" ry="28" fill="none" stroke="${O}" stroke-width="2.6"/>`;
s+='<circle cx="32" cy="65" r="4.6" fill="#ff5f86" opacity=".26"/><circle cx="68" cy="65" r="4.6" fill="#ff5f86" opacity=".26"/>';
c.fr&&(s+='<g fill="#a3563a" opacity=".75"><circle cx="34" cy="62" r="1"/><circle cx="38" cy="64.5" r="1"/><circle cx="31.5" cy="65.5" r="1"/><circle cx="66" cy="62" r="1"/><circle cx="62" cy="64.5" r="1"/><circle cx="68.5" cy="65.5" r="1"/></g>');
/* yeux et sourcils */
for(const x of[39,61])s+=`<ellipse cx="${x}" cy="55" rx="6.4" ry="6.6" fill="#fff" stroke="${O}" stroke-width="1.8"/><circle cx="${x}" cy="55.6" r="4.4" fill="${eye}" stroke="${eyd}" stroke-width=".9"/><circle cx="${x}" cy="55.6" r="2.1" fill="#140d20"/><circle cx="${x+1.7}" cy="53.9" r="1.5" fill="#fff"/><circle cx="${x-1.5}" cy="57.4" r=".75" fill="#fff" opacity=".85"/>`+L(`M${x-6.9} 52.2Q${x} 46.2 ${x+6.9} 52.2`,2.8);
c.g&&(s+=L("M32.4 52.6L29.4 50.4M67.6 52.6L70.6 50.4",2.2));
s+=`<path d="M32.5 45Q39 40.5 46 44M54 44Q61 40.5 67.5 45" fill="none" stroke="${bw}" stroke-width="${c.g?2.2:3.4}" stroke-linecap="round"/>`;
s+=`<path d="M50 59Q46.8 65.5 51.2 66.4" fill="none" stroke="${sd}" stroke-width="2" stroke-linecap="round"/>`;
/* barbe, bouche, moustache */
c.bd&&(s+=P("M25.5 56C25 80 37 90 50 90S75 80 74.5 56C72 68 64 73 50 73S28 68 25.5 56Z",hr,2.4)+`<ellipse cx="50" cy="74" rx="9.5" ry="5" fill="${ss}"/>`);
s+=c.sm?`<path d="M40.5 70Q50 84.5 59.5 70Z" fill="#fff" stroke="${lip}" stroke-width="${c.lp?3:2.2}" stroke-linejoin="round"/><path d="M43 73.8H57" stroke="#000" stroke-opacity=".14" stroke-width="1"/>`:c.lp?`<path d="M43 72Q46.5 69.6 50 71.4Q53.5 69.6 57 72Q50 79.5 43 72Z" fill="#e11d48" stroke="#9f1239" stroke-width="1.4" stroke-linejoin="round"/>`:L("M43.5 72.5Q50 77 56.5 72.5",2.4);
c.mu&&(s+=P("M36 68Q42 61 50 65.5Q58 61 64 68Q57 70.8 50 68.6Q43 70.8 36 68Z",hr,1.8));
/* cheveux avant */
if(c.hs===0)s+='<path d="M35 33Q42 27 52 27" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>';
else if(c.hs===1)s+=P("M24.5 52C19.5 24 36 11 50 11C65 11 80.5 24 75.5 52C74.5 42 70.5 34.5 62 31.5C57 37 42 37 36 31C29 35 25.5 43 24.5 52Z",hr)+`<path d="M35 20Q43 14.5 54 15.5" fill="none" stroke="${hrl}" stroke-width="2.4" stroke-linecap="round"/>`;
else if(c.hs===2)s+=P("M24.5 66C19 24 38 11 50 11C62 11 81 24 75.5 66C74.5 70 71.5 70 71 66C70 46 64 34 50 33C36 34 30 46 29 66C28.5 70 25.5 70 24.5 66Z",hr)+`<path d="M34 19Q43 13.5 55 14.5" fill="none" stroke="${hrl}" stroke-width="2.4" stroke-linecap="round"/>`;
else if(c.hs===3)s+=`<path d="M26.5 48C27 8 73 8 73.5 48C69 38.5 31 38.5 26.5 48Z" fill="${hr}"/>`+L("M73.5 48C69 38.5 31 38.5 26.5 48",2.4);
else s+=P("M24.5 52C20 24 36 12 50 12C64 12 80 24 75.5 52C74 41 66 32.5 50 31.5C34 32.5 26 41 24.5 52Z",hr)+`<path d="M36 20Q44 15 55 16" fill="none" stroke="${hrl}" stroke-width="2.4" stroke-linecap="round"/>`;
/* boucles d’oreilles */
c.er&&(s+=[24.6,75.4].map(x=>`<circle cx="${x}" cy="64" r="3.4" fill="none" stroke="${O}" stroke-width="3.8"/><circle cx="${x}" cy="64" r="3.4" fill="none" stroke="#fbbf24" stroke-width="1.8"/>`).join(""));
/* lunettes */
c.gl===1&&(s+=`<g fill="#bfe6ff" fill-opacity=".3" stroke="#1f2937" stroke-width="2.4"><circle cx="39" cy="55" r="9.2"/><circle cx="61" cy="55" r="9.2"/></g><path d="M48.2 54Q50 52 51.8 54M29.8 53L25 50.5M70.2 53L75 50.5" fill="none" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round"/><path d="M33 51.5Q35 49 38 48.6M55 51.5Q57 49 60 48.6" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>`);
c.gl===2&&(s+=`<g fill="#111827" fill-opacity=".64" stroke="#0b0b10" stroke-width="2.2"><rect x="29" y="48" width="20" height="13" rx="5.5"/><rect x="51" y="48" width="20" height="13" rx="5.5"/></g><path d="M49 51.5H51M29 50.5L25 48.5M71 50.5L75 48.5" fill="none" stroke="#0b0b10" stroke-width="2.2" stroke-linecap="round"/><path d="M33 52L37 51M55 52L59 51" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>`);
/* couvre-chef */
if(c.ht===1)s+=P("M25 37C23 8 77 8 75 37Z",hat)+L("M50 10V35",1.6)+`<circle cx="50" cy="10.5" r="2.6" fill="${hatd}" stroke="${O}" stroke-width="1.6"/>`+P("M21 37C29 44 71 44 79 37C71 33 29 33 21 37Z",hatd)+`<path d="M33 18Q41 12 52 12" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2.4" stroke-linecap="round"/>`;
else if(c.ht===2)s+=P("M23 39C20 6 80 6 77 39Z",hat)+`<rect x="21.5" y="29.5" width="57" height="11" rx="5.5" fill="${hatd}" stroke="${O}" stroke-width="2.6"/><path d="M30 32V38M38 32V38M46 32V38M54 32V38M62 32V38M70 32V38" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><circle cx="50" cy="7.5" r="6.4" fill="${hat}" stroke="${O}" stroke-width="2.4"/><circle cx="48" cy="5.5" r="1.9" fill="#fff" opacity=".4"/>`;
else if(c.ht===3)s+=`<rect x="32" y="1" width="36" height="30" rx="3" fill="#1f2937" stroke="${O}" stroke-width="2.4"/><rect x="32" y="20" width="36" height="7.5" fill="${hat}" stroke="${O}" stroke-width="1.8"/><ellipse cx="50" cy="31" rx="33" ry="6.5" fill="#111827" stroke="${O}" stroke-width="2.4"/><path d="M37 6V16" stroke="#fff" stroke-opacity=".3" stroke-width="2.2" stroke-linecap="round"/>`;
return s+"</svg>"}

/* ---------- actions (transactions Firebase) ---------- */
const guSide=()=>R.cw===myId?"a":"b",guOpp=s=>s==="a"?"b":"a",guZ="0".repeat(GU_N);
act.guPick=i=>tx(c=>{const S=c.gu;i=+i;if(c.game!=="guess"||!S||S.st!=="pick"||!(i>=0&&i<GU_N))return;const sd=c.cw===myId?"a":"b";S.sec=S.sec||{};if(S.sec[sd]!==void 0)return;S.sec[sd]=i;S.sec.a!==void 0&&S.sec.b!==void 0&&(S.st="play",S.ph="ask",S.t=Math.random()<.5?"a":"b",S.n=0,S.dl=now()+GU_ASK*1e3);return c});
const guAskAs=(sd,k,auto)=>tx(c=>{const S=c.gu,Q=GU_QM[k];if(c.game!=="guess"||!S||!Q||c.phase!=="play"||S.st!=="play"||S.ph!=="ask"||S.t!==sd)return;const ch=guChars(S.seed),tg=ch[S.sec&&S.sec[guOpp(sd)]];if(!tg)return;S.h=S.h||[];if(S.h.some(e=>e.startsWith(sd+"|"+k+"|")))return;const a=Q.f(tg)?1:0;S.h.push(sd+"|"+k+"|"+a);S.n=(S.n||0)+1;S.q={s:sd,k,a,n:S.n};S.ph="ans";S.dl=now()+GU_ELIM*1e3;if(auto){S.x=S.x||{};const cur=(S.x[sd]||guZ).split("");ch.forEach((p,i)=>{!!Q.f(p)!==!!a&&(cur[i]="1")});S.x[sd]=cur.join("")}return c});
const guEndAs=sd=>tx(c=>{const S=c.gu;if(c.game!=="guess"||!S||c.phase!=="play"||S.st!=="play"||S.ph!=="ans"||S.t!==sd)return;S.t=guOpp(sd);S.ph="ask";S.dl=now()+GU_ASK*1e3;return c});
/* temps écoulé : n’importe quel joueur peut le déclencher, la transaction vérifie l’échéance */
const guTimeAs=()=>tx(c=>{const S=c.gu;if(c.game!=="guess"||!S||c.phase!=="play"||S.st!=="play"||!S.dl||now()<S.dl-200)return;const sd=S.t;if(sd!=="a"&&sd!=="b")return;S.ph==="ask"&&(S.to={s:sd,n:S.n||0});S.t=guOpp(sd);S.ph="ask";S.dl=now()+GU_ASK*1e3;return c});
const guGuessAs=(sd,i)=>tx(c=>{const S=c.gu;if(c.game!=="guess"||!S||c.phase!=="play"||S.st!=="play"||S.ph!=="ask"||S.t!==sd)return;const o=guOpp(sd),ok=(S.sec&&S.sec[o])===+i;S.res=ok?sd:o;S.why=ok?"found":"wrong";S.gi={s:sd,i:+i};S.st="end";c.phase="end";return c});
act.guTime=()=>guTimeAs();
act.guAsk=(k,auto)=>guAskAs(guSide(),k,auto);
act.guEnd=()=>guEndAs(guSide());
act.guGuess=i=>guGuessAs(guSide(),i);
act.guToggle=i=>tx(c=>{const S=c.gu;i=+i;if(c.game!=="guess"||!S||c.phase!=="play"||S.st!=="play"||!(i>=0&&i<GU_N))return;const sd=c.cw===myId?"a":"b";S.x=S.x||{};const a=(S.x[sd]||guZ).split("");a[i]=a[i]==="1"?"0":"1";S.x[sd]=a.join("");return c});

/* ---------- bot ---------- */
function guCands(S,sd){const ch=guChars(S.seed);let L=ch.map((_,i)=>i);for(const e of S.h||[]){const[s,k,a]=e.split("|");if(s!==sd)continue;const Q=GU_QM[k];Q&&(L=L.filter(i=>(Q.f(ch[i])?1:0)===+a))}return L}
function guBotDecide(S,sd,lv){const ch=guChars(S.seed),L=guCands(S,sd);if(L.length<=1)return{t:"g",i:L[0]!==void 0?L[0]:Math.floor(Math.random()*GU_N)};if(lv===1&&L.length<=3&&Math.random()<.3)return{t:"g",i:L[Math.floor(Math.random()*L.length)]};const used=new Set((S.h||[]).filter(e=>e.startsWith(sd+"|")).map(e=>e.split("|")[1])),opts=[];for(const Q of GU_Q){if(used.has(Q.k))continue;const y=L.filter(i=>Q.f(ch[i])).length,sp=Math.min(y,L.length-y);sp>0&&opts.push({k:Q.k,sp,d:Math.abs(y-L.length/2)})}if(!opts.length)return{t:"g",i:L[Math.floor(Math.random()*L.length)]};if(lv===1)return{t:"q",k:opts[Math.floor(Math.random()*opts.length)].k};const m=Math.min(...opts.map(o=>o.d)),top=opts.filter(o=>o.d<=m+.5);return{t:"q",k:top[Math.floor(Math.random()*top.length)].k}}
function guBotTurn(){const S=R&&R.gu;if(!S||R.phase!=="play"||S.st!=="play")return;const bid=Object.keys(R.players).find(k=>R.players[k].bot);if(!bid)return;const bs=R.cw===bid?"a":"b";if(S.t!==bs)return;const key="gu"+code+S.n+S.ph+S.t;if(botKey===key)return;botKey=key;const lv=R.players[bid].bot,n0=S.n;S.ph==="ans"?setTimeout(()=>{guEndAs(bs).catch(()=>{botKey=""})},1900):setTimeout(()=>{const T=R&&R.gu;if(!T||R.phase!=="play"||T.st!=="play"||T.t!==bs||T.ph!=="ask"||T.n!==n0)return;const d=guBotDecide(T,bs,lv);(d.t==="g"?guGuessAs(bs,d.i):guAskAs(bs,d.k,!0)).catch(()=>{botKey=""})},lv===2?1200:1800)}

/* ---------- interface ---------- */
let guTO=0,guTOK="",guIv=0,guLS="",guCat="gen",guSel=-1,guGuess=!1,guPX={a:null,b:null},guAnsFx="",guEndFx="",guAutoT="",guIntro="";
function guReset(){clearTimeout(guTO),guTOK="",guCat="gen",guSel=-1,guGuess=!1,guPX={a:null,b:null},guAnsFx="",guEndFx="",guAutoT="",guIntro=""}
const guAutoPref=()=>{try{return localStorage.getItem("mfy_gu_auto2")==="1"}catch{return!1}};
/* ---------- chrono (échéance partagée S.dl) ---------- */
function guSched(S,play,myTurn){
if(!play||!S.dl){clearTimeout(guTO);guTOK="";return}
const key=code+":"+S.n+S.ph+S.t+S.dl;
if(key!==guTOK){guTOK=key;clearTimeout(guTO);const dl=S.dl,fire=()=>{const T=R&&R.gu;if(!T||R.phase!=="play"||T.st!=="play"||T.dl!==dl)return;act.guTime().catch(()=>{});guTO=setTimeout(fire,1500)};guTO=setTimeout(fire,Math.max(0,dl-now())+(myTurn?80:2600))}
guIv||(guIv=setInterval(guTick,200));guTick()}
function guTick(){const el=document.getElementById("gu-tm");if(!el){document.getElementById("guw")||(clearInterval(guIv),guIv=0);return}const dl=+el.dataset.dl,tot=+el.dataset.tot,left=Math.max(0,dl-now()),s=Math.ceil(left/1e3),n=el.querySelector(".gu-tn"),b=el.querySelector(".gu-tb i");n&&n.textContent!==String(s)&&(n.textContent=s);b&&(b.style.width=(left/tot*100).toFixed(1)+"%");el.classList.toggle("low",left<=Math.min(5e3,tot*.4));if(el.classList.contains("mine")&&s>0&&s<=3&&guLS!==s+":"+dl){guLS=s+":"+dl;sfx(820,.05,"square")}}
function guMode(){const d=document.createElement("div");d.className="modal",d.innerHTML='<div class="card center wide"><h2>\u{1F9D0} Mentaguess</h2><small>24 personnages, 1 secret : pose les bonnes questions et devine qui est le personnage de l\u2019adversaire avant lui !</small><div class="modes"><button class="sec" data-m="0"><span class="mi">\u{1F465}</span><b>Contre un ami</b></button><button class="sec" data-m="1"><span class="mi">\u{1F916}</span><b>Bot facile</b></button><button class="sec" data-m="2"><span class="mi">\u{1F9E0}</span><b>Bot difficile</b></button></div><button class="sec" data-m="x">Annuler</button></div>',d.onclick=e=>{const t=e.target.closest("[data-m]"),m=t?t.dataset.m:void 0;m===void 0&&e.target!==d||(d.remove(),m!==void 0&&m!=="x"&&createRoom("guess",+m))},document.body.appendChild(d)}
function guCard(c,i,cls,extra,tag){return`<div class="gu-c ${cls||""}" data-i="${i}" style="--c1:${GU_BG[c.bg][0]};--c2:${GU_BG[c.bg][1]};${extra||""}"><span class="gu-in"><span class="gu-f"><span class="gu-fig">${guFace(c)}</span><b class="gu-nm">${esc(c.n)}</b></span><span class="gu-b"><i>\u2716</i></span></span>${tag||""}</div>`}
function guHTML(){const S=R.gu,mine=guSide(),oc=guOpp(mine),oppId=order(R).find(k=>k!==myId),opp=R.players[oppId]||{name:"?",color:"#888"},meP=R.players[myId]||{name:"?",color:"#888"},sid=s=>s===mine?myId:oppId,nameOf=s=>(R.players[sid(s)]||{name:"?"}).name,ch=guChars(S.seed),end=S.st==="end"||R.phase==="end",pick=S.st==="pick"&&!end,play=S.st==="play"&&R.phase==="play",mySec=S.sec&&S.sec[mine],myTurn=play&&S.t===mine,ask=myTurn&&S.ph==="ask",ans=myTurn&&S.ph==="ans",botMatch=Object.values(R.players||{}).some(p=>p.bot),xs=s=>(S.x&&S.x[s])||guZ,rem=s=>GU_N-(xs(s).split("1").length-1),auto=guAutoPref(),prev=guPX[mine],intro=guIntro!==code+":"+S.seed;
let nk=0;const tagMe='<em class="gu-tag me">\u{1F92B} Toi</em>',tagOp='<em class="gu-tag op">\u{1F3AF} '+esc(opp.name).slice(0,10)+"</em>",
cards=ch.map((c,i)=>{const down=!end&&xs(mine)[i]==="1",nf=prev&&down&&prev[i]!=="1",uf=prev&&!down&&!end&&prev[i]==="1",mineSec=S.sec&&S.sec[mine]===i,theirSec=end&&S.sec&&S.sec[oc]===i,sel=guSel===i&&(pick&&mySec===void 0||guGuess&&ask);let cls=(down?"down ":"")+(nf?"fl ":"")+(uf?"ufl ":"")+(sel?"sel ":"")+(mineSec?"mine ":"")+(theirSec?"theirs ":"")+(end&&S.gi&&S.gi.i===i?"gi ":"");return guCard(c,i,cls,"--n:"+i+";--k:"+(nf?nk++:0),theirSec?tagOp:mineSec?tagMe:"")}).join("");
const vp=(p,id,s)=>`<div class="vp ${play&&S.t===s?"turn":""}" data-pid="${id}" style="${p.gone?"opacity:.45":""}">${avatar(p)}<b>${esc(p.name)}${id===myId?" <small>(toi)</small>":""}</b><small>${pick?S.sec&&S.sec[s]!==void 0?"\u2705 Pr\xEAt":"\u{1F914} Choisit\u2026":rem(s)+" personnage"+(rem(s)>1?"s":"")+" restant"+(rem(s)>1?"s":"")}</small></div>`;
const asked=new Set((S.h||[]).filter(e=>e.startsWith(mine+"|")).map(e=>e.split("|")[1]));
let info="",qp="",ctl="";
const tmH=play&&S.dl&&!(ans&&auto)?(()=>{const isAsk=S.ph==="ask",who=S.t===mine,tot=(isAsk?GU_ASK:GU_ELIM)*1e3,left=Math.max(0,S.dl-now()),lb=isAsk?(who?"Pose ta question":esc(nameOf(S.t))+" réfléchit"):(who?"Retire les personnages":esc(nameOf(S.t))+" élimine");return`<div id="gu-tm" class="gu-tm${who?" mine":""}${isAsk?"":" elim"}" data-dl="${S.dl}" data-tot="${tot}"><div class="gu-tt"><span>⏱ ${lb}</span><b class="gu-tn">${Math.ceil(left/1e3)}</b></div><div class="gu-tb"><i style="width:${Math.min(100,left/tot*100).toFixed(1)}%"></i></div></div>`})():"",toH=play&&S.ph==="ask"&&S.to&&S.to.n===(S.n||0)&&S.to.s!==S.t?`<small class="gu-to">⏰ Temps écoulé pour ${esc(nameOf(S.to.s))} : le tour passe !</small>`:"";
if(end){const wn=nameOf(S.res),ln=nameOf(guOpp(S.res)),gname=S.gi&&ch[S.gi.i]?ch[S.gi.i].n:"?";info=`<div class="banner center">${S.why==="found"?`\u{1F3AF} ${esc(wn)} a trouv\xE9 le personnage de ${esc(ln)} !`:S.why==="wrong"?`\u{1F4A5} ${esc(ln)} se trompe (${esc(gname)}) : ${esc(wn)} gagne !`:S.why==="forfait"?`\u{1F3C6} ${esc(wn)} gagne par forfait !`:`\u{1F3F3}\uFE0F Abandon : ${esc(wn)} gagne !`}</div><small class="center" style="display:block;text-align:center">Les personnages secrets sont r\xE9v\xE9l\xE9s sur le plateau.</small>${hostId(R)===myId?'<button id="again" style="width:100%">Rejouer (le premier joueur change)</button>':"<small>L\u2019h\xF4te peut relancer une partie.</small>"}`}
else if(pick){if(mySec===void 0)info=`<b>\u{1F3AD} Choisis ton personnage secret</b><small>Clique sur un personnage : ton adversaire devra le deviner.</small><button id="gu-pick" style="width:100%" ${guSel<0?"disabled":""}>${guSel>=0?"\u2705 Choisir "+esc(ch[guSel].n):"S\xE9lectionne un personnage"}</button>`;else info=`<b>\u23F3 En attente de ${esc(opp.name)}\u2026</b><small>Ton personnage secret est <b>${esc(ch[mySec].n)}</b>. La partie d\xE9marre d\xE8s que tout le monde est pr\xEAt.</small>`}
else if(ask){const alive=ch.map((_,i)=>i).filter(i=>xs(mine)[i]!=="1"),tot=alive.length;info=`<b>🟢 À toi de jouer !</b><small>Pose une question OUI / NON sur le personnage de ${esc(opp.name)}, ou tente de le deviner. Une mauvaise réponse = défaite !</small>`;qp=`<div class="card gu-qp${guGuess?" off":""}"><div class="gu-qh"><label>❓ POSE TA QUESTION</label>${guGuess?"":'<button type="button" class="sec gu-gbtn" id="gu-guess">🎯 Je devine le personnage</button>'}</div><div class="gu-cats">${GU_QC.map(([id,ic,l])=>`<div class="gu-cat${guCat===id?" on":""}" data-cat="${id}"><span>${ic}</span>${l}</div>`).join("")}</div><div class="gu-ql">${GU_Q.filter(q=>q.cat===guCat).map(q=>{const u=asked.has(q.k);return`<button type="button" class="gu-q${u?" used":""}" data-k="${q.k}" ${u?"disabled":""}><span>${esc(q.t)}</span></button>`}).join("")}</div></div>`;ctl=guGuess?`<div class="card center gu-gc"><label>🎯 DEVINER</label>${guSel>=0?`<b>C’est ${esc(ch[guSel].n)} ?</b><small>Attention : si tu te trompes, tu perds la partie.</small><div class="row" style="gap:8px"><button id="gu-gok" style="flex:1">Oui, j’en suis sûr</button><button class="sec" id="gu-gno" style="flex:1">Annuler</button></div>`:`<small>Clique sur le personnage que tu penses avoir trouvé.</small><button class="sec" id="gu-gno" style="width:100%">Annuler</button>`}</div>`:""}
else if(ans)info=`<b>✅ Réponse reçue !</b><small>${auto?"Les personnages sont éliminés automatiquement, la main passe dans un instant…":"Clique sur les personnages à éliminer avant la fin du chrono : le tour passe tout seul, ou termine-le toi-même."}</small>${auto?"":'<button id="gu-end" style="width:100%">✅ Terminer mon tour</button>'}`;
else if(play)info=`<b>\u23F3 Tour de ${esc(opp.name)}\u2026</b><small>Tu peux d\xE9j\xE0 retourner des cartes pour te pr\xE9parer (clic sur un personnage).</small>`;
let last="";if(play||end){const q=S.q,Q=q&&GU_QM[q.k];if(Q){const nw=guAnsFx!==code+":"+q.n&&!end;last=`<div class="card center gu-last"><small>${q.s===mine?"Tu demandes":esc(nameOf(q.s))+" demande"} :</small><b class="gu-lq">${esc(Q.t)}</b><div class="gu-bdg ${q.a?"yes":"no"}${nw?" pop":""}">${q.a?"\u2705 OUI":"\u274C NON"}</div></div>`}}
const log=(S.h||[]).map(e=>{const[s,k,a]=e.split("|"),Q=GU_QM[k];return Q?`<li><span class="${+a?"y":"n"}">${+a?"\u2713":"\u2717"}</span><div><b>${s===mine?"Toi":esc(nameOf(s))}</b> ${esc(Q.t.replace("Ton personnage ","").replace(/ \?$/," ?"))}</div></li>`:""}).reverse().join(""),
logH=log?`<div class="card"><label>\u{1F4DC} HISTORIQUE</label><ul class="gu-log">${log}</ul></div>`:"",
secH=mySec!==void 0&&!end&&ch[mySec]?`<div class="card gu-mysec"><label>🤫 TON PERSONNAGE SECRET</label><div class="gu-sc">${guCard(ch[mySec],mySec,"mine hero","",tagMe)}</div><small>L’adversaire doit deviner <b>${esc(ch[mySec].n)}</b>. Ne le dis pas !</small></div>`:"",
tog=play?`<label class="gu-auto"><input type="checkbox" id="gu-auto" ${auto?"checked":""}> ✨ Élimination automatique après une question</label>`:"",
board=`<div class="card gu-boardcard"><div class="gu-bh"><b>\u{1F9D0} Plateau</b><small>${end?"Partie termin\xE9e":pick?"24 personnages \xB7 choisis le tien":rem(mine)+" restant"+(rem(mine)>1?"s":"")+" sur "+GU_N}</small></div><div class="gu-grid${intro?" intro":""}${guGuess&&ask?" guessing":""}${pick&&mySec!==void 0?" locked":""}" id="gu-board">${cards}</div>${tog}</div>`;
return`<div class="gu-wrap${botMatch?" bot-match":""}" id="guw"><div class="gu-top"><div class="gu-bar"><div class="card vs">${vp(meP,myId,mine)}<div class="vsb">VS</div>${vp(opp,oppId,oc)}</div><div class="card center gu-info">${tmH}${toH}${info}</div></div>${qp}${ctl}${last}</div><div class="gu-bottom"><div class="gu-main">${board}</div><div class="gu-sec">${secH}</div><div class="gu-rest">${logH}<div class="card center"><label>RÉACTIONS</label><div class="emos">${(me.emotes&&me.emotes.length?me.emotes:EMOTES).map(e=>`<button class="em" data-e="${e}">${e}</button>`).join("")}</div></div>${play||pick?`<div class="card center">${opp.gone?'<button id="forfait" style="width:100%">🏆 Adversaire parti : gagner la partie</button>':""}<button class="resign" id="resign">🏳️ Abandonner la partie</button></div>`:""}${botMatch?"":chatHTML()}</div></div></div>`}
function guBind(){const S=R.gu;if(!S)return;const mine=guSide(),end=S.st==="end"||R.phase==="end",pick=S.st==="pick"&&!end,play=S.st==="play"&&R.phase==="play",myTurn=play&&S.t===mine,mySec=S.sec&&S.sec[mine],bd=$("#gu-board");
bd&&(bd.onclick=e=>{const c=e.target.closest(".gu-c");if(!c||end)return;const i=+c.dataset.i;if(pick){if(mySec!==void 0)return;guSel=i,sfx(520,.05,"sine"),renderRoom()}else if(play&&guGuess&&myTurn&&S.ph==="ask")guSel=i,sfx(520,.05,"sine"),renderRoom();else if(play)sfx(300,.05,"triangle"),act.guToggle(i)});
const pk=$("#gu-pick");pk&&(pk.onclick=()=>{guSel>=0&&(pk.disabled=!0,sfx(660,.1,"sine"),act.guPick(guSel))});
document.querySelectorAll(".gu-cat").forEach(b=>b.onclick=()=>{guCat=b.dataset.cat,sfx(380,.04,"sine"),renderRoom()});
document.querySelectorAll(".gu-q").forEach(b=>b.onclick=()=>{b.disabled=!0,sfx(440,.08,"sine"),guGuess=!1,guSel=-1,act.guAsk(b.dataset.k,guAutoPref())});
const g1=$("#gu-guess");g1&&(g1.onclick=()=>{guGuess=!0,guSel=-1,renderRoom()});
const g2=$("#gu-gno");g2&&(g2.onclick=()=>{guGuess=!1,guSel=-1,renderRoom()});
const g3=$("#gu-gok");g3&&(g3.onclick=()=>{if(guSel<0)return;g3.disabled=!0;const i=guSel;guGuess=!1,guSel=-1,act.guGuess(i)});
const en=$("#gu-end");en&&(en.onclick=()=>{en.disabled=!0,act.guEnd()});
const au=$("#gu-auto");au&&(au.onchange=()=>{try{localStorage.setItem("mfy_gu_auto2",au.checked?"1":"0")}catch{}renderRoom()});
play&&(guGuess&&!(myTurn&&S.ph==="ask")&&(guGuess=!1,guSel=-1));
guPX[mine]=(S.x&&S.x[mine])||guZ,guIntro=code+":"+S.seed;
guSched(S,play,myTurn);
if(myTurn&&S.ph==="ans"&&guAutoPref()){const key=code+":"+S.n;guAutoT!==key&&(guAutoT=key,setTimeout(()=>{const T=R&&R.gu;T&&T.st==="play"&&T.ph==="ans"&&T.t===mine&&T.n===S.n&&act.guEnd()},2300))}
if(S.q&&guAnsFx!==code+":"+S.q.n){guAnsFx=code+":"+S.q.n;if(S.q.a)[523,659,784].forEach((f,k)=>setTimeout(()=>sfx(f,.12,"sine"),k*90));else sfx(150,.22,"sawtooth"),setTimeout(()=>sfx(110,.25,"sawtooth"),120);const b=$(".gu-bdg.yes.pop");b&&(S.q.s===mine||!0)&&setTimeout(()=>{const r=b.getBoundingClientRect();r.width&&confetti(r.left+r.width/2,r.top,18)},180)}
if(end&&S.res&&guEndFx!==code+":"+S.n+S.res){guEndFx=code+":"+S.n+S.res;const iWin=S.res===mine;iWin?[523,659,784,1046].forEach((f,k)=>setTimeout(()=>sfx(f,.18,"sine"),k*110)):[330,262,196].forEach((f,k)=>setTimeout(()=>sfx(f,.22,"sawtooth"),k*140))}}
