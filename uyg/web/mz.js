// mozy70 qpAdm and Academic Tools - kopru: sayfalar <-> hesap hizmeti (yerel motorlar). GPL-3, ek kosullar 7(b), 7(c). © 2026 mozy70
(function(root){"use strict";
var MZ={android:typeof root.MzAndroid!=="undefined",n:0,bek:{},isci:{},wn:0,no:{},kayit:{},donem:null,olay:{},aktif:{},kitler:[]};root.MZ=MZ;
function yolla(o){var s=JSON.stringify(o);if(MZ.android)root.MzAndroid.gonder(s);else fetch("/_gonder",{method:"POST",body:s}).catch(function(){})}
MZ.on=function(ev,f){(MZ.olay[ev]=MZ.olay[ev]||[]).push(f)};MZ.ver=function(ev,d){(MZ.olay[ev]||[]).slice().forEach(function(f){try{f(d)}catch(e){console.error(e)}})};
// h: "ui" (secici, kaydetme) | "h" (hesap hizmeti: dosya, kit kutuphanesi)
MZ.iste=function(h,op,p){var n=++MZ.n;return new Promise(function(res,rej){MZ.bek[n]={res:res,rej:rej,h:h};yolla(Object.assign({h:h,op:op,n:n},p||{}))})};
// "@NaN", "@Inf", "@-Inf" -> sayi
function coz(s){return s.indexOf('"@')<0?JSON.parse(s):JSON.parse(s,function(k,v){return v==="@NaN"?NaN:(v==="@Inf"?Infinity:(v==="@-Inf"?-Infinity:v))})}
// hesap hizmeti yeniden basladi: bekleyen istekler ve kosular hatayla kapatilir (eski dosya numaralari gecersizdir)
function koptu(){var m=root.T?root.T("hizmet_yeni"):"the computation service was restarted",k,w,L,i;for(k in MZ.bek)if(MZ.bek[k].h==="h"){w=MZ.bek[k];delete MZ.bek[k];w.rej(new Error(m))}MZ.aktif={};for(k in MZ.isci){w=MZ.isci[k];L=Object.keys(w.ck);w.ck={};for(i=0;i<L.length;i++)if(!w.bitti&&w.onmessage)try{w.onmessage({data:{t:"err",id:+L[i],msg:m}})}catch(e){console.error(e)}}MZ.ver("is")}
function geldi(o){var p;if(o.ev){if(o.ev==="donem"){if(MZ.donem!==null&&MZ.donem!==o.d){MZ.donem=o.d;MZ.no={};MZ.kayit={};koptu();MZ.ver("yenidonem",o)}MZ.donem=o.d}MZ.ver(o.ev,o);return}
  if(o.n){p=MZ.bek[o.n];if(p){delete MZ.bek[o.n];if(o.ok)p.res(o.r);else p.rej(new Error(o.err||"?"))}return}
  if(o.e){p=MZ.isci[o.w];if(o.m&&(o.m.t==="res"||o.m.t==="err"))biten(o.w,o.m.id);if(o.m&&o.m.t==="prog")MZ.ver("ilerleme",{e:o.e,w:o.w,m:o.m});if(p&&!p.bitti&&p.onmessage){var t=MZ.TIP&&MZ.TIP[o.e];if(t)tipler(o.m,t,p.ck[o.m.id]);if(o.m.t==="res"||o.m.t==="err")delete p.ck[o.m.id];p.onmessage({data:o.m})}}}
// JS motorunun donus turleri (Float64Array vb.) alan yoluna gore geri kurulur
function tipler(m,T,ck){var y=m.t+(m.t==="res"?":"+(m.cmd||ck||""):"");(function g(x,yol){var k,i,c;if(!x||typeof x!=="object")return x;if(Array.isArray(x)){c=T[yol];if(c)return new root[c](x);if(x.length&&typeof x[0]==="object")for(i=0;i<x.length;i++)x[i]=g(x[i],yol+"[]");return x}for(k in x)if(x[k]&&typeof x[k]==="object")x[k]=g(x[k],yol+"."+(/^[0-9]+$/.test(k)?"*":k));return x})(m,y)}
MZ.geldi=geldi;
var cek=false,yine=false;MZ["var"]=function(){if(cek){yine=true;return}cek=true;(function dong(){yine=false;fetch("/_al",{cache:"no-store"}).then(function(r){return r.text()}).then(function(s){var i,L;if(s){L=s.split("\n");for(i=0;i<L.length;i++)if(L[i]){var o=null;try{o=coz(L[i])}catch(e){console.error("ileti cozulemedi: "+e.message+" "+L[i].slice(0,200))}if(o)try{geldi(o)}catch(e){console.error(e)}}}if(s||yine||!MZ.android)dong();else cek=false}).catch(function(){cek=false;if(!MZ.android)setTimeout(MZ["var"],500)})})()};
// ---------------------------------------------------------------- dosyalar: hizmetteki kayit numarasi (dort motorda ortak)
MZ.dosyaNo=function(u,mod,ad){var k=(mod||"r")+"|"+u;if(!MZ.no[k])MZ.no[k]=MZ.iste("h","dosya",{u:u,mod:mod||"r",ad:ad||""}).then(function(r){return r.no},function(e){delete MZ.no[k];throw e});return MZ.no[k]};
MZ.birak=function(u,mod){var k=(mod||"r")+"|"+u,p=MZ.no[k];if(!p)return Promise.resolve();delete MZ.no[k];return p.then(function(n){return MZ.iste("h","birak",{no:n})},function(){})};
function b64(ab){return new Promise(function(res){var f=new FileReader();f.onload=function(){var s=String(f.result);res(s.slice(s.indexOf(",")+1))};f.readAsDataURL(new Blob([ab]))})}
MZ.gecici=async function(blob,ad){var B=3*262144,o,y=null,n=0;for(o=0;o===0||o<blob.size;o+=B){y=await MZ.iste("h","parca",{ad:ad||"dosya",y:y,b:await b64(blob.slice(o,o+B))});n++}return y};
var dosyaTur=function(v){var s=Object.prototype.toString.call(v);return s==="[object File]"||s==="[object Blob]"};
// iletideki dosyalar kayit numarasina, tipli diziler duz diziye cevrilir
async function cevir(x){var o,k,i;if(x===null||x===undefined)return null;if(typeof x==="number")return x===x&&isFinite(x)?x:(x!==x?"@NaN":(x>0?"@Inf":"@-Inf"));if(typeof x!=="object")return x;if(x._u)return MZ.dosyaNo(x._u,"r",x.name);if(dosyaTur(x)){if(!x._no)x._no=MZ.gecici(x,x.name).then(function(u){return MZ.dosyaNo(u,"r",x.name)});return x._no}if(ArrayBuffer.isView(x))return Array.from(x,function(z){return z!==z?"@NaN":z});if(Array.isArray(x)){if(!x.length||typeof x[0]==="string")return x;o=new Array(x.length);for(i=0;i<x.length;i++)o[i]=typeof x[i]==="number"&&isFinite(x[i])?x[i]:await cevir(x[i]);return o}i=Object.prototype.toString.call(x);if(i==="[object Set]"||i==="[object Map]")return Array.from(x);o={};for(k in x)o[k]=await cevir(x[k]);return o}
// secili kitler: panel dosyalarina eklenen bireyler
MZ.kitPop=function(id,pop){return pop};
// tek: birey basina tek etiket isteyen motorlar (DATES, ADMIXTURE) sanal etiketi dosyadan alir
MZ.kitEk=async function(tek){var o=[],i,k;for(i=0;i<MZ.kitler.length;i++){k=MZ.kitler[i];if(k.on&&k.hazir)o.push({f:await MZ.dosyaNo(k.dosya),id:k.iid,sex:k.sex===1?"M":(k.sex===2?"F":"U"),pop:tek?MZ.kitPop(k.iid,k.pop):k.pop})}return o};
// ---------------------------------------------------------------- isci: HTML surumundeki Worker'in yerine gecer
var HAFIF={ping:1,labels:1,check:1,panel:1,files:1,file:1,keep:1,drop:1,snpcmp:1,snps:1,counts:1,"export":1};
function biten(w,id){var k=w+"/"+id;if(MZ.aktif[k]){delete MZ.aktif[k];MZ.ver("is")}}
MZ.Isci=function(motor){this.e=motor;this.w=++MZ.wn;this.zin=Promise.resolve();this.bitti=false;this.ck={};this.onmessage=null;this.onerror=null;MZ.isci[this.w]=this};
MZ.Isci.prototype.postMessage=function(m){var s=this;s.ck[m.id]=m.cmd;if(YARD[s.e]&&YARD[s.e].c[m.cmd]){delete s.ck[m.id];yardimci(s,m);return}if(!HAFIF[m.cmd]){MZ.aktif[s.w+"/"+m.id]={e:s.e,w:s.w,id:m.id,cmd:m.cmd,t:Date.now()};MZ.ver("is")}s.zin=s.zin.then(async function(){if(s.bitti||!(m.id in s.ck))return;var d0=MZ.donem,j=await cevir(m);if(j.files&&j.files.geno!==undefined&&j.files.kits===undefined)j.files.kits=await MZ.kitEk(s.e==="dates"||s.e==="admx");if(s.bitti)return;if(d0!==MZ.donem)throw new Error(root.T?root.T("hizmet_yeni"):"service restarted");yolla({h:"m",e:s.e,w:s.w,agir:!HAFIF[m.cmd],d:MZ.donem||0,j:j})}).catch(function(e){biten(s.w,m.id);delete s.ck[m.id];if(!s.bitti&&s.onmessage)s.onmessage({data:{t:"err",id:m.id,msg:String(e&&e.message||e)}})})};
MZ.Isci.prototype.terminate=function(){var k,s=this;if(s.bitti)return;s.bitti=true;delete MZ.isci[s.w];for(k in MZ.aktif)if(MZ.aktif[k].w===s.w)delete MZ.aktif[k];yolla({h:"iptal",e:s.e,w:s.w});MZ.ver("is")};
// cagri kolayligi: komut -> Promise; ilerle(m) ara iletiler
MZ.motor=function(e){var w=null,p={},n=0;function kur(){w=new MZ.Isci(e);w.onmessage=function(ev){var m=ev.data,q=p[m.id];if(!q)return;if(m.t!=="res"&&m.t!=="err"){if(q.il)q.il(m);return}delete p[m.id];if(m.t==="res")q.res(m.r);else q.rej(new Error(m.msg))}}var c=function(cmd,o,il){if(!w)kur();var id=++n;return new Promise(function(res,rej){p[id]={res:res,rej:rej,il:il||null};w.postMessage(Object.assign({cmd:cmd,id:id},o||{}))})};c.iptal=function(){var q=p,k;p={};if(w)w.terminate();w=null;for(k in q)q[k].rej(new Error("cancelled"))};return c};
// ---------------------------------------------------------------- disa aktarma komutlari (zip / xlsx yazici): sayfanin ozgun isci betigi gercek Worker'da
var YARD={dates:{c:{"export":1,bexport:1},w:null},admx:{c:{xlsx:1,zip:1},w:null}};
MZ.yardimciBetik=function(e,b){YARD[e].b=b};
async function yardimci(s,m){var Y=YARD[s.e],u,k,i,q,l,F,j;try{if(!Y.w){u=URL.createObjectURL(new Blob([Y.b,"\nvar __o=self.onmessage;self.onmessage=function(e){if(e.data.__F)FILES=e.data.__F;if(e.data.__B)BFILES=e.data.__B;return __o(e)};"],{type:"text/javascript"}));Y.w=new Worker(u);Y.p={};Y.w.onmessage=function(e){var x=e.data,z=Y.p[x.id];if(!z)return;if(x.t==="res"||x.t==="err")delete Y.p[x.id];if(!z.s.bitti&&z.s.onmessage)z.s.onmessage({data:Object.assign({},x,{id:z.id})})};Y.n=0;Y.m=MZ.motor(s.e)}
    m=Object.assign({},m);var al=MZ.datesDosya;
    if(s.e==="dates"&&m.original){if(m.cmd==="export"&&m.fid){try{m.__F=await al(m.fid)}catch(e){m.__F=null}}else if(m.items){m.__B={};for(i=0;i<m.items.length;i++)try{m.__B[m.items[i].fid]=await al(m.items[i].fid)}catch(e){}}}
    i=++Y.n;Y.p[i]={s:s,id:m.id};m.id=i;Y.w.postMessage(m)}catch(e){if(!s.bitti&&s.onmessage)s.onmessage({data:{t:"err",id:m.id,msg:String(e&&e.message||e)}})}}
// DATES'in ozgun bicimli dosyalari: once motorun belleginden, orada yoksa kosu kaydindan
var DM=null,DK={};MZ.datesKayit=function(fid,f){DK[fid]=f};MZ.datesDosya=async function(fid){var l,F={fid:fid,names:[],files:{},bytes:0,skipped:0},i,x;if(!DM)DM=MZ.motor("dates");try{l=await DM("files",{fid:fid})}catch(e){if(!DK[fid])throw e;x=await DK[fid]();if(!x)throw e;return JSON.parse(x)}for(i=0;i<l.length;i++){x=await DM("file",{fid:fid,i:i});F.names.push(l[i].name);F.files[l[i].name]=x;F.bytes+=x.length}return F};
// ---------------------------------------------------------------- kaydetme: Indirilenler / mozy70 Tools
async function parcala(blob,ad){var B=3*262144,o,y=null;for(o=0;o===0||o<blob.size;o+=B)y=await MZ.iste("ui","kaydetParca",{ad:ad,y:y,b:await b64(blob.slice(o,o+B))});return y}
MZ.kaydet=async function(blob,ad){var r=await MZ.iste("ui","kaydet",{ad:ad,y:await parcala(blob,ad),mime:blob.type||"application/octet-stream"});MZ.ver("kaydedildi",r);return r};
// panoya resim ve paylasim: Android tarafi yapar (WebView panosu resim almaz)
MZ.panoya=async function(blob,ad){try{await MZ.iste("ui","pano",{ad:ad,y:await parcala(blob,ad)})}catch(e){throw new Error(e.message==="pano_dog"?root.MZK.t("pano_dog"):e.message)}MZ.ver("panoda",ad)};MZ.paylas=async function(blob,ad){await MZ.iste("ui","paylas",{ad:ad,y:await parcala(blob,ad)})};MZ.panoMetin=function(m){return MZ.iste("ui","panoMetin",{m:m})};MZ.panoOku=function(){return MZ.iste("ui","panoOku")};
// ---------------------------------------------------------------- hizmet dosyalari (kit kutuphanesi, ayarlar)
var PB=1<<20;async function fsYazP(y,m){var o=0,s=0,e;do{e=Math.min(m.length,o+PB);if(e<m.length&&(m.charCodeAt(e-1)&0xFC00)===0xD800)e++;await MZ.iste("h","fsYaz",{y:y,m:m.slice(o,e),s:s++,son:e>=m.length});o=e}while(o<m.length);return true}
async function fsOkuP(y){var L=[],s=0,r;for(;;){r=await MZ.iste("h","fsOku",{y:y,s:s++,uz:PB});if(r===undefined||r===null)return s===1?null:L.join("");L.push(r);if(r.length<PB)return L.join("")}}
MZ.fs={yaz:function(y,m){return m.length>PB?fsYazP(y,m):MZ.iste("h","fsYaz",{y:y,m:m})},oku:function(y){return/\.gz$/.test(y)?fsOkuP(y):MZ.iste("h","fsOku",{y:y}).then(function(r){return r===undefined||r===null?null:r})},liste:function(y){return MZ.iste("h","fsListe",{y:y})},sil:function(y){return MZ.iste("h","fsSil",{y:y})}};
// sayfalardaki baglantiyla indirme (or. Plotly'nin kamera dugmesi): WebView blob indirmez, kaydetme koprusunden gecer
MZ.baglanti=function(w){var P=w.HTMLAnchorElement.prototype,k=P.click;P.click=function(){var h=this.href||"",ad=this.download;if(ad&&/^(blob|data):/.test(h)){w.fetch(h).then(function(r){return r.blob()}).then(function(b){return MZ.kaydet(b,ad)}).catch(function(e){console.error(e)});return}return k.call(this)}};
yolla({h:"h",op:"merhaba",n:++MZ.n});MZ.bek[MZ.n]={res:function(){},rej:function(){},h:"h"};
if(!MZ.android)setTimeout(MZ["var"],0);else root.addEventListener("load",function(){MZ["var"]()});
})(typeof self!=="undefined"?self:this);
