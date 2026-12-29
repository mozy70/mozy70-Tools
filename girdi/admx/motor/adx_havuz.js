// adx_havuz.js (program: ADMIXTURE by mozy70 v1.1_test). Isci havuzu: hedef basina denetimli kosunun hedeflere gore birden cok isciye bolunmesi.
// Hedefler birbirinden bagimsiz kosuldugu icin sonuc tek iscili kosuyla aynidir; havuz yalniz sureyi kisaltir. Hesap yapmaz: bolme, dagitma ve toplama iscinin slices / runSlice / adopt komutlariyla yurur.
(function(root){"use strict";
var VERSION="0.1.2";
// plan: hedefler gozlenen SNP sayisina gore buyukten kucuge siralanir, her biri o an en az yuklu parcaya konur; parca icinde hedefler veri sirasinda kalir. Bos parca donmez.
function plan(targets,nobs,n){var T=targets.length,k=Math.max(1,Math.min(n|0,T)),parts=[],load=new Float64Array(k),ord=targets.slice().sort(function(a,b){return nobs[b]-nobs[a]||a-b}),i,j,b;for(i=0;i<k;i++)parts.push([]);
  for(i=0;i<T;i++){b=0;for(j=1;j<k;j++)if(load[j]<load[b])b=j;parts[b].push(ord[i]);load[b]+=nobs[ord[i]]+1}
  for(i=0;i<k;i++)parts[i].sort(function(a,b){return a-b});return parts.filter(function(p){return p.length>0})}
// run: main(cmd,msg,prog,transfer) ve subs[i](cmd,msg,prog,transfer) Promise donen cagri islevleridir. m = {key,K,roles,o,targets,nobs}.
// onProg(p): iscinin ilerleme iletisi; p.w = isci numarasi, p.doneAll / p.totalAll = havuzun tamaminda biten ve toplam hedef sayisi. Tek parca kaliyorsa olagan "run" komutu kullanilir.
// unitDone / unitAll: biten ve toplam kestirim sayisi (hedef basina 1 + bootstrap kopyasi + jackknife cikarmasi); havuzdaki butun iscilerin toplami
function run(main,subs,m,onProg){var t0=Date.now(),nR=m.roles?Array.from(m.roles).filter(function(z){return z>=0}).length:0,uB=m.o&&m.o.boot?m.o.boot.B:0,uG=m.o&&m.o.jack?Math.min(100,nR):0,U=1+uB+uG,ud=[],parts=plan(m.targets,m.nobs,subs.length),W=parts.length,done=new Int32Array(W),tot=m.targets.length;
  if(W<2)return main("run",{key:m.key,mode:"sup",K:m.K,roles:m.roles,o:m.o},onProg?function(p){onProg(Object.assign({w:0},p))}:null).then(function(out){out.workers=1;return out});
  return main("slices",{key:m.key,K:m.K,parts:parts}).then(function(sl){return Promise.all(parts.map(function(p,i){var d=sl.parts[i];
    return subs[i]("runSlice",{d:d,K:m.K,o:m.o&&m.o.saved?Object.assign({},m.o,{saved:null}):m.o},function(pg){if(pg.t==="tdone"||pg.t==="brep"){if(onProg)onProg(pg);return}if(pg.stage==="target")done[i]=Math.max(done[i],pg.done);else if(pg.ti)done[i]=Math.max(done[i],pg.ti-1);ud[i]=Math.max(ud[i]||0,done[i]*U+(pg.ti===done[i]+1?(pg.stage==="boot"?1+pg.done:(pg.stage==="jack"?1+uB+pg.done:0)):0));if(onProg){var s=0,su=0,j;for(j=0;j<W;j++){s+=done[j];su+=ud[j]||0}onProg(Object.assign({},pg,{w:i,doneAll:s,totalAll:tot,unitDone:Math.min(su,tot*U),unitAll:tot*U}))}},[d.G.buffer,d.blocks.id.buffer])}))})
  .then(function(es){return main("adopt",{key:m.key,K:m.K,o:m.o,parts:es.concat(m.o&&m.o.saved||[]),secs:(Date.now()-t0)/1000})}).then(function(out){out.workers=W;out.parts=parts;return out})}
var API={VERSION:VERSION,plan:plan,run:run};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.ADXH=API;
})(typeof self!=="undefined"?self:this);
