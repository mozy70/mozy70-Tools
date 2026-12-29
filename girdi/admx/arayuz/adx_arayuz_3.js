// ---------------------------------------------------------------- Model sekmesi: secim
function compColor(k){return PAL[k%PAL.length]}
function hasRefs(){return S.mode==="sup"||(S.mode==="proj"&&S.pSrc==="ref")}
// ---------------------------------------------------------------- secim (Model sekmesi)
// Basit secim (varsayilan), DATES by mozy70 v1.1'deki mantiktir (mAddT, mAddTi, mAddSrc, mAddSrcI, mDropLab): tabloda rol dugmeleri; bir role eklenen etiket / birey oteki rollerden duser; etiketinin tamami baska bir role atanmis birey tek basina eklenemez. Fark: DATES'te iki sabit kaynak vardir (PopA, PopB), burada her "R" yeni bir referans populasyonu acar (ad = etiket ya da birey kimligi).
// Havuz secimi (S.pool, anahtarla acilir): onceki mantik - referans grubu kartlari, etkin grup, "R" etkin gruba ekler; bir gruptaki butun etiketler ve bireyler tek referans populasyonudur.
function selDone(){selReset();renderModel()}
function popOfId(id){var L=S.lab,j=L?L.idx.get(id):null;return j==null?null:L.pop[j]}
function dropLab(set,label){var i=set.labs.indexOf(label);if(i>=0)set.labs.splice(i,1);set.ids=set.ids.filter(function(id){return popOfId(id)!==label})}
function dropId(set,id){var i=set.ids.indexOf(id);if(i>=0)set.ids.splice(i,1)}
function pruneComps(){if(S.pool)return;S.comps=S.comps.filter(function(c){return c.labs.length||c.ids.length});S.act=S.comps.length-1}
function addTo(where,kind,val){var tgt=where==="u"?S.un:null;if(where==="t"){addTarget(kind,val);return}if(where==="c"){addRef(kind,val);return}if(!tgt)return;var arr=kind==="lab"?tgt.labs:tgt.ids;if(arr.indexOf(val)<0)arr.push(val);selDone()}
function addTarget(kind,val){var p;if(kind==="lab"){S.comps.forEach(function(c){dropLab(c,val)});dropLab(S.tg,val);S.tg.labs.push(val)}
  else{p=popOfId(val);if(S.comps.some(function(c){return c.labs.indexOf(p)>=0})){toast(t("sel_conf_src",p),"warn");return}if(S.tg.labs.indexOf(p)>=0)return;S.comps.forEach(function(c){dropId(c,val)});if(S.tg.ids.indexOf(val)<0)S.tg.ids.push(val)}
  pruneComps();selDone()}
function addRef(kind,val){var c,p,k,o;
  if(S.pool){c=S.comps[S.act];if(!c){c={name:"",labs:[],ids:[]};S.comps.push(c);S.act=S.comps.length-1}}
  else{for(k=0;k<S.comps.length;k++){o=S.comps[k];if(kind==="lab"?(o.labs.length===1&&o.labs[0]===val&&!o.ids.length):(o.ids.length===1&&o.ids[0]===val&&!o.labs.length))return}c={name:"",labs:[],ids:[]}}
  if(kind==="lab"){dropLab(S.tg,val);S.comps.forEach(function(x){dropLab(x,val)});dropLab(c,val);c.labs.push(val)}
  else{p=popOfId(val);if(c.labs.indexOf(p)>=0)return;if(S.tg.labs.indexOf(p)>=0||S.comps.some(function(x){return x!==c&&x.labs.indexOf(p)>=0})){toast(t("sel_conf_lab",p),"warn");return}dropId(S.tg,val);S.comps.forEach(function(x){if(x!==c)dropId(x,val)});if(c.ids.indexOf(val)<0)c.ids.push(val)}
  if(!S.pool){S.comps.push(c);pruneComps()}selDone()}
function rmComp(k){S.comps.splice(k,1);if(S.act>=S.comps.length)S.act=S.comps.length-1;selDone()}
function clearRefs(){S.comps=S.pool?[{name:"",labs:[],ids:[]},{name:"",labs:[],ids:[]}]:[];S.act=S.pool?0:-1;selDone()}
function setPool(on){S.pool=!!on;if(S.pool){if(!S.comps.length)S.comps=[{name:"",labs:[],ids:[]},{name:"",labs:[],ids:[]}];if(!(S.act>=0&&S.act<S.comps.length))S.act=S.comps.length-1}else{var n=S.comps.length;pruneComps();if(S.comps.length!==n)selReset()}renderModel()}
function rmFrom(tgt,kind,val){var arr=kind==="lab"?tgt.labs:tgt.ids,i=arr.indexOf(val);if(i>=0)arr.splice(i,1);pruneComps();selDone()}
function idxOf(set){var L=S.lab,out=new Set(),i;if(!L)return out;for(i=0;i<L.n;i++)if(set.labs.indexOf(L.pop[i])>=0)out.add(i);set.ids.forEach(function(id){var j=L.idx.get(id);if(j!=null)out.add(j)});return out}
// secimin cozumu: cols (artan sira), roles (bilesen ya da -1), hatalar
function resolveSel(){var L=S.lab,err=[],roles=new Map(),k,a,tg,cols,i;if(!L)return{err:[t("e_noset")]};
  if(S.mode==="unsup"){a=idxOf(S.un);a.forEach(function(i){roles.set(i,-1)});if(a.size<2)err.push(t("e_unsup_n"))}
  else{if(hasRefs()){for(k=0;k<S.comps.length;k++){a=idxOf(S.comps[k]);if(!a.size)err.push(t("e_comp_empty",compShow(S.comps[k],k)));a.forEach(function(i){if(roles.has(i)&&roles.get(i)!==k)err.push(t("e_dup_ref",L.id[i]));roles.set(i,k)})}if(S.comps.length<2)err.push(t("e_comp_n"))}
    tg=idxOf(S.tg);if(!tg.size)err.push(t("e_tg_empty"));tg.forEach(function(i){if(roles.has(i)&&roles.get(i)>=0)err.push(t("e_dup_tg",L.id[i]));roles.set(i,-1)})}
  if(S.excl){roles.forEach(function(v,i){if(!idOk(i))roles.delete(i)});if(S.mode!=="unsup"){var left=new Set(roles.values());if(hasRefs())for(k=0;k<S.comps.length;k++)if(!left.has(k))err.push(t("e_comp_empty",compShow(S.comps[k],k)));if(!left.has(-1))err.push(t("e_tg_empty"))}}
  cols=Array.from(roles.keys()).sort(function(x,y){return x-y});var uniq=[];err.forEach(function(e){if(uniq.indexOf(e)<0)uniq.push(e)});if(uniq.length>6)uniq=uniq.slice(0,6).concat(["…"]);
  return{err:uniq,cols:cols,roles:cols.map(function(i){return roles.get(i)})}}
// parametrelerin denetimi
function parCheck(){var p=S.par,e=[],o={};
  function chk(key,lo,hi,int,label){var v=num(p[key],lo,hi,int);if(v!==v)e.push(t("e_par",label||t("p_"+key)));o[key]=v}
  chk("het",0,0.5);chk("geno",0,1);chk("maf",0,0.5);chk("tol",1e-12,10);chk("maxIter",10,1e6,true);chk("seed",0,2147483647,true);
  if(p.ld){chk("ldw",2,100000,true);chk("lds",1,100000,true);chk("ldr2",0,1)}
  if(S.mode==="unsup"){chk("seeds",1,1000,true);chk("kmin",2,40,true);chk("kmax",2,40,true);if(o.kmin>o.kmax)e.push(t("e_krange"));if(p.cv)chk("folds",2,50,true)}
  chk("bootB",0,10000,true);if(o.bootB===1)e.push(t("e_bootB1"));if(o.bootB>0)chk("blockSize",0.001,1000);chk("starts",1,1000,true);if(p.coverFrac)chk("coverFracV",0,1);else o.coverFracV=0;
  return{err:e,v:o}}
// hesaplayiciyla izdusumde SNP kumesini hesaplayici belirler: tek bicimlilik, MAF ve LD budamasi hedeflerden hesaplanmaz (tek hedefte homozigot SNP'lerin hepsi atilirdi)
function calcMode(){return S.mode==="proj"&&S.pSrc==="calc"}
// referansli kiplerde (denetimli, referanslardan izdusum) SNP suzgecleri yalniz referanslardan hesaplanir (refOnly) ve kapsam suzgeci uygulanir; elle ploidi secimleri birey kimligiyle tutulur.
function fltOf(v,sel){var p=S.par,cm=calcMode(),ro=hasRefs(),man=null;if(sel&&S.lab){man=sel.cols.map(function(i){var m=S.plMan[S.lab.id[i]];return m===1||m===2?m:0});if(!man.some(function(x){return x>0}))man=null}
  return{numchrom:22,geno:v.geno,maf:cm?0:v.maf,keepMono:cm,ld:p.ld&&!cm?{w:v.ldw,s:v.lds,r2:v.ldr2,minOv:20}:null,ploidy:p.ploidy,hetThr:v.het,block:{cM:v.blockSize,Mb:v.blockSize},refOnly:ro,cover:ro&&p.cover?(p.coverFrac&&v.coverFracV>0?{min:p.cover10?10:1,frac:v.coverFracV}:{min:p.cover10?10:1}):false,ploidyManual:man}}
function preKeyOf(sel,flt){return JSON.stringify([S.set&&S.set.prefix,S.labSrc,colSig(sel.cols),hasRefs()?sel.roles:null,flt])}
// secim ve ayar hatalari (Calistir'dan once ve kopyalar cikarildiktan sonra yeniden denetlenir)
function runErrs(sel,pc){var e=sel.err.concat(pc.err),k,n;if(S.mode==="proj"&&S.pSrc==="calc"&&!S.calc)e.push(t("e_calc"));if(e.length)return e;if(S.mode==="unsup"&&pc.v.kmax>sel.cols.length)e.push(t("e_kn"));if(S.par.jack&&hasRefs())for(k=0;k<S.comps.length;k++){n=sel.roles.filter(function(z){return z===k}).length;if(n<2)e.push(t("e_jack2",compShow(S.comps[k],k)))}return e}
// is sarmalayicilari: durum cubugunun adimlari ve gecen suresi icin isin turu (on kontrol / kosu) ve baslangic ani tutulur
async function doPrep(){var own=!S.job;if(own){S.job="pre";S.jobT0=Date.now();S.jobInfo={}}try{return await doPrepX()}finally{if(own){S.job="";renderProg()}}}
async function doRun(){if(S.busy||S.job)return;var er=runErrs(resolveSel(),parCheck());if(er.length){mMsgs(er);return}S.dualDup=null;
  if(S.par.jack&&hasRefs()&&S.par.refQ==="pure"){S.job="ask";var go=false;try{go=await jackAsk()}finally{S.job=""}if(!go){log("Run not started: declined at the reference jackknife notice");return}}
  S.job="run";S.jobT0=Date.now();S.jobInfo={};PST.lastTi=0;PST.lastLog=0;try{if(dualOn())await doRunDual();else await doRunX()}finally{S.job="";renderProg()}}
async function doPrepX(){var sel=resolveSel(),pc=parCheck(),g=S.gen,flt,key,r;if(sel.err.length||pc.err.length){mMsgs(sel.err.concat(pc.err));return null}
  flt=fltOf(pc.v,sel);key=preKeyOf(sel,flt);if(S.pre&&S.preKey===key)return S.pre;
  S.busy="prep";S.prog={stage:"geno",done:0,total:1};renderModel();
  try{r=await call("prep",{files:setFiles(),label_kind:labelKind(),popmap:null,cols:sel.cols,roles:hasRefs()?sel.roles:null,flt:flt,key:key,ext:extMsg(sel.cols),who:whoMsg(sel.cols),same:true},function(m){if(g!==S.gen)return;S.prog=m;renderProg()})}catch(e){S.busy="";if(e.message==="cancelled"){renderModel();return null}log("Preparation failed: "+errTxt(e,true));toast(t("prep_fail",/^ADX:prep_nosnp/.test(e.message)?t("err_prep_nosnp"):errTxt(e)),"err");renderModel();mMsgs([t("prep_fail",errTxt(e)+(/^ADX:prep_nosnp/.test(e.message)?profNote():""))+(hasRefs()&&S.par.cover&&S.par.cover10?" "+t("prep_fail_c10"):"")]);return null}
  if(g!==S.gen)return null;S.busy="";r.cols=sel.cols;r.roles=sel.roles;r.flt=flt;S.pre=r;S.preKey=key;
  log("Data prepared in "+r.secs.toFixed(1)+" s ("+(r.fromMemory?"genotype file not read again: the genotypes of these individuals were in memory":"genotype file "+fen(Math.round(S.set.files.geno.size/1e6))+" MB, "+fen(Math.round(S.set.files.geno.size/1e6/Math.max(0.1,r.secs)))+" MB/s overall")+"): "+fen(r.N)+" individuals, "+fen(r.M)+" SNPs used of "+fen(r.counts.auto)+" autosomal (removed: all missing "+fen(r.counts.allMissing)+", missingness "+fen(r.counts.geno)+", monomorphic "+fen(r.counts.mono)+", MAF "+fen(r.counts.maf)+", LD "+fen(r.counts.ld)+(r.refOnly?", coverage "+fen(r.counts.cover)+"; SNP filters computed from the reference individuals only":"")+"); ploidy "+r.ploidyMode+(r.ploidyMode==="auto"?" ("+fen(r.ploidy.filter(function(x){return x===1}).length)+" pseudo-haploid)":""));
  if(r.same){var dn=dupInfo(r);log("Same-individual check: "+(r.same.skipped?"not made (more than 1500 individuals)":fen(r.same.total)+" pairs, "+fen(r.same.low)+" with fewer than 2,000 common SNPs not evaluated, "+(r.same.pairs.length?fen(r.same.pairs.length)+" pairs of the same individual ("+dn.act.length+" groups to resolve): "+r.same.pairs.slice(0,30).map(function(q){return S.lab.id[r.cols[q.i]]+" = "+S.lab.id[r.cols[q.j]]}).join("; ")+(r.same.pairs.length>30?" ...":""):"no copies found")+" ("+r.same.secs.toFixed(1)+" s)"))}
  if(S.calc&&S.mode==="proj"&&S.pSrc==="calc")await reloadCalc(true);
  renderModel();return r}
// ---------------------------------------------------------------- hesaplayici dosyasi
async function loadCalcFiles(files){var p=null,bim=null,kind="tsv",i,f,r;for(i=0;i<files.length;i++){f=files[i];if(/\.P$/.test(f.name)||/\.\d+\.P$/i.test(f.name))p=f;else if(/\.bim$/i.test(f.name))bim=f;else p=p||f}
  if(p&&/\.P$/i.test(p.name)){kind="admixture";if(!bim){toast(t("calc_need_bim"),"err");return}}
  S.calcFiles={p:p,bim:bim,kind:kind};await reloadCalc(false)}
async function reloadCalc(quiet){var c=S.calcFiles,r;if(!c)return;try{r=await call("calc",{p:c.p,bim:c.bim,kind:c.kind,dropAmb:S.par.dropAmb})}catch(e){if(e.message==="cancelled")return;toast(t("calc_fail",e.message),"err");log("Calculator file could not be read: "+e.message);S.calc=null;renderModel();return}
  S.calc=r;if(!quiet)log("Calculator loaded: "+r.name+" ("+r.source+"), K = "+r.K+", "+fen(r.n)+" SNPs"+(r.match?"; matched "+fen(r.match.matched):""));renderModel()}
// ---------------------------------------------------------------- kosu
async function doRunX(opt){var sel=resolveSel(),pc=parCheck(),pre,o,v,Ks=[],k,K,g,r,t0=Date.now(),seeds=[];if(S.busy)return;
  var errs=runErrs(sel,pc),dg,tw;if(errs.length){mMsgs(errs);return}
  v=pc.v;if(S.mode==="unsup")for(k=v.kmin;k<=v.kmax;k++)Ks.push(k);
  S.jobInfo={each:S.mode==="sup"&&!S.par.joint,unc:[S.mode==="unsup"&&S.par.cv?"CV":null,v.bootB>0?"bootstrap":null,S.par.jack&&hasRefs()&&S.par.refQ==="pure"?"jackknife":null].filter(function(x){return!!x}).join(" / "),uns:S.mode==="unsup",B:v.bootB>0?v.bootB:0,G:0};
  pre=await doPrep();if(!pre)return;
  // ayni birey (K46): kopya varsa uc secenek; "cikar" secilirse secim kopyasiz yeniden hazirlanir
  tw=Date.now();dg=await dupGate(pre);tw=Date.now()-tw;S.jobT0+=tw;t0+=tw;if(dg===null){log("Run not started: cancelled at the same-individual question");return}
  if(dg==="remove"){sel=resolveSel();errs=runErrs(sel,pc);if(errs.length){renderModel();mMsgs(errs);return}pre=await doPrep();if(!pre)return}g=S.gen;
  if(v.bootB>0&&S.par.bootBlock&&pre.blocks.n<30){mMsgs([t("e_blocks",fi(pre.blocks.n))]);log("Run refused: block bootstrap with "+pre.blocks.n+" blocks");return}
  if(S.par.jack&&hasRefs()&&S.par.refQ==="pure")S.jobInfo.G=Math.min(100,pre.roles.filter(function(z){return z>=0}).length);
  K=S.mode==="unsup"?null:(S.mode==="proj"&&S.pSrc==="calc"?S.calc.K:S.comps.length);
  for(k=0;k<(S.mode==="unsup"?v.seeds:1);k++)seeds.push(v.seed+k);
  o={seeds:seeds,refQ:S.par.refQ,tol:v.tol,maxIter:v.maxIter,cv:S.mode==="unsup"&&S.par.cv?{folds:v.folds,seed:v.seed}:null,boot:v.bootB>0?{B:v.bootB,seed:v.seed,block:S.par.bootBlock}:null,jack:S.par.jack&&hasRefs()&&S.par.refQ==="pure",calc:S.mode==="proj"&&S.pSrc==="calc",dropAmb:S.par.dropAmb,joint:S.mode==="sup"&&!!S.par.joint,starts:S.mode==="sup"&&!S.par.joint?v.starts:1};
  var names=S.mode==="unsup"?null:(S.mode==="proj"&&S.pSrc==="calc"?S.calc.names.slice():S.comps.map(function(c,i){return compShow(c,i)}));
  S.busy="run";S.prog={stage:"fit",done:0,total:1,K:K||Ks[0],seed:1};renderModel();log("Run started: mode "+S.mode+(S.mode==="sup"?(o.joint?" (all targets fitted together)":" (one run per target)"):"")+(K?", K = "+K:", K = "+Ks.join(","))+", "+fen(pre.N)+" individuals, "+fen(pre.M)+" SNPs"+(S.mode==="unsup"?", "+seeds.length+" seeds":""));
  // ara kayit (K34 E4): imza tutan kayitta biten hedefler alinir, kalanlar kosulur; isci tdone / brep iletilerini kayda yazar
  var ck=null,oc=o;if(ckOn()){ck=await ckBegin(pre,K,o);oc=Object.assign({},o,{ckpt:true,only:ck.rest,saved:ck.saved,resumeBoot:ck.nb?ck.rb:null});if(ck.saved.length||ck.nb){log("Resuming from the interim record: "+ck.saved.length+" of "+(ck.saved.length+ck.rest.length)+" targets finished"+(ck.nb?"; bootstrap replicates kept for "+ck.nb+" unfinished targets":""));toast(t("ck_resumed",fi(ck.saved.length),fi(ck.saved.length+ck.rest.length)),"ok")}}
  var prof=profSnap(),runKey=S.preKey,pg=function(m){if(m&&(m.t==="tdone"||m.t==="brep")){if(ck)ckMsg(ck,m);return}if(g!==S.gen)return;S.prog=m;renderProg();progLog(m)},rm={key:S.preKey,mode:S.mode,K:K,Ks:Ks,roles:pre.roles,o:oc},usePool=!!(HVZ&&S.mode==="sup"&&!o.joint&&S.par.pool&&poolSize(ck?ck.rest.length:pre.roles.filter(function(z){return z<0}).length)>1);
  try{if(usePool){try{r=await poolRun(pre,K,oc,pg,ck?ck.rest:null)}catch(e){if(e.message==="cancelled"||g!==S.gen)throw e;log("Worker pool failed ("+e.message+"); running in a single worker");r=await call("run",rm,pg)}}else r=await call("run",rm,pg)}catch(e){killSubs();S.busy="";if(e.message==="cancelled"){log("Run cancelled");toast(t("run_cancelled"),"warn");renderModel();return}log("Run failed: "+e.message);toast(t("run_fail",e.message),"err");renderModel();mMsgs([t("run_fail",e.message)]);return}
  if(g!==S.gen)return;S.busy="";if(ck)ckDel(ck.sig);
  var run={id:++S.runSeq,pair:null,akey:akeyOf(),genoDefault:!S.genoTouched&&!S.dualing&&S.par.geno===genoDef(),prof:prof,cnotes:covNotes(pre),dup:dupRec(pre),srcs:srcSnap(pre.cols),key:runKey,workers:r.workers||1,mode:S.mode,pSrc:S.pSrc,K:K,Ks:Ks,r:r,pre:pre,par:Object.assign({},S.par),v:v,o:o,names:names,when:new Date(),comps:S.comps.map(function(c,i){return{name:compShow(c,i),labs:c.labs.slice(),ids:c.ids.slice()}}),tg:{labs:S.tg.labs.slice(),ids:S.tg.ids.slice()},un:{labs:S.un.labs.slice(),ids:S.un.ids.slice()},calc:S.calc?{name:S.calc.name,K:S.calc.K,names:S.calc.names,source:S.calc.source,meta:S.calc.meta}:null,set:{prefix:S.set.prefix,family:S.set.family,files:{geno:S.set.files.geno.name,snp:S.set.files.snp.name,ind:S.set.files.ind.name},labSrc:S.labSrc},secs:(Date.now()-t0)/1000};
  run.resumed=ck?ck.saved.length:0;prepRun(run);await keepRun(run);S.runs.push(run);S.run=run;S.exT=null;S.rk=run.byK[0].K;if(S.mode==="unsup"&&run.cvBest)S.rk=run.cvBest;
  r.byK.forEach(function(x){log("K = "+x.K+": "+(x.each?"per-target runs, "+x.T+" targets ("+(x.empty?x.empty.length:0)+" without observed SNPs), at most "+x.iter+" iterations, "+(x.conv?"all converged":"NOT all converged"):"logL "+x.ll.toFixed(4)+", "+x.iter+" iterations, "+(x.conv?"converged":"NOT converged"))+", KKT Q "+fe(x.kq)+(run.mode==="proj"?"":", P "+fe(x.kf))+(x.cv?", CV error "+x.cv.error.toFixed(5):"")+(x.runs&&x.runs.length>1?", seeds within 0.1 logL of best: "+x.near+" / "+x.runs.length:"")+" ("+x.secs.toFixed(1)+" s)")});
  toast(t("run_done",fn(run.secs,1)));if(!(opt&&opt.stay))S.tab="results";renderAll();return true}
function cancelRun(){if(!S.busy)return;S.gen++;killSubs();killWorker();var ex=S.busy==="ext";S.busy="";S.prog=null;log(ex?"Loading of the external set or kit cancelled by the user":"Cancelled by the user; the data will be read again at the next run");toast(t(ex?"ext_cancelled":"run_cancelled"),"warn");renderAll()}
function mMsgs(list){var h=$("adx-m-msgs");if(!h)return;clr(h);list.forEach(function(m){h.appendChild(box("err",m))})}
