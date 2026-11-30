/* Mentafy — Mentapendu (solo) : le jeu du pendu, dessiné à la main, en 2 niveaux (Normal / Difficile).
   Aucune room, aucun Firebase : tout se passe dans le navigateur (records dans localStorage `mfy_mentapendu`).
   La difficulté change les MOTS : Normal = mots courants, Difficile = mots longs, rares ou pleins de lettres piégeuses.
   Réglages en haut du fichier : PDU_LIVES (erreurs permises), PDU_LV (points par niveau), PDU_RAW (mots, format « mot|indice »).
   Le bonhomme est un SVG dessiné trait par trait (voir pduSvg) : 1 erreur = 1 partie du corps. */

const PDU_LIVES=7,PDU_KEY="mfy_mentapendu",PDU_SEEN="mfy_mentapendu_seen_";
const PDU_LV={
  normal:{n:"Normal",ic:"✏️",d:"Des mots du quotidien, simples à deviner. Parfait pour s’échauffer.",base:80,life:15,stk:5,hint:20},
  hard:{n:"Difficile",ic:"🔥",d:"Mots longs, rares ou pleins de lettres piégeuses (X, Y, Z, K…). Courage !",base:160,life:30,stk:10,hint:40}
};
const PDU_KB=["AZERTYUIOP","QSDFGHJKLM","WXCVBN"];

/* ───── Mots : « mot|indice » (accents autorisés, pas d’espace ni de tiret ni de œ) ───── */
const PDU_RAW={
normal:`chat|Animal domestique
chien|Le meilleur ami de l'homme
cheval|Animal de la ferme ou de course
lapin|Il adore les carottes
poisson|Il vit dans l'eau
oiseau|Il vole dans le ciel
tortue|Animal lent avec une carapace
girafe|Animal au très long cou
éléphant|Gros animal à trompe
singe|Il adore les bananes
renard|Animal roux et rusé
souris|Petit rongeur
lion|Le roi de la savane
tigre|Grand félin rayé
pingouin|Oiseau de la banquise
dauphin|Mammifère marin joueur
canard|Il fait coin-coin
grenouille|Elle saute dans la mare
abeille|Elle fabrique le miel
papillon|Insecte aux ailes colorées
pomme|Fruit
banane|Fruit jaune
fraise|Fruit rouge
cerise|Petit fruit rouge
citron|Fruit acide
orange|Fruit rond
tomate|Légume rouge
carotte|Légume orange
salade|On la mange en entrée
fromage|Produit laitier
gâteau|Dessert d'anniversaire
chocolat|Gourmandise brune
pizza|Plat italien
bonbon|Friandise sucrée
croissant|Viennoiserie
maison|On y habite
fenêtre|Elle laisse entrer la lumière
porte|On l'ouvre pour entrer
table|On mange dessus
chaise|On s'assoit dessus
canapé|Meuble du salon
lampe|Elle éclaire
armoire|On y range ses vêtements
cuisine|Pièce où l'on prépare les repas
jardin|Il y a des fleurs dehors
escalier|Il permet de monter à l'étage
miroir|On s'y regarde
école|On y apprend
cahier|On écrit dedans
stylo|Il écrit à l'encre
crayon|Il se taille
gomme|Elle efface
livre|On le lit
cartable|Il porte les affaires d'école
soleil|Il brille le jour
nuage|Il flotte dans le ciel
montagne|Très haute colline
rivière|Elle coule vers la mer
forêt|Il y a plein d'arbres
plage|Sable et vagues
arbre|Il a des feuilles
fleur|Elle sent bon
orage|Tonnerre et éclairs
neige|Elle tombe en hiver
océan|Immense étendue d'eau salée
volcan|Il crache de la lave
voiture|Elle roule sur la route
vélo|Deux roues à pédales
avion|Il vole dans le ciel
bateau|Il flotte sur l'eau
train|Il roule sur des rails
moto|Deux roues avec un moteur
camion|Gros véhicule de transport
fusée|Elle va dans l'espace
bouche|On parle avec
oreille|On entend avec
genou|Il se plie au milieu de la jambe
visage|On y voit les yeux et le nez
football|Sport avec un ballon rond
musique|On l'écoute avec des écouteurs
guitare|Instrument à cordes
piano|Instrument à touches noires et blanches
dessin|On le fait au crayon
cinéma|On y regarde des films
théâtre|Pièce jouée sur scène
ballon|Il rebondit
cirque|Clowns et acrobates
vacances|Temps de repos
voyage|On part loin
cadeau|On l'offre pour un anniversaire
bonheur|Joie et sourire
dragon|Créature qui crache du feu
pirate|Il cherche un trésor sur un bateau
princesse|Elle vit dans un château
robot|Machine qui imite l'humain
château|Grande demeure de roi
sorcière|Elle prépare des potions
fantôme|Il fait peur la nuit
trésor|Coffre rempli d'or
chevalier|Il porte une armure
magicien|Il sort un lapin de son chapeau
ordinateur|On tape sur son clavier
téléphone|On l'utilise pour appeler
télévision|On regarde des programmes dessus`,
hard:`xylophone|Instrument à lames colorées
rhinocéros|Animal à corne sur le nez
hippopotame|Gros animal qui vit près des fleuves
kangourou|Il saute avec un petit dans sa poche
ornithorynque|Mammifère à bec de canard
salamandre|Amphibien noir et jaune
chrysalide|Étape avant le papillon
scarabée|Insecte des pharaons
libellule|Insecte aux longues ailes transparentes
scorpion|Il pique avec sa queue
caméléon|Il change de couleur
perroquet|Oiseau qui répète ce qu'on dit
crocodile|Reptile aux grandes dents
chrysanthème|Fleur du mois de novembre
jonquille|Fleur jaune du printemps
pamplemousse|Gros agrume
framboise|Petit fruit rouge en grappe
rhubarbe|Tige acide pour les tartes
artichaut|Légume dont on mange le fond
aubergine|Légume violet
mirabelle|Petite prune jaune
bouillabaisse|Soupe de poissons marseillaise
ratatouille|Plat de légumes du Sud
quincaillerie|Magasin d'outils et de clous
pharmacie|On y achète des médicaments
bibliothèque|On y emprunte des livres
labyrinthe|On s'y perd facilement
kaléidoscope|Tube de motifs colorés
hiéroglyphe|Écriture des pharaons
sarcophage|Cercueil de pierre antique
pyramide|Tombeau de pharaon
mausolée|Grand tombeau monumental
stalactite|Elle pend au plafond d'une grotte
tsunami|Raz-de-marée géant
ouragan|Tempête tropicale violente
avalanche|Masse de neige qui dévale
archipel|Groupe d'îles
péninsule|Terre entourée d'eau sauf d'un côté
équateur|Ligne imaginaire au milieu de la Terre
hémisphère|Moitié de la Terre
méridien|Ligne qui va d'un pôle à l'autre
tropique|Zone chaude du globe
geyser|Jet d'eau chaude qui jaillit du sol
iceberg|Énorme bloc de glace flottant
banquise|Glace des pôles
toundra|Plaine glacée du Grand Nord
métamorphose|Transformation complète
oxygène|On le respire
hypothèse|Supposition à vérifier
synonyme|Mot de même sens
onomatopée|Mot qui imite un bruit
oxymore|Figure de style qui associe des contraires
psychologue|Il étudie l'esprit humain
astronaute|Il voyage dans l'espace
alchimiste|Il cherchait à fabriquer de l'or
acrobatie|Numéro de cirque risqué
gymnastique|Sport de souplesse et d'agilité
équilibre|On le perd quand on tombe
extraordinaire|Hors du commun
catastrophe|Grand désastre
zeppelin|Ballon dirigeable
kayak|Petite embarcation à pagaie
sphinx|Monstre égyptien à tête humaine
phénix|Oiseau qui renaît de ses cendres
cyclope|Géant à un seul œil
centaure|Mi-homme mi-cheval
minotaure|Mi-homme mi-taureau
jockey|Cavalier de course
zigzag|Ligne brisée en forme de Z
yaourt|Dessert lacté
wagon|Il est tiré par une locomotive
fjord|Vallée glaciaire envahie par la mer
quartz|Minéral transparent
rythme|Cadence de la musique
mythe|Récit fabuleux
lynx|Félin aux oreilles à pinceaux
kiosque|Petite boutique de journaux
saxophone|Instrument à vent doré
trombone|Instrument à coulisse
clarinette|Instrument à vent à anche
violoncelle|Gros instrument à cordes frottées
harmonica|Petit instrument qu'on souffle
accordéon|Instrument à soufflet
orchestre|Groupe de musiciens
brouillard|Il réduit la visibilité
maquillage|On se l'applique sur le visage
exagération|Dire plus que la réalité`
};
const PDU_W={};
for(const k in PDU_RAW)PDU_W[k]=PDU_RAW[k].trim().split("\n").map(l=>{const i=l.indexOf("|");return[l.slice(0,i).trim().normalize("NFC"),l.slice(i+1).trim()]});

/* ───── utilitaires ───── */
let PDU=null;
const pduN=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase();
const pduSnd=n=>{try{SND.play(n)}catch{}};
const pduSfx=(f,d)=>{try{sfx(f,d)}catch{}};
const pduFx=n=>{try{confetti(innerWidth/2,230,n)}catch{}};
const pduMin=()=>{try{return PREF.anim==="min"||matchMedia("(prefers-reduced-motion:reduce)").matches}catch{return false}};
const pduLs=()=>{try{const v=JSON.parse(localStorage.getItem(PDU_KEY));return v&&typeof v==="object"?v:{}}catch{return{}}};
const pduStat=lv=>Object.assign({best:0,words:0,streak:0,played:0},pduLs()[lv]);
const pduSave=(lv,o)=>{try{const s=pduLs();s[lv]=Object.assign(pduStat(lv),o);localStorage.setItem(PDU_KEY,JSON.stringify(s))}catch{}};
function pduStop(){if(PDU)PDU.tm.forEach(clearTimeout);PDU=null;document.onkeydown=null}
const pduT=(f,ms)=>{const g=PDU;if(!g)return;g.tm.push(setTimeout(()=>{PDU===g&&f()},ms))};
function pduPick(lv){
  const list=PDU_W[lv],key=PDU_SEEN+lv;
  let seen;try{seen=JSON.parse(localStorage.getItem(key))}catch{seen=null}
  if(!Array.isArray(seen)||seen.length>=list.length-1)seen=[];
  let i;do{i=Math.floor(Math.random()*list.length)}while(seen.includes(i));
  seen.push(i);try{localStorage.setItem(key,JSON.stringify(seen))}catch{}
  return list[i];
}

/* ───── décor : plan, étoiles, crayon ───── */
const pduDoodles=()=>`<div class="pdu-dd" aria-hidden="true">
  <svg class="pdu-plane" viewBox="0 0 70 60"><path d="M4 26L64 4L44 56L31 36Z"/><path d="M31 36L64 4"/></svg>
  <i class="pdu-st s1">✦</i><i class="pdu-st s2">✦</i><i class="pdu-st s3">✧</i><i class="pdu-st s4">✦</i>
  <span class="pdu-pen">✏️</span></div>`;
const pduTop=(sub)=>`<div class="pdu-top"><button type="button" class="pdu-quit" id="pdu-quit">✕ Quitter</button>${sub?'<button type="button" class="pdu-quit" id="pdu-chg">↩ Niveau</button>':""}<span class="pdu-pill">🎈 Mentapendu${sub?" · <b>"+sub+"</b>":""}</span></div>`;
const pduShell=(inner,cls)=>`<div class="pdu${pduMin()?" pdu-min":""} ${cls||""}" id="pdu-root">${pduDoodles()}${inner}</div>`;

/* ───── bonhomme + potence + version « sauvé » avec ballons ───── */
const pduSvg=()=>`<svg class="pdu-svg" id="pdu-svg" viewBox="0 0 320 340" data-e="0" data-f="0" aria-hidden="true">
<defs><filter id="pduWob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3" result="n"><animate attributeName="seed" values="3;7;11;5" dur=".7s" calcMode="discrete" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></defs>
<g class="pdu-gal" filter="url(#pduWob)">
  <path class="pdu-ln" pathLength="1" style="--d:0s" d="M16 314Q70 308 140 314T304 311"/>
  <path class="pdu-ln" pathLength="1" style="--d:.25s" d="M56 313L52 40"/>
  <path class="pdu-ln" pathLength="1" style="--d:.5s" d="M46 46L206 44"/>
  <path class="pdu-ln" pathLength="1" style="--d:.75s" d="M52 98L102 47"/>
  <g class="pdu-stool"><path class="pdu-ln" pathLength="1" style="--d:.95s" d="M158 290L222 290M165 290L159 312M215 290L221 312"/></g>
</g>
<g class="pdu-sw" id="pdu-sw"><g class="pdu-kick" id="pdu-kick">
  <path class="pdu-rope" d="M190 45L190 80"/>
  <path class="pdu-rope" d="M190 80Q178 84 180 93Q190 101 200 93Q202 84 190 80"/>
  <path class="pdu-p" data-s="1" pathLength="1" d="M214 112a24 24 0 1 0-48 0a24 24 0 1 0 48 0"/>
  <path class="pdu-p" data-s="2" pathLength="1" d="M190 136Q193 178 190 220"/>
  <path class="pdu-p" data-s="3" pathLength="1" d="M190 154Q172 168 156 190"/>
  <path class="pdu-p" data-s="4" pathLength="1" d="M190 154Q208 168 224 190"/>
  <path class="pdu-p" data-s="5" pathLength="1" d="M190 220Q178 248 164 278"/>
  <path class="pdu-p" data-s="6" pathLength="1" d="M190 220Q202 248 216 278"/>
  <g class="pdu-face">
    <g class="pdu-fv f0"><circle cx="181" cy="108" r="2.8"/><circle cx="199" cy="108" r="2.8"/><path class="pdu-fs" d="M180 120Q190 129 200 120"/></g>
    <g class="pdu-fv f1"><circle cx="181" cy="109" r="2.8"/><circle cx="199" cy="109" r="2.8"/><path class="pdu-fs" d="M176 101L186 105M204 101L194 105M182 124Q190 118 198 124"/></g>
    <g class="pdu-fv f2"><circle cx="181" cy="108" r="5" fill="#fff" class="pdu-fs"/><circle cx="199" cy="108" r="5" fill="#fff" class="pdu-fs"/><circle cx="181" cy="109" r="1.8"/><circle cx="199" cy="109" r="1.8"/><ellipse cx="190" cy="124" rx="5" ry="7" class="pdu-fs"/></g>
    <g class="pdu-fv f3"><path class="pdu-fs" d="M176 103L186 113M186 103L176 113M194 103L204 113M204 103L194 113M181 122L199 122"/><path class="pdu-tongue" d="M193 122q0 10 6 9q4-2 0-9z"/></g>
  </g>
</g></g>
<g class="pdu-happy" id="pdu-happy">
  <g class="pdu-hj">
    <path class="pdu-hs" d="M260 214a20 20 0 1 0-40 0a20 20 0 1 0 40 0"/>
    <path class="pdu-hs" d="M240 234L240 272M240 244Q224 234 214 214M240 244Q256 234 266 214M240 272L226 312M240 272L254 312"/>
    <path class="pdu-hs" d="M231 209q3-4 6 0M243 209q3-4 6 0"/>
    <path class="pdu-hs" fill="#fff" d="M231 218Q240 229 249 218Z"/>
  </g>
  <g class="pdu-bl" style="--i:0"><path class="pdu-str" d="M266 214Q256 170 248 142"/><ellipse cx="248" cy="122" rx="17" ry="20" fill="#ff5d7a"/><ellipse cx="242" cy="114" rx="4" ry="6" fill="#fff" opacity=".5"/></g>
  <g class="pdu-bl" style="--i:1"><path class="pdu-str" d="M266 214Q272 170 274 136"/><ellipse cx="274" cy="116" rx="17" ry="20" fill="#ffd23f"/><ellipse cx="268" cy="108" rx="4" ry="6" fill="#fff" opacity=".5"/></g>
  <g class="pdu-bl" style="--i:2"><path class="pdu-str" d="M266 214Q286 176 296 150"/><ellipse cx="296" cy="132" rx="17" ry="20" fill="#4aa8ff"/><ellipse cx="290" cy="124" rx="4" ry="6" fill="#fff" opacity=".5"/></g>
</g>
</svg>`;

const pduHero=()=>`<svg class="pdu-hsv" viewBox="0 0 200 220" aria-hidden="true"><g class="pdu-hfig">
  <path class="pdu-str" d="M118 150Q104 110 92 78M118 150Q124 106 122 70M118 150Q140 112 152 86"/>
  <g class="pdu-hb"><ellipse cx="92" cy="58" rx="19" ry="22" fill="#ff5d7a"/><ellipse cx="122" cy="48" rx="19" ry="22" fill="#ffd23f"/><ellipse cx="152" cy="66" rx="19" ry="22" fill="#4aa8ff"/>
  <ellipse cx="86" cy="49" rx="4" ry="6" fill="#fff" opacity=".5"/><ellipse cx="116" cy="39" rx="4" ry="6" fill="#fff" opacity=".5"/><ellipse cx="146" cy="57" rx="4" ry="6" fill="#fff" opacity=".5"/></g>
  <path class="pdu-hs" d="M100 168a17 17 0 1 0-34 0a17 17 0 1 0 34 0"/>
  <path class="pdu-hs" d="M83 185L83 214M83 192Q96 190 118 150M83 192Q70 200 62 210M83 214L72 218M83 214L96 218"/>
  <path class="pdu-hs" d="M76 164q2-3 5 0M86 164q2-3 5 0M77 172Q83 179 90 172"/>
</g></svg>`;

/* ───── point d'entrée (appelé par launchGameNow) ───── */
function penduMode(){
  pduStop();
  PDU={tm:[],mode:"home",state:"",lv:"normal",score:0,streak:0,b0:0,best:0,newBest:false};
  $("#app").className="";
  document.onkeydown=pduKey;
  pduHome();
  try{typeof logPlay==="function"&&logPlay("pendu")}catch{}
  pduSnd("launch");
  window.scrollTo(0,0);
}

function pduQuit(){
  const g=PDU;
  if(g&&g.mode==="game"&&g.state==="play"&&(g.score>0||g.miss.length)&&!confirm("Quitter la partie en cours ?"))return;
  pduStop();menu();
}
function pduChange(){
  const g=PDU;
  if(g&&g.mode==="game"&&g.state==="play"&&(g.score>0||g.miss.length)&&!confirm("Changer de niveau ? Ta série en cours sera perdue."))return;
  pduHome();
}

/* ───── écran d'accueil : choix du niveau ───── */
function pduHome(){
  const g=PDU;if(!g)return;
  g.tm.forEach(clearTimeout);g.tm=[];g.mode="home";g.state="";
  const card=lv=>{
    const s=pduStat(lv),c=PDU_LV[lv];
    return `<button type="button" class="pdu-lv ${lv}" data-lv="${lv}"><span class="pdu-lvi">${c.ic}</span><b>${c.n}</b><span class="pdu-lvd">${c.d}</span>
      <em>🏆 Record ${s.best} · ${s.words} mot${s.words>1?"s":""} trouvé${s.words>1?"s":""}</em><span class="pdu-lvg">Jouer ▶</span></button>`;
  };
  $("#app").className="";
  $("#app").innerHTML=pduShell(`${pduTop("")}
    <div class="pdu-hero">
      <div class="pdu-ttl"><span>Le</span><b>PENDU</b><i class="pdu-und"></i></div>
      ${pduHero()}
      <p>Devine le mot lettre par lettre avant que le dessin soit terminé : <b>${PDU_LIVES} erreurs</b> et c’est perdu ! Enchaîne les mots pour faire grimper ton score.</p>
    </div>
    <div class="pdu-lvs">${card("normal")}${card("hard")}</div>
    <small class="pdu-help">Touches <kbd>1</kbd> et <kbd>2</kbd> pour choisir · puis joue avec ton clavier ou en touchant les lettres</small>`,"pdu-home");
  $("#pdu-quit").onclick=pduQuit;
  document.querySelectorAll(".pdu-lv").forEach(b=>b.onclick=()=>{pduSnd("on");pduStart(b.dataset.lv)});
  window.scrollTo(0,0);
}

/* ───── nouvelle série ───── */
function pduStart(lv){
  const g=PDU;if(!g)return;
  const st=pduStat(lv);
  Object.assign(g,{lv,score:0,streak:0,b0:st.best,best:st.best,newBest:false,mode:"game",found:0});
  pduBuild();pduNext();
}

function pduBuild(){
  const g=PDU,c=PDU_LV[g.lv];
  const kb=PDU_KB.map(r=>`<div class="pdu-kr">${[...r].map(k=>`<button type="button" class="pdu-k" data-k="${k}" aria-label="Lettre ${k}">${k}</button>`).join("")}</div>`).join("");
  $("#app").innerHTML=pduShell(`${pduTop(c.n)}
    <div class="pdu-hud">
      <div class="pdu-chip"><small>Score</small><b id="pdu-score">0</b></div>
      <div class="pdu-chip"><small>Série</small><b id="pdu-streak">0</b></div>
      <div class="pdu-chip"><small>Record</small><b id="pdu-best">${g.best}</b></div>
    </div>
    <div class="pdu-main">
      <div class="pdu-scene" id="pdu-scene"><div class="pdu-sun"></div><div id="pdu-sv"></div></div>
      <div class="pdu-play">
        <div class="pdu-lives" id="pdu-lives" aria-label="Erreurs restantes">${Array.from({length:PDU_LIVES},()=>'<i class="pdu-pip">♥</i>').join("")}</div>
        <div class="pdu-word" id="pdu-word"></div>
        <div class="pdu-miss" id="pdu-miss"></div>
        <div class="pdu-ctl"><button type="button" class="pdu-hint" id="pdu-hint">💡 Lettre offerte <small>−${c.hint} pts</small></button></div>
        <div class="pdu-kb" id="pdu-kb">${kb}</div>
        <div class="pdu-res" id="pdu-res" hidden></div>
      </div>
    </div>`,"pdu-game pdu-"+g.lv);
  $("#pdu-quit").onclick=pduQuit;
  $("#pdu-chg").onclick=pduChange;
  $("#pdu-hint").onclick=pduHint;
  $("#pdu-kb").onclick=e=>{const b=e.target.closest("[data-k]");b&&pduGuess(b.dataset.k)};
  window.scrollTo(0,0);
}

/* ───── nouveau mot ───── */
function pduNext(){
  const g=PDU;if(!g||g.mode!=="game")return;
  const[w,cl]=pduPick(g.lv);
  g.word=w;g.clue=cl;g.ch=[...w.toUpperCase()];g.nl=[...pduN(w)];
  g.hit=new Set;g.miss=[];g.lives=PDU_LIVES;g.hintLeft=1;g.hintsUsed=0;g.state="play";
  $("#pdu-scene").classList.remove("win","bad");
  $("#pdu-sv").innerHTML=pduSvg();
  const wd=$("#pdu-word");wd.className="pdu-word";
  wd.style.setProperty("--n",g.ch.length);
  wd.innerHTML=g.ch.map((c,i)=>`<span class="pdu-l" style="--i:${i}" data-i="${i}"><b class="pdu-c"></b></span>`).join("");
  document.querySelectorAll(".pdu-k").forEach(k=>k.className="pdu-k");
  $("#pdu-kb").hidden=false;$("#pdu-res").hidden=true;$("#pdu-miss").textContent="";
  pduLives();pduHud();pduHintBtn();
  const sv=$("#pdu-svg");sv.style.setProperty("--a","1.4deg");sv.style.setProperty("--sp","2.4s");
}

function pduHud(){
  const g=PDU;if(!g)return;
  const s=$("#pdu-score"),k=$("#pdu-streak"),b=$("#pdu-best");
  s&&(s.textContent=g.score);k&&(k.textContent=g.streak);b&&(b.textContent=g.best);
}
function pduLives(){
  const g=PDU,used=PDU_LIVES-g.lives;
  document.querySelectorAll(".pdu-pip").forEach((p,i)=>{
    const lost=i<used;
    if(lost&&!p.classList.contains("lost")){p.textContent="✗";p.classList.add("lost")}
    else if(!lost){p.textContent="♥";p.classList.remove("lost")}
  });
}
function pduHintBtn(){
  const g=PDU,b=$("#pdu-hint");if(!g||!b)return;
  const rest=[...new Set(g.nl)].filter(c=>!g.hit.has(c));
  b.disabled=g.state!=="play"||!g.hintLeft||rest.length<2;
}

/* ───── jouer une lettre ───── */
function pduGuess(ch){
  const g=PDU;
  if(!g||g.mode!=="game"||g.state!=="play"||g.hit.has(ch)||g.miss.includes(ch))return;
  const key=document.querySelector(`.pdu-k[data-k="${ch}"]`);
  if(g.nl.includes(ch)){
    g.hit.add(ch);
    let n=0;
    g.nl.forEach((c,i)=>{
      if(c!==ch)return;
      const l=document.querySelector(`.pdu-l[data-i="${i}"]`);
      if(l){l.querySelector(".pdu-c").textContent=g.ch[i];l.style.setProperty("--dl",n*90+"ms");l.classList.add("on")}
      n++;
    });
    key&&key.classList.add("ok");
    pduSfx(520+g.hit.size*18,.09);
    if(g.nl.every(c=>g.hit.has(c)))pduWin();
    else pduHintBtn();
  }else{
    g.miss.push(ch);g.lives--;
    key&&key.classList.add("ko");
    $("#pdu-miss").innerHTML=g.miss.map(m=>`<span>${m}</span>`).join("");
    pduLives();
    pduErr(PDU_LIVES-g.lives);
    pduSfx(190,.16);
    if(g.lives<=0)pduLose();
  }
}

function pduErr(e){
  const sv=$("#pdu-svg");if(!sv)return;
  sv.dataset.e=e;sv.dataset.f=e<=2?0:e<=4?1:e<=6?2:3;
  const p=sv.querySelector(`.pdu-p[data-s="${e}"]`);p&&p.classList.add("on");
  const amp=[1.4,2.4,3.2,4,5,6.2,7.5][Math.min(e,6)];
  sv.style.setProperty("--a",amp+"deg");sv.style.setProperty("--sp",(2.4-e*.22).toFixed(2)+"s");
  const kk=$("#pdu-kick");
  if(kk){kk.classList.remove("hit");void kk.getBoundingClientRect();kk.classList.add("hit")}
  const sc=$("#pdu-scene");
  sc.classList.remove("hurt");void sc.offsetWidth;sc.classList.add("hurt");
}

function pduFloat(txt,cls){
  const sc=$("#pdu-scene");if(!sc)return;
  const s=document.createElement("span");s.className="pdu-fp "+(cls||"");s.textContent=txt;
  sc.appendChild(s);setTimeout(()=>s.remove(),1500);
}

function pduHint(){
  const g=PDU;
  if(!g||g.state!=="play"||!g.hintLeft)return;
  const rest=[...new Set(g.nl)].filter(c=>!g.hit.has(c));
  if(rest.length<2)return;
  g.hintLeft=0;g.hintsUsed++;
  pduFloat("💡 −"+PDU_LV[g.lv].hint+" pts","hint");
  pduSnd("on");
  pduGuess(rest[Math.floor(Math.random()*rest.length)]);
  pduHintBtn();
}

/* ───── victoire ───── */
function pduWin(){
  const g=PDU,L=PDU_LV[g.lv];
  g.state="won";
  const pts=Math.max(10,L.base+g.lives*L.life+Math.min(g.streak,10)*L.stk-g.hintsUsed*L.hint);
  g.score+=pts;g.streak++;g.found++;
  if(g.score>g.best)g.best=g.score;
  if(g.score>g.b0&&g.score>0)g.newBest=true;
  const st=pduStat(g.lv);
  pduSave(g.lv,{best:Math.max(st.best,g.score),words:st.words+1,streak:Math.max(st.streak,g.streak)});
  pduHud();
  const sv=$("#pdu-svg"),sc=$("#pdu-scene");
  sv&&sv.classList.add("win");sc&&sc.classList.add("win");
  $("#pdu-word").classList.add("wave");
  pduFloat("+"+pts,"win");
  pduSfx(523,.1);pduT(()=>pduSfx(659,.1),110);pduT(()=>pduSfx(784,.16),220);
  pduFx(g.newBest?70:36);
  pduHintBtn();
  const lifeTxt=g.lives===PDU_LIVES?"Sans aucune erreur, bravo !":`Il te restait ${g.lives} vie${g.lives>1?"s":""}.`;
  pduT(()=>{
    if(PDU!==g||g.state!=="won")return;
    $("#pdu-kb").hidden=true;
    const r=$("#pdu-res");r.hidden=false;
    r.innerHTML=`<div class="pdu-resc win"><div class="pdu-rt">Bravo ! 🎉</div>
      <p class="pdu-rw">${esc(g.word.toUpperCase())}</p>
      <small>${esc(g.clue)}</small>
      <div class="pdu-fin"><span>+${pts} pts</span><span>Série : ${g.streak}</span></div>
      <small>${lifeTxt}${g.newBest?" 🏆 Nouveau record !":""}</small>
      <button type="button" class="pdu-go" id="pdu-next">Mot suivant ▶</button></div>`;
    $("#pdu-next").onclick=()=>{if(PDU!==g||g.state!=="won")return;pduSnd("tick");pduNext()};
    $("#pdu-next").focus();
  },1150);
}

/* ───── défaite ───── */
function pduLose(){
  const g=PDU;
  g.state="lost";
  const sv=$("#pdu-svg"),sc=$("#pdu-scene");
  sv&&sv.classList.add("lose");sc&&sc.classList.add("bad");
  g.nl.forEach((c,i)=>{
    if(g.hit.has(c))return;
    const l=document.querySelector(`.pdu-l[data-i="${i}"]`);
    if(l){l.querySelector(".pdu-c").textContent=g.ch[i];l.classList.add("on","miss")}
  });
  const st=pduStat(g.lv);pduSave(g.lv,{played:st.played+1});
  pduSnd("lose");
  pduHintBtn();
  pduT(()=>{
    if(PDU!==g||g.state!=="lost")return;
    $("#pdu-kb").hidden=true;
    const r=$("#pdu-res");r.hidden=false;
    r.innerHTML=`<div class="pdu-resc lose"><div class="pdu-rt">Pendu ! 💀</div>
      <p>Le mot était <b class="pdu-rw">${esc(g.word.toUpperCase())}</b></p>
      <div class="pdu-fin"><span>Score : ${g.score}</span><span>Mots : ${g.found}</span></div>
      <small>${g.newBest?"🏆 Nouveau record !":"Record du niveau : "+g.best}</small>
      <div class="pdu-rb"><button type="button" class="pdu-go" id="pdu-again">🔁 Rejouer</button>
      <button type="button" class="pdu-alt" id="pdu-lv2">Changer de niveau</button>
      <button type="button" class="pdu-alt" id="pdu-menu2">← Retour aux jeux</button></div></div>`;
    $("#pdu-again").onclick=()=>pduStart(g.lv);
    $("#pdu-lv2").onclick=pduHome;
    $("#pdu-menu2").onclick=pduQuit;
    $("#pdu-again").focus();
    if(g.newBest)pduFx(70);
  },1500);
}

/* ───── clavier physique ───── */
function pduKey(e){
  const g=PDU;if(!g||e.ctrlKey||e.metaKey||e.altKey)return;
  if(g.mode==="home"){
    if(e.key==="1")pduStart("normal");else if(e.key==="2")pduStart("hard");
    return;
  }
  if(g.state!=="play"){
    if(e.key==="Enter"||e.key===" "){
      const b=$("#pdu-next")||$("#pdu-again");
      if(b){e.preventDefault();b.click()}
    }
    return;
  }
  if(e.key&&e.key.length===1){
    const c=pduN(e.key);
    if(/^[A-Z]$/.test(c))pduGuess(c);
  }
}
