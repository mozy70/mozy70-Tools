# mozy70 qpAdm and Academic Tools - sayfa derlemesi: DATES by mozy70 v1.1 ve ADMIXTURE by mozy70 v1.1_test sayfalari yerel motorlara baglanir. Cikti: build/web
import os,re,json,hashlib,datetime,shutil,subprocess,sys
K=os.path.dirname(os.path.abspath(__file__));DP=K+"/../girdi/dates/";AD=K+"/../girdi/admx/";O=os.environ.get("MZ_CIKTI") or K+"/build/web/";os.makedirs(O,exist_ok=True)
SUR=os.environ.get("MZ_SURUM") or open(K+"/SURUM").read().strip();R=lambda p:open(p,encoding="utf-8").read();TAR=datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
def koy(s,k,v,n=1):
    if s.count(k)!=n:raise SystemExit("yer tutucu sayisi %d (beklenen %d): %s"%(s.count(k),n,k[:120]))
    return s.replace(k,v)
def yaz(ad,s):open(O+ad,"w",encoding="utf-8").write(s);print("%-16s %9d bayt"%(ad,len(s.encode())))
HEAD='<script>parent.MZ.baglanti(self)</script>'
# ---------------------------------------------------------------- bolumlerin "Lisans ve atiflar" metni (F15): onayli LISANS_METNI.md'den aynen; yalniz 7(b)'de bolumun adi
def lisans():
    m=re.split(r"^## ",R(K+"/../LISANS_METNI.md"),flags=re.M);B={x.split("\n",1)[0].strip():x.split("\n",1)[1] for x in m[1:]};T=lambda x:x.replace("**","").replace("`","").strip()
    AD={"qpadm":"qpAdm Studio by mozy70","ams":"Adna Merge Studio by mozy70","admx":"ADMIXTURE by mozy70","dates":"DATES by mozy70"};L=[T(x) for x in B["Lisans / License"].split("\n") if x.strip()];e=L.index("Copyright (C) 2026 mozy70");DL={"tr":L[:e],"en":L[e:]}
    LISTE='"mozy70 qpAdm and Academic Tools", "qpAdm Studio by mozy70", "Adna Merge Studio by mozy70", "ADMIXTURE by mozy70" %s "DATES by mozy70"';BB={"tr":("(b) "+LISTE%"ve"+" yazar atıfları, ",'(b) "%s" yazar atfı, '),"en":("(b) The author attributions "+LISTE%"and"+" must",'(b) The author attribution "%s" must')};IB={"tr":"İzin, sorumluluk ve iletişim","en":"Permission, responsibility and contact"}
    o={"ad":AD,"atif":{}}
    for d in("tr","en"):
        q={"lis":{},"izin":{},"izin_b":IB[d]};madde=[T(x[2:]) for x in B[IB[d]].split("\n") if x.startswith("- ")]
        for b,ad in AD.items():
            n=[x for x in DL[d] if x.startswith(BB[d][0])];assert len(n)==1;q["lis"][b]=[x.replace(BB[d][0],BB[d][1]%ad) for x in DL[d]];kendi=[x for x in madde if x.startswith(ad+" (Android")];ortak=[x for x in madde if " by mozy70 (Android" not in x[:60]];assert len(kendi)==1 and len(ortak)==4;q["izin"][b]=kendi+ortak
        o[d]=q
    C=B["Atıf / How to cite"].strip().split("\n\n");g=C[0].split(" / ");assert len(g)==2;o["tr"].update(atif_b="Atıf",atif_g=g[0]);o["en"].update(atif_b="How to cite",atif_g=g[1])
    for x in C[1:]:
        h,l=x.split("\n",1);b={"qpAdm Studio":"qpadm","ADMIXTURE:":"admx","DATES:":"dates"}[[z for z in("qpAdm Studio","ADMIXTURE:","DATES:") if h.startswith(z)][0]];o["atif"][b]=[T(z[2:]) for z in l.split("\n") if z.startswith("- ")]
    assert set(o["atif"])=={"qpadm","admx","dates"};return o
LISV=lisans()
# ---------------------------------------------------------------- DATES
import glob
ana=R(glob.glob(DP+"program/*.html")[0]);md5="0dbccf296619d19dc69d18fc70b5f98b"
ana=koy(ana,'function mkWorker(){var u=URL.createObjectURL(new Blob([MOTOR,"\\n",ISCI],{type:"text/javascript"})),w=new Worker(u);w._u=u;','function mkWorker(){var w=new parent.MZ.Isci("dates");')
ana=koy(ana,'try{URL.revokeObjectURL(S.w._u)}catch(e){}','')
ana=koy(ana,'log("Engine "+h.version+", md5 "+S.md5+" (matches the record); worker started")','log("Engine "+h.version+" (C++ engine of mozy70 qpAdm and Academic Tools; the results are identical to the JavaScript engine of DATES by mozy70 v1.1, md5 "+S.md5+")");parent.MZ.yardimciBetik("dates",MOTOR+"\\n"+ISCI)')
ana=re.sub(r'function download\(blob,name\)\{[^\n]*\n','function download(blob,name){parent.MZ.kaydet(blob,name)}\n',ana,count=1)
ana=koy(ana,'self.__dts={S:S,','self.MZS={set:loadSet,kit:function(ind){if(!S.set||S.fatal)return;if(ind)S.set.files.ind=ind;S.gen++;killWorker();readLabels(false).then(function(ok){if(ok)runCheck()})},dil:function(c){if(S.lang!==c)setLang(c)},tema:setTheme,sekme:showTab,S:S};parent.MZK.hazir("dates");self.__dts={S:S,')
LS='S.labSrc=set.family==="plink"&&/\\.pedind$/i.test(set.files.ind.name)?"col6":"fid"';LY='S.labSrc=parent.MZK.labKind()==="pedind"?"col6":"fid"'
ana=koy(ana,LS,LY)
# kosu kayitlari (F4)
ana=koy(ana,'<section class="dts-page" id="dts-p-results" hidden>\n','<section class="dts-page" id="dts-p-results" hidden>\n<div id="dts-kay" class="dts-narrow"></div>\n')
ana=koy(ana,'\nasync function init(){var miss,','\n'+R(K+"/web/dates_metin.js").strip()+'\n'+R(K+"/web/kayit_dates.js").strip()+'\nasync function init(){var miss,')
ana=koy(ana,'function renderResults(){var r=RV(),','function renderResults(){KD.ciz();var r=RV(),')
ana=koy(ana,'toast(t("m_run_done",fn(r.wall,1)));mRefresh();renderResults();if(S.tab==="model")showTab("results")}','KD.kaydet(r);toast(t("m_run_done",fn(r.wall,1)));mRefresh();renderResults();if(S.tab==="model")showTab("results")}')
ana=koy(ana,'res.nok===res.n?"":"warn");renderBatch();mRefresh()}','res.nok===res.n?"":"warn");renderBatch();mRefresh();KD.toplu(run2)}')
ana=koy(ana,'toast(t("b_cancelled"),"warn");renderBatch();mRefresh();','toast(t("b_cancelled"),"warn");renderBatch();mRefresh();KD.toplu(b.q);')
ana=koy(ana,'if(rv&&rv.batch)return false;q=mProblems()','if(rv&&(rv.batch||rv.kayit))return false;q=mProblems()')
ana=koy(ana,'if(!r||!r.spec||S.sbusy||S.m.busy||S.b.busy||!S.set)return;','if(!r||!r.spec||S.sbusy||S.m.busy||S.b.busy||!KD.sens(r)||!S.set)return;')
ana=koy(ana,'toast(t("s_done",fn((performance.now()-t0)/1000,1)));rSens();mRefresh();bSideBox()}','toast(t("s_done",fn((performance.now()-t0)/1000,1)));KD.yenile(r);rSens();mRefresh();bSideBox()}')
ana=koy(ana,'renderAll();self.MZS={set:loadSet,','renderAll();KD.D.basla();self.MZS={set:loadSet,')
# PNG: kopyala, kaydet, paylas (F2); telefonda esikler ustte, arac cubugu yok (F8)
ana=koy(ana,'$("dts-r-png-"+k).addEventListener("click",function(){pngDownload(k)})','$("dts-r-png-"+k).addEventListener("click",function(){parent.MZK.pngSor(async function(){var r=RV(),o;if(!r)return null;rSelX();o=await pngMake(r,S.rsel,k);if(!o)toast(t("r_noplot"),"warn");return o})})')
ana=koy(ana,'plotlyServerURL:"",modeBarButtons:','plotlyServerURL:"",displayModeBar:false,modeBarButtons:')
ana=koy(ana,"eşikler soldan değiştirilebilir","eşikler yukarıdan değiştirilebilir");ana=koy(ana,"the thresholds can be changed on the left.","the thresholds can be changed above.")
ana=koy(ana,'(coefficients "+r.times.coef.toFixed(1)+", targets "+r.times.targets.toFixed(1)+", individual fits "+r.times.fit_ind.toFixed(1)+(r.times.fit_pool!=null?", pool fit "+r.times.fit_pool.toFixed(1):"")+"); grid "','; grid "')
# klasore yazma yok (dosyalar Indirilenler'e); tarayici yetenekleri karti yardimda gosterilmez
ana=koy(ana,'<div class="dts-card"><div class="dts-card-h" data-i18n="caps_title">','<div class="dts-card" hidden><div class="dts-card-h" data-i18n="caps_title">')
ana=re.sub(r"(function capsCheck\(\)\{var c=S\.caps;[^\n]*?)c\.fsa=[^;]*;",r"\1c.fsa=false;",ana,count=1);assert "c.fsa=false;" in ana
# lisans karti: dort bolumde ayni baslik ve ayni tam metin dugmeleri (F15)
ana=koy(ana,'el("p",null,t("hp_notices_hint")));$("dts-help-cite")','el("p",null,t("hp_notices_hint")));(function(){var d=el("p"),K=parent.MZK;[[K.t("l_tam"),""],["GNU GPL v3","gpl3.txt"]].forEach(function(x){var b=el("button","dts-btn dts-plain dts-small",x[0]);b.type="button";b.style.margin="0 8px 8px 0";b.addEventListener("click",function(){K.lisans(x[1])});d.appendChild(b)});g.appendChild(d)})();$("dts-help-cite")')
# izin cumlesi: yanit DATES by mozy70 programi icindir, uygulamaya baglanmaz (F10)
ana=koy(ana,"This program is published with the permission, dated 9 December 2026 (Türkiye time), of one of the developers of DATES and authors of its method paper.","The program DATES by mozy70, on which this section is based, is published with the permission, dated 9 December 2026 (Türkiye time), of one of the developers of DATES and authors of its method paper.",2)
ana=koy(ana,"Program, DATES'in geliştiricilerinden ve yöntem makalesinin yazarlarından birinin Türkiye saatiyle 9 Aralık 2026 tarihli izniyle yayımlanmaktadır.","Bu bölümün dayandığı DATES by mozy70 programı, DATES'in geliştiricilerinden ve yöntem makalesinin yazarlarından birinin Türkiye saatiyle 9 Aralık 2026 tarihli izniyle yayımlanmaktadır.")
h=ana;i=h.index("<!--")+4;h=h[:i]+"\nDATES by mozy70 v1.1, adapted to mozy70 qpAdm and Academic Tools "+SUR+" (modified version: the computation runs in the C++ engine of the application)\n"+h[i:]
i=h.index("</style>");h=h[:i]+"\n"+R(K+"/web/dar.css").replace("@@","dts")+"\n"+h[i:]
pl=R(AD+"arayuz/plotly.basic.4.3.1.min.js").strip();i=h.index(pl[:400]);a=h.rfind("<script",0,i);b=h.index("</script>",i)+9;h=h[:a]+HEAD+'<script src="kayit.js"></script><script src="plotly.js"></script>'+h[b:]
yaz("dates.html",h)
# ---------------------------------------------------------------- ADMIXTURE
amot=R(AD+"motor/admx_motor.js")+"\n"+R(AD+"motor/adx_veri.js")+"\n"+R(AD+"motor/adx_ek.js");ais=R(AD+"motor/adx_isci.js")
ui=R(AD+"motor/adx_profil.js")+"\n"+R(AD+"motor/adx_havuz.js")+"\n"+R(AD+"motor/adx_model.js")+"\n"+R(AD+"arayuz/adx_sozluk.js")+"\n"+R(K+"/web/admx_metin.js")+"\nmzDeg(\"rights_help\","+json.dumps("\n".join(LISV["tr"]["lis"]["admx"]),ensure_ascii=False)+","+json.dumps("\n".join(LISV["en"]["lis"]["admx"]),ensure_ascii=False)+");\n"+"".join(R(AD+"arayuz/adx_arayuz_%d.js"%i) for i in(1,2,3,4,5,7,8,9,6))
ui=koy(ui,'function mkWorker(){var u=URL.createObjectURL(new Blob([MOTOR,"\\n",ISCI],{type:"text/javascript"})),w=new Worker(u);w._u=u;','function mkWorker(){var w=new parent.MZ.Isci("admx");')
ui=koy(ui,'function mkSub(){var u=URL.createObjectURL(new Blob([MOTOR,"\\n",ISCI],{type:"text/javascript"})),w=new Worker(u),pend','function mkSub(){var u="",w=new parent.MZ.Isci("admx"),pend')
ui=koy(ui,'try{du=await call("dump",{noData:!!S.arcKeys[run.akey]});r=await arc()("keep",{run:run.id,key:run.akey,d:du.d,r:du.r},null,bufsUI([du.d,du.r]));','try{r=await arc()("keep",{run:run.id,key:run.akey});')
ui=koy(ui,'S.mode==="sup"&&!o.joint&&S.par.pool&&poolSize','false&&S.mode==="sup"&&!o.joint&&S.par.pool&&poolSize')
ui=re.sub(r'function download\(blob,name\)\{[^\n]*\n','function download(blob,name){parent.MZ.kaydet(blob,name)}\n',ui,count=1)
ui=koy(ui,'function extCard(){','function extCard(){if(parent.MZK){var k0=card(parent.MZK.t("kitlerim"));k0.body.appendChild(el("p","adx-hint",parent.MZK.t("kit_ipucu")));k0.body.appendChild(btn(parent.MZK.t("kit_ac"),"adx-small",function(){parent.MZK.kitAc()}));return k0}')
ui=koy(ui,'  if(miss.length){fatal(t("caps_missing",miss.join(", ")));return}\n','  self.MZS={set:loadSet,kit:function(ind){if(!S.set||S.fatal)return;if(ind)S.set.files.ind=ind;S.gen++;killWorker();readLabels(false).then(function(ok){if(ok)runCheck()})},dil:function(c){if(S.lang===c)return;S.lang=c;lsSet("admx_lang",c);document.documentElement.lang=c;renderAll()},tema:function(x){S.theme=x;ROOT.setAttribute("data-theme",x);lsSet("admx_theme",x);renderTabs();if(S.tab==="results")renderResults()},sekme:function(k){S.tab=k;showTab()},S:S};parent.MZ.yardimciBetik("admx",MOTOR+"\\n"+ISCI);parent.MZK.hazir("admx");\n  if(miss.length){fatal(t("caps_missing",miss.join(", ")));return}\n')
ui=koy(ui,LS,LY)
# sanal etiketler ortak listeden (F6)
ui=koy(ui,'ef=MLB.effective(ids,pop0,S.lfiles,S.vl,orig);','ef=MLB.effective(ids,pop0,S.lfiles,S.vl,orig);if(parent.MZK&&parent.MZK.P&&parent.MZK.P.san.size){var sp=parent.MZK.P.san,sh=parent.MZK.SN.ham,sj;for(i=0;i<ids.length;i++)if(sp.has(ef.pop[i])){ef.mk[i]="v";sj=sh.idno.get(ids[i]);if(sj!==undefined)pop0[i]=sh.labels[sh.pop[sj]]}}')
ui=koy(ui,'function vlSet(ids,lab){','function vlSet(ids,lab){if(parent.MZK){if(ids.length&&String(lab).trim()){S.vsel.clear();log("Virtual label "+MLB.labelFix(lab)+" given to "+fen(ids.length)+" individuals");parent.MZK.sanalVer([{ad:MLB.labelFix(lab),u:ids,kop:false}]).then(function(){toast(t("vl_done",MLB.labelFix(lab),fi(ids.length)))})}return}')
ui=koy(ui,'function vlList(){','function vlList(){if(parent.MZK){var vb=el("div","adx-btnrow adx-left");vb.appendChild(btn(parent.MZK.t("sn_yon"),"adx-small adx-plain",function(){parent.MZK.sanalAc()}));return vb}')
# kosu kayitlari (F4b)
ui=koy(ui,'function init(){var miss=capsCheck()',R(K+"/web/kayit_admx.js").strip()+'\nfunction init(){var miss=capsCheck()')
ui=koy(ui,'cols:sel.cols,roles:hasRefs()?sel.roles:null,flt:flt,key:key,','cols:sel.cols,roles:(rolA=hasRefs()?sel.roles:null),flt:flt,key:key,');ui=koy(ui,'async function doPrepX(){var sel=resolveSel(),','async function doPrepX(){var rolA=null,sel=resolveSel(),');ui=koy(ui,'r.cols=sel.cols;r.roles=sel.roles;r.flt=flt;','r.cols=sel.cols;r.roles=sel.roles;r.rolArg=rolA;r.flt=flt;')
ui=koy(ui,'await keepRun(run);S.runs.push(run);','KA.hazirla(run,{mode:S.mode,K:K,Ks:Ks,roles:pre.roles,o:o},pre);await keepRun(run);S.runs.push(run);KA.kay(run);')
ui=koy(ui,'a.pair=b.id;b.pair=a.id;','a.pair=b.id;b.pair=a.id;KA.kay(a);KA.kay(b);')
ui=koy(ui,'function wcall(run,cmd,m){','function wcall(run,cmd,m){if(!run.kept&&run.kid)return KA.geri(run).then(function(){return arc()(cmd,Object.assign({run:run.id},m))});')
ui=koy(ui,'function runsCard(){','function runsCard(){if(KA)return KA.kart();')
ui=koy(ui,'if(S.runs.length)h.appendChild(runsCard());','if(S.runs.length||KA.say())h.appendChild(runsCard());')
ui=koy(ui,'fatal(t("caps_missing",miss.join(", ")));return}\n','fatal(t("caps_missing",miss.join(", ")));return}KA.basla();\n')
# PNG ve Q tablosu panoya Android tarafindan (F2); arac cubugu yok (F8)
ui=koy(ui,'async function exportPng(x,how){var name=baseName(x)+"_plot.png",blob;if(!self.Plotly||!x)return;','async function exportPng(x,how){var name=baseName(x)+"_plot.png",blob;if(!self.Plotly||!x)return;if(parent.MZK){var pd=["down","copy","share"].map(function(z){return $("adx-png-"+z)}),pi=["down","copy","share"].indexOf(how),pk=await parent.MZK.pngIs(pd,pd[pi],["kaydet","pano","paylas"][pi],async function(){var b=await pngBlob(x);S.pngLast={name:name,bytes:b.size,how:how};return{blob:b,name:name}});if(S.pngLast)S.pngLast.copied=pk&&how==="copy";log("PNG "+how+(pk?"":" failed")+" ("+name+")");return}')
ui=koy(ui,'pb2.id="adx-png-copy";ctl.appendChild(pb2);','pb2.id="adx-png-copy";ctl.appendChild(pb2);if(parent.MZK){var pb3=btn(parent.MZK.t("paylas"),"adx-small adx-plain",function(){exportPng(x,"share")});pb3.id="adx-png-share";ctl.appendChild(pb3)}')
ui=koy(ui,'async function copyQ(x){var s=qHeader(x).join("\\t")+"\\n"+tsv(qRows(x));','async function copyQ(x){var s=qHeader(x).join("\\t")+"\\n"+tsv(qRows(x));if(parent.MZK){try{await parent.MZ.panoMetin(s);toast(t("q_copied"));log("Q table copied to the clipboard")}catch(e){toast(e.message,"err")}return}')
ui=koy(ui,'{displaylogo:false,responsive:true,modeBarButtonsToRemove:','{displaylogo:false,responsive:true,displayModeBar:false,modeBarButtonsToRemove:')
ui=koy(ui,'function renderDataSide(){var h=clr($("adx-data-side")),inp,b,sel,i,o,p;','function renderDataSide(){var h=clr($("adx-data-side")),inp,b,sel,i,o,p,uy=!!parent.MZK;h.parentNode.hidden=uy&&!(S.set&&S.set.family==="plink");if(!uy){')
ui=koy(ui,'  if(S.set&&S.set.family==="plink"){add(h,el("hr"),el("div","adx-lbl adx-b",t("labsrc_title")))','  }if(S.set&&S.set.family==="plink"){add(h,el("div","adx-lbl adx-b",t("labsrc_title")))')
# PNG'deki oran tablosu (F22): hedef sayisi siniri yok. Kalabalik tablo yan yana sutunlara bolunur; gorsel tarayicinin ve telefonun kaldiracagi boyuta olceklenir
ui=koy(ui,'ok:n>0&&n<=TAB_MAX}}','ok:n>0}}')
ui=koy(ui,'if(!tst.ok)tck.querySelector("input").disabled=true;','')
ui=koy(ui,'if(!tst.ok)ctl.appendChild(el("span","adx-hint adx-png-why",t(run.mode==="unsup"?"r_png_tab_many_u":"r_png_tab_many",fi(tst.n),fi(TAB_MAX))));','')
ui=koy(ui,'function tabDraw(c,x,T,x0,y0){','function tabDraw(c,x,T,x0,y0,dv){')
ui=koy(ui,'c.fillText(t("png_tab_title")+','if(!dv)c.fillText(t("png_tab_title")+')
ui=koy(ui,'q=await pngUrl(x,tb?tb.w+24:0),im,cv,c;','D=tb?tabDuz(x,tb):null,q=await pngUrl(x,tb?Math.min(D.w,8000):0),im,CW,CH,o,i,b;')
i=ui.index('cv=document.createElement("canvas");cv.width=q.W*2;');j=ui.index('"image/png")})}',i)+len('"image/png")})}');assert j-i<520
ui=ui[:i]+R(K+"/web/admx_tablo.js").split("//---\n")[1].rstrip("\n")+ui[j:]
ui=koy(ui,'async function pngBlob(x){',R(K+"/web/admx_tablo.js").split("//---\n")[2].rstrip("\n")+'\nasync function pngBlob(x){')
# on tanimli modeller kalici
ui=koy(ui,'S.mdlCur=S.models.length-1;log("Model added to the list: "+m.name);','S.mdlCur=S.models.length-1;KA.mdlKay();log("Model added to the list: "+m.name);')
ui=koy(ui,'if(n){lsSet("admx_mdl","1");','if(n){KA.mdlKay();lsSet("admx_mdl","1");')
ui=koy(ui,'S.models.splice(S.mdlCur,1);renderModel()','S.models.splice(S.mdlCur,1);KA.mdlKay();renderModel()')
ui=koy(ui,'k==="h_license"?"\\n\\n"+String(t("rights_notice"))','k==="h_license"?"\\n\\n"+String(t("rights_help"))')
ui=koy(ui,'add(d,s,b);if(k==="h_start")d.open=true;','if(k==="h_license"&&parent.MZK){var kr=el("div","adx-btnrow adx-left");kr.appendChild(btn(parent.MZK.t("l_tam"),"adx-small adx-plain",function(){parent.MZK.lisans()}));kr.appendChild(btn("GNU GPL v3","adx-small adx-plain",function(){parent.MZK.lisans("gpl3.txt")}));b.appendChild(kr)}add(d,s,b);if(k==="h_start")d.open=true;')
subprocess.run(["node","-e","eval(require('fs').readFileSync(process.argv[1],'utf8')+require('fs').readFileSync(process.argv[2],'utf8'))",AD+"arayuz/adx_sozluk.js",K+"/web/admx_metin.js"],check=True)
ui=ui.replace("@@VER@@","1.1_test").replace("@@BUILD@@",TAR).replace("@@PLOTLY@@","4.3.1")
for z in(amot,ais,ui):assert not re.search("</script",z,re.I)
h='<!DOCTYPE html>\n<!--\nADMIXTURE by mozy70 v1.1_test, adapted to mozy70 qpAdm and Academic Tools '+SUR+' (the computation runs in the C++ engine of the application)\n(c) 2026 mozy70. GNU GPL v3 with the additional terms of section 7(b) and 7(c).\nADMIXTURE by mozy70 is an independent, unofficial implementation of the ADMIXTURE model (Alexander DH, Novembre J, Lange K 2009, Genome Research 19:1655-1664); it contains no ADMIXTURE code and is not affiliated with the authors of ADMIXTURE.\n-->\n<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ADMIXTURE by mozy70</title>\n<style>\n'+R(AD+"arayuz/adx_stil.css")+"\n"+R(K+"/web/dar.css").replace("@@","adx")+'\n</style></head><body>\n'+R(AD+"arayuz/adx_govde.html").replace("@@VER@@","1.1_test")+'<script type="text/plain" id="adx-motor">'+amot+'</script>\n<script type="text/plain" id="adx-isci">'+ais+'</script>\n<script type="text/plain" id="adx-notices">\n'+R(AD+"arayuz/adx_bildirim.txt")+'</script>\n'+HEAD+'<script src="kayit.js"></script><script src="plotly.js"></script>\n<script>'+ui+'</script></body></html>'
yaz("admixture.html",h)
shutil.copy(AD+"arayuz/plotly.basic.4.3.1.min.js",O+"plotly.js");shutil.copy(AD+"motor/adx_model.js",O+"adx_model.js");shutil.copy(K+"/web/logo.svg",O+"logo.svg")
T={"dates":json.load(open("/tmp/tip/dates.json")) if os.path.exists("/tmp/tip/dates.json") else None,"admx":json.load(open("/tmp/tip/admixture.json")) if os.path.exists("/tmp/tip/admixture.json") else None}
if T["dates"]:json.dump(T,open(K+"/web/tip.json","w"),separators=(",",":"),sort_keys=True)
else:T=json.load(open(K+"/web/tip.json"))
yaz("mz.js",R(K+"/web/mz.js").replace("root.MZ=MZ;","root.MZ=MZ;MZ.TIP="+json.dumps(T,separators=(",",":"),sort_keys=True)+";",1))
for f in("index.html","kabuk.js","kabuk.css","qpadm.html","qpadm.js","ams.html","ams.js","ortak.js","xlsx.js","dil.js","secici.js","sanal.js","grafik.js","kayit.js","lisans.js"):
    if os.path.exists(K+"/web/"+f):yaz(f,R(K+"/web/"+f).replace("@@SURUM@@",SUR).replace("@@TARIH@@",TAR).replace("/*@LISANS@*/null",json.dumps(LISV,ensure_ascii=False,separators=(",",":"))))
# bildirim.txt: onayli LISANS_METNI.md; yalniz markdown isaretleri kalkar, basliga surum eklenir
def duz(m):
    o=[];kod=False
    for l in m.rstrip("\n").split("\n"):
        if l.startswith("```"):kod=not kod;continue
        o.append(l if kod else re.sub(r"^#+ ","",l).replace("**","").replace("`",""))
    return "\n".join(o)+"\n"
LM=R(K+"/../LISANS_METNI.md");bm=duz(LM);assert bm.startswith("mozy70 qpAdm and Academic Tools\n");yaz("bildirim.txt",bm.replace("\n"," "+SUR+"\n",1))
# gizlilik_en.txt, gizlilik_tr.txt: onayli PRIVACY.md'den aynen (Ayarlar > Gizlilik politikasi); yalniz markdown isaretleri kalkar
G=[x.strip()+"\n" for x in R(K+"/../PRIVACY.md").split("\n---\n")];assert len(G)==2 and G[0].startswith("# Privacy Policy") and G[1].startswith("# Gizlilik Politikası")
for d,x in zip(("en","tr"),G):yaz("gizlilik_"+d+".txt",duz(re.sub(r"^- ","• ","\n".join(l for l in x.split("\n") if not l.startswith("[Türkçe metin")),flags=re.M).split("\n",2)[2]).replace("\n\n\n","\n\n"))
g3=R(K+"/web/lisans/gpl3.txt");assert g3==R(K+"/../LICENSE");yaz("gpl3.txt",g3)
