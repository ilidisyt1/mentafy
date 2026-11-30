/* Mentafy — Lobby, liste des jeux GM, menu principal, launchGame */
const LOBTIPS={mententity:["Propose quelqu\u2019un que tout le monde conna\xEEt\u2026 ou un pote : les portraits seront encore plus dr\xF4les.","Tu dessines \xE0 chaque manche la personne propos\xE9e par un autre joueur.","Un d\xE9tail reconnaissable (lunettes, coupe, moustache) vaut mieux qu\u2019un dessin parfait.","\xC0 la fin, chaque personne est d\xE9voil\xE9e avec tous ses portraits dans le replay.","Raccourcis de dessin : B crayon, E gomme, U pot de peinture, I pipette."],mentawolf:["Le Chaperon Rouge survit aux loups tant que le chasseur est en vie.","L\u2019h\xF4te compose les r\xF4les : la barre montre quel camp est avantag\xE9.","Les loups ont un chat secret la nuit : seuls eux le lisent.","Le garde ne peut pas prot\xE9ger deux nuits de suite la m\xEAme personne.","L\u2019aube dure 110 s : vote quand tu veux. D\xE8s que plus de 60 % ont vot\xE9, le chrono passe \xE0 20 s.","Le maire est \xE9lu apr\xE8s la 2e nuit et compte pour 2 voix. S\u2019il meurt, il choisit son successeur.","Le fossoyeur mort r\xE9v\xE8le deux noms : un loup et un innocent.","Le n\xE9cromancien peut parler avec les morts dans l\u2019onglet \u26B0\uFE0F.","Le dictateur tue un loup : il devient maire. Un innocent : il meurt.","Si un amoureux meurt, l\u2019autre meurt de chagrin."],barricade:["Chaque barricade bloque deux cases : place-les pour allonger le chemin adverse.","Tu ne peux jamais enfermer compl\xE8tement l\u2019adversaire.","Si le pion adverse est devant toi, tu peux sauter par-dessus.","Garde quelques barricades pour la fin de partie."],gartic:["\xC9cris une phrase absurde : plus c\u2019est bizarre, plus le replay sera dr\xF4le.","Raccourcis de dessin : B crayon, E gomme, U pot de peinture, I pipette.","Chaque joueur dessine la phrase d\u2019un autre, puis un troisi\xE8me la devine."],speed:["Aucun retour arri\xE8re : mieux vaut taper juste que vite.","Le chrono d\xE9marre pour tout le monde apr\xE8s le 3, 2, 1.","Les accents sont facultatifs, gagne du temps !"],chess:["Contr\xF4le le centre d\xE8s les premiers coups.","R\xE9agis avec des emotes pendant la partie.","Pense \xE0 sortir tes pi\xE8ces avant d\u2019attaquer."],wordle:["Commence par un mot avec beaucoup de voyelles.","Tu joues chacun ton tour : observe les indices de l\u2019autre.","Les lettres vertes sont bien plac\xE9es."],bomb:["La m\xE8che br\xFBle pour tout le monde : r\xE9ponds vite et passe la bombe !","Les mots d\xE9j\xE0 utilis\xE9s s\u2019affichent, inutile de les r\xE9p\xE9ter.","Petites fautes, pluriels et noms courts sont accept\xE9s.","Chaque bombe dure entre 1 et 2 minutes.","Le dernier survivant gagne."]};LOBTIPS.connect4=["Le centre de la grille est la zone la plus forte : occupe-le d\xE8s le d\xE9but.","Pr\xE9pare deux menaces en m\xEAme temps : l\u2019adversaire ne pourra en bloquer qu\u2019une.","Touche 1 \xE0 7 au clavier pour l\xE2cher un jeton dans une colonne.","Attention aux diagonales, ce sont elles qu\u2019on voit le moins !"];LOBTIPS.guess=["Commence par les questions qui coupent la grille en deux : genre, puis cheveux, puis accessoires.","Une mauvaise tentative de devinette te fait perdre : ne devine que quand il ne reste qu’un personnage.","L’élimination automatique retourne les cartes pour toi, désactive-la si tu préfères le faire à la main.","Ton adversaire ne peut pas voir ton plateau : retourne les cartes comme tu veux, tu peux même te tromper et les remettre."];function gIcon(k){const g=GAMES[k]||{};return g.img?`<img class="flg-ic" src="${esc(g.img)}" alt="${g.ic||""}" draggable="false">`:g.ic||""}
let lobPrev=0,lobSeen=new Set;function lobbyHTML(G,P,active,isHost){const ready=active>=G.min,need=G.min-active,slots=Math.max(G.max,P.length),cd=esc(code.toUpperCase());active>lobPrev&&lobPrev>0&&(sfx(660,.12),sfx(880,.12),confetti(innerWidth/2,180,ready&&lobPrev<G.min?60:18)),lobPrev=active;let sl="";for(let i=0;i<slots;i++){const p=P[i];if(p){const nw=!lobSeen.has(p.id);lobSeen.add(p.id),sl+=`<div class="lob-s f${nw?" n":""}${p.id===hostId(R)?" h":""}${p.id===myId?" me":""}" data-pid="${p.id}" style="${p.gone?"opacity:.4":""}">${order(R)[0]===myId&&p.id!==myId&&!p.bot?`<button class="kick-x" data-kick="${p.id}" title="Expulser ${esc(p.name)}">\u2715</button>`:""}${avatar(p)}<span>${esc(p.name)}${p.id===hostId(R)?" \u{1F451}":""}${p.id===myId?" <small>(toi)</small>":""}</span></div>`}else sl+='<div class="lob-s"><span class="dots"><i></i><i></i><i></i></span>En attente</div>'}const owner=order(R)[0]===myId,emo=(me.emotes&&me.emotes.length?me.emotes:EMOTES).map(e=>`<button type="button" class="em" data-e="${e}">${e}</button>`).join("");return`<div class="card lob"><div class="lob-head"><div class="lob-ic">${gIcon(R.game)}</div><div><h2>${G.name}${R.blind?" aveugle":""}</h2><small>${R.blind?"\u{1F648} Pi\xE8ces adverses cach\xE9es \xB7 \xE9change ton roi en d\xE9but de partie":G.d}</small></div></div>
  <div class="lob-bar"><div class="lob-code"><span class="code">${cd}</span><button class="sec" onclick="navigator.clipboard&&navigator.clipboard.writeText('${cd}');this.textContent='\u2714 Copi\xE9 !'">\u{1F4CB} Copier</button></div><span class="pill">${R.pub?"\u{1F30D} Publique":"\u{1F512} Priv\xE9e"}</span>${owner?`<button class="sec" id="vistog" style="padding:6px 12px;font-size:13px">${R.pub?"Rendre priv\xE9e":"Rendre publique"}</button>`:""}</div>
  <small class="lob-hint">Partage ce code \xE0 tes amis pour qu\u2019ils te rejoignent.</small>
  <div class="lob-pl"><div class="lob-plh"><b>Joueurs</b><small>${active}/${G.max}</small></div><div class="lob-slots">${sl}</div></div>
  <div class="lob-foot"><div class="lob-meter"><i style="width:${Math.min(100,active/G.min*100)}%"></i></div>
  <p><b>${ready?isHost?"\u2705 Tout le monde est l\xE0, lance la partie !":"\u2705 Pr\xEAt ! L\u2019h\xF4te va lancer la partie\u2026":"\u23F3 Il manque "+need+" joueur"+(need>1?"s":"")}</b></p>
  ${isHost?`<button id="start" class="${ready?"rdy":""}" style="width:100%;font-size:18px;padding:14px" ${ready?"":"disabled"}>\u25B6\uFE0F Lancer la partie</button>`:""}
  <div class="emos" title="R\xE9agis pendant l\u2019attente">${emo}</div></div></div>`}const GM={chess:{tag:"Strat\xE9gie",cats:"solo multi strat",pl:"1\u20132 joueurs",time:"10\u201330 min",art:["\u265F\uFE0F","\u{1F451}","\u{1F648}"],tl:"Le grand classique, en ligne ou contre un bot",desc:"Toutes les r\xE8gles des \xE9checs (roque, prise en passant, promotion) avec un ami ou contre un bot facile ou difficile. Tente aussi la version aveugle pour pimenter la partie !",feat:["\u{1F916} Bot facile / difficile","\u265F\uFE0F R\xE8gles compl\xE8tes","\u{1F648} Mode aveugle"]},barricade:{tag:"Strat\xE9gie",cats:"solo multi strat",pl:"1\u20132 joueurs",time:"5\u201315 min",art:["\u{1F6A7}","\u{1F3C3}","\u{1F9F1}"],tl:"Atteins l\u2019autre c\xF4t\xE9 avant l\u2019adversaire",desc:"Avance ton pion jusqu\u2019au c\xF4t\xE9 oppos\xE9 avant l\u2019adversaire. Chacun dispose de 10 barricades pour lui barrer la route, sans jamais l\u2019enfermer compl\xE8tement.",feat:["\u{1F9F1} 10 barricades","\u{1F916} Contre un bot","\u{1F9E0} Ruse et tactique"]},guess:{tag:"Stratégie",cats:"solo multi strat",pl:"1–2 joueurs",time:"5–10 min",art:["\u{1F575}\uFE0F","\u{1F3AD}","\u2753"],tl:"Qui est-ce ? Devine le personnage secret",desc:"24 personnages stylés, un secret à cacher. Pose des questions OUI / NON par catégorie (genre, cheveux, couleurs, accessoires…), retourne les cartes et trouve le personnage de l’adversaire avant lui. En duo ou contre un bot !",feat:["\u{1F916} Bot facile / difficile","\u2753 Questions par catégorie","\u2728 Cartes animées"]},connect4:{tag:"Strat\xE9gie",cats:"solo multi strat",pl:"1\u20132 joueurs",time:"5\u201310 min",art:["\u{1F534}","\u{1F7E1}","\u2728"],tl:"Aligne 4 jetons avant ton adversaire",desc:"L\xE2che tes jetons dans les colonnes et forme une ligne de 4, \xE0 l\u2019horizontale, \xE0 la verticale ou en diagonale. Chutes avec rebonds, effets et victoire en feu d\u2019artifice !",feat:["\u{1F916} Contre un bot","\u{1F465} Entre amis","\u2728 Animations"]},gartic:{tag:"Cr\xE9atif",cats:"multi crea",pl:"3\u201310 joueurs",time:"10\u201320 min",art:["\u270F\uFE0F","\u{1F3A8}","\u{1F602}"],tl:"\xC9cris, dessine, devine : le t\xE9l\xE9phone arabe en dessins",desc:"Chacun \xE9crit une phrase, la passe au suivant qui la dessine, puis le suivant devine le dessin\u2026 \xC0 la fin, les albums se d\xE9voilent et les d\xE9rapages sont garantis !",feat:["\u270D\uFE0F Phrases et dessins","\u{1F39E}\uFE0F Replay en GIF","\u{1F602} Fous rires"]},mententity:{tag:"Cr\xE9atif",cats:"multi crea",pl:"3\u201310 joueurs",time:"10\u201325 min",art:["\u{1F575}\uFE0F","\u{1F3A8}","\u{1F923}"],tl:"Propose une personne, les autres la dessinent",desc:"Au d\xE9but, chacun \xE9crit le nom d\u2019une personne : une star, une figure historique, un joueur\u2026 ou m\xEAme un pote ! Ensuite, \xE0 chaque manche, tu dessines la personne propos\xE9e par un autre joueur, jusqu\u2019\xE0 avoir dessin\xE9 toutes les propositions. \xC0 la fin, le replay d\xE9voile chaque personne avec tous ses portraits : ressemblance non garantie !",feat:["\u270D\uFE0F Propose une personne","\u{1F3A8} Dessine toutes les propositions","\u{1F39E}\uFE0F Replay en GIF"]},wordle:{tag:"Mots",cats:"solo multi",pl:"1\u20132 joueurs",time:"3\u201310 min",art:["\u{1F524}","\u{1F7E9}","\u{1F7E8}"],tl:"Trouve le mot myst\xE8re en quelques essais",desc:"En solo, devine un mot de 5 lettres en 6 essais. En duo, un mot de 7 lettres en 8 essais, chacun son tour. Plus de 800 mots en 5 lettres et plus de 1000 en 7 lettres, des plus simples aux plus coriaces, sans r\xE9p\xE9tition d\u2019une partie \xE0 l\u2019autre.",feat:["\u{1F464} Solo 5 lettres","\u{1F465} Duo 7 lettres","\u{1F7E9} Indices en couleur"]},bomb:{tag:"Rapide",cats:"multi fast",pl:"2\u201312 joueurs",time:"5\u201315 min",art:["\u{1F4A3}","\u{1F525}","\u23F1\uFE0F"],tl:"R\xE9ponds vite avant que la bombe explose",desc:"Une cat\xE9gorie tombe (fruits, s\xE9ries, applis, One Piece\u2026) : cite un mot \xE0 ton tour sans r\xE9p\xE9ter ceux d\xE9j\xE0 dits. Celui qui garde la bombe quand elle explose est \xE9limin\xE9 !",feat:["\u{1F4A3} M\xE8che al\xE9atoire","\u{1F4DA} Plein de cat\xE9gories","\u{1F6AB} Pas de r\xE9p\xE9tition"]},ftw:{tag:"Rapide",cats:"solo multi fast",pl:"2 joueurs",time:"2\u20134 min",art:["\u{1F5E3}\uFE0F","\u{1F524}","\u26A1"],tl:"La derni\xE8re lettre devient la premi\xE8re",desc:"Un mot, puis l\u2019autre doit en dire un qui commence par la derni\xE8re lettre (BOY \u2192 YES \u2192 SUN\u2026). Pas de r\xE9p\xE9tition, le temps raccourcit \xE0 chaque tour et tu n\u2019as que 3 vies !",feat:["\u{1F517} Cha\xEEne de mots","\u2764\uFE0F 3 vies","\u{1F916} Ami ou bot"]},spell:{tag:"Mots",cats:"multi fast",pl:"2\u201310 joueurs",time:"5\u201310 min",art:["\u{1F982}","\u2328\uFE0F","\u{1F3C1}"],tl:"\xC9pelle le mot avant les autres",desc:"Un indice s\u2019affiche : devine le mot et \xE9cris-le correctement le plus vite possible ! 10 manches de plus en plus difficiles. Plus tu es rapide, plus tu gagnes de points. \xC0 la fin, place au podium !",feat:["\u{1F4A1} Indices","\u2328\uFE0F Clavier \xE0 l\u2019\xE9cran","\u{1F947} Podium"]},speed:{tag:"Rapide",cats:"solo multi fast",pl:"1\u20132 joueurs",time:"1\u20132 min",art:["\u2328\uFE0F","\u26A1","\u{1F3C1}"],tl:"Tape le plus de mots en 60 secondes",desc:"Seul pour battre ton record ou en 1 contre 1, tape les mots le plus vite possible. Aucun retour arri\xE8re : chaque faute compte !",feat:["\u23F1\uFE0F 60 secondes","\u{1F3C6} Record perso","\u2694\uFE0F Duel 1 contre 1"]},vote:{tag:"Soir\xE9e",cats:"multi",pl:"2\u201314 joueurs",time:"5\u201315 min",art:["\u{1F340}","\u{1F92B}","\u{1F4CA}"],tl:"Qui a le plus de chance de\u2026 ?",desc:"Chacun \xE9crit sa question (\xAB qui a le plus de chance d\u2019aller en prison ? \xBB), puis tout le monde vote pour un joueur. \xC0 la fin, le sondage s\u2019affiche : on voit qui a gagn\xE9, jamais qui a vot\xE9 quoi.",feat:["\u{1F92B} Votes anonymes","\u{1F4CA} Sondage anim\xE9","\u{1F602} Fous rires"]},mentawolf:{tag:"Social",cats:"multi",pl:"5\u201317 joueurs",time:"20\u201340 min",art:["\u{1F43A}","\u{1F319}","\u{1F52E}"],tl:"Loups-garous : d\xE9masque les loups avant la nuit suivante",desc:"Chaque joueur re\xE7oit un r\xF4le secret. La nuit, les loups choisissent une victime (chat priv\xE9 de la meute) pendant que la voyante, la sorci\xE8re, le garde, Cupidon ou le dictateur agissent dans l\u2019ombre. \xC0 l\u2019aube, les morts sont r\xE9v\xE9l\xE9s puis le village d\xE9bat et vote quand il veut : 110 s, ramen\xE9es \xE0 20 s d\xE8s que plus de 60 % ont vot\xE9. Le maire est \xE9lu apr\xE8s la 2e nuit. L\u2019h\xF4te compose les r\xF4les avec une barre qui montre qui est avantag\xE9 : Safes ou Loups.",feat:["\u{1F3AD} 11 r\xF4les au choix","\u2696\uFE0F Barre d\u2019\xE9quilibre","\u{1F43A} Chat des loups","\u{1F498} Chat des amoureux","\u{1F4FA} Mode grand \xE9cran (classe)"]},meme:{tag:"Cr\xE9atif",cats:"multi crea",pl:"2\u201310 joueurs",time:"10\u201320 min",art:["\u{1F602}","\u{1F5BC}\uFE0F","\u{1F525}"],tl:"L\xE9gende ton m\xE8me, fais-toi noter",desc:"Chaque joueur re\xE7oit un m\xE8me diff\xE9rent et \xE9crit ses textes (autant de zones que le m\xE8me en demande). Puis les m\xE8mes d\xE9filent 10 secondes chacun : Great, Meh ou Bad ? Classement \xE0 la fin !",feat:["\u{1F5BC}\uFE0F Un m\xE8me par joueur","\u{1F504} 7 changements","\u{1F525} Great / Meh / Bad"]},mentaskri:{tag:"Cr\xE9atif",cats:"multi crea",pl:"2\u201310 joueurs",time:"10\u201320 min",art:["\u{1F3A8}","\u{1F4A1}","\u{1F3C6}"],tl:"Dessine, devine, marque des points",desc:"Un joueur dessine un mot, les autres le devinent le plus vite possible : plus tu es rapide, plus tu gagnes. Tu peux m\xEAme proposer tes propres mots !",feat:["\u270D\uFE0F Mots perso","\u26A1 Points au temps","\u{1F4AC} Chat live"]},mentuno:{tag:"Cartes",cats:"multi",pl:"2\u20136 joueurs",time:"10\u201315 min",art:["\u{1F0CF}","\u2795","\u{1F504}"],tl:"Vide ta main et crie MENTUNO !",desc:"Le jeu de cartes culte : pose tes cartes, balance des +2 et des +4, inverse le sens\u2026 et crie MENTUNO ! avant qu\u2019un adversaire te fasse piocher.",feat:["\u{1F0CF} 108 cartes","\u{1F3A8} Jokers","\u{1F608} Coups bas"]},snake:{tag:"Arcade",cats:"solo fast",pl:"Solo",time:"Illimit\xE9",art:["\u{1F34E}","\u{1F347}","\u{1F352}"],tl:"L\u2019arcade, mais \xE0 ta sauce",desc:"Mange les fruits sans te mordre la queue ! Personnalise tout : obstacles, portails, d\xE9cors, vitesse et bonus (poison, fant\xF4me, commandes invers\xE9es).",feat:["\u{1F9F1} Obstacles","\u{1F300} Portails","\u{1F9EA} Bonus"]},pop:{tag:"Culture",cats:"multi fast",pl:"2\u201311 joueurs",time:"5\u201315 min",art:["\u{1F3AC}","\u{1F365}","\u{1F3AE}"],tl:"Reconnais l\u2019image avant les autres",desc:"Une image appara\xEEt : film, s\xE9rie, anim\xE9, marque ou jeu vid\xE9o ? R\xE9ponds avant tout le monde pour marquer gros. En difficile, l\u2019image est floue et se pr\xE9cise.",feat:["\u{1F5BC}\uFE0F 10 \xE0 50 images","\u{1F525} Mode flou","\u{1F3AC} 5 th\xE8mes"]},mentalogo:{tag:"Créatif",cats:"solo crea",pl:"Solo",time:"5–10 min",art:["🖌️","🖼️","🏆"],tl:"Dessine un logo de mémoire, l’IA te note sur 20",desc:"Un nom de marque s’affiche : dessine son logo de mémoire en 90 secondes. Une IA le compare au vrai logo et te met une note sur 20. 5 manches, un score sur 100 et un record à battre !",feat:["🤖 Noté par une IA","🧠 Dessin de mémoire","🏅 Record perso"]},mentalife:{tag:"Simulation",cats:"solo",pl:"Solo",time:"20–60 min",art:["🧬","🎓","💼"],tl:"Vis une vie entière, une année à la fois",desc:"Naissance, école, études, premier job, amours, enfants, coups durs… Choisis ton pays, tes atouts, puis fais vieillir ton personnage année par année jusqu’à l’écran final. Chaque vie est différente et note un score !",feat:["🎲 Événements aléatoires","💼 16 métiers","💾 Sauvegarde auto"]},fruit:{tag:"Arcade",cats:"solo fast",pl:"Solo",time:"5\u201315 min",art:["\u{1F353}","\u{1F34B}","\u{1F349}"],tl:"Fusionne les fruits, vise la past\xE8que !",desc:"L\xE2che des fruits dans la bo\xEEte : deux fruits identiques qui se touchent fusionnent en un fruit plus gros. De la cerise \xE0 la past\xE8que, encha\xEEne les combos et ne d\xE9passe pas la ligne rouge !",feat:["\u{1F349} 11 fruits","\u{1F525} Combos","\u21B6 Annuler / secouer"]},pendu:{tag:"Mots",cats:"solo fast",pl:"Solo",time:"3\u201310 min",art:["\u{1F388}","\u270F\uFE0F","\u{1F525}"],tl:"Le pendu dessin\xE9 \xE0 la main, en 2 niveaux",desc:"Devine le mot lettre par lettre avant que le bonhomme soit enti\xE8rement dessin\xE9 : 7 erreurs et c\u2019est perdu ! Choisis le niveau Normal (mots courants) ou Difficile (mots longs, rares ou pleins de lettres pi\xE9geuses). Enchaîne les mots, gagne des points et bats ton record !",feat:["\u270F\uFE0F Normal / Difficile","\u{1F388} Bonhomme anim\xE9","\u{1F4A1} Lettre offerte"]},mentabutton:{tag:"Arcade",cats:"solo fast",pl:"Solo",time:"3\u201310 min",art:["\u{1F7E2}","\u{1F446}","\u26A1"],tl:"Un bouton, une consigne : appuie\u2026 ou pas !",desc:"Un gros bouton, une consigne diff\xE9rente \xE0 chaque niveau : clique une fois par mot de la phrase, \xE0 chaque rat qui passe, une fois par coin, quand le bouton devient vert\u2026 ou ne touche surtout \xE0 rien ! Tu as 3 vies, les pi\xE8ges s\u2019encha\xEEnent de plus en plus vite : va le plus loin possible. Se joue en mode paysage.",feat:["\u{1F501} 12 d\xE9fis diff\xE9rents","\u2764\uFE0F 3 vies","\u{1F3C5} Record perso"]},mentaflag:{tag:"Culture",cats:"solo multi fast",pl:"1\u201310 joueurs",time:"5\u201315 min",art:["\u{1F30D}","\u{1F6A9}","\u{1F3C1}"],tl:"Devine le pays de chaque drapeau",desc:"Un drapeau s\u2019affiche : \xE9cris le nom du pays sans faute, le plus vite possible ! Seul pour battre ton record, ou de 2 \xE0 10 joueurs dans une room : le plus rapide marque le plus de points. Facile (pays connus, avec indice) ou difficile (tous les pays, sans indice).",feat:["\u{1F6A9} Plus de 190 drapeaux","\u2328\uFE0F Orthographe exig\xE9e","\u{1F464} Solo ou entre amis"]},whatbeats:{tag:"Réflexion",cats:"solo fast",pl:"Solo",time:"3–10 min",art:["⚔️","🪨","🧠"],tl:"Qu’est-ce qui bat la pierre ? Et ce qui la bat ?",desc:"Un mot s’affiche : trouve ce qui le bat. Une IA vérifie que ça bat vraiment, et ton mot devient la nouvelle cible : pierre, papier, ciseaux, feu… Tu ne peux jamais répéter un mot, et si ça ne bat pas, c’est perdu ! Va le plus loin possible.",feat:["🤖 Arbitré par une IA","🚫 Aucune répétition","🏅 Record perso"]},feueau:{tag:"Coopération",cats:"multi fast",pl:"2 joueurs",time:"15–30 min",art:["🔥","💧","💎"],tl:"Le feu et l’eau doivent s’entraider",desc:"Deux joueurs en ligne : l’un est le feu, l’autre l’eau. Chacun doit rejoindre sa porte : le feu traverse la lave, l’eau traverse l’eau, l’acide tue tout le monde ! Plaques à tenir pour ouvrir les barrières, ascenseurs, ponts… Si l’un tombe, vous recommencez ensemble. 8 niveaux de plus en plus difficiles.",feat:["🤝 Coopération obligatoire","💎 Diamants à ramasser","⏱️ Chrono par niveau"]}},GM_FILTERS=[["all","\u2728","Tous"],["fav","\u2B50","Favoris"],["solo","\u{1F464}","Solo / Bot"],["multi","\u{1F465}","Entre amis"],["strat","\u{1F9E0}","Strat\xE9gie"],["crea","\u{1F3A8}","Cr\xE9atif"],["fast","\u26A1","Rapide"]];function mfLs(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch{return d}}function mfSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}function launchGame(k){if(k==="vote"&&!canVote()){SND.play("launch");flash("\u{1F512} Ce jeu est r\xE9serv\xE9 \xE0 certains comptes.");return}k==="mentawolf"?wfLaunchChoice():MFI_SOLO.includes(k)?mfIntro(GAMES[k]&&GAMES[k].name,()=>launchGameNow(k)):launchGameNow(k)}var MFI_SOLO=["speed","ftw","snake","mentalogo","mentalife","fruit","pendu","mentabutton","whatbeats"];function launchGameNow(k){k==="chess"?chessMode():k==="barricade"?barricadeMode():k==="connect4"?c4Mode():k==="guess"?guMode():k==="wordle"?wordleMode():k==="speed"?speedMode():k==="ftw"?ftwMode():k==="snake"?snakeMode():k==="pop"?popMode():k==="mentalogo"?mlMode():k==="mentalife"?lifeMode():k==="fruit"?fruitMode():k==="pendu"?penduMode():k==="mentabutton"?mbMode():k==="whatbeats"?wbMode():k==="mentaflag"?flagMode():createRoom(k)}var MFI_BUSY=!1;function mfIntro(name,go){if(MFI_BUSY)return;MFI_BUSY=!0;const fast=PREF.anim==="min"||matchMedia("(prefers-reduced-motion:reduce)").matches,d=document.createElement("div");d.className="mfi"+(fast?" fast":"");const JJO=[[-34,-30,22,-10,.18],[-12,-38,12,-4,.3],[20,-34,16,8,.24],[40,-22,9,6,.4],[-40,2,10,-12,.36],[44,6,13,10,.28],[-30,34,14,-8,.22],[-8,40,9,-2,.42],[22,36,18,6,.32],[38,30,8,12,.46],[-46,-12,7,-14,.5],[0,-44,7,0,.48]];
let jg="";JJO.forEach(g=>{jg+=`<div class="jjo2" style="--x:${g[0]}vmin;--y:${g[1]}vmin;--w:${g[2]};--r:${g[3]}deg;--d:${g[4]}s"><svg viewBox="40 55 790 800"><use href="#jjoGo"/></svg></div>`});
const jd='<svg class="jjo2-defs" width="0" height="0" aria-hidden="true"><defs><linearGradient id="jjoG" x1=".9" y1="0" x2=".1" y2="1"><stop offset="0" stop-color="#5a1fd6"/><stop offset=".55" stop-color="#b0189f"/><stop offset="1" stop-color="#ff4fa3"/></linearGradient><symbol id="jjoGo" viewBox="40 55 790 800"><g fill="url(#jjoG)" stroke="#000" stroke-width="16" stroke-linejoin="round"><path d="M335 225L300 365L545 272Q580 280 570 320L525 700Q520 740 480 748L85 840Q55 840 62 795L125 660L385 660Q410 655 412 630L415 480Q415 450 380 450L115 575Q90 575 100 540Z"/><path d="M595 70L752 92L555 240L462 232Z"/><path d="M742 120L820 158L650 312L590 262Z"/></g></symbol></defs></svg>';
let sp="";for(let i=0;i<18;i++)sp+=`<i class="mfi-sp" style="--a:${i*20+(i%2?7:0)}deg;--r:${150+(i%3)*55}px;--s:${i%6}"></i>`;d.innerHTML=jd+'<div class="mfi-bg"></div><div class="mfi-ring"></div><div class="mfi-ring r2"></div>'+sp+jg+'<div class="mfi-c"><svg class="mfi-crown" viewBox="0 0 100 100"><path fill="#facc15" stroke="#ff2d95" stroke-width="5" stroke-linejoin="round" d="M12 25l20 17 18-27 18 27 20-17-8 55H20z"/><path fill="#ff2d95" d="M20 67h60v13H20z"/></svg><div class="mfi-t">'+"MENTAFY".split("").map((c,i)=>`<span style="--i:${i}">${c}</span>`).join("")+'</div><div class="mfi-g"></div></div><div class="mfi-bar"><i></i></div>',d.querySelector(".mfi-g").textContent=name||"",document.body.appendChild(d),SND.play("intro");let done=!1,t1;const run=()=>{if(done)return;done=!0,clearTimeout(t1),MFI_BUSY=!1;try{go()}catch(e){console.error(e)}d.classList.add("out"),setTimeout(()=>d.remove(),450)};d.onclick=run,t1=setTimeout(run,fast?600:2300)}function pubCount(n){const a=$("#h-live");a&&(a.textContent=n);const b=$("#qa-badge");b&&(b.textContent=n+" en ligne",b.classList.toggle("on",n>0))}/* ───── Accueil v3 « Le salon » : menu() réécrite. Styles : css/21-accueil.css (tout sous #app.mh).
   Compatible avec 34-amis.js (garde .hx-bar-a), 28-sons-prefs-effets.js (#snd-t, homeFx) et pubWatch (#publist, #pubref, #qa-badge). ───── */
var MH_NEW={whatbeats:1,mentaflag:1};
function mhInfoKey(e){e.key==="Escape"&&mhInfoClose()}
function mhInfoClose(){const o=document.getElementById("mh-ov");o&&o.remove();document.removeEventListener("keydown",mhInfoKey)}
function mhInfo(k){
  const g=GAMES[k],m=GM[k]||{};if(!g)return;
  mhInfoClose();
  const d=document.createElement("div");d.id="mh-ov";d.className="mh-ov";
  d.innerHTML=`<div class="mh-sheet g-${k}" role="dialog" aria-modal="true" aria-label="${esc(g.name)}">
    <div class="mh-sh-art"><span aria-hidden="true">${gIcon(k)}</span><button type="button" class="mh-sx" aria-label="Fermer">✕</button></div>
    <div class="mh-sh-b"><h3>${g.name}</h3><p class="mh-sh-tl">${m.tl||""}</p><p class="mh-sh-d">${m.desc||g.d||""}</p>
      <div class="mh-feat">${(m.feat||[]).map(f=>`<span>${f}</span>`).join("")}</div>
      <div class="mh-meta"><span>👥 ${m.pl||""}</span><span>⏱️ ${m.time||""}</span></div>
      <button type="button" class="mh-sp">Jouer à ${g.name}</button></div></div>`;
  d.onclick=e=>{(e.target===d||e.target.closest(".mh-sx"))&&mhInfoClose()};
  d.querySelector(".mh-sp").onclick=()=>{mhInfoClose();launchGame(k)};
  document.body.appendChild(d);
  document.addEventListener("keydown",mhInfoKey);
  d.querySelector(".mh-sp").focus();
}

/* Aide : message « Noël dans N jours » affiché dans le bandeau d'accueil (thème Noël) */
function mhNoelInfo(){
  const t=new Date,y=t.getFullYear(),a=new Date(y,t.getMonth(),t.getDate()),n=Math.round((new Date(y,11,25)-a)/864e5);
  if(n>0&&n<=60)return{i:"🎅",t:"Noël dans "+n+" jour"+(n>1?"s":"")};
  if(n===0)return{i:"🎄",t:"Joyeux Noël !"};
  if(t.getMonth()===11)return{i:"🥂",t:"Bonnes fêtes, bientôt la nouvelle année"};
  if(t.getMonth()===0&&t.getDate()<=6)return{i:"🎆",t:"Bonne année !"};
  return{i:"❄️",t:"Ambiance hivernale"};
}

/* ───── Accueil v4 « Le chalet » : menu latérale (compte, code, rooms publiques) + bandeau + étagère de jeux.
   Styles : css/21-accueil.css (structure) et css/27-noel.css (thème Noël). Tout est sous #app.mh.
   Ids à NE PAS renommer (utilisés ailleurs) : #snd-t .hx-bar-a (34-amis, homeFx) · #publist #pubref #qa-badge (pubWatch) · #code #join #err · #hx-daily #hx-rand · #chav #mh-meb #mh-menu · #vis · #gm-q #gm-x #gm-filters #gm-count #gm-empty. ───── */
function menu(msg=""){
  document.body.classList.remove("wf-theme","wf-night","wf-day");
  presSync();lobPrev=0;lobSeen=new Set;document.onkeydown=null;WS=null;
  mhInfoClose();
  $("#app").className="dashboard mh";

  const xm=!!PREF.noel,
    hr=new Date().getHours(),
    greet=hr<5?"Bonne nuit":hr<12?"Bonjour":hr<18?"Salut":"Bonsoir",
    keys=Object.keys(GAMES).filter(k=>k!=="vote"||canVote()),
    dd=new Date,daily=keys[(dd.getDate()+dd.getMonth()*3)%keys.length],
    fav=new Set(mfLs("mfy_favs",[])),
    byMail=auth&&auth.currentUser&&(auth.currentUser.providerData||[]).some(x=>x.providerId==="password"),
    skin=/^sk:/.test(me.av||"")&&SKINS[me.av.slice(3)],
    skinCount=(()=>{try{const v=skVisible(),o=skOwned();return v.filter(k=>o.includes(k)).length+" / "+v.length+" débloqués"}catch{return"Ma collection"}})(),
    nl=mhNoelInfo(),
    dateTxt=dd.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}),
    floaters=xm?["🎄","⛄","🎁","⭐","❄️"]:["🎨","♟️","🃏","💣","🍉"];

  const tile=(k,g,i)=>{
    const m=GM[k]||{tag:"",cats:"",pl:"",time:"",art:[],tl:"",desc:g.d,feat:[]},f=fav.has(k);
    return `<article class="mh-g g-${k}" data-cats="${m.cats}" data-card="${k}" role="button" tabindex="0" aria-label="Jouer à ${esc(g.name)}" style="--i:${i}${f?";order:-1":""}">
      <div class="mh-art">
        <span class="mh-big" aria-hidden="true">${gIcon(k)}</span>
        ${MH_NEW[k]?'<span class="mh-new">Nouveau</span>':""}
        <div class="mh-tb"><button type="button" class="mh-fav${f?" on":""}" data-fav="${k}" aria-pressed="${f}" aria-label="Favori : ${esc(g.name)}">${f?"★":"☆"}</button><button type="button" class="mh-i" data-info="${k}" aria-label="Détails : ${esc(g.name)}">i</button></div>
        <span class="mh-play" aria-hidden="true">▶</span>
      </div>
      <div class="mh-txt"><h3>${g.name}</h3><p>${m.tl}</p><div class="mh-meta"><span>👥 ${m.pl}</span><span>⏱️ ${m.time}</span></div></div></article>`;
  };
  const cards=Object.entries(GAMES).filter(([k])=>keys.includes(k)).map(([k,g],i)=>tile(k,g,i)).join("");

  $("#app").innerHTML=`<div class="mh-wrap">
  <aside class="mh-side">
    <header class="mh-bar">
      <div class="mh-brand"><span class="mh-logo"><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#ffcf4a" stroke="#8b5cf6" stroke-width="5" stroke-linejoin="round" d="M12 25l20 17 18-27 18 27 20-17-8 55H20z"/><path fill="#8b5cf6" d="M20 67h60v13H20z"/></svg><svg class="mh-hat" viewBox="0 0 48 40" aria-hidden="true"><path d="M7 31C7 15 16 6 29 6c6 0 10 3 12 8-5-2-9 0-10 5-1 4 0 8 1 12z" fill="#e63946"/><path d="M7 31C7 24 9 18 12 14c1 8 5 14 7 17z" fill="#b3202e" opacity=".55"/><rect x="3" y="28" width="34" height="9" rx="4.5" fill="#fff"/><circle cx="42" cy="13" r="5" fill="#fff"/></svg></span><b>Mentafy</b></div>
      <div class="hx-bar-a mh-acts"><button type="button" class="sec" id="snd-t" title="Effets sonores" aria-label="Effets sonores">🔊</button></div>
    </header>

    <div class="mh-prof">
      <div class="mh-pr-top">
        <div class="avw" id="chav" title="Modifier mon personnage">${avatar(me,"big")}<span class="cam">🎭</span></div>
        <div class="mh-pr-n"><b>${esc(me.name)}</b><small>${byMail?"Connecté par e-mail":"Connecté avec Google"}</small>${skin?`<span class="hxp-chip" data-r="${skin.r}">👑 ${esc(skin.name)}</span>`:""}</div>
        <button type="button" class="mh-pr-tg" id="mh-meb" aria-expanded="false" aria-controls="mh-menu" aria-label="Menu du compte">▾</button>
      </div>
      <nav class="mh-menu" id="mh-menu" hidden>
        <button type="button" class="mh-mi" data-pf="perso"><span>🎭</span><b>Personnage</b><small>Avatar et pseudo</small></button>
        <button type="button" class="mh-mi" data-pf="skins"><span>👑</span><b>Skins</b><small>${skinCount}</small></button>
        <button type="button" class="mh-mi" data-pf="react"><span>💬</span><b>Réactions</b><small>Mes emotes</small></button>
        <button type="button" class="mh-mi" id="settings"><span>⚙️</span><b>Paramètres</b><small>Son, thème, affichage</small></button>
        ${ACCESS.admin?'<button type="button" class="mh-mi" id="adminbtn"><span>🛡️</span><b>Admin</b><small>Outils de modération</small></button>':""}
        <button type="button" class="mh-mi out" id="logout"><span>🚪</span><b>Déconnexion</b></button>
      </nav>
    </div>

    <div class="mh-join"><h2>Rejoindre une room</h2><p>Entre le code à 5 caractères que ton ami t’a donné.</p>
      <div class="mh-code"><input type="text" id="code" class="mh-in" maxlength="5" placeholder="•••••" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Code de la room"><button type="button" id="join">Rejoindre</button></div>
      <div class="err" id="err">${esc(msg)}</div></div>

    <div class="mh-pub" id="qa-pub"><div class="mh-pubh"><h2>Rooms publiques <span class="qa-badge" id="qa-badge">…</span></h2><button type="button" class="mh-ic" id="pubref" title="Actualiser" aria-label="Actualiser la liste">↻</button></div>
      <div id="publist" class="publist"><div class="pub-empty">Chargement…</div></div></div>
  </aside>

  <main class="mh-main">
    <section class="mh-hero">
      <div class="mh-greet"><div class="mh-fl" aria-hidden="true">${floaters.map((e,i)=>`<i style="--n:${i}">${e}</i>`).join("")}</div>
        <div class="mh-kick"><span class="mh-date">${dateTxt}</span>${xm?`<span class="mh-noel">${nl.i} ${nl.t}</span>`:""}</div>
        <h1>${greet}, ${esc(me.name)}</h1>
        <p>${xm?"La neige tombe, les jeux sont prêts : choisis ton cadeau, entre un code ou laisse le hasard décider.":"Choisis un jeu, entre un code, ou laisse le hasard décider."}</p>
        <button type="button" class="mh-dice" id="hx-rand"><span class="mh-de">🎲</span> Surprends-moi</button>
      </div>
      <div class="mh-daily g-${daily}" id="hx-daily" role="button" tabindex="0" aria-label="Jouer au jeu du jour : ${esc(GAMES[daily].name)}">
        <span class="mh-cap" aria-hidden="true"></span><span class="mh-rib" aria-hidden="true"></span>
        <span class="mh-dtag">${xm?"🎁 Cadeau du jour":"⭐ Jeu du jour"}</span>
        <div class="mh-dtx"><b>${GAMES[daily].name}</b><p>${GM[daily]&&GM[daily].tl||""}</p><span class="mh-go">Jouer <i>▶</i></span></div>
        <div class="mh-dmed" aria-hidden="true"><span class="mh-dic">${gIcon(daily)}</span><b class="mh-spk" style="left:-4%;top:12%">✦</b><b class="mh-spk" style="right:-2%;top:2%;animation-delay:-.8s">✨</b><b class="mh-spk" style="right:8%;bottom:-2%;animation-delay:-1.6s">✦</b></div>
      </div>
    </section>

    <section class="mh-quest">${questHome()}</section>

    <section class="mh-games" id="gm-sec">
      <div class="mh-gh"><h2>${xm?"Sous le sapin":"Les jeux"} <small id="gm-count"></small></h2>
        <div class="mh-vis"><span>Nouvelles rooms</span><div class="vis-toggle" id="vis" title="Visibilité des nouvelles rooms"><button type="button" data-v="0">🔒 Privée</button><button type="button" data-v="1">🌍 Publique</button></div></div></div>
      <div class="mh-search"><span aria-hidden="true">🔍</span><input type="text" id="gm-q" placeholder="Rechercher un jeu   ( / )" autocomplete="off" spellcheck="false" maxlength="30" aria-label="Rechercher un jeu"><button type="button" class="mh-x" id="gm-x" hidden aria-label="Effacer">✕</button></div>
      <div class="mh-chips" id="gm-filters">${GM_FILTERS.map(([k,i,t],x)=>`<button type="button" class="mh-chip${x?"":" on"}" data-f="${k}">${i} ${t}</button>`).join("")}</div>
      <div class="mh-grid" id="gm-grid">${cards}</div>
      <div class="mh-empty" id="gm-empty" hidden><span>🔎</span><b>Aucun jeu trouvé</b><small></small></div>
    </section>
  </main>

  <footer class="mh-foot"><span>D’autres jeux arrivent bientôt.</span><a class="mh-relay" href="https://relay-massignon.netlify.app" target="_blank" rel="noopener noreferrer" aria-label="Publicité : découvrir le site Relay">Pub · Découvre Relay</a>${credit}</footer>
  </div>`;

  /* ── Profil / menu compte ── */
  const meb=$("#mh-meb"),mm=$("#mh-menu");
  meb.onclick=()=>{mm.hidden=!mm.hidden;meb.setAttribute("aria-expanded",String(!mm.hidden));meb.classList.toggle("open",!mm.hidden)};
  window.__mhOut||(window.__mhOut=1,
    document.addEventListener("click",e=>{const m=$("#mh-menu");if(!m||m.hidden||(e.target.closest&&e.target.closest("#mh-menu,#mh-meb")))return;m.hidden=true;const b=$("#mh-meb");b&&(b.setAttribute("aria-expanded","false"),b.classList.remove("open"))}),
    document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const m=$("#mh-menu");if(m&&!m.hidden){m.hidden=true;const b=$("#mh-meb");b&&(b.setAttribute("aria-expanded","false"),b.classList.remove("open"),b.focus())}}));
  $("#chav").onclick=avatarModal;
  document.querySelectorAll("[data-pf]").forEach(b=>b.onclick=()=>profilePage(b.dataset.pf));
  $("#settings").onclick=()=>{SND.play("on");settings()};
  $("#logout").onclick=()=>{auth.signOut()};
  const ab=$("#adminbtn");ab&&(ab.onclick=()=>adminPage());

  /* ── Rooms : visibilité, liste publique, code ── */
  const visSync=()=>document.querySelectorAll("#vis [data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v==="1"===NEWPUB));
  document.querySelectorAll("#vis [data-v]").forEach(b=>b.onclick=()=>{NEWPUB=b.dataset.v==="1";try{localStorage.setItem("mfy_pub",NEWPUB?"1":"0")}catch{}visSync()});
  visSync();
  $("#pubref").onclick=pubWatch;pubWatch();
  $("#code").oninput=e=>{e.target.value=e.target.value.toLowerCase().replace(/[^a-z0-9]/g,"");$("#join").classList.toggle("rdy",e.target.value.length===5)};
  $("#code").onkeydown=e=>{e.key==="Enter"&&$("#join").click()};
  $("#join").onclick=()=>{const c=$("#code").value.trim().toLowerCase();if(!/^[a-z0-9]{5}$/.test(c)){$("#err").textContent="Le code fait 5 caractères.";return}joinRoom(c)};

  /* ── Jeux : lancement, détails, favoris ── */
  const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  document.querySelectorAll(".mh-g").forEach(c=>{
    const k=c.dataset.card;
    c.onclick=()=>launchGame(k);
    c.onkeydown=e=>{if(e.target===c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();launchGame(k)}};
    fine&&c.addEventListener("pointerenter",()=>{try{SND.play("hover")}catch{}});
  });
  /* Lueur qui suit le curseur (cartes + cadeau du jour), légère inclinaison sur le cadeau du jour */
  fine&&document.querySelectorAll(".mh-g,.mh-daily").forEach(c=>{
    c.addEventListener("pointermove",e=>{
      const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      c.style.setProperty("--mx",x+"px");c.style.setProperty("--my",y+"px");
      if(PREF.tilt&&c.classList.contains("mh-daily")){c.style.setProperty("--ry",((x/r.width-.5)*7).toFixed(1)+"deg");c.style.setProperty("--rx",((.5-y/r.height)*7).toFixed(1)+"deg")}});
    c.addEventListener("pointerleave",()=>{c.style.removeProperty("--rx");c.style.removeProperty("--ry")});
  });
  document.querySelectorAll("[data-info]").forEach(b=>b.onclick=e=>{e.stopPropagation();mhInfo(b.dataset.info)});
  document.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const k=b.dataset.fav,on=!fav.has(k);
    on?fav.add(k):fav.delete(k);
    mfSet("mfy_favs",[...fav]);
    b.classList.toggle("on",on);b.textContent=on?"★":"☆";b.classList.remove("pop");b.offsetWidth;on&&b.classList.add("pop");b.setAttribute("aria-pressed",on);
    b.closest(".mh-g").style.order=on?-1:0;
    SND.play("tick");gF==="fav"&&gApply(0);
  });
  const dly=$("#hx-daily");
  dly.onclick=()=>launchGame(daily);
  dly.onkeydown=e=>{(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),launchGame(daily))};
  $("#hx-rand").onclick=function(){SND.play("dice");const b=this,k=keys[Math.floor(Math.random()*keys.length)];if(b.classList.contains("roll"))return;b.classList.add("roll");setTimeout(()=>{b.classList.remove("roll");launchGame(k)},matchMedia("(prefers-reduced-motion:reduce)").matches?0:480)};

  /* ── Filtres + recherche ── */
  let gF="all",gQ="";
  const nz=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""),gIdx={};
  Object.entries(GAMES).forEach(([k,g])=>{const m=GM[k]||{};gIdx[k]=nz([g.name,m.tag,m.tl,m.desc,(m.feat||[]).join(" ")].join(" "))});
  const gApply=anim=>{
    let n=0;
    document.querySelectorAll(".mh-g").forEach(c=>{
      const k=c.dataset.card,okF=gF==="all"||(gF==="fav"?fav.has(k):c.dataset.cats.split(" ").includes(gF)),ok=okF&&(!gQ||(gIdx[k]||"").includes(gQ));
      c.classList.toggle("hide",!ok);
      if(ok){anim&&(c.style.animation="none",c.offsetWidth,c.style.animation="");n++}
    });
    const ct=$("#gm-count");ct&&(ct.textContent=n+" jeu"+(n>1?"x":""));
    const em=$("#gm-empty");
    if(em){em.hidden=n>0;const nf=gF==="fav"&&!gQ;
      em.querySelector("b").textContent=nf?"Aucun favori pour l’instant":"Aucun jeu trouvé";
      em.querySelector("small").textContent=nf?"Appuie sur l’étoile ☆ d’un jeu pour l’épingler ici.":"Essaie un autre mot ou change de filtre."}
  };
  $("#gm-filters").onclick=e=>{const b=e.target.closest("[data-f]");if(!b)return;gF=b.dataset.f;document.querySelectorAll("#gm-filters .mh-chip").forEach(x=>x.classList.toggle("on",x===b));gApply(1)};
  const gq=$("#gm-q"),gx=$("#gm-x");
  gq.oninput=()=>{gQ=nz(gq.value.trim());gx.hidden=!gq.value;gApply(1)};
  gx.onclick=()=>{gq.value="";gq.oninput();gq.focus()};
  gq.onkeydown=e=>{e.key==="Escape"&&gx.onclick()};
  window.__slashBound||(window.__slashBound=1,document.addEventListener("keydown",e=>{
    if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey)return;
    const x=$("#gm-q"),t=e.target;
    if(!x||(t.closest&&t.closest("input,textarea,[contenteditable]")))return;
    e.preventDefault();x.focus();x.select()}));
  gApply(0);

  const qgo=$("#qst-go");
  qgo&&(qgo.onclick=()=>{SND.play("launch");createRoom("connect4",1)});
  homeFx();
}
