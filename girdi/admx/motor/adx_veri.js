// adx_veri.js (program: ADMIXTURE by mozy70 v1.1_test): veri katmani (surum dosya sonundaki VERSION). Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c).
// v0.2.0 (19.12.2026 kararlari K6-K11): denetimli kipte SNP suzgecleri yalniz referanslardan (refOnly), kapsam suzgeci ve tablosu, ploidi tablosu ve elle duzeltme, P_ref (ref_freq), hedef basina ayri denetimli kosu (sup_each). Denetimsiz kip degismedi.
// v0.3.0 (20.12.2026 kararlari K14, K15, K16, K19): referans alel sayimlari (ref_counts) ve ayri sayim dosyasi (counts_tsv), sayimdan duzeltmeli Hudson FST (fst_hudson), referans gruplarinin kapsam olcumleri (ref_quality), deneysel ve istege bagli oran kapsam suzgeci (flt.cover.frac; varsayilan kapali). Varsayilan suzgeclerle cikti v0.2.2 ile aynidir.
// v0.4.1: suzgeclerden sonra SNP kalmazsa hata iletisi suzgec sayilarini tasir; hesap degismedi.
// v0.4.0 (26.12.2026 kararlari K45, K46): harici set ve kit bireyleri (o.ext; adx_ek.js), kosuya ozel etiketler (o.who), suzgeclerden once ayni birey denetimi (o.same). Bunlar verilmezse cikti v0.3.3 ile aynidir.
// Okuyucular (file_reader ... check_geno, hash_ids) DATES by mozy70 v1.1 motorundan (ayni gelistirici, GPL v3) degistirilmeden alindi.
// Genotip kodu cikista: 0, 1, 2 = SNP dosyasinda ilk yazilan alelin (PLINK .bim 5. sutun, EIGENSTRAT .snp 5. sutun) kopya sayisi; 3 = eksik.
(function(root){"use strict";
var NUM_RE=/^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;
function parse_exact(x){x=String(x).trim();return NUM_RE.test(x)?Number(x):NaN}
var ENC=new TextEncoder();
function hash_ids(ids){var n=ids.length,H=0,i,j,b,h,c;if(!n)return"0";for(i=0;i<n;i++){b=ENC.encode(ids[i]);h=0;for(j=0;j<b.length;j++){c=b[j];if(c>127)c=c-256;h=(h*23+c)%4294967296;if(h<0)h=h+4294967296}H=(H*17)%4294967296;H=((H>>>0)^(h>>>0))>>>0}return H.toString(16)}
function file_reader(f){return{name:f.name,size:f.size,read:function(o,l){return f.slice(o,o+l).arrayBuffer().then(function(b){return new Uint8Array(b)})}}}
function mem_reader(name,bytes){return{name:name,size:bytes.length,read:function(o,l){return Promise.resolve(bytes.subarray(o,Math.min(bytes.length,o+l)))}}}
function fields(line){var out=[],n=line.length,i=0,j,c;while(i<n){c=line.charCodeAt(i);if(c===32||c===9||c===13||c===10){i++;continue}j=i+1;while(j<n){c=line.charCodeAt(j);if(c===32||c===9||c===13||c===10)break;j++}out.push(line.substring(i,j));i=j}return out}
async function each_line(rd,fn,cb){var dec=new TextDecoder("utf-8"),CH=8388608,off=0,rest="",buf,txt,p,q;while(off<rd.size){buf=await rd.read(off,Math.min(CH,rd.size-off));if(!buf.length)break;off+=buf.length;txt=rest+dec.decode(buf,{stream:true});p=0;while((q=txt.indexOf("\n",p))>=0){fn(txt.substring(p,q));p=q+1}rest=txt.substring(p);if(cb)await cb(off,rd.size)}rest+=dec.decode();if(rest.length)fn(rest)}
function tab_rows(emit){var head=[],ncol=0,st={ncol:0,push:function(f){if(!f.length)return;if(head){head.push(f);if(head.length===5)st.flush()}else add(f)},flush:function(){var h=head,i;if(!h)return;for(i=0;i<h.length;i++)if(h[i].length>ncol)ncol=h[i].length;st.ncol=ncol;head=null;for(i=0;i<h.length;i++)add(h[i])}};function add(f){var i,r;if(f.length===ncol){emit(f);return}for(i=0;i<f.length;i+=ncol){r=f.slice(i,i+ncol);while(r.length<ncol)r.push("");emit(r)}}return st}
async function read_tab(rd){var rows=[],st=tab_rows(function(r){rows.push(r)});await each_line(rd,function(l){st.push(fields(l))});st.flush();if(!rows.length)throw new Error("empty file: "+rd.name);return{ncol:st.ncol,rows:rows}}
function chrom_code(x,numchrom){var s=x.trim().replace(/^chr/i,"").toUpperCase(),v;if(/^[0-9]+$/.test(s)){v=Number(s);return v<=2147483647?v:-1}if(s==="X")return numchrom+1;if(s==="Y")return numchrom+2;if(s==="MT")return 90;if(s==="XY")return 91;if(s==="2A"||s==="2B")return 2;return -1}
function acode(s){var c;if(s.length!==1)return 5;c=s.charCodeAt(0)&~32;return c===65?1:(c===67?2:(c===71?3:(c===84?4:5)))}
// (ADMIXTURE by mozy70 eki: A/C/G/T disindaki alel yazimlari odd haritasinda saklanir; disa aktarimda geri yazilir)
async function read_snpfile(rd,numchrom,prog){var odd=new Map(),bim=/\.bim$/i.test(rd.name),cap=Math.max(1024,Math.ceil(rd.size/24)),n=0,id=[],chrom=new Int32Array(cap),gpos=new Float64Array(cap),ppos=new Float64Array(cap),a1=new Uint8Array(cap),a2=new Uint8Array(cap),cc=new Map(),has=false,badp=false,st,i;
  function grow(){var c2=cap*2,t;t=new Int32Array(c2);t.set(chrom);chrom=t;t=new Float64Array(c2);t.set(gpos);gpos=t;t=new Float64Array(c2);t.set(ppos);ppos=t;t=new Uint8Array(c2);t.set(a1);a1=t;t=new Uint8Array(c2);t.set(a2);a2=t;cap=c2}
  function code(s){var v=cc.get(s);if(v===undefined){v=chrom_code(s,numchrom);cc.set(s,v)}return v}
  st=tab_rows(function(f){var p;if(n===0){if(bim&&st.ncol<6)throw new Error("bad .bim (columns < 6): "+rd.name);if(!bim&&st.ncol<4)throw new Error("bad .snp (columns < 4): "+rd.name);has=bim||st.ncol>=6}if(n===cap)grow();
    if(bim){id.push(f[1]);chrom[n]=code(f[0]);a1[n]=acode(f[4]);a2[n]=acode(f[5]);if(a1[n]===5||a2[n]===5)odd.set(n,[f[4],f[5]])}else{id.push(f[0]);chrom[n]=code(f[1]);if(has){a1[n]=acode(f[4]);a2[n]=acode(f[5]);if(a1[n]===5||a2[n]===5)odd.set(n,[f[4],f[5]])}}gpos[n]=parse_exact(f[2]);p=parse_exact(f[3]);if(p!==p)badp=true;ppos[n]=p;n++});
  await each_line(rd,function(l){st.push(fields(l))},prog?function(a,b){return prog("snp",a,b)}:null);st.flush();if(!n)throw new Error("empty file: "+rd.name);if(badp)throw new Error("non-numeric physical position in "+rd.name);
  return{n:n,id:id,chrom:chrom.slice(0,n),gpos:gpos.slice(0,n),ppos:ppos.slice(0,n),a1:a1.slice(0,n),a2:a2.slice(0,n),odd:odd,has_alleles:has,name:rd.name,map:null}}
function label_kind(name){return/\.fam$/i.test(name)?"fam":(/\.pedind$/i.test(name)?"pedind":"ind")}
async function read_labels(rd,kind,pm){var x=await read_tab(rd),need,n=x.rows.length,i,r,d,m,mp,ids,un=0;kind=kind||label_kind(rd.name);need={ind:3,pedind:6,fam:6}[kind];if(!need)throw new Error("unknown label kind");if(x.ncol<need)throw new Error(rd.name+": "+x.ncol+" columns found, "+need+" expected");d={n:n,id:new Array(n),sex:new Array(n),pop:new Array(n),kind:kind,mapped:new Uint8Array(n),popmap_unmatched:null};
  for(i=0;i<n;i++){r=x.rows[i];if(kind==="ind"){d.id[i]=r[0];d.sex[i]=r[1];d.pop[i]=r[2]}else if(kind==="pedind"){d.id[i]=r[1];d.sex[i]=r[4];d.pop[i]=r[5]}else{d.id[i]=r[1];d.sex[i]=r[4];d.pop[i]=r[0]}}
  if(pm){m=await read_tab(pm);if(m.ncol<2)throw new Error("population map needs two columns: ID and label");mp=new Map();for(i=0;i<m.rows.length;i++)if(!mp.has(m.rows[i][0]))mp.set(m.rows[i][0],m.rows[i][1]);for(i=0;i<n;i++)if(mp.has(d.id[i])){d.pop[i]=mp.get(d.id[i]);d.mapped[i]=1}ids=new Set(d.id);for(i=0;i<m.rows.length;i++)if(!ids.has(m.rows[i][0]))un++;d.popmap_unmatched=un}return d}
async function geno_kind(rd){var h,i,T=[84,71,69,78,79];if(/\.bed$/i.test(rd.name))return"plink";h=await rd.read(0,5);if(h.length<5)throw new Error("genotype file too short: "+rd.name);for(i=0;i<5;i++)if(h[i]!==T[i])break;if(i===5)return"tgeno";return(h[0]===71&&h[1]===69&&h[2]===78&&h[3]===79)?"packed":"eigenstrat"}
async function check_geno(rd,kind,nind,nsnp,ind_ids,snp_ids,hashcheck){var sz=rd.size,rlen,h,exp,s="",i,p;if(kind==="tgeno")throw new Error("transposed packed genotype files (TGENO) are not supported");
  if(kind==="plink"){rlen=Math.ceil(nind/4);h=await rd.read(0,3);if(!(h.length===3&&h[0]===108&&h[1]===27&&h[2]===1))throw new Error(".bed is not a SNP-major PLINK file (magic bytes)");exp=3+rlen*nsnp;if(sz!==exp)throw new Error(".bed size "+sz+" bytes, expected "+exp+" ("+nind+" individuals x "+nsnp+" SNPs)");return{rlen:rlen}}
  if(kind==="packed"){rlen=Math.max(48,Math.ceil(nind*2/8));h=await rd.read(0,rlen);for(i=0;i<h.length&&h[i]!==0;i++)s+=String.fromCharCode(h[i]);p=s.trim().split(/[ \t]+/);if(p.length<3||p[0]!=="GENO")throw new Error("bad packed genotype header");if(Number(p[1])!==nind)throw new Error("number of individuals "+nind+" != "+p[1]+" in genotype file header");if(Number(p[2])!==nsnp)throw new Error("number of SNPs "+nsnp+" != "+p[2]+" in genotype file header");
    if(hashcheck&&p.length>=5){if(p[3].toLowerCase()!==hash_ids(ind_ids))throw new Error("individual file has changed since genotype file was created (header hash)");if(p[4].toLowerCase()!==hash_ids(snp_ids))throw new Error("snp file has changed since genotype file was created (header hash)")}exp=rlen*(nsnp+1);if(sz!==exp)throw new Error("packed genotype file size "+sz+" bytes, expected "+exp);return{rlen:rlen}}
  return{rlen:nind+1}}

// ---------------------------------------------------------------- genotip akisi: secili sutunlar, satir basina geri cagri
// onRow(j, row): j = dosyadaki SNP sirasi, row = Uint8Array(nc) (yeniden kullanilir; kopyalanmali). want(j) false ise satir cozulmez.
var RA=6;
// suzgec oncesi genotiplerin (0-3) 2 bitlik paketi; 3'ten buyuk deger varsa paketlenmez (null)
function pack2(G){var n=G.length,P=new Uint8Array(Math.ceil(n/4)),i,j=0,m=n-(n%4),b,s;for(i=0;i<m;i+=4){if((G[i]|G[i+1]|G[i+2]|G[i+3])>3)return null;P[j++]=G[i]|(G[i+1]<<2)|(G[i+2]<<4)|(G[i+3]<<6)}if(i<n){b=0;s=0;for(;i<n;i++,s+=2){if(G[i]>3)return null;b|=G[i]<<s}P[j]=b}return P}
function unpack2(P,G){var n=G.length,i,j=0,m=n-(n%4),b;for(i=0;i<m;i+=4){b=P[j++];G[i]=b&3;G[i+1]=(b>>2)&3;G[i+2]=(b>>4)&3;G[i+3]=b>>6}if(i<n){b=P[j];for(;i<n;i++){G[i]=b&3;b>>=2}}}
async function scan_geno(rd,kind,nind,nsnp,cols,want,onRow,prog,cancel){var nc=cols.length,rl=kind==="plink"?Math.ceil(nind/4):(kind==="eigenstrat"?nind+1:Math.max(48,Math.ceil(nind*2/8))),row=new Uint8Array(nc),done=0,n,r,k,v,base,buf,chunk=Math.max(256,Math.min(20000,Math.floor(32e6/rl)));
  function step(){if(cancel&&cancel.cancelled)throw new Error("cancelled");return prog?prog(done,nsnp):null}
  if(kind==="eigenstrat"){var CH=16777216,off=0,eof=false,pos=0,ends,p,q,s,e,c;buf=new Uint8Array(0);
    while(done<nsnp){n=Math.min(chunk,nsnp-done);for(;;){ends=[];p=pos;while(ends.length<n&&(q=buf.indexOf(10,p))>=0){ends.push(q);p=q+1}if(ends.length>=n||eof)break;if(off>=rd.size){eof=true}else{c=await rd.read(off,Math.min(CH,rd.size-off));off+=c.length;if(!c.length)eof=true;else{s=new Uint8Array(buf.length-pos+c.length);s.set(buf.subarray(pos),0);s.set(c,buf.length-pos);buf=s;pos=0}}}
      if(ends.length<n&&eof&&p<buf.length){ends.push(buf.length);p=buf.length}if(ends.length<n)throw new Error("genotype file has "+(done+ends.length)+" lines, expected "+nsnp);
      s=pos;for(r=0;r<n;r++){e=ends[r];base=s;while(e>s&&(buf[e-1]===32||buf[e-1]===9||buf[e-1]===13))e--;if(e-base!==nind)throw new Error("EIGENSTRAT genotype line length != "+nind+" individuals (near SNP "+(done+r+1)+")");
        if(want(done+r)){for(k=0;k<nc;k++){v=buf[base+cols[k]]-48;if(v===9)v=3;else if(v<0||v>2)throw new Error("bad EIGENSTRAT genotype character (near SNP "+(done+r+1)+")");row[k]=v}onRow(done+r,row)}s=ends[r]+1}
      pos=ends[n-1]<buf.length?ends[n-1]+1:buf.length;done+=n;await step()}
    if(pos<buf.length||off<rd.size)throw new Error("genotype file has more than "+nsnp+" lines")}
  else{var plink=kind==="plink",hdr=plink?3:rl,bo=new Int32Array(nc),sh=new Int32Array(nc),lut=plink?[2,3,1,0]:[0,1,2,3];for(k=0;k<nc;k++){bo[k]=cols[k]>>2;sh[k]=plink?2*(cols[k]%4):6-2*(cols[k]%4)}
    // ileri okuma: en cok RA parca ayni anda istenir (tarayicida dosya okuma islek parcaciklarinda kosar), parcalar dosya sirasiyla islenir; sonuc tek tek okumayla aynidir
    var kuy=[],sonra=0,it,ileri=typeof rd.readKeep==="function",ra=ileri?RA:1;function iste(){var m,pr;while(kuy.length<ra&&sonra<nsnp){m=Math.min(chunk,nsnp-sonra);pr=ileri?rd.readKeep(hdr+sonra*rl,rl*m):rd.read(hdr+sonra*rl,rl*m);pr.catch(function(){});kuy.push({n:m,p:pr});sonra+=m}}
    // readKeep'i olmayan okuyucuda (bir sonraki okumada onceki parcayi birakan ya da eszamanli okuyucular) parcalar tek tek istenir: bir sonraki okuma, eldeki parca islendikten sonra baslar
    iste();while(done<nsnp){it=kuy.shift();n=it.n;buf=await it.p;if(buf.length<rl*n)throw new Error("genotype file shorter than expected");if(ileri)iste();
      for(r=0;r<n;r++){if(!want(done+r))continue;base=r*rl;for(k=0;k<nc;k++)row[k]=lut[(buf[base+bo[k]]>>sh[k])&3];onRow(done+r,row)}
      done+=n;if(ileri&&rd.free)rd.free(buf);else iste();await step()}}
}
// ---------------------------------------------------------------- LD budamasi (PLINK 1.07 --indep-pairwise kurali)
// Pencere W SNP, kayma S SNP, esik r2. Penceredeki her cift icin r2 > esik ise dusuk MAF'li SNP (esitlikte sonraki) atilir; onceki pencerede degerlendirilmis ciftler yeniden hesaplanmaz.
// r2: iki SNP'de birlikte gozlenen bireyler uzerinden genotip degerlerinin (0, 1, 2) Pearson korelasyonunun karesi; ortak gozlem minOv'dan azsa cift sinanmaz.
// G: satir-oncelikli (M x N); idx: kromozom ici siraya dizilmis SNP satir numaralari (kromozom basina ayri cagrilir); keep yerinde guncellenir.
function ld_prune(G,N,idx,maf,keep,W,S,thr,minOv,tick){var L=idx.length,start=0,prevEnd=0,end,a,b,i,j,ra,rb,ob=new Int32Array(N),no,n,x,y,sx,sy,sxx,syy,sxy,vx,vy,cv,pairs=0,pruned=0;
  while(start<L){end=Math.min(start+W,L);
    for(a=start;a<end;a++){i=idx[a];if(!keep[i])continue;ra=i*N;no=0;for(x=0;x<N;x++)if(G[ra+x]!==3)ob[no++]=x;
      for(b=Math.max(a+1,prevEnd);b<end;b++){j=idx[b];if(!keep[j])continue;rb=j*N;n=0;sx=0;sy=0;sxx=0;syy=0;sxy=0;
        for(x=0;x<no;x++){y=G[rb+ob[x]];if(y===3)continue;var gx=G[ra+ob[x]];n++;sx+=gx;sy+=y;sxx+=gx*gx;syy+=y*y;sxy+=gx*y}
        pairs++;if(n<minOv)continue;vx=n*sxx-sx*sx;vy=n*syy-sy*sy;if(!(vx>0&&vy>0))continue;cv=n*sxy-sx*sy;
        if(cv*cv>thr*vx*vy){pruned++;if(maf[i]<maf[j]){keep[i]=0;break}else keep[j]=0}}}
    prevEnd=end;if(end>=L)break;start+=S;if(tick)tick(start,L)}
  return{pairs:pairs,pruned:pruned}}
// ---------------------------------------------------------------- veri hazirligi
// src: {geno, snp, ind} okuyucular; sel.cols: secili birey sutunlari (ind dosyasindaki sira); flt: suzgecler.
// flt: {numchrom:22, geno:1 (SNP basina en cok eksik orani), maf:0 (en kucuk MAF; MAF = 0 olan SNP her durumda atilir), keepMono: true ise tek bicimli ve MAF suzgeci uygulanmaz (hesaplayiciyla izdusum: SNP kumesini hesaplayici belirler), ld:null | {w:200,s:25,r2:0.4,minOv:20}, ploidy:"auto"|"diploid", hetThr:0.01, block:{cM:5, Mb:5}}
// Donus: G (M x N, satir-oncelikli), SNP bilgileri, ploidi, suzgec sayimlari, bootstrap bloklari.
async function adx_prepare(src,sel,flt,o){o=o||{};flt=flt||{};var t0=Date.now(),nc_=flt.numchrom==null?22:flt.numchrom,prog=o.on_progress||null,cancel=o.cancel||null,snp=o.snp||await read_snpfile(src.snp,nc_,prog?function(s,x,y){return prog("snp",x,y)}:null),lab=o.lab||await read_labels(src.ind,o.label_kind,o.popmap||null),kind=await geno_kind(src.geno),cols=Int32Array.from(sel.cols),N=cols.length,i,j,k,g,M0=0,rowOf,G,r,ro,nAuto=0;
  if(kind==="tgeno")throw new Error("transposed packed genotype files (TGENO) are not supported");
  await check_geno(src.geno,kind,lab.n,snp.n,lab.id,snp.id,true);
  // harici bireyler (K45): lab.n ve sonrasindaki sutun numaralari o.ext kaynaklarina aittir; panel bireyleri ve onlarin G icindeki yerleri ayrilir
  var ext=o.ext||null,nAll=lab.n+(ext?ext.n:0),slot=null,pc=[],pa=[],xc=[],xa=[];
  if(N<1)throw new Error("no individuals selected");for(i=0;i<N;i++){if(!(cols[i]>=0&&cols[i]<nAll))throw new Error("individual index out of range");if(cols[i]<lab.n){pc.push(cols[i]);pa.push(i)}else{xc.push(cols[i]-lab.n);xa.push(i)}}
  rowOf=new Int32Array(snp.n).fill(-1);for(j=0;j<snp.n;j++){if(snp.chrom[j]>=1&&snp.chrom[j]<=nc_)rowOf[j]=nAuto++;}
  if(nAuto===0)throw new Error("no autosomal SNPs (chromosomes 1-"+nc_+")");
  if(nAuto*N>2.0e9)throw new Error("too much data for the browser: "+nAuto+" SNPs x "+N+" individuals");
  G=new Uint8Array(nAuto*N);
  // o.raw: cagiranin tuttugu kap ({G, nAuto, N}); ayni dosyalar ve ayni bireylerle yeniden hazirlikta (yalniz suzgecler degistiginde) genotip dosyasi yeniden okunmaz, suzgec oncesi genotipler bu kaptan (2 bitlik paket) acilir
  var ham=o.raw||null,hamdan=false,hamImza=ham?kind+"|"+lab.n+"|"+snp.n+"|"+nc_:"",hmap=null;
  // v0.3.3 (K34 E2): onbellekteki birey kumesi yeni secimi kapsiyorsa genotipler onbellekten alinir; onbellek yeni secimle degistirilmez (birey geri eklenince yine dosya okunmaz)
  if(xc.length){var pcol=Int32Array.from(pc),nP=pc.length,x2,b2;if(nP){if(ham&&ham.G&&ham.nAuto===nAuto&&ham.sig===hamImza&&ham.cols)hmap=sub_map(ham.cols,pcol);
      if(hmap){unpack2at(ham.G,ham.N,hmap.map,pa,G,nAuto,N);hamdan=true}
      else{await scan_geno(src.geno,kind,lab.n,snp.n,pcol,function(j){return rowOf[j]>=0},function(j,row){b2=rowOf[j]*N;for(x2=0;x2<nP;x2++)G[b2+pa[x2]]=row[x2]},prog?function(x,y){return prog("geno",x,y)}:null,cancel);if(ham){ham.G=nAuto*nP<=1.6e9?pack2at(G,nAuto,N,pa):null;ham.nAuto=nAuto;ham.N=nP;ham.sig=hamImza;ham.cols=pcol}}}else hamdan=true;
    slot=await ext.fill({snp:snp,rowOf:rowOf,nAuto:nAuto,G:G,N:N,cols:xc,at:xa,panelAt:pa},prog?function(x,y){return prog("ext",x,y)}:null,cancel)}
  else{
  if(ham&&ham.G&&ham.nAuto===nAuto&&ham.sig===hamImza&&ham.cols)hmap=sub_map(ham.cols,cols);
  if(hmap){if(hmap.same)unpack2(ham.G,G);else unpack2sub(ham.G,ham.N,hmap.map,G,nAuto,N);hamdan=true}
  else{await scan_geno(src.geno,kind,lab.n,snp.n,cols,function(j){return rowOf[j]>=0},function(j,row){G.set(row,rowOf[j]*N)},prog?function(x,y){return prog("geno",x,y)}:null,cancel);if(ham){ham.G=nAuto*N<=1.6e9?pack2(G):null;ham.nAuto=nAuto;ham.N=N;ham.sig=hamImza;ham.cols=Int32Array.from(cols)}}}
  var fidx=new Int32Array(nAuto);for(j=0,r=0;j<snp.n;j++)if(rowOf[j]>=0)fidx[r++]=j;
  // ploidi
  // Tespit her zaman butun otozomal SNP'lerde, suzgeclerden once ve birey bazinda yapilir (secili oteki bireylerden bagimsiz). Elle duzeltme (flt.ploidyManual[i] = 1 | 2) tespitin ustune yazilir.
  var pl,pm=flt.ploidy||"auto",pinfo=detect(G,N,nAuto,flt.hetThr==null?0.01:flt.hetThr),pauto=pinfo.ploidy,pman=new Uint8Array(N);
  pl=pm==="auto"?Uint8Array.from(pauto):new Uint8Array(N).fill(2);
  if(flt.ploidyManual)for(i=0;i<N;i++){g=flt.ploidyManual[i];if(g===1||g===2){pl[i]=g;pman[i]=g}else if(g!=null&&g!==0)throw new Error("manual ploidy must be 1 or 2")}
  // ayni birey denetimi (K46): butun otozomal SNP'lerde, suzgeclerden once; ploidi olarak genotipten bulunan deger kullanilir
  var same=o.same?await o.same(G,N,nAuto,pauto,{on_progress:prog}):null;
  // SNP istatistikleri ve suzgecler
  var keep=new Uint8Array(nAuto),maf=new Float64Array(nAuto),miss=new Float64Array(nAuto),cnt={auto:nAuto,dup:0,dupId:0,dupPos:0,allMissing:0,geno:0,mono:0,maf:0,ld:0,cover:0,coverFrac:0},gmax=flt.geno==null?1:flt.geno,mmin=flt.maf==null?0:flt.maf,c=new Float64Array(N);
  for(i=0;i<N;i++)c[i]=pl[i]/2;
  // sel.roles: secili birey basina bilesen numarasi (referans) ya da -1 (hedef). flt.refOnly (denetimli kip ve referansli izdusum): eksiklik, tek bicimlilik, MAF, LD budamasi ve kapsam
  // yalniz referans bireylerden hesaplanir; hedefler SNP kumesini etkilemez. flt.cover: {min: bilesen basina en az gozlenen alel (ploidi agirlikli; varsayilan 1)} ya da false (kapali).
  // flt.cover.frac (deneysel, istege bagli; K19): verilirse ve 0'dan buyukse SNP, her bilesende olasi alellerin (ploidi toplami) en az bu orani gozlenmisse kalir; cnt.cover kapsamdan atilanlarin tamami, cnt.coverFrac yalniz oran kuralindan atilanlar.
  // Denetimsiz kipte (roles yok ya da refOnly degil) hesap v0.1.0 ile aynidir.
  var roles=sel.roles?Int32Array.from(sel.roles):null,refOnly=!!(flt.refOnly&&roles),refCols=[],tgtCols=[],Kc=0,x,cov=null,covd=null;
  if(roles){if(roles.length!==N)throw new Error("roles length differs from the number of selected individuals");for(i=0;i<N;i++){if(roles[i]>=0){refCols.push(i);if(roles[i]+1>Kc)Kc=roles[i]+1}else tgtCols.push(i)}}
  if(refOnly&&!refCols.length)throw new Error("reference-only filtering needs reference individuals");
  var nRf=refCols.length,nTg=tgtCols.length,gk=new Float64Array(Kc),cmin=flt.cover===false?0:(flt.cover&&flt.cover.min!=null?flt.cover.min:1),cfrac=flt.cover&&flt.cover.frac>0?+flt.cover.frac:0,gpos=new Float64Array(Kc),useCov=refOnly&&(cmin>0||cfrac>0),nobR,a1R,naR,okc,okf;
  if(cfrac>1)throw new Error("coverage fraction must be between 0 and 1");for(x=0;x<nRf;x++)gpos[roles[refCols[x]]]+=2*c[refCols[x]];
  if(useCov)covd=new Uint8Array(nAuto);
  if(roles&&nRf)cov={K:Kc,tgt:Int32Array.from(tgtCols),nobsAuto:new Float64Array(nTg),has:new Float64Array(nTg*Kc),alleles:new Float64Array(nTg*Kc),grpHas:new Float64Array(Kc),grpAlleles:new Float64Array(Kc),nRefSnp:0,min:cmin,frac:cfrac,possible:Array.from(gpos),applied:useCov};
  // yinelenen SNP'ler (v0.3.3, K34 D2): ayni kimlik ya da ayni kromozom:konum birden cok satirda geciyorsa butun kopyalar atilir (hangisinin dogru oldugu bilinemez); butun kiplerde, ote suzgeclerden ve kapsam olcumunden once
  var dupm=dup_rows(snp,fidx,nAuto,cnt);
  for(r=0;r<nAuto;r++){if(dupm&&dupm[r]){cnt.dup++;continue}ro=r*N;var nob=0,a1=0,na=0;
    if(cov){gk.fill(0);nobR=0;a1R=0;naR=0;for(x=0;x<nRf;x++){i=refCols[x];g=G[ro+i];if(g!==3){nobR++;a1R+=c[i]*g;naR+=2*c[i];gk[roles[i]]+=2*c[i]}}
      if(nobR>0){cov.nRefSnp++;for(k=0;k<Kc;k++)if(gk[k]>0){cov.grpHas[k]++;cov.grpAlleles[k]+=gk[k]}}
      for(x=0;x<nTg;x++){if(G[ro+tgtCols[x]]===3)continue;cov.nobsAuto[x]++;for(k=0;k<Kc;k++)if(gk[k]>0){cov.has[x*Kc+k]++;cov.alleles[x*Kc+k]+=gk[k]}}}
    if(refOnly){nob=nobR;a1=a1R;na=naR;miss[r]=1-nob/nRf}else{for(i=0;i<N;i++){g=G[ro+i];if(g!==3){nob++;a1+=c[i]*g;na+=2*c[i]}}miss[r]=1-nob/N}
    if(nob===0){cnt.allMissing++;continue}if(miss[r]>gmax+1e-12){cnt.geno++;continue}var f=a1/na,m=f<0.5?f:1-f;maf[r]=m;
    if(!flt.keepMono){if(m<=0){cnt.mono++;continue}if(m<mmin-1e-12){cnt.maf++;continue}}
    if(useCov){okc=true;okf=true;for(k=0;k<Kc;k++)if(gk[k]<cmin){okc=false;break}if(okc&&cfrac>0)for(k=0;k<Kc;k++)if(gk[k]<cfrac*gpos[k]-1e-9){okf=false;break}if(!okc||!okf){cnt.cover++;if(okc)cnt.coverFrac++;covd[r]=1;continue}}
    keep[r]=1}
  // LD budamasi (kromozom ici fiziksel siraya gore)
  var ldst=null;
  if(flt.ld){var Gl=G,Nl=N;if(refOnly){Nl=nRf;Gl=new Uint8Array(nAuto*nRf);for(r=0;r<nAuto;r++){if(!keep[r])continue;ro=r*N;for(x=0;x<nRf;x++)Gl[r*nRf+x]=G[ro+refCols[x]]}}
    var byC={},ch,arr,W=flt.ld.w||200,St=flt.ld.s||25,thr=flt.ld.r2==null?0.4:flt.ld.r2,mo=Math.min(flt.ld.minOv==null?20:flt.ld.minOv,Nl),tot=0,dn=0,kept0=0;
    for(r=0;r<nAuto;r++){if(!keep[r])continue;kept0++;ch=snp.chrom[fidx[r]];(byC[ch]||(byC[ch]=[])).push(r)}
    ldst={pairs:0,pruned:0,w:W,s:St,r2:thr,minOv:mo};var chs=Object.keys(byC).map(Number).sort(function(x,y){return x-y});
    for(k=0;k<chs.length;k++){arr=byC[chs[k]];arr.sort(function(x,y){return snp.ppos[fidx[x]]-snp.ppos[fidx[y]]||x-y});var q=ld_prune(Gl,Nl,Int32Array.from(arr),maf,keep,W,St,thr,mo,null);ldst.pairs+=q.pairs;dn+=arr.length;if(prog)await prog("ld",dn,kept0);if(cancel&&cancel.cancelled)throw new Error("cancelled")}
    for(r=0;r<nAuto;r++)if(!keep[r]&&maf[r]>0&&miss[r]<=gmax+1e-12&&maf[r]>=mmin-1e-12&&miss[r]<1&&!(covd&&covd[r]))cnt.ld++;Gl=null}
  // sikistirma
  var M=0;for(r=0;r<nAuto;r++)if(keep[r]){if(M!==r)G.copyWithin(M*N,r*N,r*N+N);fidx[M]=fidx[r];maf[M]=maf[r];miss[M]=miss[r];M++}
  if(M===0){// v0.4.1: ileti suzgec basina sayilari, en dusuk eksikligi ve daha yuksek eksiklik sinirlarinda (oteki suzgecler ayni, LD budamasindan once) kalacak SNP sayisini tasir
    var LM=[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,0.95,1],LC=LM.map(function(){return 0}),mn=1;for(r=0;r<nAuto;r++){if((dupm&&dupm[r])||!(miss[r]<1))continue;if(miss[r]<mn)mn=miss[r];ro=r*N;var a2=0,n2=0;gk.fill(0);for(x=0;x<(refOnly?nRf:N);x++){i=refOnly?refCols[x]:x;g=G[ro+i];if(g!==3){a2+=c[i]*g;n2+=2*c[i];if(refOnly)gk[roles[i]]+=2*c[i]}}
      var f2=a2/n2,m2=f2<0.5?f2:1-f2;if(!flt.keepMono&&(m2<=0||m2<mmin-1e-12))continue;if(useCov){okc=true;for(k=0;k<Kc;k++)if(gk[k]<cmin||(cfrac>0&&gk[k]<cfrac*gpos[k]-1e-9)){okc=false;break}if(!okc)continue}for(k=0;k<LM.length;k++)if(miss[r]<=LM[k]+1e-12)LC[k]++}
    throw new Error("ADX:prep_nosnp|"+[nAuto,cnt.dup||0,cnt.allMissing,cnt.geno,cnt.mono,cnt.maf,cnt.cover||0,gmax,mn.toFixed(3),LM.map(function(z,q){return z>gmax&&LC[q]?z+":"+LC[q]:""}).filter(function(z){return z}).join(",")].join("|"))}
  G=G.slice(0,M*N);fidx=fidx.slice(0,M);
  var info={id:new Array(M),chrom:new Int32Array(M),ppos:new Float64Array(M),gpos:new Float64Array(M),a1:new Uint8Array(M),a2:new Uint8Array(M),maf:maf.slice(0,M),miss:miss.slice(0,M),fidx:fidx};
  info.odd=new Map();
  for(r=0;r<M;r++){j=fidx[r];info.id[r]=snp.id[j];info.chrom[r]=snp.chrom[j];info.ppos[r]=snp.ppos[j];info.gpos[r]=snp.gpos[j];info.a1[r]=snp.a1[j];info.a2[r]=snp.a2[j];if(snp.odd&&snp.odd.has(j))info.odd.set(r,snp.odd.get(j));if(slot&&slot.has(j)){var sv=slot.get(j);info.a1[r]=acode(sv[0]);info.a2[r]=acode(sv[1]);if(info.a1[r]===5||info.a2[r]===5)info.odd.set(r,[sv[0],sv[1]]);else info.odd.delete(r)}}
  // birey basina gozlenen SNP sayisi
  var nobs=new Float64Array(N);for(r=0;r<M;r++){ro=r*N;for(i=0;i<N;i++)if(G[ro+i]!==3)nobs[i]++}
  var bl=blocks(info,flt.block||{});
  return{fromMemory:hamdan,G:G,N:N,M:M,cols:cols,ids:o.who?Array.from(o.who.ids):Array.from(cols,function(x){return lab.id[x]}),pops:o.who?Array.from(o.who.pops):Array.from(cols,function(x){return lab.pop[x]}),same:same,nExt:xc.length,ploidy:pl,ploidyMode:pm,ploidyInfo:{het:pinfo.het,obs:pinfo.obs,nHap:pinfo.nHap,nNone:pinfo.nNone,thr:pinfo.thr,auto:pauto,manual:pman},roles:roles,refOnly:refOnly,cover:cov,snp:info,has_alleles:snp.has_alleles,nobs:nobs,counts:cnt,ld:ldst,blocks:bl,kind:kind,n_snp_file:snp.n,secs:(Date.now()-t0)/1000}}
// alt kume: hc (onbellekteki dosya sutunlari) icinde cols'un yerleri; biri yoksa null. same: ayni sira ve sayi
function sub_map(hc,cols){var pos=new Map(),i,p,map=new Int32Array(cols.length),same=hc.length===cols.length;for(i=0;i<hc.length;i++)pos.set(hc[i],i);for(i=0;i<cols.length;i++){p=pos.get(cols[i]);if(p===undefined)return null;map[i]=p;if(p!==i)same=false}return{map:map,same:same}}
// 2 bitlik paket: satir basina yalniz at'taki sutunlar; 2 bitlik paketten map'teki bireyler G'nin at yerlerine acilir (harici bireyli secimler)
function pack2at(G,M,N,at){var n=at.length,P=new Uint8Array(Math.ceil(M*n/4)),r,i,b,q=0;for(r=0;r<M;r++){b=r*N;for(i=0;i<n;i++,q++)P[q>>2]|=(G[b+at[i]]&3)<<((q&3)*2)}return P}
function unpack2at(P,No,map,at,G,M,N){var r,i,q,b,o,n=at.length;for(r=0;r<M;r++){b=r*No;o=r*N;for(i=0;i<n;i++){q=b+map[i];G[o+at[i]]=(P[Math.floor(q/4)]>>((q%4)*2))&3}}}
// 2 bitlik paketten (satir basina No birey) secilen sutunlarin acilmasi
function unpack2sub(P,No,map,G,M,N){var r,i,q,b,o=0;for(r=0;r<M;r++){b=r*No;for(i=0;i<N;i++){q=b+map[i];G[o++]=(P[q>>2]>>((q&3)*2))&3}}}
// yinelenen satirlar: kimlik ("." ve bos sayilmaz) ya da kromozom:fiziksel konum (konum > 0) birden cok otozomal satirda; donus null (yok) ya da satir basina 1 (kimlik), 2 (konum), 3 (ikisi).
// Bellek: kimlik icin 32 bitlik FNV-1a ozeti ve konum anahtari dizileri siralanir; yalniz ozeti cakisan satirlarda dizgiler karsilastirilir.
function dup_rows(snp,fidx,n,cnt){var hi=new Uint32Array(n),kp=new Float64Array(n),r,j,s,h,c,i;
  for(r=0;r<n;r++){j=fidx[r];s=snp.id[j];if(s&&s!=="."){h=2166136261;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}hi[r]=(h>>>0)||1}c=snp.ppos[j];kp[r]=c>0&&c<1e10?snp.chrom[j]*1e10+c:-1}
  function rep(a,none){var b=a.slice().sort(),set=new Set(),k;for(k=1;k<b.length;k++)if(b[k]===b[k-1]&&b[k]!==none)set.add(b[k]);return set}
  var sh=rep(hi,0),sp=rep(kp,-1),m,grp;if(!sh.size&&!sp.size)return null;m=new Uint8Array(n);
  if(sh.size){grp=new Map();for(r=0;r<n;r++)if(hi[r]&&sh.has(hi[r])){var L=grp.get(hi[r]);if(!L)grp.set(hi[r],L=[]);L.push(r)}
    grp.forEach(function(L){var by=new Map();L.forEach(function(r){var z=snp.id[fidx[r]],q=by.get(z);if(q)q.push(r);else by.set(z,[r])});by.forEach(function(q){if(q.length>1)q.forEach(function(r){m[r]|=1;cnt.dupId++})})})}
  if(sp.size)for(r=0;r<n;r++)if(kp[r]>=0&&sp.has(kp[r])){m[r]|=2;cnt.dupPos++}
  for(r=0;r<n;r++)if(m[r])return m;return null}
// psodo-haploid tespiti (motordaki detectPloidy ile ayni kural; motor yuklu degilse burada)
function detect(G,N,M,thr){var het=new Float64Array(N),obs=new Float64Array(N),pl=new Uint8Array(N),j,i,g,go,nHap=0,nNone=0;
  for(j=0;j<M;j++){go=j*N;for(i=0;i<N;i++){g=G[go+i];if(g<3){obs[i]++;if(g===1)het[i]++}}}
  for(i=0;i<N;i++){if(obs[i]===0){pl[i]=2;nNone++}else if(het[i]/obs[i]<thr){pl[i]=1;nHap++}else pl[i]=2}
  return{ploidy:pl,het:het,obs:obs,nHap:nHap,nNone:nNone,thr:thr}}
// bootstrap bloklari: genetik konum varsa (sifirdan farkli) cM.lik bloklar, yoksa Mb.lik fiziksel bloklar; kromozom sinirinda blok kesilir.
// Genetik birim: en buyuk deger > 50 ise santiMorgan, degilse Morgan sayilir.
function blocks(info,o){var M=info.chrom.length,id=new Int32Array(M),r,ch,key,nb=0,last="",gmax=0,nz=0,basis,size,scale,v;
  for(r=0;r<M;r++){v=info.gpos[r];if(v!==0&&v===v)nz++;if(v>gmax)gmax=v}
  if(nz>M*0.5){basis="cM";size=o.cM||5;scale=gmax>50?1:100}else{basis="Mb";size=o.Mb||5;scale=1e-6}
  for(r=0;r<M;r++){ch=info.chrom[r];v=basis==="cM"?info.gpos[r]*scale:info.ppos[r]*scale;key=ch+":"+Math.floor(v/size);if(key!==last){nb++;last=key}id[r]=nb-1}
  return{id:id,n:nb,basis:basis,size:size}}

// ---------------------------------------------------------------- ploidi tablosu (on kontrol)
// Birey basina: gozlenen otozomal SNP, heterozigot SNP, oran, otomatik ploidi, elle secim, kullanilan ploidi ve uyarilar.
// border: heterozigot orani [PL_WARN_LO, PL_WARN_HI] araliginda (siniflandirma esigine yakin); few: gozlenen SNP PL_MIN_OBS'tan az (oran guvenilir degil; hic gozlem yoksa none).
var PL_WARN_LO=0.002,PL_WARN_HI=0.05,PL_MIN_OBS=1000;
function ploidy_table(d){var N=d.N,pi=d.ploidyInfo,T={N:N,thr:pi.thr,lo:PL_WARN_LO,hi:PL_WARN_HI,minObs:PL_MIN_OBS,mode:d.ploidyMode,obs:Array.from(pi.obs),het:Array.from(pi.het),rate:new Array(N),auto:Array.from(pi.auto),manual:Array.from(pi.manual),ploidy:Array.from(d.ploidy),border:new Array(N),few:new Array(N),none:new Array(N),nBorder:0,nFew:0,nNone:0,nManual:0},i,r;
  for(i=0;i<N;i++){r=pi.obs[i]>0?pi.het[i]/pi.obs[i]:NaN;T.rate[i]=r;T.none[i]=pi.obs[i]===0?1:0;T.few[i]=pi.obs[i]<PL_MIN_OBS?1:0;T.border[i]=r>=PL_WARN_LO&&r<=PL_WARN_HI?1:0;T.nBorder+=T.border[i];T.nFew+=T.few[i];T.nNone+=T.none[i];if(pi.manual[i])T.nManual++}
  return T}
// ---------------------------------------------------------------- referans frekanslari (P_ref)
// Yalniz referans bireylerden, ploidi agirlikli alel sayimi orani (psodo-haploid birey 1, diploid birey 2 alel sayilir); motorun refFreq islevi ile ayni deger, [lo, hi] araligina kirpilir.
// Bir bilesenin hic gozlemi olmayan SNP'de deger NaN'dir (0 ya da 0,5 degil) ve ok[r] = 0 olur. n: SNP x bilesen gozlenen alel sayisi.
function ref_freq(d,K,lo,hi){var N=d.N,M=d.M,G=d.G,roles=d.roles,pl=d.ploidy,F=new Float64Array(M*K),n=new Float64Array(M*K),ok=new Uint8Array(M),refs=[],a=new Float64Array(K),r,x,i,g,k,c,v,all,miss=0;if(!roles)throw new Error("roles are required");lo=lo==null?1e-5:lo;hi=hi==null?1-1e-5:hi;
  for(i=0;i<N;i++)if(roles[i]>=0){if(roles[i]>=K)throw new Error("component index outside K");refs.push(i)}
  for(r=0;r<M;r++){a.fill(0);for(x=0;x<refs.length;x++){i=refs[x];g=G[r*N+i];if(g===3)continue;c=pl[i]/2;k=roles[i];a[k]+=c*g;n[r*K+k]+=2*c}
    all=1;for(k=0;k<K;k++){if(n[r*K+k]>0){v=a[k]/n[r*K+k];F[r*K+k]=v<lo?lo:v>hi?hi:v}else{F[r*K+k]=NaN;all=0}}ok[r]=all;if(!all)miss++}
  return{F:F,n:n,ok:ok,missing:miss,K:K}}
// ---------------------------------------------------------------- referans alel sayimlari, duzeltmeli FST, kapsam olcumleri, sayim dosyasi (v0.3.0; K14, K15, K16)
// ref_counts: SNP x bilesen gozlenen alel sayisi (AN) ve ilk alelin (A1) sayisi (AC); ploidi agirlikli, ref_freq ile ayni sayim (F = AC / AN).
function ref_counts(d,K){var N=d.N,M=d.M,G=d.G,roles=d.roles,pl=d.ploidy,AN=new Float64Array(M*K),AC=new Float64Array(M*K),refs=[],r,x,i,g,c,k;if(!roles)throw new Error("roles are required");
  for(i=0;i<N;i++)if(roles[i]>=0){if(roles[i]>=K)throw new Error("component index outside K");refs.push(i)}
  for(r=0;r<M;r++)for(x=0;x<refs.length;x++){i=refs[x];g=G[r*N+i];if(g===3)continue;c=pl[i]/2;k=r*K+roles[i];AC[k]+=c*g;AN[k]+=2*c}
  return{AN:AN,AC:AC,K:K,M:M}}
// fst_hudson: referans gruplari arasi FST; Hudson kestiricisi, sonlu orneklem duzeltmeli, ortalamalarin orani (Bhatia, Patterson, Sankararaman, Price 2013, Genome Res 23:1514).
// Pay: sum_j [(p1-p2)^2 - p1(1-p1)/(n1-1) - p2(1-p2)/(n2-1)]; payda: sum_j [p1(1-p2) + p2(1-p1)]; p = AC/AN, n = AN. Bir cift icin yalniz iki grupta da n >= 2 olan SNP'ler kullanilir.
// o.w: SNP agirliklari (0 olan disarida). Donus: fst (K x K, simetrik, kosegen 0; kullanilabilir SNP yoksa NaN; kestirici yansiz oldugu icin cok yakin gruplarda sifirin biraz altina inebilir, kirpilmaz), raw (ayni SNP'lerde duzeltmesiz deger), nsnp (cift basina kullanilan SNP sayisi).
function fst_hudson(cn,o){o=o||{};var K=cn.K,M=cn.M,AN=cn.AN,AC=cn.AC,w=o.w||null,X=new Float64Array(K*K),X0=new Float64Array(K*K),D=new Float64Array(K*K),ns=new Float64Array(K*K),out=new Float64Array(K*K),raw=new Float64Array(K*K),j,a,b,na,nb,pa,pb,wj,q,dd;
  for(j=0;j<M;j++){wj=w?w[j]:1;if(!(wj>0))continue;for(a=1;a<K;a++){na=AN[j*K+a];if(!(na>=2))continue;pa=AC[j*K+a]/na;for(b=0;b<a;b++){nb=AN[j*K+b];if(!(nb>=2))continue;pb=AC[j*K+b]/nb;q=a*K+b;dd=(pa-pb)*(pa-pb);X0[q]+=wj*dd;X[q]+=wj*(dd-pa*(1-pa)/(na-1)-pb*(1-pb)/(nb-1));D[q]+=wj*(pa*(1-pb)+pb*(1-pa));ns[q]+=1}}}
  for(a=1;a<K;a++)for(b=0;b<a;b++){q=a*K+b;out[q]=out[b*K+a]=D[q]>0?X[q]/D[q]:NaN;raw[q]=raw[b*K+a]=D[q]>0?X0[q]/D[q]:NaN;ns[b*K+a]=ns[q]}
  return{fst:out,raw:raw,nsnp:ns,K:K}}
// ref_quality: referans gruplarinin kapsam olcumleri (yalniz tanimlayici; esik ya da hukum icermez), suzgeclerden sonraki SNP kumesinde.
// Grup basina: nInd, nHap (ploidi 1), nDip, possible (olasi alel = ploidi toplami), an {min, q05, q25, med, mean} (SNP basina gozlenen alel sayisi; q = birikimli pay p'ye ulasan en kucuk deger), zero (hic gozlem olmayan SNP orani), lt2 (2'den az alel gozlenen SNP orani),
// fix01 (gozlem olan SNP'lerde frekansi tam 0 ya da 1 olanlarin orani), hist (AN / possible onda birlik dilimlerine gore SNP sayisi; son dilim 1'i icerir), labels [{name, nInd, share (grubun gozlenen alellerindeki pay), unobs (etiketin hic gozlenmedigi SNP orani)}].
// Birey basina: call (son SNP kumesinde gozlenen SNP orani).
function ref_quality(d,K){var N=d.N,M=d.M,G=d.G,roles=d.roles,pl=d.ploidy,pops=d.pops||[],refs=[],grp=[],k,i,x,r,g,c,L,li,q,v,t;if(!roles)throw new Error("roles are required");
  for(k=0;k<K;k++)grp.push({nInd:0,nHap:0,nDip:0,possible:0,labels:[],lidx:new Map(),cnt:null,sum:0,fix:0,obs:0});
  var labOf=new Int32Array(N).fill(-1);
  for(i=0;i<N;i++){k=roles[i];if(!(k>=0))continue;if(k>=K)throw new Error("component index outside K");refs.push(i);q=grp[k];q.nInd++;if(pl[i]===1)q.nHap++;else q.nDip++;q.possible+=pl[i];L=String(pops[i]);if(!q.lidx.has(L)){q.lidx.set(L,q.labels.length);q.labels.push({name:L,nInd:0,alleles:0,unobs:0})}li=q.lidx.get(L);labOf[i]=li;q.labels[li].nInd++}
  for(k=0;k<K;k++)grp[k].cnt=new Float64Array(Math.round(grp[k].possible)+1);
  var an=new Float64Array(K),ac=new Float64Array(K),lab=[];for(k=0;k<K;k++)lab.push(new Float64Array(grp[k].labels.length));
  for(r=0;r<M;r++){an.fill(0);ac.fill(0);for(k=0;k<K;k++)lab[k].fill(0);
    for(x=0;x<refs.length;x++){i=refs[x];g=G[r*N+i];if(g===3)continue;c=pl[i]/2;k=roles[i];an[k]+=2*c;ac[k]+=c*g;lab[k][labOf[i]]+=2*c}
    for(k=0;k<K;k++){q=grp[k];q.cnt[Math.round(an[k])]++;q.sum+=an[k];if(an[k]>0){q.obs++;if(ac[k]<=0||ac[k]>=an[k])q.fix++}for(li=0;li<q.labels.length;li++){v=lab[k][li];q.labels[li].alleles+=v;if(!(v>0))q.labels[li].unobs++}}}
  function qu(cnt,p){var need=p*M,c2=0,z;for(z=0;z<cnt.length;z++){c2+=cnt[z];if(c2>0&&c2>=need)return z}return cnt.length-1}
  var out=[];for(k=0;k<K;k++){q=grp[k];var hist=new Float64Array(10),mn=-1;for(t=0;t<q.cnt.length;t++){if(!q.cnt[t])continue;if(mn<0)mn=t;v=q.possible>0?Math.min(9,Math.floor(10*t/q.possible)):0;hist[v]+=q.cnt[t]}
    out.push({k:k,nInd:q.nInd,nHap:q.nHap,nDip:q.nDip,possible:q.possible,an:{min:mn<0?0:mn,q05:qu(q.cnt,0.05),q25:qu(q.cnt,0.25),med:qu(q.cnt,0.5),mean:M?q.sum/M:NaN},zero:M?q.cnt[0]/M:NaN,lt2:M?(q.cnt[0]+(q.cnt.length>1?q.cnt[1]:0))/M:NaN,fix01:q.obs?q.fix/q.obs:NaN,hist:Array.from(hist),labels:q.labels.map(function(l){return{name:l.name,nInd:l.nInd,share:q.sum>0?l.alleles/q.sum:NaN,unobs:M?l.unobs/M:NaN}})})}
  var call=new Float64Array(N);for(i=0;i<N;i++)call[i]=M?d.nobs[i]/M:NaN;
  return{K:K,M:M,groups:out,call:call}}
// target_quality (K31): referans grubu basina gozlenen alel sayisinin (AN) ve katki veren birey sayisinin (NI) dagilimi; "all" butun SNP'lerde, "targets" her hedefin gozledigi SNP'lerde.
// lt2 / lt4 / lt10 / lt20: AN'si bu sayinin altinda olan SNP payi; ni1 / ni2: yalniz bir / iki bireyin katki verdigi SNP payi; imbalance: gruplarin ortanca AN'lerinin en buyugu / en kucugu.
// Yalniz tanimlayicidir: esik ya da guvenilirlik hukmu uretmez.
function target_quality(d,K,o){o=o||{};var N=d.N,M=d.M,G=d.G,roles=d.roles,pl=d.ploidy,refs=[],tg=[],pos=new Float64Array(K),nin=new Int32Array(K),i,k,r,x,t;if(!roles)throw new Error("roles are required");
  for(i=0;i<N;i++){k=roles[i];if(k>=0){if(k>=K)throw new Error("component index outside K");refs.push(i);pos[k]+=pl[i];nin[k]++}else tg.push(i)}if(o.targets)tg=Array.from(o.targets);
  var AN=new Uint16Array(M*K),NI=new Uint16Array(M*K);for(r=0;r<M;r++)for(x=0;x<refs.length;x++){i=refs[x];if(G[r*N+i]===3)continue;k=roles[i];AN[r*K+k]+=pl[i];NI[r*K+k]++}
  function ozet(col){var m=0,ca=[],cn=[],res=[],z,s,mx=-Infinity,mn2=Infinity;for(k=0;k<K;k++){ca.push(new Float64Array(Math.round(pos[k])+1));cn.push(new Float64Array(nin[k]+1))}
    for(r=0;r<M;r++){if(col>=0&&G[r*N+col]===3)continue;m++;for(k=0;k<K;k++){ca[k][AN[r*K+k]]++;cn[k][NI[r*K+k]]++}}
    function qu(c,p){var need=p*m,q=0,y;for(y=0;y<c.length;y++){q+=c[y];if(q>0&&q>=need)return y}return c.length-1}
    function alt(c,lim){var q=0,y;for(y=0;y<c.length&&y<lim;y++)q+=c[y];return m?q/m:NaN}
    for(k=0;k<K;k++){var mn=0;for(z=0;z<ca[k].length;z++)if(ca[k][z]){mn=z;break}s=qu(ca[k],0.5);if(s>mx)mx=s;if(s<mn2)mn2=s;
      res.push({k:k,possible:pos[k],nInd:nin[k],an:{min:mn,q05:qu(ca[k],0.05),q25:qu(ca[k],0.25),med:s},lt2:alt(ca[k],2),lt4:alt(ca[k],4),lt10:alt(ca[k],10),lt20:alt(ca[k],20),ni:{q25:qu(cn[k],0.25),med:qu(cn[k],0.5)},ni1:m?(cn[k][1]||0)/m:NaN,ni2:m?(cn[k][2]||0)/m:NaN})}
    return{m:m,groups:res,imbalance:m?(mn2>0?mx/mn2:Infinity):NaN}}
  var out={K:K,M:M,all:ozet(-1),targets:[]};for(x=0;x<tg.length;x++){t=tg[x];if(!(t>=0&&t<N)||roles[t]>=0)throw new Error("target list contains an invalid or reference individual");var u=ozet(t);u.i=t;out.targets.push(u)}
  return out}
// counts_tsv: referans alel sayimlari dosyasi (K16): SNP, CHR, POS, A1, A2, sonra bilesen basina AN ve AC. P_ref (hesaplayici) dosyasinin bicimi degismez; bu ayri bir dosyadir.
function fmtc(x){return Math.abs(x-Math.round(x))<1e-9?String(Math.round(x)):String(+x.toFixed(2))}
function counts_tsv(info,cn,names,meta){var L=[],M=cn.M,K=cn.K,r,k,row,h=["SNP","CHR","POS","A1","A2"],nm=names.map(function(x){return String(x).replace(/[\t\r\n]+/g," ")});
  for(k=0;k<K;k++)h.push("AN_"+nm[k]);for(k=0;k<K;k++)h.push("AC_"+nm[k]);
  L.push("# "+(meta&&meta.title||"ADMIXTURE by mozy70 reference allele counts"));if(meta&&meta.lines)meta.lines.forEach(function(x){L.push("# "+x)});L.push("# AN: observed alleles in the reference group (ploidy-weighted: a pseudo-haploid individual counts one allele, a diploid individual two); AC: copies of allele A1");L.push(h.join("\t"));
  for(r=0;r<M;r++){row=[info.id[r],String(info.chrom[r]),String(info.ppos[r]),allele(info,r,0),allele(info,r,1)];for(k=0;k<K;k++)row.push(fmtc(cn.AN[r*K+k]));for(k=0;k<K;k++)row.push(fmtc(cn.AC[r*K+k]));L.push(row.join("\t"))}
  return L.join("\n")+"\n"}
// ---------------------------------------------------------------- hedef basina ayri denetimli kosu
// Her hedef, referanslarla birlikte tek basina ve referans suzgeclerinden gecen SNP'lerden kendi gozlediklerinde kestirilir (hedeflerin ortak kesisimi alinmaz).
// Referans sutunlari dosya sirasina (d.cols artan) dizilir: sonuc secim sirasindan ve oteki hedeflerden bagimsizdir. A: hesap motoru (ADMX); yontemi degismez (prepare, run, kkt, boot, refJack).
// o: {refQ, tol, maxIter, seed, boot:{B,seed,block}|null, jack:bool, targets:[d icindeki birey numaralari] (verilmezse butun hedefler), keepF:bool (hedefin P_fit matrisi ve SNP satirlari), onIter, onStage}
// Blok bootstrap'inda blok numaralari d.blocks'tan (referans suzgecli SNP kumesi) alinir; ayni tohumla bir hedefin bootstrap'i oteki hedeflerden bagimsizdir.
// Cok baslangic (o.starts > 1): 0. baslangic motorun olagan baslangicidir (esit Q); sonrakilerde hedefin Q'su rastgele secilir (tohum = o.seed + 7919 * s), P referans
// sayimlarindan baslar. Yakinsayanlar arasinda log-olabilirligi en yuksek olan secilir (hicbiri yakinsamadiysa en yuksek olan). Baslangiclarin tamami out.starts'ta doner;
// llSpread = en yuksek - en dusuk log-olabilirlik, qSpread = secilen cozumden en buyuk Q farki. Esik ya da hukum uretilmez. o.starts = 1 iken cikti onceki surumle birebir aynidir.
// o.pick: yalniz bu numarali baslangic kosulur (P_fit yeniden uretimi icin).
function sup_each(A,d,K,o){o=o||{};var N=d.N,M=d.M,G=d.G,roles=d.roles,pl=d.ploidy,refs=[],tg=[],i,x,r,t,T,nR,n1,idx,m,g,S,res,kk,bo,b,jk,fx,pp,ti,tq,go,wo,bid,nSt=o.starts>1?Math.floor(o.starts):1,sd=o.seed==null?1:o.seed,pick=o.pick==null?-1:o.pick,s,cand,st,f,sl,bi,oi,lo2,hi2,qd,any;if(!roles)throw new Error("roles are required");
  for(i=0;i<N;i++){if(roles[i]>=0){if(roles[i]>=K)throw new Error("component index outside K");refs.push(i)}else tg.push(i)}
  refs.sort(function(p,q){return d.cols[p]-d.cols[q]||p-q});if(o.targets)tg=Array.from(o.targets);T=tg.length;nR=refs.length;n1=nR+1;if(!nR)throw new Error("no reference individuals");if(!T)throw new Error("no target individuals");
  fx=new Int32Array(n1).fill(-1);pp=new Uint8Array(n1);for(x=0;x<nR;x++){fx[x]=roles[refs[x]];pp[x]=pl[refs[x]]}
  function nan(n){return new Float64Array(n).fill(NaN)}
  var out={K:K,T:T,free:Int32Array.from(tg),refs:Int32Array.from(refs),Q:nan(T*K),ll:nan(T),iter:new Int32Array(T),conv:new Uint8Array(T),kq:nan(T),kf:nan(T),used:new Int32Array(T),hetHap:new Float64Array(T),empty:[],boot:null,jack:null,F:o.keepF?[]:null,rows:o.keepF?[]:null,nref:null,nStarts:nSt,starts:nSt>1?[]:null,startBest:new Int32Array(T).fill(-1),llSpread:nan(T),qSpread:nan(T)};
  if(o.boot&&o.boot.B>0)out.boot={mean:nan(T*K),se:nan(T*K),lo:nan(T*K),hi:nan(T*K),B:o.boot.B,type:"snp",block:!!o.boot.block,notConverged:0,valid:new Int32Array(T)};
  if(o.jack)out.jack={mean:nan(T*K),se:nan(T*K),G:0,groups:false,nRef:nR,type:"refjack",notConverged:0,valid:new Int32Array(T)};
  for(ti=0;ti<T;ti++){t=tg[ti];if(!(t>=0&&t<N)||roles[t]>=0)throw new Error("target list contains an invalid or reference individual");idx=[];for(r=0;r<M;r++)if(G[r*N+t]!==3)idx.push(r);m=idx.length;out.used[ti]=m;if(o.onStage)o.onStage("target",ti,T,0,0);
    if(m===0){out.empty.push(t);if(out.starts)out.starts.push(null);if(o.keepF){out.F.push(null);out.rows.push(new Int32Array(0))}if(o.onTarget)o.onTarget(ti,rec_of(out,ti,K));continue}
    g=new Uint8Array(m*n1);for(r=0;r<m;r++){go=idx[r]*N;wo=r*n1;for(x=0;x<nR;x++)g[wo+x]=G[go+refs[x]];g[wo+nR]=G[go+t]}
    pp[nR]=pl[t];S=A.prepare({G:g,N:n1,M:m,K:K,fixed:fx,ploidy:Uint8Array.from(pp),refQ:o.refQ,hetThr:null});
    oi=o.onIter?(function(q){return function(it,ll,inf){o.onIter(q,T,it,ll,inf)}})(ti):null;tq=S.free.indexOf(nR);res=null;sl=[];bi=-1;
    for(s=0;s<nSt;s++){if(pick>=0&&s!==pick)continue;if(nSt>1&&o.onStage)o.onStage("start",ti,T,s,nSt);
      if(s===0)cand=A.run(S,{mode:"sup",seeds:[sd],tol:o.tol,maxIter:o.maxIter,onIter:oi});
      else{st=A.init(S,{seed:sd+7919*s,randomQ:true});f=A.fit(S,st.Q,st.F,{w:null,tol:o.tol,maxIter:o.maxIter,onIter:oi});cand={Q:st.Q,F:st.F,ll:f.ll,iter:f.iter,conv:f.conv,w:null}}
      sl.push({s:s,seed:s===0?sd:sd+7919*s,kind:s===0?"default":"random",ll:cand.ll,iter:cand.iter,conv:cand.conv?1:0,Q:Array.from(cand.Q.subarray(tq*K,tq*K+K))});
      if(!res||(cand.conv&&!res.conv)||(!cand.conv===!res.conv&&cand.ll>res.ll)){res=cand;bi=s}}
    if(!res)throw new Error("start index outside the number of starts");out.startBest[ti]=bi;
    if(out.starts){out.starts.push(sl);any=false;for(s=0;s<sl.length;s++)if(sl[s].conv)any=true;lo2=Infinity;hi2=-Infinity;qd=0;
      for(s=0;s<sl.length;s++){if(any&&!sl[s].conv)continue;if(sl[s].ll<lo2)lo2=sl[s].ll;if(sl[s].ll>hi2)hi2=sl[s].ll;for(x=0;x<K;x++)qd=Math.max(qd,Math.abs(sl[s].Q[x]-res.Q[tq*K+x]))}
      out.llSpread[ti]=hi2-lo2;out.qSpread[ti]=qd}
    kk=A.kkt(S,res.Q,res.F,{w:res.w});
    for(x=0;x<K;x++)out.Q[ti*K+x]=res.Q[tq*K+x];out.ll[ti]=res.ll;out.iter[ti]=res.iter;out.conv[ti]=res.conv?1:0;out.kq[ti]=kk.q;out.kf[ti]=kk.f;out.hetHap[ti]=S.hetHap;if(!out.nref)out.nref=Array.from(S.nref);
    if(out.boot){bo={B:o.boot.B,seed:o.boot.seed,mode:"sup",tol:o.tol,maxIter:o.maxIter,resume:o.resumeBoot&&o.resumeBoot[t]?o.resumeBoot[t]:null,onRep:(o.onStage||o.onBootRep)?(function(q,tt){return function(u,B,Qr,cv){if(o.onStage)o.onStage("boot",q,T,u,B);if(o.onBootRep&&Qr)o.onBootRep(tt,u-1,B,Array.from(Qr.subarray(tq*K,tq*K+K)),cv?1:0)}})(ti,t):null};
      if(o.boot.block){bid=new Int32Array(m);for(r=0;r<m;r++)bid[r]=d.blocks.id[idx[r]];bo.blockOf=bid;bo.nBlocks=d.blocks.n}
      b=A.boot(S,res,bo);for(x=0;x<K;x++){out.boot.mean[ti*K+x]=b.mean[tq*K+x];out.boot.se[ti*K+x]=b.se[tq*K+x];out.boot.lo[ti*K+x]=b.lo[tq*K+x];out.boot.hi[ti*K+x]=b.hi[tq*K+x]}out.boot.notConverged+=b.notConverged;out.boot.valid[ti]=b.valid==null?o.boot.B:b.valid}
    if(out.jack){jk=A.refJack(S,res,{mode:"sup",keep:true,seed:o.boot?o.boot.seed:(o.seed==null?1:o.seed),tol:o.tol,maxIter:o.maxIter,onRep:o.onStage?(function(q){return function(u,B){o.onStage("jack",q,T,u,B)}})(ti):null});
      for(x=0;x<K;x++){out.jack.mean[ti*K+x]=jk.mean[tq*K+x];out.jack.se[ti*K+x]=jk.se[tq*K+x]}out.jack.G=jk.G;out.jack.groups=jk.groups;out.jack.notConverged+=jk.notConverged;out.jack.valid[ti]=jk.valid==null?jk.G:jk.valid;
      // referans duyarliligi (K34 E1): refs[x] (hazirlanan verideki birey) = S.refIdx[x]; grp[x] cikarma grubu; dq[ti][g*K + k] yuzde degil oran farki
      if(jk.dq){if(!out.jack.sens)out.jack.sens={refs:Array.from(refs),grp:Array.from(jk.grp),G:jk.G,groups:jk.groups,dq:new Array(T).fill(null)};var dz=new Float32Array(jk.G*K),nn=S.T*K;for(b=0;b<jk.G;b++)for(x=0;x<K;x++)dz[b*K+x]=jk.dq[b*nn+tq*K+x];out.jack.sens.dq[ti]=dz}}
    if(o.keepF){out.F.push(res.F);out.rows.push(Int32Array.from(idx))}
    if(o.onTarget)o.onTarget(ti,rec_of(out,ti,K))}
  return out}
// tek hedefin sonucu, isci havuzunun parca bicimiyle (adopt bunlari birlestirir); free ve sens.refs sup_each'e verilen verinin indeksleridir
function rec_of(out,ti,K){var s=ti*K,e=s+K,u=out.used[ti],sl=function(a){return Float64Array.from(a.subarray?a.subarray(s,e):a.slice(s,e))},r={K:K,T:1,free:[out.free[ti]],Q:sl(out.Q),ll:[out.ll[ti]],iter:[out.iter[ti]],conv:[out.conv[ti]],kq:[out.kq[ti]],kf:[out.kf[ti]],used:[u],hetHap:[out.hetHap[ti]],empty:u===0?[out.free[ti]]:[],boot:null,jack:null,nref:out.nref,nStarts:out.nStarts,starts:out.starts?[out.starts[ti]==null?null:out.starts[ti]]:null,startBest:[out.startBest[ti]],llSpread:[out.llSpread[ti]],qSpread:[out.qSpread[ti]],secs:0};
  if(out.boot)r.boot={mean:sl(out.boot.mean),se:sl(out.boot.se),lo:sl(out.boot.lo),hi:sl(out.boot.hi),B:out.boot.B,type:out.boot.type,block:out.boot.block,notConverged:u>0?out.boot.B-out.boot.valid[ti]:0,valid:[out.boot.valid[ti]]};
  if(out.jack)r.jack={mean:sl(out.jack.mean),se:sl(out.jack.se),G:u>0?out.jack.G:0,groups:out.jack.groups,nRef:out.jack.nRef,type:out.jack.type,notConverged:u>0?out.jack.G-out.jack.valid[ti]:0,valid:[out.jack.valid[ti]],sens:out.jack.sens&&u>0?{refs:out.jack.sens.refs,grp:out.jack.sens.grp,G:out.jack.sens.G,groups:out.jack.sens.groups,dq:[out.jack.sens.dq[ti]]}:null};
  return r}

// ---------------------------------------------------------------- alel yazimi
var ALET=["0","A","C","G","T"];
function allele(info,r,which){var o=info.odd&&info.odd.get(r);if(o)return o[which];var c=which===0?info.a1[r]:info.a2[r];return c>=1&&c<=4?ALET[c]:"0"}
function ambiguous(a,b){return(a===1&&b===4)||(a===4&&b===1)||(a===2&&b===3)||(a===3&&b===2)}
// ---------------------------------------------------------------- hesaplayici (P) dosyalari
// Kendi bicimi (TSV): "#" ile baslayan satirlar aciklama; ilk aciklama olmayan satir baslik: SNP CHR POS A1 A2 <bilesen adlari...>; degerler A1 alelinin frekansi.
function calc_tsv(info,F,M,K,names,meta){var L=[],r,k,row,h=["SNP","CHR","POS","A1","A2"].concat(names.map(function(x){return String(x).replace(/[\t\r\n]+/g," ")}));
  L.push("# "+(meta&&meta.title||"ADMIXTURE by mozy70 calculator"));if(meta&&meta.lines)meta.lines.forEach(function(x){L.push("# "+x)});L.push("# values: frequency of allele A1 in each component");L.push(h.join("\t"));
  for(r=0;r<M;r++){row=[info.id[r],String(info.chrom[r]),String(info.ppos[r]),allele(info,r,0),allele(info,r,1)];for(k=0;k<K;k++)row.push(fmtf(F[r*K+k]));L.push(row.join("\t"))}
  return L.join("\n")+"\n"}
function fmtf(x){if(!(x===x))return"NA";var s=x.toFixed(7);return s.replace(/0+$/,"").replace(/\.$/,"")||"0"}
// ADMIXTURE bicimi: .P (satir = .bim satiri, deger = .bim 6. sutundaki alelin frekansi; olculdu: P = 1 - f(A1)) ve eslik eden .bim
function calc_admixture(info,F,M,K){var P=[],B=[],r,k,row;for(r=0;r<M;r++){row=[];for(k=0;k<K;k++)row.push(fmtf(1-F[r*K+k]));P.push(row.join(" "));B.push([String(info.chrom[r]),info.id[r],String(info.gpos[r]),String(info.ppos[r]),allele(info,r,0),allele(info,r,1)].join("\t"))}
  return{P:P.join("\n")+"\n",bim:B.join("\n")+"\n"}}
// okuma: kendi TSV bicimi ya da ADMIXTURE .P + .bim. Donus: {id[], a1[], a2[] (kod), odd, f (Float64Array n x K, A1 frekansi), K, names, source}
async function read_calc_tsv(rd){var n=0,id=[],ch=[],a1=[],a2=[],odd=new Map(),vals=[],K=0,names=null,lines=0,bad=0,meta=[];
  await each_line(rd,function(l){var f,k,v,row;if(!l.trim())return;if(l.charAt(0)==="#"){meta.push(l.slice(1).trim());return}f=l.indexOf("\t")>=0?l.replace(/\r$/,"").split("\t").map(function(x){return x.trim()}):fields(l);
    if(!names){if(f.length<6||f[0].toUpperCase()!=="SNP")throw new Error("calculator header must start with SNP CHR POS A1 A2: "+rd.name);names=f.slice(5);K=names.length;return}
    if(f.length!==5+K){bad++;return}id.push(f[0]);ch.push(chrom_code(f[1],22));var c1=acode(f[3]),c2=acode(f[4]);a1.push(c1);a2.push(c2);if(c1===5||c2===5)odd.set(n,[f[3],f[4]]);for(k=0;k<K;k++){v=f[5+k]==="NA"?NaN:parse_exact(f[5+k]);vals.push(v)}n++});
  if(!names)throw new Error("empty calculator file: "+rd.name);if(!n)throw new Error("calculator has no SNP rows: "+rd.name);
  return{n:n,id:id,chr:Int32Array.from(ch),a1:Uint8Array.from(a1),a2:Uint8Array.from(a2),odd:odd,f:Float64Array.from(vals),K:K,names:names,bad:bad,meta:meta,source:"tsv"}}
async function read_calc_admixture(pr,br){var bim=await read_snpfile(br,1e6,null),P=[],K=0,n=0,bad=0,i,k,f;
  await each_line(pr,function(l){if(!l.trim())return;f=fields(l);if(!K)K=f.length;if(f.length!==K){bad++;f=[]}for(k=0;k<K;k++)P.push(f.length?1-parse_exact(f[k]):NaN);n++});
  if(n!==bim.n)throw new Error(".P has "+n+" rows, .bim has "+bim.n);var names=[];for(k=0;k<K;k++)names.push("Pop"+k);
  return{n:n,id:bim.id,chr:bim.chrom,a1:bim.a1,a2:bim.a2,odd:bim.odd,f:Float64Array.from(P),K:K,names:names,bad:bad,meta:[],source:"admixture"}}
// eslestirme: SNP kimligiyle; aleller ayni sirada ise f, yer degistirmisse 1 - f; baska durumda (ya da A/T, C/G belirsizse ve dropAmb) disarida (NaN)
function calc_match(info,M,C,o){o=o||{};var K=C.K,F=new Float64Array(M*K).fill(NaN),map=new Map(),i,r,k,j,c1,c2,d1,d2,st={matched:0,flipped:0,mismatch:0,ambiguous:0,missing:0,invalid:0,dup:0,chrom:0,dupData:0},s1,s2,t1,t2,flip,ok,hit=new Int32Array(C.n).fill(-1),fr=new Uint8Array(M);
  for(i=0;i<C.n;i++){if(map.has(C.id[i])){st.dup++;map.set(C.id[i],-1)}else map.set(C.id[i],i)}
  for(r=0;r<M;r++){i=map.get(info.id[r]);if(i===undefined||i<0){st.missing++;continue}
    // kromozom celiskisi (v0.3.3, K34 D3): iki tarafta da bilinen kromozom farkliysa SNP kullanilmaz
    if(C.chr&&C.chr[i]>0&&info.chrom[r]>0&&C.chr[i]!==info.chrom[r]){st.chrom++;continue}
    d1=info.a1[r];d2=info.a2[r];c1=C.a1[i];c2=C.a2[i];
    if(d1===5||d2===5||c1===5||c2===5){s1=allele(info,r,0);s2=allele(info,r,1);t1=C.odd.get(i)?C.odd.get(i)[0]:ALET[c1];t2=C.odd.get(i)?C.odd.get(i)[1]:ALET[c2];if(s1===t1&&s2===t2){ok=true;flip=false}else if(s1===t2&&s2===t1){ok=true;flip=true}else ok=false}
    else if(d1===c1&&d2===c2){ok=true;flip=false}else if(d1===c2&&d2===c1){ok=true;flip=true}else ok=false;
    if(!ok){st.mismatch++;continue}if(o.dropAmb!==false&&ambiguous(d1,d2)){st.ambiguous++;continue}
    var good=true;for(k=0;k<K;k++){var v=C.f[i*K+k];if(!(v>=0&&v<=1)){good=false;break}}if(!good){st.invalid++;continue}
        // verideki yinelenen satir ayni hesaplayici SNP'sine ikinci kez eslesirse ikisi de kullanilmaz (v0.3.3, K34 D2)
    if(hit[i]===-2){st.dupData++;continue}if(hit[i]>=0){var r0=hit[i];for(k=0;k<K;k++)F[r0*K+k]=NaN;st.matched--;if(fr[r0])st.flipped--;st.dupData+=2;hit[i]=-2;continue}hit[i]=r;fr[r]=flip?1:0;
    for(k=0;k<K;k++){var w=C.f[i*K+k];F[r*K+k]=flip?1-w:w}st.matched++;if(flip)st.flipped++}
  return{F:F,stats:st}}
var API={dup_rows:dup_rows,allele:allele,ambiguous:ambiguous,calc_tsv:calc_tsv,calc_admixture:calc_admixture,read_calc_tsv:read_calc_tsv,read_calc_admixture:read_calc_admixture,calc_match:calc_match,fmtf:fmtf,each_line:each_line,fields:fields,parse_exact:parse_exact,VERSION:"0.4.1",ploidy_table:ploidy_table,ref_freq:ref_freq,ref_counts:ref_counts,fst_hudson:fst_hudson,ref_quality:ref_quality,target_quality:target_quality,counts_tsv:counts_tsv,sup_each:sup_each,PL_WARN_LO:PL_WARN_LO,PL_WARN_HI:PL_WARN_HI,PL_MIN_OBS:PL_MIN_OBS,file_reader:file_reader,mem_reader:mem_reader,read_tab:read_tab,read_snpfile:read_snpfile,read_labels:read_labels,label_kind:label_kind,geno_kind:geno_kind,check_geno:check_geno,hash_ids:hash_ids,chrom_code:chrom_code,acode:acode,scan_geno:scan_geno,ld_prune:ld_prune,adx_prepare:adx_prepare,detect:detect,blocks:blocks};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.ADXV=API;
})(typeof self!=="undefined"?self:this);
