/* Mentafy — QR code (JS pur, aucune dépendance) + rejoindre une room via ?room=CODE
   - qrSvg(texte) : renvoie un <svg> noir sur blanc (niveau de correction M, versions 1 à 10 = jusqu'à ~200 caractères).
   - Quand quelqu'un ouvre le site via un QR (?room=abcde), il rejoint automatiquement la room une fois connecté.
   Chargé AVANT 31-init-demarrage.js. */
(function(){
"use strict";
var ECCW={L:[0,7,10,15,20,26,18,20,24,30,18],M:[0,10,16,26,18,24,16,18,22,22,26]};
var NBLK={L:[0,1,1,1,1,1,2,2,2,2,4],M:[0,1,1,1,2,2,4,4,4,5,5]};
var FMT={L:1,M:0};

function gfMul(x,y){var z=0;for(var i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z}
function rsDiv(deg){var r=[],i,j,root=1;for(i=0;i<deg;i++)r.push(0);r[deg-1]=1;
  for(i=0;i<deg;i++){for(j=0;j<deg;j++){r[j]=gfMul(r[j],root);if(j+1<deg)r[j]^=r[j+1]}root=gfMul(root,2)}return r}
function rsRem(data,div){var r=div.map(function(){return 0});
  data.forEach(function(b){var f=b^r.shift();r.push(0);div.forEach(function(c,i){r[i]^=gfMul(c,f)})});return r}

function rawModules(v){var r=(16*v+128)*v+64;if(v>=2){var n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r}
function alignPos(v){if(v===1)return[];var n=Math.floor(v/7)+2,size=v*4+17,step=Math.ceil((v*4+4)/(n*2-2))*2,res=[6];
  for(var p=size-7;res.length<n;p-=step)res.splice(1,0,p);return res}
function dataCap(v,lv){return Math.floor(rawModules(v)/8)-ECCW[lv][v]*NBLK[lv][v]}

function utf8(s){var o=[],e=unescape(encodeURIComponent(s));for(var i=0;i<e.length;i++)o.push(e.charCodeAt(i));return o}

function build(text,lv){
  var bytes=utf8(text),v,i;
  for(v=1;v<=10;v++){var need=4+(v<=9?8:16)+bytes.length*8;if(need<=dataCap(v,lv)*8)break}
  if(v>10)return null;
  var bits=[];function put(val,len){for(var k=len-1;k>=0;k--)bits.push((val>>>k)&1)}
  put(4,4);put(bytes.length,v<=9?8:16);bytes.forEach(function(b){put(b,8)});
  var capBits=dataCap(v,lv)*8;
  put(0,Math.min(4,capBits-bits.length));
  while(bits.length%8)bits.push(0);
  var data=[];for(i=0;i<bits.length;i+=8){var x=0;for(var k=0;k<8;k++)x=(x<<1)|bits[i+k];data.push(x)}
  for(var pad=0xEC;data.length<dataCap(v,lv);pad^=0xEC^0x11)data.push(pad);

  var nb=NBLK[lv][v],eccLen=ECCW[lv][v],raw=Math.floor(rawModules(v)/8),nShort=nb-raw%nb,shortLen=Math.floor(raw/nb),div=rsDiv(eccLen),blocks=[],kk=0;
  for(i=0;i<nb;i++){var dat=data.slice(kk,kk+shortLen-eccLen+(i<nShort?0:1));kk+=dat.length;var ecc=rsRem(dat,div);if(i<nShort)dat.push(0);blocks.push(dat.concat(ecc))}
  var all=[];for(i=0;i<blocks[0].length;i++)blocks.forEach(function(b,j){if(i!==shortLen-eccLen||j>=nShort)all.push(b[i])});

  var size=v*4+17,m=[],fn=[],y,x;
  for(y=0;y<size;y++){m.push(new Array(size).fill(false));fn.push(new Array(size).fill(false))}
  function set(px,py,dark){if(px>=0&&px<size&&py>=0&&py<size){m[py][px]=!!dark;fn[py][px]=true}}
  for(i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
  [[3,3],[size-4,3],[3,size-4]].forEach(function(c){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy));set(c[0]+dx,c[1]+dy,d!==2&&d!==4)}});
  var ap=alignPos(v),na=ap.length;
  for(i=0;i<na;i++)for(var j=0;j<na;j++){if(i===0&&j===0||i===0&&j===na-1||i===na-1&&j===0)continue;
    for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)set(ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
  function fmtBits(mask){var d=(FMT[lv]<<3)|mask,r=d,q;for(q=0;q<10;q++)r=(r<<1)^((r>>>9)*0x537);var b=((d<<10)|r)^0x5412;
    function g(n){return((b>>>n)&1)!==0}
    for(q=0;q<=5;q++)set(8,q,g(q));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(q=9;q<15;q++)set(14-q,8,g(q));
    for(q=0;q<8;q++)set(size-1-q,8,g(q));for(q=8;q<15;q++)set(8,size-15+q,g(q));set(8,size-8,true)}
  fmtBits(0);
  if(v>=7){var r=v,q2;for(q2=0;q2<12;q2++)r=(r<<1)^((r>>>11)*0x1F25);var vb=(v<<12)|r;
    for(q2=0;q2<18;q2++){var bt=((vb>>>q2)&1)!==0,a=size-11+q2%3,b2=Math.floor(q2/3);set(a,b2,bt);set(b2,a,bt)}}
  var idx=0;
  for(var right=size-1;right>=1;right-=2){if(right===6)right=5;
    for(var vert=0;vert<size;vert++)for(var jj=0;jj<2;jj++){var xx=right-jj,up=((right+1)&2)===0,yy=up?size-1-vert:vert;
      if(!fn[yy][xx]&&idx<all.length*8){m[yy][xx]=((all[idx>>>3]>>>(7-(idx&7)))&1)!==0;idx++}}}
  function maskFn(k,px,py){switch(k){case 0:return(px+py)%2===0;case 1:return py%2===0;case 2:return px%3===0;case 3:return(px+py)%3===0;
    case 4:return(Math.floor(px/3)+Math.floor(py/2))%2===0;case 5:return px*py%2+px*py%3===0;case 6:return(px*py%2+px*py%3)%2===0;default:return((px+py)%2+px*py%3)%2===0}}
  function applyMask(k){for(var py=0;py<size;py++)for(var px=0;px<size;px++)if(!fn[py][px]&&maskFn(k,px,py))m[py][px]=!m[py][px]}
  function penalty(){var p=0,py,px,run,k,dark=0;
    function line(get){var s="",l,prev=null,rr=0;for(l=0;l<size;l++){var c=get(l);s+=c?"1":"0";if(c===prev){rr++;if(rr===5)p+=3;else if(rr>5)p++}else{prev=c;rr=1}}
      var a=s.indexOf("10111010000"),b2;while(a>=0){p+=40;a=s.indexOf("10111010000",a+1)}
      b2=s.indexOf("00001011101");while(b2>=0){p+=40;b2=s.indexOf("00001011101",b2+1)}}
    for(py=0;py<size;py++)line(function(l){return m[py][l]});
    for(px=0;px<size;px++)line(function(l){return m[l][px]});
    for(py=0;py<size-1;py++)for(px=0;px<size-1;px++){var c=m[py][px];if(c===m[py][px+1]&&c===m[py+1][px]&&c===m[py+1][px+1])p+=3}
    for(py=0;py<size;py++)for(px=0;px<size;px++)if(m[py][px])dark++;
    p+=(Math.ceil(Math.abs(dark*20-size*size*10)/(size*size))-1)*10;return p}
  var best=0,bestP=1/0;
  for(var mk=0;mk<8;mk++){applyMask(mk);fmtBits(mk);var pp=penalty();if(pp<bestP){bestP=pp;best=mk}applyMask(mk)}
  applyMask(best);fmtBits(best);
  return m}

/* Matrice de modules (true = noir) ou null si le texte est trop long. */
window.qrMatrix=function(text){return build(String(text),"M")||build(String(text),"L")};

/* Renvoie le SVG (noir sur blanc, marge de 4 modules). */
window.qrSvg=function(text,label){
  var m=window.qrMatrix(text);if(!m)return"";
  var n=m.length,B=4,d="",y,x;
  for(y=0;y<n;y++){x=0;while(x<n){if(m[y][x]){var s=x;while(x<n&&m[y][x])x++;d+="M"+(s+B)+" "+(y+B)+"h"+(x-s)+"v1h-"+(x-s)+"z"}else x++}}
  var t=n+B*2;
  return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+t+" "+t+'" shape-rendering="crispEdges" role="img" aria-label="'+(label||"QR code")+'"><rect width="'+t+'" height="'+t+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'};

/* URL à encoder dans le QR d'une room */
window.wfJoinUrl=function(c){return location.href.split("#")[0].split("?")[0]+"?room="+encodeURIComponent(c)};

/* ===== Rejoindre automatiquement via ?room=CODE (lien du QR) =====
   On mémorise le code, puis on surveille l'appli : dès que la personne est connectée (pseudo chargé),
   qu'elle n'est dans aucune room et qu'aucune connexion n'est en cours, on rejoint la room. */
var pend=null,KEY="mfy_qrroom",ok2=0,tries=0,t0=Date.now();
try{
  var q=new URLSearchParams(location.search).get("room");
  if(q&&/^[a-z0-9]{4,8}$/i.test(q)){pend=q.toLowerCase();sessionStorage.setItem(KEY,pend)}
  else{var s0=sessionStorage.getItem(KEY);if(s0&&/^[a-z0-9]{4,8}$/.test(s0))pend=s0}
}catch(e){}
function done(){pend=null;try{sessionStorage.removeItem(KEY);history.replaceState(null,"",location.pathname)}catch(e){}}
function ready(){
  try{
    return typeof me==="object"&&me&&!!me.name&&typeof configured!=="undefined"&&!!configured&&typeof db!=="undefined"&&!!db
      &&typeof R!=="undefined"&&!R&&!(typeof roomH!=="undefined"&&roomH)&&!(typeof joining!=="undefined"&&joining)&&typeof joinRoom==="function"
  }catch(e){return false}}
function poll(){
  if(!pend)return;
  if(Date.now()-t0>300000)return done();           /* on abandonne après 5 min */
  if(typeof R!=="undefined"&&R){return done()}      /* déjà dans une room */
  if(ready()){ok2++}else ok2=0;
  if(ok2>=2){                                       /* prêt 2 fois de suite (menu bien affiché) */
    ok2=0;tries++;
    if(!document.querySelector("#err")){var e=document.createElement("div");e.id="err";e.style.display="none";document.body.appendChild(e)}
    try{if(typeof flash==="function")flash("Connexion \u00E0 la room "+pend.toUpperCase()+"\u2026")}catch(e2){}
    var c=pend;
    try{joinRoom(c)}catch(e3){}
    setTimeout(function(){                          /* succès = on est dans une room ; sinon on réessaie (3 fois max) */
      if(typeof R!=="undefined"&&R||tries>=3)done();
    },4000);
  }
  setTimeout(poll,400)}
if(pend)setTimeout(poll,600);
})();
