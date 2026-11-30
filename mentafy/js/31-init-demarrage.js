/* Mentafy — DÉMARRAGE de l’appli (doit rester LE DERNIER) */
/* Les notes de mise à jour ont été retirées : ces stubs évitent les erreurs si un autre fichier les appelle. */
const UPDATE_ID="",UPDATE_NOTES=[];function updShow(){}function updTry(){}
$("#app").innerHTML=`${logo}<p class="sub">Chargement\u2026</p>`,configured?auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{}).then(()=>{auth.onAuthStateChanged(u=>{if(LG_BUSY)return;if(!u||u.isAnonymous&&!hasPseudo(u))return accessOff(),WS=null,R&&(stopListening(),R=null),loginPage();setMe(u),initAccess(u)})}):loginPage("Firebase n'est pas configur\xE9.");
