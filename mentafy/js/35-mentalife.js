/* Mentafy — MentaLife (solo) : simulateur de vie, année par année.
   Aucune room, aucun Firebase : tout est sauvegardé dans le navigateur (localStorage).
   Contenu : création du perso, événements aléatoires, études, métiers, argent, proches (amour, grossesse, enfants), biens, écran de fin.
   Affichage : plein écran paysage (3 colonnes : profil / journal / actions). Le bouton « Année suivante » est fixe, il ne bouge plus.
   Pour ajouter du contenu : événements -> LIFE_EV, activités -> LIFE_ACT, métiers -> LIFE_JOBS, biens -> LIFE_AS. */

const LIFE_KEY="mfy_mentalife",LIFE_HALL="mfy_mentalife_hall";
let LIFE=null,LIFET="a",LIFEF=null,LIFESEL=0,LIFEMSG="",LIFEFORCE=0,LIFESC={j:0,p:0,m:0},LIFEKN="",LIFEGV=100,LIFEAC="all",LIFEJF="all",LIFEMUL=1,LIFERN=0;
const LIFE_ROYP=.03; /* chance de naître prince·sse : 0.03 = 3 % (à modifier ici) */

/* ───── utilitaires ───── */
const lifeR=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
  lifeP=a=>a[Math.floor(Math.random()*a.length)],
  lifeC=p=>Math.random()<p,
  lifeK=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),
  lifeGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}},
  lifeSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},
  lifeSnd=n=>{try{SND.play(n)}catch{}},
  lifeFx=(n=50)=>{try{confetti(innerWidth/2,220,n)}catch{}};

/* ───── drapeaux ─────
   Windows n’affiche pas les emojis de drapeaux (on y voit « FR », « MA »…). On teste si le navigateur sait les dessiner ;
   sinon on affiche une petite image (flagcdn.com).
   lifeFl(pays) = HTML · lifeFlI(code pays) = HTML · lifeFlT(pays) = texte simple (journal) */
let LIFE_FLAGOK=null;
function lifeFlagOk(){
  if(LIFE_FLAGOK!==null)return LIFE_FLAGOK;
  try{
    const cv=document.createElement("canvas");cv.width=72;cv.height=36;
    const x=cv.getContext("2d",{willReadFrequently:true});
    x.textBaseline="top";x.font="26px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";x.fillStyle="#000";
    x.fillText(String.fromCodePoint(0x1F1EB,0x1F1F7),2,2);
    const d=x.getImageData(0,0,72,36).data;let col=0;
    for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>60)col++;
    LIFE_FLAGOK=col>20;
  }catch{LIFE_FLAGOK=false}
  return LIFE_FLAGOK;
}
const lifeIso=f=>[...f].map(c=>String.fromCharCode(c.codePointAt(0)-127397)).join("").toLowerCase(),
  lifeFlE=iso=>String.fromCodePoint(...[...iso.toUpperCase()].map(c=>127397+c.charCodeAt(0)));
function lifeFlI(iso){
  iso=String(iso||"").toLowerCase();if(!/^[a-z]{2}$/.test(iso))return"";
  if(lifeFlagOk())return lifeFlE(iso);
  const U=iso.toUpperCase();
  return`<img class="lf-flag" src="https://flagcdn.com/w40/${iso}.png" srcset="https://flagcdn.com/w80/${iso}.png 2x" alt="${U}" loading="lazy" onerror="this.outerHTML='<b class=&quot;lf-fcode&quot;>${U}</b>'">`;
}
const lifeFl=c=>lifeFlI(lifeIso(c.f)),lifeFlT=c=>lifeFlagOk()?" "+c.f:"";

const LIFE_C=[
{k:"fr",n:"France",f:"🇫🇷",cur:"€",m:["Lucas","Hugo","Louis","Jules","Nathan","Léo"],w:["Emma","Léa","Chloé","Jade","Inès","Camille"],l:["Martin","Bernard","Dubois","Moreau","Laurent","Girard"]},
{k:"ma",n:"Maroc",f:"🇲🇦",cur:"DH",m:["Yassine","Mehdi","Anas","Omar","Ayoub","Rayan"],w:["Salma","Imane","Yasmine","Lina","Meryem","Hajar"],l:["Benali","El Idrissi","Alaoui","Tazi","Bennani","Chraibi"]},
{k:"dz",n:"Algérie",f:"🇩🇿",cur:"DA",m:["Karim","Walid","Bilal","Sofiane","Amir","Nassim"],w:["Amina","Dounia","Rania","Nadia","Lydia","Sarah"],l:["Bouzid","Meziane","Haddad","Benmoussa","Saidi","Belkacem"]},
{k:"sn",n:"Sénégal",f:"🇸🇳",cur:"FCFA",m:["Moussa","Ibrahima","Cheikh","Mamadou","Ousmane","Abdou"],w:["Awa","Fatou","Aminata","Khady","Mariama","Coumba"],l:["Diop","Ndiaye","Fall","Sow","Gueye","Sarr"]},
{k:"es",n:"Espagne",f:"🇪🇸",cur:"€",m:["Pablo","Álvaro","Diego","Mateo","Javier","Sergio"],w:["Lucía","Carmen","Paula","Sofía","Marta","Elena"],l:["García","Fernández","López","Martínez","Sánchez","Romero"]},
{k:"uk",n:"Royaume-Uni",f:"🇬🇧",cur:"£",m:["Oliver","Harry","Jack","George","Charlie","Alfie"],w:["Olivia","Amelia","Isla","Poppy","Ruby","Freya"],l:["Smith","Jones","Taylor","Brown","Wilson","Evans"]},
{k:"us",n:"États-Unis",f:"🇺🇸",cur:"$",m:["Liam","Mason","Ethan","Logan","Jacob","Caleb"],w:["Emily","Ava","Mia","Harper","Chloe","Ella"],l:["Johnson","Miller","Davis","Clark","Walker","Hall"]},
{k:"br",n:"Brésil",f:"🇧🇷",cur:"R$",m:["Gabriel","Pedro","Rafael","Thiago","Lucas","Mateus"],w:["Beatriz","Larissa","Julia","Camila","Bruna","Aline"],l:["Silva","Santos","Oliveira","Souza","Costa","Pereira"]},
{k:"jp",n:"Japon",f:"🇯🇵",cur:"¥",m:["Haruto","Ren","Sota","Yuto","Kaito","Riku"],w:["Yui","Sakura","Hina","Mio","Aoi","Rin"],l:["Sato","Suzuki","Tanaka","Watanabe","Ito","Yamamoto"]},
{k:"de",n:"Allemagne",f:"🇩🇪",cur:"€",m:["Paul","Leon","Finn","Felix","Jonas","Max"],w:["Mia","Hannah","Lena","Lea","Emma","Anna"],l:["Müller","Schmidt","Schneider","Fischer","Weber","Meyer"]}];

(()=>{
  const g=k=>LIFE_C.find(c=>c.k===k),
  P={fr:g("fr"),sn:g("sn"),en:g("uk"),es:g("es"),pt:g("br"),de:g("de"),
   ar:{m:["Youssef","Ahmed","Khaled","Mohamed","Tarek","Hassan"],w:["Fatima","Noor","Layla","Mariam","Rima","Zeinab"],l:["Haddad","Khalil","Mansour","Nasser","Saleh","Aziz"]},
   it:{m:["Marco","Luca","Matteo","Giovanni","Andrea","Davide"],w:["Giulia","Sofia","Chiara","Martina","Alice","Elena"],l:["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano"]},
   ru:{m:["Ivan","Dmitri","Alexei","Nikolai","Sergei","Andrei"],w:["Anastasia","Olga","Natalia","Irina","Katia","Maria"],l:["Ivanov","Petrov","Smirnov","Volkov","Sokolov","Popov"]},
   tr:{m:["Mehmet","Emre","Burak","Can","Kerem","Mustafa"],w:["Elif","Zeynep","Ayşe","Defne","Selin","Merve"],l:["Yılmaz","Kaya","Demir","Çelik","Şahin","Aydın"]},
   ko:{m:["Minjun","Seojun","Jihoon","Hyun","Joon","Taeyang"],w:["Seoyeon","Jiwoo","Haeun","Yuna","Minseo","Soo"],l:["Kim","Lee","Park","Choi","Jung","Kang"]},
   zh:{m:["Wei","Jun","Hao","Ming","Lei","Chen"],w:["Mei","Xiu","Lan","Jing","Yue","Fang"],l:["Wang","Li","Zhang","Liu","Chen","Yang"]},
   hi:{m:["Aarav","Vihaan","Arjun","Rohan","Aditya","Kabir"],w:["Aanya","Diya","Priya","Anika","Isha","Kavya"],l:["Sharma","Patel","Singh","Kumar","Gupta","Mehta"]},
   af:{m:["Kwame","Chinedu","Emeka","Tendai","Kofi","Jabari"],w:["Amara","Ngozi","Zuri","Abena","Thandi","Nia"],l:["Okafor","Mensah","Adeyemi","Nkosi","Banda","Osei"]}};
  [["tn","Tunisie","🇹🇳","DT","ar"],["eg","Égypte","🇪🇬","E£","ar"],["sa","Arabie saoudite","🇸🇦","SAR","ar"],["ae","Émirats arabes unis","🇦🇪","AED","ar"],["lb","Liban","🇱🇧","L£","ar"],
   ["tr","Turquie","🇹🇷","₺","tr"],["it","Italie","🇮🇹","€","it"],["pt","Portugal","🇵🇹","€","pt"],["be","Belgique","🇧🇪","€","fr"],["ch","Suisse","🇨🇭","CHF","fr"],["ca","Canada","🇨🇦","CA$","en"],
   ["nl","Pays-Bas","🇳🇱","€","de"],["pl","Pologne","🇵🇱","zł","ru"],["ru","Russie","🇷🇺","₽","ru"],["ua","Ukraine","🇺🇦","₴","ru"],["gr","Grèce","🇬🇷","€","it"],["se","Suède","🇸🇪","kr","de"],["no","Norvège","🇳🇴","kr","de"],
   ["ie","Irlande","🇮🇪","€","en"],["au","Australie","🇦🇺","A$","en"],["nz","Nouvelle-Zélande","🇳🇿","NZ$","en"],["mx","Mexique","🇲🇽","MX$","es"],["ar2","Argentine","🇦🇷","ARS","es"],["co","Colombie","🇨🇴","COP","es"],
   ["cl","Chili","🇨🇱","CLP","es"],["pe","Pérou","🇵🇪","S/","es"],["cm","Cameroun","🇨🇲","FCFA","sn"],["ci","Côte d’Ivoire","🇨🇮","FCFA","sn"],["ml","Mali","🇲🇱","FCFA","sn"],["ng","Nigeria","🇳🇬","₦","af"],
   ["gh","Ghana","🇬🇭","GH₵","af"],["za","Afrique du Sud","🇿🇦","R","af"],["ke","Kenya","🇰🇪","KSh","af"],["et","Éthiopie","🇪🇹","Br","af"],["cn","Chine","🇨🇳","CN¥","zh"],["kr","Corée du Sud","🇰🇷","₩","ko"],
   ["in","Inde","🇮🇳","₹","hi"],["pk","Pakistan","🇵🇰","Rs","hi"],["id","Indonésie","🇮🇩","Rp","hi"],["th","Thaïlande","🇹🇭","฿","zh"],["vn","Vietnam","🇻🇳","₫","zh"],["ph","Philippines","🇵🇭","₱","es"]
  ].forEach(([k,n,f,cur,p])=>LIFE_C.push({k,n,f,cur,m:P[p].m,w:P[p].w,l:P[p].l}));
  /* Pays supplémentaires : la clé est le code ISO, le drapeau est généré depuis ce code */
  const fl=i=>String.fromCodePoint(...[...i.toUpperCase()].map(c=>127397+c.charCodeAt(0)));
  [["jo","Jordanie","JD","ar"],["iq","Irak","IQD","ar"],["sy","Syrie","SYP","ar"],["ly","Libye","LD","ar"],["mr","Mauritanie","MRU","ar"],
   ["qa","Qatar","QR","ar"],["kw","Koweït","KD","ar"],["om","Oman","OMR","ar"],["bh","Bahreïn","BD","ar"],["ps","Palestine","₪","ar"],
   ["il","Israël","₪","it"],["sd","Soudan","SDG","ar"],["ye","Yémen","YER","ar"],["so","Somalie","SOS","ar"],
   ["ir","Iran","IRR","tr"],["az","Azerbaïdjan","₼","tr"],["ge","Géorgie","₾","ru"],["am","Arménie","AMD","ru"],["kz","Kazakhstan","₸","ru"],["uz","Ouzbékistan","UZS","ru"],
   ["dk","Danemark","kr","de"],["fi","Finlande","€","de"],["is","Islande","kr","de"],["at","Autriche","€","de"],["lu","Luxembourg","€","fr"],
   ["cz","Tchéquie","Kč","ru"],["hu","Hongrie","Ft","ru"],["ro","Roumanie","lei","ru"],["bg","Bulgarie","лв","ru"],["rs","Serbie","RSD","ru"],
   ["hr","Croatie","€","ru"],["sk","Slovaquie","€","ru"],["si","Slovénie","€","ru"],["ee","Estonie","€","ru"],["lt","Lituanie","€","ru"],
   ["lv","Lettonie","€","ru"],["al","Albanie","L","it"],["ba","Bosnie-Herzégovine","KM","ru"],["mk","Macédoine du Nord","MKD","ru"],
   ["mt","Malte","€","it"],["cy","Chypre","€","it"],
   ["cu","Cuba","CUP","es"],["ve","Venezuela","Bs","es"],["ec","Équateur","$","es"],["uy","Uruguay","$U","es"],["bo","Bolivie","Bs","es"],
   ["py","Paraguay","₲","es"],["cr","Costa Rica","₡","es"],["pa","Panama","B/.","es"],["do","République dominicaine","RD$","es"],["gt","Guatemala","Q","es"],
   ["jm","Jamaïque","J$","en"],
   ["tz","Tanzanie","TSh","af"],["ug","Ouganda","USh","af"],["cd","RD Congo","FC","sn"],["ao","Angola","Kz","pt"],["rw","Rwanda","RF","sn"],
   ["gn","Guinée","GNF","sn"],["bf","Burkina Faso","FCFA","sn"],["ne","Niger","FCFA","sn"],["td","Tchad","FCFA","sn"],["ga","Gabon","FCFA","sn"],
   ["cg","Congo","FCFA","sn"],["bj","Bénin","FCFA","sn"],["tg","Togo","FCFA","sn"],["mg","Madagascar","Ar","fr"],["mu","Maurice","Rs","fr"],
   ["mz","Mozambique","MT","pt"],["zm","Zambie","ZK","af"],["zw","Zimbabwe","USD","af"],
   ["my","Malaisie","RM","hi"],["sg","Singapour","S$","zh"],["bd","Bangladesh","৳","hi"],["lk","Sri Lanka","Rs","hi"],["np","Népal","Rs","hi"],
   ["kh","Cambodge","KHR","zh"],["mn","Mongolie","MNT","zh"],["fj","Fidji","FJ$","en"]
  ].forEach(([k,n,cur,p])=>LIFE_C.push({k,n,f:fl(k),cur,m:P[p].m,w:P[p].w,l:P[p].l}));
})();

const LIFE_TR=[
{k:"gift",ic:"🧠",n:"Surdoué·e",d:"+ intelligence",f:L=>{L.s+=18}},
{k:"ath",ic:"💪",n:"Sportif·ve",d:"+ santé",f:L=>{L.h+=14}},
{k:"cha",ic:"✨",n:"Charismatique",d:"+ apparence",f:L=>{L.l+=18}},
{k:"luck",ic:"🍀",n:"Chanceux·se",d:"Le hasard t’aime bien",f:L=>{}},
{k:"opt",ic:"😄",n:"Optimiste",d:"+ bonheur",f:L=>{L.p+=14}},
{k:"anx",ic:"😰",n:"Anxieux·se",d:"+ intelligence, − bonheur",f:L=>{L.s+=12;L.p-=10}}];

const LIFE_EDU=["Brevet","Baccalauréat","Licence","Master","Doctorat / Médecine"];

/* Domaine d’études, choisi à l’obtention du bac. Les métiers qui demandent des études supérieures (Licence ou plus)
   doivent correspondre au domaine choisi ; les métiers sans études supérieures restent ouverts à tous. */
const LIFE_FLD=[
{k:"health",ic:"🩺",n:"Santé et médecine",d:"médecin, infirmier·ère, pharmacien·ne, véto…",jobs:["nurse","doc","surg","pharm","vet"]},
{k:"law",ic:"⚖️",n:"Droit et politique",d:"avocat·e, juriste, élu·e…",jobs:["law","pol"]},
{k:"tech",ic:"💻",n:"Informatique et numérique",d:"développeur·se, IA, cybersécurité…",jobs:["dev","ai","cyber"]},
{k:"eng",ic:"📐",n:"Ingénierie et architecture",d:"ingénieur·e, architecte, pilote…",jobs:["eng","arch","pilot"]},
{k:"sci",ic:"🔬",n:"Sciences et recherche",d:"chercheur·se, ingénieur·e, IA…",jobs:["sci","ai","eng"]},
{k:"biz",ic:"📈",n:"Économie et gestion",d:"banque, trading, marketing…",jobs:["bank","trade","mark"]},
{k:"edu",ic:"📰",n:"Lettres, éducation et médias",d:"professeur·e, journaliste, communication…",jobs:["teach","jour","mark"]}];
const lifeFld=L=>LIFE_FLD.find(z=>z.k===L.field),
  lifeFN=L=>{const f=lifeFld(L);return f?" ("+f.n.toLowerCase()+")":""};

/* Talent spécial, choisi à la naissance : petit bonus de départ + avantage dans certains métiers (embauche, salaire, promotion).
   st = bonus de départ · jobs = métiers (clés de LIFE_JOBS) favorisés */
const LIFE_TAL=[
{k:"crime",ic:"🥷",n:"Crime",d:"Doigts de fée et sang-froid : tes mauvais coups réussissent plus souvent et tes peines sont plus courtes. Avantage : police, droit.",st:{s:4,l:3},jobs:["police","law"]},
{k:"music",ic:"🎵",n:"Musique",d:"Oreille absolue et voix en or : plus de bonheur et de charme. Avantage : artiste, cinéma et théâtre.",st:{p:8,l:4},jobs:["art","actor"]},
{k:"sport",ic:"⚽",n:"Sport",d:"Physique de champion·ne : plus de santé, et de meilleurs gains à la salle et en courant. Avantage : sportif·ve pro, pompiers, armée, bâtiment.",st:{h:14,l:3},jobs:["foot","fire","army","constr"]},
{k:"science",ic:"🔬",n:"Sciences",d:"Esprit logique : beaucoup d’intelligence, tu progresses plus vite en étudiant. Avantage : recherche, santé, ingénierie.",st:{s:14},jobs:["sci","ai","eng","doc","surg","pharm","vet","nurse"]},
{k:"tech",ic:"💻",n:"Informatique",d:"Tu codes avant de savoir écrire. Avantage : développement, IA, cybersécurité, ingénierie.",st:{s:10},jobs:["dev","ai","cyber","eng"]},
{k:"cook",ic:"🍳",n:"Cuisine",d:"Tout ce que tu touches devient délicieux : plus de bonheur et de santé. Avantage : restauration.",st:{p:8,h:4},jobs:["cook"]},
{k:"art",ic:"🎨",n:"Art et création",d:"Un œil de créateur·rice : plus d’apparence et de bonheur. Avantage : artiste, architecture, marketing, journalisme.",st:{p:6,l:6},jobs:["art","arch","mark","jour"]},
{k:"stage",ic:"🎭",n:"Charisme et scène",d:"Tu captes tous les regards : gros bonus d’apparence. Avantage : cinéma, créateur·rice de contenu, politique, vente, immobilier.",st:{l:14,p:4},jobs:["actor","strm","pol","shop","real"]},
{k:"biz",ic:"💼",n:"Sens des affaires",d:"Tu flaires les bonnes affaires : tes investissements rapportent plus. Avantage : entrepreneur·e, trading, banque, immobilier.",st:{s:6},jobs:["biz","trade","bank","real"]},
{k:"lead",ic:"🗣️",n:"Éloquence",d:"Tu convaincs n’importe qui. Avantage : politique, droit, enseignement, journalisme.",st:{s:6,l:6},jobs:["pol","law","teach","jour"]},
{k:"hands",ic:"🔧",n:"Manuel",d:"Des mains en or : tu répares tout. Avantage : mécanique, électricité, bâtiment, agriculture.",st:{h:6,s:4},jobs:["mech","elec","constr","farm"]}];
const lifeTalList=()=>[{k:"none",ic:"➖",n:"Aucun",d:"Pas de talent particulier : la vie décidera pour toi."},{k:"rand",ic:"🎲",n:"Au hasard",d:"Le destin choisit ton talent à ta place."},...LIFE_TAL];

/* e = études requises, s = intelligence min, l = apparence min, h = santé min, a = âge min, mx = âge max, nr = casier vierge, v = revenus variables */
const LIFE_JOBS=[
{k:"cash",ic:"🛒",n:"Supermarché",e:0,s:0,a:16,L:[["Caissier·ère",15000],["Chef de rayon",23000],["Responsable de magasin",34000],["Directeur·rice de magasin",52000]]},
{k:"deliv",ic:"🛵",n:"Livraison",e:0,s:0,a:16,L:[["Livreur·se",14500],["Livreur·se confirmé·e",19000],["Chef d’équipe",27000],["Responsable logistique",42000]]},
{k:"cook",ic:"🍳",n:"Restauration",e:0,s:30,a:16,L:[["Commis",16000],["Cuisinier·ère",24000],["Chef de partie",36000],["Chef étoilé·e",75000]]},
{k:"shop",ic:"🛍️",n:"Vente & mode",e:0,s:0,l:45,a:16,L:[["Vendeur·se",16000],["Conseiller·ère de vente",23000],["Responsable boutique",36000],["Directeur·rice régional·e",60000]]},
{k:"mech",ic:"🔧",n:"Mécanique",e:0,s:35,a:17,L:[["Apprenti·e",14000],["Mécanicien·ne",24000],["Chef d’atelier",36000],["Propriétaire de garage",60000]]},
{k:"police",ic:"🚓",n:"Police",e:1,s:40,h:55,a:19,nr:1,L:[["Gardien·ne de la paix",28000],["Brigadier·ère",35000],["Commissaire adjoint·e",46000],["Commissaire",65000]]},
{k:"nurse",ic:"🩺",n:"Santé (soins)",e:2,s:55,a:21,L:[["Aide-soignant·e",26000],["Infirmier·ère",34000],["Cadre de santé",46000],["Directeur·rice d’hôpital",70000]]},
{k:"teach",ic:"📚",n:"Enseignement",e:2,s:55,a:21,nr:1,L:[["Professeur·e stagiaire",25000],["Professeur·e",34000],["Professeur·e principal·e",44000],["Proviseur·e",62000]]},
{k:"dev",ic:"💻",n:"Informatique",e:2,s:60,a:21,L:[["Développeur·se junior",34000],["Développeur·se",48000],["Lead developer",70000],["Directeur·rice technique",105000]]},
{k:"mark",ic:"📣",n:"Marketing & com",e:2,s:45,l:40,a:21,L:[["Assistant·e marketing",28000],["Chargé·e de communication",38000],["Responsable marketing",56000],["Directeur·rice marketing",90000]]},
{k:"eng",ic:"📐",n:"Ingénierie",e:3,s:65,a:23,L:[["Ingénieur·e junior",40000],["Ingénieur·e",55000],["Ingénieur·e senior",76000],["Directeur·rice d’ingénierie",115000]]},
{k:"law",ic:"⚖️",n:"Droit",e:3,s:70,a:24,nr:1,L:[["Juriste",42000],["Avocat·e",62000],["Avocat·e associé·e",95000],["Grand·e avocat·e pénaliste",160000]]},
{k:"doc",ic:"🧑‍⚕️",n:"Médecine",e:4,s:70,a:26,nr:1,L:[["Interne",30000],["Médecin généraliste",70000],["Médecin spécialiste",110000],["Chef de service",170000]]},
{k:"strm",ic:"🎮",n:"Créateur·rice de contenu",e:0,s:0,l:50,a:16,v:1,L:[["Petit·e streamer·se",8000],["Streamer·se connu·e",30000],["Influenceur·se",80000],["Star du web",250000]]},
{k:"biz",ic:"🚀",n:"Entrepreneur·e",e:0,s:50,a:20,v:1,L:[["Fondateur·rice de start-up",12000],["Patron·ne de PME",50000],["Chef d’entreprise",120000],["Magnat",400000]]},
{k:"foot",ic:"⚽",n:"Sportif·ve pro",e:0,s:0,h:80,a:17,mx:34,v:1,L:[["Espoir",18000],["Pro en club",60000],["Titulaire",180000],["Star internationale",600000]]},
{k:"pilot",ic:"✈️",n:"Aviation",e:2,s:65,h:65,a:23,nr:1,L:[["Copilote stagiaire",45000],["Copilote",70000],["Commandant de bord",110000],["Chef pilote",150000]]},
{k:"arch",ic:"🏛️",n:"Architecture",e:3,s:60,a:24,L:[["Architecte junior",34000],["Architecte",48000],["Architecte associé·e",75000],["Architecte de renom",120000]]},
{k:"bank",ic:"🏦",n:"Banque & finance",e:2,s:55,a:21,L:[["Conseiller·ère clientèle",30000],["Chargé·e d’affaires",45000],["Directeur·rice d’agence",75000],["Directeur·rice financier·ère",150000]]},
{k:"trade",ic:"📈",n:"Trading",e:3,s:75,a:23,v:1,L:[["Trader junior",40000],["Trader",90000],["Trader senior",200000],["Directeur·rice de salle de marchés",500000]]},
{k:"pharm",ic:"💊",n:"Pharmacie",e:4,s:65,a:25,nr:1,L:[["Pharmacien·ne adjoint·e",42000],["Pharmacien·ne titulaire",70000],["Propriétaire de pharmacie",105000],["Pharmacien·ne en chef",140000]]},
{k:"surg",ic:"🫀",n:"Chirurgie",e:4,s:80,h:60,a:28,nr:1,L:[["Interne en chirurgie",32000],["Chirurgien·ne",120000],["Chirurgien·ne renommé·e",220000],["Chef de chirurgie",320000]]},
{k:"ai",ic:"🤖",n:"Intelligence artificielle",e:3,s:75,a:23,L:[["Ingénieur·e IA junior",55000],["Ingénieur·e IA",85000],["Chercheur·se IA senior",140000],["Directeur·rice de l’IA",250000]]},
{k:"cyber",ic:"🛡️",n:"Cybersécurité",e:2,s:60,a:21,L:[["Analyste junior",36000],["Pentester",52000],["RSSI adjoint·e",80000],["RSSI",125000]]},
{k:"real",ic:"🏠",n:"Immobilier",e:1,s:45,l:40,a:20,v:1,L:[["Agent immobilier",15000],["Négociateur·rice confirmé·e",40000],["Directeur·rice d’agence",80000],["Magnat de l’immobilier",220000]]},
{k:"sci",ic:"🔬",n:"Recherche scientifique",e:4,s:75,a:26,L:[["Doctorant·e",21000],["Chercheur·se",40000],["Directeur·rice de recherche",70000],["Prix Nobel",150000]]},
{k:"pol",ic:"🗳️",n:"Politique",e:3,s:60,l:45,a:25,nr:1,L:[["Assistant·e parlementaire",28000],["Maire",45000],["Député·e",80000],["Ministre",150000]]},
{k:"vet",ic:"🐕",n:"Vétérinaire",e:4,s:65,a:25,nr:1,L:[["Vétérinaire assistant·e",30000],["Vétérinaire",45000],["Vétérinaire associé·e",70000],["Directeur·rice de clinique",100000]]},
{k:"jour",ic:"📰",n:"Journalisme",e:2,s:50,l:35,a:21,L:[["Pigiste",18000],["Journaliste",30000],["Rédacteur·rice en chef",52000],["Directeur·rice de rédaction",90000]]},
{k:"art",ic:"🎨",n:"Artiste / musicien·ne",e:0,l:45,a:16,v:1,L:[["Artiste de rue",6000],["Artiste connu·e",28000],["Artiste à succès",90000],["Légende vivante",400000]]},
{k:"actor",ic:"🎬",n:"Cinéma & théâtre",e:0,l:60,a:16,v:1,L:[["Figurant·e",5000],["Second rôle",30000],["Acteur·rice connu·e",120000],["Star d’Hollywood",500000]]},
{k:"elec",ic:"⚡",n:"Électricité",e:0,s:30,a:17,L:[["Apprenti·e",14000],["Électricien·ne",25000],["Chef de chantier",38000],["Patron·ne d’entreprise de travaux",65000]]},
{k:"constr",ic:"🏗️",n:"Bâtiment & travaux",e:0,s:20,h:40,a:17,L:[["Ouvrier·ère",17000],["Chef d’équipe",26000],["Conducteur·rice de travaux",42000],["Directeur·rice de chantiers",75000]]},
{k:"farm",ic:"🌾",n:"Agriculture",e:0,a:16,L:[["Ouvrier·ère agricole",13000],["Exploitant·e",20000],["Chef d’exploitation",32000],["Grand propriétaire",55000]]},
{k:"fire",ic:"🚒",n:"Pompiers",e:0,s:30,h:65,a:18,nr:1,L:[["Sapeur-pompier",24000],["Caporal·e",30000],["Sergent·e",38000],["Capitaine",52000]]},
{k:"army",ic:"🎖️",n:"Armée",e:0,s:30,h:65,a:18,nr:1,L:[["Soldat·e",22000],["Sergent·e",30000],["Lieutenant·e",45000],["Colonel·le",80000]]}];

/* Métiers « compliqués » : une question d'entretien à l'embauche. La bonne réponse est toujours en index 0 dans les données ; l'ordre est mélangé à l'affichage. Mauvaise réponse = tu n'es pas pris·e. */
const LIFE_Q={
police:[{t:"Tu arrives sur un accident : quelle est ta toute première priorité ?",o:["Sécuriser les lieux et protéger les victimes","Rédiger le procès-verbal","Faire partir les curieux avant tout","Attendre les ordres sans rien faire"]},{t:"Un automobiliste refuse de coopérer lors d’un contrôle. Que fais-tu ?",o:["Tu restes calme et appliques la procédure","Tu hausses le ton jusqu’à ce qu’il cède","Tu le laisses partir pour éviter les ennuis","Tu l’ignores"]}],
nurse:[{t:"Un patient doit prendre un médicament à 8 h. Quand vérifies-tu son identité ?",o:["Avant chaque administration","Seulement la première fois","Jamais, on retient les visages","Uniquement si le patient le demande"]},{t:"Quel geste est le plus efficace contre la transmission des infections ?",o:["Le lavage des mains","Porter un masque en permanence","Aérer la chambre","Changer de blouse toutes les heures"]}],
teach:[{t:"Un élève perturbe le cours en permanence. Meilleure première réaction ?",o:["Lui parler à part pour comprendre","L’exclure définitivement","L’ignorer","Le ridiculiser devant la classe"]},{t:"Combien font 3/4 + 1/4 ?",o:["1","4/8","3/16","1/2"]}],
dev:[{t:"Quelle structure de données fonctionne en « premier entré, premier sorti » ?",o:["Une file (queue)","Une pile (stack)","Un arbre","Une table de hachage"]},{t:"Que signifie une erreur HTTP 404 ?",o:["Page introuvable","Erreur interne du serveur","Accès interdit","Redirection permanente"]}],
mark:[{t:"Dans une campagne marketing, que désigne la « cible » ?",o:["Le public visé","Le budget","Le logo","Le concurrent"]},{t:"Un produit ne se vend pas malgré une belle pub. Que vérifies-tu en premier ?",o:["L’adéquation entre prix et besoin du marché","La couleur du logo","Le nombre d’employés","L’année de création de l’entreprise"]}],
eng:[{t:"Quelle est l’unité de la force dans le Système international ?",o:["Le newton","Le joule","Le watt","Le pascal"]},{t:"Un pont doit finalement supporter plus de charge que prévu. Que fais-tu ?",o:["Je refais les calculs et je renforce la structure","J’ajoute une marge au hasard","Je pars du principe qu’il tiendra","Je laisse le chantier tel quel"]}],
law:[{t:"Que signifie la présomption d’innocence ?",o:["Toute personne est innocente tant qu’elle n’est pas condamnée","Le juge décide sans preuve","L’accusé doit prouver son innocence","Les mineurs sont toujours innocents"]},{t:"Ton client t’avoue sa culpabilité. Que dois-tu garder ?",o:["Le secret professionnel","Rien : tu préviens la police","Un enregistrement pour le procureur","Les preuves pour toi"]}],
doc:[{t:"Quelle vitamine est fabriquée par la peau grâce au soleil ?",o:["La vitamine D","La vitamine C","La vitamine B12","La vitamine K"]},{t:"Un patient arrive avec une douleur thoracique intense. Que fais-tu en priorité ?",o:["Un électrocardiogramme immédiat","Le renvoyer chez lui","Prescrire du repos","Attendre des examens demain"]}],
biz:[{t:"Que signifie « chiffre d’affaires » ?",o:["Le total des ventes","Le bénéfice net","Le salaire du patron","Les dettes de l’entreprise"]},{t:"Ta start-up n’a plus que 2 mois de trésorerie. Que fais-tu ?",o:["Je réduis les coûts et je cherche des financements","Je dépense plus en publicité","Je ne dis rien à l’équipe","J’ignore le problème"]}],
pilot:[{t:"Les pilotes communiquent avec la tour de contrôle via…",o:["La radio aéronautique","Le téléphone portable","Des signaux lumineux uniquement","Un e-mail"]},{t:"Tu rencontres de fortes turbulences. Que fais-tu ?",o:["J’allume le signal ceintures et j’adapte ma vitesse","Je coupe les moteurs","Je les ignore","Je fais demi-tour sans prévenir"]}],
arch:[{t:"À quoi sert un permis de construire ?",o:["À autoriser légalement une construction","À mesurer le terrain","À payer les ouvriers","À décorer l’intérieur"]},{t:"Quel matériau convient le mieux pour des fondations ?",o:["Le béton armé","Le bois fin","Le verre","Le carton"]}],
bank:[{t:"Que désigne un « taux d’intérêt » ?",o:["Le coût de l’argent emprunté","Le prix d’un compte courant","Une taxe d’État","Un type de monnaie"]},{t:"Un client veut investir toutes ses économies dans une seule action. Ton conseil ?",o:["Diversifier ses placements","Foncer, c’est sûr","Emprunter pour investir davantage","Ne rien lui dire"]}],
trade:[{t:"Que veut dire « diversifier un portefeuille » ?",o:["Répartir les risques sur plusieurs actifs","Acheter toujours la même action","Tout vendre à perte","Parier sur une seule monnaie"]},{t:"Un marché est dit « haussier » quand…",o:["Les prix montent","Les prix baissent","Le marché est fermé","Il n’y a plus d’acheteurs"]}],
pharm:[{t:"Que signifie « posologie » ?",o:["La dose et la durée d’un traitement","Le prix du médicament","Le nom du laboratoire","La date de péremption"]},{t:"Un client sous anticoagulant veut de l’aspirine. Que fais-tu ?",o:["Je le mets en garde : risque d’interaction","Je lui vends sans rien dire","Je lui conseille de doubler la dose","Je l’ignore"]}],
surg:[{t:"Quelle est la première règle avant une opération ?",o:["Vérifier l’identité du patient et le site opéré","Choisir la musique","Préparer le café","Prévenir les journalistes"]},{t:"Combien d’os compte environ le squelette d’un adulte ?",o:["206","106","306","406"]}],
ai:[{t:"Que signifie « surapprentissage » (overfitting) ?",o:["Le modèle colle trop aux données d’entraînement et généralise mal","Le modèle apprend trop vite","Le modèle manque de données","Le modèle est trop petit"]},{t:"À quoi sert un jeu de test ?",o:["À évaluer le modèle sur des données jamais vues","À entraîner le modèle","À nettoyer les données","À augmenter la vitesse"]}],
cyber:[{t:"Qu’est-ce que le phishing ?",o:["Une arnaque par faux messages pour voler des infos","Un logiciel antivirus","Un type de pare-feu","Une sauvegarde de données"]},{t:"Quelle pratique protège le mieux un compte ?",o:["Un mot de passe unique et une double authentification","Utiliser « 123456 » partout","Partager son mot de passe","Le noter sur un post-it public"]}],
real:[{t:"Qu’est-ce qu’un mandat de vente ?",o:["L’accord qui autorise l’agence à vendre un bien","Un prêt bancaire","Une taxe foncière","Un bail locatif"]},{t:"Un acheteur hésite sur le prix. Que fais-tu ?",o:["J’écoute ses besoins et j’argumente honnêtement","Je mens sur l’état du bien","Je le mets sous pression","Je raccroche"]}],
sci:[{t:"Qu’est-ce qu’une hypothèse scientifique ?",o:["Une explication proposée, qu’on va tester","Une vérité absolue","Une opinion sans preuve","Un résultat final"]},{t:"Pourquoi répéter une expérience ?",o:["Pour vérifier la reproductibilité des résultats","Pour passer le temps","Pour changer les résultats","Pour dépenser le budget"]}],
pol:[{t:"Combien de pouvoirs sépare-t-on traditionnellement dans une démocratie ?",o:["Trois : législatif, exécutif, judiciaire","Un seul","Deux","Cinq"]},{t:"Un scandale éclate dans ton équipe. Que fais-tu ?",o:["J’assume et je fais toute la transparence","Je nie en bloc","J’accuse un stagiaire","Je disparais"]}],
vet:[{t:"À quelle fréquence vaccine-t-on en général un chien adulte ?",o:["Rappels réguliers, souvent chaque année","Jamais après l’enfance","Une fois tous les 20 ans","Seulement s’il est malade"]},{t:"Un chien a mangé du chocolat. Que fais-tu ?",o:["J’appelle vite un vétérinaire : c’est toxique pour lui","Rien, c’est bon pour lui","Je lui en redonne","J’attends une semaine"]}]};
const lifeShuf=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=lifeR(0,i);[b[i],b[j]]=[b[j],b[i]]}return b};

const LIFE_AS=[
{k:"phone",ic:"📱",n:"Smartphone dernier cri",p:900,pp:2,up:0,min:10},
{k:"car1",ic:"🚗",n:"Petite voiture",p:8000,pp:3,up:1200,min:18},
{k:"car2",ic:"🏎️",n:"Voiture de sport",p:60000,pp:7,up:3500,min:18,lk:3},
{k:"flat",ic:"🏢",n:"Studio en ville",p:70000,pp:3,home:1,app:.02,min:18},
{k:"house",ic:"🏡",n:"Maison avec jardin",p:220000,pp:5,home:1,app:.025,min:18},
{k:"villa",ic:"🏖️",n:"Villa avec piscine",p:700000,pp:8,home:1,app:.03,min:18},
{k:"castle",ic:"🏰",n:"Château privé",p:3000000,pp:10,home:1,app:.02,min:18,roy:1},
{k:"yacht",ic:"🛥️",n:"Yacht royal",p:1500000,pp:8,up:150000,min:18,roy:1},
{k:"jet",ic:"🛩️",n:"Jet privé",p:5000000,pp:9,up:400000,min:18,roy:1}];

/* ───── Réseaux sociaux : YouTube, TikTok, Instagram ─────
   mon = abonnés pour être rémunéré · rpm = € pour 1 000 vues · rv = vues par abonné · b = vues de base (même sans abonnés) · cv = abonnés gagnés par vue · pv = revenu passif par abonné et par an */
const LIFE_SOC=[
{k:"yt",ic:"▶️",n:"YouTube",col:"#ff3b3b",mon:1000,rpm:4,rv:.2,b:400,cv:.04,pv:.35,d:"Vidéos longues. Rémunéré dès 1 000 abonnés."},
{k:"tt",ic:"🎵",n:"TikTok",col:"#22d3ee",mon:10000,rpm:.8,rv:.45,b:700,cv:.04,pv:.08,d:"Vidéos courtes, très virales. Rémunéré dès 10 000 abonnés."},
{k:"ig",ic:"📸",n:"Instagram",col:"#f472b6",mon:5000,rpm:2,rv:.3,b:350,cv:.04,pv:.2,d:"Photos et reels. Partenariats dès 5 000 abonnés."}];
const LIFE_VID=[
{k:"vlog",ic:"🎥",n:"Vlog du quotidien",s:"Facile, public fidèle",f:L=>L.l*.35+L.p*.25+L.s*.1,tal:["stage","music"]},
{k:"fun",ic:"😂",n:"Sketch humoristique",s:"Peut faire le buzz",f:L=>L.s*.25+L.p*.2+L.l*.2,tal:["stage","lead"]},
{k:"game",ic:"🎮",n:"Gaming",s:"Parties et astuces",f:L=>L.s*.3+L.p*.2,tal:["tech"]},
{k:"tuto",ic:"📚",n:"Tuto / éducatif",s:"Public qui apprend",f:L=>L.s*.5,tal:["science","tech","hands","cook"]},
{k:"music",ic:"🎤",n:"Musique / danse",s:"Charme et talent",f:L=>L.l*.3+L.p*.2+L.h*.15,tal:["music","sport"]},
{k:"cook",ic:"🍳",n:"Cuisine / DIY",s:"Recettes et créations",f:L=>L.s*.2+L.p*.2+L.l*.15,tal:["cook","hands","art"]},
{k:"sport",ic:"💪",n:"Défi sportif",s:"Santé et performance",f:L=>L.h*.4+L.l*.15,tal:["sport"]},
{k:"drama",ic:"🔥",n:"Polémique / clash",s:"Gros buzz, gros risque de bad buzz",f:L=>L.p*.1+L.l*.2+L.s*.15,tal:["lead","stage"]}];
const lifeNum=n=>{n=Math.round(n);return n>=1e6?(n/1e6).toFixed(1).replace(".0","")+" M":n>=1e4?Math.round(n/1e3)+" k":n>=1e3?(n/1e3).toFixed(1).replace(".0","")+" k":String(n)};
const lifeSocAll=L=>(L.soc=L.soc||{});
function lifeSocTot(L){return Object.values(L.soc||{}).reduce((s,x)=>s+(x.f||0),0)}
function lifeSocScale(L,k){Object.values(lifeSocAll(L)).forEach(x=>{x.f=Math.max(0,Math.round(x.f*k))});if(k<1&&L.fmu)L.fame=lifeK((L.fame||0)-Math.round((1-k)*30))}

/* ───── FAME : jauge de célébrité (apparaît quand on est assez connu) ─────
   Elle monte avec les abonnés (plancher), les vidéos virales, les interviews et le livre ; elle redescend doucement sans actualité. */
const LIFE_FAME_AT=5000;
const lifeFameFloor=L=>{const t=lifeSocTot(L);return t<3000?0:lifeK(Math.round((Math.log10(t)-3.3)*25),0,98)};
const lifeFameRank=f=>f<15?"Visage connu des internautes":f<35?"Petite célébrité":f<60?"Célébrité":f<85?"Star":"Icône mondiale";
function lifeFameAdd(L,n){if(!L.fmu||!n)return;if(n>0)n=Math.round(n*Math.max(0,LIFEMUL));L.fame=lifeK((L.fame||0)+n)}
function lifeFameSync(L){if(L.fmu)L.fame=Math.max(L.fame||0,lifeFameFloor(L))}
function lifeFameChk(L,silent){
  if(L.fmu||lifeSocTot(L)<LIFE_FAME_AT)return"";
  L.fmu=1;L.fame=Math.max(L.fame||0,lifeFameFloor(L),8);
  if(silent)return"";
  L.kn=1;return" 🌟 On commence à te reconnaître dans la rue : ta jauge de Fame apparaît ! Interviews et livre sont maintenant à ta portée.";
}
/* Passage d'année : abonnés qui évoluent, revenus des anciennes vidéos. Renvoie l'argent gagné. */
function lifeSocYear(L){
  let inc=0,act=0;
  LIFE_SOC.forEach(pl=>{const S=lifeSocAll(L)[pl.k];if(!S)return;
    if(S.py)act=1;
    if(S.v>0){S.f=Math.round(S.f*(S.py?1.03:.93));if(S.f>=pl.mon)inc+=Math.round(S.f*pl.pv)}
    S.py=0});
  const u=lifeFameChk(L);if(u)lifeLog(u.trim(),"good",1,"🌟");
  if(L.fmu)L.fame=Math.max(lifeFameFloor(L),(L.fame||0)-(act?3:5));
  return inc+lifeBkYear(L);
}
const LIFE_MS=[100,1000,10000,100000,1000000,10000000];
function lifeSocMile(pl,S){
  let t="";
  while(S.ms<LIFE_MS.length&&S.f>=LIFE_MS[S.ms]){
    const n=LIFE_MS[S.ms++];t+=` 🏆 Cap des ${lifeNum(n)} abonnés sur ${pl.n} !`;lifeEf({p:n>=100000?12:n>=10000?8:4});if(n>=100000)lifeFx(80);if(n>=100000)lifeFameAdd(LIFE,n>=1e6?8:4)}
  if(!S.mo&&S.f>=pl.mon){S.mo=1;t+=` 💶 Tu es désormais rémunéré·e sur ${pl.n} !`;lifeEf({p:4})}
  if(t)LIFE.kn=1;
  return t;
}
function lifePost(pl,ty,bonus){
  const L=LIFE,S=lifeSocAll(L)[pl.k],m=Math.max(0,LIFEMUL);
  const q=lifeK(Math.round(ty.f(L)*1.4+lifeR(0,40)+(ty.tal.includes(L.tal)?14:0)+(bonus||0)+Math.min(15,Math.log10(S.v+1)*5)),0,140);
  let mult=lifeR(60,150)/100,viral=lifeC(.025+q/1800+lifeLuck(L)/3+(ty.k==="drama"?.03:0));
  if(viral)mult*=lifeR(8,30);
  if(ty.k==="drama")mult*=1.8;
  const views=Math.round((S.f*pl.rv+pl.b)*(.35+q/55)*mult);
  const gain=Math.round(views*pl.cv*(.4+q/90)*m/(1+S.f/3e6)),rev=S.f>=pl.mon?Math.round(views/1000*pl.rpm*m):0;
  S.v++;S.w+=views;S.f=Math.min(5e8,S.f+gain);S.py=1;S.inc+=rev;L.money+=rev;
  let t=`${ty.ic} ${ty.n} sur ${pl.n} : ${lifeNum(views)} vues, +${lifeNum(gain)} abonnés${rev?`, +${lifeMoney(rev)}`:""}. `;
  if(viral){lifeEf({p:10});L.kn=1;lifeFx(60);t+="ÇA EXPLOSE ! Ta vidéo devient virale, ton téléphone ne s’arrête plus de vibrer."}
  else if(q>=75){lifeEf({p:5});t+="Un vrai succès : les commentaires sont enthousiastes."}
  else if(q>=40){lifeEf({p:2});t+="Une vidéo correcte, appréciée par ta communauté."}
  else{lifeEf({p:-2});t+="Un flop : presque personne n’a regardé."}
  if(ty.k==="drama"&&lifeC(.3)){const loss=Math.round(S.f*.1);S.f-=loss;lifeEf({p:-6});t+=` Mais la polémique tourne mal : bad buzz, −${lifeNum(loss)} abonnés.`}
  t+=lifeSocMile(pl,S);
  const fu=lifeFameChk(L);lifeFameSync(L);if(viral)lifeFameAdd(L,5);else if(q>=75)lifeFameAdd(L,1);
  return t+fu;
}
function lifeSocPop(pl){
  return{d:"Quel contenu publies-tu ?",p:L=>{const S=lifeSocAll(L)[pl.k];return{ic:pl.ic,t:`${pl.n} : ${lifeNum(S.f)} abonnés. Quel contenu publies-tu ?`,
    o:LIFE_VID.map(ty=>({l:`${ty.ic} ${ty.n}`,s:ty.s,r:L=>lifePost(pl,ty,0)})).concat([{l:"🎬 Gros projet filmé",s:"Matériel et montage : meilleure qualité",c:500,r:L=>lifePost(pl,lifeP(LIFE_VID),18)}])}}}
}

/* ───── état ───── */
const lifeCt=L=>LIFE_C.find(c=>c.k===L.c)||LIFE_C[0];
const lifeNm=(L,g)=>lifeP(lifeCt(L)[g==="f"?"w":"m"]);
const lifeMoney=n=>{const c=lifeCt(LIFE);return(n<0?"−":"")+Math.abs(Math.round(n)).toLocaleString("fr-FR")+" "+c.cur};
const lifeStage=a=>a<2?"Nouveau-né":a<5?"Bambin":a<13?"Enfant":a<18?"Ado":a<30?"Jeune adulte":a<50?"Adulte":a<65?"Quinqua+":a<80?"Retraité·e":"Grand âge";
const lifeNet=L=>L.money+L.assets.reduce((s,x)=>s+x.v,0);
const lifeSave=()=>{LIFE&&LIFE.alive&&lifeSet(LIFE_KEY,LIFE)};
const lifeRN=r=>r.n+(r.ln?" "+r.ln:""),
  lifeLabel=r=>{const y=LIFE&&LIFE.roy;if(y){if(r.t==="par")return r.g==="f"?"Reine":"Roi";if(r.t==="sib"||r.t==="kid")return r.g==="f"?"Princesse":"Prince";if(r.t==="sp"&&y.cr)return r.g==="f"?"Reine consort":"Prince consort"}return lifeLabel0(r)},
  lifeLabel0=r=>r.t==="par"?(r.g==="f"?"Mère":"Père"):r.t==="sib"?(r.g==="f"?"Sœur":"Frère"):r.t==="fr"?(r.g==="f"?"Amie":"Ami"):r.t==="pt"?(r.g==="f"?"Petite amie":"Petit ami"):r.t==="sp"?(r.g==="f"?"Épouse":"Époux"):(r.g==="f"?"Fille":"Fils");
const lifeJob=L=>L.job&&LIFE_JOBS.find(j=>j.k===L.job.k);
const lifeFam=(L,t)=>L.rel.filter(r=>r.t===t&&r.al);

function lifeLog(t,tn,k,ic){const L=LIFE;L.log.push({a:L.age,t,tn:tn||"",k:k?1:0,ic:ic||""});L.log.length>700&&L.log.shift()}
function lifeEf(o){const L=LIFE;let d=0;
  if(LIFEMUL!==1){o=Object.assign({},o);["h","p","s","l"].forEach(k=>{if(o[k]>0)o[k]=Math.round(o[k]*LIFEMUL)})}
  if(o.h){L.h=lifeK(L.h+o.h);d+=o.h/2}
  if(o.p){L.p=lifeK(L.p+o.p);d+=o.p}
  if(o.s){L.s=lifeK(L.s+o.s);d+=o.s/2}
  if(o.l){L.l=lifeK(L.l+o.l);d+=o.l/2}
  if(o.m){L.money+=o.m;d+=o.m/1500}
  L.d=(L.d||0)+d}
const lifeLuck=L=>L.tr.includes("luck")?.08:0;
const lifeTalCrime=L=>L.tal==="crime"?.15:0,
  lifeTalJob=(L,x)=>{const t=L.tal&&LIFE_TAL.find(z=>z.k===L.tal);return !!t&&t.jobs.includes(x.k)};
function lifeAddRel(t,g,age,rel,n){const L=LIFE;const r={id:++L.rid,t,g,n:n||lifeNm(L,g),ln:(t==="par"||t==="sib"||t==="kid")?L.last:"",age,rel,al:1,tc:0};L.rel.push(r);return r}
const lifePartner=L=>L.rel.find(r=>(r.t==="pt"||r.t==="sp")&&r.al);

/* ───── événements ─────
   fx:1 = toujours à cet âge · o = choix (l = libellé, c = coût, ok = condition, r = résultat) · r = événement automatique · m:1 = moment clé */
const LIFE_EV=[
{k:"words",a:[1,1],fx:1,ic:"🗣️",r:L=>{lifeEf({p:3});return`Tu prononces ton premier mot : « ${lifeP(["maman","papa","gâteau","non","encore","chien"])} ». Toute la famille applaudit.`}},
{k:"school",a:[6,6],fx:1,ic:"🎒",r:L=>{lifeEf({p:2,s:3});return"Premier jour d’école : cartable sur le dos, tu découvres la cour de récré."}},
{k:"middle",a:[11,11],fx:1,ic:"🏫",r:L=>{lifeEf({s:2});return"Entrée au collège : nouveaux profs, nouveaux visages, casier à clé."}},
{k:"high",a:[15,15],fx:1,ic:"🎓",r:L=>{lifeEf({s:2});return"Entrée au lycée. On commence à te demander ce que tu veux faire plus tard."}},
{k:"bac",a:[18,18],fx:1,ic:"📝",m:1,r:L=>{
  const ok=lifeC(lifeK(.5+L.s/180+(L.flags.rev?.15:0)+lifeLuck(L),0,.97));
  if(ok){L.edu=1;lifeEf({p:8});lifeFx(40);if(!L.field)L.q.unshift("bacfield");return"Tu as eu ton baccalauréat ! Toute la famille est fière."}
  L.flags.bacFail=1;lifeEf({p:-8});return"Tu as raté le bac… Tu pourras le repasser dans l’onglet Activités."}},
{k:"bacfield",a:[0,200],nr:1,ic:"🧭",if:L=>!L.field,t:L=>"Choisis le domaine dans lequel tu te spécialiseras si tu fais des études supérieures. Attention : seuls les métiers de ce domaine te seront ouverts ensuite (les métiers qui ne demandent pas d’études supérieures restent accessibles à tous).",o:LIFE_FLD.map(f=>({l:`${f.ic} ${f.n} (${f.d})`,r:L=>{L.field=f.k;lifeEf({p:3});return`Tu choisis le domaine « ${f.n} ». Si tu poursuis tes études, ce sera dans cette voie.`}}))},
{k:"afterbac",a:[18,18],fx:1,ic:"🧭",t:L=>"Le lycée, c’est fini. Que fais-tu maintenant ?",o:[
  {l:"🎓 Entrer à l’université (Licence, 3 ans)",ok:L=>L.edu>=1,r:L=>{L.study={t:2,left:3,fee:3000};return"Tu t’inscris à l’université pour préparer une Licence"+lifeFN(L)+"."}},
  {l:"💼 Chercher du travail",r:L=>"Direction le monde du travail : va voir l’onglet Carrière."},
  {l:"🌍 Partir voyager un an (2 000)",c:2000,r:L=>{lifeEf({p:12,s:3});if(lifeC(.7)){const r=lifeAddRel("fr",lifeP(["m","f"]),lifeR(18,25),55);return`Un an sac au dos : tu reviens transformé·e et tu t’es fait un·e ami·e, ${r.n}.`}return"Un an sac au dos : tu reviens transformé·e, les poches vides."}}]},
{k:"nextstudy",a:[0,200],nr:1,ic:"🎓",t:L=>`Tu as décroché ton diplôme de ${LIFE_EDU[L.edu]}. Tu continues les études ?`,o:[
  {l:"📚 Oui, je continue",r:L=>{if(L.edu===2){L.study={t:3,left:2,fee:4000};return"Tu t’inscris en Master"+lifeFN(L)+"."}L.study={t:4,left:3,fee:2000};return"Tu te lances dans un doctorat (ou en médecine)"+lifeFN(L)+"."}},
  {l:"💼 Non, place au travail",r:L=>"Tu te lances dans la vie active."}]},

/* enfance / ado */
{k:"sib",a:[2,10],once:1,w:.8,ic:"👶",m:1,if:L=>lifeFam(L,"par").some(r=>r.g==="f"&&r.age<42),r:L=>{const g=lifeP(["m","f"]),r=lifeAddRel("sib",g,0,70);lifeEf({p:2});return`Ta famille s’agrandit : ${r.n} vient de naître. Tu as ${g==="f"?"une petite sœur":"un petit frère"}, et un bébé tout fripé à regarder dormir.`}},
{k:"pet",a:[6,13],once:1,ic:"🐾",t:L=>"Tes parents te proposent d’adopter un animal.",o:[
  {l:"🐶 Un chien",r:L=>{L.flags.pet=1;lifeEf({p:8});return"Tu adoptes un chien. Il dort sur ton lit dès la première nuit."}},
  {l:"🐱 Un chat",r:L=>{L.flags.pet=1;lifeEf({p:8});return"Tu adoptes un chat qui te traite comme son employé."}},
  {l:"Non merci",r:L=>"Pas d’animal pour toi."}]},
{k:"kidfight",a:[6,12],w:1.2,ic:"😠",t:L=>"Un élève se moque de toi dans la cour.",o:[
  {l:"😤 Lui répondre",r:L=>{if(lifeC(.5)){lifeEf({p:5});return"Ta réponse fait rire tout le monde : il n’a plus rien dit."}lifeEf({p:-5});return"Il te répond pire. Ça t’a trotté dans la tête toute la journée."}},
  {l:"🙄 Ignorer",r:L=>{lifeEf({p:-1});return"Tu fais comme si de rien n’était."}},
  {l:"🧑‍🏫 En parler à la maîtresse",r:L=>{lifeEf({p:2});return"La maîtresse règle ça. Tu te sens écouté·e."}}]},
{k:"play",a:[7,12],once:1,w:.8,ic:"🎭",t:L=>"On te propose le rôle principal de la pièce de l’école.",o:[
  {l:"🌟 Accepter",r:L=>{if(lifeC(.6+L.l/400)){lifeEf({p:8,l:2});return"Tu as été génial·e ! Standing ovation de la salle des fêtes."}lifeEf({p:-6});return"Trou de mémoire en plein milieu. Les rires… tu t’en souviendras longtemps."}},
  {l:"Refuser",r:L=>"Tu laisses ta place à quelqu’un d’autre."}]},
{k:"games",a:[9,15],once:1,w:.8,ic:"🎮",t:L=>"Ton cousin t’invite à passer le week-end sur ses jeux vidéo.",o:[
  {l:"🎮 Jouer non-stop",r:L=>{lifeEf({p:7,s:-2,h:-2});return"Week-end légendaire. Tes yeux et tes devoirs s’en souviennent."}},
  {l:"📖 Rester lire",r:L=>{lifeEf({s:3,p:1});return"Tu lis un roman entier. Le calme a du bon."}}]},
{k:"bully",a:[8,16],w:1,ic:"🥊",t:L=>"Un grand de ton école te cherche des ennuis.",o:[
  {l:"👊 Se battre",r:L=>{if(lifeC(.4+L.h/250)){lifeEf({p:6});return"Tu as tenu bon : plus personne ne t’embête."}lifeEf({h:-8,p:-5});return"Tu as pris une raclée. Aïe."}},
  {l:"🗣️ En parler à un adulte",r:L=>{lifeEf({p:2});return"Un adulte intervient. Le problème est réglé."}},
  {l:"🏃 Éviter le coin",r:L=>{lifeEf({p:-2});return"Tu changes de trajet pour l’éviter."}}]},
{k:"growth",a:[12,16],once:1,ic:"📏",r:L=>{const d=lifeR(-6,10);lifeEf({l:d});return d>=0?"Poussée de croissance : tu as changé, on te le dit partout.":"Ta puberté est… compliquée. Les photos de cette époque resteront dans un tiroir."}},
{k:"cheat",a:[12,17],w:1.1,ic:"📄",t:L=>"Gros contrôle demain, et tu n’as presque rien révisé.",o:[
  {l:"🤫 Tricher",r:L=>{if(lifeC(.55)){lifeEf({p:3});return"Pas vu, pas pris. Note correcte (et petit remords)."}lifeEf({p:-7,s:-1});return"Tu t’es fait attraper : zéro et convocation chez le proviseur."}},
  {l:"📚 Réviser toute la nuit",r:L=>{lifeEf({s:3,h:-1});L.flags.rev=1;return"Nuit blanche, mais tu as compris des choses. Bonne note."}},
  {l:"🛌 Dormir tranquille",r:L=>{lifeEf({p:2,s:-1});return"Tu dors comme un bébé. La note, un peu moins."}}]},
{k:"crush",a:[13,17],w:1.3,ic:"💘",t:L=>"Quelqu’un te plaît beaucoup au lycée.",o:[
  {l:"💬 Se déclarer",r:L=>{const g=L.i==="b"?lifeP(["m","f"]):L.i;if(lifeC(.3+L.l/250+lifeLuck(L))){const r=lifeAddRel("pt",g,L.age+lifeR(-1,1),60);L.flags.love=1;lifeEf({p:12});return`${r.n} dit oui ! Premier amour, premières mains qui se frôlent.`}lifeEf({p:-6});return"Réponse : « Je te vois juste comme un·e ami·e. » Aïe."}},
  {l:"🙈 Garder ça pour toi",r:L=>{lifeEf({p:-2});return"Tu gardes le secret. Peut-être une autre fois."}}]},
{k:"partyteen",a:[14,17],w:1.1,ic:"🎉",t:L=>"Une grosse soirée est organisée chez un copain.",o:[
  {l:"🕺 J’y vais",r:L=>{lifeEf({p:7});if(lifeC(.15)){lifeEf({h:-6});return"Super soirée… mais tu rentres malade."}return"Soirée inoubliable avec toute la classe."}},
  {l:"🏠 Je reste chez moi",r:L=>{lifeEf({p:-1,s:1});return"Tu restes chez toi. Série et canapé."}}]},
{k:"smoke",a:[14,30],once:1,w:.7,ic:"🚬",t:L=>"Quelqu’un te propose une cigarette.",o:[
  {l:"😮‍💨 Essayer",r:L=>{lifeEf({p:2,h:-3});if(lifeC(.5)){L.flags.smoke=1;return"Tu essaies… et tu continues. Ta santé va s’en ressentir."}return"Tu essaies, ça te dégoûte. Une fois suffit."}},
  {l:"🚫 Refuser",r:L=>{lifeEf({p:1});return"Non merci. Tu respires mieux."}}]},
{k:"divorce",a:[6,16],once:1,w:.35,ic:"💔",if:L=>lifeFam(L,"par").length===2,r:L=>{lifeEf({p:-12});return"Tes parents se séparent. Les week-ends se font en deux morceaux."}},

/* adulte */
{k:"newfriend",a:[8,85],w:2,ic:"🤝",if:L=>lifeFam(L,"fr").length<6,pre:L=>{const g=lifeP(["m","f"]);return{g,n:lifeNm(L,g),a:Math.max(5,L.age+lifeR(-3,3))}},t:L=>`${L.pc.n} veut devenir ${L.pc.g==="f"?"ton amie":"ton ami"}. Vous avez plein de points communs.`,o:[
  {l:"🤝 Accepter",r:L=>{lifeAddRel("fr",L.pc.g,L.pc.a,50,L.pc.n);lifeEf({p:4});return`Tu as un${L.pc.g==="f"?"e nouvelle amie":" nouvel ami"} : ${L.pc.n}.`}},
  {l:"Décliner poliment",r:L=>"Tu préfères garder ton cercle actuel."}]},
{k:"friendmoney",a:[16,80],w:1,ic:"💸",if:L=>lifeFam(L,"fr").length>0,pre:L=>({id:lifeP(lifeFam(L,"fr")).id,m:lifeR(2,8)*100}),t:L=>{const r=L.rel.find(x=>x.id===L.pc.id);return`${r.n} te demande de lui prêter ${lifeMoney(L.pc.m)}.`},o:[
  {l:"💶 Prêter l’argent",ok:L=>L.money>=L.pc.m,r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);L.money-=L.pc.m;r.rel=lifeK(r.rel+15);if(lifeC(.5)){L.money+=L.pc.m;return`${r.n} te rembourse, avec un petit mot gentil.`}return`${r.n} te remercie… et ne te rembourse jamais.`}},
  {l:"🙅 Refuser",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel-12);return`${r.n} fait la tête quelque temps.`}}]},
{k:"lotto",a:[18,95],w:.9,ic:"🎟️",t:L=>"Un ticket à gratter à 10 s’offre à toi au bureau de tabac.",o:[
  {l:"🎟️ Gratter",c:10,r:L=>{const x=Math.random()-lifeLuck(L);if(x<.02){const g=lifeR(8000,50000);L.money+=g;lifeFx(90);return`JACKPOT ! Tu gagnes ${lifeMoney(g)} !`}if(x<.2){const g=lifeR(20,200);L.money+=g;return`Petit gain de ${lifeMoney(g)}. Mieux que rien.`}return"Perdu. Comme d’habitude."}},
  {l:"Passer",r:L=>"Tu gardes tes sous."}]},
{k:"robbery",a:[18,85],w:.5,ic:"🥷",r:L=>{const m=Math.min(Math.max(L.money,0),lifeR(200,2500));lifeEf({m:-m,p:-6});return`Tu te fais cambrioler : ${lifeMoney(m)} envolés et un sentiment d’insécurité.`}},
{k:"accident",a:[16,85],w:.3,ic:"🚑",r:L=>{const d=lifeR(5,24);lifeEf({h:-d,p:-5});L.cause="a été victime d’un accident";return d>17?`Grave accident ! Hospitalisation longue (${d} points de santé perdus).`:`Un accident t’envoie à l’hôpital quelques jours. Ça aurait pu être pire.`}},
{k:"illness",a:[20,95],w:L=>.35+(L.flags.smoke?.5:0)+(L.h<45?.5:0)+(L.age>60?.4:0),ic:"🤒",r:L=>{const d=lifeR(4,14);lifeEf({h:-d,p:-4});L.flags.sick=1;L.cause="est mort·e d’une maladie";return`Tu tombes malade (${d} points de santé perdus). Un tour chez le docteur dans l’onglet Activités ?`}},
{k:"joboffer",a:[22,58],w:.9,ic:"📨",if:L=>!!L.job&&!L.jail,t:L=>"Un concurrent te propose un poste mieux payé, mais tu repars de zéro dans l’équipe.",o:[
  {l:"✅ Accepter (+20 %)",r:L=>{L.job.mult=(L.job.mult||1)*1.2;L.job.yrs=0;lifeEf({p:4});return"Tu changes d’entreprise avec un salaire plus généreux."}},
  {l:"🤝 Rester loyal·e",r:L=>{L.job.yrs++;return"Ton patron apprécie ta fidélité. Ça se saura."}}]},
{k:"boss",a:[18,60],w:1,ic:"😡",if:L=>!!L.job&&!L.jail,t:L=>"Ton chef t’accuse d’une erreur qui n’est pas la tienne.",o:[
  {l:"🗣️ Tenir tête",r:L=>{if(lifeC(.5)){L.job.yrs++;lifeEf({p:4});return"Tu as eu raison, et ça a fait du bruit. Respect."}lifeEf({p:-6});if(lifeC(.35)){L.job=null;return"Ça a dégénéré : tu es licencié·e."}return"Ça a mal tourné. L’ambiance est glaciale."}},
  {l:"😶 Encaisser",r:L=>{lifeEf({p:-5});return"Tu avales ta fierté. Ça te reste en travers."}}]},
{k:"layoff",a:[20,62],w:.45,ic:"📦",if:L=>!!L.job&&!L.jail,r:L=>{const j=lifeJob(L);L.job=null;lifeEf({p:-8});return`Ton entreprise supprime des postes : tu perds ton emploi (${j.n}).`}},
{k:"burnout",a:[22,62],w:L=>L.p<45?3:0,ic:"🪫",if:L=>!!L.job&&!L.jail,r:L=>{lifeEf({h:-10,p:-10});return"Burn-out. Ton corps dit stop : arrêt maladie forcé."}},
{k:"abroad",a:[20,45],once:1,w:.6,ic:"✈️",t:L=>"On te propose de t’installer dans un autre pays pour une grande opportunité.",pre:L=>({c:lifeP(LIFE_C.filter(c=>c.k!==L.c)).k}),o:[
  {l:"🌍 Partir",r:L=>{const c=LIFE_C.find(x=>x.k===L.pc.c);L.c=c.k;lifeEf({p:8,s:3});L.money+=lifeR(500,3000);return`Tu t’installes en ${c.n}${lifeFlT(c)}. Nouvelle langue, nouveau départ.`}},
  {l:"Rester ici",r:L=>"Tu préfères rester chez toi."}]},
{k:"midlife",a:[40,50],once:1,w:3,ic:"🌀",t:L=>"Crise de la quarantaine. Tu te demandes ce que tu fais de ta vie.",o:[
  {l:"🏎️ Cabriolet rouge (−12 000)",c:12000,r:L=>{lifeEf({p:10,l:2});return"Tu te paies un cabriolet. Le vent dans les cheveux (qui restent)."}},
  {l:"🛋️ Thérapie (−1 500)",c:1500,r:L=>{lifeEf({p:8,s:2});return"La thérapie t’aide à y voir clair."}},
  {l:"🤷 Rien du tout",r:L=>{lifeEf({p:-4});return"Tu serres les dents et tu continues."}}]},
{k:"viral",a:[16,45],once:1,w:.5,ic:"📱",t:L=>"Une vidéo de toi devient virale !",o:[
  {l:"🚀 Surfer sur la vague",r:L=>{lifeEf({p:6});const g=lifeR(500,8000);L.money+=g;return`Collabs, interviews, sponsors : tu empoches ${lifeMoney(g)}.`}},
  {l:"🙈 Fermer ton compte",r:L=>{lifeEf({p:1});return"Tu disparais des réseaux. Tranquillité retrouvée."}}]},
{k:"scam",a:[55,95],w:.7,ic:"📞",r:L=>{const m=Math.min(Math.max(L.money,0),lifeR(500,4000));lifeEf({m:-m,p:-5});return`Un faux conseiller bancaire t’arnaque : ${lifeMoney(m)} partis.`}},
{k:"talent",a:[8,40],once:1,w:.6,ic:"🎯",if:L=>!L.tal,r:L=>{const t=lifeP(["s","l","h"]);lifeEf(t==="s"?{s:8,p:3}:t==="l"?{l:6,p:3}:{h:8,p:3});return t==="s"?"Tu découvres que tu as un vrai talent pour comprendre vite.":t==="l"?"Un coup de cœur coiffure/style change ton allure.":"Tu te découvres un talent sportif inattendu."}},
{k:"celeb",a:[12,85],w:.4,ic:"🌟",r:L=>{lifeEf({p:5});return"Tu croises une célébrité dans la rue et elle t’adresse un sourire."}},
{k:"pfight",a:[18,80],w:1.2,ic:"🌩️",if:L=>!!lifePartner(L),pre:L=>({id:lifePartner(L).id}),t:L=>{const r=L.rel.find(x=>x.id===L.pc.id);return`Grosse dispute avec ${r.n} pour une histoire de vaisselle (en réalité, c’est plus profond).`},o:[
  {l:"🕊️ S’excuser",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+5);return`Tu fais le premier pas. ${r.n} apprécie.`}},
  {l:"😤 Camper sur tes positions",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel-15);lifeEf({p:-3});return`Silence radio pendant plusieurs jours avec ${r.n}.`}}]},
{k:"temptation",a:[20,70],w:.6,ic:"😈",if:L=>!!lifePartner(L),pre:L=>({id:lifePartner(L).id}),t:L=>"Quelqu’un de séduisant te fait beaucoup de charme.",o:[
  {l:"💋 Céder à la tentation",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);if(lifeC(.55)){r.rel=lifeK(r.rel-45);lifeEf({p:-8});return`${r.n} découvre tout. La confiance est brisée.`}lifeEf({p:3});return"Personne n’en saura jamais rien. Mais toi, si."}},
  {l:"💍 Rester fidèle",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+4);lifeEf({p:2});return"Tu refuses. Ta conscience est tranquille."}}]},
{k:"kidsick",a:[20,62],w:1.1,ic:"🤧",if:L=>lifeFam(L,"kid").some(r=>r.age<12),pre:L=>({id:lifeP(lifeFam(L,"kid").filter(r=>r.age<12)).id}),t:L=>{const r=L.rel.find(x=>x.id===L.pc.id);return`${r.n} a de la fièvre en pleine nuit. Que fais-tu ?`},o:[
  {l:"🩺 Aller aux urgences (−150)",c:150,r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+8);lifeEf({p:1});return`Rien de grave : ${r.n} est soigné·e et rassuré·e. Tu as bien fait.`}},
  {l:"🛏️ Attendre le matin",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);if(lifeC(.3)){r.rel=lifeK(r.rel-8);lifeEf({p:-4});return`La fièvre grimpe pendant la nuit. ${r.n} t’en veut un peu, et tu t’en veux beaucoup.`}return`La fièvre est tombée au petit matin. Ouf.`}}]},
{k:"kidproud",a:[24,70],w:1,ic:"🏅",if:L=>lifeFam(L,"kid").some(r=>r.age>=6&&r.age<=17),r:L=>{const r=lifeP(lifeFam(L,"kid").filter(x=>x.age>=6&&x.age<=17));r.rel=lifeK(r.rel+10);lifeEf({p:6});return`${r.n} rentre à la maison avec un très beau bulletin. Ton cœur de parent déborde de fierté.`}},
{k:"retire",a:[65,65],fx:1,ic:"🏖️",m:1,r:L=>{if(L.roy){lifeEf({p:2});return"On te parle de repos, mais le devoir royal ne prend jamais de retraite."}const j=lifeJob(L);L.ret=1;L.pension=Math.max(9000,Math.round(((L.job&&L.job.last)||L.lastSal||0)*.5));if(j)lifeLog(`Dernier jour de travail : fin de carrière en tant que ${j.L[L.job.lv][0]}.`,"",0,"👋");L.job=null;L.study=null;lifeEf({p:6});return`Tu prends ta retraite : ${lifeMoney(L.pension)} par an.`}},
{k:"grand",a:[58,92],once:1,w:3,ic:"👨‍👩‍👧",if:L=>lifeFam(L,"kid").some(r=>r.age>=22),m:1,r:L=>{lifeEf({p:10});return"Tu deviens grand-parent ! Un petit bout de toi dans le monde, encore."}},
{k:"wise",a:[70,95],w:1,ic:"🧓",r:L=>{lifeEf({p:4});return"Tu racontes tes souvenirs aux plus jeunes : ils t’écoutent la bouche ouverte."}},
{k:"fall",a:[75,100],w:1,ic:"🦴",r:L=>{lifeEf({h:-lifeR(4,12),p:-3});L.cause="a fait une chute fatale";return"Une mauvaise chute à la maison. La rééducation sera longue."}},

/* ───── nouveaux événements ───── */
{k:"lostkid",a:[4,10],once:1,w:.8,ic:"🛒",t:L=>"Dans un grand magasin, tu lâches la main de ton parent et tu te retrouves seul·e.",o:[
  {l:"😭 Pleurer à pleins poumons",r:L=>{lifeEf({p:-3});return"Un employé te ramène en deux minutes, avec une sucette en prime."}},
  {l:"🙋 Demander à un vendeur",r:L=>{lifeEf({p:2,s:1});return"Tu gardes ton calme : on t’appelle au micro et tes parents arrivent."}},
  {l:"🔎 Chercher tout seul·e",r:L=>{if(lifeC(.5)){lifeEf({p:3});return"Tu retrouves ta famille au rayon jouets. Fier·ère de toi !"}lifeEf({p:-3});return"Tu t’enfonces dans le magasin… jusqu’à ce qu’on te retrouve en larmes."}}]},
{k:"birthday",a:[5,16],w:1,ic:"🎂",t:L=>"C’est bientôt ton anniversaire. Comment le fêtes-tu ?",o:[
  {l:"🎈 Inviter toute la classe (−60)",c:60,r:L=>{lifeEf({p:8});return"Une fête de folie, des ballons partout et un gâteau qui n’a pas survécu."}},
  {l:"🍰 Un petit goûter en famille",r:L=>{lifeEf({p:4});return"Un goûter simple et chaleureux. Tu souffles tes bougies."}},
  {l:"🙃 Ne rien faire de spécial",r:L=>{lifeEf({p:-2});return"Une journée comme les autres."}}]},
{k:"science",a:[10,17],once:1,w:.7,ic:"🔬",t:L=>"Ton prof te propose de participer à un concours de sciences.",o:[
  {l:"🧪 Participer",r:L=>{if(lifeC(.3+L.s/200)){lifeEf({s:4,p:7});return"Ton projet remporte un prix ! Ton nom est affiché dans le couloir."}lifeEf({s:2,p:-1});return"Tu ne gagnes pas, mais tu as appris énormément."}},
  {l:"Pas intéressé·e",r:L=>"Tu laisses passer l’occasion."}]},
{k:"sportclub",a:[7,16],once:1,w:.8,ic:"🏅",t:L=>"Tes parents te proposent de t’inscrire dans un club.",o:[
  {l:"⚽ Un sport d’équipe",r:L=>{lifeEf({h:5,p:4});if(lifeC(.5)&&lifeFam(L,"fr").length<8){const g=lifeP(["m","f"]),r=lifeAddRel("fr",g,L.age+lifeR(-1,1),55);return`Tu t’éclates et tu te fais un·e pote : ${r.n}.`}return"Entraînements, matchs du samedi : tu adores."}},
  {l:"💃 Danse ou arts martiaux",r:L=>{lifeEf({h:4,l:3,p:3});return"Tu progresses vite et tu y gagnes en assurance."}},
  {l:"🎨 Un atelier artistique",r:L=>{lifeEf({s:3,p:4});return"Tu découvres que tu as de l’imagination à revendre."}},
  {l:"Rien du tout",r:L=>"Le canapé reste ton sport préféré."}]},
{k:"grandvisit",a:[5,14],w:1,ic:"🏡",r:L=>{lifeEf({p:5});return"Vacances chez tes grands-parents : confitures maison, parties de cartes et histoires du soir."}},
{k:"exchange",a:[15,17],once:1,w:.7,ic:"🌍",t:L=>"Ton lycée propose un échange scolaire à l’étranger (−800).",o:[
  {l:"✈️ Partir",c:800,r:L=>{lifeEf({s:3,p:7});if(lifeC(.6)&&lifeFam(L,"fr").length<8){const r=lifeAddRel("fr",lifeP(["m","f"]),L.age+lifeR(-1,1),55);return`Un séjour inoubliable : tu reviens avec une langue de plus et un·e ami·e, ${r.n}.`}return"Un séjour inoubliable : tu reviens avec quelques mots de plus en poche."}},
  {l:"Rester ici",r:L=>"Tu préfères ne pas quitter tes habitudes."}]},
{k:"driving",a:[17,20],once:1,w:1.5,ic:"🚗",t:L=>"Tu peux passer ton permis de conduire (−1 200).",o:[
  {l:"🚗 Passer le permis",c:1200,r:L=>{if(lifeC(.6+lifeLuck(L))){L.flags.lic=1;lifeEf({p:8});return"Permis du premier coup ! Tu as hâte de prendre le volant."}lifeEf({p:-5});return"Raté pour une toute petite erreur. Ce sera pour une prochaine fois."}},
  {l:"Plus tard",r:L=>"Tu prends le bus pour l’instant."}]},
{k:"summerjob",a:[16,19],once:1,w:1.2,ic:"☀️",r:L=>{const g=lifeR(500,1400);L.money+=g;lifeEf({p:3,s:1});return`Un job d’été t’apprend la vie : tu gagnes ${lifeMoney(g)} et le goût de l’indépendance.`}},
{k:"social",a:[12,25],w:1,ic:"📸",t:L=>"Tu hésites à poster un selfie sur les réseaux.",o:[
  {l:"📲 Poster",r:L=>{if(lifeC(.35+L.l/220)){lifeEf({p:6,l:1});return"Les likes pleuvent. Tu te sens pousser des ailes."}lifeEf({p:-4});return"Quelques commentaires méchants. Tu supprimes la photo."}},
  {l:"🙅 Garder pour toi",r:L=>{lifeEf({p:1});return"Tu préfères vivre sans les regards des autres."}}]},
{k:"neighbor",a:[20,80],w:.9,ic:"🔊",t:L=>"Ton voisin fait du bruit jusqu’à 3 h du matin.",o:[
  {l:"🚪 Aller lui parler",r:L=>{if(lifeC(.65)){lifeEf({p:3});return"Il s’excuse et baisse le son. Voisinage apaisé."}lifeEf({p:-3});return"La discussion tourne court. Il monte même le volume."}},
  {l:"📝 Faire une plainte",r:L=>{lifeEf({p:-1});return"La mairie s’en occupe, lentement."}},
  {l:"🎧 Mettre des bouchons",r:L=>{lifeEf({p:-1,h:-1});return"Tu t’en accommodes tant bien que mal."}}]},
{k:"inherit",a:[30,85],once:1,w:.4,ic:"📜",r:L=>{const g=lifeR(1500,18000);L.money+=g;lifeEf({p:2});return`Un lointain oncle t’a couché·e sur son testament : tu hérites de ${lifeMoney(g)}.`}},
{k:"marathon",a:[18,55],once:1,w:.6,ic:"🏃",t:L=>"Un ami te défie de courir un semi-marathon.",o:[
  {l:"🏃 Relever le défi",r:L=>{if(lifeC(.3+L.h/150)){lifeEf({h:6,p:8});return"Tu franchis la ligne d’arrivée, les jambes en coton. Quelle fierté !"}lifeEf({h:-5,p:-2});return"Tu abandonnes au 15e kilomètre, une cheville en vrac."}},
  {l:"🛋️ Pas pour moi",r:L=>"Tu l’encourages depuis le canapé."}]},
{k:"invest",a:[22,70],w:.7,ic:"📊",t:L=>"Un collègue te parle d’un investissement « sûr à 100 % ».",o:[
  {l:"💰 Investir 1 000",c:1000,r:L=>{if(lifeC(.4+lifeLuck(L)+(L.tal==="biz"?.12:0))){const g=lifeR(1800,3500);L.money+=g;lifeEf({p:4});return`Bonne pioche : ton placement te rapporte ${lifeMoney(g)}.`}lifeEf({p:-4});return"L’investissement s’effondre. « Sûr à 100 % », hein…"}},
  {l:"🧐 Se méfier",r:L=>{lifeEf({p:1});return"Si c’est trop beau pour être vrai, c’est que ça l’est."}}]},
{k:"moving",a:[20,50],w:.7,ic:"📦",t:L=>"Ton logement te paraît trop petit. Tu envisages de déménager (−1 500).",o:[
  {l:"🏙️ Prendre plus grand",c:1500,r:L=>{lifeEf({p:6});return"Nouveau quartier, nouvelles habitudes. Tu respires mieux."}},
  {l:"🛋️ Réaménager sur place",r:L=>{lifeEf({p:2});return"Un coup de peinture et un nouveau canapé : ça fait l’affaire."}}]},
{k:"fwedding",a:[22,65],w:.6,ic:"💒",if:L=>lifeFam(L,"fr").length>0,pre:L=>({id:lifeP(lifeFam(L,"fr")).id}),t:L=>{const r=L.rel.find(x=>x.id===L.pc.id);return`${r.n} se marie et t’invite à son mariage.`},o:[
  {l:"🎁 Y aller avec un beau cadeau (−150)",c:150,r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+14);lifeEf({p:6});return`Mariage magnifique : tu danses jusqu’au bout de la nuit avec ${r.n}.`}},
  {l:"✉️ S’excuser de ne pas pouvoir venir",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel-10);return`${r.n} est déçu${r.g==="f"?"e":""} de ne pas te voir.`}}]},
{k:"reunion",a:[30,60],once:1,w:.6,ic:"🥂",t:L=>"Une soirée de retrouvailles avec les anciens de ta classe est organisée.",o:[
  {l:"🥂 Y aller",r:L=>{lifeEf({p:6});if(lifeC(.5)&&lifeFam(L,"fr").length<8){const r=lifeAddRel("fr",lifeP(["m","f"]),L.age+lifeR(-2,2),50);return`Des fous rires et des souvenirs… tu renoues avec ${r.n}.`}return"Des fous rires et des souvenirs. Certains ont bien changé !"}},
  {l:"🙈 Éviter",r:L=>{lifeEf({p:-1});return"Tu préfères garder le passé où il est."}}]},
{k:"hobby",a:[14,70],w:.8,ic:"🎯",t:L=>"Tu as envie de te trouver un nouveau passe-temps.",o:[
  {l:"🎨 Peinture ou dessin",r:L=>{lifeEf({p:5,s:2});return"Tu remplis tes premières toiles. Ça apaise énormément."}},
  {l:"🎸 Instrument de musique",r:L=>{lifeEf({p:4,s:3});return"Tes voisins ont moins apprécié que toi tes débuts à la guitare."}},
  {l:"🌱 Jardinage",r:L=>{lifeEf({p:4,h:3});return"Tes tomates sont magnifiques. Un peu dures, mais magnifiques."}},
  {l:"🛋️ Aucun",r:L=>"Tu gardes tes soirées pour te reposer."}]},
{k:"pethealth",a:[8,90],w:.8,ic:"🐾",if:L=>!!L.flags.pet,t:L=>"Ton animal est malade et refuse de manger.",o:[
  {l:"🩺 Le soigner chez le véto (−200)",c:200,r:L=>{lifeEf({p:4});return"Il se rétablit vite. Il ronronne de bonheur (ou aboie, selon)."}},
  {l:"🍲 Attendre que ça passe",r:L=>{if(lifeC(.5)){lifeEf({p:1});return"Ça passe tout seul, heureusement."}L.flags.pet=0;lifeEf({p:-12});return"Il ne s’en remet pas. Ton cœur se brise."}}]},
{k:"tax",a:[22,85],w:.5,ic:"🧾",r:L=>{const m=Math.min(Math.max(L.money,0),lifeR(300,2500));lifeEf({m:-m,p:-3});return`Contrôle fiscal : une erreur de déclaration te coûte ${lifeMoney(m)}.`}},
{k:"bonus",a:[22,62],w:.7,ic:"🎁",if:L=>!!L.job&&!L.jail,r:L=>{const j=lifeJob(L),m=Math.round(j.L[L.job.lv][1]*(j.v?.05:.08));L.money+=m;lifeEf({p:4});return`Une prime exceptionnelle de ${lifeMoney(m)} tombe sur ton compte.`}},
{k:"colleague",a:[21,60],w:.9,ic:"🍻",if:L=>!!L.job&&!L.jail,t:L=>"Tes collègues organisent un after-work ce soir.",o:[
  {l:"🍻 Y aller (−40)",c:40,r:L=>{lifeEf({p:4});if(lifeC(.2)){L.job.yrs++;return"Bonne ambiance ! Tu te rapproches de la direction au passage."}return"Bonne ambiance et de bons souvenirs."}},
  {l:"🏠 Rentrer chez toi",r:L=>{lifeEf({p:1});return"Une soirée au calme."}}]},
{k:"stranger",a:[16,85],w:.9,ic:"🆘",t:L=>"Un inconnu en difficulté te demande de l’aide dans la rue.",o:[
  {l:"🤝 L’aider",r:L=>{lifeEf({p:4});if(lifeC(.3)){const g=lifeR(50,300);L.money+=g;return`Il te remercie chaleureusement, et insiste pour te donner ${lifeMoney(g)}.`}return"Un grand sourire et un « merci » sincère. Ça fait du bien."}},
  {l:"🚶 Passer ton chemin",r:L=>{lifeEf({p:-2});return"Tu continues ta route, un peu mal à l’aise."}}]},
{k:"wallet",a:[14,85],w:.7,ic:"👛",t:L=>"Tu trouves un portefeuille bien garni sur un banc.",o:[
  {l:"🏛️ Le rapporter au commissariat",r:L=>{lifeEf({p:3});if(lifeC(.35)){const g=lifeR(50,400);L.money+=g;return`Le propriétaire est ravi et te remet ${lifeMoney(g)} de récompense.`}return"Tu as fait ce qu’il fallait. Ta conscience te remercie."}},
  {l:"💶 Garder l’argent",r:L=>{const g=lifeR(100,600);L.money+=g;lifeEf({p:-2});return`Tu empoches ${lifeMoney(g)}. Tu n’es pas très fier·ère de toi.`}}]},
{k:"concert",a:[14,60],w:.9,ic:"🎤",t:L=>"Ton artiste préféré·e passe en concert près de chez toi.",o:[
  {l:"🎟️ Prendre une place (−90)",c:90,r:L=>{lifeEf({p:7});return"Une soirée magique, la voix cassée au retour."}},
  {l:"📺 Regarder en streaming",r:L=>{lifeEf({p:1});return"Ce n’est pas pareil, mais c’est déjà ça."}}]},
{k:"parhelp",a:[35,75],w:.8,ic:"🧓",if:L=>lifeFam(L,"par").some(r=>r.age>=68),pre:L=>({id:lifeP(lifeFam(L,"par").filter(r=>r.age>=68)).id}),t:L=>{const r=L.rel.find(x=>x.id===L.pc.id);return`${r.n} a de plus en plus de mal à vivre seul${r.g==="f"?"e":""}.`},o:[
  {l:"🫶 T’en occuper toi-même",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+14);lifeEf({p:1,h:-1});return`Tu passes plus de temps avec ${r.n}. Ça compte énormément pour vous deux.`}},
  {l:"🏥 Payer une aide à domicile (−800)",c:800,r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+6);return`${r.n} est entouré${r.g==="f"?"e":""} et en sécurité.`}},
  {l:"🙈 Ne rien faire",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel-14);lifeEf({p:-3});return`${r.n} se sent abandonné${r.g==="f"?"e":""}.`}}]},
{k:"teenslam",a:[28,70],w:.5,ic:"🚪",if:L=>lifeFam(L,"kid").some(r=>r.age>=12&&r.age<=17),pre:L=>({id:lifeP(lifeFam(L,"kid").filter(r=>r.age>=12&&r.age<=17)).id}),t:L=>{const r=L.rel.find(x=>x.id===L.pc.id);return`${r.n} claque la porte de sa chambre après une remarque de trop.`},o:[
  {l:"💬 Aller lui parler calmement",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel+9);lifeEf({p:1});return`Tu écoutes sans juger. ${r.n} finit par s’ouvrir.`}},
  {l:"⛔ Le punir",r:L=>{const r=L.rel.find(x=>x.id===L.pc.id);r.rel=lifeK(r.rel-9);return`${r.n} te lance un regard noir. L’ambiance est lourde.`}}]},
{k:"smallwin",a:[8,90],w:1,ic:"🌤️",r:L=>{lifeEf({p:lifeR(2,4)});return lifeP(["Une belle journée de soleil : tu en profites pleinement.","Un inconnu te sourit dans le métro. Ta journée change.","Tu retrouves un vieux livre qui te rappelle de bons souvenirs.","Un repas improvisé entre amis tourne à la fête.","Tu regardes le coucher de soleil sans penser à rien. C’est bon."])}},
{k:"badday",a:[8,90],w:.8,ic:"🌧️",r:L=>{lifeEf({p:-lifeR(2,4)});return lifeP(["Journée pourrie : tout te tombe dessus, de la pluie au retard.","Ton téléphone tombe dans un évier. Tu soupires.","Une grosse fatigue te pèse toute la semaine.","Tu rates ton train et ta patience aussi."])}},
{k:"sponsor",a:[14,75],w:1.4,ic:"🤝",if:L=>lifeSocTot(L)>=3000,pre:L=>({m:Math.min(150000,Math.max(300,Math.round(lifeSocTot(L)*lifeR(2,6)/1000)*100))}),t:L=>`Une marque te propose ${lifeMoney(L.pc.m)} pour promouvoir son produit auprès de ta communauté.`,o:[
  {l:"✅ Accepter le partenariat",r:L=>{L.money+=L.pc.m;lifeEf({p:2});if(lifeC(.25)){lifeSocScale(L,.93);lifeEf({p:-3});return`Tu empoches ${lifeMoney(L.pc.m)}, mais ta communauté trouve la pub trop insistante : quelques abonnés partent.`}return`Contrat signé : ${lifeMoney(L.pc.m)} sur ton compte.`}},
  {l:"🙅 Refuser par principe",r:L=>{lifeEf({p:1});return"Tu préfères garder ton authenticité. Ta communauté apprécie."}}]},
{k:"badbuzz",a:[14,75],w:.5,ic:"💥",if:L=>lifeSocTot(L)>=10000,t:L=>"Une vieille vidéo de toi ressurgit et provoque un début de polémique sur les réseaux.",o:[
  {l:"🙏 Présenter des excuses",r:L=>{lifeSocScale(L,.97);lifeEf({p:-2});return"Tu t’excuses publiquement. L’orage passe vite, avec quelques abonnés en moins."}},
  {l:"🙄 Ignorer",r:L=>{if(lifeC(.5))return"Le sujet s’éteint de lui-même.";lifeSocScale(L,.85);lifeEf({p:-6});return"L’affaire enfle : tu perds beaucoup d’abonnés."}},
  {l:"🔥 Répondre en vidéo",r:L=>{if(lifeC(.4)){lifeSocScale(L,1.2);lifeEf({p:5});return"Ta réponse fait le buzz dans le bon sens : tu gagnes de nouveaux abonnés."}lifeSocScale(L,.8);lifeEf({p:-8});return"Ta réponse met de l’huile sur le feu. Gros bad buzz."}}]}];

/* Anti-spam : poids réduits et délai minimum (en années) avant qu’un même événement se reproduise. Par défaut : 3 ans. */
Object.entries({pfight:[.45,6],temptation:[.35,8],kidfight:[.7,5],bully:[.8,5],cheat:[.8,4],crush:[1,3],partyteen:[.9,4],newfriend:[1.2,3],friendmoney:[.6,5],lotto:[.6,4],robbery:[.4,8],scam:[.5,7],accident:[.25,6],boss:[.7,6],layoff:[.35,8],burnout:[null,6],celeb:[.3,8],wise:[.8,5],kidsick:[.8,4],kidproud:[.8,4],joboffer:[.7,6],illness:[null,3]}).forEach(([k,[w,cd]])=>{const e=LIFE_EV.find(x=>x.k===k);if(e){if(w!==null)e.w=w;e.cd=cd}});

/* ───── Vie royale : événements (réservés aux princes et princesses) ───── */
LIFE_EV.push(
{k:"rbapt",a:[1,1],fx:1,ic:"👑",m:1,if:L=>!!L.roy,r:L=>{lifeEf({p:3});lifeRp(4);return"Ton baptême royal est retransmis à la télévision : la foule se presse devant le palais pour apercevoir "+(L.g==="f"?"la petite princesse":"le petit prince")+"."}},
{k:"rtutor",a:[7,9],once:1,ic:"📜",if:L=>!!L.roy,t:L=>"Ton précepteur royal commence une longue leçon sur l’histoire de ta dynastie.",o:[
  {l:"📖 Écouter attentivement",r:L=>{lifeEf({s:4,p:1});return"Tu retiens tout : ton précepteur est impressionné."}},
  {l:"😴 Rêvasser par la fenêtre",r:L=>{lifeEf({p:2,s:-1});return"Tu regardes les jardins du palais pendant une heure. Pas très studieux, mais agréable."}},
  {l:"🎭 Imiter le précepteur",r:L=>{if(lifeC(.5)){lifeEf({p:6});return"Les domestiques éclatent de rire : tu deviens la mascotte du palais."}lifeEf({p:-3});lifeRp(-2);return"Le précepteur ne rit pas du tout, et la cour en a entendu parler."}}]},
{k:"rcrowd",a:[5,17],w:1.1,ic:"🏰",if:L=>!!L.roy,t:L=>"Une foule immense s’est rassemblée sous le balcon du palais pour t’apercevoir.",o:[
  {l:"👋 Saluer chaleureusement",r:L=>{lifeRp(3);lifeEf({p:3});return"Tes saluts font hurler de joie la foule."}},
  {l:"🤳 Descendre faire des selfies",r:L=>{lifeRp(5);lifeEf({p:3});return"Les gardes sont paniqués, mais le peuple est conquis."}},
  {l:"🙄 Rester distant·e",r:L=>{lifeRp(-3);return"Tu salues à peine. Les journaux parlent d’un·e héritier·ère froid·e."}}]},
{k:"rpapa",a:[14,80],w:1,ic:"📸",if:L=>!!L.roy,t:L=>"Un photographe te suit jusque dans un restaurant.",o:[
  {l:"😎 Poser avec le sourire",r:L=>{lifeRp(2);return"La photo fait la une : tu y es resplendissant·e."}},
  {l:"🏃 Fuir par les cuisines",r:L=>{lifeEf({p:-1});return"Tu t’échappes par la porte de service, un tablier sur la tête."}},
  {l:"😡 Perdre patience",r:L=>{if(lifeC(.5)){lifeRp(-6);lifeEf({p:-3});return"Ta colère est filmée et fait le tour des réseaux : bad buzz royal."}lifeEf({p:2});return"Tu l’envoies balader poliment. Personne ne te le reproche."}}]},
{k:"rscandal",a:[16,80],w:.7,ic:"🗞️",if:L=>!!L.roy,t:L=>"Un tabloïd publie une rumeur gênante sur ta vie privée.",o:[
  {l:"⚖️ Porter plainte (−2 000)",c:2000,r:L=>{lifeRp(2);return"Les avocats du palais font retirer l’article en quelques jours."}},
  {l:"📺 Démentir à la télévision",r:L=>{if(lifeC(.6)){lifeRp(3);lifeEf({p:2});return"Ton démenti est convaincant : la rumeur retombe."}lifeRp(-6);lifeEf({p:-3});return"Ton démenti maladroit alimente encore la polémique."}},
  {l:"🤐 Garder le silence",r:L=>{if(lifeC(.5)){lifeRp(-3);return"Le silence est interprété comme un aveu."}return"La rumeur s’éteint d’elle-même."}}]},
{k:"rforeign",a:[18,80],w:.8,ic:"🌐",if:L=>!!L.roy,t:L=>"Un souverain étranger t’invite à un grand sommet.",o:[
  {l:"✈️ Y aller en personne (−3 000)",c:3000,r:L=>{lifeRp(4);lifeEf({s:2,p:3});return"Poignées de main, photos de groupe et alliances discrètes : un succès diplomatique."}},
  {l:"📞 Envoyer un représentant",r:L=>{lifeRp(1);return"Ton représentant fait bonne figure."}}]},
{k:"rmarriage",a:[20,45],once:1,w:1.5,ic:"💍",if:L=>!!L.roy&&!lifePartner(L),pre:L=>{const g=lifeP(["m","f"]);return{g,n:lifeNm(L,g),a:lifeK(L.age+lifeR(-4,4),20,60)}},t:L=>`La cour te propose un mariage arrangé avec ${L.pc.n}, issu${L.pc.g==="f"?"e":""} d’une famille alliée.`,o:[
  {l:"💒 Accepter l’union",r:L=>{lifeAddRel("sp",L.pc.g,L.pc.a,lifeR(35,60),L.pc.n);lifeRp(6);lifeEf({p:-2});lifeFx(60);return`Mariage royal somptueux avec ${L.pc.n} : tout le royaume est en fête, même si vos cœurs ne battent pas encore à l’unisson.`}},
  {l:"💞 Refuser : tu épouseras qui tu aimes",r:L=>{lifeRp(-4);lifeEf({p:2});return"Tu refuses. La cour grince des dents, mais tu gardes ta liberté."}}]},
{k:"rcourt",a:[18,80],w:.8,ic:"🕴️",if:L=>!!L.roy,t:L=>"Un duc influent te propose son soutien en échange de petits arrangements.",o:[
  {l:"🤝 Accepter",r:L=>{const g=lifeR(20000,80000);L.money+=g;lifeRp(-3);return`Il te verse ${lifeMoney(g)}, mais la cour murmure sur ces arrangements.`}},
  {l:"🚫 Refuser",r:L=>{lifeRp(3);lifeEf({p:1});return"Tu gardes les mains propres : l’opinion apprécie ton intégrité."}},
  {l:"🕵️ Le faire surveiller",r:L=>{if(lifeC(.5)){lifeRp(5);return"Tu découvres ses combines et le fais écarter : on te félicite."}lifeRp(-2);lifeEf({p:-1});return"Il l’apprend et se vexe. Tu t’es fait un ennemi."}}]},
{k:"rtv",a:[16,90],w:.7,ic:"🎬",if:L=>!!L.roy,t:L=>"Une chaîne propose de tourner un documentaire sur ton quotidien au palais.",o:[
  {l:"🎥 Accepter",r:L=>{if(lifeC(.7)){lifeRp(5);lifeEf({p:3});return"Le documentaire cartonne : le public découvre un·e souverain·e humain·e."}lifeRp(-3);return"Le montage est cruel : on te voit au pire moment."}},
  {l:"🚪 Refuser",r:L=>"Le palais garde ses portes closes."}]},
{k:"rabdic",a:[25,95],w:2,ic:"👑",m:1,if:L=>!!L.roy&&!L.roy.cr&&lifeFam(L,"par").some(r=>r.g==="m"&&r.age>=72),t:L=>"Ton père, de plus en plus fatigué, songe à abdiquer en ta faveur.",o:[
  {l:"👑 Accepter la couronne maintenant",r:L=>lifeCrownDo("Ton père abdique lors d’une cérémonie solennelle.")},
  {l:"🙏 Lui demander de régner encore",r:L=>{const f=lifeFam(L,"par").find(r=>r.g==="m");f&&(f.rel=lifeK(f.rel+8));lifeEf({p:1});return"Ton père sourit, ému : « Tu n’es pas encore prêt·e, mais bientôt. »"}}]},
{k:"rdisaster",a:[18,100],w:1.2,ic:"🌊",if:L=>!!L.roy&&L.roy.cr,t:L=>"Des inondations ravagent une province du royaume.",o:[
  {l:"🚁 Débloquer un fonds d’urgence (−10 M au trésor)",ok:L=>L.roy.tr>=10e6,r:L=>{L.roy.tr-=10e6;lifeRp(8);lifeEf({p:2});return"Tu te rends sur place et débloques un fonds d’urgence : le peuple est reconnaissant."}},
  {l:"🏞️ Visiter les sinistrés sans promettre d’argent",r:L=>{lifeRp(1);return"Ta visite réconforte… mais les sinistrés attendaient plus."}},
  {l:"🤷 Laisser les autorités locales gérer",r:L=>{lifeRp(-8);lifeEf({p:-2});return"Ton absence est très critiquée dans la presse."}}]},
{k:"rwar",a:[20,100],w:.6,ic:"🪖",if:L=>!!L.roy&&L.roy.cr,t:L=>"Un royaume voisin masse des troupes à ta frontière.",o:[
  {l:"🕊️ Négocier",r:L=>{if(lifeC(.6)){lifeRp(6);return"Après de longues négociations, la crise est désamorcée. On te salue comme un·e grand·e diplomate."}L.roy.tr-=8e6;lifeRp(-4);return"Les négociations échouent et tu dois verser des compensations coûteuses."}},
  {l:"🛡️ Mobiliser l’armée (−12 M au trésor)",ok:L=>L.roy.tr>=12e6,r:L=>{L.roy.tr-=12e6;lifeRp(3);return"Ta démonstration de force calme l’adversaire. Les caisses, elles, en ont pris un coup."}},
  {l:"🙈 Ignorer la menace",r:L=>{if(lifeC(.7))return"Les troupes finissent par se retirer d’elles-mêmes.";L.roy.tr-=20e6;lifeRp(-12);lifeEf({p:-6});return"Une incursion frontalière humilie le royaume. Le peuple t’en veut."}}]},
{k:"rminister",a:[20,100],w:.9,ic:"📜",if:L=>!!L.roy&&L.roy.cr,t:L=>"Ton Premier ministre te présente une loi controversée.",o:[
  {l:"✍️ Signer la loi",r:L=>{L.roy.tr+=6e6;lifeRp(-4);return"La loi rapporte de l’argent au trésor, mais elle fait des mécontents."}},
  {l:"🛑 Opposer ton veto",r:L=>{L.roy.tr-=2e6;lifeRp(4);return"Ton veto est salué par la population, moins par le gouvernement."}}]},
{k:"rpalace",a:[20,100],w:.7,ic:"🏰",if:L=>!!L.roy&&L.roy.cr,t:L=>"Le palais royal a besoin de gros travaux.",o:[
  {l:"🏰 Grande rénovation (−8 M au trésor)",ok:L=>L.roy.tr>=8e6,r:L=>{L.roy.tr-=8e6;lifeRp(4);lifeEf({p:3});return"Le palais retrouve tout son éclat."}},
  {l:"🧱 Réparations minimales (−1 M au trésor)",ok:L=>L.roy.tr>=1e6,r:L=>{L.roy.tr-=1e6;return"Le strict nécessaire est fait."}},
  {l:"💶 Payer sur ta fortune personnelle (−100 000)",c:100000,r:L=>{lifeRp(6);return"Ton geste est salué : un·e souverain·e qui paie de sa poche, ça marque."}}]},
{k:"rtrade",a:[20,100],w:.7,ic:"🤝",if:L=>!!L.roy&&L.roy.cr,r:L=>{const g=lifeR(5,15)*1e6;L.roy.tr+=g;lifeRp(3);return`Un accord commercial historique est signé : ${lifeMoney(g)} entrent dans les caisses du royaume.`}},
{k:"rcoup",a:[20,100],w:.5,ic:"🗡️",if:L=>!!L.roy&&L.roy.cr&&L.roy.pop<40,t:L=>"Ta garde découvre des rumeurs de complot contre toi.",o:[
  {l:"🛡️ Doubler la garde (−2 M au trésor)",ok:L=>L.roy.tr>=2e6,r:L=>{L.roy.tr-=2e6;return"Le complot avorte : les conspirateurs n’osent pas bouger."}},
  {l:"🕵️ Mener l’enquête",r:L=>{if(lifeC(.5)){lifeRp(5);return"Les conspirateurs sont arrêtés : le peuple applaudit ta fermeté."}lifeEf({p:-4});return"L’enquête ne mène nulle part, et tu dors très mal."}},
  {l:"🙈 Ignorer",r:L=>{if(lifeC(.15)){L.h=0;L.cause="a été assassiné"+(L.g==="f"?"e":"")+" lors d’un complot de palais";return"Une nuit, les conspirateurs passent à l’action…"}return"Rien ne se passe. Cette fois."}}]},
{k:"rrevolt",a:[0,200],nr:1,m:1,ic:"🔥",if:L=>!!L.roy&&L.roy.cr&&L.roy.pop<=15,t:L=>"Le peuple, à bout, déferle devant le palais. La révolution gronde. Que fais-tu ?",o:[
  {l:"🤝 Négocier et faire des concessions (−15 M au trésor)",r:L=>{const R=L.roy;R.tr-=15e6;if(lifeC(.55)){R.pop=lifeK(R.pop+28);lifeEf({p:4});return"Tu reçois les délégués et promets des réformes : la tension retombe, la foule se disperse."}return lifeExile("Les concessions ne suffisent pas : le peuple veut ta chute.")}},
  {l:"🛡️ Faire donner l’armée",r:L=>{if(lifeC(.4)){L.roy.pop=lifeK(L.roy.pop+10);lifeEf({p:-8});return"L’armée rétablit l’ordre… au prix de lourdes pertes et d’une réputation ternie."}return lifeExile("L’armée refuse de tirer sur la foule.")}},
  {l:"✈️ Abdiquer et partir en exil",r:L=>lifeExile("Tu choisis de renoncer au trône avant qu’il ne soit trop tard.")}]}
);
["lotto","scam","tax","joboffer","boss","layoff","burnout","bonus","colleague","friendmoney","summerjob","moving","neighbor","inherit","invest","wallet"].forEach(k=>{const e=LIFE_EV.find(x=>x.k===k);e&&(e.nroy=1)});

/* ───── activités (une fois par an chacune) ───── */
const LIFE_ACT=[
{k:"gym",ic:"🏋️",n:"Salle de sport",d:"Santé et apparence",c:300,ok:L=>L.age>=12,r:L=>{lifeEf({h:lifeR(3,7)+(L.tal==="sport"?2:0),l:lifeR(1,4),p:2});return"Tu t’es entraîné·e toute l’année : plus en forme, plus affûté·e."}},
{k:"read",ic:"📖",n:"Étudier ou lire",d:"Intelligence (aide aussi les examens)",c:0,ok:L=>L.age>=6,r:L=>{lifeEf({s:lifeR(2,6)+(L.tal==="science"||L.tal==="tech"?2:0),p:-1});L.flags.rev=1;return"Tu t’es plongé·e dans les livres et les cours."}},
{k:"med",ic:"🧘",n:"Méditer",d:"Bonheur et calme",c:0,ok:L=>L.age>=10,r:L=>{lifeEf({p:lifeR(3,6),h:lifeR(0,2)});return"Quelques minutes de calme chaque jour changent tout."}},
{k:"party",ic:"🎉",n:"Sortir faire la fête",d:"Bonheur, possible rencontre",c:80,ok:L=>L.age>=15,r:L=>{lifeEf({p:lifeR(4,9),h:-lifeR(0,3)});if(lifeC(.08)){lifeEf({h:-8});return"Soirée mémorable… trop mémorable : lendemain de cauchemar."}if(lifeC(.35)&&lifeFam(L,"fr").length<8){const g=lifeP(["m","f"]),r=lifeAddRel("fr",g,Math.max(15,L.age+lifeR(-4,4)),50);return`Super soirée ! Tu rencontres ${r.n}, qui devient ${g==="f"?"ton amie":"ton ami"}.`}return"Super soirée entre potes."}},
{k:"date",ic:"💞",n:"Chercher l’amour",d:"Rencontrer quelqu’un",c:60,ok:L=>L.age>=16&&!lifePartner(L),r:L=>{if(lifeC(.25+L.l/250+(L.tr.includes("cha")?.1:0))){const g=L.i==="b"?lifeP(["m","f"]):L.i,r=lifeAddRel("pt",g,Math.max(16,L.age+lifeR(-5,5)),lifeR(45,70));lifeEf({p:10});return`Étincelle ! Tu rencontres ${r.n} et ça colle tout de suite.`}lifeEf({p:-1});return"Quelques rendez-vous sans étincelle. Ça viendra."}},
{k:"doc",ic:"🩺",n:"Aller chez le médecin",d:"Récupérer de la santé",c:150,ok:L=>true,r:L=>{lifeEf({h:lifeR(4,10)});L.flags.sick=0;return"Bilan complet et quelques conseils : tu te sens mieux."}},
{k:"trip",ic:"🏝️",n:"Partir en vacances",d:"Gros boost de bonheur",c:2500,ok:L=>L.age>=16,r:L=>{lifeEf({p:lifeR(8,14),h:2});return`Vacances de rêve : ${lifeP(["une île grecque","Tokyo","la côte amalfitaine","un road trip aux États-Unis","un trek au Maroc"])}, des souvenirs plein les valises.`}},
{k:"quit",ic:"🚭",n:"Arrêter de fumer",d:"Sevrage",c:0,ok:L=>!!L.flags.smoke,r:L=>{if(lifeC(.7)){L.flags.smoke=0;lifeEf({p:4,h:3});return"Tu as arrêté de fumer. Bravo, ça va se sentir."}lifeEf({p:-4});return"Tu craques au bout de deux semaines. Ce sera pour une prochaine fois."}},
{k:"side",ic:"🧰",n:"Petit boulot",d:"Gagner un peu d’argent",c:0,ok:L=>L.age>=14&&L.age<70&&!L.job,r:L=>{const g=lifeR(1200,3500);L.money+=g;lifeEf({p:-1});return`Tu enchaînes les petits boulots : +${lifeMoney(g)}.`}},
{k:"ot",ic:"⏰",n:"Heures sup’",d:"Plus de chances de promotion",c:0,ok:L=>!!L.job,r:L=>{L.job.ot=1;lifeEf({h:-1,p:-2});return"Tu fais des heures sup’ toute l’année. Ton boss a remarqué."}},
{k:"casino",ic:"🎰",n:"Casino",d:"Mise de 500, double ou rien",c:500,ok:L=>L.age>=18,r:L=>{if(lifeC(.015+lifeLuck(L)/8)){const g=lifeR(20000,60000);L.money+=g;lifeFx(100);return`JACKPOT ! ${lifeMoney(g)} d’un coup !`}if(lifeC(.45+lifeLuck(L))){L.money+=1000;lifeEf({p:5});return"Tu gagnes ! 500 de mise, 1 000 dans la poche."}lifeEf({p:-4});return"Tu perds ta mise. La maison gagne toujours."}},
{k:"steal",ic:"🥷",n:"Voler un magasin",d:"Risqué : prison possible",c:0,ok:L=>L.age>=16,r:L=>{if(lifeC(.55+lifeLuck(L))){const g=lifeR(300,2500);L.money+=g;lifeEf({p:2});return`Tu t’en sors avec ${lifeMoney(g)}. Ton cœur bat très fort.`}const y=lifeR(1,2);L.jail=y;L.rec=1;L.kn=1;lifeEf({p:-12});return`Un vigile t’attrape : tu es arrêté·e et condamné·e à ${y} an${y>1?"s":""} de prison.`}},
{k:"char",ic:"🤲",n:"Bénévolat",d:"Bonheur durable",c:200,ok:L=>L.age>=14,r:L=>{lifeEf({p:lifeR(4,7)});return"Tu donnes de ton temps à une association. Ça fait du bien partout."}},
{k:"night",ic:"🌙",n:"Aventure d’un soir",d:"Rencontre d’un·e inconnu·e (protégée)",c:60,ok:L=>L.age>=18,r:L=>lifeStranger(true)},
{k:"nightx",ic:"🌑",n:"Aventure d’un soir (sans protection)",d:"Plus risqué : infection, grossesse",c:60,ok:L=>L.age>=18,r:L=>lifeStranger(false)},
{k:"bac",ic:"📝",n:"Repasser le bac",d:"Récupérer le diplôme raté",c:0,ok:L=>!!L.flags.bacFail&&L.edu<1,r:L=>{if(lifeC(.7)){L.edu=1;L.flags.bacFail=0;lifeEf({p:8});if(!L.field){L.pend="bacfield";L.pc={};L.ever.bacfield=L.age}return"Cette fois, c’est bon : tu as ton bac !"}lifeEf({p:-4});return"Encore raté… mais tu n’as pas dit ton dernier mot."}}];

/* Catégories d'activités (onglet Activités) */
const LIFE_CAT=[["love","💞","Amour"],["pet","🐾","Animal"],["mind","🧘","Mind & Body"],["spa","💆","Salon & Spa"],["doc","🩺","Docteur"],["fun","🎉","Sorties & loisirs"],["crime","🥷","Crime"],["work","💼","Études & argent"]];
Object.entries({gym:"mind",med:"mind",read:"work",party:"fun",date:"love",doc:"doc",trip:"fun",quit:"doc",side:"work",ot:"work",casino:"work",steal:"crime",char:"fun",bac:"work",night:"love",nightx:"love"}).forEach(([k,g])=>{const a=LIFE_ACT.find(x=>x.k===k);if(a)a.g=g});
function lifeCrime(p,lo,hi,j1,j2,win,lose){
  const L=LIFE;
  if(lifeC(p+lifeLuck(L)+lifeTalCrime(L))){const g=lifeR(lo,hi);L.money+=g;lifeEf({p:2});return win.replace("{m}",lifeMoney(g))}
  const y=Math.max(1,lifeR(j1,j2)-(L.tal==="crime"?1:0));L.jail=y;L.rec=1;L.kn=1;lifeEf({p:-12});return`${lose} Tu es condamné·e à ${y} an${y>1?"s":""} de prison.`}
LIFE_ACT.push(
/* amour */
{g:"love",k:"app",ic:"📱",n:"Application de rencontre",d:"Swiper à la recherche de l’âme sœur",c:0,ok:L=>L.age>=16&&!lifePartner(L),r:L=>{if(lifeC(.15+L.l/400+lifeLuck(L))){const g=L.i==="b"?lifeP(["m","f"]):L.i,r=lifeAddRel("pt",g,Math.max(16,L.age+lifeR(-5,5)),lifeR(40,65));lifeEf({p:8});return`Un match ! Après quelques messages, tu rencontres ${r.n} et ça clique.`}lifeEf({p:-1});return"Des dizaines de conversations qui s’éteignent. Pas de match cette année."}},
{g:"love",k:"dinner",ic:"🕯️",n:"Dîner romantique",d:"Se retrouver à deux (+ relation)",c:150,ok:L=>!!lifePartner(L)&&!L.jail,r:L=>{const r=lifePartner(L);r.rel=lifeK(r.rel+lifeR(10,18));r.tc=1;lifeEf({p:4});return`Dîner aux chandelles avec ${r.n}. Un moment rien qu’à vous.`}},
/* animal */
{g:"pet",k:"adopt",ic:"🐾",n:"Adopter un animal",d:"Un compagnon à la maison",c:150,ok:L=>L.age>=10&&!L.flags.pet,r:L=>{L.flags.pet=1;lifeEf({p:8});return`Tu adoptes ${lifeP(["un chien","un chat","un lapin","un chiot turbulent","un chaton affectueux"])} au refuge. Il prend déjà ses aises.`}},
{g:"pet",k:"walk",ic:"🦮",n:"Promener l’animal",d:"Santé et bonheur",c:0,ok:L=>!!L.flags.pet,r:L=>{lifeEf({h:lifeR(1,3),p:lifeR(2,4)});return"De longues balades quotidiennes : lui comme toi en ressortez plus en forme."}},
{g:"pet",k:"playpet",ic:"🎾",n:"Jouer avec l’animal",d:"Bonheur",c:0,ok:L=>!!L.flags.pet,r:L=>{lifeEf({p:lifeR(3,6)});return"Des heures de jeu, de câlins et de poils partout. Aucun regret."}},
{g:"pet",k:"vet",ic:"💉",n:"Chez le vétérinaire",d:"Check-up de ton compagnon",c:200,ok:L=>!!L.flags.pet,r:L=>{lifeEf({p:3});return"Vaccins et bilan de santé : ton compagnon est en pleine forme."}},
{g:"pet",k:"refuge",ic:"🏠",n:"Bénévolat au refuge",d:"Aider les animaux sans famille",c:0,ok:L=>L.age>=12,r:L=>{lifeEf({p:lifeR(3,6)});return"Tu passes l’année à nourrir et câliner des animaux du refuge. Le cœur léger."}},
/* mind & body */
{g:"mind",k:"yoga",ic:"🧘‍♀️",n:"Yoga",d:"Santé et bonheur",c:100,ok:L=>L.age>=12,r:L=>{lifeEf({h:lifeR(2,4),p:lifeR(3,5)});return"Des séances régulières de yoga : le corps souple et l’esprit apaisé."}},
{g:"mind",k:"run",ic:"🏃",n:"Course à pied",d:"Santé (petit risque de blessure)",c:0,ok:L=>L.age>=10&&L.age<80,r:L=>{if(lifeC(.06)){lifeEf({h:-4,p:-1});return"Tu te blesses à la cheville en pleine course. Repos forcé."}lifeEf({h:lifeR(2,5)+(L.tal==="sport"?2:0),p:lifeR(1,2)});return"Tu cours trois fois par semaine : souffle et mollets en acier."}},
{g:"mind",k:"lang",ic:"🗣️",n:"Apprendre une langue",d:"Intelligence",c:200,ok:L=>L.age>=10,r:L=>{lifeEf({s:lifeR(2,5),p:2});return`Tu t’y mets sérieusement : tu te débrouilles maintenant en ${lifeP(["espagnol","japonais","italien","arabe","allemand","portugais"])}.`}},
/* salon & spa */
{g:"spa",k:"hair",ic:"💇",n:"Coiffeur",d:"Un nouveau look",c:60,ok:L=>L.age>=10,r:L=>{lifeEf({l:lifeR(1,3),p:2});return"Nouvelle coupe : on te fait des compliments toute la semaine."}},
{g:"spa",k:"beauty",ic:"💅",n:"Soins de beauté",d:"Apparence",c:150,ok:L=>L.age>=14,r:L=>{lifeEf({l:lifeR(2,5),p:2});return"Soins du visage, ongles, tout y passe : tu rayonnes."}},
{g:"spa",k:"massage",ic:"💆",n:"Massage",d:"Bonheur et santé",c:120,ok:L=>L.age>=16,r:L=>{lifeEf({p:lifeR(3,5),h:lifeR(1,3)});return"Un massage d’une heure : tous les nœuds ont disparu."}},
{g:"spa",k:"spa",ic:"🧖",n:"Spa & hammam",d:"Détente totale",c:250,ok:L=>L.age>=16,r:L=>{lifeEf({p:lifeR(5,8),h:lifeR(2,4),l:lifeR(1,2)});return"Hammam, sauna, bassin chaud : tu en ressors comme neuf·ve."}},
{g:"spa",k:"makeover",ic:"👗",n:"Relooking complet",d:"Gros boost d’apparence",c:900,ok:L=>L.age>=16,r:L=>{lifeEf({l:lifeR(5,9),p:5});return"Garde-robe, coiffure, maquillage : on ne te reconnaît presque plus."}},
{g:"spa",k:"tattoo",ic:"🖋️",n:"Tatouage",d:"Parfois réussi, parfois moins",c:200,ok:L=>L.age>=18,r:L=>{if(lifeC(.75)){lifeEf({l:3,p:5});return"Un tatouage superbe, exactement comme tu l’imaginais."}lifeEf({l:-1,p:-2});return"Le tatouage est un peu raté. Il faudra vivre avec."}},
{g:"spa",k:"surgery",ic:"🔪",n:"Chirurgie esthétique",d:"Gros effet… et gros risque",c:6000,ok:L=>L.age>=18,r:L=>{if(lifeC(.88)){lifeEf({l:lifeR(10,16),p:5});return"L’opération est un succès : le résultat est spectaculaire."}lifeEf({l:-lifeR(3,8),h:-lifeR(6,14),p:-6});return"L’opération tourne mal : complications et cicatrices."}},
/* docteur */
{g:"doc",k:"dentist",ic:"🦷",n:"Dentiste",d:"Santé et apparence",c:100,ok:L=>L.age>=3,r:L=>{lifeEf({h:lifeR(2,4),l:1,p:1});return"Détartrage, contrôle, une petite carie : tout est réglé."}},
{g:"doc",k:"psy",ic:"🛋️",n:"Psychologue",d:"Bonheur durable",c:120,ok:L=>L.age>=10,r:L=>{lifeEf({p:lifeR(4,8),s:1});return"Tu parles de tout ce que tu gardais pour toi. Ça soulage énormément."}},
{g:"doc",k:"checkup",ic:"🩻",n:"Bilan de santé complet",d:"Soigne les petits soucis",c:400,ok:L=>L.age>=18,r:L=>{lifeEf({h:lifeR(3,6)});L.flags.sick=0;return"Analyses, radio, prise de sang : on te donne quelques conseils et le feu vert."}},
{g:"doc",k:"blood",ic:"🩸",n:"Don du sang",d:"Un geste qui sauve des vies",c:0,ok:L=>L.age>=18&&L.age<70,r:L=>{lifeEf({p:3,h:-1});return"Tu donnes ton sang. La collation était excellente."}},
/* sorties */
{g:"fun",k:"cinema",ic:"🎬",n:"Cinéma",d:"Un peu de bonheur",c:15,ok:L=>L.age>=8,r:L=>{lifeEf({p:lifeR(2,4)});return"Pop-corn, grand écran et un film qui t’a marqué."}},
{g:"fun",k:"resto",ic:"🍽️",n:"Restaurant",d:"Bonheur",c:60,ok:L=>L.age>=10,r:L=>{lifeEf({p:lifeR(3,5)});return"Un excellent repas dans un endroit que tu ne connaissais pas."}},
{g:"fun",k:"concertact",ic:"🎤",n:"Concert",d:"Gros bonheur",c:90,ok:L=>L.age>=12,r:L=>{lifeEf({p:lifeR(5,8)});return"Une soirée de concert à chanter à tue-tête avec la foule."}},
/* crime */
{g:"crime",k:"pick",ic:"👜",n:"Pickpocket",d:"Argent facile, mais risqué",c:0,ok:L=>L.age>=14,r:L=>{if(lifeC(.6+lifeLuck(L)+lifeTalCrime(L))){const g=lifeR(100,700);L.money+=g;lifeEf({p:1});return`Quelques portefeuilles plus tard, tu empoches ${lifeMoney(g)}.`}if(lifeC(.35)){L.jail=1;L.rec=1;L.kn=1;lifeEf({p:-10});return"Tu es pris·e la main dans le sac : 1 an de prison."}lifeEf({p:-5});return"Un passant t’attrape : garde à vue et un sérieux avertissement."}},
{g:"crime",k:"carjack",ic:"🚘",n:"Voler une voiture",d:"Gros gain, longue peine",c:0,ok:L=>L.age>=16,r:L=>lifeCrime(.45,3000,12000,2,4,"Tu revends la voiture au bon endroit : {m} en poche.","La police te retrouve rapidement.")},
{g:"crime",k:"burglar",ic:"🏚️",n:"Cambriolage",d:"Très gros gain, très gros risque",c:0,ok:L=>L.age>=18,r:L=>lifeCrime(.4,5000,25000,3,6,"Un coup bien préparé : {m} de butin.","Une caméra cachée t’a filmé·e.")},
{g:"crime",k:"fraud",ic:"💻",n:"Arnaque en ligne",d:"Gain élevé, peine possible",c:0,ok:L=>L.age>=18,r:L=>lifeCrime(.5,2000,15000,1,3,"Ton arnaque fonctionne : {m} encaissés.","Une enquête remonte jusqu’à toi.")},
/* études & argent */
{g:"work",k:"tutor",ic:"🧑‍🏫",n:"Cours particuliers",d:"Gagner de l’argent grâce à ton intelligence",c:0,ok:L=>L.age>=18&&L.s>=50&&!L.jail,r:L=>{const g=lifeR(800,2500);L.money+=g;lifeEf({s:1,p:-1});return`Tu donnes des cours particuliers toute l’année : +${lifeMoney(g)}.`}},
{g:"work",k:"resell",ic:"📦",n:"Vendre sur internet",d:"Se débarrasser du superflu",c:0,ok:L=>L.age>=14,r:L=>{const g=lifeR(100,600);L.money+=g;return`Tu vides ton grenier sur internet : +${lifeMoney(g)}.`}}
);

/* ───── Activités à choix (pop-up) ───── */
const LIFE_PETS=[
{k:"hamster",e:"🐹",n:"Hamster",c:30,s:"Petit, mignon, dort le jour",p:[3,5]},
{k:"rabbit",e:"🐰",n:"Lapin",c:80,s:"Doux et curieux",p:[4,6]},
{k:"turtle",e:"🐢",n:"Tortue",c:100,s:"Calme et increvable",p:[3,5]},
{k:"cat",e:"🐱",n:"Chat",c:150,s:"Indépendant mais câlin",p:[6,9]},
{k:"dog",e:"🐶",n:"Chien",c:300,s:"Fidèle, demande des balades",p:[7,11]},
{k:"parrot",e:"🦜",n:"Perroquet",c:400,s:"Il parle (beaucoup)",p:[5,8]},
{k:"horse",e:"🐴",n:"Cheval",c:6000,s:"Majestueux, très coûteux",p:[12,16],min:18}];
const LIFE_PETN=["Nala","Simba","Choupette","Rex","Luna","Biscuit","Pixel","Milo","Noisette","Ficelle","Oscar","Cookie"];
const LIFE_TRT=[["drôle","drôle"],["calme","calme"],["sportif","sportive"],["créatif","créative"],["ambitieux","ambitieuse"],["timide","timide"],["aventurier","aventurière"],["gourmand","gourmande"],["romantique","romantique"],["cultivé","cultivée"]];
function lifeCand(L){
  const g=L.i==="b"?lifeP(["m","f"]):L.i,lo=L.age<18?16:18,hi=L.age<18?Math.min(19,L.age+2):L.age+8,a=lifeK(L.age+lifeR(-5,5),lo,Math.max(lo,hi));
  return{g,nm:lifeNm(L,g),a,rel:lifeR(40,68),tr:lifeShuf(LIFE_TRT).slice(0,3).map(x=>x[g==="f"?1:0])}}
function lifeLoveP(cost,base){
  return{pd:lifeCand,p:(L,d)=>({ic:"💞",t:"On te propose quelqu’un…",
    card:`<i>${d.g==="f"?"👩":"👨"}</i><div><b>${esc(d.nm)}</b>, ${d.a} ans<small>${d.tr.join(" · ")}</small></div>`,
    o:[{l:"💘 Accepter le rendez-vous",s:"Peut-être l’étincelle…",c:cost,r:(L,d)=>{
        if(lifeC(lifeK(base+L.l/350+(L.tr.includes("cha")?.1:0)+lifeLuck(L),.2,.9))){const r=lifeAddRel("pt",d.g,d.a,d.rel);lifeEf({p:10});return`Étincelle ! Tu sors avec ${r.n} et ça colle tout de suite.`}
        lifeEf({p:-1});return`Rendez-vous avec ${d.nm}… mais pas d’étincelle. Chacun repart de son côté.`}},
      {l:"🙅 Refuser",s:"Ce n’est pas ton type",r:(L,d)=>{lifeEf({p:-1});return`Tu déclines gentiment la proposition de ${d.nm}.`}},
      ...((d.rr||0)<3?[{l:"🔄 Voir quelqu’un d’autre",s:`Encore ${3-(d.rr||0)} possibilité${3-(d.rr||0)>1?"s":""} cette année`,rr:1}]:[])]})}}
function lifeSurg(win,lo,hi,risk){const L=LIFE;if(lifeC(1-risk)){lifeEf({l:lifeR(lo,hi),p:5});return win}lifeEf({l:-lifeR(3,8),h:-lifeR(6,14),p:-6});return"L’opération tourne mal : complications et cicatrices."}
/* ───── Voyages : on choisit la région, puis la destination ─────
   LIFE_DEST = [région, code pays (drapeau) ou emoji, nom, coût, sous-titre, texte du journal, bonus de stats]
   Pour ajouter une destination : ajoute simplement une ligne. */
const LIFE_REG=[["nat","⛺","Nature et aventure"],["eu","🚆","Europe"],["af","🌍","Afrique et Moyen-Orient"],["as","🌏","Asie"],["am","🌎","Amériques"],["oc","🏝️","Îles et Océanie"]];
const LIFE_DEST=[
["nat","⛺","Camping nature",400,"Air pur et feu de camp","Une semaine sous tente en pleine nature : ressourçant.",{h:2}],
["nat","🏔️","Trek en montagne",900,"Sommets et grands espaces","Des sentiers, des sommets et des levers de soleil à couper le souffle.",{h:3}],
["nat","🏄","Séjour sports nautiques",1400,"Surf, voile et plongée","Tu passes la semaine dans l’eau : bronzé·e, fatigué·e et heureux·se.",{h:3}],
["nat","🎿","Séjour au ski",2200,"Poudreuse et chalet","Descentes à toute vitesse, chocolat chaud et chalet douillet.",{h:2}],
["eu","fr","Paris",1400,"Tour Eiffel, musées et cafés","Paris, ses musées, ses cafés et la Seine au coucher du soleil : un classique qui ne déçoit jamais.",{s:1}],
["eu","it","Rome",1500,"Histoire, pizzas et glaces","Colisée, fontaines et pâtes à volonté : Rome t’a conquis·e.",{s:1}],
["eu","es","Barcelone",1300,"Plages, tapas et Gaudí","Tapas au soleil, architecture folle et baignade en pleine ville : l’été toute l’année.",{}],
["eu","pt","Lisbonne",1200,"Tramways, pastéis et fados","Tramways jaunes, pastéis de nata et un fado au coucher du soleil.",{}],
["eu","gb","Londres",1800,"Big Ben, pubs et musées","Big Ben, bus rouges et fish and chips : tu reviens avec l’accent (ou presque).",{s:1}],
["eu","nl","Amsterdam",1600,"Canaux, vélos et musées","Tu longes les canaux à vélo, entre musées et frites à la mayonnaise.",{s:1}],
["eu","cz","Prague",1100,"Une ville de conte de fées","Les ponts, les châteaux et les toits rouges : on dirait un conte.",{}],
["eu","gr","Santorin",2200,"Maisons blanches face à la mer","Maisons blanches, mer bleue et un coucher de soleil inoubliable.",{l:1}],
["eu","ch","Alpes suisses",2600,"Lacs, trains et sommets","Un train panoramique, des lacs d’un bleu irréel et du chocolat à volonté.",{h:1}],
["eu","no","Fjords de Norvège",2800,"Nature spectaculaire","Des fjords vertigineux, un air pur et peut-être des aurores boréales.",{h:2}],
["eu","is","Islande",3000,"Volcans, geysers et aurores","Geysers, cascades et aurores boréales : l’Islande, c’est une autre planète.",{h:2}],
["eu","tr","Istanbul",1300,"Entre deux continents","Bazar, Bosphore et thé servi partout : tu t’y perds avec plaisir.",{s:1}],
["af","ma","Marrakech",900,"Souks, riads et couleurs","Dans les souks, le thé à la menthe coule à flots et les couleurs t’éblouissent.",{}],
["af","tn","Djerba",800,"Soleil et plages","Soleil, plages et couscous : la détente à petit prix.",{h:1}],
["af","eg","Le Caire et les pyramides",1400,"Pharaons et mystères","Face aux pyramides, tu te sens minuscule et émerveillé·e.",{s:1}],
["af","sn","Dakar",1000,"Marchés, musique et île de Gorée","Marchés colorés, thiéboudienne et rythmes endiablés : tu rentres avec le sourire.",{}],
["af","ke","Safari au Kenya",3800,"Lions, girafes et éléphants","Un safari à l’aube : lions, girafes et éléphants à quelques mètres de toi.",{h:1,s:1}],
["af","za","Le Cap",2800,"Montagne de la Table et vignobles","Montagne de la Table, pingouins et vignobles : Le Cap est magique.",{h:1}],
["af","tz","Zanzibar",2600,"Plages et épices","Eau turquoise, marchés d’épices et plages désertes : le paradis.",{h:1}],
["af","ae","Dubaï",3500,"Gratte-ciel et luxe","Gratte-ciel, désert et centres commerciaux géants : démesure totale.",{l:1}],
["af","jo","Pétra (Jordanie)",1800,"Cité rose dans le désert","Tu marches vers Pétra, cité rose taillée dans la roche : impressionnant.",{s:1}],
["as","jp","Tokyo",4200,"Néons, sushis et temples","Néons, sushis et temples paisibles : Tokyo est un monde à elle seule.",{s:2}],
["as","kr","Séoul",3600,"Culture pop et street food","Street food, boutiques et K-pop à chaque coin de rue.",{s:1}],
["as","th","Bangkok",2600,"Temples, marchés et plages","Tuk-tuk, marchés flottants et plats épicés : une claque de saveurs.",{}],
["as","id","Bali",3000,"Rizières, temples et surf","Rizières, temples et vagues parfaites : tu ne voulais plus repartir.",{h:2}],
["as","vn","Hanoï",2400,"Scooters et soupe pho","Un millier de scooters, une soupe pho fumante : chaos et délices.",{s:1}],
["as","sg","Singapour",3300,"Ville-jardin ultramoderne","Jardins futuristes et gratte-ciel : la ville du futur existe déjà.",{s:1}],
["as","in","Rajasthan et Taj Mahal",2400,"Palais, couleurs et épices","Palais, couleurs et épices : le Taj Mahal te laisse sans voix.",{s:2}],
["as","cn","Pékin et Grande Muraille",3200,"Histoire millénaire","Tu marches sur la Grande Muraille : des siècles d’histoire sous tes pieds.",{s:2}],
["am","us","New York",3400,"Gratte-ciel et Broadway","Times Square, Central Park et pizza à la part : la ville qui ne dort jamais.",{s:1}],
["am","us","Californie",3600,"Plages, Hollywood et route 1","Route 1, plages et palmiers : un road trip de cinéma.",{h:1}],
["am","ca","Québec",2400,"Neige, poutine et charme européen","Le charme de la vieille ville, une poutine bien chaude et des paysages immenses.",{}],
["am","mx","Mexique",2400,"Tacos, pyramides et plages","Tacos, pyramides mayas et eau turquoise : tout en couleurs.",{s:1}],
["am","br","Rio de Janeiro",3000,"Plages et carnaval","Plage, samba et Pain de Sucre : l’énergie de Rio est contagieuse.",{h:1}],
["am","pe","Machu Picchu",3200,"Cité inca dans les nuages","Après la montée, la cité inca apparaît dans les nuages : magique.",{h:1,s:1}],
["am","ar","Buenos Aires",2800,"Tango et viande grillée","Tango dans la rue, asado le soir et librairies à chaque coin.",{s:1}],
["am","cu","La Havane",2200,"Vieilles voitures et salsa","Vieilles américaines colorées, rythmes de salsa et mojitos.",{}],
["oc","mu","Île Maurice",3500,"Lagons et cocotiers","Lagons turquoise et plages de rêve : douceur de vivre garantie.",{h:2}],
["oc","fj","Fidji",5500,"Îles paradisiaques","Plages désertes, eaux cristallines et accueil chaleureux.",{h:2}],
["oc","us","Hawaï",6500,"Volcans, surf et colliers de fleurs","Volcans, surf et colliers de fleurs : l’aloha t’accompagne longtemps.",{h:2}],
["oc","au","Sydney",5200,"Opéra, plages et kangourous","L’Opéra, les plages et même un kangourou : bienvenue en Australie.",{h:1,s:1}],
["oc","nz","Nouvelle-Zélande",5800,"Paysages à couper le souffle","Des montagnes, des lacs et des moutons à perte de vue : des paysages de film.",{h:2}],
["oc","mv","Maldives",9000,"Villa sur pilotis, grand luxe","Villa sur pilotis, eau turquoise : tu n’as plus envie de rentrer.",{h:3,l:2}],
["oc","pf","Bora Bora",11000,"Le summum du luxe","Un bungalow sur le lagon, des raies manta sous tes pieds : le rêve absolu.",{h:3,l:3}]];
const lifeDestP=c=>{const lo=c<600?4:c<1500?6:c<2500?8:c<4000?10:c<7000?12:14;return[lo,lo+(c>=7000?4:3)]};
function lifeTrip(L,x){
  const[lo,hi]=lifeDestP(x[3]);
  lifeEf(Object.assign({p:lifeR(lo,hi)},x[6]||{}));
  let t=x[5];
  if(lifeC(.12)&&lifeFam(L,"fr").length<8){const g=lifeP(["m","f"]),r=lifeAddRel("fr",g,Math.max(15,L.age+lifeR(-4,4)),55);t+=` Sur place, tu te fais ${g==="f"?"une amie":"un ami"} : ${r.n}.`}
  else if(lifeC(.06)){const m=Math.min(Math.max(L.money,0),lifeR(100,500));if(m>0){lifeEf({m:-m,p:-2});t+=` Petit bémol : on te vole ton sac (${lifeMoney(m)} envolés).`}}
  return t}
const LIFE_TRIP={d:"Choisis ta destination",pd:()=>({pg:""}),p:(L,d)=>{
  const pg=(d&&d.pg)||"",reg=LIFE_REG.find(r=>r[0]===pg);
  if(!reg)return{ic:"🏝️",t:"Où veux-tu partir ? Choisis d’abord une région.",o:LIFE_REG.map(r=>{const ds=LIFE_DEST.filter(x=>x[0]===r[0]),mn=Math.min(...ds.map(x=>x[3]));return{l:`${r[1]} ${r[2]}`,lh:`${r[1]} ${esc(r[2])}`,s:`${ds.length} destinations · dès ${lifeMoney(mn)}`,pg:r[0]}})};
  return{ic:reg[1],t:`${reg[2]} : où pars-tu ?`,o:LIFE_DEST.filter(x=>x[0]===pg).map(x=>{
    const ic=/^[a-z]{2}$/.test(x[1])?lifeFlI(x[1]):x[1];
    return{l:x[2],lh:`${ic} ${esc(x[2])}`,s:x[4],c:x[3],r:L=>lifeTrip(L,x)}
  }).concat([{l:"↩ Changer de région",s:"Revenir à la liste des régions",pg:""}])}}};

const LIFE_POP={
adopt:{d:"Choisis ton compagnon",pd:L=>({nm:lifeP(LIFE_PETN)}),p:(L,d)=>({ic:"🐾",t:`Au refuge, un compagnon attend (il s’appellerait ${d.nm}).`,
  o:LIFE_PETS.filter(x=>!x.min||L.age>=x.min).map(x=>({l:`${x.e} ${x.n}`,s:x.s,c:x.c,r:L=>{L.flags.pet=1;L.flags.petk=x.k;lifeEf({p:lifeR(x.p[0],x.p[1])});return`Tu adoptes un ${x.n.toLowerCase()} ${x.e} et tu l’appelles ${d.nm}.`}}))})},
date:Object.assign(lifeLoveP(60,.5),{d:"On te propose quelqu’un"}),
app:Object.assign(lifeLoveP(0,.38),{d:"Un profil te plaît ?"}),
trip:LIFE_TRIP,
casino:{d:"Choisis ta mise",p:L=>({ic:"🎰",t:"Combien veux-tu miser ?",o:[100,500,2000,10000].map(b=>({l:`Miser ${lifeMoney(b)}`,s:b>=2000?"Gros risque, gros gain":"Double ou rien",c:b,r:L=>{
  if(lifeC(.015+lifeLuck(L)/8)){const g=Math.min(b*30,80000);L.money+=g;lifeFx(100);return`JACKPOT ! ${lifeMoney(g)} d’un coup !`}
  if(lifeC(.45+lifeLuck(L))){L.money+=b*2;lifeEf({p:5});return`Tu gagnes ! ${lifeMoney(b)} de mise, ${lifeMoney(b*2)} dans la poche.`}
  lifeEf({p:-4});return`Tu perds ta mise de ${lifeMoney(b)}. La maison gagne toujours.`}}))})},
surgery:{d:"Choisis l’intervention",p:L=>({ic:"🔪",t:"Quelle intervention envisages-tu ?",o:[
  {l:"👃 Rhinoplastie",s:"Effet modéré, risque faible",c:4000,r:L=>lifeSurg("Ton nouveau profil te plaît énormément.",6,10,.08)},
  {l:"🧬 Lifting du visage",s:"Gros effet, risque moyen",c:7000,r:L=>lifeSurg("Dix ans de moins : le miroir te sourit.",10,15,.1)},
  {l:"💪 Remodelage de la silhouette",s:"Effet notable, risque plus élevé",c:5500,r:L=>lifeSurg("Une silhouette transformée : les têtes se retournent.",8,12,.12)}]})},
tattoo:{d:"Choisis ton motif",p:L=>({ic:"🖋️",t:"Quel tatouage veux-tu ?",o:[
  {l:"🐉 Dragon",s:"Spectaculaire",c:250,r:L=>{if(lifeC(.8)){lifeEf({l:4,p:6});return"Un dragon magnifique sur ton épaule : tout le monde le remarque."}lifeEf({l:-1,p:-2});return"Le dragon est un peu raté. Il ressemble à un lézard."}},
  {l:"🌹 Rose",s:"Classique et élégant",c:150,r:L=>{if(lifeC(.85)){lifeEf({l:3,p:5});return"Une jolie rose sur le poignet : fine et délicate."}lifeEf({l:-1,p:-2});return"Les traits ont bavé. Dommage."}},
  {l:"🔤 Une citation",s:"Un mot qui compte",c:100,r:L=>{if(lifeC(.9)){lifeEf({l:2,p:4});return"Une phrase qui te ressemble, gravée pour toujours."}lifeEf({p:-3});return"Une faute d’orthographe s’est glissée… pour toujours."}},
  {l:"🎲 Au hasard",s:"Le tatoueur choisit",c:60,r:L=>{if(lifeC(.5)){lifeEf({l:5,p:6});return"Bonne surprise : le résultat est superbe."}lifeEf({l:-2,p:-3});return"Ce motif est… spécial. Tu le caches l’été."}}]})},
party:{d:"Quelle soirée ?",p:L=>({ic:"🎉",t:"Où sors-tu ce soir ?",o:[
  {l:"🏠 Soirée tranquille entre potes",s:"Jeux de société et pizza",c:20,r:L=>{lifeEf({p:lifeR(3,5)});return"Une bonne soirée sans prise de tête."}},
  {l:"🎉 Grande fête chez un copain",s:"Ambiance garantie",c:60,r:L=>{lifeEf({p:lifeR(5,8),h:-lifeR(0,2)});if(lifeC(.3)&&lifeFam(L,"fr").length<8){const g=lifeP(["m","f"]),r=lifeAddRel("fr",g,Math.max(15,L.age+lifeR(-4,4)),50);return`Soirée de folie ! Tu rencontres ${r.n}, qui devient ${g==="f"?"ton amie":"ton ami"}.`}return"Soirée de folie, tout le monde en parle encore."}},
  {l:"🕺 Boîte de nuit",s:"Danse jusqu’au matin",c:100,ok:1,r:L=>{lifeEf({p:lifeR(5,9),h:-lifeR(0,3)});if(lifeC(.1)){lifeEf({h:-8});return"Superbe soirée… mais lendemain de cauchemar."}return"Tu danses jusqu’au lever du soleil."}}].filter(o=>!o.ok||L.age>=18)})},
spa:{d:"Choisis ta formule",p:L=>({ic:"🧖",t:"Quelle formule choisis-tu ?",o:[
  {l:"⏱️ Express",s:"Une heure de détente",c:120,r:L=>{lifeEf({p:lifeR(3,5),h:1});return"Une pause bien méritée."}},
  {l:"🧖 Détente",s:"Hammam, sauna et bassin chaud",c:250,r:L=>{lifeEf({p:lifeR(5,8),h:lifeR(2,4),l:lifeR(1,2)});return"Tu en ressors comme neuf·ve."}},
  {l:"👑 Premium",s:"Soins complets, massage inclus",c:700,r:L=>{lifeEf({p:lifeR(8,11),h:3,l:2});return"Une journée royale : tu flottes sur un nuage."}}]})},
steal:{d:"Choisis ta cible",p:L=>({ic:"🥷",t:"Quelle cible vises-tu ?",o:[
  {l:"🏪 Petite épicerie",s:"Facile, petit butin",r:L=>lifeCrime(.65,200,900,1,2,"Tu repars avec {m} dans la poche.","Le gérant t’a repéré·e.")},
  {l:"🛍️ Grand magasin",s:"Butin correct, vigiles",r:L=>lifeCrime(.5,1500,5000,1,3,"Tu t’en sors avec {m}.","Les vigiles te plaquent au sol.")},
  {l:"🏦 Banque",s:"Gros coup, énorme risque",r:L=>lifeCrime(.2,20000,90000,5,10,"Un casse parfait : {m} de butin !","Le plan a échoué : tu es cerné·e.")}]})},
resto:{d:"Choisis ton restaurant",p:L=>({ic:"🍽️",t:"Où manges-tu ?",o:[
  {l:"🍔 Fast-food",s:"Rapide et pas cher",c:15,r:L=>{lifeEf({p:lifeR(1,3),h:-1});return"Un burger et des frites : plaisir simple."}},
  {l:"🍝 Bon restaurant",s:"Cuisine de qualité",c:60,r:L=>{lifeEf({p:lifeR(3,5)});return"Un excellent repas dans un endroit que tu ne connaissais pas."}},
  {l:"⭐ Gastronomique",s:"Une expérience inoubliable",c:250,r:L=>{lifeEf({p:lifeR(6,8),s:1});return"Chaque plat est une œuvre d’art. Tu t’en souviendras longtemps."}}]})},
doc:{d:"Quelle consultation ?",p:L=>({ic:"🩺",t:"Quel médecin vas-tu voir ?",o:[
  {l:"🩺 Généraliste",s:"Un check-up classique",c:150,r:L=>{lifeEf({h:lifeR(4,10)});L.flags.sick=0;return"Quelques conseils et un traitement : tu te sens mieux."}},
  {l:"🧑‍⚕️ Spécialiste",s:"Soins ciblés, plus efficaces",c:400,r:L=>{lifeEf({h:lifeR(8,14)});L.flags.sick=0;return"Le spécialiste règle le problème en profondeur."}},
  {l:"🌿 Médecine douce",s:"Moins efficace, plus apaisant",c:80,r:L=>{lifeEf({h:lifeR(1,5),p:lifeR(2,4)});return"Tisanes et massages : au moins, ça détend."}}]})},
makeover:{d:"Choisis ton style",p:L=>({ic:"👗",t:"Quel style adoptes-tu ?",o:[
  {l:"👔 Classique",s:"Sobre et élégant",c:600,r:L=>{lifeEf({l:lifeR(3,6),p:3});return"Une allure impeccable, on te complimente."}},
  {l:"🧢 Branché",s:"Dans l’air du temps",c:900,r:L=>{lifeEf({l:lifeR(5,9),p:5});return"Garde-robe, coiffure : on ne te reconnaît presque plus."}},
  {l:"✨ Glamour",s:"Tape-à-l’œil assumé",c:2000,r:L=>{lifeEf({l:lifeR(8,13),p:6});return"Tu rayonnes : tous les regards se tournent vers toi."}}]})}};
/* Réseaux sociaux : activités (créer un compte, poster) */
LIFE_CAT.push(["soc","📱","Réseaux sociaux"]);
LIFE_SOC.forEach(pl=>{
  LIFE_ACT.push(
  {g:"soc",k:pl.k+"new",ic:pl.ic,n:"Créer un compte "+pl.n,d:pl.d,c:0,ok:L=>L.age>=13&&!(L.soc||{})[pl.k],r:L=>{lifeSocAll(L)[pl.k]={f:0,v:0,w:0,py:0,ms:0,mo:0,inc:0};lifeEf({p:4});return`Tu crées ta chaîne ${pl.n}. Premier objectif : ta première vidéo !`}},
  {g:"soc",k:pl.k+"post",ic:pl.ic,n:"Poster sur "+pl.n,d:"Publier une vidéo, gagner des abonnés",c:0,ok:L=>L.age>=13&&!!(L.soc||{})[pl.k]&&!L.jail,r:L=>""});
  LIFE_POP[pl.k+"post"]=lifeSocPop(pl);
});
/* ───── Fame : interviews et livre (débloqués quand la jauge de Fame apparaît) ───── */
LIFE_CAT.push(["fame","🌟","Célébrité"]);
/* f = Fame requise · cs = cachet · gr = gain max d'abonnés (en %) · fm = Fame gagnée */
const LIFE_MED=[
{l:"🎙️ Podcast",s:"Ambiance détendue, peu de risques",f:10,cs:[100,500],gr:.04,fm:2},
{l:"📺 Web-média",s:"Interview vidéo vue par ta génération",f:20,cs:[300,1500],gr:.07,fm:3},
{l:"📰 Magazine",s:"Un portrait de toi sur plusieurs pages",f:30,cs:[800,4000],gr:.09,fm:4},
{l:"📡 Plateau TV",s:"Le grand public te découvre",f:45,cs:[3000,15000],gr:.14,fm:6},
{l:"🌟 Grand talk-show",s:"Prime time : tout ou rien",f:65,cs:[12000,60000],gr:.2,fm:9}];
function lifeMedDo(x){
  const L=LIFE,m=Math.max(0,LIFEMUL),nm=x.l.replace(/^\S+\s/,""),bef=lifeSocTot(L);
  const sc=L.s*.3+L.p*.2+L.l*.15+(["stage","lead"].includes(L.tal)?12:0)+lifeR(0,35)+lifeLuck(L)*100,th=x.fm*1.5,cs=Math.round(lifeR(x.cs[0],x.cs[1])*m);
  let t;
  if(sc>=62+th){
    lifeSocScale(L,1+x.gr*m);L.money+=cs;lifeFameAdd(L,x.fm);lifeEf({p:4});L.kn=1;
    t=`${x.l} : tu es brillant·e ! L’interview (${nm}) fait le tour des réseaux : +${lifeNum(lifeSocTot(L)-bef)} abonnés${cs?`, cachet de ${lifeMoney(cs)}`:""}.`}
  else if(sc>=42+th){
    lifeSocScale(L,1+x.gr/3*m);L.money+=cs;lifeFameAdd(L,Math.round(x.fm/2));lifeEf({p:1});
    t=`${x.l} : une interview correcte (${nm}). +${lifeNum(lifeSocTot(L)-bef)} abonnés${cs?`, cachet de ${lifeMoney(cs)}`:""}.`}
  else{
    lifeSocScale(L,1-x.gr/2);lifeFameAdd(L,-Math.round(x.fm/2));lifeEf({p:-4});
    t=`${x.l} : tu bafouilles, une phrase maladroite est extraite et tourne en boucle. Interview ratée (${nm}) : −${lifeNum(bef-lifeSocTot(L))} abonnés.`}
  LIFE_SOC.forEach(pl=>{const S=lifeSocAll(L)[pl.k];if(S)t+=lifeSocMile(pl,S)});
  return t;
}
/* Livres : L.bk = [{n,k,ic,q(qualité),st:"w"(manuscrit)|"p"(publié),ed,yr,sold,inc,pr(promo),ro(royalties),pc(prix),ms}] */
const LIFE_BK=[
{k:"auto",ic:"📘",n:"Autobiographie",s:"Ton histoire : marche d’autant mieux que tu es célèbre",f:L=>L.fame*.5+L.p*.2+L.s*.15,ti:["Ma vie en ligne","Derrière l’écran","De zéro à la célébrité","Ce que vous ne voyez pas"]},
{k:"rom",ic:"📖",n:"Roman",s:"Demande de l’intelligence et du talent",f:L=>L.s*.45+L.p*.1,tal:["art","stage","music"],ti:["La Dernière Saison","Les Ombres de minuit","Un été sans retour","Le Silence des autres"]},
{k:"guide",ic:"💡",n:"Guide / développement perso",s:"Des conseils pour ta communauté",f:L=>L.s*.3+L.p*.25+L.fame*.2,tal:["lead","science"],ti:["Réussis ta vie en 10 étapes","Oser enfin","Le Déclic","Mon Plan pour y arriver"]},
{k:"bd",ic:"🎨",n:"BD / livre illustré",s:"Très visuel, les fans adorent",f:L=>L.l*.2+L.s*.2+L.p*.15+L.fame*.15,tal:["art","hands"],ti:["Les Aventures de moi-même","Petits Riens et Grands Rêves","Le Carnet secret","Cases et Confettis"]}];
const LIFE_BKMS=[1000,10000,100000,1000000];
const lifeBkBase=(L,b)=>(lifeSocTot(L)*.008+(L.fame||0)*20+30)*(.3+b.q/70)*(b.pr||1);
const lifeBkLast=L=>(L.bk||[]).filter(b=>b.st==="p"&&L.age-b.yr<=3).sort((a,b)=>b.yr-a.yr)[0];
function lifeBkMile(L,b){
  let t="";
  while(b.ms<LIFE_BKMS.length&&b.sold>=LIFE_BKMS[b.ms]){
    const n=LIFE_BKMS[b.ms++];t+=` 🏆 ${lifeNum(n)} exemplaires vendus${n>=10000?" : c’est un best-seller !":" !"}`;
    lifeEf({p:n>=10000?8:4});lifeFameAdd(L,[2,5,8,12][b.ms-1]);if(n>=100000)lifeFx(80);L.kn=1}
  return t;
}
function lifeBkWrite(ty){
  const L=LIFE,q=lifeK(Math.round(ty.f(L)*1.1+lifeR(0,30)+(ty.tal&&ty.tal.includes(L.tal)?12:0)),8,100);
  const b={id:(L.bki=(L.bki||0)+1),k:ty.k,ic:ty.ic,n:lifeP(ty.ti),q,st:"w",ed:"",yr:0,sold:0,inc:0,ms:0};
  (L.bk=L.bk||[]).push(b);lifeEf({s:2,p:-2});
  return `✍️ Tu passes des mois à écrire « ${b.n} » : le manuscrit est ${q>=75?"excellent":q>=45?"solide":"encore inégal"}. Il ne reste plus qu’à le publier !`;
}
function lifeBkPub(ed){
  const L=LIFE,b=(L.bk||[]).find(x=>x.st==="w");if(!b)return"";
  const E={self:{pr:1,ro:.7,pc:16,n:"en autoédition"},dig:{pr:.8,ro:.4,pc:8,n:"en version numérique"},pub:{pr:3,ro:.2,pc:18,n:"chez une maison d’édition"}}[ed];
  b.st="p";b.ed=ed;b.yr=L.age;b.pr=E.pr;b.ro=E.ro;b.pc=E.pc;
  const boom=lifeC(.04+b.q/1500+lifeLuck(L)/2),s=Math.round(lifeBkBase(L,b)*lifeR(45,75)/100*(boom?lifeR(4,10):1)),adv=ed==="pub"?Math.round((L.fame||0)*150+b.q*60):0,g=Math.round(s*b.pc*b.ro)+adv;
  L.money+=g;b.sold=s;b.inc=g;lifeFameAdd(L,ed==="pub"?4:2);lifeEf({p:5});
  let t=`📚 « ${b.n} » sort ${E.n} : ${lifeNum(s)} exemplaires vendus au lancement, +${lifeMoney(g)}${adv?` (avance de ${lifeMoney(adv)} comprise)`:""}.`;
  if(boom){t+=" Le bouche-à-oreille s’emballe : c’est un carton en librairie !";lifeFx(60);L.kn=1}
  return t+lifeBkMile(L,b);
}
/* Ventes des années suivantes (appelé au passage d'année). Renvoie l'argent gagné. */
function lifeBkYear(L){
  let inc=0;
  (L.bk||[]).forEach(b=>{
    if(b.st!=="p")return;const n=L.age-b.yr;if(n<1)return;
    const s=Math.round(lifeBkBase(L,b)*Math.pow(.5,n)*lifeR(70,130)/100);if(s<1)return;
    const g=Math.round(s*b.pc*b.ro);inc+=g;b.sold+=s;b.inc+=g;
    lifeLog(`📚 « ${b.n} » continue de se vendre : ${lifeNum(s)} exemplaires cette année.${lifeBkMile(L,b)}`,"good",L.kn,"📚");L.kn=0});
  return inc;
}
LIFE_ACT.push(
{g:"fame",k:"mdi",ic:"🎤",n:"Donner une interview",d:"Podcast, magazine, télé : gagne en Fame et en abonnés",c:0,ok:L=>!!L.fmu&&L.age>=13&&!L.jail,r:L=>""},
{g:"fame",k:"bkwrite",ic:"✍️",n:"Écrire un livre",d:"Autobiographie, roman, guide… à publier ensuite",c:0,ok:L=>!!L.fmu&&L.age>=14&&!L.jail&&!(L.bk||[]).some(b=>b.st==="w"),r:L=>""},
{g:"fame",k:"bkpub",ic:"📚",n:"Publier ton livre",d:"Autoédition, numérique ou maison d’édition",c:0,ok:L=>!!L.fmu&&!L.jail&&(L.bk||[]).some(b=>b.st==="w"),r:L=>""},
{g:"fame",k:"bkpromo",ic:"🖊️",n:"Dédicaces & tournée promo",d:"Vendre plus d’exemplaires de ton dernier livre",c:150,ok:L=>!!L.fmu&&!L.jail&&!!lifeBkLast(L),r:L=>{
  const b=lifeBkLast(L);if(!b)return"";const m=Math.max(0,LIFEMUL);
  const s=Math.round(lifeBkBase(L,b)*.3*m*lifeR(70,130)/100),g=Math.round(s*b.pc*b.ro);
  L.money+=g;b.sold+=s;b.inc+=g;lifeFameAdd(L,lifeR(1,3));lifeEf({p:2});
  return m>0?`🖊️ Dédicaces en librairie, passages en radio : ${lifeNum(s)} exemplaires de « ${b.n} » en plus, +${lifeMoney(g)}.${lifeBkMile(L,b)}`:`🖊️ Tu as déjà fait la tournée : plus personne ne vient te voir cette année.`}});
LIFE_POP.mdi={d:"Podcast, magazine, télé : gagne en Fame et en abonnés",p:L=>({ic:"🎤",t:`Ta Fame : ${Math.round(L.fame||0)}/100. Quelle interview acceptes-tu ?`,
  o:LIFE_MED.map(x=>({l:x.l,s:`${x.s} · Fame ${x.f}+`,no:(L.fame||0)<x.f,r:L=>lifeMedDo(x)}))})};
LIFE_POP.bkwrite={d:"Autobiographie, roman, guide… à publier ensuite",p:L=>({ic:"✍️",t:"Quel type de livre écris-tu ?",
  o:LIFE_BK.map(ty=>({l:`${ty.ic} ${ty.n}`,s:ty.s,r:L=>lifeBkWrite(ty)}))})};
LIFE_POP.bkpub={d:"Autoédition, numérique ou maison d’édition",p:L=>{const b=(L.bk||[]).find(x=>x.st==="w");return{ic:"📚",t:b?`« ${b.n} » · qualité ${b.q}/100. Comment le publies-tu ?`:"Aucun manuscrit.",
  o:[{l:"📦 Autoédition",s:"Tu gardes 70 % des ventes · promo limitée",c:600,r:L=>lifeBkPub("self")},
     {l:"📱 Version numérique",s:"Gratuit · 40 % des ventes · public plus restreint",r:L=>lifeBkPub("dig")},
     {l:"🏛️ Maison d’édition",s:"Fame 35+ · 20 % des ventes mais grosse promo et avance",no:(L.fame||0)<35,r:L=>lifeBkPub("pub")}]}}};
/* Carte Fame de l'onglet Réseaux */
function lifeFameCard(L){
  const f=Math.round(L.fame||0),dis=L.pend?"disabled":"",bk=L.bk||[],man=bk.find(b=>b.st==="w"),pub=bk.filter(b=>b.st==="p"),EDN={self:"Autoédité",dig:"Numérique",pub:"Maison d’édition"};
  let h=`<div class="lf-card lf-fame"><h3 class="lf-h3">🌟 Fame</h3><div class="lf-fame-top"><b class="lf-big">${f}<small>/100</small></b><span>${lifeFameRank(f)}</span></div><div class="lf-soc-bar gold"><u style="width:${f}%"></u></div><small>Elle monte avec tes abonnés, tes vidéos virales, tes interviews et ton livre. Sans actualité, elle redescend doucement.</small>
  <button class="lf-soc-go" data-act="mdi" ${dis}>🎤 Donner une interview</button><div class="lf-fame-sub">📚 Tes livres</div>`;
  if(man)h+=`<div class="lf-bk"><i>${man.ic}</i><span><b>${esc(man.n)}</b><small>Manuscrit prêt · qualité ${man.q}/100</small></span></div><button class="lf-soc-go" data-act="bkpub" ${dis}>📚 Publier ce livre</button>`;
  else h+=`<button class="lf-soc-go" data-act="bkwrite" ${dis}>✍️ Écrire un livre</button>`;
  pub.forEach(b=>{h+=`<div class="lf-bk"><i>${b.ic}</i><span><b>${esc(b.n)}</b><small>${EDN[b.ed]||""} · ${lifeNum(b.sold)} exemplaires vendus</small></span><em>${lifeMoney(b.inc)}</em></div>`});
  if(lifeBkLast(L))h+=`<button class="lf-soc-go" data-act="bkpromo" ${L.pend||L.money<150?"disabled":""}>🖊️ Dédicaces & promo · ${lifeMoney(150)}</button>`;
  return h+`</div>`;
}

/* ───── Vie royale : activités ───── */
LIFE_CAT.unshift(["roy","👑","Vie royale"]);
const lifePr=L=>!!L.roy&&!L.roy.cr,lifeKg=L=>!!L.roy&&!!L.roy.cr;
LIFE_ACT.push(
{g:"roy",k:"rcer",ic:"🎖️",n:"Cérémonie officielle",d:"Gagner en popularité",c:0,ok:L=>lifePr(L)&&L.age>=8,r:L=>{lifeRp(lifeR(2,5));lifeEf({p:1});return lifeP(["Tu inaugures un pont, ciseaux dorés en main : la foule applaudit.","Tu remets des médailles à des héros du quotidien. Beaucoup d’émotion.","Tu poses la première pierre d’un hôpital : les caméras adorent."])}},
{g:"roy",k:"rtour",ic:"🚂",n:"Tournée dans le royaume",d:"Aller à la rencontre du peuple",c:500,ok:L=>lifePr(L)&&L.age>=12,r:L=>{lifeRp(lifeR(3,7));lifeEf({p:2,h:-1});if(lifeC(.12)){lifeRp(-3);return"Tu visites des villages… mais une petite phrase maladroite est reprise par la presse."}return"Tu sillonnes le pays en train royal : poignées de mains, sourires et spécialités locales."}},
{g:"roy",k:"rdip",ic:"🌐",n:"Mission diplomatique",d:"Intelligence et popularité",c:2000,ok:L=>lifePr(L)&&L.age>=16,r:L=>{lifeEf({s:lifeR(2,4),p:2});lifeRp(lifeR(2,4));return"Tu représentes le royaume à l’étranger : tu apprends beaucoup, et ton pays est fier."}},
{g:"roy",k:"rstudy",ic:"📜",n:"Leçons de gouvernance",d:"Te préparer à régner",c:0,ok:L=>lifePr(L)&&L.age>=10,r:L=>{lifeEf({s:lifeR(3,6),p:-1});lifeRp(1);L.flags.rev=1;return"Droit, économie, histoire des traités : tu te prépares sérieusement à gouverner."}},
{g:"roy",k:"rhunt",ic:"🏇",n:"Chasse royale",d:"Santé et bonheur",c:300,ok:L=>!!L.roy&&L.age>=14,r:L=>{if(lifeC(.05)){lifeEf({h:-8,p:-2});return"Une chute de cheval en pleine chasse : quelques semaines de convalescence."}lifeEf({h:lifeR(2,4),p:3});return"Une journée dans les forêts du domaine royal, au grand air."}},
{g:"roy",k:"rcharity",ic:"🎗️",n:"Gala de charité",d:"Bonheur et popularité",c:2000,ok:L=>!!L.roy&&L.age>=12,r:L=>{lifeRp(lifeR(4,7));lifeEf({p:lifeR(3,5)});return"Ton gala de charité récolte des fonds record : le royaume t’adore un peu plus."}},
{g:"roy",k:"rball",ic:"💃",n:"Bal de la cour",d:"Rencontrer quelqu’un de la noblesse",c:0,ok:L=>!!L.roy&&L.age>=16&&!lifePartner(L),r:L=>""},
{g:"roy",k:"rfeast",ic:"🍷",n:"Banquet royal",d:"Bonheur et popularité",c:0,ok:L=>!!L.roy&&L.age>=12,r:L=>""},
{g:"roy",k:"rspeech",ic:"🎤",n:"Discours à la nation",d:"Rassurer ou galvaniser le peuple",c:0,ok:L=>lifeKg(L),r:L=>""},
{g:"roy",k:"rcouncil",ic:"🏛️",n:"Conseil des ministres",d:"Décisions pour le royaume",c:0,ok:L=>lifeKg(L),r:L=>""},
{g:"roy",k:"rstate",ic:"✈️",n:"Visite d’État",d:"Diplomatie et accords commerciaux",c:0,ok:L=>lifeKg(L),r:L=>""},
{g:"roy",k:"rfete",ic:"🎆",n:"Fête nationale",d:"Grande fête pour le peuple",c:0,ok:L=>lifeKg(L),r:L=>""}
);
["side","tutor"].forEach(k=>{const a=LIFE_ACT.find(x=>x.k===k),o=a&&a.ok;a&&(a.ok=L=>!L.roy&&o(L))});
LIFE_POP.rball=Object.assign(lifeLoveP(300,.55),{d:"Un·e noble te plaît ?"});
LIFE_POP.rfeast={d:"Quel banquet ?",p:L=>({ic:"🍷",t:"Quel banquet donnes-tu ?",o:[
  {l:"🥂 Dîner intime",s:"Quelques proches à table",c:3000,r:L=>{lifeEf({p:lifeR(3,5)});lifeRp(1);return"Un dîner chaleureux dans le petit salon du palais."}},
  {l:"🍷 Grand banquet",s:"La haute société invitée",c:20000,r:L=>{lifeEf({p:lifeR(5,8)});lifeRp(lifeR(3,5));return"Un banquet digne des plus grandes cours : toasts, musique et danses."}},
  {l:"🎆 Réception somptueuse",s:"Feux d’artifice et chefs étoilés",c:100000,r:L=>{lifeEf({p:lifeR(7,10)});lifeRp(lifeR(6,9));return"Une réception dont on parlera pendant des années dans tout le royaume."}}]})};
LIFE_POP.rspeech={d:"Quel ton adoptes-tu ?",p:L=>({ic:"🎤",t:"Ton discours est retransmis dans tout le pays. Quel ton adoptes-tu ?",o:[
  {l:"🕊️ Rassurant",s:"Calme et apaisant",r:L=>{lifeRp(lifeC(.75)?4:1);lifeEf({p:1});return"Ton discours apaise la nation. On te remercie de ta sérénité."}},
  {l:"🔥 Ambitieux",s:"Gros pari sur l’avenir",r:L=>{if(lifeC(.5)){lifeRp(9);lifeEf({p:3});return"Tes paroles enflamment le pays : le peuple croit en l’avenir !"}lifeRp(-5);return"Ton discours est jugé trop ambitieux, voire déconnecté."}},
  {l:"📣 Populiste (−4 M au trésor)",s:"Des promesses coûteuses",no:L.roy.tr<4e6,r:L=>{L.roy.tr-=4e6;lifeRp(7);return"Tes promesses font vibrer la foule… et trembler le ministre des Finances."}}]})};
LIFE_POP.rcouncil={d:"Quelle décision prends-tu ?",p:L=>{const R=L.roy,pol=(l,s,c,dp,txt)=>({l,s:`${s} · ${c>0?"coût":"gain"} : ${lifeMoney(Math.abs(c))}`,no:c>0&&R.tr<c,r:L=>{R.tr-=c;lifeRp(dp);lifeEf({p:1});return txt}});
  return{ic:"🏛️",t:`Trésor du royaume : ${lifeMoney(R.tr)}. Quelle décision prends-tu ?`,o:[
  pol("💸 Baisser les impôts","Le peuple respire",6e6,8,"Les impôts baissent : la population applaudit, les caisses se vident un peu."),
  pol("🏥 Financer les hôpitaux","Santé pour tous",8e6,6,"Les hôpitaux du royaume sont modernisés : ta cote grimpe."),
  pol("🎓 Investir dans les écoles","Un investissement d’avenir",7e6,5,"De nouvelles écoles ouvrent partout dans le royaume."),
  pol("🏗️ Lancer de grands travaux","Routes, ponts, stades",15e6,7,"Un chantier géant démarre : emplois et fierté nationale."),
  pol("🛡️ Renforcer l’armée","Sécurité et prestige",9e6,2,"L’armée s’équipe : le pays se sent protégé."),
  pol("📈 Augmenter les impôts","Remplir les caisses",-12e6,-6,"Les impôts augmentent : les caisses se remplissent, la colère monte.")]}}};
LIFE_POP.rstate={d:"Où te rends-tu ?",p:L=>{const R=L.roy,vis=(l,s,c,pp,txt)=>({l,s:`${s} · coût : ${lifeMoney(c)}`,no:R.tr<c,r:L=>{R.tr-=c;lifeRp(pp);lifeEf({p:2});if(lifeC(.55)){const g=lifeR(3,9)*1e6;R.tr+=g;return`${txt} Un accord commercial rapporte ${lifeMoney(g)} au royaume.`}return txt}});
  return{ic:"✈️",t:"Quelle visite d’État organises-tu ?",o:[
  vis("🤝 Pays voisin","Visite rapide",1e6,3,"Une visite chaleureuse chez ton voisin."),
  vis("🏛️ Grande puissance","Prestige maximal",3e6,6,"Tapis rouge, photos historiques et dîner d’État."),
  vis("🌏 Pays lointain","Découverte et nouveaux partenaires",2e6,4,"Un voyage mémorable aux antipodes.")]}}};
LIFE_POP.rfete={d:"Quelle fête organises-tu ?",p:L=>{const R=L.roy,fe=(l,s,c,pp,txt)=>({l,s:`${s} · coût : ${lifeMoney(c)}`,no:R.tr<c,r:L=>{R.tr-=c;lifeRp(pp);lifeEf({p:lifeR(3,6)});return txt}});
  return{ic:"🎆",t:`Trésor du royaume : ${lifeMoney(R.tr)}. Quelle fête organises-tu ?`,o:[
  fe("🎈 Fête populaire","Concerts et buffets en plein air",2e6,3,"Des milliers de personnes dansent dans les rues du royaume."),
  fe("🎆 Grande parade","Défilé et feux d’artifice",6e6,6,"Un défilé grandiose : le pays tout entier est en liesse."),
  fe("👑 Célébrations historiques","Un jour de congé pour tout le pays",15e6,10,"Cette fête restera dans les mémoires : le royaume est uni derrière toi.")]}}};

Object.entries(LIFE_POP).forEach(([k,pp])=>{const a=LIFE_ACT.find(x=>x.k===k);if(a){a.pd=pp.pd;a.p=pp.p;a.c=0;if(pp.d)a.d=pp.d}});

/* ───── création / sauvegarde ───── */
function lifeNew(o){
  const C=LIFE_C.find(c=>c.k===o.c)||LIFE_C[0],f=Math.random(),fam=f<.25?0:f<.8?1:2;
  const L={v:1,name:o.n,g:o.g,i:o.i,c:C.k,last:(o.ln||"").trim()||lifeP(C.l),by:new Date().getFullYear(),age:0,
    h:lifeR(60,92),p:lifeR(55,88),s:lifeR(25,70),l:lifeR(25,70),money:0,fam,edu:0,study:null,job:null,jail:0,rec:0,ret:0,pension:0,
    tr:o.tr.slice(),assets:[],rel:[],rid:0,log:[],done:{},flags:{},pend:null,pc:{},q:[],alive:1,peak:0,hs:0,hn:0,ever:{},cause:"",d:0,best:0,bestk:"",bs:0,kn:0,pg:[],soc:{}};
  LIFE=L;
  o.tr.forEach(k=>{const t=LIFE_TR.find(x=>x.k===k);t&&t.f(L)});
  let tk=o.t;if(tk==="rand")tk=lifeP(LIFE_TAL).k;
  const T=LIFE_TAL.find(x=>x.k===tk);L.tal=T?T.k:"";
  T&&Object.keys(T.st).forEach(k=>{L[k]+=T.st[k]});
  ["h","p","s","l"].forEach(k=>L[k]=lifeK(L[k]));
  if(lifeC(LIFE_ROYP)){L.roy={pop:lifeR(50,70),cr:0,reg:0,tr:0,reign:0};L.fam=2;L.money=lifeR(15000,40000)}
  const mom=lifeAddRel("par","f",lifeR(22,38),lifeR(60,90)),dad=lifeAddRel("par","m",mom.age+lifeR(-3,6),lifeR(55,90));
  lifeC(.4)&&lifeAddRel("sib",lifeP(["m","f"]),lifeR(2,8),lifeR(40,75));
  lifeC(.12)&&lifeAddRel("sib",lifeP(["m","f"]),lifeR(9,14),lifeR(40,75));
  lifeLog(L.roy?`Tu es né${L.g==="f"?"e princesse":" prince"} en ${L.by}, héritier${L.g==="f"?"e":""} du trône de ${C.n}${lifeFlT(C)}. Tes parents, la reine ${mom.n} et le roi ${dad.n} ${L.last}, règnent sur le royaume.`:`Tu es né·e en ${L.by} (${C.n}${lifeFlT(C)}). Tes parents, ${mom.n} et ${dad.n} ${L.last}, ${["comptent chaque centime","vivent confortablement","vivent dans l’aisance"][fam]}.`,"",1,"🍼");
  T&&lifeLog(`Très tôt, on remarque ton talent : ${T.n.toLowerCase()}.`,"",0,T.ic);
  lifeSave();return L}

/* ───── tour de jeu : une année ───── */
function lifeYear(){
  const L=LIFE;if(!L||!L.alive||L.pend||L.itv||(L.nameq&&L.nameq.length))return;
  L.ys=L.ys||{};L.ys[L.age+1]={h:L.h,p:L.p,s:L.s,l:L.l,m:Math.round(L.money)};Object.keys(L.ys).forEach(k=>{+k<L.age-60&&delete L.ys[k]});
  L.age++;L.done={};L.acnt={};L.atot=0;L.apd={};L.ap=null;L.q=[];L.d=0;L.cause="";const a=L.age,rev=L.flags.rev;L.flags.rev=0;

  /* 1. vieillissement */
  const dh=a<14?lifeR(0,2):a<30?lifeR(0,1):a<50?-lifeR(0,1):a<65?-lifeR(0,2):a<80?-lifeR(1,3):-lifeR(2,5);
  L.h+=dh;if(L.flags.smoke)L.h-=lifeR(1,3);if(L.p<25)L.h-=1;if(a<65&&L.h<75)L.h+=lifeR(0,2);if(L.flags.pet)L.p+=1;
  if(a>35)L.l-=lifeR(0,2);if(a>70)L.s-=lifeR(0,2);
  L.p+=lifeR(-3,3);
  ["h","p","s","l"].forEach(k=>L[k]=lifeK(L[k]));

  /* 2. études */
  if(L.study&&!L.jail){
    const S=L.study;
    if(lifeC(lifeK(.55+L.s/200+(rev?.15:0),0,.95))){
      S.left--;L.s=lifeK(L.s+1);
      if(S.left<=0){L.edu=S.t;L.study=null;lifeLog(`Diplôme obtenu : ${LIFE_EDU[S.t]} !`,"good",1,"🎓");lifeFx(60);S.t<4&&a<45&&L.q.push("nextstudy")}
      else lifeLog(`Année validée en ${LIFE_EDU[S.t]} (encore ${S.left} an${S.left>1?"s":""}).`,"good",0,"📖")
    }else{L.p=lifeK(L.p-5);lifeLog("Tu rates tes examens : tu redoubles.","bad",0,"📉")}
  }

  /* 3. argent */
  let inc=0,exp=0;
  if(!L.jail){
    if(L.job){const s=lifeSal(L);L.job.last=s;L.lastSal=s;inc+=Math.round(s*.78)}
    else if(L.ret)inc+=L.pension;
    if(a>=12&&a<18)inc+=(L.fam+1)*250;
    if(L.roy)inc+=L.roy.cr?lifeR(350000,520000):a>=18?lifeR(40000,70000):0;
    const hp=a<25&&(L.study||!L.job)&&lifeFam(L,"par").length>0;
    if(a>=19&&!hp)exp+=(L.assets.some(x=>x.home)||L.roy?2500:7000);
    exp+=lifeFam(L,"kid").filter(r=>r.age<18).length*3000;
    L.assets.forEach(x=>{const d=LIFE_AS.find(z=>z.k===x.k);exp+=d.up||0});
    if(L.study)exp+=Math.round(L.study.fee*(1-L.fam*.5));
  }
  if(L.money>5000)inc+=Math.round(L.money*.015);
  inc+=lifeSocYear(L);
  L.money+=inc-exp;
  L.assets.forEach(x=>{const d=LIFE_AS.find(z=>z.k===x.k);x.v=Math.round(d.home?x.v*(1+d.app):x.v*.88)});
  L.peak=Math.max(L.peak,lifeNet(L));
  if(a>=12&&(inc||exp))lifeLog(`Bilan de l’année : +${lifeMoney(inc)} / −${lifeMoney(exp)}`,"",0,"💶");
  if(L.money<0)L.p=lifeK(L.p-(L.money<-20000?5:2));
  if(L.money<-60000&&L.assets.length){L.assets=[];L.money=-20000;lifeLog("Endetté·e jusqu’au cou, tu dois vendre tous tes biens.","bad",1,"🏚️")}

  if(L.roy)lifeRoyYear(L,a);

  /* 4. travail */
  if(L.job&&!L.jail){
    const J=lifeJob(L),ot=L.job.ot;L.job.yrs++;L.job.ot=0;
    if(J.mx&&a>J.mx){L.job=null;lifeLog(`Ta carrière de ${J.n.toLowerCase()} s’arrête : l’âge a fini par se faire sentir.`,"",1,"🏁")}
    else if(L.job.lv<3&&L.job.yrs>=2&&lifeC(.16+L.s/400+(ot?.22:0)+lifeLuck(L)+(lifeTalJob(L,J)?.1:0))){L.job.lv++;L.job.yrs=0;lifeEf({p:5});lifeBest(L);lifeLog(`Promotion ! Tu deviens ${J.L[L.job.lv][0]}.`,"good",1,"📈")}
    else if(!ot&&L.p<30&&lifeC(.07)){L.job=null;lifeLog("Licencié·e pour manque d’implication.","bad",1,"📦")}
  }

  /* 4b. naissances */
  L.pg=L.pg||[];
  if(L.pg.length){const pg=L.pg;L.pg=[];pg.forEach(p=>lifeBirth(p))}

  /* 5. proches */
  L.rel.forEach(r=>{
    if(!r.al)return;r.age++;
    if(!r.tc)r.rel-=(r.t==="fr"||r.t==="pt"||r.t==="sp")?lifeR(2,6):lifeR(0,3);
    r.tc=0;r.rel=lifeK(r.rel);
    const lim=r.t==="par"?66:r.t==="kid"?80:74;
    if(r.age>lim&&lifeC(((r.age-lim)**2)/1100+.01))return lifeRelDie(r);
    if(r.age<60&&lifeC(.0007))return lifeRelDie(r,1);
    if(r.t==="fr"&&r.rel<8){r.al=0;lifeLog(`${r.n} et toi vous êtes perdu·es de vue pour de bon.`,"bad",0,"👋")}
    else if(r.t==="pt"&&r.rel<12){r.al=0;L.p=lifeK(L.p-8);lifeLog(`${r.n} te quitte. Le cœur en miettes.`,"bad",1,"💔")}
    else if(r.t==="sp"&&r.rel<10){r.al=0;L.p=lifeK(L.p-14);L.money-=Math.max(0,Math.round(L.money*.3));lifeLog(`${r.n} demande le divorce. Les avocats s’en mêlent.`,"bad",1,"⚖️")}
  });

  /* 6. événements */
  if(!L.jail){
    LIFE_EV.forEach(e=>{e.fx&&a>=e.a[0]&&a<=e.a[1]&&(!e.if||e.if(L))&&L.q.push(e.k)});
    const pool=LIFE_EV.filter(e=>!e.fx&&!e.nr&&!(L.roy&&e.nroy)&&a>=e.a[0]&&a<=e.a[1]&&(!e.if||e.if(L))&&!(e.once&&L.ever[e.k]!==undefined)&&!(L.ever[e.k]!==undefined&&a-L.ever[e.k]<(e.cd===undefined?3:e.cd)));
    let n=a<3?0:1+(lifeC(.5)?1:0)+(lifeC(.12)?1:0);
    while(n--&&pool.length){
      const ws=pool.map(e=>typeof e.w==="function"?e.w(L):(e.w===undefined?1:e.w)),tot=ws.reduce((s,x)=>s+x,0);
      if(tot<=0)break;let x=Math.random()*tot,i=0;while(i<pool.length-1&&x>ws[i]){x-=ws[i];i++}
      L.q.push(pool[i].k);pool.splice(i,1)}
  }else{
    L.jail--;L.h=lifeK(L.h-lifeR(1,3));L.p=lifeK(L.p-lifeR(3,6));
    if(L.jail<=0){L.job=null;lifeLog("Tu sors de prison. Casier judiciaire en poche : certains métiers te seront fermés.","bad",1,"🔓")}
    else lifeLog(`Une année derrière les barreaux (encore ${L.jail} an${L.jail>1?"s":""}).`,"bad",0,"⛓️")}

  /* 7. mortalité */
  if(lifeC(a<60?.0005:Math.pow(a-60,2)/3600))L.h=0;
  else if(L.h<18&&lifeC(.12)){L.h=0;L.cause=L.cause||"est mort·e de complications de santé"}
  L.hs+=L.p;L.hn++;
  lifeNext();lifeSave();
}
function lifeBest(L){const j=lifeJob(L);if(!j)return;const s=j.L[L.job.lv][1];if(s>(L.bs||0)){L.bs=s;L.bestk=j.k;L.best=L.job.lv+1}}
function lifeSal(L){const J=lifeJob(L);let s=J.L[L.job.lv][1]*(L.job.mult||1);if(J.v)s*=.3+Math.random()*2.2;return Math.round(s)}
function lifeRelDie(r,acc){
  lifeRelDie0(r,acc);const L=LIFE;
  if(L.roy&&!L.roy.cr&&r.t==="par"&&r.g==="m"){
    if(L.age>=18)lifeCrown(`Ton père ${r.n} n’est plus. Le trône te revient.`);
    else{L.roy.reg=1;lifeLog("Le roi n’est plus : tu es trop jeune pour régner, un régent gouverne jusqu’à tes 18 ans.","bad",1,"👑")}}
}
function lifeRelDie0(r,acc){
  const L=LIFE;r.al=0;r.dd=1;const lb=lifeLabel(r).toLowerCase();
  if(r.t==="par"){const g=lifeR(2000,12000)*(L.fam+1);L.money+=g;L.p=lifeK(L.p-lifeR(8,16));lifeLog(`Ton ${lb} ${r.n} est décédé${r.g==="f"?"e":""}${acc?" accidentellement":""} à ${r.age} ans. Tu hérites de ${lifeMoney(g)}.`,"bad",1,"🕯️")}
  else{L.p=lifeK(L.p-(r.t==="sp"||r.t==="kid"?lifeR(20,32):lifeR(5,12)));lifeLog(`Ton ${lb} ${r.n} est décédé${r.g==="f"?"e":""} à ${r.age} ans.`,"bad",r.t==="sp"||r.t==="kid"?1:0,"🕯️")}
}
function lifeNext(){
  const L=LIFE;
  while(L.q.length&&!L.pend){
    const id=L.q.shift(),e=LIFE_EV.find(x=>x.k===id);if(!e||(e.if&&!e.if(L)))continue;L.ever[e.k]=L.age;
    if(e.o){L.pend=e.k;L.pc=e.pre?(e.pre(L)||{}):{}}
    else{L.d=0;const t=e.r(L);lifeLog(t,L.d>0?"good":L.d<0?"bad":"",e.m,e.ic)}
  }
}
function lifePick(i){
  const L=LIFE,e=L&&L.pend&&LIFE_EV.find(x=>x.k===L.pend);if(!e)return;
  const o=e.o[i];if(!o||(o.c&&L.money<o.c)||(o.ok&&!o.ok(L)))return;
  L.d=0;if(o.c)L.money-=o.c;
  const t=o.r(L);L.pend=null;L.pc={};
  lifeLog(t,L.d>0?"good":L.d<0?"bad":"",e.m,e.ic);
  lifeNext();lifeSave();lifeSnd("tick");lifeRender();
}
function lifeDo(k){
  const L=LIFE,A=LIFE_ACT.find(x=>x.k===k);
  if(!A||L.pend||L.jail||!A.ok(L)||L.money<A.c)return;
  if(A.p){L.apd=L.apd||{};if(!L.apd[A.k])L.apd[A.k]=A.pd?A.pd(L):{};L.ap={k:A.k};lifeSave();lifeSnd("tick");return lifeRender()}
  L.money-=A.c;L.d=0;
  LIFEMUL=lifeActMul(L,A.k);let t;try{t=A.r(L)}finally{LIFEMUL=1}lifeActUse(L,A.k);
  lifeLog(t,L.d>0?"good":L.d<0?"bad":"",L.kn,A.ic);L.kn=0;
  lifeSave();lifeSnd("tick");lifeRender();
}
/* Rendements décroissants : une même activité rapporte de moins en moins dans l'année, puis fait perdre des stats. Trop d'activités au total = pareil. */
const lifeActN=(L,k)=>(L.acnt&&L.acnt[k])||0;
const lifeIsPost=k=>LIFE_SOC.some(p=>p.k+"post"===k);
function lifeActMul(L,k){
  const n=lifeActN(L,k),T=L.atot||0;
  if(lifeIsPost(k))return n<5?1:n===5?.6:n===6?.35:.15;let m=n<2?1:n===2?.6:n===3?.3:n===4?0:n<7?-.5:-1;
  if(T>=14)m=Math.min(m,-.4);else if(T>=10)m=Math.min(m,.35);
  return m;
}
function lifeActUse(L,k){L.acnt=L.acnt||{};L.acnt[k]=(L.acnt[k]||0)+1;if(!lifeIsPost(k))L.atot=(L.atot||0)+1}
/* Choix dans le pop-up d'une activité */
function lifeApick(i){
  const L=LIFE,ap=L&&L.ap,A=ap&&LIFE_ACT.find(x=>x.k===ap.k);
  if(!A||!A.p||L.pend||L.jail||!A.ok(L)){if(L)L.ap=null;return lifeRender()}
  L.apd=L.apd||{};const d=L.apd[A.k]||(L.apd[A.k]=A.pd?A.pd(L):{}),o=A.p(L,d).o[i];if(!o)return;
  if(o.rr){const n=(d.rr||0)+1;L.apd[A.k]=A.pd(L);L.apd[A.k].rr=n;lifeSave();lifeSnd("tick");return lifeRender()}
  if(o.pg!==undefined){d.pg=o.pg;lifeSave();lifeSnd("tick");return lifeRender()}
  if(o.no||(o.c&&L.money<o.c))return;
  L.money-=o.c||0;L.d=0;
  LIFEMUL=lifeActMul(L,A.k);let t;try{t=o.r(L,d)}finally{LIFEMUL=1}
  lifeActUse(L,A.k);delete L.apd[A.k];L.ap=null;
  lifeLog(t,L.d>0?"good":L.d<0?"bad":"",L.kn,A.ic);L.kn=0;
  lifeSave();lifeSnd("tick");lifeRender();
}
function lifeApop(L){
  const ap=L.ap;if(!ap||L.jail)return"";
  const A=LIFE_ACT.find(x=>x.k===ap.k);if(!A||!A.p)return"";
  L.apd=L.apd||{};const d=L.apd[A.k]||(L.apd[A.k]=A.pd?A.pd(L):{}),P=A.p(L,d),m=lifeActMul(L,A.k);
  const warn=m>=1?"":m>0?`<div class="lf-pp-warn">📉 Tu as déjà beaucoup fait ça cette année : les gains sont réduits.</div>`:m===0?`<div class="lf-pp-warn">😐 Tu en as fait trop : ça ne t’apportera plus rien cette année.</div>`:`<div class="lf-pp-warn bad">🔻 Trop, c’est trop : tes statistiques risquent de baisser.</div>`;
  return`<div class="lf-modal"><button class="lf-mbd" data-aclose="1" aria-label="Fermer"></button><div class="lf-pop" role="dialog" aria-modal="true"><div class="lf-pop-h"><i>${P.ic||A.ic}</i><span><b>${esc(A.n)}</b><small>${esc(P.t)}</small></span><button class="lf-x" data-aclose="1" aria-label="Fermer">✕</button></div><div class="lf-pop-b">${P.card?`<div class="lf-cand">${P.card}</div>`:""}${warn}<div class="lf-ch">${P.o.map((o,i)=>{const bad=o.no||(o.c&&L.money<o.c);return`<button data-apick="${i}" ${bad?"disabled":""}><b>${o.lh||esc(o.l)}</b>${o.s?`<small>${esc(o.s)}</small>`:""}${o.c?`<em>${lifeMoney(o.c)}</em>`:""}</button>`}).join("")}<button class="lf-chx" data-aclose="1">↩ Annuler</button></div></div></div></div>`;
}


/* ───── amour, grossesse, enfants ───── */
/* Faire l'amour : à partir de 16 ans, partenaire / époux·se / ami·e, jamais la famille. Écart d'âge encadré tant qu'un des deux est mineur. */
function lifeSexOk(L,r){
  if(!r||!r.al||L.jail)return false;
  if(!["pt","sp","fr"].includes(r.t))return false;
  if(L.age<16||r.age<16)return false;
  if((L.age<18&&r.age>19)||(r.age<18&&L.age>19))return false;
  if(r.t==="fr"&&L.i!=="b"&&r.g!==L.i)return false;
  return true;
}
const lifeMomOf=(L,r)=>L.g===r.g?null:(L.g==="f"?"me":r.id);
const lifePreg=(L,id)=>(L.pg||[]).some(p=>p.mom===id);
function lifeCanKid(L,r){const m=lifeMomOf(L,r);if(!m)return false;const ma=m==="me"?L.age:r.age;return ma>=16&&ma<=46}
function lifeTryPreg(r,base){
  /* silencieux : on ne sait qu'on était enceinte qu'à la naissance, l'année suivante */
  const L=LIFE;L.pg=L.pg||[];if(!lifeCanKid(L,r))return 0;
  const m=lifeMomOf(L,r);if(lifePreg(L,m))return 0;
  const ma=m==="me"?L.age:r.age,fert=ma<=35?1:ma<=40?.85:.6;
  if(!lifeC(base*fert))return 0;
  L.pg.push({mom:m,o:m==="me"?r.id:0});return 1;
}
function lifeBirth(p){
  const L=LIFE,me=p.mom==="me",mom=me?null:L.rel.find(x=>x.id===p.mom),oth=p.o?L.rel.find(x=>x.id===p.o):null;
  L.d=0;
  if(lifeC(.06)){lifeEf({p:-10,h:me?-4:0});lifeLog(me?"Tu fais une fausse couche. Une épreuve douloureuse qui te laisse sans voix.":`${mom?mom.n:"Ta compagne"} fait une fausse couche. Vous traversez ça ensemble, tant bien que mal.`,"bad",1,"🥀");return}
  const n=lifeC(.03)?2:1;L.nameq=L.nameq||[];
  for(let i=0;i<n;i++){
    const g=lifeP(["m","f"]),k=lifeAddRel("kid",g,0,80);k.pa=p.o||0;L.nameq.push(k.id);
    const w=g==="f"?"une fille":"un garçon",tw=n===2&&!i?" Et ce sont des jumeaux !":"";
    if(me)lifeLog(`Surprise : tu étais enceinte depuis l’an dernier ! Tu mets au monde ${w}${oth?`, avec ${oth.n}`:""} !${tw}`,"good",1,"👶");
    else lifeLog(`${mom?mom.n:"Ta compagne"} accouche : c’est ${w} !${tw}`,"good",1,"👶");
  }
  lifeEf({p:12+(n-1)*4});lifeFx(70);lifeSnd("win");
  if(me){
    if(lifeC(.05)){const d=lifeR(8,18);lifeEf({h:-d});lifeLog(`Accouchement compliqué : tu perds ${d} points de santé.`,"bad",0,"🏥")}
    if(lifeC(.003+(L.age>38?.012:0))){L.h=0;L.cause="est mort·e en donnant la vie"}
  }
}
function lifeLove(r,prot){
  const L=LIFE;if(!lifeSexOk(L,r)||L.done["l"+r.id])return;
  L.done["l"+r.id]=1;r.tc=1;L.d=0;
  const pt=lifePartner(L),cheat=!!pt&&pt.id!==r.id&&r.t==="fr";
  r.rel=lifeK(r.rel+lifeR(5,12));lifeEf({p:lifeR(3,8)});
  lifeLog(`Nuit intime avec ${r.n}${prot?", en faisant attention":", sans protection"}. ${r.t==="sp"?"Le couple se retrouve.":"Les sentiments se compliquent."}`,"good",0,"❤️");
  if(cheat&&lifeC(.5)){pt.rel=lifeK(pt.rel-45);lifeEf({p:-6});lifeLog(`${pt.n} découvre que tu l’as trompé${pt.g==="f"?"e":""}. La confiance est brisée.`,"bad",1,"💔")}
  if(lifeC(prot?.01:(r.t==="fr"?.1:.04))){const d=lifeR(5,12);lifeEf({h:-d,p:-3});L.flags.sick=1;lifeLog(`Une infection te tombe dessus (${d} points de santé perdus). Un tour chez le médecin s’impose.`,"bad",0,"🦠")}
  if(r.t==="fr"&&!lifePartner(L)&&lifeC(.4)){r.t="pt";r.rel=lifeK(r.rel+10);lifeEf({p:6});lifeLog(`Ça devient sérieux : ${r.n} et toi êtes maintenant en couple.`,"good",1,"💞")}
  lifeTryPreg(r,prot?.03:.88);
}

/* Aventure d'un soir avec un·e inconnu·e (adultes uniquement, sans détail) */
function lifeStranger(prot){
  const L=LIFE,pt=lifePartner(L);let t="Une rencontre d’un soir, sans lendemain."+(prot?" Tu as fait attention.":" Sans protection…");
  lifeEf({p:lifeR(2,6)});
  if(pt&&lifeC(.5)){pt.rel=lifeK(pt.rel-45);lifeEf({p:-6});t+=` ${pt.n} apprend que tu l’as trompé${pt.g==="f"?"e":""}. La confiance est brisée.`}
  if(lifeC(prot?.01:.1)){const d=lifeR(5,12);lifeEf({h:-d,p:-3});L.flags.sick=1;t+=` Une infection te tombe dessus (${d} points de santé perdus).`}
  if(!prot&&L.g==="f"&&L.age<=46&&!lifePreg(L,"me")&&lifeC(.3)){L.pg=L.pg||[];L.pg.push({mom:"me",o:0});t+=" Quelques semaines plus tard, tu te poses des questions…"}
  return t;
}

/* ───── mort ───── */
function lifeScore(L){
  const kids=L.rel.filter(r=>r.t==="kid").length,sp=L.rel.some(r=>r.t==="sp"),fr=L.rel.filter(r=>r.t==="fr").length;
  return Math.max(0,Math.round(L.age*6+Math.min(600,L.peak/3000)+L.edu*35+L.best*30+Math.min(150,Math.round(lifeSocTot(L)/20000))+kids*30+(sp?60:0)+fr*8+L.hs/Math.max(1,L.hn)*3-L.rec*40+(L.rk?100:0)+(L.rky||0)*6))
}
function lifeDie(){
  const L=LIFE;if(!L||!L.alive)return;
  L.alive=0;
  if(!L.cause)L.cause=L.age>=75?lifeP(["s’est éteint·e paisiblement dans son sommeil","a eu une crise cardiaque","a été emporté·e par une longue maladie"]):L.flags.smoke?"est mort·e d’un cancer du poumon":L.age<18?"est mort·e d’une maladie soudaine":"est mort·e d’un problème de santé";
  const sc=lifeScore(L),hall=lifeGet(LIFE_HALL,[]),prev=hall.reduce((m,x)=>Math.max(m,x.s),0);
  hall.unshift({n:L.name+" "+L.last,a:L.age,s:sc,c:L.c});hall.length>8&&hall.pop();lifeSet(LIFE_HALL,hall);
  try{localStorage.removeItem(LIFE_KEY)}catch{}
  lifeSnd("lose");lifeDeath(sc,prev);
}

/* ───── écrans ───── */
function lifeShell(inner,cls){
  /* On réutilise l'élément racine .lf au lieu de le recréer : plus de flash / écran noir à chaque action. */
  const app=$("#app"),full=`${inner}<div class="lf-rot"><i>📱</i><b>Passe en mode paysage</b><small>MentaLife se joue en plein écran, en paysage.</small><button id="lf-rotok">Jouer quand même</button></div>`,
    want=("lf "+(cls||"")+(LIFEFORCE?" lf-force":"")).replace(/\s+/g," ").trim(),el=app.children.length===1&&app.firstElementChild;
  if(el&&el.classList.contains("lf")){el.className=want;el.innerHTML=full}
  else{app.className="";app.innerHTML=`<div class="${want}">${full}</div>`}
  const b=$("#lf-rotok");b&&(b.onclick=()=>{LIFEFORCE=1;const l=document.querySelector(".lf");l&&l.classList.add("lf-force")});
}
/* plein écran + verrouillage paysage (si le navigateur le permet) */
function lifeFS(on){
  try{
    const d=document,e=d.documentElement;
    if(on===false||(on===undefined&&d.fullscreenElement)){d.fullscreenElement&&d.exitFullscreen&&d.exitFullscreen().catch(()=>{});return}
    if(!d.fullscreenElement&&e.requestFullscreen)e.requestFullscreen().then(()=>{try{screen.orientation.lock("landscape").catch(()=>{})}catch{}}).catch(()=>{});
  }catch{}
}
function lifeLeave(){
  lifeSave();LIFE=null;LIFERN=0;
  try{document.fullscreenElement&&document.exitFullscreen().catch(()=>{});screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch{}
  menu();
}
function lifeMode(){LIFE=null;LIFERN=0;LIFET="a";lifeIntro()}

function lifeIntro(){
  const sv=lifeGet(LIFE_KEY,null),ok=sv&&sv.v===1&&sv.alive,hall=lifeGet(LIFE_HALL,[]);
  const best=hall.reduce((m,x)=>Math.max(m,x.s),0);
  lifeShell(`<div class="lf-scr"><div class="lf-intro-in">
  <div class="lf-hero"><div class="lf-orb" aria-hidden="true"></div><span class="lf-kick">Simulateur de vie</span><h1>Menta<em>Life</em></h1><p>Une vie entière, une année à la fois. Étudie, travaille, tombe amoureux·se, fonde une famille : à toi d’écrire l’histoire.</p></div>
  <div class="lf-intro-r">
   <div class="lf-box">
    ${ok?`<button class="lf-go" id="lf-cont">Reprendre la vie de ${esc(sv.name)}<small>${sv.age} ans · ${esc(lifeStage(sv.age))}</small></button>`:""}
    <button class="lf-go ${ok?"alt":""}" id="lf-new">${ok?"Commencer une nouvelle vie":"Naître"}</button>
    <button class="lf-ghost" id="lf-back">Retour aux jeux</button>
    <small class="lf-tiny">Solo : ta vie est sauvegardée automatiquement sur cet appareil.</small>
   </div>
   ${hall.length?`<div class="lf-box"><h3 class="lf-h3">Tes dernières vies${best?` <span class="lf-chip">Record ${best} pts</span>`:""}</h3><div class="lf-hall">${hall.map(x=>`<div><b>${esc(x.n)}</b><span>${x.a} ans</span><em>${x.s} pts</em></div>`).join("")}</div></div>`:""}
  </div></div></div>`,"lf-intro");
  const c=$("#lf-cont");c&&(c.onclick=()=>{LIFE=sv;LIFE.pg=LIFE.pg||[];LIFET="a";lifeSnd("launch");lifeRender()});
  $("#lf-new").onclick=()=>{if(ok&&!confirm("Ta vie en cours sera perdue. Continuer ?"))return;lifeCreate()};
  $("#lf-back").onclick=lifeLeave;
}
function lifeCreate(){
  LIFEF=LIFEF||{n:"",ln:"",g:"m",c:"fr",t:"none"};LIFEF.t=LIFEF.t||"none";
  const F=LIFEF,cs=LIFE_C.slice().sort((a,b)=>a.n.localeCompare(b.n,"fr"));
  lifeShell(`<div class="lf-scr"><div class="lf-create">
  <div class="lf-top"><button class="lf-ghost sm" id="lf-bk">← Retour</button><b>Nouvelle vie</b><span></span></div>
  <div class="lf-cols">
   <div class="lf-box">
    <label class="lf-lab">Ton prénom</label>
    <div class="lf-namerow"><input id="lf-name" maxlength="18" placeholder="Prénom" value="${esc(F.n)}" autocomplete="off" spellcheck="false"><button class="lf-dice" id="lf-dice" title="Prénom au hasard">🎲</button></div>
    <label class="lf-lab">Ton nom de famille <small>(vide = au hasard selon le pays)</small></label>
    <input id="lf-ln" maxlength="22" placeholder="Nom de famille" value="${esc(F.ln||"")}" autocomplete="off" spellcheck="false">
    <label class="lf-lab">Tu es</label>
    <div class="lf-chips" id="lf-g"><button data-v="m" class="${F.g==="m"?"on":""}">Un garçon</button><button data-v="f" class="${F.g==="f"?"on":""}">Une fille</button></div>
    <label class="lf-lab">Ton talent spécial <small>(un coup de pouce pour la vie)</small></label>
    <div class="lf-chips lf-tal" id="lf-t">${lifeTalList().map(t=>`<button data-v="${t.k}" class="${F.t===t.k?"on":""}">${t.ic} ${t.n}</button>`).join("")}</div>
    <small class="lf-tiny" id="lf-td"></small>
    <button class="lf-go" id="lf-start">Naître</button>
   </div>
   <div class="lf-box">
    <label class="lf-lab">Pays de naissance <small>(${cs.length} au choix)</small></label>
    <input class="lf-cs" id="lf-cs" placeholder="Rechercher un pays…" autocomplete="off" spellcheck="false">
    <div class="lf-chips lf-clist" id="lf-c">${cs.map(c=>`<button data-v="${c.k}" class="${F.c===c.k?"on":""}">${lifeFl(c)} ${c.n}</button>`).join("")}</div>
   </div>
  </div></div></div>`,"lf-cre");
  const nm=$("#lf-name"),ln=$("#lf-ln");nm.oninput=()=>{F.n=nm.value};ln.oninput=()=>{F.ln=ln.value};
  $("#lf-bk").onclick=lifeIntro;
  $("#lf-dice").onclick=()=>{const C=LIFE_C.find(c=>c.k===F.c);F.n=lifeP(C[F.g==="f"?"w":"m"]);nm.value=F.n;F.ln=lifeP(C.l);ln.value=F.ln;lifeSnd("tick")};
  const bind=(id,key)=>document.querySelectorAll("#"+id+" button").forEach(b=>b.onclick=()=>{F[key]=b.dataset.v;document.querySelectorAll("#"+id+" button").forEach(x=>x.classList.toggle("on",x.dataset.v===F[key]));lifeSnd("tick")});
  bind("lf-g","g");bind("lf-c","c");bind("lf-t","t");
  const tl=lifeTalList(),td=()=>{const t=tl.find(x=>x.k===F.t)||tl[0],e=$("#lf-td");e&&(e.textContent=t.d)};
  document.querySelectorAll("#lf-t button").forEach(b=>b.addEventListener("click",td));td();
  const nz=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),cq=$("#lf-cs");
  cq.oninput=()=>{const q=nz(cq.value.trim());document.querySelectorAll("#lf-c button").forEach(b=>b.style.display=nz(b.textContent).includes(q)?"":"none")};
  $("#lf-start").onclick=()=>{
    const C=LIFE_C.find(c=>c.k===F.c)||LIFE_C[0];
    const n=(F.n||"").trim()||lifeP(C[F.g==="f"?"w":"m"]);
    LIFE=lifeNew({n,ln:(F.ln||"").trim().slice(0,22),g:F.g,i:"b",c:C.k,tr:[],t:F.t});LIFEF=null;LIFET="a";LIFESC={j:0,p:0};lifeSnd("launch");
    try{typeof logPlay==="function"&&logPlay("mentalife")}catch{}
    lifeRender();
  };
}
/* écran principal : 3 colonnes (profil · journal · actions). Le bouton « Année suivante » vit dans la colonne de gauche, hors du défilement : il ne bouge jamais. */
function lifeRender(){
  const L=LIFE;if(!L)return;
  if(L.alive&&L.h<=0)return lifeDie();
  L.pg=L.pg||[];
  const kn0=$("#lf-kn");if(kn0&&kn0.value!==undefined)LIFEKN=kn0.value;
  const jr0=$("#lf-jr"),pn0=$("#lf-pn"),pp0=$("#lf-pp");if(jr0)LIFESC.j=jr0.scrollTop;if(pn0)LIFESC.p=pn0.scrollTop;LIFESC.m=pp0?pp0.scrollTop:0;
  lifeFameChk(L,true);lifeFameSync(L);const fmNew=L.fmu&&!L.fmseen;if(fmNew)L.fmseen=1;
  const C=lifeCt(L),bar=(k,ic,n,v)=>`<div class="lf-st ${k}"><span title="${n}">${ic}</span><i><u style="width:${v}%"></u></i><b>${Math.round(v)}</b></div>`;
  if(LIFET==="j"||(LIFET==="k"&&!L.roy)||!["a","r","c","b","s","k"].includes(LIFET))LIFET="a";
  const tabs=[["a","🎯","Activités"],...(L.roy?[["k","👑","Royaume"]]:[]),["r","👥","Proches"],["c","💼","Carrière"],["b","🏠","Biens"],["s","📱","Réseaux"]];
  const body=LIFET==="a"?lifePA(L):LIFET==="k"?lifePK(L):LIFET==="r"?lifePR(L):LIFET==="c"?lifePC(L):LIFET==="s"?lifePS(L):lifePB(L);
  const j=lifeJob(L),pt=lifePartner(L),kids=lifeFam(L,"kid").length,chips=[];
  if(L.study)chips.push(`🎓 ${LIFE_EDU[L.study.t]} · ${L.study.left} an${L.study.left>1?"s":""}`);
  if(j&&L.job)chips.push(`${j.ic} ${j.L[L.job.lv][0]}`);
  if(L.ret)chips.push("🏖️ Retraite");
  if(L.roy){const T=lifeRT(L);chips.unshift(`👑 ${L.roy.cr?T.kg:T.pr}`)}
  const tt=LIFE_TAL.find(x=>x.k===L.tal),ff=lifeFld(L);
  if(tt)chips.push(`${tt.ic} ${tt.n}`);
  if(ff)chips.push(`🧭 ${ff.n}`);
  if(pt)chips.push(`${pt.t==="sp"?"💍":"💞"} ${esc(pt.n)}`);
  const stot=lifeSocTot(L);if(stot>0)chips.push(`📱 ${lifeNum(stot)} abonnés`);
  if(kids)chips.push(`👶 ${kids} enfant${kids>1?"s":""}`);
  if(L.jail)chips.push("⛓️ Prison");
  lifeShell(`<div class="lf-play">
   <aside class="lf-side">
    <div class="lf-side-in">
     <div class="lf-bar"><button class="lf-ghost sm" id="lf-q" title="Ta vie est sauvegardée">✕ Quitter</button><button class="lf-ghost sm" data-rn="self" title="Changer ton prénom ou ton nom de famille">✏️ Nom</button><button class="lf-ghost sm" id="lf-fs" title="Plein écran">⛶</button></div>
     <div class="lf-who"><b>${esc(L.name)} ${esc(L.last)}</b><small>${lifeFl(C)} ${C.n} · ${L.by+L.age}</small></div>
     <div class="lf-age"><span class="lf-agen">${L.age}</span><span class="lf-agel">an${L.age>1?"s":""}<em>${lifeStage(L.age)}</em></span></div>
     <div class="lf-cash ${L.money<0?"neg":""}">${lifeMoney(L.money)}</div>
     <div class="lf-stats">${bar("h","❤️","Santé",L.h)}${bar("p","😊","Bonheur",L.p)}${bar("s","🧠","Intelligence",L.s)}${bar("l","✨","Apparence",L.l)}${L.fmu?bar(fmNew?"f new":"f","🌟","Fame",L.fame||0):""}</div>
     ${chips.length?`<div class="lf-tags">${chips.map(c=>`<span>${c}</span>`).join("")}</div>`:""}
    </div>
    <button class="lf-next" id="lf-next" ${L.pend||L.itv||(L.nameq&&L.nameq.length)?"disabled":""}>${(L.nameq&&L.nameq.length)?"Choisis d’abord le prénom":(L.pend||L.itv)?"Réponds d’abord à la question":"Année suivante · "+(L.age+1)+" ans"}</button>
   </aside>
   <section class="lf-center">
    <div class="lf-sec-h"><b>📖 Journal</b><span class="lf-sec-r">${LIFEMSG?`<span class="lf-toast">${esc(LIFEMSG)}</span>`:""}<button class="lf-jf ${LIFEJF==="key"?"on":""}" data-jf="1" title="Afficher seulement les moments importants">⭐ Moments clés</button></span></div>
    ${lifeNameCard(L)}${L.itv?lifeItv(L):""}${L.pend?lifeEvent(L):""}
    <div class="lf-scroll" id="lf-jr">${lifeJournal(L)}</div>
   </section>
   <section class="lf-right">
    <nav class="lf-tabs">${tabs.map(([k,i,t])=>`<button data-tab="${k}" class="${LIFET===k?"on":""}"><i>${i}</i><span>${t}</span></button>`).join("")}</nav>
    <div class="lf-scroll lf-pn" id="lf-pn">${body}</div>
   </section>
  </div>${lifePop(L)}${lifeApop(L)}${lifeRnPop(L)}`,"lf-pl");
  LIFEMSG="";
  const jr=$("#lf-jr"),pn=$("#lf-pn");jr&&(jr.scrollTop=LIFESC.j);pn&&(pn.scrollTop=LIFESC.p);const pp=$("#lf-pp");pp&&(pp.scrollTop=LIFESC.m||0);
  const gv=$("#lf-gv");gv&&(gv.oninput=()=>{LIFEGV=+gv.value;const ga=$("#lf-gamt");ga&&(ga.textContent=lifeMoney(LIFEGV))});
  $("#lf-q").onclick=lifeLeave;
  $("#lf-fs").onclick=()=>lifeFS();
  $("#lf-next").onclick=()=>{lifeSnd("on");LIFESC.j=0;LIFESEL=0;lifeYear();lifeRender()};
  document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{LIFET=b.dataset.tab;LIFESEL=0;LIFESC.p=0;lifeRender()});
  document.querySelector(".lf").onclick=lifeClick;
  const kn=$("#lf-kn");kn&&(kn.onkeydown=e=>{if(e.key==="Enter")lifeNameKid()});
  ["#lf-rn1","#lf-rn2"].forEach(q=>{const i=$(q);i&&(i.onkeydown=e=>{if(e.key==="Enter")lifeRnOk()})});
}
function lifeEvent(L){
  const e=LIFE_EV.find(x=>x.k===L.pend);
  return`<section class="lf-ev"><div class="lf-evic">${e.ic}</div><div class="lf-evb"><p>${esc(e.t(L))}</p><div class="lf-opts">${e.o.map((o,i)=>{const bad=(o.c&&L.money<o.c)||(o.ok&&!o.ok(L));return`<button data-pick="${i}" ${bad?"disabled":""}>${esc(o.l)}</button>`}).join("")}</div></div></section>`;
}
function lifeNameCard(L){
  const k=L.nameq&&L.nameq.length&&L.rel.find(x=>x.id===L.nameq[0]);if(!k)return"";
  return`<section class="lf-ev lf-name"><div class="lf-evic">👶</div><div class="lf-evb"><p>Comment veux-tu appeler ${k.g==="f"?"ta fille":"ton fils"} ?</p><div class="lf-namerow"><input id="lf-kn" maxlength="18" value="${esc(LIFEKN||k.n)}" autocomplete="off" spellcheck="false"><button class="lf-dice" data-kdice="1" title="Prénom au hasard">🎲</button></div><div class="lf-opts"><button data-kname="1">✅ Valider le prénom</button></div></div></section>`;
}
function lifeNameKid(){
  const L=LIFE,q=L.nameq||[],k=L.rel.find(x=>x.id===q[0]);
  if(!k){L.nameq=[];return lifeRender()}
  const i=$("#lf-kn"),v=String((i&&i.value)||LIFEKN||"").trim().slice(0,18);
  k.n=v||k.n;LIFEKN="";q.shift();
  lifeLog(`${k.g==="f"?"Elle":"Il"} s’appelle ${k.n} ${L.last}.`,"good",0,"✏️");
  lifeSave();lifeSnd("win");lifeRender();
}
function lifeItv(L){
  const x=LIFE_JOBS.find(j=>j.k===L.itv.k),q=LIFE_Q[x.k][L.itv.q];
  return`<section class="lf-ev lf-itv"><div class="lf-evic">${x.ic}</div><div class="lf-evb"><small class="lf-itvh">Entretien d’embauche · ${esc(x.n)}</small><p>${esc(q.t)}</p><div class="lf-opts">${L.itv.ord.map((oi,pos)=>`<button data-itv="${pos}">${esc(q.o[oi])}</button>`).join("")}<button class="lf-itvx" data-itvx="1">↩ Abandonner</button></div></div></section>`;
}
function lifeHire(x,msg){
  const L=LIFE;L.job={k:x.k,lv:0,yrs:0,mult:lifeTalJob(L,x)?1.2:1};lifeBest(L);L.d=0;lifeEf({p:6});
  lifeLog(`Tu décroches un poste : ${x.L[0][0]} (${x.n}).`,"good",1,"💼");lifeFx(40);LIFEMSG=msg||"Embauché·e !";
}
function lifeItvAnswer(pos){
  const L=LIFE,it=L.itv;if(!it)return;
  const x=LIFE_JOBS.find(j=>j.k===it.k),q=LIFE_Q[it.k][it.q],ok=it.ord[pos]===0;
  L.itv=null;
  if(ok)lifeHire(x,"Bonne réponse : tu es embauché·e !");
  else if(lifeTalJob(L,x)&&lifeC(.5))lifeHire(x,"Réponse hésitante, mais ton talent a fait la différence : tu es embauché·e !");
  else{L.d=0;lifeEf({p:-4});LIFEMSG="Mauvaise réponse… tu n’es pas pris·e.";lifeLog(`Entretien raté en ${x.n.toLowerCase()} : mauvaise réponse, tu n’es pas retenu·e.`,"bad",0,"❌")}
  lifeSave();lifeRender();
}
function lifeJournal(L){
  const groups=[];L.log.forEach(x=>{if(!x)return;if(LIFEJF==="key"&&!x.k)return;let g=groups[groups.length-1];if(!g||g.a!==x.a){g={a:x.a,it:[]};groups.push(g)}g.it.push(x)});
  if(!groups.length)return`<div class="lf-lock">${LIFEJF==="key"?"Aucun moment clé pour l’instant.":"Ton histoire commence ici."}</div>`;
  const ys=L.ys||{},dl=(v,ic)=>v?`<span class="${v>0?"up":"dn"}">${ic} ${v>0?"+":""}${v}</span>`:"";
  return groups.slice(-60).reverse().map(g=>{
    const a0=ys[g.a],a1=g.a===L.age?{h:L.h,p:L.p,s:L.s,l:L.l,m:Math.round(L.money)}:ys[g.a+1];
    let dh="";
    if(a0&&a1){const dm=a1.m-a0.m;dh=`<div class="lf-yd">${dl(Math.round(a1.h-a0.h),"❤️")}${dl(Math.round(a1.p-a0.p),"😊")}${dl(Math.round(a1.s-a0.s),"🧠")}${dl(Math.round(a1.l-a0.l),"✨")}${dm?`<span class="${dm>0?"up":"dn"}">💶 ${dm>0?"+":""}${lifeMoney(dm)}</span>`:""}</div>`}
    return`<div class="lf-yr${g.a===L.age?" cur":""}"><b>${g.a}</b><span>${g.a>1?"ans":"an"} · ${L.by+g.a}</span><em>${lifeStage(g.a)}</em>${dh}</div>${g.it.map(x=>`<div class="lf-lg ${x.tn}${x.k?" key":""}"><i>${x.ic||"•"}</i><p>${esc(x.t)}</p></div>`).join("")}`}).join("");
}
function lifePA(L){
  if(L.jail)return`<div class="lf-lock">⛓️ Tu es en prison : pas d’activités pendant ${L.jail} an${L.jail>1?"s":""}.</div>`;
  const acts=LIFE_ACT.filter(A=>A.ok(L)),cats=LIFE_CAT.filter(c=>acts.some(A=>(A.g||"fun")===c[0]));
  if(LIFEAC!=="all"&&!cats.some(c=>c[0]===LIFEAC))LIFEAC="all";
  const btn=A=>{const no=L.money<A.c,n=lifeActN(L,A.k),m=lifeActMul(L,A.k),tag=m>=1?"":m>0?`<span class="lf-tag">📉 Rendement réduit · ×${n}</span>`:m===0?`<span class="lf-tag">😐 N’apporte plus rien · ×${n}</span>`:`<span class="lf-tag bad">🔻 Épuisant · ×${n}</span>`;return`<button class="lf-act" data-act="${A.k}" ${no||L.pend?"disabled":""}><i>${A.ic}</i><b>${A.n}</b><small>${A.d}</small><em>${A.p?"Au choix":A.c?lifeMoney(A.c):"Gratuit"}</em>${tag}</button>`};
  const chips=`<div class="lf-acs"><button data-ac="all" class="${LIFEAC==="all"?"on":""}">Tout</button>${cats.map(c=>`<button data-ac="${c[0]}" class="${LIFEAC===c[0]?"on":""}">${c[1]} ${c[2]}</button>`).join("")}</div>`;
  const shown=LIFEAC==="all"?cats:cats.filter(c=>c[0]===LIFEAC);
  return chips+`<p class="lf-help">Refaire la même activité (ou en enchaîner trop) dans l’année rapporte de moins en moins… puis fait perdre des stats.</p>`+shown.map(c=>{const l=acts.filter(A=>(A.g||"fun")===c[0]);return`<h3 class="lf-grp">${c[1]} ${c[2]} <span>${l.length}</span></h3><div class="lf-grid">${l.map(btn).join("")}</div>`}).join("");
}
function lifePR(L){
  if(!L.rel.length)return`<div class="lf-lock">Personne pour l’instant.</div>`;
  const ico=r=>r.dd?"🕯️":!r.al?"👋":r.t==="par"?(r.g==="f"?"👩":"👨"):r.t==="sib"?(r.g==="f"?"👧":"👦"):r.t==="kid"?(r.age<3?"👶":r.g==="f"?"👧":"👦"):r.t==="sp"?"💍":r.t==="pt"?"💞":"🧑";
  const card=r=>{
    const cl=r.rel>=70?"hi":r.rel>=35?"mid":"lo";
    return`<div class="lf-pe ${r.al?"":"dead"}"><div class="lf-pe-h"><i>${ico(r)}</i><span><b>${esc(lifeRN(r))}</b><small>${lifeLabel(r)} · ${r.age} ans${r.al?"":r.dd?" · décédé·e":" · plus dans ta vie"}</small></span><em class="${cl}"><u style="width:${r.rel}%"></u></em>${r.al?`<button class="lf-dots" data-rsel="${r.id}" title="Actions" aria-label="Actions avec ${esc(r.n)}">⋯</button>`:""}</div></div>`};
  const al=L.rel.filter(r=>r.al),sort=a=>a.slice().sort((x,y)=>y.rel-x.rel),
    G=[["💞 Couple",sort(al.filter(r=>r.t==="pt"||r.t==="sp"))],["👶 Enfants",al.filter(r=>r.t==="kid").sort((x,y)=>y.age-x.age)],["👪 Parents",al.filter(r=>r.t==="par")],["🧒 Frères et sœurs",sort(al.filter(r=>r.t==="sib"))],["🤝 Amis",sort(al.filter(r=>r.t==="fr"))],["🕯️ Disparus et anciens",L.rel.filter(r=>!r.al)]];
  return G.filter(g=>g[1].length).map(g=>`<h3 class="lf-grp">${g[0]} <span>${g[1].length}</span></h3><div class="lf-people">${g[1].map(card).join("")}</div>`).join("");
}
/* Pop-up d'actions pour un proche (bouton ⋯) */
function lifePop(L){
  const r=LIFESEL&&L.rel.find(x=>x.id===LIFESEL);if(!r||!r.al)return"";
  const used=!!L.done["r"+r.id],couple=r.t==="pt"||r.t==="sp",kid=r.t==="kid",par=r.t==="par",
    sx=lifeSexOk(L,r),ld=!!L.done["l"+r.id],canK=couple&&!L.done.kid&&L.age>=18&&r.age>=18&&lifeCanKid(L,r),same=couple&&L.g===r.g,
    b=(op,txt,dis,cls)=>`<button ${cls?`class="${cls}" `:""}data-ra="${r.id}:${op}" ${dis?"disabled":""}>${txt}</button>`,
    cl=r.rel>=70?"hi":r.rel>=35?"mid":"lo",
    max=Math.max(0,Math.floor(L.money)),step=max>20000?500:max>2000?50:10,top=Math.floor(max/step)*step,
    canGive=top>=step&&!L.jail,askOk=!(kid&&r.age<18)&&L.age>=14;
  if(canGive)LIFEGV=lifeK(Math.round((LIFEGV||100)/step)*step,step,top);
  let t=`<div class="lf-pp-s">Passer du temps${used?` <small>· déjà fait cette année</small>`:""}</div><div class="lf-pp-g">`
   +b("talk","💬 Discuter",used)+b("out","🍽️ Sortie (80)",used||L.money<80)+b("gift","🎁 Cadeau (100)",used||L.money<100)
   +b("trip","✈️ Voyage ensemble (1 800)",used||L.money<1800||r.age<4||L.age<16)
   +(r.rel<50?b("sorry","🕊️ S’excuser / se réconcilier",used):"")
   +(kid&&r.age<12?b("play","🎲 Jouer ensemble",used):"")
   +(kid&&r.age>=6&&r.age<18?b("homework","📚 Aider aux devoirs",used):"")
   +(par&&r.age>=60?b("care","🫶 Prendre soin",used):"")
   +b("argue","⚡ Se disputer",used,"warn")
   +(kid&&r.age<18?b("punish","⛔ Punir",used,"warn"):"")
   +`</div><div class="lf-pp-s">Argent</div>`;
  if(canGive)t+=`<div class="lf-give"><div class="lf-give-v">💶 <b id="lf-gamt">${lifeMoney(LIFEGV)}</b> <small>sur ${lifeMoney(L.money)}</small></div><input type="range" id="lf-gv" min="${step}" max="${top}" step="${step}" value="${LIFEGV}"><button class="lf-gbtn" data-ra="${r.id}:give">💸 Donner cette somme</button></div>`;
  else t+=`<small class="lf-help">Tu n’as pas assez d’argent à donner.</small>`;
  t+=`<div class="lf-pp-g">${askOk?b("ask","🙏 Demander de l’argent",used):""}</div>`;
  if(sx||couple){
    t+=`<div class="lf-pp-s">${couple?"Couple":"Intimité"}</div><div class="lf-pp-g">`
     +(sx?b("lovep","❤️ Faire l’amour · avec contraception",ld,"love")+b("love","🔥 Faire l’amour · sans contraception",ld,"love"):"")
     +(r.t==="pt"?b("marry","💍 Demander en mariage",r.age<18||L.age<20):"")
     +(canK?b("kid","👶 Essayer d’avoir un enfant"):"")
     +(same&&!L.done.kid&&L.age>=21&&r.age>=21?b("adopt","🍼 Adopter un enfant (1 500)",L.money<1500):"")
     +`</div>`;
  }
  t+=`<div class="lf-pp-s">Identité</div><div class="lf-pp-g">${b("ren","✏️ Renommer (prénom et nom de famille)")}</div>`;
  const hard=[];
  if(couple)hard.push(b("end",r.t==="sp"?"⚖️ Divorcer":"💔 Rompre",false,"warn"));
  if(kid)hard.push(b("abandon","🚷 Abandonner l’enfant",false,"warn"));
  if(r.t==="fr"||r.t==="sib")hard.push(b("cut","🚪 Couper les ponts",false,"warn"));
  if(hard.length)t+=`<div class="lf-pp-s">Rupture</div><div class="lf-pp-g">${hard.join("")}</div>`;
  const ic=r.t==="par"?(r.g==="f"?"👩":"👨"):r.t==="sib"?(r.g==="f"?"👧":"👦"):r.t==="kid"?(r.age<3?"👶":r.g==="f"?"👧":"👦"):r.t==="sp"?"💍":r.t==="pt"?"💞":"🧑";
  return`<div class="lf-modal"><button class="lf-mbd" data-rclose="1" aria-label="Fermer"></button><div class="lf-pop" role="dialog" aria-modal="true"><div class="lf-pop-h"><i>${ic}</i><span><b>${esc(lifeRN(r))}</b><small>${lifeLabel(r)} · ${r.age} ans</small></span><em class="${cl}"><u style="width:${r.rel}%"></u></em><button class="lf-x" data-rclose="1" aria-label="Fermer">✕</button></div><div class="lf-pop-b" id="lf-pp">${t}</div></div></div>`;
}
function lifePS(L){
  if(L.age<13)return`<div class="lf-lock">📱 Les réseaux sociaux sont accessibles dès 13 ans.</div>`;
  if(L.jail)return`<div class="lf-lock">⛓️ Pas de réseaux en prison… tes comptes continuent de vivre sans toi.</div>`;
  const tot=lifeSocTot(L);
  let h=`<div class="lf-card"><h3 class="lf-h3">📱 Ta carrière en ligne</h3><p class="lf-big">${lifeNum(tot)} abonnés au total</p><p>${tot>=1e6?"Tu es une star du web !":tot>=1e5?"Tu es devenu·e un·e influenceur·se.":tot>=1e4?"Ta communauté grandit bien.":tot>0?"Continue à poster pour percer.":"Crée ton premier compte pour te lancer."}</p>${!L.fmu&&tot>0?`<small>🌟 À ${lifeNum(LIFE_FAME_AT)} abonnés au total, la jauge de Fame se débloque : interviews, livre…</small>`:""}</div>${L.fmu?lifeFameCard(L):""}`;
  LIFE_SOC.forEach(pl=>{
    const S=(L.soc||{})[pl.k];
    if(!S){h+=`<div class="lf-soc" style="--sc:${pl.col}"><div class="lf-soc-h"><i>${pl.ic}</i><span><b>${pl.n}</b><small>${pl.d}</small></span></div><button class="lf-soc-go" data-act="${pl.k}new" ${L.pend?"disabled":""}>Créer un compte (gratuit)</button></div>`;return}
    const goal=LIFE_MS.find(x=>x>S.f),pct=goal?Math.min(100,Math.round(S.f/goal*100)):100;
    h+=`<div class="lf-soc" style="--sc:${pl.col}"><div class="lf-soc-h"><i>${pl.ic}</i><span><b>${pl.n}${S.f>=pl.mon?`<span class="lf-soc-badge">Rémunéré</span>`:""}</b><small>${S.f>=pl.mon?"Tu gagnes de l’argent avec cette chaîne":"Rémunération dès "+lifeNum(pl.mon)+" abonnés"}</small></span><span class="lf-soc-f">${lifeNum(S.f)}</span></div>
    <div class="lf-soc-st"><div><b>${S.v}</b><small>vidéos</small></div><div><b>${lifeNum(S.w)}</b><small>vues</small></div><div><b>${lifeMoney(S.inc)}</b><small>gagnés</small></div></div>
    ${goal?`<small>Prochain cap : ${lifeNum(goal)} abonnés</small><div class="lf-soc-bar"><u style="width:${pct}%"></u></div>`:`<small>🏆 Tous les caps atteints !</small>`}
    <button class="lf-soc-go" data-act="${pl.k}post" ${L.pend?"disabled":""}>🎬 Poster une vidéo</button></div>`;
  });
  return h+`<p class="lf-help">Poster régulièrement fait grandir ta communauté ; si tu disparais, les abonnés s’en vont (doucement). Environ 5 vidéos par an et par plateforme rapportent à plein ; au-delà, de moins en moins. Avec de la chance, une vidéo peut devenir virale !</p>`;
}
function lifePC(L){
  const j=lifeJob(L);let h="";
  if(L.roy&&L.roy.cr)return`<div class="lf-lock">👑 Tu règnes sur le royaume : pas d’autre carrière. Ta vie, c’est la couronne.</div>`;
  if(L.jail)return`<div class="lf-lock">⛓️ En prison. Pas de carrière possible pour l’instant.</div>`;
  h+=`<div class="lf-card"><h3 class="lf-h3">Études</h3><p>Diplôme actuel : <b>${L.edu>0?LIFE_EDU[L.edu]:"Brevet"}</b></p>${lifeFld(L)?`<p>Domaine : <b>${lifeFld(L).ic} ${lifeFld(L).n}</b></p>`:""}`;
  if(L.study)h+=`<p class="lf-big">🎓 ${LIFE_EDU[L.study.t]} en cours · encore ${L.study.left} an${L.study.left>1?"s":""}</p>`;
  else if(L.age>=17&&L.age<50){
    const opts=[[2,3,3000,"Licence · 3 ans",L.edu>=1&&L.edu<2],[3,2,4000,"Master · 2 ans",L.edu>=2&&L.edu<3],[4,3,2000,"Doctorat / Médecine · 3 ans",L.edu>=3&&L.edu<4]].filter(x=>x[4]);
    if(L.edu===1)h+=`<small class="lf-tiny">Domaine d’études : seuls les métiers de ce domaine te seront ouverts après tes études (les métiers sans études supérieures restent accessibles à tous). Tu peux changer jusqu’à ton inscription en Licence.</small><div class="lf-opts lf-flds">${LIFE_FLD.map(f=>`<button data-fld="${f.k}" class="${L.field===f.k?"on":""}">${f.ic} ${f.n}</button>`).join("")}</div>`;
    h+=opts.length?`<div class="lf-opts">${opts.map(x=>`<button data-enroll="${x[0]}:${x[1]}:${x[2]}" ${x[0]===2&&!L.field?"disabled":""}>🎓 ${x[3]}</button>`).join("")}</div><small class="lf-tiny">Frais de ${lifeMoney(2000)} à ${lifeMoney(4000)} par an, réduits si ta famille est aisée.</small>`:`<small class="lf-tiny">Aucune formation supérieure disponible pour le moment.</small>`;
  }
  h+=`</div>`;
  if(L.ret)return h+`<div class="lf-card"><h3 class="lf-h3">Retraite</h3><p class="lf-big">🏖️ ${lifeMoney(L.pension)} par an</p></div>`;
  if(L.job)h+=`<div class="lf-card"><h3 class="lf-h3">Emploi actuel</h3><p class="lf-big">${j.ic} ${j.L[L.job.lv][0]}</p><p>${j.n} · ${L.job.yrs} an${L.job.yrs>1?"s":""} dans ce poste</p><div class="lf-lv">${[0,1,2,3].map(i=>`<u class="${i<=L.job.lv?"on":""}"></u>`).join("")}</div><p>Salaire brut : <b>${lifeMoney(j.v?j.L[L.job.lv][1]:Math.round(j.L[L.job.lv][1]*(L.job.mult||1)))}${j.v?" (variable)":""}</b></p><button class="lf-warnbtn" data-quit="1">Démissionner</button></div>`;
  if(L.age<16)return h+`<div class="lf-lock">Trop jeune pour travailler.</div>`;
  h+=`<h3 class="lf-h3 pad">${L.job?"Autres métiers":"Chercher du travail"}</h3><div class="lf-jobs">${LIFE_JOBS.filter(x=>!(L.job&&x.k===L.job.k)).map(x=>{const why=lifeWhy(L,x),d=L.done["j"+x.k];return`<div class="lf-jb ${why?"no":""}"><i>${x.ic}</i><span><b>${x.n}${lifeTalJob(L,x)?` <span title="Ton talent t’avantage ici">⭐</span>`:""}</b><small>dès ${lifeMoney(x.L[0][1])} / an${why?` · <em>${why}</em>`:""}</small></span><button data-apply="${x.k}" ${why||d||L.study||L.itv?"disabled":""}>${d?"Postulé":"Postuler"}</button></div>`}).join("")}</div>`;
  return h;
}
function lifeWhy(L,x){
  const tb=lifeTalJob(L,x)?15:0;
  if(L.roy&&(L.roy.cr||!["army","pilot","art"].includes(x.k)))return"devoirs royaux";
  if(L.age<x.a)return`dès ${x.a} ans`;if(x.mx&&L.age>x.mx)return"trop âgé·e";
  if(L.edu<x.e)return LIFE_EDU[x.e];
  if(x.e>=2&&L.field){const f=lifeFld(L);if(f&&!f.jobs.includes(x.k))return`domaine : ${f.n}`}
  if(L.s<x.s-tb)return`intelligence ${x.s-tb}+`;
  if(x.l&&L.l<x.l-tb)return`apparence ${x.l-tb}+`;if(x.h&&L.h<x.h-tb)return`santé ${x.h-tb}+`;
  if(x.nr&&L.rec)return"casier vierge requis";return""}
function lifePB(L){
  let h=`<div class="lf-card"><h3 class="lf-h3">Patrimoine</h3><p class="lf-big">${lifeMoney(lifeNet(L))}</p><p>Dont ${lifeMoney(L.money)} sur ton compte${L.money<0?" (à découvert !)":""}.</p></div>`;
  if(L.assets.length)h+=`<h3 class="lf-h3 pad">Tes biens</h3><div class="lf-jobs">${L.assets.map(x=>{const d=LIFE_AS.find(z=>z.k===x.k);return`<div class="lf-jb"><i>${d.ic}</i><span><b>${d.n}</b><small>Valeur : ${lifeMoney(x.v)}</small></span><button data-sell="${x.k}">Vendre</button></div>`}).join("")}</div>`;
  h+=`<h3 class="lf-h3 pad">Acheter</h3><div class="lf-jobs">${LIFE_AS.filter(d=>!L.assets.some(x=>x.k===d.k)&&(!d.roy||L.roy)).map(d=>{const no=L.age<d.min||L.money<d.p||(d.lk&&L.l<d.lk);return`<div class="lf-jb ${no?"no":""}"><i>${d.ic}</i><span><b>${d.n}</b><small>${lifeMoney(d.p)}${d.home?" · plus de loyer":""}${d.up?" · entretien "+lifeMoney(d.up)+"/an":""}</small></span><button data-buy="${d.k}" ${no||L.jail?"disabled":""}>Acheter</button></div>`}).join("")}</div>`;
  return h;
}

/* clics */
function lifeClick(e){
  const L=LIFE,t=e.target.closest("button");if(!L||!t||t.disabled)return;
  const d=t.dataset;
  if(d.pick!==undefined)return lifePick(+d.pick);
  if(d.rn){LIFERN=d.rn==="self"?"self":+d.rn;return lifeRender()}
  if(d.rnclose){LIFERN=0;return lifeRender()}
  if(d.rnok)return lifeRnOk();
  if(d.rnme){const i=$("#lf-rn2");i&&(i.value=L.last);return}
  if(d.rndice){const me=LIFERN==="self",r=me?null:L.rel.find(x=>x.id===LIFERN),i=$("#lf-rn1");i&&(i.value=lifeNm(L,me?L.g:(r?r.g:"m")));lifeSnd("tick");return}
  if(d.kdice){const k=L.rel.find(x=>x.id===(L.nameq||[])[0]);if(k){const i=$("#lf-kn");i&&(i.value=lifeNm(L,k.g));lifeSnd("tick")}return}
  if(d.kname)return lifeNameKid();
  if(d.itv!==undefined)return lifeItvAnswer(+d.itv);
  if(d.itvx){L.itv=null;lifeSave();return lifeRender()}
  if(d.act)return lifeDo(d.act);
  if(d.rsel){LIFESEL=+d.rsel;LIFESC.m=0;return lifeRender()}
  if(d.rclose){LIFESEL=0;return lifeRender()}
  if(d.aclose){L.ap=null;lifeSave();return lifeRender()}
  if(d.apick!==undefined)return lifeApick(+d.apick);
  if(d.ac){LIFEAC=d.ac;LIFESC.p=0;return lifeRender()}
  if(d.jf){LIFEJF=LIFEJF==="key"?"all":"key";LIFESC.j=0;return lifeRender()}
  if(d.ra)return lifeRel(d.ra);
  if(d.apply){
    const x=LIFE_JOBS.find(j=>j.k===d.apply);if(!x||L.itv||L.done["j"+x.k]||lifeWhy(L,x))return;
    L.done["j"+x.k]=1;
    if(LIFE_Q[x.k]){L.itv={k:x.k,q:lifeR(0,LIFE_Q[x.k].length-1),ord:lifeShuf([0,1,2,3])};lifeSave();return lifeRender()}
    const p=lifeK(.3+L.s/220+L.l/500+(L.edu>x.e?.12:0)+lifeLuck(L)+(lifeTalJob(L,x)?.15:0)-(L.rec?.2:0),.05,.92);
    if(lifeC(p))lifeHire(x);
    else{L.d=0;lifeEf({p:-3});LIFEMSG="Candidature refusée… retente un autre métier.";lifeLog(`Ta candidature en ${x.n.toLowerCase()} est refusée.`,"bad",0,"✉️")}
    lifeSave();return lifeRender()}
  if(d.quit){if(!confirm("Démissionner ?"))return;const j=lifeJob(L);L.job=null;lifeLog(`Tu quittes ton poste de ${j.n.toLowerCase()}.`,"",0,"🚪");lifeSave();return lifeRender()}
  if(d.enroll){
    const[tg,yr,fee]=d.enroll.split(":").map(Number);
    if(tg===2&&!L.field)return;
    if(L.job&&!confirm("Tu devras quitter ton emploi pour étudier. Continuer ?"))return;
    L.job=null;L.study={t:tg,left:yr,fee};lifeLog(`Tu t’inscris pour un ${LIFE_EDU[tg]} (${yr} ans).`,"",1,"🎓");lifeSave();return lifeRender()}
  if(d.fld){
    const f=LIFE_FLD.find(z=>z.k===d.fld);if(!f||L.study||L.edu!==1)return;
    if(L.field!==f.k){L.field=f.k;lifeLog(`Tu choisis le domaine « ${f.n} » pour tes études.`,"",0,f.ic)}
    lifeSave();lifeSnd("tick");return lifeRender()}
  if(d.buy){
    const x=LIFE_AS.find(z=>z.k===d.buy);if(!x||L.money<x.p)return;
    L.money-=x.p;L.assets.push({k:x.k,v:x.p});L.d=0;lifeEf({p:x.pp});lifeLog(`Tu t’offres : ${x.n.toLowerCase()} (${lifeMoney(x.p)}).`,"good",x.p>=50000,x.ic);lifeSnd("win");lifeSave();return lifeRender()}
  if(d.sell){
    const x=L.assets.find(z=>z.k===d.sell);if(!x)return;const df=LIFE_AS.find(z=>z.k===x.k);
    L.money+=x.v;L.assets=L.assets.filter(z=>z!==x);lifeLog(`Tu vends ${df.n.toLowerCase()} pour ${lifeMoney(x.v)}.`,"",0,df.ic);lifeSave();return lifeRender()}
}
function lifeRel(s){
  const L=LIFE,[id,op]=s.split(":"),r=L.rel.find(x=>x.id===+id);if(!r||!r.al)return;
  L.pg=L.pg||[];
  if(op==="ren"){LIFERN=r.id;return lifeRender()}
  const c=op==="out"?80:op==="gift"?100:op==="trip"?1800:0;
  if(["love","lovep","kid","adopt","marry","give"].includes(op)&&L.jail)return;
  if(op==="give"){
    const gi=$("#lf-gv"),amt=Math.min(Math.floor(L.money),Math.floor(+(gi&&gi.value)||LIFEGV||0));if(amt<=0)return;
    L.money-=amt;L.d=0;r.tc=1;const gain=lifeK(Math.round(4+Math.sqrt(amt)/4),4,26);r.rel=lifeK(r.rel+gain);lifeEf({p:Math.min(4,1+Math.floor(amt/2500))});
    lifeLog(`Tu donnes ${lifeMoney(amt)} à ${r.n}. ${amt>=5000?"Un geste énorme.":amt>=800?"Ça va l’aider.":"Un petit coup de pouce apprécié."}`,"good",amt>=10000,"💸");
    lifeSnd("tick");lifeSave();return lifeRender();
  }
  if(op==="abandon"){
    if(!confirm(`Abandonner ${r.n} ? C’est irréversible.`))return;
    r.al=0;L.d=0;LIFESEL=0;lifeEf({p:-20});L.flags.aband=1;
    if(r.age<18&&lifeC(.3)){L.rec=1;lifeLog(`Tu abandonnes ${r.n}. Les services sociaux s’en mêlent : tu écopes d’un casier judiciaire.`,"bad",1,"🚷")}
    else lifeLog(`Tu abandonnes ${r.n}. Le poids de ce choix ne te quittera pas.`,"bad",1,"🚷");
    lifeSave();return lifeRender();
  }
  if(op==="cut"){
    if(!confirm(`Couper les ponts avec ${r.n} ?`))return;
    r.al=0;L.d=0;LIFESEL=0;lifeEf({p:-5});lifeLog(`Tu coupes les ponts avec ${r.n}.`,"bad",0,"🚪");
    lifeSave();return lifeRender();
  }
  if(["talk","out","gift","argue","ask","trip","sorry","play","homework","care","punish"].includes(op)){
    if(L.done["r"+r.id]||L.money<c)return;
    L.done["r"+r.id]=1;r.tc=1;L.money-=c;L.d=0;
    if(op==="talk"){r.rel=lifeK(r.rel+lifeR(4,10));lifeEf({p:1});lifeLog(`Tu discutes longuement avec ${r.n}.`,"good",0,"💬")}
    else if(op==="out"){r.rel=lifeK(r.rel+lifeR(10,18));lifeEf({p:3});lifeLog(`Sortie avec ${r.n} : une belle journée.`,"good",0,"🍽️")}
    else if(op==="gift"){r.rel=lifeK(r.rel+lifeR(8,16));lifeEf({p:1});lifeLog(`Tu offres un cadeau à ${r.n}. Ça fait plaisir.`,"good",0,"🎁")}
    else if(op==="argue"){r.rel=lifeK(r.rel-lifeR(10,20));lifeEf({p:-2});lifeLog(`Tu te disputes avec ${r.n}. L’ambiance retombe.`,"bad",0,"⚡")}
    else if(op==="ask"){
      const cfg=r.t==="par"?[50,.65,()=>lifeR(300,1500)*(L.fam+1)]:r.t==="sp"?[55,.6,()=>lifeR(300,1200)]:r.t==="pt"?[65,.4,()=>lifeR(100,500)]:r.t==="kid"?[60,.5,()=>lifeR(100,500)]:r.t==="sib"?[55,.5,()=>lifeR(100,700)]:[60,.45,()=>lifeR(100,600)];
      if(r.rel>=cfg[0]&&lifeC(cfg[1])){const g=cfg[2]();L.money+=g;lifeLog(`${r.n} te donne ${lifeMoney(g)}.`,"good",0,"💸")}else{r.rel=lifeK(r.rel-6);lifeLog(`${r.n} refuse de te donner de l’argent.`,"bad",0,"💸")}}
    else if(op==="trip"){r.rel=lifeK(r.rel+lifeR(14,24));lifeEf({p:lifeR(5,9),h:1});lifeLog(`Voyage avec ${r.n} : ${lifeP(["une semaine au soleil","un road trip improvisé","un city-trip inoubliable","un week-end à la montagne"])}. Plein de souvenirs.`,"good",0,"✈️")}
    else if(op==="sorry"){if(lifeC(.75)){r.rel=lifeK(r.rel+lifeR(8,16));lifeEf({p:2});lifeLog(`Tu t’excuses auprès de ${r.n}. Vous vous réconciliez.`,"good",0,"🕊️")}else{r.rel=lifeK(r.rel+2);lifeLog(`${r.n} n’est pas encore prêt${r.g==="f"?"e":""} à pardonner, mais ça avance.`,"",0,"🕊️")}}
    else if(op==="play"){r.rel=lifeK(r.rel+lifeR(8,14));lifeEf({p:3});lifeLog(`Tu joues avec ${r.n} : fous rires garantis.`,"good",0,"🎲")}
    else if(op==="homework"){r.rel=lifeK(r.rel+lifeR(5,10));lifeEf({p:1});lifeLog(`Tu aides ${r.n} à faire ses devoirs.`,"good",0,"📚")}
    else if(op==="care"){r.rel=lifeK(r.rel+lifeR(8,14));lifeEf({p:2});lifeLog(`Tu prends soin de ${r.n}. Ça compte énormément.`,"good",0,"🫶")}
    else if(op==="punish"){r.rel=lifeK(r.rel-lifeR(8,15));lifeEf({p:-1});lifeLog(`Tu punis ${r.n}. Ce n’était pas agréable pour tout le monde.`,"bad",0,"⛔")}
  }else if(op==="love"||op==="lovep"){
    lifeLove(r,op==="lovep");
  }else if(op==="marry"){
    if(r.rel>=65&&lifeC(.8)){r.t="sp";L.d=0;lifeEf({p:15});lifeLog(`${r.n} dit OUI ! Vous vous mariez.`,"good",1,"💍");lifeFx(90);lifeSnd("win")}
    else{r.rel=lifeK(r.rel-12);lifeEf({p:-8});lifeLog(`${r.n} n’est pas prêt${r.g==="f"?"e":""} à se marier. Le silence est pesant.`,"bad",1,"💍")}
  }else if(op==="kid"){
    if(L.done.kid||L.age<18||r.age<18||!lifeCanKid(L,r))return;
    L.done.kid=1;L.d=0;lifeTryPreg(r,.95);
    lifeLog("Vous décidez d’essayer d’avoir un enfant… Réponse l’année prochaine.","",0,"👶");
  }else if(op==="adopt"){
    if(L.done.kid||L.money<1500||L.g!==r.g)return;
    L.done.kid=1;L.money-=1500;L.d=0;
    if(lifeC(.6)){const g=lifeP(["m","f"]),k=lifeAddRel("kid",g,lifeR(0,6),75);k.pa=r.id;L.nameq=L.nameq||[];L.nameq.push(k.id);lifeEf({p:12});lifeLog(`${r.n} et toi adoptez ${k.n} ${L.last}, ${g==="f"?"une petite fille":"un petit garçon"} de ${k.age} an${k.age>1?"s":""} !`,"good",1,"🍼");lifeFx(70);lifeSnd("win")}
    else lifeLog("La procédure d’adoption n’a pas abouti cette année. Vous pourrez réessayer.","",0,"🍼");
  }else if(op==="end"){
    if(!confirm(`${r.t==="sp"?"Divorcer de":"Rompre avec"} ${r.n} ?`))return;
    r.al=0;L.d=0;LIFESEL=0;lifeEf({p:-8});if(r.t==="sp")L.money-=Math.max(0,Math.round(L.money*.3));lifeLog(`Tu mets fin à ta relation avec ${r.n}.`,"bad",1,"💔")
  }
  lifeSave();lifeRender();
}

/* ───── Renommer (toi et tes proches) ───── */
function lifeRnPop(L){
  if(!LIFERN)return"";
  const me=LIFERN==="self",r=me?null:L.rel.find(x=>x.id===LIFERN);
  if(!me&&(!r||!r.al))return"";
  const n=me?L.name:r.n,ln=me?L.last:(r.ln||""),ttl=me?"Changer ton nom":"Renommer "+r.n;
  return`<div class="lf-modal"><button class="lf-mbd" data-rnclose="1" aria-label="Fermer"></button><div class="lf-pop" role="dialog" aria-modal="true"><div class="lf-pop-h"><i>✏️</i><span><b>${esc(ttl)}</b><small>Prénom et nom de famille</small></span><button class="lf-x" data-rnclose="1" aria-label="Fermer">✕</button></div><div class="lf-pop-b"><label class="lf-lab">Prénom</label><div class="lf-namerow"><input id="lf-rn1" maxlength="18" value="${esc(n)}" autocomplete="off" spellcheck="false"><button class="lf-dice" data-rndice="1" title="Prénom au hasard">🎲</button></div><label class="lf-lab">Nom de famille${me?"":" <small>(vide = aucun)</small>"}</label><input id="lf-rn2" maxlength="22" value="${esc(ln)}" autocomplete="off" spellcheck="false">${me?`<label class="lf-chk"><input type="checkbox" id="lf-rnall" checked> Appliquer aussi ce nom à mes parents, frères, sœurs et enfants</label>`:`<button class="lf-ghost sm" data-rnme="1" style="margin-top:8px">Prendre mon nom (${esc(L.last)})</button>`}<button class="lf-go" data-rnok="1">Valider</button></div></div></div>`;
}
function lifeRnOk(){
  const L=LIFE;if(!L||!LIFERN)return;
  const g=id=>{const e=$("#"+id);return e?String(e.value||"").trim():""},n=g("lf-rn1").slice(0,18),ln=g("lf-rn2").slice(0,22);
  if(LIFERN==="self"){
    const all=$("#lf-rnall"),old=L.name+" "+L.last;
    if(n)L.name=n;
    if(ln&&ln!==L.last){L.last=ln;if(all&&all.checked)L.rel.forEach(r=>{if(["par","sib","kid"].includes(r.t))r.ln=ln})}
    const nw=L.name+" "+L.last;
    if(nw!==old)lifeLog(`Tu t’appelles désormais ${nw}.`,"",0,"✏️");
  }else{
    const r=L.rel.find(x=>x.id===LIFERN);
    if(r){const old=lifeRN(r);if(n)r.n=n;r.ln=ln;const nw=lifeRN(r);if(nw!==old)lifeLog(`${old} s’appelle désormais ${nw}.`,"",0,"✏️")}
  }
  LIFERN=0;lifeSave();lifeSnd("tick");lifeRender();
}

/* ───── Vie royale : couronne, popularité, trésor du royaume ───── */
function lifeRT(L){return{pr:L.g==="f"?"Princesse":"Prince",kg:L.g==="f"?"Reine":"Roi",he:L.g==="f"?"Princesse héritière":"Prince héritier"}}
function lifeRp(d){const R=LIFE&&LIFE.roy;if(!R)return;R.pop=lifeK(R.pop+(d>0?Math.round(d*LIFEMUL):d))}
function lifeCrownDo(why){
  const L=LIFE,R=L.roy,T=lifeRT(L),C=lifeCt(L);
  R.cr=1;R.reg=0;R.reign=0;R.tr=lifeR(35,60)*1e6;R.pop=lifeK(R.pop+8);L.rk=1;L.rky=L.rky||0;
  L.job=null;L.study=null;lifeEf({p:6});lifeFx(120);lifeSnd("win");
  return`${why} Tu es couronné${L.g==="f"?"e":""} ${T.kg} de ${C.n}${lifeFlT(C)}. Le trésor du royaume compte ${lifeMoney(R.tr)}.`;
}
function lifeCrown(why){lifeLog(lifeCrownDo(why),"good",1,"👑")}
function lifeExile(why){
  const L=LIFE;L.roy=null;L.flags.exiled=1;L.money=Math.max(0,Math.round(L.money*.35));lifeEf({p:-12});
  return`${why} Tu quittes le royaume, la couronne et la majeure partie de ta fortune derrière toi.`;
}
function lifeRoyYear(L,a){
  const R=L.roy,f=lifeFam(L,"par").find(r=>r.g==="m");
  if(R.cr){
    R.reign++;L.rky=(L.rky||0)+1;
    R.tr+=Math.round(lifeR(9,14)*1e6*(.55+R.pop/110))-lifeR(8,11)*1e6;
    R.pop=lifeK(R.pop+lifeR(-4,2)+(R.tr<0?-4:0)+(R.pop>80?-2:0));
    lifeLog(`Bilan du règne : popularité ${Math.round(R.pop)} %, trésor du royaume ${lifeMoney(R.tr)}.`,R.tr<0?"bad":"",0,"🏛️");
    if(R.pop<=15&&lifeC(.5)&&!L.q.includes("rrevolt"))L.q.push("rrevolt");
  }else{
    R.pop=lifeK(R.pop+lifeR(-1,1)+(R.pop>60?-1:R.pop<45?1:0));
    if(R.reg&&a>=18)lifeCrown("Tu as 18 ans : la régence prend fin.");
    else if(f&&f.al&&f.age>=85)lifeCrown(`Ton père ${f.n}, très âgé, abdique en ta faveur.`);
  }
}
function lifePK(L){
  const R=L.roy;if(!R)return`<div class="lf-lock">Tu ne portes aucune couronne.</div>`;
  const T=lifeRT(L),C=lifeCt(L),f=lifeFam(L,"par").find(r=>r.g==="m"),pop=Math.round(R.pop),
    mood=pop>=80?"Le peuple t’adore.":pop>=60?"Le peuple t’apprécie.":pop>=40?"Le peuple est partagé.":pop>=20?"Le peuple gronde.":"La colère est à son comble : une révolte menace !";
  let h=`<div class="lf-card lf-crown"><h3 class="lf-h3">👑 ${R.cr?T.kg:T.he} · ${esc(C.n)}</h3>`;
  if(R.cr)h+=`<p class="lf-big">${R.reign} an${R.reign>1?"s":""} de règne</p><p>Trésor du royaume : <b>${lifeMoney(R.tr)}</b></p>`;
  else h+=`<p class="lf-big">Futur${L.g==="f"?"e reine":" roi"}</p><p>${R.reg?"Un régent gouverne jusqu’à tes 18 ans.":f&&f.al?`Le roi ${esc(f.n)} (${f.age} ans) règne encore. Tu monteras sur le trône à sa mort ou à son abdication.`:"Le trône t’attend."}</p>`;
  h+=`<p>Popularité : <b>${pop} %</b> · ${mood}</p><div class="lf-soc-bar" style="--sc:#fbbf24"><u style="width:${pop}%"></u></div></div>`;
  h+=`<p class="lf-help">${R.cr?"Gouverne depuis l’onglet Activités › 👑 Vie royale : conseil des ministres, discours, visites d’État, fêtes… Si le peuple te déteste trop, tu risques la révolution. Un trésor vide fait aussi chuter ta popularité.":"Prépare-toi à régner depuis l’onglet Activités › 👑 Vie royale : cérémonies, tournées, diplomatie… Plus tu es populaire, plus ton règne démarrera sereinement."}</p>`;
  return h;
}

/* écran de mort */
function lifeDeath(sc,prev){
  const L=LIFE,C=lifeCt(L),kids=L.rel.filter(r=>r.t==="kid").length,sp=L.rel.find(r=>r.t==="sp"),fr=L.rel.filter(r=>r.t==="fr").length;
  const best=prev,rec=sc>best,bj=LIFE_JOBS.find(j=>j.k===L.bestk),
    ttl=sc<200?"Passage éclair":sc<400?"Vie tranquille":sc<650?"Belle trajectoire":sc<900?"Vie bien remplie":"Légende de Mentafy",
    keys=L.log.filter(x=>x&&x.k).slice(-14);
  lifeShell(`<div class="lf-scr"><div class="lf-endg">
  <div class="lf-endl"><div class="lf-stone"><span>🕯️</span><h1>${esc(L.name)} ${esc(L.last)}</h1><p>${L.by} – ${L.by+L.age}</p><small>${esc(L.name)} ${esc(L.cause)} à ${L.age} ans.${L.rk?` Règne : ${L.rky||0} an${L.rky>1?"s":""}.`:""}</small></div>
   <div class="lf-score"><b>${sc}</b><span>points · ${ttl}</span>${rec?`<em>Meilleure vie jusqu’ici !</em>`:`<em>Record : ${best} pts</em>`}</div>
   <div class="lf-box"><button class="lf-go" id="lf-again">Vivre une autre vie</button><button class="lf-ghost" id="lf-menu">Retour aux jeux</button></div></div>
  <div class="lf-endr"><div class="lf-box"><div class="lf-sum">
   <div><b>${lifeMoney(L.peak)}</b><small>patrimoine max</small></div>
   <div><b>${L.edu>0?LIFE_EDU[L.edu]:"Brevet"}</b><small>diplôme</small></div>
   <div><b>${bj?esc(bj.L[L.best-1][0]):"Aucune carrière"}</b><small>sommet de carrière</small></div>
   <div><b>${sp?"Marié·e":"Célibataire"} · ${kids} enfant${kids>1?"s":""}</b><small>famille</small></div>
   <div><b>${fr}</b><small>ami·e${fr>1?"s":""} à la fin</small></div>
   <div><b>${Math.round(L.hs/Math.max(1,L.hn))}/100</b><small>bonheur moyen</small></div></div></div>
  <div class="lf-box"><h3 class="lf-h3">Moments clés</h3>${keys.map(x=>`<div class="lf-lg ${x.tn} key"><i>${x.ic||"•"}</i><p><b>${x.a} ans</b> — ${esc(x.t)}</p></div>`).join("")||"<small>Une vie discrète.</small>"}</div></div>
  </div></div>`,"lf-end");
  lifeFx(rec?100:30);
  $("#lf-again").onclick=()=>{LIFE=null;lifeCreate()};$("#lf-menu").onclick=lifeLeave;
}
