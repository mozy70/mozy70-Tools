// mozy70 qpAdm and Academic Tools - motor iscisi: WebAssembly motoru, dosya okuma (File), yazma (bellek ya da disk). © 2026-2027 mozy70, GPL-3, ek kosullar 7(b), 7(c)
// gelen: kur | ekle | birak | komut | icerik | iptal. giden: hazir | i (motor iletisi) | bitti | oldu | icerik
"use strict";
var X=null,M=null,D=[],ASK=false,KOMUT=null,OK=new FileReaderSync(),TE=new TextEncoder(),TD=new TextDecoder(),HATA="",CIK="",SOZ=Promise.resolve();
var PARCA=32<<20;
function dv(){return new DataView(M.buffer)}function u8(a,n){return new Uint8Array(M.buffer,a>>>0,n>>>0)}
function yaz(m){var b=TE.encode(m),p=X.al(b.length+1)>>>0;if(!p)throw new Error("bellek");var h=u8(p,b.length+1);h.set(b);h[b.length]=0;return p}
// bellekteki dosya (kit, geri alma kaydi)
function buyut(d,n){if(n>d.b.length){var y=new Uint8Array(Math.max(n,d.b.length*2,65536));y.set(d.b.subarray(0,d.n));d.b=y}if(n>d.n)d.n=n}
// diske yazma: FileSystemWritableFileStream. Her yazma bitince motor surer; iletiler arada islenebilir
function dosya(fd){return D[fd-3]||null}
function iov(p,n){var v=dv(),L=[],i;for(i=0;i<n;i++)L.push([v.getUint32(p+8*i,true),v.getUint32(p+8*i+4,true)]);return L}
var W={
clock_time_get:function(i,p,o){dv().setBigUint64(o,BigInt(Math.round((i===0?Date.now():performance.now())*1e6)),true);return 0},
fd_close:function(){return 0},fd_sync:function(){return 0},
fd_fdstat_get:function(f,o){u8(o,24).fill(0);var v=dv();v.setUint8(o,f<3?2:4);v.setBigUint64(o+8,0x1fffffffn,true);v.setBigUint64(o+16,0x1fffffffn,true);return 0},
fd_seek:function(f,of,nr,o){var d=dosya(f);if(!d||nr!==2)return 70;dv().setBigUint64(o,BigInt(d.b?d.n:(d.y?d.boy:d.f.size)),true);return 0},
fd_pread:function(f,p,n,of,o){var d=dosya(f),L=iov(p,n),q=Number(of),t=0,i,l,b;if(!d)return 8;for(i=0;i<L.length;i++){l=Math.min(L[i][1],PARCA);if(d.b){b=d.b.subarray(Math.min(q,d.n),Math.min(q+l,d.n))}else{if(!d.f)return 8;try{b=new Uint8Array(OK.readAsArrayBuffer(d.f.slice(q,q+l)))}catch(e){HATA="dosya_oku|"+d.f.name;return 29}}u8(L[i][0],b.length).set(b);t+=b.length;q+=b.length;if(b.length<L[i][1])break}dv().setUint32(o,t,true);return 0},
fd_write:function(f,p,n,o){var L=iov(p,n),t=0;L.forEach(function(x){CIK+=TD.decode(u8(x[0],x[1]).slice());t+=x[1]});if(CIK.length>4000)CIK=CIK.slice(-4000);dv().setUint32(o,t,true);return 0},
fd_pwrite:function(f,p,n,of,o){var d=dosya(f),L=iov(p,n),q=Number(of),t=0,i,s;if(!d||!(d.b||d.y))return 8;
  if(d.b){for(i=0;i<L.length;i++){buyut(d,q+L[i][1]);d.b.set(u8(L[i][0],L[i][1]),q);q+=L[i][1];t+=L[i][1]}dv().setUint32(o,t,true);return 0}
  s=L.length===1?u8(L[0][0],L[0][1]).slice():null;if(!s)return 28;t=s.length;return d.y.write({type:"write",position:q,data:s}).then(function(){if(q+t>d.boy)d.boy=q+t;dv().setUint32(o,t,true);return nefes()},function(e){HATA="yazma|"+(e&&e.message||e);return 51})},
fd_filestat_set_size:function(f,n){var d=dosya(f);n=Number(n);if(!d)return 8;if(d.b){if(n<d.n){d.b.fill(0,n,d.n);d.n=n}else buyut(d,n);return 0}if(!d.y)return 8;return d.y.truncate(n).then(function(){d.boy=n;return 0},function(e){HATA="yazma|"+(e&&e.message||e);return 51})}};
// uzun yazmada iptal iletisi alinabilsin: arada bir olay dongusune donulur
var SN=0,MK=new MessageChannel(),MB=null;MK.port1.onmessage=function(){var f=MB;MB=null;if(f)f(0)};function nefes(){var t=performance.now();if(t-SN<100)return 0;SN=t;return new Promise(function(r){MB=r;MK.port2.postMessage(0)})}
async function kur(m){var mod=await WebAssembly.compile(m.wasm),im={mz:{yolla:function(p,n){self.postMessage({t:"i",s:TD.decode(u8(p,n).slice())})}},wasi_snapshot_preview1:{}},i;
  ASK=!!m.yazar&&typeof WebAssembly.Suspending==="function";WebAssembly.Module.imports(mod).forEach(function(x){if(x.module==="wasi_snapshot_preview1"){var f=W[x.name]||function(){return 52};im[x.module][x.name]=ASK&&(x.name==="fd_pwrite"||x.name==="fd_filestat_set_size")?new WebAssembly.Suspending(f):f}});
  i=await WebAssembly.instantiate(mod,im);X=i.exports;M=X.memory;X._initialize();X.ac();KOMUT=ASK?WebAssembly.promising(X.komut):X.komut;
  for(i=0;i<m.dosya.length;i++)await ekle(m.dosya[i])}
async function ekle(z){var d={f:z.f||null,b:z.bel?new Uint8Array(0):null,n:0,y:null,boy:z.boy||0},no=D.length,p;if(z.bel&&z.f){d.b=new Uint8Array(await z.f.arrayBuffer());d.n=d.b.length;d.f=null}if(z.h){d.y=await z.h.createWritable({keepExistingData:false});d.f=null}D.push(d);p=yaz(z.ad||"");X.ekle(z.bos?-1:no+3,d.b?d.n:(z.h?0:(z.f?z.f.size:0)),p);X.ver(p);if(z.bos)X.birak(no)}
function oldu(e){var s=String(e&&e.message||e);self.postMessage({t:"oldu",msg:HATA||(/bellek/.test(CIK)||/memory/i.test(s)&&/(alloc|grow|out of)/i.test(s)?"bellek":s+(CIK?" | "+CIK.slice(-300):""))})}
async function is(m){var p,d,r;
  if(m.t==="kur"){await kur(m);self.postMessage({t:"hazir"});return}
  if(m.t==="ekle"){await ekle(m.d);return}
  if(m.t==="komut"){HATA="";p=yaz(m.j);r=KOMUT(p);if(r&&r.then)await r;X.ver(p);self.postMessage({t:"bitti",hata:HATA,bellek:M.buffer.byteLength});return}
  if(m.t==="birak"){d=D[m.no];X.birak(m.no);r=null;if(d){if(d.b&&m.al)r=new Blob([d.b.subarray(0,d.n)]);if(d.y){if(m.iyi)await d.y.close();else await d.y.abort().catch(function(){})}D[m.no]=null}self.postMessage({t:"birakildi",no:m.no,b:r});return}}
self.onmessage=function(e){var m=e.data;if(m.t==="iptal"){if(X)X.iptal();return}SOZ=SOZ.then(function(){return is(m)}).catch(function(x){if(m.t==="birak")self.postMessage({t:"birakildi",no:m.no,hata:HATA||String(x&&x.message||x)});else oldu(x)})};
