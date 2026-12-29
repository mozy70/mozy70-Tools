// adx_ek.js (program: ADMIXTURE by mozy70 v1.1_test): harici setler, bireysel ham kitler ve ayni birey denetimi (K45, K46). Isci icinde motor ve veri katmanindan sonra yuklenir (self.ADXX).
// Kurallar qpAdm Studio by mozy70 v6.9'dan (ayni gelistirici) alinmistir: harici set hizasi xs_align, ham kit donusumu rk_convert / kit_normalize, ayni birey olcutu qps_kin_bg.
// Panel dosyasina yazilmaz. Harici set ve kit bireyleri, panel bireylerinden sonra gelen sutun numaralariyla secilir; genotipleri panelin SNP satirlarina ve ilk aleline (.bim 5. sutun) gore yazilir.
(function(root){"use strict";
var V=root.ADXV||(typeof require!=="undefined"?require("./adx_veri.js"):null),VERSION="0.1.0";
var KIT_OK=0.9,KIT_MIN_RS=1000,KIT_WARN=0.01,KIT_RED=0.10,SAME_PHI=0.354,SAME_RATIO=0.625,SAME_MIN=2000,SAME_N1=20000,SAME_N2=200000,SAME_MAXN=1500;
function ferr(code){var e=new Error("ADX:"+Array.prototype.slice.call(arguments).join("|"));e.adx=code;return e}
// ---------------------------------------------------------------- harici set hizasi
// ps: panelin SNP tablosu, xs: harici setinki. Esleme SNP kimligiyle. map[i]: harici satirin panel satiri (-1: kullanilmaz); ori[i]: 1 ayni yon, 2 ters; +4 / +8: harici satirin 1. / 2. aleli bilinmiyor ("0" ya da ".").
// Kullanilmayanlar: panelde olmayan kimlik, harici sette yinelenen kimlik (butun satirlari), farkli kromozom, uyusmayan aleller. Iplik cevrilmez. Yalniz otozomal panel satirlari eslenir.
// open: panel satirinda bilinmeyen alel ("0") olan eslesmeler; bunlarin yonu ve yeni aleli secili butun harici setlerle birlikte resolve'da kesinlesir.
function miss(s){return s==="0"||s==="."||s===""}
function align(ps,xs,nc){var n=xs.n,map=new Int32Array(n).fill(-1),ori=new Uint8Array(n),open=[],st={rows:n,common:0,same:0,flip:0,bad:0,absent:0,chr:0,pos:0,pal:0,dup:0,posmap:0,auto:0},pos=new Map(),i,j,p1,p2,k1,k2,m1,m2,q1,q2,cf,same,flip,al=V.allele,ident=xs.n===ps.n,id,z;
  if(!ps.has_alleles)throw ferr("panel_noallele");if(!xs.has_alleles)throw ferr("set_noallele");
  if(ident)for(i=0;i<n;i++)if(xs.id[i]!==ps.id[i]){ident=false;break}
  if(!ident){for(i=0;i<n;i++){id=xs.id[i];if(id==="."||id==="")continue;z=pos.get(id);if(z===undefined)pos.set(id,i);else if(z>=0){pos.set(id,-2-z);st.dup+=2}else st.dup++}}
  function one(i,j){var c=ps.chrom[j];if(c!==xs.chrom[i]){st.chr++;return}if(!(c>=1&&c<=nc))return;st.auto++;p1=al(ps,j,0);p2=al(ps,j,1);k1=al(xs,i,0);k2=al(xs,i,1);m1=miss(p1);m2=miss(p2);q1=miss(k1);q2=miss(k2);
    cf=(!q1&&k1===p2&&p1!==k1)||(!q2&&k2===p1&&p2!==k2);same=(k1===p1||q1||m1)&&(k2===p2||q2||m2)&&!cf;flip=!same&&(k1===p2||q1||m2)&&(k2===p1||q2||m1);
    if(!same&&!flip){st.bad++;return}if(ps.ppos[j]!==xs.ppos[i])st.pos++;if(V.ambiguous(xs.a1[i],xs.a2[i]))st.pal++;if(same)st.same++;else st.flip++;map[i]=j;ori[i]=(same?1:2)|(q1?4:0)|(q2?8:0);if(m1||m2)open.push([i,j,k1,k2])}
  if(ident){for(i=0;i<n;i++){st.common++;one(i,i)}}
  else{var hit=new Set();for(j=0;j<ps.n;j++){z=pos.get(ps.id[j]);if(z===undefined)continue;if(z<0)continue;if(hit.has(z)){map[z]=-1;continue}hit.add(z);st.common++;one(z,j)}st.absent=Math.max(0,n-st.common-st.dup)}
  st.ident=ident;st.used=st.same+st.flip;return{map:map,ori:ori,open:open,st:st}}
// resolve: panelde bilinmeyen alel tasiyan satirlarda yeni alel, kosuya giren harici setlerin tamamindan belirlenir (yukleme sirasindan bagimsiz). Bilinen alel sayisi ikiyi asarsa yeni alel tasiyan setlerin o satiri kullanilmaz.
// Donus: over[k] (setin yon duzeltmeleri: harici satir -> ori; 0 = kullanilmaz), slot: panel satiri -> [alel1, alel2, 1. yuva yeni mi, 2. yuva yeni mi]
function resolve(ps,als){var rows=new Map(),over=als.map(function(){return new Map()}),slot=new Map(),al=V.allele;als.forEach(function(a,k){a.open.forEach(function(o){var L=rows.get(o[1]);if(!L)rows.set(o[1],L=[]);L.push([k,o[0],o[2],o[3]])})});
  rows.forEach(function(L,j){var p1=al(ps,j,0),p2=al(ps,j,1),m1=miss(p1),m2=miss(p2),known=m1&&m2?null:(m1?p2:p1),nw=[],s1,s2;
    L.forEach(function(o){[o[2],o[3]].forEach(function(x){if(!miss(x)&&x!==known&&nw.indexOf(x)<0)nw.push(x)})});nw.sort();
    if(m1&&m2){if(nw.length>2){L.forEach(function(o){over[o[0]].set(o[1],0)});return}s1=nw[0]||"0";s2=nw[1]||"0"}
    else{if(nw.length>1){L.forEach(function(o){if([o[2],o[3]].some(function(x){return!miss(x)&&x!==known}))over[o[0]].set(o[1],0)});nw=[]}s1=m1?(nw[0]||"0"):p1;s2=m2?(nw[0]||"0"):p2}
    if(nw.length)slot.set(j,[s1,s2,m1&&!miss(s1)?1:0,m2&&!miss(s2)?1:0]);
    L.forEach(function(o){if(over[o[0]].get(o[1])===0)return;var k1=o[2],k2=o[3],q1=miss(k1),q2=miss(k2),f=(!q1&&k1===s1)||(!q2&&k2===s2)?1:((!q1&&k1===s2)||(!q2&&k2===s1)?2:0);over[o[0]].set(o[1],f?f|(q1?4:0)|(q2?8:0):0)})});
  return{over:over,slot:slot}}
// ---------------------------------------------------------------- ham kit
function kitName(fn){var s=String(fn).replace(/\.(gz|zip)$/i,"").replace(/\.[A-Za-z0-9]{2,4}$/,""),a="çğıöşüÇĞİÖŞÜâîûÂÎÛ",b="cgiosuCGIOSUaiuAIU";s=s.split("").map(function(c){var i=a.indexOf(c);return i<0?c:b[i]}).join("").replace(/[^A-Za-z0-9_.-]+/g,"_").replace(/^_+|_+$/g,"");return s||"kit"}
var SFX={"23andme":".23",ancestry:".AN",myheritage:".MH",ftdna:".FT",livingdna:".LD",tellmegen:".TG"},FNM={"23andme":"23andMe",ancestry:"AncestryDNA",myheritage:"MyHeritage",ftdna:"FamilyTreeDNA",livingdna:"LivingDNA",tellmegen:"tellmeGen"};
async function inflate(u,fmt){if(typeof DecompressionStream!=="function")throw ferr("kit_unzip","DecompressionStream");var st=new Blob([u]).stream().pipeThrough(new DecompressionStream(fmt));return new Uint8Array(await new Response(st).arrayBuffer())}
// zip: merkezi dizinden en buyuk dosya (macOS ek klasoru ve klasorler sayilmaz)
async function unzipBiggest(u){var dv=new DataView(u.buffer,u.byteOffset,u.byteLength),n=u.length,e=-1,i,cnt,off,best=null,nm,ms,cs,us,nl,xl,cl,lo,td=new TextDecoder("utf-8");for(i=n-22;i>=0&&i>=n-65557;i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw ferr("kit_open","zip");
  cnt=dv.getUint16(e+10,true);off=dv.getUint32(e+16,true);for(i=0;i<cnt;i++){if(off+46>n||dv.getUint32(off,true)!==0x02014b50)throw ferr("kit_open","zip");ms=dv.getUint16(off+10,true);cs=dv.getUint32(off+20,true);us=dv.getUint32(off+24,true);nl=dv.getUint16(off+28,true);xl=dv.getUint16(off+30,true);cl=dv.getUint16(off+32,true);lo=dv.getUint32(off+42,true);nm=td.decode(u.subarray(off+46,off+46+nl));if(!/__MACOSX/.test(nm)&&!/\/$/.test(nm)&&(!best||us>best.us))best={ms:ms,cs:cs,us:us,lo:lo,nm:nm};off+=46+nl+xl+cl}
  if(!best)throw ferr("kit_open","zip");lo=best.lo;lo+=30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);var d=u.subarray(lo,lo+best.cs);if(best.ms===0)return d;if(best.ms===8)return inflate(d.slice(),"deflate-raw");throw ferr("kit_open","zip method "+best.ms)}
async function kitBytes(rd){if(rd.size>125829120)throw ferr("kit_big");var h=new TextDecoder("utf-8").decode(await rd.read(0,Math.min(rd.size,4096))),u,i;if(/^##fileformat=VCF/.test(h))throw ferr("kit_vcf");u=await rd.read(0,rd.size);for(i=0;i<3;i++){if(u.length>3&&u[0]===0x50&&u[1]===0x4b&&u[2]===3&&u[3]===4)u=await unzipBiggest(u);else if(u.length>2&&u[0]===0x1f&&u[1]===0x8b)u=await inflate(u.slice(),"gzip");else break}return u}
function kitFormat(b){var any=function(r){return b.some(function(s){return r.test(s)})},d,s,n;if(any(/^##fileformat=VCF/))return"vcf";if(any(/^##fileformat=MyHeritage/i)||any(/MyHeritage/))return"myheritage";if(any(/AncestryDNA/))return"ancestry";if(any(/Living ?DNA/))return"livingdna";if(any(/tellmegen/i))return"tellmegen";if(any(/generated by 23andMe/))return"23andme";if(any(/^"?RSID"?,"?CHROMOSOME"?,"?POSITION"?,"?RESULT"?/))return"ftdna";
  d=b.filter(function(s){return s.trim()&&s[0]!=="#"&&!/^"?rsid/i.test(s)});if(!d.length)return null;s=d[0];if(s.indexOf(",")>=0&&s.indexOf("\t")<0)return s.split(",").length===4?"ftdna":null;n=s.split("\t").length;return n===5?"ancestry":(n===4?"23andme":null)}
function kitBuild(b){var s=b.join(" ");if(/build ?38|GRCh38|hg38/i.test(s))return"b38";if(/build ?37|GRCh37|hg19/i.test(s))return"b37";return""}
var KCH={X:23,Y:24,XY:25,PAR:25,MT:26,M:26};
// kit_normalize: konumsuz satirlar, cagrisizlar, indeller ve ACGT disi cagrilar atilir; ayni kromozom:konumda ilk satir kalir
function kitParse(u){var td=new TextDecoder("utf-8"),txt=td.decode(u),L=[],p=0,q,i,f,s,fmt,csv,c,k,g,ch,ps,seen=new Set(),o={n:0,rs:[],key:[],a:[],b:[]},qc={raw:0,nopos:0,nocall:0,indel:0,invalid:0,dup:0},C={A:1,C:2,G:3,T:4},n;if(txt.charCodeAt(0)===0xFEFF)txt=txt.slice(1);
  for(i=0;i<120;i++){q=txt.indexOf("\n",p);if(q<0){if(p<txt.length)L.push(txt.slice(p).replace(/\r$/,""));break}L.push(txt.slice(p,q).replace(/\r$/,""));p=q+1}
  fmt=kitFormat(L);if(!fmt)throw ferr("kit_format");if(fmt==="vcf")throw ferr("kit_vcf");csv=fmt==="myheritage"||fmt==="ftdna";c=fmt==="ancestry"?5:4;
  p=0;n=txt.length;while(p<n){q=txt.indexOf("\n",p);if(q<0)q=n;s=txt.slice(p,q);p=q+1;if(!s||s.charCodeAt(0)===35)continue;if(s.charCodeAt(s.length-1)===13)s=s.slice(0,-1);if(!s)continue;if(csv){if(s.indexOf('"')>=0)s=s.replace(/"/g,"");f=s.split(",")}else f=s.split("\t");
    if(f.length<c)continue;k=f[0].trim();if(!k||/^(rsid|rs id|snp|name)$/i.test(k))continue;qc.raw++;ch=f[1].trim().replace(/^chr/i,"").toUpperCase();ch=KCH[ch]||(/^[0-9]+$/.test(ch)?+ch:0);ps=Number(f[2]);if(!ch||!(ps>0)){qc.nopos++;continue}
    g=(c===5?f[3]+f[4]:f[3]).toUpperCase().replace(/[^A-Z0-9-]/g,"");if(g===""||g==="-"||g==="--"||g==="0"||g==="00"||g==="N"||g==="NN"){qc.nocall++;continue}if(/[ID]/.test(g)){qc.indel++;continue}if(!/^[ACGT]{1,2}$/.test(g)){qc.invalid++;continue}
    k=ch*1e10+ps;if(seen.has(k)){qc.dup++;continue}seen.add(k);o.key.push(k);o.rs.push(f[0].trim());o.a.push(C[g[0]]);o.b.push(C[g.length>1?g[1]:g[0]]);o.n++}
  if(!o.n)throw ferr("kit_format");return{fmt:fmt,build:kitBuild(L),qc:qc,d:o}}
// panele donusum: kromozom:konum anahtariyla, yalniz otozomlar; cagri yalniz iki aleli de panelin bilinen alelleriyse kalir. Yapi (build) denetimi: rsID'si panelde olan satirlarin en az %90'i ayni konumda olmali.
function kitConvert(k,snp,nc){var d=k.d,m=new Map(),rs=new Map(),i,j,c,hv=0,eq=0,code=new Uint8Array(snp.n).fill(3),use=0,bad=0,pal=0,called=0,p1,p2,a,b,ok1,ok2,frac,rate;if(!snp.has_alleles)throw ferr("panel_noallele");
  for(i=0;i<d.n;i++){m.set(d.key[i],i);if(/^rs[0-9]+$/.test(d.rs[i])&&!rs.has(d.rs[i]))rs.set(d.rs[i],i)}
  for(j=0;j<snp.n;j++){c=snp.chrom[j];if(!(c>=1&&c<=nc))continue;i=rs.get(snp.id[j]);if(i!==undefined){hv++;if(d.key[i]===c*1e10+snp.ppos[j])eq++}
    i=m.get(c*1e10+snp.ppos[j]);if(i===undefined)continue;use++;p1=snp.a1[j];p2=snp.a2[j];a=d.a[i];b=d.b[i];ok1=(p1<5&&p1>0&&a===p1)||(p2<5&&p2>0&&a===p2);ok2=(p1<5&&p1>0&&b===p1)||(p2<5&&p2>0&&b===p2);if(!ok1||!ok2){bad++;continue}if(k.fmt==="ancestry"&&V.ambiguous(p1,p2)){pal++;continue}code[j]=(a===p1?1:0)+(b===p1?1:0);called++}
  frac=hv?eq/hv:NaN;if(hv>=KIT_MIN_RS&&frac<KIT_OK)throw ferr("kit_build",(100*frac).toFixed(1));if(hv<KIT_MIN_RS&&k.build==="b38")throw ferr("kit_b38");if(!called)throw ferr("kit_nocall");rate=use?bad/use:0;if(rate>KIT_RED)throw ferr("kit_mismatch",(100*rate).toFixed(1));
  return{code:code,st:{fmt:k.fmt,firm:FNM[k.fmt]||k.fmt,build:k.build,rows:k.qc.raw,valid:d.n,matched:use,called:called,bad:bad,rate:rate,pal:pal,nocall:k.qc.nocall,indel:k.qc.indel,dup:k.qc.dup,rsN:hv,rsOk:frac,verified:hv>=KIT_MIN_RS,warn:rate>KIT_WARN}}}
// ---------------------------------------------------------------- harici kaynak: sources[k] = {n: birey sayisi, kit: {code} | null, al, kind, nsnp, geno: okuyucu}
// fill: secili harici bireylerin genotipleri G'ye yazilir. a: {snp, rowOf, nAuto, G, N, cols: panel sonrasi sutunlar, at: G icindeki sutun yerleri, panelAt: panel bireylerinin G icindeki yerleri}
// Donus: slot (panelde bilinmeyen alelin yerine gecen aleller; panel satiri -> [a1, a2, ...]). Panel genotipleri degismez; yalniz bilinmeyen alel tasiyan cagrilar (PLINK dosyasinda bulunmaz) eksik yazilir.
async function fill(sources,a,prog,cancel){var G=a.G,N=a.N,per=sources.map(function(){return{c:[],at:[]}}),off=[],s=0,i,k,x,u=[],R,j,b,r;for(k=0;k<sources.length;k++){off.push(s);s+=sources[k].n}
  for(i=0;i<a.cols.length;i++){k=sources.length-1;while(k>0&&a.cols[i]<off[k])k--;x=a.cols[i]-off[k];if(!(x>=0&&x<sources[k].n))throw new Error("individual index out of range");per[k].c.push(x);per[k].at.push(a.at[i])}
  for(r=0;r<a.nAuto;r++){b=r*N;for(i=0;i<a.at.length;i++)G[b+a.at[i]]=3}
  for(k=0;k<sources.length;k++)if(per[k].c.length&&!sources[k].kit)u.push(k);R=resolve(a.snp,u.map(function(k){return sources[k].al}));
  R.slot.forEach(function(v,j){var rr=a.rowOf[j],i,g,p;if(rr<0)return;for(i=0;i<a.panelAt.length;i++){p=rr*N+a.panelAt[i];g=G[p];if(g<3&&((v[2]&&g>0)||(v[3]&&g<2)))G[p]=3}});
  for(k=0;k<sources.length;k++){var S=sources[k],P=per[k];if(!P.c.length)continue;if(S.kit){for(j=0;j<a.snp.n;j++){r=a.rowOf[j];if(r>=0)for(i=0;i<P.at.length;i++)G[r*N+P.at[i]]=S.kit.code[j]}continue}
    var ov=R.over[u.indexOf(k)],map=S.al.map,ori=S.al.ori,at=P.at,nc=at.length;
    await V.scan_geno(S.geno,S.kind,S.n,S.nsnp,Int32Array.from(P.c),function(i){return map[i]>=0&&a.rowOf[map[i]]>=0},function(i,row){var o=ov.has(i)?ov.get(i):ori[i],b,x,g;if(!o)return;b=a.rowOf[map[i]]*N;for(x=0;x<nc;x++){g=row[x];if(g===3||((o&4)&&g>0)||((o&8)&&g<2))continue;G[b+at[x]]=(o&3)===2?2-g:g}},prog,cancel)}
  return R.slot}
// ---------------------------------------------------------------- ayni birey denetimi (K46)
// Diploid cift: KING-robust phi >= 0,354. En az biri psodo-haploid: beklenen rastgele alel uyumsuzlugu / havuz beklentisi (toplam 2p(1-p)) < 0,625. Ortak gozlenen SNP < 2.000 olan cift degerlendirilmez.
// 1. gecis esit aralikli 20.000 SNP; ortak SNP'si yetmeyen ciftler en cok 200.000 SNP ile yeniden bakilir. Genotipler suzgecten once (butun otozomal SNP'ler) kullanilir.
function pc(x){x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return Math.imul((x+(x>>>4))&0x0F0F0F0F,0x01010101)>>>24}
function planes(G,N,M,S){var W=(S+31)>>>5,O=[],H=[],A=[],B=[],E=[],i,s,r,b,g,w,bit,n,sm,p,q,z;for(i=0;i<N;i++){O.push(new Int32Array(W));H.push(new Int32Array(W));A.push(new Int32Array(W));B.push(new Int32Array(W))}for(i=0;i<8;i++)E.push(new Int32Array(W));
  for(s=0;s<S;s++){r=S===M?s:Math.round(s*(M-1)/(S-1));b=r*N;w=s>>>5;bit=1<<(s&31);n=0;sm=0;for(i=0;i<N;i++){g=G[b+i];if(g===3)continue;n++;sm+=g;O[i][w]|=bit;if(g===1)H[i][w]|=bit;else if(g===2)A[i][w]|=bit;else B[i][w]|=bit}
    if(n){p=sm/(2*n);q=Math.round(2*p*(1-p)*510);for(z=0;z<8;z++)if(q&(1<<z))E[z][w]|=bit}}return{W:W,O:O,H:H,A:A,B:B,E:E}}
function pairStat(P,i,j,dip,lim){var W=P.W,Oi=P.O[i],Oj=P.O[j],Hi=P.H[i],Hj=P.H[j],Ai=P.A[i],Aj=P.A[j],Bi=P.B[i],Bj=P.B[j],E=P.E,com=0,opp=0,ha=0,hh=0,hi=0,hj=0,e=0,w,c,z,W1=lim&&W>4*lim?lim:0;
  for(w=0;w<W;w++){c=Oi[w]&Oj[w];if(c){com+=pc(c);opp+=pc((Ai[w]&Bj[w])|(Bi[w]&Aj[w]));ha+=pc(c&(Hi[w]|Hj[w]));for(z=0;z<8;z++)e+=pc(c&E[z][w])*(1<<z);if(dip){hh+=pc(Hi[w]&Hj[w]);hi+=pc(Hi[w]&Oj[w]);hj+=pc(Hj[w]&Oi[w])}}
    if(w+1===W1&&com>=1000&&(opp+0.5*ha)/(e/510)>0.8)return{out:true,com:com}}
  return{com:com,ratio:e>0?(opp+0.5*ha)/(e/510):NaN,phi:dip&&hi+hj>0?(hh-2*opp)/(hi+hj):NaN}}
async function same_ind(G,N,M,pl,o){o=o||{};var t0=Date.now(),out={N:N,pairs:[],total:N*(N-1)/2,low:0,skipped:false,n1:0,n2:0,secs:0},S1=Math.min(M,o.n1||SAME_N1),S2=Math.min(M,o.n2||SAME_N2),P,i,j,s,low=[],hit;if(N<2)return out;if(N>(o.maxN||SAME_MAXN)){out.skipped=true;return out}
  function judge(s,i,j){var d=pl[i]===2&&pl[j]===2&&s.phi===s.phi;hit=d?s.phi>=SAME_PHI:s.ratio<SAME_RATIO;if(hit)out.pairs.push({i:i,j:j,kind:d?"phi":"ratio",v:d?s.phi:s.ratio,n:s.com})}
  P=planes(G,N,M,S1);out.n1=S1;for(i=0;i<N-1;i++){for(j=i+1;j<N;j++){s=pairStat(P,i,j,pl[i]===2&&pl[j]===2,156);if(s.out)continue;if(s.com<SAME_MIN){if(s.com*S2/S1>=SAME_MIN*0.8)low.push([i,j]);else out.low++;continue}judge(s,i,j)}if(o.on_progress&&(i&15)===0)await o.on_progress("same",i,N)}
  if(low.length&&S2>S1){P=planes(G,N,M,S2);out.n2=S2;low.forEach(function(q){var s=pairStat(P,q[0],q[1],pl[q[0]]===2&&pl[q[1]]===2,0);if(s.com<SAME_MIN)out.low++;else judge(s,q[0],q[1])})}else out.low+=low.length;
  out.pairs.sort(function(a,b){return a.i-b.i||a.j-b.j});out.secs=(Date.now()-t0)/1000;return out}
var API={VERSION:VERSION,align:align,resolve:resolve,fill:fill,kitName:kitName,kitBytes:kitBytes,kitParse:kitParse,kitConvert:kitConvert,kitFormat:kitFormat,SFX:SFX,same_ind:same_ind,SAME_PHI:SAME_PHI,SAME_RATIO:SAME_RATIO,SAME_MIN:SAME_MIN};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.ADXX=API;
})(typeof self!=="undefined"?self:this);
