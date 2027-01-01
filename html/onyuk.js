// ayarlar: bellekte tutulur, localStorage'a ve sayfanin IndexedDB deposuna yazilir (Chrome localStorage'i gecikmeli yazdigi icin). Anahtarlar onekle saklanir: diskten acilan oteki HTML programlarinin ayarlariyla karismaz. © 2026-2027 mozy70, GPL-3, ek kosullar 7(b), 7(c)
(function(w){"use strict";var P="mz70t.",L=null,M=new Map(),z=null,hz=false,i,k;try{L=w.localStorage;for(i=0;i<L.length;i++){k=L.key(i);if(k.indexOf(P)===0)M.set(k.slice(P.length),L.getItem(k))}}catch(e){L=null}
w.__idb=w.indexedDB;function kay(){z=null;if(hz&&w.MZW)w.MZW.FS.yaz("ayar.json",JSON.stringify(Array.from(M))).catch(function(){})}function degis(){if(!z)z=setTimeout(kay,150)}
w.__ls={getItem:function(k){return M.has(k)?M.get(k):null},setItem:function(k,v){v=String(v);if(M.get(k)===v)return;M.set(k,v);try{L&&L.setItem(P+k,v)}catch(e){}degis()},removeItem:function(k){if(!M["delete"](k))return;try{L&&L.removeItem(P+k)}catch(e){}degis()},
oku:async function(){try{var s=await w.MZW.FS.oku("ayar.json");if(s)JSON.parse(s).forEach(function(x){M.set(x[0],x[1])})}catch(e){console.warn(e)}hz=true;degis()}};
Object.defineProperty(w,"localStorage",{configurable:true,value:w.__ls})})(self);
