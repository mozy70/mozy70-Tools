// ADMIXTURE by mozy70 v@@VER@@ - arayuz betigi (TR + EN metinler sozlukte). Butun kimlik ve siniflar adx onekli; arayuz #adx-root altinda.
(function(){"use strict";
var $=function(id){return document.getElementById(id)},ROOT=$("adx-root"),MOTOR=$("adx-motor").textContent,ISCI=$("adx-isci").textContent,VER="@@VER@@",BUILD="@@BUILD@@",PLOTLY_VER="@@PLOTLY@@",SETEXT=["bed","bim","fam","pedind","geno","snp","ind"],TABS=["data","model","results","console","help"];
var PAL=["#4e79a7","#f28e2b","#e15759","#76b7b2","#59a14f","#edc948","#b07aa1","#ff9da7","#9c755f","#bab0ac","#1f77b4","#ff7f0e","#2ca02c","#d62728","#9467bd","#8c564b","#e377c2","#7f7f7f","#bcbd22","#17becf"];
var PDEF={ploidy:"auto",het:"0.01",refQ:"pure",geno:"1",maf:"0",ld:false,ldw:"200",lds:"25",ldr2:"0.4",cv:true,folds:"5",bootB:"0",bootBlock:true,blockSize:"5",jack:false,tol:"0.0001",maxIter:"5000",seed:"1",seeds:"10",kmin:"2",kmax:"6",dropAmb:true,cover:true,joint:false,profil:"",starts:"1",coverFrac:false,coverFracV:"0.5",pool:true,cover10:false,dual:false,ckpt:false};
var S={subs:[],stT:null,lang:"tr",theme:"dark",tab:"data",caps:{},fatal:null,w:null,wver:null,seq:0,pend:{},gen:0,set:null,sets:[],lab:null,labSrc:"fid",check:null,busy:"",prog:null,log:[],tbl:{},
  mode:"sup",comps:[],act:0,tg:{labs:[],ids:[]},un:{labs:[],ids:[]},par:Object.assign({},PDEF),ldTouched:false,pSrc:"ref",calc:null,calcFiles:null,pre:null,preKey:"",run:null,rk:null,names:{},plMan:{},exT:null,pool:false,mfilter:null,job:"",jobT0:0,jobInfo:{},rv:{sort:"label",refs:false,ids:true,pngProf:true,pngTab:false},genoTouched:false,dualing:false,cmp:null,runs:[],runSeq:0,cmpSel:[],cmpSnp:{},base:null,ext:[],extOn:false,extNow:"",lfiles:[],vl:new Map(),vsel:new Set(),vtext:"",vonly:false,vlUndo:null,dfilter:null,excl:null,dupCh:{},dualDup:null,models:[],mdlCur:0,mdlMsg:null,arc:null,arcKeys:{},arcInfo:null,pngLast:null};
var IC={data:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',model:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 8.3l3.9 7.4M17 8.3l-3.9 7.4"/>',results:'<path d="M4 4v16h16"/><rect x="7" y="10" width="3" height="7"/><rect x="12" y="6" width="3" height="11"/><rect x="17" y="12" width="3" height="5"/>',console:'<path d="M5 7l5 5-5 5M12 18h7"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',folder:'<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',play:'<path d="M7 5l12 7-12 7z"/>',check:'<path d="M5 12l4 4 10-10"/>',down:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
// ---------------------------------------------------------------- yardimcilar
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p}
function clr(e){while(e.firstChild)e.removeChild(e.firstChild);return e}
function t(){var a=[S.lang];a.push.apply(a,arguments);return adx_t.apply(null,a)}
function te(){var a=["en"];a.push.apply(a,arguments);return adx_t.apply(null,a)}
function nf(d){return new Intl.NumberFormat(S.lang,{numberingSystem:"latn",minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function fi(n){return n==null||n!==n?"–":nf(0).format(n)}
function fn(x,d){return x==null||x!==x?"–":nf(d).format(x)}
function fen(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",")}
function fe(x,d){return x==null||x!==x?"NA":(Math.abs(x)>0&&Math.abs(x)<1e-3?x.toExponential(2):x.toFixed(d==null?4:d))}
function p2(n){return(n<10?"0":"")+n}
function ts(){var d=new Date();return p2(d.getHours())+":"+p2(d.getMinutes())+":"+p2(d.getSeconds())}
function stamp(d){return d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+"_"+p2(d.getHours())+p2(d.getMinutes())+p2(d.getSeconds())}
function whenTxt(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+" "+p2(d.getHours())+":"+p2(d.getMinutes())+":"+p2(d.getSeconds())}
function ic(name){var s=el("span","adx-ic");s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[name]+"</svg>";return s}
function box(kind,txt){return el("div","adx-box"+(kind?" adx-box-"+kind:""),txt)}
function btn(txt,cls,fn,icn){var b=el("button","adx-btn"+(cls?" "+cls:""));b.type="button";if(icn)b.appendChild(ic(icn));b.appendChild(el("span",null,txt));if(fn)b.addEventListener("click",fn);return b}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function num(v,lo,hi,int){var x=Number(String(v).trim().replace(",","."));if(!isFinite(x))return NaN;if(int&&Math.floor(x)!==x)return NaN;if(lo!=null&&x<lo)return NaN;if(hi!=null&&x>hi)return NaN;return x}
function safeName(s){return String(s).replace(/[^A-Za-z0-9._-]+/g,"_").replace(/^_+|_+$/g,"").slice(0,60)||"x"}
function download(blob,name){var a=document.createElement("a"),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove()},4000)}
function textBlob(s,type){return new Blob([s],{type:type||"text/plain;charset=utf-8"})}
// ---------------------------------------------------------------- konsol ve bildirimler (konsol Ingilizce)
function log(msg){S.log.push(ts()+"  "+msg);if(S.log.length>3000)S.log.splice(0,S.log.length-3000);var c=$("adx-console");if(c){c.textContent=S.log.join("\n");c.scrollTop=c.scrollHeight}}
function toast(msg,kind){var d=el("div","adx-toast"+(kind?" adx-toast-"+kind:""),msg),h=$("adx-toasts");d.addEventListener("click",function(){d.remove()});h.appendChild(d);while(h.childNodes.length>4)h.removeChild(h.firstChild);setTimeout(function(){d.remove()},kind==="err"?12000:6000)}
// ---------------------------------------------------------------- isci
function mkWorker(){var u=URL.createObjectURL(new Blob([MOTOR,"\n",ISCI],{type:"text/javascript"})),w=new Worker(u);w._u=u;
  w.onmessage=function(e){var m=e.data,p=S.pend[m.id];if(!p)return;if(m.t!=="res"&&m.t!=="err"){if(p.prog)p.prog(m);return}delete S.pend[m.id];if(m.t==="res")p.res(m.r);else p.rej(new Error(m.msg))};
  w.onerror=function(e){var k,p=S.pend;S.pend={};for(k in p)p[k].rej(new Error(e.message||"worker error"));log("Worker error: "+(e.message||"?"))};return w}
function killWorker(){var k,p=S.pend;S.pend={};S.pre=null;S.preKey="";if(S.w){try{S.w.terminate()}catch(e){}try{URL.revokeObjectURL(S.w._u)}catch(e){}S.w=null}for(k in p)p[k].rej(new Error("cancelled"))}
function call(cmd,o,prog,transfer){if(!S.w)S.w=mkWorker();var id=++S.seq,m=Object.assign({cmd:cmd,id:id},o||{});return new Promise(function(res,rej){S.pend[id]={res:res,rej:rej,prog:prog||null};try{S.w.postMessage(m,transfer||[])}catch(e){delete S.pend[id];rej(e)}})}
// ---------------------------------------------------------------- yetenek denetimi
function capsCheck(){var c=S.caps;c.worker=typeof Worker==="function"&&typeof Blob==="function"&&!!(self.URL&&URL.createObjectURL);c.file=typeof File==="function"&&typeof Blob.prototype.slice==="function"&&typeof Blob.prototype.arrayBuffer==="function";c.td=typeof TextDecoder==="function";c.fsa=typeof self.showDirectoryPicker==="function";c.plotly=typeof Plotly!=="undefined";
  var miss=[];if(!c.worker)miss.push("Web Worker");if(!c.file)miss.push("File API");if(!c.td)miss.push("TextDecoder");return miss}
function fatal(msg){S.fatal=msg;var f=$("adx-fatal");clr(f);f.appendChild(box("err",msg));log("FATAL: "+msg)}
// ---------------------------------------------------------------- set bulma: dosya listesinden tam setler (PLINK: .bed + .bim + .fam / .pedind; EIGENSTRAT ailesi: .geno + .snp + .ind)
function resolveSets(files){var g={},order=[],sets=[],miss=[],rest=[],i,f,m,k,p,q,n=0;
  for(i=0;i<files.length;i++){f=files[i];m=/^(.*)\.([^.]+)$/.exec(f.name);if(!m||SETEXT.indexOf(m[2].toLowerCase())<0){rest.push(f);continue}n++;k=m[1];if(!g[k]){g[k]={};order.push(k)}if(!g[k][m[2].toLowerCase()])g[k][m[2].toLowerCase()]=f}
  for(i=0;i<order.length;i++){k=order[i];p=g[k];q=p.fam||p.pedind;
    if(p.bed&&p.bim&&q)sets.push({family:"plink",prefix:k,files:{geno:p.bed,snp:p.bim,ind:q}});else if(p.bed||p.bim)miss.push(k+(p.bed?"":".bed")+(p.bed&&!p.bim?".bim":"")+(p.bed&&p.bim?".fam":""));
    if(p.geno&&p.snp&&p.ind)sets.push({family:"eig",prefix:k,files:{geno:p.geno,snp:p.snp,ind:p.ind}});else if(p.geno||p.snp||(p.ind&&!p.bed&&!p.bim))miss.push(k+(p.geno?(p.snp?".ind":".snp"):".geno"))}
  return{sets:sets,missing:miss,nset:n,rest:rest}}
function offerSets(r){S.sets=r.sets;if(!r.sets.length){toast(r.nset?t("set_err_missing",r.missing.join(", ")):t("set_err_none"),"err");log("No complete dataset in the selection"+(r.missing.length?" (missing: "+r.missing.join(", ")+")":""));renderData();return}
  if(r.sets.length===1)loadSet(r.sets[0]);else{toast(t("set_multi",fi(r.sets.length)));log(r.sets.length+" datasets found; waiting for the user's choice");renderData()}}
async function pickDir(){var h,files=[],e,m;try{h=await self.showDirectoryPicker({mode:"read",id:"admxset"})}catch(x){return}
  try{for await(e of h.values()){if(e.kind!=="file")continue;m=/\.([^.]+)$/.exec(e.name);if(!m||SETEXT.indexOf(m[1].toLowerCase())<0)continue;files.push(await e.getFile())}}catch(x){toast(t("dir_err",x.message),"err");return}
  log("Folder opened: "+h.name+" ("+files.length+" dataset files)");offerSets(resolveSets(files))}
// ---------------------------------------------------------------- set yukleme
function labelKind(){var s=S.set;return s.family==="plink"?(S.labSrc==="col6"?"pedind":"fam"):"ind"}
function setFiles(){var f=S.set.files;return{geno:f.geno,snp:f.snp,ind:f.ind}}
function fmtName(k){return k==="plink"?"PLINK":(k==="packed"?"PACKEDANCESTRYMAP":(k==="eigenstrat"?"EIGENSTRAT":(k==="tgeno"?"TGENO":k)))}
function resetModel(){S.comps=[];S.pool=false;S.mfilter=null;S.plMan={};S.exT=null;S.act=-1;S.tg={labs:[],ids:[]};S.un={labs:[],ids:[]};selReset();S.mdlMsg=null;S.calc=null;S.calcFiles=null;S.pSrc="ref"}
function loadSet(set){if(S.fatal)return;S.gen++;killWorker();S.set=set;S.lab=null;S.base=null;S.ext=[];S.lfiles=[];S.vl=new Map();S.vsel=new Set();S.vtext="";S.vonly=false;S.vlUndo=null;S.dfilter=null;S.check=null;S.tbl={};S.busy="";S.prog=null;resetModel();S.labSrc=set.family==="plink"&&/\.pedind$/i.test(set.files.ind.name)?"col6":"fid";
  var f=set.files;log("Dataset selected: "+set.prefix+" ("+f.geno.name+" "+fen(f.geno.size)+" B, "+f.snp.name+" "+fen(f.snp.size)+" B, "+f.ind.name+" "+fen(f.ind.size)+" B)");renderAll();readLabels(true).then(function(ok){if(ok)runCheck()})}
async function readLabels(first){var g=S.gen,r;if(!S.set)return false;
  try{r=await call("labels",{files:setFiles(),label_kind:labelKind(),popmap:null})}catch(e){if(g!==S.gen||e.message==="cancelled")return false;toast(t("set_err_read",e.message),"err");log("Label file could not be read: "+e.message);S.lab=null;S.base=null;renderAll();return false}
  if(g!==S.gen)return false;S.base=r;if(first)S.tbl={};buildLab();log("Labels read: "+fen(r.n)+" individuals, "+fen(new Set(r.pop).size)+" labels (source: "+(r.kind==="fam"?"FID":(r.kind==="pedind"?"column 6":".ind column 3"))+")"+(r.dup?"; duplicated IDs: "+fen(r.dup):""));
  if(first)toast(t("set_loaded",S.set.prefix,fi(r.n),fi(S.lab.rows.length)));renderAll();return true}
async function runCheck(){var g=S.gen,r;if(!S.set||S.fatal)return;S.busy="check";S.check=null;renderData();
  try{r=await call("check",{files:setFiles(),label_kind:labelKind(),numchrom:22},function(m){if(g!==S.gen)return;S.prog=m;renderProg()})}catch(e){if(g!==S.gen||e.message==="cancelled")return;S.busy="";S.check={ok:false,err:e.message};log("Dataset check failed: "+e.message);toast(t("check_fail",e.message),"err");renderAll();return}
  if(g!==S.gen)return;S.busy="";S.check=r;
  if(r.ok)log("Dataset check finished in "+r.secs.toFixed(1)+" s: "+fmtName(r.kind)+", "+fen(r.n_snp)+" SNPs in file, "+fen(r.chrom_n.auto)+" on chromosomes 1-22; integrity "+(r.integrity?"MISMATCH: "+r.integrity:"OK"));else log("Dataset check stopped: "+r.err);
  if(r.ok&&!r.integrity)toast(t("check_done",fn(r.secs,1)));else toast(r.err==="tgeno"?t("set_err_tgeno"):t("check_fail",r.integrity||r.err),"err");renderAll()}
// ---------------------------------------------------------------- tablo bileseni (arama, siralama, sayfalama; durum S.tbl[key])
function nz(v){return typeof v==="number"&&isFinite(v)?v:-1e300}
function tableView(host,key,cols,rows,o){o=o||{};var st=S.tbl[key]||(S.tbl[key]={q:"",sort:o.sort||null,dir:o.dir||1,page:0}),ps=o.pageSize||12,top=el("div","adx-tbl-top"),inp=el("input","adx-input"),wrap=el("div","adx-tblwrap"),tb=el("table","adx-tbl"+(o.onRow?" adx-click":"")),thead=el("thead"),tbody=el("tbody"),foot=el("div","adx-tbl-foot"),info=el("span","adx-muted"),pager=el("div","adx-pager"),hr=el("tr"),view=[];
  inp.type="search";inp.value=st.q;inp.setAttribute("aria-label",t("dt_search"));add(top,el("span",null,t("dt_search")),inp);
  cols.forEach(function(c){var th=el("th",c.num?"num":null,c.title);if(c.tip)th.title=c.tip;if(c.key)th.addEventListener("click",function(){if(st.sort===c.key)st.dir=-st.dir;else{st.sort=c.key;st.dir=c.num?-1:1}st.page=0;draw()});else th.style.cursor="default";hr.appendChild(th)});
  add(thead,hr);add(tb,thead,tbody);add(wrap,tb);add(foot,info,pager);if(!o.noSearch)host.appendChild(top);add(host,wrap,foot);
  function compute(){var q=st.q.trim().toLowerCase(),i,j,r,hit,c=null,src=o.rowsFor?o.rowsFor(st.q):rows;view=[];for(i=0;i<src.length;i++){r=src[i];if(q){hit=false;for(j=0;j<cols.length;j++)if(cols[j].key&&String(r[cols[j].key]).toLowerCase().indexOf(q)>=0){hit=true;break}if(!hit)continue}view.push(r)}
    if(st.sort){for(j=0;j<cols.length;j++)if(cols[j].key===st.sort)c=cols[j];if(c)view.sort(function(a,b){var x=a[c.key],y=b[c.key];return st.dir*(c.num?nz(x)-nz(y):(x<y?-1:(x>y?1:0)))})}}
  function pbtn(txt,page,on,dis){var b=el("button",on?"adx-on":null,txt);b.type="button";b.disabled=!!dis;b.addEventListener("click",function(){st.page=page;drawBody()});return b}
  function drawBody(){var np=Math.max(1,Math.ceil(view.length/ps)),a,b,i,j,r,tr,td,lo,hi;if(st.page>=np)st.page=np-1;a=st.page*ps;b=Math.min(view.length,a+ps);clr(tbody);
    for(i=a;i<b;i++){r=view[i];tr=el("tr",o.isSel&&o.isSel(r)?"adx-sel":null);for(j=0;j<cols.length;j++){if(cols[j].render){td=el("td",(cols[j].num?"num ":"")+"adx-act");td.appendChild(cols[j].render(r))}else{td=el("td",cols[j].num?"num":null,cols[j].fmt?cols[j].fmt(r[cols[j].key],r):(cols[j].num?fi(r[cols[j].key]):String(r[cols[j].key])));td.title=td.textContent}tr.appendChild(td)}if(o.onRow)(function(row){tr.addEventListener("click",function(){o.onRow(row)})})(r);tbody.appendChild(tr)}
    if(!view.length){tr=el("tr");td=el("td","adx-muted",t("dt_zero"));td.colSpan=cols.length;tr.appendChild(td);tbody.appendChild(tr)}
    info.textContent=view.length?t("dt_info",fi(a+1),fi(b),fi(view.length)):"";clr(pager);if(np>1){pager.appendChild(pbtn("‹",st.page-1,false,st.page===0));lo=Math.max(0,Math.min(st.page-2,np-5));hi=Math.min(np,lo+5);if(lo>0)pager.appendChild(pbtn("1",0,false,false));for(i=lo;i<hi;i++)pager.appendChild(pbtn(String(i+1),i,i===st.page,false));if(hi<np)pager.appendChild(pbtn(fi(np),np-1,false,false));pager.appendChild(pbtn("›",st.page+1,false,st.page>=np-1))}}
  function draw(){compute();drawBody();if(o.onDraw)o.onDraw(st.q,view)}
  inp.addEventListener("input",function(){st.q=inp.value;st.page=0;draw()});draw();return{redraw:drawBody,draw:draw}}
function stat(cls,lbl,val,sub){var d=el("div","adx-stat "+cls);add(d,el("div","lbl",lbl),el("div","val",val));if(sub)d.appendChild(el("div","sub",sub));return d}
function card(title,body,cls){var c=el("div","adx-card"+(cls?" "+cls:""));if(title)c.appendChild(el("div","adx-card-h",title));var b=el("div","adx-card-b");if(body)b.appendChild(body);c.appendChild(b);c.body=b;return c}
function kv(rows){var tb=el("table","adx-kv");rows.forEach(function(r){if(!r)return;var tr=el("tr");add(tr,el("td",null,r[0]),el("td",null,r[1]));tb.appendChild(tr)});return tb}
// referans grubunun adi: kullanici yazmadiysa secilen etiketler (ve bireyler); "Bilesen N" yazilmaz. Bos grupta yer tutucu.
function compName(c){if(c.name)return c.name;return c.labs.concat(c.ids).join(" + ")}
function compShow(c,k){return compName(c)||t("comp_unnamed",k+1)}
// Durum cubugu (B1): basligin altinda, her sekmede gorunur (adx-status). Asama, yuzde, gecen sure, yineleme ve logL, adim listesi (biten adim isaretli), Iptal.
var PST={on:false,t0:0,tick:null,lastLog:0,lastTi:0};
function fmtDur(s){s=Math.max(0,Math.floor(s));var m=Math.floor(s/60),r=s%60;return(m<10?"0":"")+m+":"+(r<10?"0":"")+r}
function progSteps(){var p=S.prog||{},st=p.stage,inf=S.jobInfo||{},L,now;if(S.job!=="run"&&S.job!=="pre")return null;L=[t("step_read"),t("step_same"),t("step_filter")];
  if(S.job==="run"){L.push(inf.each?t("step_fit_each")+(inf.unc?" + "+inf.unc:""):t("step_fit"));if(inf.unc&&!inf.each)L.push(inf.unc)}
  if(S.busy==="prep")now=st==="ld"||st==="compare"?2:(st==="same"?1:0);else if(S.busy==="run")now=(!inf.each&&(st==="cv"||st==="boot"||st==="jack"))?4:3;else now=S.job==="run"?3:0;return{L:L,now:now}}
function progTime(){var e=$("adx-status-time");if(e)e.textContent=t("prog_elapsed",fmtDur((Date.now()-PST.t0)/1000))}
function renderProg(){var h=$("adx-status"),p=S.prog,pct=null,f,txt,row,sp,bg,steps,sd,inf=S.jobInfo||{};if(!h)return;
  if(!S.busy||!p){h.hidden=true;clr(h);PST.on=false;if(PST.tick){clearInterval(PST.tick);PST.tick=null}return}
  if(!PST.on){PST.on=true;PST.t0=S.job&&S.jobT0?S.jobT0:Date.now()}if(!PST.tick)PST.tick=setInterval(progTime,1000);
  clr(h);h.hidden=false;if(p.total>0&&p.stage!=="fit")pct=Math.max(0,Math.min(100,Math.round(100*p.done/p.total)));txt=t("stage_"+p.stage);
  if(p.stage==="fit")txt=t("stage_fit_k",p.K,p.seed||1)+" — "+t("prog_iter",fi(p.done))+(p.ll!=null?" · logL "+fn(p.ll,2):"")+(p.dll!=null&&p.dll===p.dll?" · Δ "+fe(p.dll):"");
  else if(p.stage==="seed")txt=t("stage_seed_k",p.K,p.done,p.total);else if(p.stage==="cv")txt=t("stage_cv_k",p.K,p.done,p.total);else if(p.stage==="boot")txt=t("stage_boot_k",p.K,p.done,p.total);else if(p.stage==="jack")txt=t("stage_jack")+" "+fi(p.done)+" / "+fi(p.total);
  var U=1+(inf.B||0)+(inf.G||0),st1=p.stage==="boot"?1+p.done:(p.stage==="jack"?1+(inf.B||0)+p.done:0);
  if(p.unitAll>0){pct=Math.max(0,Math.min(100,Math.floor(100*p.unitDone/p.unitAll)));txt+=" · "+t("prog_target",fi(p.ti),fi(p.nT))+(U>1?" · "+t("prog_units",fi(p.unitDone),fi(p.unitAll)):"")}
  else if(p.ti&&p.nT>0){if(p.nT>1)txt+=" · "+t("prog_target",fi(p.ti),fi(p.nT));if(p.nT>1||U>1)pct=Math.max(0,Math.min(100,Math.floor(100*((p.ti-1)*U+Math.min(st1,U))/(p.nT*U))));if(U>1)txt+=" · "+t("prog_units",fi((p.ti-1)*U+Math.min(st1,U)),fi(p.nT*U))}
  else if(S.busy==="run"&&!inf.uns&&U>1&&st1){pct=Math.floor(100*st1/U);txt+=" · "+t("prog_units",fi(st1),fi(U))}
  if(p.nK>1)txt+=" · K "+(p.ki+1)+" / "+p.nK;if(S.busy==="check")txt=t("stage_check")+": "+txt;if(S.busy==="ext")txt=S.extNow+": "+txt;
  row=el("div","adx-status-row");sp=el("span","adx-spin");add(row,sp,el("span","adx-status-txt",txt+(pct!=null?" — "+pct+"%":"")));var tm=el("span","adx-status-time");tm.id="adx-status-time";row.appendChild(tm);
  if(S.busy==="prep"||S.busy==="run"||S.busy==="ext")row.appendChild(btn(t("m_cancel"),"adx-small adx-danger",cancelRun));h.appendChild(row);
  bg=el("div","adx-prog-bg");f=el("div","adx-prog-fill"+(pct==null?" adx-indet":""));if(pct!=null)f.style.width=pct+"%";bg.appendChild(f);h.appendChild(bg);
  if(S.busy==="run"&&(inf.B||inf.G)){var nt=el("div","adx-status-note",[inf.B?t(inf.each?"prog_n_boot_t":"prog_n_boot",fi(inf.B)):null,inf.G?t(inf.each?"prog_n_jack_t":"prog_n_jack",fi(inf.G)):null].filter(function(z){return!!z}).join(" "));nt.id="adx-status-note";h.appendChild(nt)}
  steps=progSteps();if(steps){sd=el("div","adx-steps");steps.L.forEach(function(x,i){sd.appendChild(el("span","adx-step"+(i<steps.now?" adx-done":(i===steps.now?" adx-now":"")),(i<steps.now?"✓ ":"")+(i+1)+" "+x))});h.appendChild(sd)}
  progTime()}
// kestirim sirasinda konsola ilerleme satirlari: hedef basina kosuda hedef degistikce bir satir; yineleme satiri en cok saniyede bir (yavas veride yineleme basina bir satir)
function progLog(m){var n=Date.now();if(!m)return;if(m.nT>1&&m.ti&&m.ti!==PST.lastTi){PST.lastTi=m.ti;log("  target "+m.ti+" / "+m.nT)}if(m.stage!=="fit"||m.ll==null||n-PST.lastLog<1000)return;PST.lastLog=n;log("  iteration "+m.done+(m.nT>1?", target "+m.ti+" / "+m.nT:"")+", K "+m.K+(S.mode==="unsup"?", start "+(m.seed||1):"")+", logL "+m.ll.toFixed(4)+(m.dll!=null&&m.dll===m.dll?", change "+fe(m.dll):""))}
