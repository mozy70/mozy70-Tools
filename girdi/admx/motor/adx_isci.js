// adx_isci.js (program: ADMIXTURE by mozy70 v1.1_test): isci betigi.
// 19.12.2026 kararlari: prep roller ile cagrilir (denetimli kipte suzgecler yalniz referanslardan); denetimli kipte varsayilan hedef basina ayri kosu (out.each), ortak kosu o.joint ile; P_ref / P_fit ayri disa aktarilir; izdusumde bootstrap "conditional" isaretlenir.
// Onceki aciklama: isci betigi. Motor (ADMX) ve veri katmani (ADXV) metninin ardina eklenir, Blob URL'den Web Worker olarak calisir.
// Iletiler: {cmd,id,...} -> {t:"res"|"err"|"prog",id,...}. Uzun kosu esnasinda iptal: ana is parcacigi isciyi sonlandirir (veri yeniden hazirlanir).
var A=self.ADMX,V=self.ADXV,X=self.ADXX||null,DATA=null,RES=null,CALC=null,ARS={};
// read: bir onceki parcanin bellegi bir sonraki okumada birakilir (sirali okuma icin). readKeep + free: ileri okumada (ayni anda birden cok parca) bellegi okuyan taraf, parcayi isledikten sonra kendisi birakir.
function birakan(rd){var prev=null;function sal(u){try{if(u&&u.buffer&&u.buffer.transfer)u.buffer.transfer(0)}catch(e){}}return{name:rd.name,size:rd.size,read:function(o,l){if(prev){sal(prev);prev=null}return rd.read(o,l).then(function(u){prev=u;return u})},readKeep:function(o,l){return rd.read(o,l)},free:sal}}
function rdr(f){return birakan(V.file_reader(f))}
function emsg(e){return String(e&&e.message||e)}
function nowS(){return performance.now()/1000}
function mkProg(id){var last=0;return function(stage,done,total,x){var t=performance.now();if(t-last<200&&done<total)return;last=t;var m={t:"prog",id:id,stage:stage,done:done,total:total};if(x)for(var k in x)m[k]=x[k];postMessage(m)}}
// ---------------------------------------------------------------- etiketler
async function labels(m){var d=await V.read_labels(rdr(m.files.ind),m.label_kind,m.popmap?rdr(m.popmap):null),st=null,seen=new Set(),dup=new Set(),i,t,a,b;
  for(i=0;i<d.n;i++){if(seen.has(d.id[i]))dup.add(d.id[i]);else seen.add(d.id[i])}
  if(m.label_kind!=="ind"){t=await V.read_tab(rdr(m.files.ind));a=new Set();b=new Set();for(i=0;i<t.rows.length;i++){a.add(t.rows[i][0]);b.add(t.rows[i][5])}st={fid:a.size,col6:b.size}}
  return{n:d.n,id:d.id,pop:d.pop,sex:d.sex,mapped:d.mapped,popmap_unmatched:d.popmap_unmatched,kind:d.kind,stats:st,dup:dup.size}}
// ---------------------------------------------------------------- set denetimi (genotip icerigi okunmaz)
async function check(m){var t0=nowS(),nc=m.numchrom||22,P=mkProg(m.id),kind=await V.geno_kind(rdr(m.files.geno)),snp,lab,integ="",i,c,per=new Array(nc).fill(0),cn={auto:0,X:0,Y:0,MT:0,XY:0,other:0},amb=0,bad=0,gz=0,gmax=-Infinity,uns=0,prevc=-1,prevp=-Infinity;
  if(kind==="tgeno")return{ok:false,err:"tgeno",kind:kind,secs:nowS()-t0};
  snp=await V.read_snpfile(rdr(m.files.snp),nc,function(s,x,y){P("snp",x,y)});lab=await V.read_labels(rdr(m.files.ind),m.label_kind,null);
  P("geno",0,1);try{await V.check_geno(rdr(m.files.geno),kind,lab.n,snp.n,lab.id,snp.id,true)}catch(e){integ=emsg(e)}
  for(i=0;i<snp.n;i++){c=snp.chrom[i];if(c>=1&&c<=nc){cn.auto++;per[c-1]++;if(snp.has_alleles){if(V.ambiguous(snp.a1[i],snp.a2[i]))amb++;else if(!(snp.a1[i]>=1&&snp.a1[i]<=4&&snp.a2[i]>=1&&snp.a2[i]<=4&&snp.a1[i]!==snp.a2[i]))bad++}if(snp.gpos[i]!==0)gz++;if(snp.gpos[i]>gmax)gmax=snp.gpos[i];if(c===prevc&&snp.ppos[i]<prevp)uns++;prevc=c;prevp=snp.ppos[i]}else if(c===nc+1)cn.X++;else if(c===nc+2)cn.Y++;else if(c===90)cn.MT++;else if(c===91)cn.XY++;else cn.other++}
  return{ok:true,kind:kind,n_ind:lab.n,n_snp:snp.n,chrom_n:cn,per_chrom:per,integrity:integ,has_alleles:snp.has_alleles,n_amb:amb,n_badallele:bad,gpos_nonzero:gz,gpos_max:gmax,unsorted:uns,numchrom:nc,secs:nowS()-t0}}
// ---------------------------------------------------------------- hazirlik: genotipler bir kez okunur, suzgecler ve LD budamasi uygulanir; sonuc iscide (DATA)
// HAM: son okunan birey kumesinin suzgec oncesi genotipleri (2 bitlik paket). Ayni dosyalar, ayni etiket kaynagi ve ayni bireylerle yeniden hazirlikta (yalniz suzgecler degistiginde) genotip dosyasi yeniden okunmaz.
var HAM=null;
// harici kaynaklar (K45): m.ext = [{key, type: "set" | "kit", n, used, files: {geno, snp, ind} | file, name}]. Panelin SNP tablosu ve kaynaklarin hizasi / kit cagrilari iscide saklanir; isci yeniden baslarsa dosyalardan yeniden kurulur.
var SNPC=null,EXTC={};
function fk(f){return f?f.name+":"+f.size+":"+(f.lastModified||0):"-"}
function ncOf(m){return(m.flt&&m.flt.numchrom)||m.numchrom||22}
async function panelSnp(m,P){var k=fk(m.files.snp)+"|"+ncOf(m);if(!SNPC||SNPC.key!==k){EXTC={};SNPC=null;SNPC={key:k,snp:await V.read_snpfile(rdr(m.files.snp),ncOf(m),P?function(s,x,y){P("snp",x,y)}:null)}}return SNPC.snp}
function xe(){return new Error("ADX:"+Array.prototype.slice.call(arguments).join("|"))}
async function extOne(e,snp,nc,P){var c=EXTC[e.key],lab,xs,kind,al,i,seen,k;if(c)return c;
  if(e.type==="kit"){k=X.kitParse(await X.kitBytes(V.file_reader(e.file)));k=X.kitConvert(k,snp,nc);c={n:1,kit:{code:k.code},st:k.st,ids:null}}
  else{kind=await V.geno_kind(rdr(e.files.geno));if(kind==="tgeno")throw xe("set_tgeno");lab=await V.read_labels(rdr(e.files.ind),V.label_kind(e.files.ind.name),null);seen=new Set();for(i=0;i<lab.n;i++){if(seen.has(lab.id[i]))throw xe("set_dupid",lab.id[i]);seen.add(lab.id[i])}
    xs=await V.read_snpfile(rdr(e.files.snp),nc,P?function(s,x,y){P("ext",x,y)}:null);try{await V.check_geno(rdr(e.files.geno),kind,lab.n,xs.n,lab.id,xs.id,true)}catch(q){throw xe("set_size",emsg(q))}al=X.align(snp,xs,nc);if(!al.st.auto||!al.st.used)throw xe("set_nocommon");
    c={n:lab.n,kit:null,al:al,kind:kind,nsnp:xs.n,file:e.files.geno,st:al.st,ids:lab.id,pops:lab.pop,sex:lab.sex}}
  EXTC[e.key]=c;return c}
async function extAll(m,P){var L=m.ext||[],src=[],n=0,i,c,snp;if(!L.length)return null;if(!X)throw new Error("external set module missing");if(!L.some(function(e){return e.used}))return{n:L.reduce(function(s,e){return s+e.n},0),snp:null,fill:null};
  snp=await panelSnp(m,P);for(i=0;i<L.length;i++){if(!L[i].used){src.push({n:L[i].n});n+=L[i].n;continue}c=await extOne(L[i],snp,ncOf(m),P);src.push({n:c.n,kit:c.kit,al:c.al,kind:c.kind,nsnp:c.nsnp,geno:c.file?rdr(c.file):null});n+=c.n}
  return{n:n,snp:snp,fill:function(a,pg,cancel){return X.fill(src,a,pg,cancel)}}}
// ext: bir harici set ya da kitin denetimi ve bireyleri
async function extCmd(m){var P=mkProg(m.id),t0=nowS(),snp,c;if(!X)throw new Error("external set module missing");snp=await panelSnp(m,P);c=await extOne(m.e,snp,ncOf(m),P);return{type:m.e.type,name:m.e.type==="kit"?X.kitName(m.e.file.name)+(X.SFX[c.st.fmt]||""):null,n:c.n,ids:c.ids,pops:c.pops||null,sex:c.sex||null,st:c.st,secs:nowS()-t0}}
function prepOpt(m,x,P){return{label_kind:m.label_kind,popmap:m.popmap?rdr(m.popmap):null,raw:HAM.raw,ext:x,snp:x&&x.snp?x.snp:(SNPC&&SNPC.key===fk(m.files.snp)+"|"+ncOf(m)?SNPC.snp:null),who:m.who||null,on_progress:P?function(s,x,y){P(s,x,y)}:null}}
function hamKey(m){return[fk(m.files.geno),fk(m.files.snp),fk(m.files.ind),m.label_kind||"",fk(m.popmap),(m.flt&&m.flt.numchrom)||22].join("|")}
async function prep(m){var t0=nowS(),P=mkProg(m.id),hk=hamKey(m);DATA=null;RES=null;if(!HAM||HAM.key!==hk)HAM={key:hk,raw:{}};
  var xt=await extAll(m,P),po=prepOpt(m,xt,P);if(m.same&&X)po.same=function(G,N,M,pl,o){return X.same_ind(G,N,M,pl,{on_progress:function(s,x,y){P(s,x,y)}})};
  var d=await V.adx_prepare({geno:rdr(m.files.geno),snp:rdr(m.files.snp),ind:rdr(m.files.ind)},{cols:m.cols,roles:m.roles||null},m.flt,po);
  d.key=m.key;DATA=d;var pi=d.ploidyInfo,het=null,obs=null;if(pi){het=Array.from(pi.het);obs=Array.from(pi.obs)}
  var nch={};for(var r=0;r<d.M;r++)nch[d.snp.chrom[r]]=(nch[d.snp.chrom[r]]||0)+1;
  var Kq=0,qi;if(d.roles)for(qi=0;qi<d.N;qi++)if(d.roles[qi]>=Kq)Kq=d.roles[qi]+1;
  var cv=d.cover,cover=cv?{K:cv.K,tgt:Array.from(cv.tgt),nobsAuto:Array.from(cv.nobsAuto),has:Array.from(cv.has),alleles:Array.from(cv.alleles),grpHas:Array.from(cv.grpHas),grpAlleles:Array.from(cv.grpAlleles),nRefSnp:cv.nRefSnp,min:cv.min,applied:cv.applied,frac:cv.frac||0,possible:cv.possible?Array.from(cv.possible):null}:null;
  return{key:d.key,same:d.same||null,nExt:d.nExt||0,fromMemory:!!d.fromMemory,roles:d.roles?Array.from(d.roles):null,refOnly:d.refOnly,cover:cover,quality:Kq>0?V.ref_quality(d,Kq):null,tquality:Kq>0?V.target_quality(d,Kq):null,ptab:V.ploidy_table(d),ids:d.ids,pops:d.pops,N:d.N,M:d.M,counts:d.counts,ld:d.ld,ploidy:Array.from(d.ploidy),ploidyMode:d.ploidyMode,hetThr:pi?pi.thr:null,het:d.ploidyMode==="auto"?het:null,obs:d.ploidyMode==="auto"?obs:null,nobs:Array.from(d.nobs),blocks:{n:d.blocks.n,basis:d.blocks.basis,size:d.blocks.size},kind:d.kind,n_snp_file:d.n_snp_file,per_chrom:nch,has_alleles:d.has_alleles,secs:nowS()-t0}}
// ---------------------------------------------------------------- hesaplayici dosyasi (projeksiyon icin P)
async function loadCalc(m){var C;if(m.kind==="admixture")C=await V.read_calc_admixture(rdr(m.p),rdr(m.bim));else C=await V.read_calc_tsv(rdr(m.p));CALC=C;
  var r={n:C.n,K:C.K,names:C.names,bad:C.bad,meta:C.meta,source:C.source,name:m.p.name};if(DATA){var x=V.calc_match(DATA.snp,DATA.M,C,{dropAmb:m.dropAmb});r.match=x.stats}return r}
// ---------------------------------------------------------------- kosu
// ---------------------------------------------------------------- hedef basina kosunun ortak parcalari (tek isci ve isci havuzu ayni yoldan gecer)
function mkSo(o,seeds){return {refQ:o.refQ,tol:o.tol,maxIter:o.maxIter,seed:seeds[0],starts:o.starts>1?Math.floor(o.starts):1,boot:o.boot&&o.boot.B>0?{B:o.boot.B,seed:o.boot.seed,block:!!o.boot.block}:null,jack:!!o.jack}}
function eachProg(P,K,o){return {onIter:function(q,T,it,ll,inf){P("fit",it,o.maxIter||5000,{K:K,ki:0,nK:1,seed:1,ll:ll,kq:inf.kq,kf:inf.kf,dll:inf.dll,ti:q+1,nT:T})},onStage:function(st,q,T,u,B){if(st==="target")P("target",q,T,{K:K,ti:q+1,nT:T});else P(st,u,B,{K:K,ki:0,nK:1,ti:q+1,nT:T})}}}
// ara kayit iletileri: tdone (biten hedefin parcasi, veri indeksleriyle), brep (bootstrap kopyasi). mp: alt veriden hazirlanan veriye indeks haritasi
function ckHooks(id,o,mp){if(!o.ckpt)return{};var inv=null,rb=null,k;if(o.resumeBoot){rb={};if(mp){inv={};for(k=0;k<mp.length;k++)inv[mp[k]]=k}for(k in o.resumeBoot){var z=inv?inv[k]:+k;if(z!=null)rb[z]=o.resumeBoot[k]}}
  return{resumeBoot:rb,onTarget:function(ti,r){if(mp){r.free=r.free.map(function(z){return mp[z]});r.empty=r.empty.map(function(z){return mp[z]});if(r.jack&&r.jack.sens)r.jack.sens.refs=r.jack.sens.refs.map(function(z){return mp[z]})}postMessage({t:"tdone",id:id,rec:r})},onBootRep:function(tg,b,B,q,cv){postMessage({t:"brep",id:id,tg:mp?mp[tg]:tg,b:b,B:B,q:q,cv:cv})}}}
function partOf(E){return{K:E.K,T:E.T,free:Array.from(E.free),Q:E.Q,ll:E.ll,iter:E.iter,conv:E.conv,kq:E.kq,kf:E.kf,used:E.used,hetHap:E.hetHap,empty:E.empty,boot:E.boot,jack:E.jack,nref:E.nref,nStarts:E.nStarts,starts:E.starts,startBest:E.startBest,llSpread:E.llSpread,qSpread:E.qSpread,secs:0}}
function eachOut(d,K,E,so,out,t0){var i,t;
    var cn=V.ref_counts(d,K),fh=V.fst_hudson(cn),rmiss=0,mx=function(a){var v=-Infinity,z;for(z=0;z<a.length;z++)if(a[z]>v)v=a[z];return v},llS=0,cvA=true;
    for(i=0;i<d.M;i++){for(t=0;t<K;t++)if(!(cn.AN[i*K+t]>0)){rmiss++;break}}for(i=0;i<E.T;i++){if(E.used[i]>0){llS+=E.ll[i];if(!E.conv[i])cvA=false}}
    var it0={K:K,each:true,ll:llS,iter:mx(E.iter),conv:cvA,kq:mx(Array.from(E.kq).filter(function(v){return v===v})),kf:mx(Array.from(E.kf).filter(function(v){return v===v})),runs:null,dropped:0,Q:E.Q,free:E.free,fst:fh.fst,fstKind:"hudson",fstRaw:fh.raw,fstN:fh.nsnp,llInd:null,nref:E.nref,hetHap:mx(E.hetHap),usedSnps:d.M,secs:nowS()-t0,calc:null,llT:E.ll,iterT:E.iter,convT:E.conv,kqT:E.kq,kfT:E.kf,usedT:E.used,empty:E.empty,noData:E.empty,refMissing:rmiss,boot:E.boot,jack:E.jack,nStarts:E.nStarts,starts:E.starts,startBest:E.startBest,llSpread:E.llSpread,qSpread:E.qSpread};
    RES.each=true;RES.K=K;RES.free=Array.from(E.free);RES.opt=so;RES.startBest=Array.from(E.startBest);RES.byK[K]={each:true,K:K,Q:E.Q,free:E.free};out.byK.push(it0);out.each=true;out.secs=nowS()-t0;out.M=d.M;out.N=d.N;return out}
// ---------------------------------------------------------------- isci havuzu: hedef basina kosunun hedeflere gore bolunmesi
// slices: hazirlanan veriden, verilen hedef kumeleri icin kucuk veri paketleri (referanslar + o kumenin hedefleri; yalniz o hedeflerden en az birinin gozledigi SNP satirlari).
// runSlice: bir paketi kosar (hazirlanmis veri gerekmez). adopt: parcalari hedef sirasina dizer ve tek iscili kosuyla ayni sonucu kurar (FST, ozet, P_fit icin kosu kaydi).
function slicesCmd(m){if(!DATA||DATA.key!==m.key)throw new Error("data not prepared");var d=DATA,N=d.N,M=d.M,G=d.G,refs=[],parts=[],tr=[],i,p,tg,cols,n,rows,r,x,m2,g,bid,keep,go;if(!d.roles)throw new Error("the per-target supervised run needs data prepared with roles");
  for(i=0;i<N;i++)if(d.roles[i]>=0)refs.push(i);
  for(p=0;p<m.parts.length;p++){tg=m.parts[p];for(x=0;x<tg.length;x++)if(!(tg[x]>=0&&tg[x]<N)||d.roles[tg[x]]>=0)throw new Error("target list contains an invalid or reference individual");
    cols=refs.concat(tg);n=cols.length;rows=[];for(r=0;r<M;r++){keep=false;go=r*N;for(x=0;x<tg.length;x++)if(G[go+tg[x]]!==3){keep=true;break}if(keep)rows.push(r)}
    m2=rows.length;g=new Uint8Array(m2*n);bid=new Int32Array(m2);for(r=0;r<m2;r++){go=rows[r]*N;for(x=0;x<n;x++)g[r*n+x]=G[go+cols[x]];bid[r]=d.blocks.id[rows[r]]}
    parts.push({N:n,M:m2,G:g,roles:Int32Array.from(cols.map(function(c){return d.roles[c]})),ploidy:Uint8Array.from(cols.map(function(c){return d.ploidy[c]})),cols:cols.map(function(c){return d.cols[c]}),map:Int32Array.from(cols),blocks:{id:bid,n:d.blocks.n}});tr.push(g.buffer,bid.buffer)}
  return{parts:parts,_tr:tr}}
function runSliceCmd(m){var d=m.d,K=m.K,o=m.o||{},P=mkProg(m.id),so=mkSo(o,o.seeds||[1]),t0=nowS(),E=V.sup_each(A,d,K,Object.assign({},so,eachProg(P,K,o),ckHooks(m.id,o,d.map))),mp=d.map,fr=new Int32Array(E.T),i;for(i=0;i<E.T;i++)fr[i]=mp[E.free[i]];if(E.jack&&E.jack.sens)E.jack.sens.refs=E.jack.sens.refs.map(function(z){return mp[z]});
  return{K:K,T:E.T,free:fr,Q:E.Q,ll:E.ll,iter:E.iter,conv:E.conv,kq:E.kq,kf:E.kf,used:E.used,hetHap:E.hetHap,empty:E.empty.map(function(t){return mp[t]}),boot:E.boot,jack:E.jack,nref:E.nref,nStarts:E.nStarts,starts:E.starts,startBest:E.startBest,llSpread:E.llSpread,qSpread:E.qSpread,secs:nowS()-t0}}
function adoptCmd(m){if(!DATA||DATA.key!==m.key)throw new Error("data not prepared");var d=DATA,K=m.K,o=m.o||{},so=mkSo(o,o.seeds||[1]),tg=[],pos={},i,p,x,k,E,ti,T,pe,seen,nst=so.starts,nan=function(n){return new Float64Array(n).fill(NaN)},bad="parts do not cover each target exactly once";
  if(!d.roles)throw new Error("the per-target supervised run needs data prepared with roles");for(i=0;i<d.N;i++)if(d.roles[i]<0){pos[i]=tg.length;tg.push(i)}T=tg.length;seen=new Uint8Array(T);
  E={K:K,T:T,free:Int32Array.from(tg),Q:nan(T*K),ll:nan(T),iter:new Int32Array(T),conv:new Uint8Array(T),kq:nan(T),kf:nan(T),used:new Int32Array(T),hetHap:new Float64Array(T),empty:[],boot:null,jack:null,nref:null,nStarts:nst,starts:nst>1?new Array(T).fill(null):null,startBest:new Int32Array(T).fill(-1),llSpread:nan(T),qSpread:nan(T)};
  if(so.boot)E.boot={mean:nan(T*K),se:nan(T*K),lo:nan(T*K),hi:nan(T*K),B:so.boot.B,type:"snp",block:!!so.boot.block,notConverged:0,valid:new Int32Array(T)};
  if(so.jack)E.jack={mean:nan(T*K),se:nan(T*K),G:0,groups:false,nRef:0,type:"refjack",notConverged:0,valid:new Int32Array(T)};
  for(p=0;p<m.parts.length;p++){pe=m.parts[p];if(pe.K!==K||pe.nStarts!==nst||!!pe.boot!==!!E.boot||!!pe.jack!==!!E.jack||(E.boot&&pe.boot.B!==E.boot.B))throw new Error("part does not match the run settings");
    for(x=0;x<pe.T;x++){ti=pos[pe.free[x]];if(ti==null||seen[ti])throw new Error(bad);seen[ti]=1;
      for(k=0;k<K;k++){E.Q[ti*K+k]=pe.Q[x*K+k];if(E.boot){E.boot.mean[ti*K+k]=pe.boot.mean[x*K+k];E.boot.se[ti*K+k]=pe.boot.se[x*K+k];E.boot.lo[ti*K+k]=pe.boot.lo[x*K+k];E.boot.hi[ti*K+k]=pe.boot.hi[x*K+k]}if(E.jack){E.jack.mean[ti*K+k]=pe.jack.mean[x*K+k];E.jack.se[ti*K+k]=pe.jack.se[x*K+k]}}
      E.ll[ti]=pe.ll[x];E.iter[ti]=pe.iter[x];E.conv[ti]=pe.conv[x];E.kq[ti]=pe.kq[x];E.kf[ti]=pe.kf[x];E.used[ti]=pe.used[x];E.hetHap[ti]=pe.hetHap[x];E.startBest[ti]=pe.startBest[x];E.llSpread[ti]=pe.llSpread[x];E.qSpread[ti]=pe.qSpread[x];
      if(E.starts)E.starts[ti]=pe.starts[x];if(E.boot)E.boot.valid[ti]=pe.boot.valid[x];if(E.jack)E.jack.valid[ti]=pe.jack.valid[x]}
    if(E.jack&&pe.jack.sens){if(!E.jack.sens)E.jack.sens={refs:pe.jack.sens.refs,grp:pe.jack.sens.grp,G:pe.jack.sens.G,groups:pe.jack.sens.groups,dq:new Array(T).fill(null)};for(x=0;x<pe.T;x++)E.jack.sens.dq[pos[pe.free[x]]]=pe.jack.sens.dq[x]}
    if(E.boot)E.boot.notConverged+=pe.boot.notConverged;if(E.jack){E.jack.notConverged+=pe.jack.notConverged;E.jack.nRef=pe.jack.nRef;if(pe.jack.G){E.jack.G=pe.jack.G;E.jack.groups=pe.jack.groups}}if(!E.nref&&pe.nref)E.nref=pe.nref}
  for(i=0;i<T;i++){if(!seen[i])throw new Error(bad);if(E.used[i]===0)E.empty.push(tg[i])}
  RES={key:m.key,mode:"sup",byK:{},calc:false};return eachOut(d,K,E,so,{mode:"sup",byK:[]},nowS()-(m.secs||0))}
// m.mode: sup | proj | unsup. m.roles: secili birey basina bilesen numarasi (referans) ya da -1 (hedef; denetimsizde hepsi -1). m.Ks: K listesi (denetimsiz), denetimlide K = bilesen sayisi.
// m.o: {seeds, refQ, tol, maxIter, cv:{folds,seed}|null, boot:{B,type,seed,block}|null, calc:bool, dropAmb}
function runCmd(m){if(!DATA||DATA.key!==m.key)throw new Error("data not prepared");var d=DATA,o=m.o||{},P=mkProg(m.id),mode=m.mode,out={mode:mode,byK:[]},Ks=mode==="unsup"?m.Ks:[m.K],ki,K,S,res,fixed=null,i,t,t0=nowS(),seeds=o.seeds||[1],calcF=null,cm=null;
  RES={key:m.key,mode:mode,byK:{},calc:!!o.calc};
  if(mode!=="unsup"){var rl=d.roles||m.roles;if(d.roles&&m.roles)for(i=0;i<d.N;i++)if(d.roles[i]!==m.roles[i])throw new Error("roles differ from the prepared data");fixed=new Int32Array(d.N);for(i=0;i<d.N;i++)fixed[i]=rl[i]}
  // denetimli kip: varsayilan hedef basina ayri kosu; ortak kosu (butun hedefler tek uyumda) yalniz o.joint ile
  if(mode==="sup"&&!o.joint){if(!d.roles)throw new Error("the per-target supervised run needs data prepared with roles");K=m.K;var so=mkSo(o,seeds);
    // ara kayit (K34 E4): o.only = kosulacak hedefler (yoksa hepsi), o.saved = kayittan gelen tek hedef parcalari, o.resumeBoot = bitmemis hedefin bootstrap kopyalari; sonuc adopt ile birlestirilir
    var tgA=[],ii;for(ii=0;ii<d.N;ii++)if(d.roles[ii]<0)tgA.push(ii);var rest=o.only?Array.from(o.only):tgA,E=rest.length?V.sup_each(A,d,K,Object.assign({},so,eachProg(P,K,o),ckHooks(m.id,o,null),{targets:rest})):null;
    if(!o.saved||!o.saved.length)return eachOut(d,K,E,so,out,t0);var parts=o.saved.slice();if(E)parts.push(partOf(E,null));return adoptCmd({key:m.key,K:K,o:o,parts:parts,secs:nowS()-t0})}
  if(mode==="proj"&&o.calc){if(!CALC)throw new Error("no calculator loaded");cm=V.calc_match(d.snp,d.M,CALC,{dropAmb:o.dropAmb});calcF=cm.F;if(cm.stats.matched===0)throw new Error("no calculator SNP matches the data");}
  for(ki=0;ki<Ks.length;ki++){K=Ks[ki];var tk=nowS(),seedNo=0;
    S=A.prepare({G:d.G,N:d.N,M:d.M,K:K,fixed:mode==="unsup"?null:(mode==="proj"&&o.calc?null:fixed),ploidy:d.ploidy,refQ:mode==="sup"?o.refQ:undefined,hetThr:null});
    var ro={mode:mode,seeds:mode==="unsup"?seeds:[seeds[0]],tol:o.tol,maxIter:o.maxIter,onIter:function(it,ll,inf){P("fit",it,o.maxIter||5000,{K:K,ki:ki,nK:Ks.length,seed:seedNo,ll:ll,kq:inf.kq,kf:inf.kf,dll:inf.dll})}};
    if(mode==="proj"){if(o.calc){ro.F=calcF}else{ro.F=null}}
    if(mode==="unsup"){var runs=[],best=null,s;for(s=0;s<seeds.length;s++){seedNo=s+1;var r1=A.run(S,Object.assign({},ro,{seeds:[seeds[s]]}));runs.push(r1.runs[0]);if(!best||r1.ll>best.ll)best=r1;P("seed",s+1,seeds.length,{K:K,ki:ki,nK:Ks.length,ll:r1.ll})}best.runs=runs;if(!best.conv){var bc=null;runs.forEach(function(q){if(q.conv&&(!bc||q.ll>bc.ll))bc={seed:q.seed,ll:q.ll,iter:q.iter}});best.bestConv=bc}res=best}
    else res=A.run(S,ro);
    var kk=A.kkt(S,res.Q,res.F,{w:res.w,fixF:mode==="proj"}),fst=A.fst(res.F,d.M,K,res.w),item={K:K,ll:res.ll,iter:res.iter,conv:res.conv,kq:kk.q,kf:kk.f,runs:res.runs||null,bestConv:res.bestConv||null,dropped:res.dropped||0,Q:res.Q,free:S.free,fst:fst,llInd:res.llInd?res.llInd:null,nref:Array.from(S.nref),hetHap:S.hetHap,usedSnps:res.w?countW(res.w):d.M,secs:0,calc:cm?cm.stats:null,fstKind:"ratio"};
    if(mode!=="unsup"&&!(mode==="proj"&&o.calc)){var fh2=V.fst_hudson(V.ref_counts(d,K));item.fst=fh2.fst;item.fstKind="hudson";item.fstRaw=fh2.raw;item.fstN=fh2.nsnp}
    if(o.cv&&mode==="unsup"){item.cv=A.cv(S,res,{folds:o.cv.folds,seed:o.cv.seed,tol:o.tol,maxIter:o.maxIter,onFold:function(f,v){P("cv",f,v,{K:K,ki:ki,nK:Ks.length})}});}
    if(o.boot&&o.boot.B>0){var bo={B:o.boot.B,seed:o.boot.seed,mode:mode,tol:o.tol,maxIter:o.maxIter,onRep:function(b,B){P("boot",b,B,{K:K,ki:ki,nK:Ks.length})}};if(o.boot.block){bo.blockOf=d.blocks.id;bo.nBlocks=d.blocks.n}
      item.boot=A.boot(S,res,bo)}
    if(o.jack&&mode!=="unsup"&&!(mode==="proj"&&o.calc))item.jack=A.refJack(S,res,{mode:mode,keep:true,seed:o.boot?o.boot.seed:1,tol:o.tol,maxIter:o.maxIter,onRep:function(g,G){P("jack",g,G,{K:K,ki:ki,nK:Ks.length})}});
    if(item.boot&&mode==="proj")item.boot.conditional=true;
    if(item.jack&&item.jack.dq){var jq=item.jack,nnj=S.T*K,sj={refs:Array.from(S.refIdx),grp:Array.from(jq.grp),G:jq.G,groups:jq.groups,dq:[]},bj,zj,fj;for(fj=0;fj<S.T;fj++){var dzj=new Float32Array(jq.G*K);for(bj=0;bj<jq.G;bj++)for(zj=0;zj<K;zj++)dzj[bj*K+zj]=jq.dq[bj*nnj+fj*K+zj];sj.dq.push(dzj)}jq.sens=sj;delete jq.dq;delete jq.grp}
    var ut=new Int32Array(S.free.length),nd=[],fi,gi,jj,nu2,zz;
    for(fi=0;fi<S.free.length;fi++){gi=S.free[fi];nu2=0;for(jj=0;jj<d.M;jj++)if(d.G[jj*d.N+gi]!==3&&(!res.w||res.w[jj]>0))nu2++;ut[fi]=nu2;if(nu2>0)continue;nd.push(gi);
      for(zz=0;zz<K;zz++){res.Q[fi*K+zz]=NaN;if(item.boot){item.boot.mean[fi*K+zz]=NaN;item.boot.se[fi*K+zz]=NaN;item.boot.lo[fi*K+zz]=NaN;item.boot.hi[fi*K+zz]=NaN}if(item.jack){item.jack.mean[fi*K+zz]=NaN;item.jack.se[fi*K+zz]=NaN}}}
    item.usedT=ut;item.noData=nd;
    item.secs=nowS()-tk;RES.byK[K]={F:Float32Array.from(res.F),w:res.w,K:K,Q:res.Q,free:S.free};out.byK.push(item);}
  out.secs=nowS()-t0;out.M=d.M;out.N=d.N;return out}
// ---------------------------------------------------------------- disa aktarim: referans alel sayimlari (AN / AC); P_ref dosyasindan ayri
function keyChk(m){if(m.run!=null)return;if(!DATA)throw new Error("data not prepared");if(m.key&&DATA.key!==m.key)throw new Error("the prepared data has changed since this run; run again to export")}
function snpsCmd(m){keyChk(m);var d=DATA,L=["SNP\tCHR\tPOS\tA1\tA2"],r;for(r=0;r<d.M;r++)L.push(d.snp.id[r]+"\t"+d.snp.chrom[r]+"\t"+d.snp.ppos[r]+"\t"+V.allele(d.snp,r,0)+"\t"+V.allele(d.snp,r,1));return{tsv:L.join("\n")+"\n",n:d.M}}
function countsCmd(m){keyChk(m);var d=DATA,K=m.K,pm=m.perm||null,cn,c2,r,k,nq=0;if(!d.roles)throw new Error("allele counts need reference individuals");cn=V.ref_counts(d,K);
  if(pm){c2={K:K,M:cn.M,AN:new Float64Array(cn.M*K),AC:new Float64Array(cn.M*K)};for(r=0;r<cn.M;r++)for(k=0;k<K;k++){c2.AN[r*K+k]=cn.AN[r*K+pm[k]];c2.AC[r*K+k]=cn.AC[r*K+pm[k]]}cn=c2}
  for(r=0;r<cn.M;r++){for(k=0;k<K;k++)if(!(cn.AN[r*K+k]>0)){nq++;break}}
  return{tsv:V.counts_tsv(d.snp,cn,m.names,{title:m.title,lines:(m.lines||[]).concat(["SNPs: "+cn.M+"; SNPs without any observation in at least one group: "+nq])}),label:"counts",n:cn.M,noObs:nq}}
// ---------------------------------------------------------------- kosu arsivi (K33, biriken modeller)
// Is iscisi iptalde sonlandirildigi icin sakli kosularin verisi ayri bir arsiv iscisinde tutulur. dump: is iscisi son kosunun hazirlanmis verisinin ve sonuc kaydinin KOPYASINI verir (noData: veri gonderilmez, yalniz kayit).
// keep: arsiv iscisi kopyayi kosu kimligiyle saklar; ayni hazirlik anahtarli veri tek kopya tutulur. drop: kaydi birakir, baska kosunun kullanmadigi veriyi siler. withRun: bir komutu sakli kosunun verisiyle calistirir.
var KD={},KB={};
function bufsOf(o){var acc=[],seen=new Set();(function w(x){var i,k;if(!x||typeof x!=="object"||seen.has(x))return;seen.add(x);if(x instanceof ArrayBuffer){acc.push(x);return}if(ArrayBuffer.isView(x)){if(!seen.has(x.buffer)){seen.add(x.buffer);acc.push(x.buffer)}return}if(x instanceof Map){x.forEach(function(v){w(v)});return}if(Array.isArray(x)){if(x.length&&typeof x[0]!=="object")return;for(i=0;i<x.length;i++)w(x[i]);return}for(k in x)w(x[k])})(o);return acc}
function bytesOf(o){var b=bufsOf(o),n=0,i;for(i=0;i<b.length;i++)n+=b[i].byteLength;return n}
function dumpCmd(m){if(!DATA||!RES)throw new Error("no run to keep");var r=Object.assign({},RES),k,out;if(r.opt){r.opt=Object.assign({},r.opt);for(k in r.opt)if(typeof r.opt[k]==="function")r.opt[k]=null}out={key:DATA.key,d:m.noData?null:DATA,r:r};if(typeof structuredClone==="function"){out=structuredClone(out);out._tr=bufsOf(out)}return out}
function arcInfo(){var k,n=0,nd=0,b=0;for(k in ARS){n++;b+=ARS[k].rb}for(k in KD){nd++;b+=KB[k]}return{kept:n,datas:nd,bytes:b}}
function keepCmd(m){if(m.d){KD[m.key]=m.d;KB[m.key]=bytesOf(m.d)}if(!KD[m.key])throw new Error("the prepared data of this run was not sent");ARS[m.run]={key:m.key,r:m.r,rb:bytesOf(m.r)};return arcInfo()}
// iki arsiv kosusunun hazirlanmis SNP kumeleri (anahtar kromozom:konum:kimlik): ortak, yalniz A'da, yalniz B'de; ornek en cok 20
function snpcmpCmd(m){var a=ARS[m.a],b=ARS[m.b];if(!a||!b)throw new Error("the data of a run is no longer kept");var da=KD[a.key],db=KD[b.key],ka=function(d,r){return d.snp.chrom[r]+":"+d.snp.ppos[r]+":"+d.snp.id[r]},sa=new Set(),sb=new Set(),i,n=0,oa=[],ob=[];
  for(i=0;i<da.M;i++)sa.add(ka(da,i));for(i=0;i<db.M;i++){var z=ka(db,i);sb.add(z);if(sa.has(z))n++;else if(ob.length<20)ob.push(db.snp.id[i])}for(i=0;i<da.M;i++)if(!sb.has(ka(da,i))&&oa.length<20)oa.push(da.snp.id[i]);
  return{ma:da.M,mb:db.M,common:n,onlyA:da.M-n,onlyB:db.M-n,exA:oa,exB:ob}}
function dropCmd(m){var k,u={};if(m.run==null){ARS={};KD={};KB={}}else{delete ARS[m.run];for(k in ARS)u[ARS[k].key]=1;for(k in KD)if(!u[k]){delete KD[k];delete KB[k]}}return arcInfo()}
function withRun(m,fn){if(m.run==null)return fn(m);var a=ARS[m.run],sd=DATA,sr=RES;if(!a)throw new Error("the data of this run is no longer kept");DATA=KD[a.key];RES=a.r;try{return fn(m)}finally{DATA=sd;RES=sr}}
// ---------------------------------------------------------------- SNP eksikligi sinirlarinin karsilastirmasi (K31): ayni suzgeclerle, verilen sinirlarda hedef basina kullanilabilir SNP ve grup kapsami.
// Hazirlanan veriyi degistirmez; genotipler bellekteki ham veriden yeniden suzulur. Bir sinirda SNP kalmazsa o satir hata metniyle doner.
async function compareCmd(m){var out=[],hk=hamKey(m),i,g,d,tq,K=0,flt;if(!m.roles)throw new Error("the comparison needs reference individuals");for(i=0;i<m.roles.length;i++)if(m.roles[i]>=K)K=m.roles[i]+1;if(!HAM||HAM.key!==hk)HAM={key:hk,raw:{}};var xt=await extAll(m,null);
  for(i=0;i<m.genos.length;i++){g=m.genos[i];try{if(DATA&&DATA.key===m.key&&m.flt.geno===g)d=DATA;else{flt=Object.assign({},m.flt,{geno:g});d=await V.adx_prepare({geno:rdr(m.files.geno),snp:rdr(m.files.snp),ind:rdr(m.files.ind)},{cols:m.cols,roles:m.roles},flt,prepOpt(m,xt,null))}
      tq=V.target_quality(d,K);out.push({geno:g,M:d.M,targets:tq.targets.map(function(t){return{i:t.i,m:t.m,lt10:t.groups.map(function(q){return q.lt10}),med:t.groups.map(function(q){return q.an.med}),imbalance:t.imbalance}})})}catch(e){out.push({geno:g,M:0,error:emsg(e),targets:[]})}d=null}
  return{K:K,rows:out}}
function countW(w){var n=0;for(var j=0;j<w.length;j++)if(w[j]>0)n++;return n}
// ---------------------------------------------------------------- disa aktarim: P (hesaplayici)
// m.which: "ref" (P_ref: yalniz referanslardan sayilan frekanslar; butun hedefler icin ortak) | "fit" (P_fit: kosuda fiilen kestirilen frekanslar). Iki matris birbirinin yerine sunulmaz; dosyanin ilk satirlari hangisi oldugunu yazar.
// Hedef basina denetimli kosuda P_fit hedefe ozgudur: m.target (secili bireyler icindeki sira) zorunludur; kosu o hedef icin ayni ayarlarla yinelenir (belirlenimci) ve yalniz hedefin kullandigi SNP'ler yazilir.
function exportCalc(m){if(!RES)throw new Error("no result");var d=DATA,K=m.K,which=m.which||(RES.each?"ref":"fit"),pm=m.perm||null,lines=(m.lines||[]).slice(),rows=[],get,r,k,x,label,tid=null,info2,F2;
  if(which==="ref"){if(!d.roles)throw new Error("P_ref needs reference individuals");var rf=V.ref_freq(d,K,A.LO,A.HI);for(r=0;r<d.M;r++)if(rf.ok[r])rows.push(r);get=function(x,k){return rf.F[rows[x]*K+k]};label="P_ref";
    lines.unshift("matrix: P_ref - allele frequencies counted from the reference individuals only (ploidy-weighted allele counts: a pseudo-haploid individual counts one allele, a diploid individual two); not estimated together with any target","SNPs without any observation in at least one component are not written (their frequency is unknown, not zero): "+rf.missing)}
  else if(RES.each){var ti=RES.free.indexOf(m.target);if(ti<0)throw new Error("P_fit of a per-target run needs a target of this run");var E=V.sup_each(A,d,K,Object.assign({},RES.opt,{targets:[m.target],keepF:true,boot:null,jack:null,onIter:null,onStage:null,pick:RES.opt.starts>1?RES.startBest[ti]:null}));if(!E.F[0])throw new Error("the target has no observed SNP");
    var Fs=E.F[0],rw=E.rows[0];for(x=0;x<rw.length;x++)rows.push(rw[x]);get=function(x,k){return Fs[x*K+k]};label="P_fit";tid=d.ids[m.target];
    lines.unshift("matrix: P_fit - frequencies estimated in the supervised run of ONE target together with the references (not P_ref; specific to this target)","target: "+tid+" ("+d.pops[m.target]+"); SNPs observed in this target: "+rw.length)}
  else{if(!RES.byK[K])throw new Error("no result for K="+K);var R=RES.byK[K],F=R.F;for(r=0;r<d.M;r++){if(R.w&&!(R.w[r]>0))continue;rows.push(r)}get=function(x,k){return F[rows[x]*K+k]};
    if(RES.mode==="proj"){label=RES.calc?"P_calc":"P_ref";lines.unshift(RES.calc?"matrix: P of the loaded calculator file (as used in this projection)":"matrix: P_ref - allele frequencies counted from the reference individuals only (ploidy-weighted allele counts), as used in this projection")}
    else{label="P_fit";lines.unshift("matrix: P_fit - frequencies estimated in this run ("+(RES.mode==="sup"?"supervised, all "+R.free.length+" free individuals fitted together":"unsupervised")+"); not P_ref")}}
  info2={id:[],chrom:new Int32Array(rows.length),ppos:new Float64Array(rows.length),gpos:new Float64Array(rows.length),a1:new Uint8Array(rows.length),a2:new Uint8Array(rows.length),odd:new Map()};F2=new Float64Array(rows.length*K);
  for(x=0;x<rows.length;x++){r=rows[x];for(k=0;k<K;k++)F2[x*K+k]=get(x,pm?pm[k]:k);info2.id.push(d.snp.id[r]);info2.chrom[x]=d.snp.chrom[r];info2.ppos[x]=d.snp.ppos[r];info2.gpos[x]=d.snp.gpos[r];info2.a1[x]=d.snp.a1[r];info2.a2[x]=d.snp.a2[r];if(d.snp.odd.has(r))info2.odd.set(x,d.snp.odd.get(r))}
  var out;if(m.format==="admixture")out=V.calc_admixture(info2,F2,rows.length,K);else out={tsv:V.calc_tsv(info2,F2,rows.length,K,m.names,{title:m.title,lines:lines})};
  out.label=label;out.target=tid;out.n=rows.length;out.note=lines[0];return out}
// ---------------------------------------------------------------- zip ve xlsx yazici (DATES by mozy70 v1.1 iscisinden, degistirilmeden)
var CRCT=null;
function enc(s){return new TextEncoder().encode(s)}
function crc32(u){var c,i,n,t=CRCT;if(!t){t=CRCT=new Uint32Array(256);for(n=0;n<256;n++){c=n;for(i=0;i<8;i++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}}c=0xFFFFFFFF;for(i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function dosTime(d){return{t:(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),d:((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()}}
function zipBuild(ents,when){var parts=[],cd=[],off=0,i,e,nm,h,c,dt=dosTime(when),cs=0,v;if(ents.length>65000)throw new Error("zip: too many files ("+ents.length+")");
  for(i=0;i<ents.length;i++){e=ents[i];nm=enc(e.name);c=crc32(e.data);h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt.t,true);h.setUint16(12,dt.d,true);h.setUint32(14,c,true);h.setUint32(18,e.data.length,true);h.setUint32(22,e.data.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);parts.push(new Uint8Array(h.buffer),nm,e.data);cd.push({nm:nm,c:c,n:e.data.length,off:off});off+=30+nm.length+e.data.length;if(off>0xFFF00000)throw new Error("zip: output larger than 4 GB")}
  for(i=0;i<cd.length;i++){v=cd[i];h=new DataView(new ArrayBuffer(46));h.setUint32(0,0x02014b50,true);h.setUint16(4,20,true);h.setUint16(6,20,true);h.setUint16(8,0x0800,true);h.setUint16(10,0,true);h.setUint16(12,dt.t,true);h.setUint16(14,dt.d,true);h.setUint32(16,v.c,true);h.setUint32(20,v.n,true);h.setUint32(24,v.n,true);h.setUint16(28,v.nm.length,true);h.setUint32(42,v.off,true);parts.push(new Uint8Array(h.buffer),v.nm);cs+=46+v.nm.length}
  h=new DataView(new ArrayBuffer(22));h.setUint32(0,0x06054b50,true);h.setUint16(8,cd.length,true);h.setUint16(10,cd.length,true);h.setUint32(12,cs,true);h.setUint32(16,off,true);parts.push(new Uint8Array(h.buffer));return parts}
function joinParts(parts){var n=0,i,o,u;for(i=0;i<parts.length;i++)n+=parts[i].length;u=new Uint8Array(n);o=0;for(i=0;i<parts.length;i++){u.set(parts[i],o);o+=parts[i].length}return u}
function xesc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"")}
function colName(i){var s="";i++;while(i>0){s=String.fromCharCode(65+(i-1)%26)+s;i=Math.floor((i-1)/26)}return s}
function sheetXml(sh){var o=['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'],r,c,row,v,cells,i,st;
  if(sh.widths){o.push("<cols>");for(i=0;i<sh.widths.length;i++)o.push('<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+sh.widths[i]+'" customWidth="1"/>');o.push("</cols>")}o.push("<sheetData>");
  for(r=0;r<sh.rows.length;r++){row=sh.rows[r];cells=[];st=sh.bold&&sh.bold.indexOf(r)>=0?' s="1"':"";for(c=0;c<row.length;c++){v=row[c];if(v==null||v==="")continue;if(typeof v==="number"&&isFinite(v))cells.push('<c r="'+colName(c)+(r+1)+'"'+st+"><v>"+String(v)+"</v></c>");else cells.push('<c r="'+colName(c)+(r+1)+'" t="inlineStr"'+st+'><is><t xml:space="preserve">'+xesc(typeof v==="number"?"NA":v)+"</t></is></c>")}o.push('<row r="'+(r+1)+'">'+cells.join("")+"</row>")}
  o.push("</sheetData></worksheet>");return o.join("")}
function xlsxBuild(sheets,when){var X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ct=[X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'],wb=[X+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'],rl=[X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'],ents=[],i;
  for(i=0;i<sheets.length;i++){ct.push('<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>');wb.push('<sheet name="'+xesc(sheets[i].name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>');rl.push('<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>')}
  rl.push('<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');ct.push("</Types>");wb.push("</sheets></workbook>");
  ents.push({name:"[Content_Types].xml",data:enc(ct.join(""))},{name:"_rels/.rels",data:enc(X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')},{name:"xl/workbook.xml",data:enc(wb.join(""))},{name:"xl/_rels/workbook.xml.rels",data:enc(rl.join(""))});
  ents.push({name:"xl/styles.xml",data:enc(X+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')});
  for(i=0;i<sheets.length;i++)ents.push({name:"xl/worksheets/sheet"+(i+1)+".xml",data:enc(sheetXml(sheets[i]))});return zipBuild(ents,when)}
function xlsxCmd(m){return joinParts(xlsxBuild(m.sheets,new Date(m.when||Date.now())))}
function zipCmd(m){return joinParts(zipBuild(m.files.map(function(f){return{name:f.name,data:typeof f.data==="string"?enc(f.data):f.data}}),new Date(m.when||Date.now())))}
self.onmessage=function(ev){var m=ev.data,p;
  try{if(m.cmd==="ping")p=Promise.resolve({engine:A.VER,data:V.VERSION,ext:X?X.VERSION:null});else if(m.cmd==="ext")p=extCmd(m);else if(m.cmd==="labels")p=labels(m);else if(m.cmd==="check")p=check(m);else if(m.cmd==="prep")p=prep(m);else if(m.cmd==="calc")p=loadCalc(m);else if(m.cmd==="run")p=Promise.resolve(runCmd(m));else if(m.cmd==="export")p=Promise.resolve(withRun(m,exportCalc));else if(m.cmd==="counts")p=Promise.resolve(withRun(m,countsCmd));else if(m.cmd==="snps")p=Promise.resolve(withRun(m,snpsCmd));else if(m.cmd==="dump")p=Promise.resolve(dumpCmd(m));else if(m.cmd==="keep")p=Promise.resolve(keepCmd(m));else if(m.cmd==="drop")p=Promise.resolve(dropCmd(m));else if(m.cmd==="compare")p=compareCmd(m);else if(m.cmd==="slices")p=Promise.resolve(slicesCmd(m));else if(m.cmd==="runSlice")p=Promise.resolve(runSliceCmd(m));else if(m.cmd==="adopt")p=Promise.resolve(adoptCmd(m));else if(m.cmd==="snpcmp")p=Promise.resolve(snpcmpCmd(m));else if(m.cmd==="xlsx")p=Promise.resolve(xlsxCmd(m));else if(m.cmd==="zip")p=Promise.resolve(zipCmd(m));else p=Promise.reject(new Error("unknown command: "+m.cmd))}catch(e){p=Promise.reject(e)}
  p.then(function(r){var tr=null;if(r&&r._tr){tr=r._tr;delete r._tr}if(tr)postMessage({t:"res",id:m.id,r:r},tr);else postMessage({t:"res",id:m.id,r:r})},function(e){postMessage({t:"err",id:m.id,msg:emsg(e)})})};
