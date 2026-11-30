# Mentafy — site découpé

Dossier prêt pour Netlify : glisse-dépose tout le dossier sur Netlify (ou connecte-le à GitHub). Aucun build nécessaire.

## Règle d'or pour l'IA (économiser le quota)
Ne donne à l'IA **que le fichier concerné** + ce README. Les fichiers marqués **DONNÉES** (listes de mots, etc.) sont énormes : ne les envoie jamais sauf si tu modifies les mots.

## Important
- L'ordre des `<script>` dans `index.html` compte (les fichiers partagent les mêmes variables globales). **Ne change pas l'ordre.** `31-init-demarrage.js` doit rester le dernier.
- Pour un nouveau fichier JS : ajoute une balise `<script src="js/...">` dans `index.html` **avant** `31-init-demarrage.js`.
- Les CSS sont découpés en tranches dans l'ordre d'origine (la cascade CSS dépend de l'ordre). Un même jeu peut avoir des styles dans plusieurs fichiers CSS : cherche le nom de classe (ex. `.bomb`, `.wf`, `.uno`) avec la recherche de ton éditeur.

## Fichiers JavaScript (dossier js/)
| Fichier | Contenu | Taille |
|---|---|---|
| 01-config-firebase-etat.js | Config Firebase, constantes GAMES, variables globales (me, R, roomRef...) | 6 Ko |
| 02-echecs-regles-avatars-skins.js | Règles des échecs (legal, moves...), avatars MX_*, quêtes, SKINS | 28 Ko |
| 03-profil.js | Page profil (profilePage), modale avatar | 16 Ko |
| 04-connexion-reglages-modes.js | Bots/avatars, connexion Google/login, fonds, réglages, lanceurs chessMode/barricadeMode/wordleMode | 17 Ko |
| 05-finish-the-word.js | Jeu Finish the Word (ftw*) | 7 Ko |
| 06-speed-typing.js | Jeu Speed Typing (sp*, speed*) | 10 Ko |
| 07-mentaword.js | Jeu Mentaword (mw*) | 12 Ko |
| 08-spelling-race.js | Jeu Spelling Race (sr*) | 13 Ko |
| 09-lobby-menu.js | Lobby, liste des jeux GM, launchGame, **accueil v4 `menu()`** (fiche détail `mhInfo`, favoris, recherche, filtres) | 30 Ko |
| 10-snake.js | Jeu Snake (sn*) | 13 Ko |
| 11-salles-room.js | Gestion des salles : createRoom, joinRoom, onRoom, tx, act, renderRoom... | 24 Ko |
| 12-gartic-mentaphone.js | Dessin/Mentaphone/Mententity (gartic*, initCanvas, reveal) | 22 Ko |
| 13-echecs-bot.js | Échecs : bot (BOT, botTurn), chessHTML, chessClick | 14 Ko |
| 14-barricade.js | Jeu Barricade (bc*) + horloge échecs (clk*) | 10 Ko |
| 15-wordle-data.js | DONNÉES : listes de mots Wordle (W5, W7) — gros fichier, à ne pas ouvrir | 13 Ko |
| 16-wordle.js | Jeu Wordle (w*) | 8 Ko |
| 17-chat.js | Chat des salles (chat*) | 11 Ko |
| 18-export-gif.js | Export GIF / ZIP des parties de dessin (gif*, zipStore) | 19 Ko |
| 19-bomb-data.js | DONNÉES : catégories du jeu Bomb, format `{q,t,e,a:["réponse|variante"]}` — très gros fichier, à ne pas ouvrir | 107 Ko |
| 20-bomb.js | Jeu Bomb (bomb*) : logique + affichage (`bombHTML`, `bombBlast`, classement final). La boucle d’animation/chrono est dans 28-sons-prefs-effets.js, le tick serveur dans `act.bombTick` de 11-salles-room.js | 14 Ko |
| 21-mentuno.js | Jeu Mentuno / Uno (uno*) | 19 Ko |
| 22-mentameme.js | Jeu Mentameme (meme*, mm*) | 21 Ko |
| 23-mentaskri.js | Jeu Mentaskri (sk*, skRender...) | 17 Ko |
| 24-mentapop-data.js | DONNÉES : bases de questions Mentapop (POPSRC) | 13 Ko |
| 25-mentapop.js | Jeu Mentapop (pop*) | 20 Ko |
| 26-mentawolf.js | Jeu Mentawolf / loup-garou (wf*) | 48 Ko |
| 27-puissance4.js | Puissance 4 (c4*) | 10 Ko |
| 28-sons-prefs-effets.js | Sons (SND), préférences (PREF), confetti, sfx, emotes | 13 Ko |
| 29-admin-presence.js | Admin, bannissements, présence, spectateur, annonces | 23 Ko |
| 30-vote.js | Jeu Mentachance / vote (vt*) | 11 Ko |
| 32-mentaguess.js | Jeu Mentaguess / Qui est-ce ? (gu*, GU_*) — chargé AVANT 31 | 22 Ko |
| 33-mentalogo.js | Jeu Mentalogo (ml*) : dessin de logos de mémoire noté par une IA (Gemini). SOLO, sans room. **Clé API à mettre dans `ML_KEY`** — chargé AVANT 31 | 15 Ko |
| 34-amis.js | Système d’amis (demandes, liste, statut en ligne, rejoindre/observer, chat privé). Ajoute lui-même le bouton « Amis » au menu en enveloppant `menu()` — chargé AVANT 31 | 22 Ko |
| 35-mentalife.js | Jeu MentaLife (life*) : simulateur de vie SOLO, sauvegarde `localStorage`. Contenu à modifier : `LIFE_EV` (événements), `LIFE_ACT` (activités), `LIFE_JOBS` (métiers), `LIFE_AS` (biens). Chargé AVANT 31 | 55 Ko |
| 36-undercover.js | Jeu Undercover (uc*) : 3 à 8 joueurs, 1 imposteur, mots de 8 s, vote suspect, débat en chat, élimination. Réglages par défaut dans l’objet `UC` en haut du fichier (durées, `help` = aide de l’imposteur : none/hint/near, `pool` = mots : all/easy/hard). L’hôte change l’aide et la difficulté dans la salle d’attente (stockés dans `ucc` de la room). Mots classiques dans `UCW`, mots difficiles dans `UCH`, format `[mot, mot voisin, indice]`. Chargé AVANT 31 | 24 Ko |
| 37-mentafruit.js | Jeu Mentafruit (fru*) : SOLO, fusion de fruits façon « pastèque ». Physique maison (cercles), fruits dessinés en SVG dans `FRU_FR`. Réglages en haut du fichier : `FRU_R` (rayons), `FRU_PTS` (points), `FRU_LINE` (ligne limite), `FRU_GRAV` (gravité). Record dans `localStorage` (`mfy_mentafruit`). Chargé AVANT 31 | 14 Ko |
| 38-mentapendu.js | Jeu Mentapendu (pdu*) : SOLO, pendu dessiné à la main (bonhomme SVG animé), 2 niveaux Normal / Difficile (la difficulté = les mots). Mots dans `PDU_RAW` (format `mot|indice`, accents OK, pas d’espace/tiret/œ), points par niveau dans `PDU_LV`, nombre d’erreurs dans `PDU_LIVES`. Records dans `localStorage` (`mfy_mentapendu`). Lancé par `penduMode()`. Chargé AVANT 31 | 15 Ko |
| 39-mentabutton.js | Jeu Mentabutton (mb*) : SOLO, **en paysage** (plein écran sur téléphone, sinon la scène est tournée de 90°). Un gros bouton avec un anneau de temps ; une consigne différente à chaque niveau, 3 vies, record dans `localStorage` (`mfy_mentabutton`). Réglages en haut du fichier : `MB_LIVES` (vies), `MB_PHRASES` (phrases du défi « un clic par mot »), `MB_TARGETS` (animaux/objets à repérer), `MB_TONES`, `MB_STROOP`. Un défi = une fonction dans `MB_F` (words, math, trap, rapid, flash, emoji, hold, animal, corners, colors, nums, stroop) ; leur niveau d’apparition et leur fréquence sont dans la table `T` de `mbMake()`. Lancé par `mbMode()`. Chargé AVANT 31 | 17 Ko |
| 40-whatbeats.js | Jeu What Beats What (wb*) : SOLO, « qu’est-ce qui bat la pierre ? ». Une IA Gemini (même `ML_KEY` / `ML_MODELS` que Mentalogo, donc 33-mentalogo.js doit rester chargé avant) juge si le mot proposé bat vraiment le mot affiché ; un mot déjà utilisé ou trop proche d’un autre est refusé sans perdre ; ça ne bat pas = perdu. Réglages en haut du fichier : `WB_START` (mot + emoji de départ), `WB_STRICT` (1 indulgent / 2 équilibré / 3 strict). Les verdicts de l’IA sont mémorisés (duels de départ `WB_SEED`, `localStorage` `mfy_wbcache`, et Firebase `wbCache` partagé entre tous les joueurs : règles à ajouter, voir plus bas). Record dans `localStorage` (`mfy_whatbeats`). Lancé par `wbMode()`. Chargé AVANT 31 | 9 Ko |
| 41-qrcode.js | Générateur de QR code en JS pur (`qrSvg(texte)`, `wfJoinUrl(code)`) + rejoindre une room via le lien `?room=CODE` (enveloppe `menu()` comme 34-amis.js). Chargé AVANT 31 | 6 Ko |
| 42-noel.js | THÈME NOËL : neige (canvas), guirlande lumineuse, collines. Pose la classe `body.noel-on` sur tous les écrans SAUF les jeux (`noelIsGame()` : room en cours ou racine d’un jeu solo listée dans `NOEL_GAME_SEL` — ajoute-y la classe racine d’un nouveau jeu). Réglage `PREF.noel` (Paramètres → Thème). Chargé AVANT 31 | 5 Ko |
| 45-mentaflag-data.js | DONNÉES : liste des pays de Mentaflag, une ligne par pays au format `code ISO / nom français / autres réponses acceptées (séparées par /) / niveau` séparés par des barres verticales (niveau 1 = facile, 2 = difficile). Ne l’envoie à l’IA que pour modifier la liste | 10 Ko |
| 46-mentaflag.js | Jeu Mentaflag (flg*) : devine le pays du drapeau, nom à écrire SANS FAUTE (accents, majuscules, tirets ignorés). **Solo** sans room (record `localStorage` `mfy_mentaflag`) ou **2–10 joueurs** en room (le plus rapide marque le plus de points ; nœuds Firebase `fl`, `flc`, `flcfg`). Drapeaux = images `flagcdn.com` (aucune clé API). Réglages : niveau facile/difficile, nombre de drapeaux, temps. On valide avec la touche Entrée (pas de bouton) et la réponse reste 1,5 s à l’écran (`REV_MS`). Tout est dans une fonction fermée ; fonctions publiques : `flagMode` (menu), `flgNew`, `flgRender`, `flgBind`, `flgLobbyHTML`, `flgLobBind` (appelées par 11-salles-room.js). Chargé AVANT 31 | 14 Ko |
| 47-feueau.js | Jeu Feu & Eau (fe*) : coopération 2 joueurs EN LIGNE (un feu, une eau). Niveaux dans le tableau `LEVELS` en haut du fichier (grille 25×14 : `#` mur, `~` eau, `L` lave, `G` acide, `F`/`W` portes, `1`/`2` départs, `a`–`d` plaques ; `gems`, `gates`). Chaque joueur simule son perso et publie sa position dans `rooms/CODE/fep/ID` ; l'état de la partie est dans `fe`. Publiques : `feNew`, `feRender`, `feBind` (appelées par 11-salles-room.js). Chargé AVANT 31 | 27 Ko |
| 31-init-demarrage.js | DÉMARRAGE de l’appli (doit rester LE DERNIER). Les notes de mise à jour ont été retirées (stubs vides conservés) | 1 Ko |

## Fichiers CSS (dossier css/)
| Fichier | Contenu principal | Taille |
|---|---|---|
| 01-base-boutons-lobby.css | Base, boutons, cartes, avatars, lobby, dashboard | 16 Ko |
| 02-chat-echecs-reglages.css | Chat, échecs, réglages, modales, Wordle | 15 Ko |
| 03-speed-bomb.css | Speed Typing, Bomb | 17 Ko |
| 04-spelling-lobby-mentaskri.css | Spelling Race, lobby, Mentaskri, Mentapop(début) | 21 Ko |
| 05-mentapop-snake-barricade.css | Mentapop, Snake, Barricade, horloge, échecs, Bomb | 23 Ko |
| 06-vote-admin-login.css | Vote, admin, login, Mentameme, mises à jour, spectateur | 23 Ko |
| 07-mentawolf.css | Mentawolf (loup-garou) | 18 Ko |
| 08-lobby-sections-divers.css | Sections lobby, pages, Mentameme, Bomb, divers | 18 Ko |
| 09-mentaskri-stu-theme-hw.css | Skins, Stu(Mentaphone), thème "hw", animations | 23 Ko |
| 10-modales-admin-spelling-ftw.css | Modales, admin, Mentaword, Spelling Race, Finish the Word | 23 Ko |
| 11-prefs-profil-skins.css | Préférences, profil, skins, quêtes | 26 Ko |
| 12-mentaguess.css | Mentaguess (plateau, cartes, questions, animations) | 8 Ko |
| 13-refonte.css | REFONTE : bannières à icône centrée, cartes, accueil, recherche, favoris, récents (chargé en dernier, surcharge le reste) | 12 Ko |
| 14-mentalogo.css | Mentalogo (couleur de carte `.g-mentalogo`, zone de dessin, palette, résultats) — chargé après 13 | 6 Ko |
| 15-amis.css | Amis (bouton, bandeau d’accueil, fenêtre, chat privé) — chargé après 14 | 6 Ko |
| 16-plateaux.css / 17-salle-attente.css | Plateaux de jeu / salle d’attente | — |
| 18-mentalife.css | MentaLife (DA propre : vert menthe + orange, tout sous `.lf`) — chargé après 17 | 15 Ko |
| 19-undercover.css | Undercover (tout sous `.uc`, couleur de carte `.g-undercover`) — chargé après 18 | 9 Ko |
| 20-mentafruit.css | Mentafruit (tout sous `.fru`, couleur de carte `.g-fruit`) — chargé après 19 | 5 Ko |
| 21-accueil.css | Accueil v4 « Le chalet » (tout sous `#app.mh` et `.mh-ov`) : menu latéral (compte, code, rooms publiques), bandeau + cadeau du jour, quêtes, cartes de jeux. Sur mobile : une seule colonne. Chargé après 20 — **pour changer les couleurs, modifie les variables `--mh-*` tout en haut** | 11 Ko |
| 27-noel.css | THÈME NOËL (tout sous `body.noel-on`) : couleurs globales, boutons dorés, bonnet sur le logo, neige sur les cartes, ruban du cadeau du jour, polices de fête. **Pour changer les couleurs : variables du premier bloc.** Chargé en dernier (après 26) | 7 Ko |
| 22-mentapendu.css | Mentapendu (tout sous `.pdu`, cahier à carreaux, polices Patrick Hand / Caveat Brush chargées dans `index.html`) + couleur de carte `.g-pendu` en bas du fichier — chargé après 21 | 12 Ko |
| 23-mentabutton.css | Mentabutton (tout sous `.mb`, tailles en unité `--u` posée par le JS, teinte du décor `--h`) + couleur de carte `.g-mentabutton` en haut du fichier — chargé après 22 | 11 Ko |
| 24-whatbeats.css | What Beats What (tout sous `.wbw`, fiche blanche, police Comic) + couleur de carte `.g-whatbeats` en haut du fichier — chargé après 23 | 5 Ko |
| 25-mentawolf-ecran.css | Mentawolf MODE GRAND ÉCRAN (`.wfs-*` lobby projeté, `.wfs` écran en partie, `.wfm-*` console du Maître du jeu) — chargé après 24 | 3 Ko |
| 30-mentaflag.css | Mentaflag (écran `.fl` / `.fl-solo`) + couleur de carte `.g-mentaflag` (rouge et vert du Maroc) + `.flg-ic` (drapeau-image utilisé comme icône du jeu : cartes, salle d’attente, rooms publiques) — chargé après 29 | 6 Ko |

## Règles Firebase à ajouter pour What Beats What (cache partagé)
Console Firebase → Realtime Database → Règles : ajoute ce bloc DANS `"rules": { ... }`, à côté des autres chemins (sans toucher au reste) :
```
"wbCache": {
  "$k": {
    ".read": true,
    ".write": "!data.exists()",
    ".validate": "newData.hasChildren(['b','c','e']) && (newData.child('b').val() == 0 || newData.child('b').val() == 1) && newData.child('c').isString() && newData.child('c').val().length <= 220"
  }
}
```
`!data.exists()` = un verdict déjà enregistré ne peut plus être écrasé. Sans ces règles, le jeu marche quand même (cache local seulement).

## Mentawolf : mode grand écran (classe)
Au lancement de Mentawolf, un choix « En ligne / Mode grand écran » s'affiche (`wfLaunchChoice` dans 26-mentawolf.js). En grand écran la room est créée avec `bs:{on:1,mj:"",day:secondes}` :
- **L'hôte = l'écran projeté** (`wfScr()`) : il ne joue pas, affiche QR + code, la liste des joueurs, et fait tourner l'horloge du jeu. Il n'a pas de rôle (`wfPlayerIds(r)` exclut l'hôte et le MJ).
- **Les téléphones = les joueurs** : ils scannent le QR (`?room=CODE`) et jouent normalement (rôle secret, actions, vote).
- **Maître du jeu (facultatif, `bs.mj`)** : désigné par l'hôte dans la salle d'attente. Il ne joue pas ; son téléphone affiche la console (`wfMjHTML`) : tous les rôles, l'étape de nuit en cours, boutons Passer l'étape / +30 s / Élection du maire / Éliminer un joueur (`wfDo.mj*`). **Avec un MJ, la partie est en mode manuel** (`W.man`) : aucun chrono, c'est le MJ qui avance chaque étape (bouton principal de la console, `wfMjNext`) : nuit, réveil de chaque rôle, aube, vote, verdict. L'élection du maire est aussi lancée par lui. Sans MJ, tout reste automatique.
- La durée du débat (1 à 10 min) se règle dans la salle d'attente (`bs.day`). La reconnexion d'un téléphone verrouillé est activée pour ces rooms (`wfRj` dans 11-salles-room.js).

| 26-bomb-refonte.css | La Bombe (tout sous `.bm`, plateau en cercle, bombe animée, classement) — chargé après 25 | 8 Ko |

## Mentaflag : règles Firebase et icône
- Le jeu en room utilise la valeur de jeu `mentaflag` et les nœuds `fl`, `flc` et `flcfg` dans `rooms/$code` : si tes règles listent les jeux et les nœuds autorisés (comme pour `vote` / `vt`), ajoute-les. Le mode solo n’a besoin d’aucune règle.
- L’icône du jeu est une image (`img` dans `GAMES.mentaflag`, fichier 01) affichée par `gIcon(clé)` (fichier 09) : ajoute `img:"https://…"` à n’importe quel jeu pour qu’il affiche une image au lieu de son emoji.

| 31-feueau.css | Feu & Eau (tout sous `.fe`, couleur de carte `.g-feueau`) — chargé après 30 | 4 Ko |

## Feu & Eau : règles Firebase
Le jeu utilise la valeur de jeu `feueau` et les nœuds `fe` (état de la partie) et `fep` (positions des joueurs, écrites ~15 fois/s) dans `rooms/$code`. Si tes règles listent les jeux et nœuds autorisés (comme pour `vote` / `vt`), ajoute-les. Dans 11-salles-room.js, `fep` est exclu de `roomSigOf` pour que les positions ne redessinent pas la page.
