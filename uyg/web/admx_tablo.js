// ADMIXTURE PNG'sindeki oran tablosu (F22). yap.py iki parcayi program sayfasina koyar: pngBlob'un cizim bolumu ve sutun duzeni
//---
CW=Math.max(q.W,D.w);CH=q.H+D.h;o=Math.min(2,Math.sqrt(6e7/(CW*CH)),32000/CH,32000/CW);
  // bellek yetmezse canvas bos doner ya da hata verir: daha kucuk olcekle yeniden denenir
  for(i=0;i<5;i++,o/=1.5){try{b=await tabCiz(x,tb,D,im,q,CW,CH,o)}catch(e){b=null}if(b){if(o<1.99)log("PNG table: "+tb.body.length+" rows in "+D.c+" columns, scale "+o.toFixed(2));return b}}throw new Error("canvas")}
//---
// sutun sayisi: tek sutunda en cok 330 satir; grafik genisse bos kalan yere en az 50 satirlik sutunlar
function tabDuz(x,T){var n=T.body.length,N=shownRows(x).length,W=Math.max(840,S.rv.ids!==false&&N<=IDS_MAX?N*14:Math.min(N*6,3800))+74,c=Math.max(1,Math.ceil(n/330),Math.min(Math.floor((W-12)/(T.w+12)),Math.ceil(n/50))),r=Math.ceil(n/c);return{c:c,r:r,w:c*(T.w+12)+12,h:T.th+T.hh+r*T.rh+16}}
function tabCiz(x,T,D,im,q,CW,CH,o){var cv=document.createElement("canvas"),c,j;cv.width=Math.round(CW*o);cv.height=Math.round(CH*o);c=cv.getContext("2d");if(!c)return null;c.fillStyle="#ffffff";c.fillRect(0,0,cv.width,cv.height);c.scale(o,o);c.drawImage(im,0,0,q.W,q.H);for(j=0;j<D.c;j++)tabDraw(c,x,Object.assign({},T,{body:T.body.slice(j*D.r,(j+1)*D.r)}),12+j*(T.w+12),q.H,j>0);return new Promise(function(res){cv.toBlob(function(b){cv.width=cv.height=1;res(b)},"image/png")})}
