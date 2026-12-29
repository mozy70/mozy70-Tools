// ---------------------------------------------------------------- kosu kayitlari (uygulama): her kosu ve toplu analizin her modeli saklanir; kayittan grafik, tarih, RAW, Excel ve zip alinir
var KD=(function(){var D=KY.Depo({dir:"dates",enCok:300,satir:function(r){var p=r.pool;return{b:r.A+" + "+r.B+" → "+r.tname,a:(p&&p.status==="ok"?p.mean.toFixed(1)+" ± "+p.se.toFixed(1)+" "+KY.T("k_nesil")+", Z "+p.Z.toFixed(2)+" · ":"")+(r.ind?KY.T("bir_n",r.ids.length)+" · ":"")+r.setName}},ciz:ciz}),EB=4e7;D.enCok=300;
  function ciz(){var h=$("dts-kay"),r=RV();if(!h||!D.hz)return;clr(h).appendChild(KY.kart("dts",D,{ac:ac,sil:sil,acik:r&&r.kid,sec:null,ciz:ciz}))}
  async function kay(r){var o,q;try{o=Object.assign({},r);delete o.batch;if(r.spec){q=r.spec.popmap;o.spec=Object.assign({},r.spec,{popmap:null,key:null,pm:q&&typeof q.text==="function"?{ad:q.name||"map.txt",m:await q.text()}:null})}await D.kay(r,Object.assign(o,{kid:r.kid,kt:r.kt}));}catch(e){log("The run could not be saved: "+e.message);toast(KY.T("k_hata",e.message),"err");return}}
  // ozgun bicimli dosyalar motordan alinip kayda eklenir (40 MB'a kadar); boylece zip sonradan da eksiksizdir
  async function dosya(r){try{if(!r.kid||!r.files||!r.fid)return;if(r.files.bytes>EB){log("Original-format files of the saved run were not stored ("+fen(r.files.bytes)+" bytes)");return}var F=await parent.MZ.datesDosya(r.fid);if(F)await D.ek(r.kid,JSON.stringify(F))}catch(e){log("Original-format files could not be saved: "+e.message)}}
  async function kaydet(r,gec){var o;if(!r||r.kid)return;r.kid="k"+Date.now().toString(36)+(Math.floor(Math.random()*1296)+1296).toString(36);r.kt=Date.now();parent.MZ.datesKayit(r.fid,function(){return D.ekOku(r.kid)});await kay(r);if(!gec)await dosya(r);return true}
  // once butun sonuclar, sonra dosyalar
  async function toplu(L){var Y=[],i,r;for(i=0;i<L.length;i++){r=L[i].r;if(L[i].st==="ok"&&r&&await kaydet(r,true))Y.push(r)}for(i=0;i<Y.length;i++)await dosya(Y[i])}
  async function ac(id){var r=RV(),m=S.m,i;if(r&&r.kid===id)return;if(m.run&&m.run.kid===id)r=m.run;else{r=null;for(i=0;i<S.b.q.length;i++)if(S.b.q[i].r&&S.b.q[i].r.kid===id)r=S.b.q[i].r}
    if(!r){try{r=await D.oku(id)}catch(e){toast(KY.T("k_hata",e.message),"err");return}if(r.spec&&r.spec.pm)r.spec.popmap=new File([r.spec.pm.m],r.spec.pm.ad,{type:"text/plain"});r.stamp=id;r.kayit=true;parent.MZ.datesKayit(r.fid,function(){return D.ekOku(id)})}
    S.rv=r===m.run?null:r;S.rsel=r.pool?"pool":0;delete S.tbl.rinds;delete S.tbl.rjk;S.rsig="";log("Saved run opened: "+r.A+" + "+r.B+" -> "+r.tname+" ("+r.whenTxt+")");renderResults();window.scrollTo(0,0)}
  function sil(id){var r=RV();if(r&&r.kid===id){if(S.rv===r)S.rv=null;else S.m.run=null;S.rsig="";renderResults();mRefresh()}D.sil(id).catch(function(e){toast(e.message,"err")})}
  // duyarlilik analizi kayitli kosuda da yapilir: ayni panel acik olmali
  function sens(r){if(r.kayit&&(!S.set||S.set.prefix!==r.setName)){toast(KY.T("k_panel",r.setName),"warn");return false}return true}
  return{D:D,ciz:ciz,kaydet:kaydet,toplu:toplu,yenile:function(r){if(r&&r.kid)kay(r)},sens:sens,ac:ac}})();
