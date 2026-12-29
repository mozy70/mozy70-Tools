// adx_model.js (program: ADMIXTURE by mozy70 v1.1_test): etiket dosyalari, gecerli etiketler, model dosyalari ve ayni birey onerileri (K45, K46). Arayuz betigiyle birlikte yuklenir (self.ADXM); hesap yapmaz, genotip okumaz.
// Etiket ve model dosyasi kurallari qpAdm Studio by mozy70 v6.9'dan (ayni gelistirici): read_label_rows, anno_cols, label_fix, pdm_read_text.
(function(root){"use strict";
var VERSION="0.1.0",HDR=["id","sample","sampleid","sample_id","iid","fid","label","group","groupid","group_id","pop","population","etiket"];
function merr(code){var e=new Error("ADX:"+Array.prototype.slice.call(arguments).join("|"));e.adx=code;return e}
function decode(u){var t,k=null;if(u.length>1&&u[0]===0xFF&&u[1]===0xFE)return new TextDecoder("utf-16le").decode(u.subarray(2));if(u.length>1&&u[0]===0xFE&&u[1]===0xFF)return new TextDecoder("utf-16be").decode(u.subarray(2));for(var i=0;i<Math.min(u.length,65536);i++)if(u[i]===0)throw merr("lab_binary");
  try{t=new TextDecoder("utf-8",{fatal:true}).decode(u)}catch(e){try{t=new TextDecoder("windows-1254").decode(u)}catch(q){t=new TextDecoder("utf-8").decode(u)}}return t.charCodeAt(0)===0xFEFF?t.slice(1):t}
function labelBad(s){return!s||/[\s\\/:*?"<>|]/.test(s)||/[. ]$/.test(s)}
function labelFix(s){s=String(s).trim().replace(/[\s\\/:*?"<>|]+/g,"_").replace(/[. ]+$/,"");return s||"X"}
// ---------------------------------------------------------------- harici etiket dosyasi
// known: setteki kimlikler (Set). Donus: {kind, ids, labs, rows, idcol, labcol, dup (dosyada yinelenen kimlik; ilk satir gecerli), matched}
function annoCols(h){function f(L){var i,j;for(i=0;i<L.length;i++)for(j=0;j<h.length;j++)if(L[i].test(h[j].trim().replace(/^"/,"")))return j;return-1}
  var id=f([/^Genetic ?ID/i,/^Instance ?ID/i,/^Version ?ID/i,/^ID$/i,/Genetic ?ID/i,/Instance ?ID/i]),lab=f([/^Group ?ID/i,/^Group ?Label/i,/Population|PopLabel/i,/Group/i]);return id<0||lab<0||id===lab?null:{id:id,lab:lab}}
function parseLabels(name,txt,known){var ext=(/\.([^.]+)$/.exec(name)||["",""])[1].toLowerCase(),L=txt.split(/\r\n|\n|\r/),rows=[],i,j,f,ci,cl,kind,n,sep,best=-1,bn=0,cnt,out={kind:"",ids:[],labs:[],rows:0,idcol:0,labcol:0,dup:0,matched:0},seen=new Set(),id,lb;
  if(ext==="anno"||(/\t/.test(L[0]||"")&&/genetic ?id/i.test(L[0])&&/group/i.test(L[0]))){f=L[0].split("\t");ci=annoCols(f);if(!ci)throw merr("lab_anno");kind="anno";cl=ci.lab;ci=ci.id;for(i=1;i<L.length;i++){if(!L[i])continue;rows.push(L[i].split("\t"))}out.hid=f[ci].replace(/\s*\(.*$/,"").replace(/"/g,"");out.hlab=f[cl].replace(/\s*\(.*$/,"").replace(/"/g,"")}
  else{sep=ext==="csv"||(L[0]&&L[0].indexOf("\t")<0&&/[;,]/.test(L[0])&&L[0].trim().split(/\s+/).length<2)?(L[0].indexOf(";")>=0?";":","):null;if(!sep&&!/^(fam|ind)$/.test(ext)&&L.slice(0,20).every(function(x){return!x.trim()||x.trim().indexOf("\t")>0}))sep="\t";for(i=0;i<L.length;i++){if(!L[i].trim()||(L[i][0]==="#"&&!known.has(L[i].trim().split(/\s+/)[0])))continue;rows.push(sep?L[i].split(sep).map(function(x){return x.trim().replace(/^"|"$/g,"")}):L[i].trim().split(/\s+/))}
    if(!rows.length)throw merr("lab_empty");f=rows[0].map(function(x){return x.toLowerCase()});if(rows.length>1&&f.some(function(x){return HDR.indexOf(x)>=0})&&!rows[0].some(function(x){return known.has(x)}))rows.shift();n=0;for(i=0;i<Math.min(rows.length,50);i++)if(rows[i].length>n)n=rows[i].length;if(n<2)throw merr("lab_cols");
    for(j=0;j<Math.min(n,6);j++){cnt=0;for(i=0;i<rows.length;i++)if(rows[i][j]!=null&&known.has(rows[i][j]))cnt++;if(cnt>bn){bn=cnt;best=j}}
    // kimlik sutunu: setteki kimliklerle en cok eslesen sutun; hic eslesme yoksa uzantinin olagan duzeni
    if(ext==="ind"){kind="ind";ci=best>=0?best:0;cl=ci===n-1?0:n-1}else if(ext==="fam"||n>=5){kind="fam";ci=best>=0?best:1;cl=ci===0?1:0}else if(n===3&&rows.slice(0,50).every(function(r){return/^[MFU]$/i.test(r[1]||"")})){kind="ind";ci=0;cl=2}
    else{kind="txt";if(best>=0)ci=best;else{var u0=new Set(),u1=new Set();rows.forEach(function(r){u0.add(r[0]);u1.add(r[1])});ci=u1.size>u0.size?1:0}cl=ci===0?1:0}}
  for(i=0;i<rows.length;i++){id=(rows[i][ci]||"").trim();lb=(rows[i][cl]||"").trim();if(!id||!lb)continue;out.rows++;if(seen.has(id)){out.dup++;continue}seen.add(id);out.ids.push(id);out.labs.push(/\s/.test(lb)?labelFix(lb):lb);if(known.has(id))out.matched++}
  if(!out.rows)throw merr("lab_empty");out.kind=kind;out.idcol=ci+1;out.labcol=cl+1;return out}
// ---------------------------------------------------------------- gecerli etiketler: dosyadaki etiket < harici dosyalar (ustteki oncelikli) < sanal etiketler
// files: [{on, map: Map(kimlik -> etiket)}] oncelik sirasiyla; virt: Map(kimlik -> etiket). Donus: pop, mk ("" | "f" | "v"), file (etiketi veren dosyanin sirasi), stat[k] = {matched, changed, lost: ust siradaki dosyanin farkli etiket verdigi birey sayisi}
function effective(ids,pop0,files,virt,orig){orig=orig||ids;var n=ids.length,pop=new Array(n),mk=new Array(n),src=new Int32Array(n).fill(-1),st=files.map(function(){return{matched:0,changed:0,lost:0}}),i,k,p,l;
  for(i=0;i<n;i++){p=pop0[i];mk[i]="";for(k=0;k<files.length;k++){if(!files[k].on)continue;l=files[k].map.get(ids[i]);if(l===undefined&&orig[i]!==ids[i])l=files[k].map.get(orig[i]);if(l===undefined)continue;st[k].matched++;if(src[i]<0){src[i]=k;if(l!==pop0[i]){st[k].changed++;p=l;mk[i]="f"}}else if(p!==l)st[k].lost++}
    if(virt.has(ids[i])){p=virt.get(ids[i]);mk[i]="v"}pop[i]=p}return{pop:pop,mk:mk,src:src,stat:st}}
// etiketler degisince secim: kaybolan etiketin butun bireyleri tek bir yeni etikete gectiyse ve o etiket yalniz onlardan olusuyorsa secimde yeni ad kullanilir; degilse etiket secimden duser.
// Tek tek secilen bireyler korunur; sette kalmayanlar ve etiketi baska rolde butunuyle secilenler duser. o: {lab: eski etiketler (pop), L: yeni tablo {pop, cnt, idx}, idOf, sets: [secim kumeleri]}
function reselect(oldPop,ids,L,sets){var mem=new Map(),drop=[],ren=[],dropId=[],all=new Map(),i,x;for(i=0;i<ids.length;i++){x=mem.get(oldPop[i]);if(!x)mem.set(oldPop[i],x=[]);x.push(ids[i])}
  function yeni(lab){var m=mem.get(lab),s,p,q;if(!m)return null;for(q=0;q<m.length;q++){p=L.idx.get(m[q]);if(p===undefined)return null;p=L.pop[p];if(s===undefined)s=p;else if(s!==p)return null}return s!==undefined&&L.cnt[s]===m.length?s:null}
  sets.forEach(function(st,k){st.labs=st.labs.map(function(l){if(L.cnt[l]>0){all.set(l,k);return l}var y=yeni(l);if(y!=null&&!all.has(y)){ren.push([l,y]);all.set(y,k);return y}drop.push(l);return null}).filter(function(l){return l!=null})});
  sets.forEach(function(st){st.ids=st.ids.filter(function(id){var p=L.idx.get(id);if(p===undefined||all.has(L.pop[p])){dropId.push(id);return false}return true})});return{drop:drop,ren:ren,dropId:dropId}}
// ---------------------------------------------------------------- model dosyasi
// Model: {name, mode ("sup" | "proj" | "unsup"), src, par: {ad: deger} | null, groups: [{role: "ref" | "target" | "ind", label, ids: [] (bos = etiketin butun bireyleri)}], skipped: atlanan Right satiri}
// Okunan bicimler: bu programin dosyasi (#admx_model) ve qpAdm Studio'nun .qpAdm dosyasi (Left = referans, Target = hedef, Right atlanir).
var ROLES={ref:"ref",reference:"ref",referans:"ref",left:"ref",source:"ref",sources:"ref",kaynak:"ref",target:"target",hedef:"target",ind:"ind",individual:"ind",birey:"ind",right:"right",outgroup:"right",outgroups:"right"};
var ALIAS={model:"model",modelname:"model",modelid:"model",role:"role",rol:"role",label:"label",group:"label",groupid:"label",pop:"label",population:"label",etiket:"label",sampleid:"id",sample:"id",iid:"id",geneticid:"id",id:"id",ornekid:"id"};
function parseModels(txt,src){var L=txt.split(/\r\n|\n|\r/).filter(function(s){return s.trim()}),sep,hdr=null,models=[],by=new Map(),mp={},meta={},i,f,k,r,m,q;if(!L.length)throw merr("mdl_empty");
  q=L.find(function(s){return s[0]!=="#"})||"";sep=q.indexOf("\t")>=0?"\t":(q.indexOf(";")>=0?";":",");
  function sp(s){return s.split(s.indexOf("\t")>=0?"\t":sep).map(function(x){return x.trim().replace(/^"(.*)"$/,"$1")})}
  function get(nm){if(!by.has(nm)){var o={name:nm||src||"model",mode:"sup",src:src||"",par:null,groups:[],skipped:0,_g:new Map()};by.set(nm,o);models.push(o)}return by.get(nm)}
  for(i=0;i<L.length;i++){f=sp(L[i]);if(f[0][0]==="#"){k=f[0].replace(/^#+/,"").trim().toLowerCase();if(k==="model"&&f.length>=4&&f[1]){m=mp[f[1]]||(mp[f[1]]={});m[f[2]]=f[3]}else if(["name","dataset","author","description","program","admx_model","qpadm"].indexOf(k)>=0)meta[k]=f[1]||"";continue}
    if(!hdr){hdr=f.map(function(x){return ALIAS[x.toLowerCase().replace(/[^a-z0-9]/g,"")]||""});if(hdr.indexOf("role")<0||hdr.indexOf("label")<0)throw merr("mdl_header");continue}
    q={};hdr.forEach(function(h,z){if(h&&q[h]==null)q[h]=f[z]||""});r=ROLES[(q.role||"").toLowerCase()];if(!r||!q.label)continue;m=get(q.model||"");if(r==="right"){m.skipped++;continue}
    k=r+"\u0001"+q.label;var g=m._g.get(k);if(!g){g={role:r,label:q.label,ids:[],_s:new Set(),all:false};m._g.set(k,g);m.groups.push(g)}if(!q.id)g.all=true;else if(!g._s.has(q.id)){g._s.add(q.id);g.ids.push(q.id)}}
  if(!hdr)throw merr("mdl_header");models=models.filter(function(m){return m.groups.length});if(!models.length)throw merr("mdl_none");
  models.forEach(function(m){var p=mp[m.name],a={},c=0,z;if(p){if(p.mode==="sup"||p.mode==="proj"||p.mode==="unsup")m.mode=p.mode;for(z in p)if(z.indexOf("par.")===0){a[z.slice(4)]=p[z];c++}}if(m.groups.some(function(g){return g.role==="ind"}))m.mode="unsup";if(c)m.par=a;m.groups.forEach(function(g){if(g.all)g.ids=[];delete g._s;delete g.all});delete m._g});
  return{meta:meta,models:models,qpadm:meta.qpadm!=null&&meta.admx_model==null}}
function esc(s){return String(s==null?"":s).replace(/[\t\r\n]+/g," ")}
function writeModels(models,o){var L=["#admx_model\t1","#program\t"+esc(o.program),"#created\t"+esc(o.created)],k;if(o.dataset)L.push("#dataset\t"+esc(o.dataset));
  models.forEach(function(m){L.push("#model\t"+esc(m.name)+"\tmode\t"+m.mode);if(m.par)for(k in m.par)L.push("#model\t"+esc(m.name)+"\tpar."+k+"\t"+esc(m.par[k]))});L.push("model\trole\tlabel\tsample_id");
  models.forEach(function(m){m.groups.forEach(function(g){var h=esc(m.name)+"\t"+g.role+"\t"+esc(g.label);if(!g.ids.length)L.push(h);else g.ids.forEach(function(id){L.push(h+"\t"+esc(id))})})});return L.join("\n")+"\n"}
// modelin yuklu sete cozulmesi. L: {n, id, pop, cnt, idx}. Donus: refs [{name, ids, whole: etiketin tamami ve ad = etiket}], tg {labs, ids}, un {labs, ids}, miss (sette olmayan kimlik ya da etiketler), dup (birden cok rolde gecenler; ilk rol gecerli, sira hedef > referans)
function resolveModel(m,L){var out={refs:[],tg:{labs:[],ids:[]},un:{labs:[],ids:[]},miss:[],dup:[],empty:[]},used=new Set(),byLab=new Map(),i,ord;for(i=0;i<L.n;i++){var a=byLab.get(L.pop[i]);if(!a)byLab.set(L.pop[i],a=[]);a.push(L.id[i])}
  ord=m.groups.filter(function(g){return g.role==="target"}).concat(m.groups.filter(function(g){return g.role!=="target"}));
  ord.forEach(function(g){var ids=[],full;if(!g.ids.length){if(byLab.has(g.label))ids=byLab.get(g.label).slice();else{out.miss.push(g.label);out.empty.push(g.label);return}}else g.ids.forEach(function(id){if(L.idx.has(id))ids.push(id);else out.miss.push(id)});
    ids=ids.filter(function(id){if(used.has(id)){out.dup.push(id);return false}used.add(id);return true});if(!ids.length){out.empty.push(g.label);return}full=byLab.has(g.label)&&byLab.get(g.label).length===ids.length&&ids.every(function(id){return L.pop[L.idx.get(id)]===g.label});
    if(g.role==="ref")out.refs.push({name:g.label,ids:ids,whole:full});else{var t=g.role==="target"?out.tg:out.un;if(full)t.labs.push(g.label);else t.ids=t.ids.concat(ids)}});return out}
// ---------------------------------------------------------------- ayni birey onerileri (K46)
// pairs: [{i, j}] (kosudaki birey siralari); roles: bilesen no ya da -1; obs: gozlenen otozomal SNP sayisi; mode. Kume turu:
// "ref" ayni referans grubunda (en cok SNP'si olan kalir), "tref" hedef de referans da (referans kopyalari cikar), "conf" birden cok referans grubunda (kalacak grup secilir), "un" denetimsiz kipte (en cok SNP'si olan kalir), "tg" yalniz hedeflerde (bilgi)
function dupPlan(pairs,roles,obs,mode){var par=new Map(),cl=new Map(),out=[];function F(x){while(par.get(x)!==x)x=par.get(x);return x}pairs.forEach(function(p){[p.i,p.j].forEach(function(x){if(!par.has(x))par.set(x,x)});var a=F(p.i),b=F(p.j);if(a!==b)par.set(Math.max(a,b),Math.min(a,b))});
  Array.from(par.keys()).sort(function(a,b){return a-b}).forEach(function(x){var r=F(x);if(!cl.has(r))cl.set(r,[]);cl.get(r).push(x)});function best(L){return L.slice().sort(function(a,b){return obs[b]-obs[a]||a-b})[0]}
  cl.forEach(function(m){var o={mem:m,type:"",keep:null,drop:[],comps:[]},rf=m.filter(function(x){return mode!=="unsup"&&roles&&roles[x]>=0}),tg=m.filter(function(x){return rf.indexOf(x)<0});rf.forEach(function(x){if(o.comps.indexOf(roles[x])<0)o.comps.push(roles[x])});
    if(mode==="unsup"){o.type="un";o.keep=best(m)}else if(rf.length&&tg.length){o.type="tref";o.drop=rf}else if(o.comps.length>1)o.type="conf";else if(rf.length){o.type="ref";o.keep=best(rf)}else o.type="tg";if(o.keep!=null)o.drop=m.filter(function(x){return x!==o.keep});out.push(o)});return out}
// "conf" kumesinde kalacak grup secildikten sonra cikacaklar
function dupChoose(g,roles,obs,comp){var L=g.mem.filter(function(x){return roles[x]===comp}).sort(function(a,b){return obs[b]-obs[a]||a-b});return{keep:L[0],drop:g.mem.filter(function(x){return x!==L[0]})}}
var API={VERSION:VERSION,decode:decode,labelBad:labelBad,labelFix:labelFix,parseLabels:parseLabels,effective:effective,reselect:reselect,parseModels:parseModels,writeModels:writeModels,resolveModel:resolveModel,dupPlan:dupPlan,dupChoose:dupChoose};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.ADXM=API;
})(typeof self!=="undefined"?self:this);
