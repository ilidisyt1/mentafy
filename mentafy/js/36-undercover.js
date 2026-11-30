/* Mentafy — Undercover (uc*) · 3 à 8 joueurs
   Tout le monde a le même mot, sauf UN imposteur. On écrit un mot proche du sien, un par un (8 s chacun).
   Manche 1 : mots -> vote « suspect » (personne n'est éliminé).
   Manche 2+ : mots -> chat 30 s -> vote d'élimination. L'imposteur éliminé = les innocents gagnent ;
   s'il reste 2 joueurs, l'imposteur gagne.
   Chargé APRÈS 35-mentalife.js et AVANT 31-init-demarrage.js.
   Réglages rapides : objet UC juste en dessous (durées, valeurs par défaut). L'hôte choisit l'aide de l'imposteur et la difficulté des mots dans la salle d'attente. */
(function(){
"use strict";

/* ───────────── Réglages ───────────── */
const UC={
  min:3,max:8,
  speak:8000,      // temps pour écrire son mot
  reveal:11000,    // carte de rôle au départ
  vote1:25000,     // vote « suspect » (manche 1, sans élimination)
  vote2:25000,     // vote d'élimination
  chat:30000,      // débat avant le vote d'élimination
  res1:6500,res2:9500,
  maxRounds:9,     // sécurité anti-partie infinie
  grace:1500,      // tolérance réseau sur le chrono de saisie
  help:"none",     // aide de l'imposteur (réglable par l'hôte dans la salle) : "none" = aucun mot · "hint" = un indice vague · "near" = un mot voisin
  pool:"all"       // mots (réglable par l'hôte) : "all" = tous · "easy" = classiques · "hard" = difficiles (marques, personnalités…)
};

/* Mots CLASSIQUES : [mot des innocents, mot voisin, indice vague]. Le mot voisin ne sert qu'en mode « Mot voisin », l'indice qu'en mode « Indice ». */
const UCW=[["Chat","Tigre","Un animal"],["Chien","Loup","Un animal"],["Pizza","Tarte","Se mange, souvent chaud"],["Café","Thé","Une boisson"],["Plage","Piscine","Un lieu de vacances"],["Guitare","Violon","Un instrument de musique"],["Football","Rugby","Un sport"],["Avion","Hélicoptère","Un moyen de transport"],["Voiture","Moto","Un moyen de transport"],["Pomme","Poire","Un fruit"],["Lune","Soleil","Dans le ciel"],["Cinéma","Théâtre","Un lieu de sortie"],["Piano","Orgue","Un instrument de musique"],["Montagne","Colline","Un paysage"],["Pluie","Neige","Un phénomène météo"],["Livre","Magazine","Se lit"],["Roi","Empereur","Un titre de pouvoir"],["Vampire","Zombie","Une créature de fiction"],["Dragon","Dinosaure","Une créature, réelle ou imaginaire"],["Pirate","Corsaire","Un personnage d’aventure"],["Fraise","Framboise","Un fruit"],["Chocolat","Caramel","Une gourmandise"],["Lunettes","Jumelles","Un accessoire"],["Montre","Horloge","Un objet du quotidien"],["Valise","Cartable","Un objet de voyage"],["Train","Métro","Un moyen de transport"],["Bateau","Sous-marin","Un moyen de transport"],["Ordinateur","Tablette","Un appareil électronique"],["Bonbon","Chewing-gum","Une friandise"],["Glace","Sorbet","Un dessert"],["Hamburger","Sandwich","Un repas rapide"],["Frites","Chips","Un accompagnement"],["Poulet","Dinde","Se retrouve dans l’assiette"],["Requin","Dauphin","Un animal marin"],["Aigle","Faucon","Un animal qui vole"],["Lion","Panthère","Un animal sauvage"],["Cheval","Âne","Un animal de ferme ou de sport"],["Abeille","Guêpe","Un insecte"],["Rose","Tulipe","Une fleur"],["Forêt","Jungle","Un milieu naturel"],["Désert","Savane","Un milieu naturel"],["Lac","Étang","Un plan d’eau"],["Rivière","Fleuve","Un cours d’eau"],["Château","Palais","Un grand bâtiment"],["Église","Mosquée","Un bâtiment"],["Médecin","Dentiste","Un métier de la santé"],["Pompier","Policier","Un métier de terrain"],["Professeur","Directeur","Un métier avec du public"],["Boulanger","Pâtissier","Un métier de bouche"],["Cuisinier","Serveur","Un métier de bouche"],["Magicien","Sorcier","Un personnage de fiction"],["Princesse","Reine","Un personnage de conte"],["Fantôme","Squelette","Une créature qui fait peur"],["Épée","Couteau","Un objet tranchant"],["Casque","Chapeau","Un vêtement ou accessoire"],["Écharpe","Cravate","Un vêtement ou accessoire"],["Pantalon","Short","Un vêtement"],["Chaussette","Gant","Un vêtement"],["Baskets","Bottes","Un vêtement ou accessoire"],["Canapé","Fauteuil","Un meuble"],["Lit","Hamac","Un meuble"],["Fenêtre","Porte","Un élément de la maison"],["Miroir","Vitre","Un objet de la maison"],["Bougie","Lampe","Un objet qui éclaire"],["Stylo","Crayon","Un objet de bureau"],["Marteau","Tournevis","Un outil"],["Vélo","Trottinette","Un engin à roues"],["Skateboard","Roller","Un engin à roues"],["Tennis","Badminton","Un sport"],["Natation","Plongée","Un sport"],["Ski","Snowboard","Un sport d’hiver"],["Boxe","Judo","Un sport de combat"],["Échecs","Dames","Un jeu"],["Poker","Belote","Un jeu de cartes"],["Chanteur","Rappeur","Un artiste"],["Concert","Festival","Un événement"],["Cirque","Zoo","Un lieu de spectacle ou de loisir"],["Parc","Jardin","Un espace extérieur"],["Hôtel","Auberge","Un lieu où dormir"],["Camping","Randonnée","Une activité de vacances"],["Mariage","Anniversaire","Une fête"],["Noël","Pâques","Une fête"],["Gâteau","Crêpe","Un dessert"],["Miel","Confiture","Un produit sucré"],["Riz","Pâtes","Un féculent"],["Soupe","Salade","Un plat"],["Jus","Soda","Une boisson"],["Bière","Vin","Une boisson"],["Banane","Mangue","Un fruit"],["Citron","Orange","Un fruit"],["Carotte","Radis","Un légume"],["Tomate","Poivron","Un fruit ou un légume"],["Champignon","Truffe","Un ingrédient de cuisine"],["Sushi","Kebab","Un plat du monde"],["Téléphone","Talkie-walkie","Sert à communiquer"],["Cinéma","Opéra","Un lieu de sortie"],["Savon","Shampoing","Sert à la toilette"],["Brosse","Peigne","Un objet de toilette"],["Piscine","Jacuzzi","Un lieu de loisir"],["Tempête","Ouragan","Un phénomène météo"],["Volcan","Geyser","Un phénomène naturel"],["Satellite","Fusée","Dans l’espace"],["Robot","Cyborg","Une machine"],["Détective","Espion","Un métier ou un personnage de fiction"]];

/* Mots DIFFICILES (marques, personnalités, lieux, œuvres…) : même format [mot, mot voisin, indice]. */
const UCH=[["Nike","Adidas","Une marque · sport et mode"],["Apple","Samsung","Une marque · high-tech"],["Coca-Cola","Pepsi","Une marque · boisson"],["McDonald's","Burger King","Une marque · restauration"],["Netflix","Disney+","Une marque · divertissement en ligne"],["Ikea","Conforama","Une marque · maison"],["Zara","H&M","Une marque · mode"],["Ferrari","Lamborghini","Une marque · automobile"],["Lacoste","Ralph Lauren","Une marque · mode"],["Spotify","Deezer","Une marque · numérique"],["Google","Bing","Une marque · internet"],["Amazon","Alibaba","Une marque · commerce"],["Tesla","Renault","Une marque · automobile"],["Red Bull","Monster","Une marque · boisson"],["Nutella","Speculoos","Une marque · gourmandise"],["Carrefour","Leclerc","Une marque · grande distribution"],["Uber","Bolt","Une marque · application"],["Rolex","Cartier","Une marque · luxe"],["Louis Vuitton","Gucci","Une marque · luxe"],["PlayStation","Xbox","Une marque · jeu vidéo"],["Lego","Playmobil","Une marque · jouet"],["YouTube","Twitch","Une marque · vidéo en ligne"],["Instagram","Snapchat","Une marque · réseau social"],["Starbucks","Nespresso","Une marque · café"],["KitKat","Twix","Une marque · confiserie"],["Haribo","Carambar","Une marque · friandise"],["Doliprane","Aspirine","Un produit · pharmacie"],["Napoléon","Charlemagne","Une personnalité · histoire de France"],["Einstein","Newton","Une personnalité · science"],["Mozart","Beethoven","Une personnalité · musique classique"],["Picasso","Dalí","Une personnalité · peinture"],["Messi","Ronaldo","Une personnalité · sport"],["Mbappé","Neymar","Une personnalité · football"],["Beyoncé","Rihanna","Une personnalité · musique"],["Elon Musk","Jeff Bezos","Une personnalité · business"],["Michael Jackson","Prince","Une personnalité · musique"],["Cléopâtre","Néfertiti","Une personnalité · Antiquité"],["Léonard de Vinci","Michel-Ange","Une personnalité · art"],["Molière","Shakespeare","Une personnalité · théâtre"],["Victor Hugo","Balzac","Une personnalité · littérature"],["Jules César","Alexandre le Grand","Une personnalité · conquêtes"],["Gandhi","Mandela","Une personnalité · engagement politique"],["Marie Curie","Louis Pasteur","Une personnalité · recherche"],["Federer","Nadal","Une personnalité · sport"],["Harry Potter","Percy Jackson","Un personnage · fantastique"],["Sherlock Holmes","Hercule Poirot","Un personnage · enquête"],["Batman","Iron Man","Un personnage · super-héros"],["Mario","Sonic","Un personnage · jeu vidéo"],["Dracula","Frankenstein","Un personnage · horreur"],["Zeus","Odin","Un personnage · mythologie"],["Astérix","Tintin","Un personnage · bande dessinée"],["Nostalgie","Mélancolie","Un sentiment"],["Mirage","Hallucination","Une perception trompeuse"],["Boussole","GPS","Un outil · orientation"],["Sablier","Chronomètre","Un objet · temps"],["Phare","Lanterne","Un objet · lumière"],["Ancre","Bouée","Un objet · mer"],["Parachute","Deltaplane","Un équipement · air"],["Catapulte","Arbalète","Une arme · Moyen Âge"],["Trampoline","Balançoire","Un équipement · loisir"],["Origami","Puzzle","Une activité · manuelle"],["Aquarium","Terrarium","Un objet · vivant"],["Igloo","Tipi","Un habitat · traditionnel"],["Cactus","Bonsaï","Une plante"],["Aurore boréale","Arc-en-ciel","Un phénomène · lumière"],["Sirène","Licorne","Une créature · légende"],["Atlantide","Eldorado","Un lieu · légende"],["Pyramide","Sphinx","Un monument · Antiquité"],["Démocratie","Monarchie","Un régime · politique"],["Inflation","Récession","Un terme · économie"],["Vaccin","Antibiotique","Un terme · médecine"],["Tour Eiffel","Big Ben","Un monument · capitale"],["Colisée","Parthénon","Un monument · Antiquité"],["Versailles","Louvre","Un lieu · France"],["Venise","Amsterdam","Une ville · Europe"],["Sahara","Gobi","Un lieu · extrême"],["Everest","Mont Blanc","Un sommet"],["Tokyo","Séoul","Une ville · Asie"],["Las Vegas","Monaco","Une ville · célèbre"],["Hollywood","Bollywood","Un lieu · cinéma"],["Ramen","Pho","Un plat · Asie"],["Tiramisu","Panna cotta","Un dessert · Italie"],["Croissant","Brioche","Un aliment · petit-déjeuner"],["Fondue","Raclette","Un plat · convivial"],["Guacamole","Houmous","Une préparation · à tremper"],["Paella","Risotto","Un plat · cuisine du monde"],["Churros","Beignet","Une gourmandise"],["Wasabi","Moutarde","Un condiment · piquant"],["Oscar","César","Une récompense · cinéma"],["Minecraft","Roblox","Un jeu · vidéo"],["Fortnite","Call of Duty","Un jeu · tir"],["Game of Thrones","Le Seigneur des anneaux","Une œuvre · fantasy"],["Breaking Bad","Peaky Blinders","Une œuvre · série"],["Star Wars","Star Trek","Une œuvre · science-fiction"],["Naruto","Dragon Ball","Une œuvre · manga"],["Pokémon","Digimon","Une œuvre · jeunesse"],["Bitcoin","Ethereum","Un terme · finance numérique"],["Wi-Fi","Bluetooth","Une technologie · sans fil"],["Photoshop","Canva","Un logiciel · image"],["Wikipédia","Reddit","Un site · internet"],["ChatGPT","Siri","Un assistant · IA"]];

/* ───────────── Utilitaires ───────────── */
const nz=s=>String(s==null?"":s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const ucAlive=u=>((u&&u.pl)||[]).filter(id=>!(u.dead&&u.dead[id]));
const ucWordOf=(u,id)=>id===u.imp?(u.wi||""):(u.wd||"");
const ucSig=u=>u?[u.st,u.r,u.i|0,u.n|0].join("|"):"";

/* ───────────── Logique de partie (fonctions pures sur la room « c ») ───────────── */
let lastWord="";
const HELP=["none","hint","near"],POOL=["all","easy","hard"];
function ucCfg(c){const x=(c&&c.ucc)||{};return{help:HELP.includes(x.help)?x.help:UC.help,pool:POOL.includes(x.pool)?x.pool:UC.pool}}
function ucNew(ids,t,cfg){
  const g=ucCfg({ucc:cfg}),list=g.pool==="easy"?UCW:g.pool==="hard"?UCH:UCW.concat(UCH);
  let pr;do{pr=rnd(list)}while(pr[0]===lastWord&&list.length>1);
  lastWord=pr[0];
  const sw=g.help==="near"&&Math.random()<.5;
  const u={gid:Math.random().toString(36).slice(2,8),pl:ids.slice(),imp:rnd(ids),
    wd:sw?pr[1]:pr[0],wi:g.help==="near"?(sw?pr[0]:pr[1]):"",r:1,st:"reveal",i:0,t0:t,dl:t+UC.reveal,n:0,hm:g.help};
  if(g.help==="hint"&&pr[2])u.hi=pr[2];
  return u;
}
function ucOrder(u){
  const o=shuffle(ucAlive(u));
  if(!u.wi&&o.length>1&&o[0]===u.imp){const j=1+Math.floor(Math.random()*(o.length-1));[o[0],o[j]]=[o[j],o[0]]}
  return o;
}
function ucBeginWords(u,t){u.st="words";u.ord=ucOrder(u);u.i=0;u.t0=t;u.dl=t+UC.speak;delete u.v;delete u.res;u.n=(u.n|0)+1}
function ucBeginVote(u,k,t){u.st="vote";u.vk=k;delete u.v;delete u.res;u.t0=t;u.dl=t+(k===1?UC.vote1:UC.vote2);u.n=(u.n|0)+1}
function ucBeginChat(u,t){u.st="chat";u.t0=t;u.dl=t+UC.chat;u.n=(u.n|0)+1}
function ucNext(u,t){
  u.i=(u.i|0)+1;
  if(u.i>=(u.ord||[]).length){u.r===1?ucBeginVote(u,1,t):ucBeginChat(u,t)}
  else{u.t0=t;u.dl=t+UC.speak;u.n=(u.n|0)+1}
}
function ucEnd(c,u,win,why){u.st="end";u.win=win;u.why=why;u.n=(u.n|0)+1;c.phase="end"}

/* Vérifie le mot écrit. Renvoie "" si OK, sinon le message d'erreur. */
function ucCheck(u,id,raw){
  const w=String(raw==null?"":raw).trim();
  if(!w)return"Écris un mot.";
  if(/\s/.test(w))return"Un seul mot, sans espace.";
  if(w.length>20)return"20 lettres maximum.";
  if(!/^[\p{L}\p{N}'’-]+$/u.test(w))return"Lettres uniquement.";
  const n=nz(w);if(!n)return"Lettres uniquement.";
  const own=nz(ucWordOf(u,id));
  if(own&&n===own)return"Tu ne peux pas écrire ton propre mot !";
  if(String(ucWordOf(u,id)).split(/[\s'’-]+/).map(nz).filter(x=>x.length>=3).includes(n))return"Tu ne peux pas écrire ton propre mot !";
  if(Object.values(u.cl||{}).some(x=>x!=="-"&&nz(x)===n))return"Ce mot a déjà été dit.";
  return"";
}
function ucSubmit(c,id,raw,t){
  const u=c.uc;
  if(!u||c.phase!=="play"||u.st!=="words"||(u.ord||[])[u.i|0]!==id||t>u.dl+UC.grace||ucCheck(u,id,raw))return false;
  u.cl=u.cl||{};u.cl[u.r+"_"+id]=String(raw).trim();
  ucNext(u,t);return true;
}
function ucVote(c,id,tg){
  const u=c.uc;
  if(!u||c.phase!=="play"||u.st!=="vote")return false;
  const al=ucAlive(u);
  if(id===tg||!al.includes(id)||!al.includes(tg))return false;
  u.v=u.v||{};u.v[id]=tg;return true;
}
function ucResolve(u,t){
  const al=ucAlive(u),tally={};
  Object.entries(u.v||{}).forEach(([a,b])=>{if(a!==b&&al.includes(a)&&al.includes(b))tally[b]=(tally[b]||0)+1});
  const mx=Math.max(0,...Object.values(tally)),top=mx?Object.keys(tally).filter(k=>tally[k]===mx):[];
  const res={k:u.vk,t:tally,top,out:"",tie:top.length>1};
  if(u.vk===2&&top.length){res.out=rnd(top);u.dead=u.dead||{};u.dead[res.out]=u.r}
  u.res=res;u.st="result";u.t0=t;u.dl=t+(u.vk===1?UC.res1:UC.res2);u.n=(u.n|0)+1;
}
function ucAfterResult(c,u,t){
  if(u.vk===1){u.r=2;ucBeginWords(u,t);return}
  const out=u.res&&u.res.out,al=ucAlive(u);
  if(out&&out===u.imp)return ucEnd(c,u,"civ","L’imposteur a été démasqué !");
  if(al.length<=2)return ucEnd(c,u,"imp","Il ne reste que deux joueurs : l’imposteur s’en sort !");
  if(u.r>=UC.maxRounds)return ucEnd(c,u,"imp","Le groupe n’a pas trouvé l’imposteur à temps.");
  u.r++;ucBeginWords(u,t);
}

/* Que doit-il se passer maintenant ? "" = rien. Utilisé par l'hôte (chrono) et dans les transactions. */
function ucDue(c,t){
  const u=c&&c.uc;if(!u||c.phase!=="play"||u.st==="end")return"";
  const P=c.players||{},ok=id=>P[id]&&!P[id].gone,al=ucAlive(u);
  if(!P[u.imp]||P[u.imp].left||al.filter(id=>P[id]&&!P[id].left).length<2)return"abort";
  switch(u.st){
    case"reveal":case"chat":case"result":return t>=u.dl?"go":"";
    case"words":{const cur=(u.ord||[])[u.i|0];return(!cur||!ok(cur)||t>=u.dl)?"skip":""}
    case"vote":{
      if(t>=u.dl)return"go";
      const vs=al.filter(ok);
      return vs.length&&vs.every(id=>u.v&&u.v[id]&&al.includes(u.v[id]))?"go":"";
    }
  }
  return"";
}
function ucAdvance(c,t){
  const a=ucDue(c,t);if(!a)return false;
  const u=c.uc;
  if(a==="abort"){
    const ip=(c.players||{})[u.imp];
    ucEnd(c,u,ip&&!ip.left?"imp":"civ",ip&&!ip.left?"Trop de joueurs ont quitté la partie.":"L’imposteur a quitté la partie.");
    return true;
  }
  switch(u.st){
    case"reveal":u.r=1;ucBeginWords(u,t);break;
    case"words":{u.cl=u.cl||{};const k=u.r+"_"+(u.ord||[])[u.i|0];if(u.cl[k]===undefined)u.cl[k]="-";ucNext(u,t);break}
    case"vote":ucResolve(u,t);break;
    case"chat":ucBeginVote(u,2,t);break;
    case"result":ucAfterResult(c,u,t);break;
  }
  return true;
}

/* ───────────── Branchements sur le reste du site ───────────── */
if(typeof GAMES!=="undefined"&&!GAMES.undercover)GAMES.undercover={name:"Undercover",ic:"🎭",min:UC.min,max:UC.max,d:"3 à 8 joueurs · un mot pour tous, sauf un imposteur : écris un mot proche, démasque-le"};
if(typeof GM!=="undefined"&&!GM.undercover)GM.undercover={tag:"Social",cats:"multi",pl:"3–8 joueurs",time:"10–20 min",art:["🎭","🕶️","🗳️"],tl:"Un mot pour tous… sauf un imposteur",desc:"Tout le monde reçoit le même mot, sauf l’imposteur. À tour de rôle, écris un mot proche du tien en 8 secondes. Votez pour un suspect, débattez dans le chat, puis éliminez celui que vous croyez coupable. Démasque l’imposteur… ou fonds-toi dans la masse !",feat:["⏱️ 8 s par mot","🗳️ Votes","💬 Débat en chat"]};
if(typeof LOBTIPS!=="undefined")LOBTIPS.undercover=["Écris un mot proche du tien : trop précis aide l’imposteur, trop vague te rend suspect.","Impossible de répéter un mot déjà dit ni d’écrire ton propre mot.","Manche 1 : le vote ne tue personne, il sert à repérer les suspects.","À partir de la manche 2, le chat s’ouvre 30 s avant chaque vote d’élimination.","Imposteur : écoute les autres, tu n’as pas de mot (ou seulement un indice) !"];
if(typeof CHAT_GAMES!=="undefined"&&!CHAT_GAMES.includes("undercover"))CHAT_GAMES.push("undercover");
if(typeof REJOIN!=="undefined"&&!REJOIN.includes("undercover"))REJOIN.push("undercover");   // reconnexion possible en pleine partie

/* Lancement de la partie (remplace le démarrage générique pour ce jeu uniquement) */
const _start=act.start;
act.start=function(){
  if(!(R&&R.game==="undercover"))return _start.apply(this,arguments);
  return tx(c=>{
    if(c.game!=="undercover"||c.phase!=="lobby"||hostId(c)!==myId)return;
    const ids=order(c).filter(k=>!c.players[k].gone);
    if(ids.length<UC.min||ids.length>UC.max)return;
    for(const k of Object.keys(c.players))c.players[k].gone&&delete c.players[k];
    c.uc=ucNew(ids,now(),c.ucc);c.phase="play";return c;
  });
};
/* « Rejouer » : on efface l'état Undercover */
const _reset=resetRoom;
resetRoom=function(c){const r=_reset.apply(this,arguments);delete c.uc;return r};

/* Chat : fermé sauf pendant le débat (lu par 17-chat.js) */
const spec=()=>typeof SPEC!=="undefined"&&!!SPEC;
const pn=id=>(R&&R.players&&R.players[id])||{name:"?",color:"#8b5cf6"};
const isP=u=>!spec()&&!!u&&(u.pl||[]).includes(myId);
const meAlive=u=>isP(u)&&ucAlive(u).includes(myId);
window.ucChatLocked=function(){
  const u=R&&R.game==="undercover"&&R.uc;
  if(!u||R.phase!=="play")return false;
  if(!isP(u)||!meAlive(u))return true;
  return u.st!=="chat";
};
window.ucLockMsg=function(){
  const u=R&&R.uc;
  if(spec()||!isP(u))return"👀 Spectateur : lecture seule.";
  if(!meAlive(u))return"👻 Tu es éliminé : lecture seule.";
  return"🤫 Chat fermé : il s’ouvre 30 s après les mots, avant chaque vote d’élimination.";
};

/* Rendu : on prend la main dès que la partie est lancée (le salon d'attente reste celui du site) */
const _render=renderRoom;
renderRoom=function(){
  if(R&&R.game==="undercover"&&R.phase!=="lobby")return ucRender();
  const r=_render.apply(this,arguments);
  if(R&&R.game==="undercover"&&R.phase==="lobby")try{ucLobbyCfg()}catch(e){}
  return r;
};

/* Réglages de la salle d'attente (l'hôte choisit, les autres voient) */
const UC_OPTS={
  help:{t:"🕶️ Aide de l’imposteur",o:[["none","🚫 Aucune","L’imposteur n’a aucun mot : il doit tout deviner."],["hint","💡 Un indice","L’imposteur reçoit un indice vague (une catégorie), jamais le mot."],["near","🔀 Mot voisin","L’imposteur reçoit un mot proche de celui des autres."]]},
  pool:{t:"📚 Mots",o:[["all","🎲 Tous","Mots classiques et difficiles mélangés."],["easy","🙂 Classiques","Animaux, objets, nourriture, métiers…"],["hard","🧠 Difficiles","Marques, personnalités, lieux, œuvres, termes…"]]}
};
function ucCfgHTML(){
  const cf=ucCfg(R),host=!spec()&&hostId(R)===myId;
  return`<div class="card uc-cfg"><label>🎭 RÉGLAGES UNDERCOVER</label>${Object.keys(UC_OPTS).map(k=>{
    const D=UC_OPTS[k],cur=cf[k],ds=(D.o.find(x=>x[0]===cur)||D.o[0])[2];
    return`<div class="uc-cfg-g"><b>${D.t}</b><div class="uc-opts">${D.o.map(x=>`<button type="button" class="uc-opt${x[0]===cur?" on":""}" data-k="${k}" data-v="${x[0]}"${host?"":" disabled"}>${x[1]}</button>`).join("")}</div><small>${ds}</small></div>`}).join("")}<small class="mute">${host?"Tu es l’hôte : tu choisis les réglages.":"Seul l’hôte peut modifier ces réglages."}</small></div>`;
}
function ucLobbyCfg(){
  const g=document.querySelector(".lobby-grid"),a=g&&g.querySelector(".lg-a");
  if(!g||!a||g.querySelector(".lg-b"))return;
  const sec=document.createElement("section");sec.className="lg-col lg-b";sec.innerHTML=ucCfgHTML();
  a.after(sec);g.classList.add("has-cfg");
  sec.onclick=e=>{
    const b=e.target.closest(".uc-opt");if(!b||b.disabled||!roomRef||hostId(R)!==myId)return;
    roomRef.child("ucc/"+b.dataset.k).set(b.dataset.v).catch(()=>{try{flash("Réglage refusé : vérifie les règles Firebase (ucc)")}catch{}});
  };
}

/* ───────────── Interface ───────────── */
let ucCode="",ucGid="",ucHK="",ucSeen=new Set,ucPeek=true,ucLockPrev=false,ucFx="",ucBusy=false;
const fx=(f,d)=>{try{typeof sfx==="function"&&sfx(f,d)}catch{}};
const conf=(x,y,n)=>{try{typeof confetti==="function"&&confetti(x,y,n)}catch{}};

function ucRender(){
  const u=R.uc,root=document.getElementById("uc-root");
  if(!u){
    $("#app").className="room-wide";
    $("#app").innerHTML=`${typeof logo!=="undefined"?logo:""}<div class="card center"><b>Cette partie n’est pas compatible.</b><small class="mute">Recharge la page ou quitte la room.</small><button class="sec" id="leave">Quitter</button></div>`;
    $("#leave").onclick=quit;return;
  }
  if(!root||ucCode!==code||ucGid!==u.gid)ucBuild(u);
  ucUpdate();
}

function ucBuild(u){
  const ci=$("#chat-input");ci&&(chatDraft=ci.value.slice(0,300));
  ucCode=code;ucHK="";
  if(ucGid!==u.gid){ucGid=u.gid;ucSeen=new Set(Object.keys(u.cl||{}));ucFx="";ucPeek=true}
  const G=GAMES.undercover,owner=isOwner(),others=order(R).some(id=>id!==myId&&!R.players[id].bot&&!R.players[id].gone);
  $("#app").className="room-wide";
  $("#app").innerHTML=`${typeof logo!=="undefined"?logo:""}<div class="card"><div class="top"><div><label>${G.ic} ${G.name} · code de la room</label><div class="code">${esc(code.toUpperCase())}</div></div><div class="row" style="gap:8px">${owner&&others?'<button class="sec" id="kickbtn" title="Expulser un joueur">🥾 Expulser</button>':""}<button class="sec" id="leave">Quitter</button></div></div></div>
<div class="game-with-chat uc-gwc"><aside>${chatHTML()}</aside><main class="game-column"><div class="uc" id="uc-root"><div id="uc-hd"></div><div class="uc-stage" id="uc-stage"></div><div id="uc-seats"></div></div></main></div>`;
  $("#leave").onclick=quit;
  const kb=$("#kickbtn");kb&&(kb.onclick=kickMenu);
  $("#uc-hd").onclick=e=>{
    const b=e.target.closest("#uc-mine");if(!b)return;
    ucPeek=!ucPeek;b.classList.toggle("show",ucPeek);const i=b.querySelector("i");i&&(i.textContent=ucPeek?"🙈":"👁️");
  };
  $("#uc-stage").onclick=e=>{
    const v=e.target.closest("[data-v]");if(v&&!v.disabled)return ucCastVote(v.dataset.v);
    const ag=e.target.closest("#again");if(ag){ag.disabled=true;act.again()}
  };
  chatBind();
  ucLockPrev=window.ucChatLocked();
}

function ucUpdate(){
  const u=R.uc,t=now(),hk=ucSig(u)+"|"+(isP(u)?(meAlive(u)?"a":"d"):"s");
  if(hk!==ucHK){
    ucHK=hk;
    $("#uc-hd").innerHTML=headHTML(u,t);
    $("#uc-stage").innerHTML=stageHTML(u,t);
    bindStage(u);stageFx(u);
  }else ucLive(u);
  $("#uc-seats").innerHTML=seatsHTML(u);
  Object.keys(u.cl||{}).forEach(k=>ucSeen.add(k));
  const lk=window.ucChatLocked();
  if(lk!==ucLockPrev){ucLockPrev=lk;chatRepaint(false)}else chatRefresh();
}

/* Mises à jour légères (sans rejouer les animations) */
function ucLive(u){
  if(u.st!=="vote")return;
  const mv=u.v&&u.v[myId];
  document.querySelectorAll(".uc-vb").forEach(b=>b.classList.toggle("on",b.dataset.v===mv));
  const m=$("#uc-vmeta");m&&(m.textContent=voteCount(u));
}
function voteCount(u){
  const al=ucAlive(u).filter(id=>R.players[id]&&!R.players[id].gone);
  return al.filter(id=>u.v&&u.v[id]).length+" / "+al.length+" ont voté";
}

/* ── En-tête : phase + compte à rebours ── */
function info(u){
  const cur=pn((u.ord||[])[u.i|0]);
  switch(u.st){
    case"reveal":return{ic:"🎭",t:"Ton rôle secret",s:"Mémorise ton mot, ça va démarrer."};
    case"words":return{ic:"✍️",t:`Manche ${u.r} · les mots`,s:(u.ord||[])[u.i|0]===myId&&isP(u)?"C’est à toi !":`Au tour de ${esc(cur.name)}`};
    case"vote":return u.vk===1?{ic:"🕵️",t:"Qui est suspect ?",s:"Personne n’est éliminé ce tour-ci."}:{ic:"☠️",t:"Vote d’élimination",s:"Le plus voté quitte la partie."};
    case"chat":return{ic:"💬",t:"Débat",s:"Discutez dans le chat : qui est l’imposteur ?"};
    case"result":return u.vk===1?{ic:"📊",t:"Résultat du vote",s:"Personne n’est éliminé."}:{ic:"⚖️",t:"Verdict",s:u.res&&u.res.out?"Un joueur quitte la partie.":"Personne n’est éliminé."};
    default:return{ic:u.win==="civ"?"🎉":"🕶️",t:"Partie terminée",s:esc(u.why||"")};
  }
}
function headHTML(u,t){
  const I=info(u),tot=Math.max(1,(u.dl||0)-(u.t0||0)),el=Math.min(tot,Math.max(0,t-(u.t0||0))),rem=Math.max(0,Math.ceil(((u.dl||0)-t)/1000));
  const ring=u.st==="end"?"":`<div class="uc-ring${rem<=3?" hot":""}" id="uc-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="25"/><circle class="fg" cx="32" cy="32" r="25" style="--d:${tot}ms;--de:-${Math.round(el)}ms"/></svg><span id="uc-cd">${rem}</span></div>`;
  return`<div class="uc-head"><div class="uc-hic">${I.ic}</div><div class="uc-ht"><b>${I.t}</b><small>${I.s}</small></div>${ring}</div>${mineHTML(u)}`;
}
function mineHTML(u){
  if(!isP(u)||u.st==="reveal"||u.st==="end")return"";
  const dead=!meAlive(u),imp=myId===u.imp,w=ucWordOf(u,myId);
  let h="";
  if(imp&&!w)h=`<div class="uc-mine imp"><span>🕶️ Tu es l’imposteur</span>${u.hi?`<em class="uc-hintb">💡 Indice : ${esc(u.hi)}</em>`:"<small>Pas de mot : fonds-toi dans la masse</small>"}</div>`;
  else h=`<button type="button" class="uc-mine${imp?" imp":""}${ucPeek?" show":""}" id="uc-mine"><span>${imp?"🕶️ Imposteur · ton mot":"🔑 Ton mot"}</span><b>${esc(w)}</b><i>${ucPeek?"🙈":"👁️"}</i></button>`;
  return`<div class="uc-minewrap">${h}${dead?'<div class="uc-mine dead"><span>👻 Éliminé : tu observes</span></div>':""}</div>`;
}

/* ── Sièges ── */
function seatsHTML(u){
  const cur=u.st==="words"?(u.ord||[])[u.i|0]:"",n=(u.pl||[]).length;
  return`<div class="uc-seats" style="--cols:${Math.min(4,n)}">`+(u.pl||[]).map(id=>{
    const p=pn(id),dead=!!(u.dead&&u.dead[id]),words=[];
    for(let r=1;r<=u.r;r++){const k=r+"_"+id;if(u.cl&&u.cl[k]!==undefined)words.push({r,k,w:u.cl[k]})}
    const cw=words.find(x=>x.r===u.r),prev=words.filter(x=>x.r<u.r).map(x=>x.w==="-"?"–":esc(x.w)).join(" · ");
    let wh="";
    if(cw)wh=`<span class="uc-w${cw.w==="-"?" skip":""}${ucSeen.has(cw.k)?"":" pop"}">${cw.w==="-"?"⏱ —":esc(cw.w)}</span>`;
    else if(cur===id&&!dead)wh=`<span class="uc-think"><i></i><i></i><i></i></span>`;
    const voted=u.st==="vote"&&!dead&&u.v&&u.v[id];
    const rev=u.st==="end"?`<span class="uc-tag ${id===u.imp?"imp":"civ"}">${id===u.imp?"Imposteur":"Innocent"}</span>`:"";
    return`<div class="uc-seat${cur===id&&!dead?" turn":""}${dead?" dead":""}${id===myId&&!spec()?" me":""}${p.gone?" away":""}">
<div class="uc-sav">${avatar(p)}${voted?'<em class="uc-ok">✔</em>':""}</div><b class="uc-nm">${esc(p.name)}${id===myId&&!spec()?" <small>(toi)</small>":""}</b>
<div class="uc-wd">${wh}${prev?`<span class="uc-prev">${prev}</span>`:""}${rev}</div></div>`;
  }).join("")+`</div>`;
}

/* ── Scène centrale ── */
function stageHTML(u,t){
  switch(u.st){
    case"reveal":return stReveal(u);
    case"words":return stWords(u);
    case"vote":return stVote(u);
    case"chat":return stChat(u,t);
    case"result":return stResult(u);
    default:return stEnd(u);
  }
}
function stReveal(u){
  if(!isP(u))return`<div class="uc-note">👀 Les joueurs découvrent leur rôle…</div>`;
  const imp=myId===u.imp,w=ucWordOf(u,myId);
  const front=imp&&!w
    ?`<div class="uc-face front imp"><div class="uc-bigic">🕶️</div><div class="uc-role">Imposteur</div><small>Tu n’as pas de mot.<br>Écoute les autres et fonds-toi dans la masse.</small>${u.hi?`<div class="uc-hintcard"><small>💡 Ton indice</small><b>${esc(u.hi)}</b></div>`:""}</div>`
    :imp
    ?`<div class="uc-face front imp"><small>Tu es l’imposteur</small><div class="uc-wordbig">${esc(w)}</div><small>Ton mot est différent des autres : reste discret !</small></div>`
    :`<div class="uc-face front"><small>Ton mot</small><div class="uc-wordbig">${esc(w)}</div><small>Écris des mots proches du tien, sans le révéler.</small></div>`;
  return`<div class="uc-flip${u.r===1?" first":""}"><div class="uc-flip-in"><div class="uc-face back"><span>🕵️</span><small>Top secret</small></div>${front}</div></div><p class="uc-hint">À tour de rôle, chacun écrit un mot : <b>${UC.speak/1000} secondes</b> par joueur.</p>`;
}
function stWords(u){
  const cur=(u.ord||[])[u.i|0],me=cur===myId&&isP(u);
  if(me){
    const w=ucWordOf(u,myId);
    return`<div class="uc-turn me"><div class="uc-turn-t">À toi de jouer !</div><p class="uc-hint">${w?`Écris un mot proche de <b>${esc(w)}</b> sans le dire.`:(u.hi?`Tu n’as pas de mot, juste un indice : <b>${esc(u.hi)}</b>. Inspire-toi aussi des autres.`:"Tu n’as pas de mot : inspire-toi de ce qu’ont dit les autres.")}</p><div class="uc-inrow" id="uc-inrow"><input id="uc-in" type="text" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="send" placeholder="Un seul mot…"><button id="uc-go" type="button">Envoyer</button></div><div class="uc-err" id="uc-err"></div></div>`;
  }
  const p=pn(cur);
  return`<div class="uc-turn"><div class="uc-turn-av">${avatar(p)}</div><div class="uc-turn-t">${esc(p.name)} écrit son mot</div><span class="uc-think big"><i></i><i></i><i></i></span><p class="uc-hint">${meAlive(u)?"Observe bien : chaque mot est un indice.":isP(u)?"Tu observes la partie.":"Tu regardes la partie."}</p></div>`;
}
function stVote(u){
  const can=meAlive(u),mv=u.v&&u.v[myId],opts=ucAlive(u).filter(id=>id!==myId);
  return`<div class="uc-q">${u.vk===1?"Qui te paraît suspect ?":"Qui veux-tu éliminer ?"}</div>${can?`<div class="uc-vgrid">${opts.map(id=>`<button type="button" class="uc-vb${mv===id?" on":""}" data-v="${id}">${avatar(pn(id),"sm")}<span>${esc(pn(id).name)}</span></button>`).join("")}</div>`:`<p class="uc-hint">${isP(u)?"Tu es éliminé : tu observes le vote.":"Tu regardes le vote."}</p>`}<div class="uc-vmeta" id="uc-vmeta">${voteCount(u)}</div>`;
}
function stChat(u,t){
  const tot=Math.max(1,u.dl-u.t0),el=Math.min(tot,Math.max(0,t-u.t0));
  return`<div class="uc-bigic">💬</div><div class="uc-q">Débattez !</div><p class="uc-hint">${meAlive(u)?"Le chat est ouvert : qui a écrit un mot louche ?":"Le chat est réservé aux joueurs encore en vie."}</p><div class="uc-pbar"><i style="--d:${tot}ms;--de:-${Math.round(el)}ms"></i></div>`;
}
function stResult(u){
  const res=u.res||{},ty=res.t||{},ids=Object.keys(ty).sort((a,b)=>ty[b]-ty[a]),mx=Math.max(1,...ids.map(k=>ty[k]));
  const rows=ids.length?`<div class="uc-rows">${ids.map((id,k)=>`<div class="uc-row" style="--k:${k}"><div class="uc-rav">${avatar(pn(id),"sm")}</div><div class="uc-rmid"><b>${esc(pn(id).name)}</b><div class="uc-bar"><i style="--w:${Math.round(ty[id]/mx*100)}%"></i></div></div><span class="uc-cnt">${ty[id]}</span></div>`).join("")}</div>`:`<p class="uc-hint">Personne n’a voté.</p>`;
  let tail="";
  if(u.vk===1){
    const nm=(res.top||[]).map(id=>`<b>${esc(pn(id).name)}</b>`).join(" et ");
    tail=`<p class="uc-verdict" style="--dl:${1.6+ids.length*.12}s">${nm?`Le groupe soupçonne ${nm}.`:"Aucun suspect clair."} Personne n’est éliminé : on continue !</p>`;
  }else if(res.out){
    const p=pn(res.out),im=res.out===u.imp;
    tail=`${res.tie?'<p class="uc-hint">Égalité : tirage au sort 🎲</p>':""}<div class="uc-out"><div class="uc-out-av">${avatar(p)}</div><b>${esc(p.name)} est éliminé</b><span class="uc-stamp ${im?"imp":"civ"}">${im?"Imposteur !":"Innocent"}</span></div>`;
  }else tail=`<p class="uc-verdict" style="--dl:1.2s">Personne n’est éliminé.</p>`;
  return`${rows}${tail}`;
}
function stEnd(u){
  const civ=u.win==="civ",imp=pn(u.imp),host=!spec()&&hostId(R)===myId;
  const words=`<div class="uc-words"><div><small>Mot des innocents</small><b>${esc(u.wd||"")}</b></div><div><small>Mot de l’imposteur</small><b>${u.wi?esc(u.wi):"aucun"}</b></div>${u.hi?`<div><small>Indice de l’imposteur</small><b>${esc(u.hi)}</b></div>`:""}</div>`;
  return`<div class="uc-end ${civ?"civ":"imp"}"><div class="uc-end-ic">${civ?"🎉":"🕶️"}</div><div class="uc-end-t">${civ?"Les innocents gagnent !":"L’imposteur gagne !"}</div><p class="uc-hint">${esc(u.why||"")} L’imposteur était <b>${esc(imp.name)}</b>.</p>${words}${host?'<button id="again" class="uc-again">▶️ Rejouer</button>':'<small class="uc-hint">L’hôte peut relancer une partie.</small>'}</div>`;
}

/* ── Interactions ── */
function bindStage(u){
  if(u.st!=="words")return;
  const inp=$("#uc-in"),go=$("#uc-go");if(!inp)return;
  inp.oninput=()=>{inp.value=inp.value.replace(/\s/g,"");const e=$("#uc-err");e&&(e.textContent="")};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==="Enter"&&!e.isComposing){e.preventDefault();ucSend()}};
  inp.onkeyup=e=>e.stopPropagation();
  go&&(go.onclick=ucSend);
}
function ucErr(m){
  const e=$("#uc-err"),r=$("#uc-inrow");e&&(e.textContent=m);
  if(r){r.classList.remove("shake");void r.offsetWidth;r.classList.add("shake")}
}
function ucSend(){
  const u=R&&R.uc;if(!u||u.st!=="words"||(u.ord||[])[u.i|0]!==myId)return;
  const inp=$("#uc-in"),go=$("#uc-go");if(!inp||inp.disabled)return;
  const raw=inp.value,err=ucCheck(u,myId,raw);
  if(err)return ucErr(err);
  inp.disabled=true;go&&(go.disabled=true);
  const back=m=>{const i=$("#uc-in"),g=$("#uc-go");i&&(i.disabled=false,i.focus());g&&(g.disabled=false);ucErr(m)};
  tx(c=>ucSubmit(c,myId,raw,now())?c:void 0).then(r=>{if(!r||!r.committed)back("Trop tard ou mot refusé.")}).catch(()=>back("Envoi impossible, réessaie."));
}
function ucCastVote(id){
  const u=R&&R.uc;if(!u||u.st!=="vote"||!meAlive(u))return;
  document.querySelectorAll(".uc-vb").forEach(b=>b.classList.toggle("on",b.dataset.v===id));
  fx(600,.06);
  tx(c=>ucVote(c,myId,id)?c:void 0).catch(()=>{try{flash("Vote non envoyé")}catch{}});
}

/* ── Sons / confettis aux bons moments ── */
function stageFx(u){
  const sig=ucSig(u),same=()=>R&&R.uc&&ucSig(R.uc)===sig;
  if(u.st==="words"&&(u.ord||[])[u.i|0]===myId&&isP(u)){
    fx(740,.12);try{navigator.vibrate&&navigator.vibrate(70)}catch{}
    setTimeout(()=>{const i=$("#uc-in");i&&i.focus()},60);
  }else if(u.st==="reveal"&&isP(u)){
    setTimeout(()=>same()&&fx(520,.14),u.r===1?2800:300);
  }else if(u.st==="result"&&u.vk===2&&u.res&&u.res.out){
    setTimeout(()=>{if(!same())return;fx(u.res.out===u.imp?880:260,.2);u.res.out===u.imp&&conf(innerWidth/2,innerHeight*.35,60)},3300);
  }else if(u.st==="end"&&ucFx!==u.gid){
    ucFx=u.gid;
    const win=isP(u)&&(u.win==="imp"?myId===u.imp:myId!==u.imp);
    if(win)for(let q=0;q<4;q++)setTimeout(()=>conf(innerWidth*(.2+q*.2),innerHeight*.3,45),q*220);
    fx(win?880:300,.25);
  }
}

/* ── Chrono : met à jour le décompte, l'hôte fait avancer la partie ── */
function ucDrive(){
  if(spec()||!roomRef||ucBusy||hostId(R)!==myId)return;
  if(!ucDue(R,now()))return;
  const sig=ucSig(R.uc);ucBusy=true;
  tx(c=>{
    if(c.game!=="undercover"||c.phase!=="play"||!c.uc||ucSig(c.uc)!==sig)return;
    return ucAdvance(c,now())?c:void 0;
  }).catch(()=>{}).finally(()=>{ucBusy=false});
}
let lastRem=-1;
setInterval(()=>{
  try{
    if(!R||R.game!=="undercover"||R.phase!=="play"||!R.uc)return;
    const u=R.uc,rem=Math.max(0,Math.ceil((u.dl-now())/1000)),cd=document.getElementById("uc-cd");
    if(cd&&cd.textContent!==String(rem)){
      cd.textContent=rem;
      const rg=document.getElementById("uc-ring");rg&&rg.classList.toggle("hot",rem<=3);
      if(rem<=3&&rem>0&&u.st==="words"&&(u.ord||[])[u.i|0]===myId&&lastRem!==rem)fx(500+(3-rem)*120,.07);
    }
    lastRem=rem;
    ucDrive();
  }catch(e){}
},250);

window.UCX={UC,UCW,UCH,ucCfg,ucNew,ucCheck,ucSubmit,ucVote,ucDue,ucAdvance,ucAlive,ucSig};
})();
