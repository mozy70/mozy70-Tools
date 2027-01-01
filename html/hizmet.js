// mozy70 qpAdm and Academic Tools - HTML surumunun hizmeti: Android hizmetinin (dosyalar, kitler, kayitlar, motor sirasi, pano, kaydetme) tarayici karsiligi. © 2026-2027 mozy70, GPL-3, ek kosullar 7(b), 7(c)
(function(root){"use strict";
var IDB=root.__idb||root.indexedDB,DEPO=null,UR=new Map(),DOS=[],NU=0,MOT={},LOG=[],W={};root.MZW=W;
W.seciciVar=typeof root.showOpenFilePicker==="function";W.yazar=typeof root.showDirectoryPicker==="function"&&typeof WebAssembly.Suspending==="function";
function kimlik(){return Date.now().toString(36)+"_"+(++NU).toString(36)+Math.floor(Math.random()*1296).toString(36)}
function kayit(m){LOG.push(new Date().toISOString().slice(0,19)+" "+String(m).slice(0,600));if(LOG.length>400)LOG.shift();try{localStorage.setItem("mz_kayit",JSON.stringify(LOG.slice(-200)))}catch(e){}}W.kayit=kayit;
try{LOG=JSON.parse(localStorage.getItem("mz_kayit")||"[]")}catch(e){}
root.addEventListener("error",function(e){kayit("sayfa: "+(e.message||e)+" ("+String(e.filename||"").slice(-40)+":"+e.lineno+")")});root.addEventListener("unhandledrejection",function(e){kayit("soz: "+(e.reason&&(e.reason.stack||e.reason.message)||e.reason))});
// ---------------------------------------------------------------- saklama (IndexedDB): fs = yol -> metin / Blob, boy = yol -> bayt, tut = adres -> dosya ya da klasor tutamaci
function depo(){if(!DEPO)DEPO=new Promise(function(res,rej){var q=IDB.open("mozy70_tools_html",1);q.onupgradeneeded=function(){["fs","boy","tut"].forEach(function(a){q.result.createObjectStore(a)})};q.onsuccess=function(){q.result.onversionchange=function(){q.result.close();DEPO=null};res(q.result)};q.onerror=function(){DEPO=null;rej(new Error("depo|"+(q.error&&q.error.message||"?")))};q.onblocked=function(){rej(new Error("depo|blocked"))}});return DEPO}
function ist(ad,kip,f){return depo().then(function(d){return new Promise(function(res,rej){var t=d.transaction(ad,kip),r;t.oncomplete=function(){res(r&&r.result)};t.onerror=t.onabort=function(){rej(new Error("depo|"+(t.error&&(t.error.name==="QuotaExceededError"?"quota":t.error.message)||"?")))};r=f(t)})})}
function yolu(y){if(!y||y[0]==="/"||y.indexOf("..")>=0)throw new Error("path");return y}
async function gz(b){return new Response(new Blob([b]).stream().pipeThrough(new CompressionStream("gzip"))).blob()}
async function gzAc(b,tur){return new Response(b.stream().pipeThrough(new DecompressionStream(tur||"gzip"))).blob()}
var FS={yaz:async function(y,m){yolu(y);var v=m,n;if(/\.gz$/.test(y)&&typeof m==="string")v=await gz(m);n=typeof v==="string"?new Blob([v]).size:v.size;await ist(["fs","boy"],"readwrite",function(t){t.objectStore("fs").put(v,y);t.objectStore("boy").put(n,y)});return true},
al:function(y){return ist(["fs"],"readonly",function(t){return t.objectStore("fs").get(yolu(y))})},
oku:async function(y){var v=await FS.al(y);if(v===undefined||v===null)return null;if(typeof v==="string")return v;return(/\.gz$/.test(y)?await gzAc(v):v).text()},
liste:async function(y){var k=yolu(y)+"/",a=IDBKeyRange.bound(k,k+"\uffff"),A,B,m=new Map(),d=await depo();await new Promise(function(res,rej){var t=d.transaction("boy","readonly"),s=t.objectStore("boy"),p=s.getAllKeys(a),q=s.getAll(a);t.oncomplete=function(){A=p.result;B=q.result;res()};t.onerror=function(){rej(new Error("depo|"+t.error))}});A.forEach(function(x,i){var s=x.slice(k.length),j=s.indexOf("/");if(j>=0)s=s.slice(0,j);m.set(s,(m.get(s)||0)+B[i])});return Array.from(m,function(z){return{ad:z[0],boy:z[1]}})},
sil:async function(y){var k=yolu(y)+"/",a=IDBKeyRange.bound(k,k+"\uffff");await ist(["fs","boy"],"readwrite",function(t){["fs","boy"].forEach(function(s){t.objectStore(s).delete(y);t.objectStore(s).delete(a)})});return true}};W.FS=FS;
// ---------------------------------------------------------------- dosya adresleri. f: tutamacli dosya (sonraki acilista yeniden izin istenir), b: yalniz bu oturum, k: klasor, yol: sayfanin kendi deposu
function ekleU(r){r.u=(r.h?(r.kl?"k:":"f:"):"b:")+kimlik();UR.set(r.u,r);return r}
async function sakla(L){if(!L.length)return;try{await ist(["tut"],"readwrite",function(t){var s=t.objectStore("tut");L.forEach(function(r){if(r.h)s.put({h:r.h,d:r.d||null,ad:r.ad,t:Date.now()},r.u)})})}catch(e){kayit("tutamac saklanamadi: "+e.message)}}
async function kayitU(u){var r=UR.get(u),v;if(r)return r;if(/^[fk]:/.test(u)){try{v=await ist(["tut"],"readonly",function(t){return t.objectStore("tut").get(u)})}catch(e){v=null}if(v&&v.h){r={u:u,h:v.h,d:v.d,ad:v.ad,kl:u[0]==="k"};UR.set(u,r);return r}}return null}
async function izinli(r,kip,iste){var h=r.d||r.h,o={mode:kip||"read"},s;if(!h||!h.queryPermission)return true;s=await h.queryPermission(o);if(s!=="granted"&&iste)try{s=await h.requestPermission(o)}catch(e){kayit("izin: "+e.message);s="prompt"}return s==="granted"}
async function dosyaU(u){var r=await kayitU(u),f;if(!r)throw new Error("dosya_yeniden");if(r.f)return r.f;if(!await izinli(r))throw new Error("dosya_izin");try{f=await r.h.getFile()}catch(e){throw new Error("dosya_yok|"+r.ad)}r.ad=f.name;return f}
async function bilgi(u){var f=await dosyaU(u);return{u:u,ad:f.name,boy:f.size,tarih:f.lastModified||0}}
// panel dosyalarinin izni: "tamam" | "izin" (kullanicidan istenmeli) | "yok" (yeniden secilmeli)
W.izin=async function(s,iste){var k=["geno","snp","ind"],i,r,d="tamam";for(i=0;i<3;i++){r=await kayitU(s.files[k[i]]._u);if(!r)return"yok";if(!await izinli(r,"read",iste)){if(iste)return"izin";d="izin"}}for(i=0;i<3;i++)if(d==="tamam")try{await dosyaU(s.files[k[i]]._u)}catch(e){return"yok"}return d};
function girdi(klasor,cok){return new Promise(function(res){var i=document.createElement("input");i.type="file";i.multiple=!!cok||!!klasor;if(klasor)i.webkitdirectory=true;i.style.display="none";document.body.appendChild(i);i.addEventListener("change",function(){var L=Array.from(i.files);i.remove();res(L)});i.addEventListener("cancel",function(){i.remove();res([])});i.click()})}
var SETU=/\.(geno|snp|ind|anno|bed|bim|fam|pedind)$/i;
function vaz(e){if(e&&e.name==="AbortError")return true;throw e}
async function bilgiler(L){var o=[],i;for(i=0;i<L.length;i++)o.push(await bilgi(L[i].u));return o}
W.dosyaSec=async function(o){var L,R;if(W.seciciVar){try{L=await root.showOpenFilePicker({multiple:!!o.cok,id:o.id||"mz_dosya"})}catch(e){return vaz(e)&&null}R=L.map(function(h){return ekleU({h:h,ad:h.name})});await sakla(R)}else{L=await girdi(false,o.cok);R=L.map(function(f){return ekleU({f:f,ad:f.name})})}return R.length?bilgiler(R):null};
// klasordeki set dosyalari (alt klasorlere bakilmaz)
W.klasorSet=async function(){var R=[],d,h,L;if(typeof root.showDirectoryPicker==="function"){try{d=await root.showDirectoryPicker({id:"mz_panel",mode:"read"})}catch(e){return vaz(e)&&null}for await(h of d.values())if(h.kind==="file"&&SETU.test(h.name))R.push(ekleU({h:h,d:d,ad:h.name}));await sakla(R)}else{L=await girdi(true);R=L.filter(function(f){return SETU.test(f.name)&&String(f.webkitRelativePath||"").split("/").length<=2}).map(function(f){return ekleU({f:f,ad:f.name})})}return bilgiler(R)};
W.birakilan=async function(dt){var i,it,P=[],R=[],h,x;for(i=0;i<dt.items.length;i++){it=dt.items[i];if(it.kind!=="file")continue;P.push(it.getAsFileSystemHandle?it.getAsFileSystemHandle().catch(function(){return null}):Promise.resolve(it.getAsFile()))}P=await Promise.all(P);for(i=0;i<P.length;i++){h=P[i];if(!h)continue;if(h.kind==="directory"){for await(x of h.values())if(x.kind==="file"&&SETU.test(x.name))R.push(ekleU({h:x,d:h,ad:x.name}))}else if(h.kind==="file")R.push(ekleU({h:h,ad:h.name}));else if(h.name)R.push(ekleU({f:h,ad:h.name}))}await sakla(R);return bilgiler(R)};
// ---------------------------------------------------------------- cikti klasoru
async function klasorSec(){if(!W.yazar)throw new Error("yaz_yok");var h,r;try{h=await root.showDirectoryPicker({id:"mz_cikti",mode:"readwrite"})}catch(e){return vaz(e)&&null}r=ekleU({h:h,ad:h.name,kl:true});await sakla([r]);return{u:r.u,ad:h.name}}
async function klasor(t){var r=await kayitU(t);if(!r||!r.h)throw new Error("klasor_rw");if(!await izinli(r,"readwrite",true))throw new Error("klasor_rw");return r.h}
async function belgeAc(t,ad){var d=await klasor(t),h;try{await d.getFileHandle(ad);h=1}catch(e){if(e.name==="TypeMismatchError")h=1;else if(e.name!=="NotFoundError")throw e}if(h)throw new Error("var:"+ad);h=await d.getFileHandle(ad,{create:true});h=ekleU({h:h,d:d,ad:ad,cikti:true});await sakla([h]);return{u:h.u,ad:ad}}
async function belgeSil(u){var r=await kayitU(u);if(!r||!r.cikti||!r.d)return false;var i;for(i=0;;i++)try{await r.d.removeEntry(r.ad);break}catch(e){if(e.name==="NotFoundError")break;if(i>=20){kayit("silinemedi: "+r.ad+" "+e.name);throw e}await new Promise(function(z){setTimeout(z,250)})}UR["delete"](u);return true}
// ---------------------------------------------------------------- motor dosyalari: numara dort motorda ortaktir
async function dosyaAc(o){var u=o.u,rw=o.mod==="rw",z={u:u,ad:o.ad||"",f:null,h:null,bel:false,bos:false,boy:0},v,r,y;
  if(u.indexOf("yol:")===0){y=u.slice(4);z.ad=z.ad||y.split("/").pop();v=await FS.al(y);if(!rw&&(v===undefined||v===null))throw new Error("open: "+y);if(v!=null)z.f=typeof v==="string"?new Blob([v]):v;if(rw){z.bel=true;z.y=y}}
  else if(u.indexOf("g:")===0){z.f=UR.get(u).f;z.ad=z.ad||UR.get(u).ad}
  else if(rw){r=await kayitU(u);if(!r||!r.h||!await izinli(r,"readwrite",true))throw new Error("dosya_rw");z.h=r.h;z.ad=z.ad||r.ad}
  else{z.f=await dosyaU(u);z.ad=z.ad||z.f.name}
  z.boy=z.f?z.f.size:0;z.no=DOS.length;z.rw=rw;DOS.push(z);Object.keys(MOT).forEach(function(e){if(MOT[e].w)MOT[e].w.postMessage({t:"ekle",d:goster(z,MOT[e].tur)})});return{no:z.no,boy:z.boy}}
// yazilan dosya yalniz birlestirme motoruna acilir
function goster(z,e){if(z.bos||z.olu||z.rw&&e!=="ams")return{bos:true,ad:z.ad};return{f:z.f,h:z.h,bel:z.bel,ad:z.ad,boy:z.boy}}
async function dosyaBirak(no){var z=DOS[no],b;if(!z||z.bos)return true;z.bos=true;Object.keys(MOT).forEach(function(e){if(MOT[e].w&&MOT[e].tur!=="ams")MOT[e].w.postMessage({t:"birak",no:no})});if(MOT.ams&&MOT.ams.w&&!z.olu){b=await new Promise(function(res){MOT.ams.bir[no]=res;MOT.ams.w.postMessage({t:"birak",no:no,al:z.rw&&z.bel,iyi:!!MOT.ams.iyi})});if(b.hata)throw new Error("yazma|"+b.hata);if(z.rw&&z.bel&&b.b)await FS.yaz(z.y,b.b)}z.f=z.h=null;return true}
// ---------------------------------------------------------------- motorlar: her biri kendi iscisinde, komutlar sirayla
function b64(s){var d=atob(s),n=d.length,u=new Uint8Array(n),i;for(i=0;i<n;i++)u[i]=d.charCodeAt(i);return u}
var WA={};function wasm(e){if(!WA[e])WA[e]=new Response(new Blob([b64(root.MZR.metin(e+".wasm.gz").replace(/\s+/g,""))]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return WA[e]}
var IU=null;function isciU(){if(!IU)IU=URL.createObjectURL(new Blob([root.MZR.metin("isci.js")],{type:"text/javascript"}));return IU}
// ver(m): isciden gelen ileti
async function isciKur(tur,ver){var b=await wasm(tur),w=new Worker(isciU());w.onmessage=function(e){ver(e.data)};w.onerror=function(e){ver({t:"oldu",msg:e.message||"worker"})};w.postMessage({t:"kur",wasm:b,yazar:tur==="ams"&&W.yazar,dosya:DOS.map(function(z){return goster(z,tur)})});return w}
function mot(e){if(!MOT[e])MOT[e]={tur:e,w:null,sira:[],kosan:null,bir:{},iyi:false,hv:null};return MOT[e]}
function kaldir(m){if(m.w)m.w.terminate();m.w=null;if(m.hv)m.hv.forEach(function(w){w.terminate()});m.hv=null;if(m.tur==="ams")DOS.forEach(function(z){if(z.rw&&!z.bos)z.olu=true});Object.keys(m.bir).forEach(function(k){m.bir[k]({})});m.bir={}}
function bitir(m){m.kosan=null;ilerle(m)}
function gonder(m,is,o){if(!is.vaz)root.MZ.geldi({e:m.tur,w:is.w,m:o})}
function hataMsj(m,s){s=String(s||"?");kayit("motor "+m.tur+": "+s);return m.tur==="dates"||m.tur==="admx"?root.MZK.hataMetni(new Error(s)):s}
function ileti(m,is,s){var o=root.MZ.coz(s);if(o.t==="res"||o.t==="err"){is.son=true;m.iyi=o.t==="res"}gonder(m,is,o)}
async function ilerle(m){var is;if(m.kosan)return;while((is=m.sira.shift()))if(!is.vaz)break;if(!is)return;m.kosan=is;is.bas=Date.now();
  try{if(havuzlu(m,is)){await havuz(m,is);return}if(!m.w)m.w=await isciKur(m.tur,function(x){
      if(x.t==="i"){if(m.kosan)ileti(m,m.kosan,x.s);return}
      if(x.t==="birakildi"){var f=m.bir[x.no];delete m.bir[x.no];if(f)f(x);return}
      if(x.t==="bitti"){var k=m.kosan;if(k&&x.hata)kayit("motor "+m.tur+": "+x.hata);if(k&&!k.son)gonder(m,k,{t:"err",id:k.id,msg:hataMsj(m,x.hata||"no answer")});if(k)bitir(m);return}
      if(x.t==="oldu"){var q=m.kosan;kaldir(m);if(q&&!q.son)gonder(m,q,{t:"err",id:q.id,msg:hataMsj(m,x.msg)});bitir(m)}});
    if(m.kosan!==is)return;if(is.vaz){bitir(m);return}m.w.postMessage({t:"komut",j:is.j})}
  catch(e){if(m.kosan===is){gonder(m,is,{t:"err",id:is.id,msg:hataMsj(m,e.message||e)});kaldir(m);bitir(m)}}}
// cok modelli qpAdm kosusu cekirdeklere bolunur: modeller birbirinden bagimsizdir, her isci ayni populasyon listesiyle kendi modellerini hesaplar. Ortak bellek olmadigindan her isci paneli ayrica okur
W.cekirdek=Math.max(1,Math.min(6,(root.navigator.hardwareConcurrency||2)-1));W.esik=40;
function havuzlu(m,is){if(m.tur!=="qpa"||!is.o||is.o.cmd!=="qpadm"||!is.o.models)return 0;var n=Math.min(W.cekirdek,Math.floor(is.o.models.length/W.esik));is.hn=n;return n>=2}
async function havuz(m,is){var n=is.hn,P=[],i,R=[],kalan=n,don=[],bitti=false,top=is.o.models.length,son0=0;for(i=0;i<n;i++){P.push([]);don.push(0)}is.o.models.forEach(function(x,i){P[i%n].push(x)});m.hv=[];
  function son(o){if(bitti)return;bitti=true;if(m.hv)m.hv.forEach(function(w){w.terminate()});m.hv=null;if(m.kosan!==is)return;gonder(m,is,o);bitir(m)}
  for(i=0;i<n;i++)(function(i){var w;isciKur("qpa",function(x){var o,t;if(bitti)return;if(x.t==="oldu"){son({t:"err",id:is.id,msg:hataMsj(m,x.msg)});return}if(x.t!=="i")return;o=root.MZ.coz(x.s);
      if(o.t==="prog"){if(o.stage==="model"){don[i]=o.done;t=Date.now();if(t-son0>120){son0=t;gonder(m,is,Object.assign({},o,{done:don.reduce(function(a,b){return a+b},0),total:top}))}}else if(i===0&&!don.some(Boolean))gonder(m,is,o);return}
      if(o.t==="err"){son(o);return}if(o.t==="res"){R[i]=o;if(--kalan)return;var r=Object.assign({},R[0].r);r.nmodel=top;r.t_data=Math.max.apply(null,R.map(function(q){return q.r.t_data||0}));r.t_model=Math.max.apply(null,R.map(function(q){return q.r.t_model||0}));son(Object.assign({},R[0],{r:r}));return}gonder(m,is,o)})
    .then(function(x){w=x;if(bitti||!m.hv||m.kosan!==is){w.terminate();return}m.hv.push(w);w.postMessage({t:"komut",j:JSON.stringify(Object.assign({},is.o,{models:P[i]}))})}).catch(function(e){son({t:"err",id:is.id,msg:hataMsj(m,e.message)})})})(i)}
function iptal(e,w){var m=MOT[e];if(!m)return;m.sira.forEach(function(x){if(x.w===w)x.vaz=true});if(m.kosan&&m.kosan.w===w){m.kosan.vaz=true;kaldir(m);bitir(m)}}
// ---------------------------------------------------------------- kit dosyasi: zip ise en buyuk girdi, gz ise acilmis hali
async function kopyala(u,y){var f=await dosyaU(u),b=new Uint8Array(await f.slice(0,4).arrayBuffer()),o=f,d,v,i,n,en=null,p,x;if(f.size>1<<30)throw new Error("kit_format");
  if(b[0]===0x50&&b[1]===0x4b){d=new Uint8Array(await f.arrayBuffer());v=new DataView(d.buffer);i=d.length-22;while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw new Error("kit_format");n=v.getUint16(i+10,true);p=v.getUint32(i+16,true);while(n-->0&&v.getUint32(p,true)===0x02014b50){x={k:v.getUint16(p+10,true),s:v.getUint32(p+20,true),b:v.getUint32(p+24,true),o:v.getUint32(p+42,true),ad:new TextDecoder().decode(d.subarray(p+46,p+46+v.getUint16(p+28,true)))};if(!/\/$|^__MACOSX/.test(x.ad)&&(!en||x.b>en.b))en=x;p+=46+v.getUint16(p+28,true)+v.getUint16(p+30,true)+v.getUint16(p+32,true)}if(!en||en.k!==0&&en.k!==8)throw new Error("kit_format");i=en.o+30+v.getUint16(en.o+26,true)+v.getUint16(en.o+28,true);o=new Blob([d.subarray(i,i+en.s)]);if(en.k===8)o=await gzAc(o,"deflate-raw")}
  else if(b[0]===0x1f&&b[1]===0x8b)o=await gzAc(f);if(o.size>1<<30)throw new Error("kit_format");o=new Blob([await o.arrayBuffer()]);await FS.yaz(y,o);return{boy:o.size}}
// ---------------------------------------------------------------- kaydetme, pano, paylasim
function indir(b,ad){var a=document.createElement("a"),u=URL.createObjectURL(b);a.href=u;a.download=ad.replace(/[\\/:*?"<>|\x00-\x1f]/g,"_");a.style.display="none";document.body.appendChild(a);HTMLAnchorElement.prototype.click.call(a);a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}W.indir=indir;
W.panoya=async function(b){try{await root.navigator.clipboard.write([new ClipboardItem({"image/png":b})])}catch(e){kayit("pano: "+e.name+" "+e.message);throw new Error("pano_dog")}};
W.panoMetin=async function(m){try{await root.navigator.clipboard.writeText(m)}catch(e){var t=document.createElement("textarea"),ok;t.value=m;t.style.cssText="position:fixed;left:-999px;top:0";document.body.appendChild(t);t.select();ok=document.execCommand("copy");t.remove();if(!ok)throw new Error("pano_metin")}return true};
W.panoOku=async function(){return root.navigator.clipboard.readText()};
W.paylasir=function(){try{return!!(root.navigator.canShare&&root.navigator.canShare({files:[new File([new Uint8Array(4)],"a.png",{type:"image/png"})]}))}catch(e){return false}};
W.paylas=async function(b,ad){try{await root.navigator.share({files:[new File([b],ad,{type:b.type||"application/octet-stream"})]})}catch(e){vaz(e)}};
W.bellek=function(b,ad){var u="g:"+kimlik();UR.set(u,{u:u,f:b,ad:ad||"dosya"});return u};
// ---------------------------------------------------------------- istekler
var IS={merhaba:function(){return true},dosya:dosyaAc,birak:function(o){return dosyaBirak(o.no)},fsYaz:function(o){return FS.yaz(o.y,o.m)},fsOku:function(o){return FS.oku(o.y)},fsListe:function(o){return FS.liste(o.y)},fsSil:function(o){return FS.sil(o.y)},bosAlan:function(){return null},kopyala:function(o){return kopyala(o.u,o.y)},belgeAc:function(o){return belgeAc(o.t,o.ad)},klasorDene:function(o){return klasor(o.t).then(function(){return true})},belgeSil:function(o){return belgeSil(o.u)},belgeBilgi:function(o){return bilgi(o.u)},
dosyaSec:W.dosyaSec,klasorSet:W.klasorSet,klasorSec:klasorSec,panoMetin:function(o){return W.panoMetin(o.m)},tema:function(){return true},dil:function(){return true},
kayit:function(){indir(new Blob(["mozy70 Tools "+root.SURUM+" (HTML) | "+root.navigator.userAgent+" | "+(root.navigator.hardwareConcurrency||"?")+"\r\n"+LOG.join("\r\n")+"\r\n"],{type:"text/plain"}),"mozy70_Tools_log.txt");return true}};
W.al=function(o){var f,m,is;
  if(o.h==="m"){m=mot(o.e);is={w:o.w,id:o.j.id,j:JSON.stringify(o.j),o:o.j.cmd==="qpadm"?o.j:null,vaz:false,son:false};m.sira.push(is);ilerle(m);return}
  if(o.h==="iptal"){iptal(o.e,o.w);return}
  f=IS[o.op];function son(x){root.MZ.geldi(Object.assign({n:o.n},x))}if(!f){Promise.resolve().then(function(){son({ok:false,err:"unknown operation: "+o.op})});return}
  // seciciler kullanici dokunusuyla ayni gorevde acilmali: islev hemen cagrilir
  try{m=f(o)}catch(e){m=Promise.reject(e)}Promise.resolve(m).then(function(r){son({ok:true,r:r===undefined?null:r})},function(e){var s=String(e&&e.message||e);if(!/^(var:|dosya_|klasor_|kit_|yaz_yok|depo\||yazma\|)/.test(s))kayit(o.op+": "+(e&&e.stack||s));son({ok:false,err:s})})};
W.durum=function(){return{dos:DOS,mot:MOT,ur:UR}};
})(self);
