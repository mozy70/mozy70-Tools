#!/usr/bin/env python3
# mozy70 qpAdm and Academic Tools - tek HTML'i kurar. Once uyg/yap.py bu surum numarasiyla ayri klasore sayfalari uretir, sonra burada tarayiciya uyarlanir. Uygulamanin kaynak dosyalarina dokunulmaz.
# Kullanim: ./derle_motor.sh && python3 yap_html.py        cikti: build/mozy70_Tools_HTML_v<surum>.html
import os,re,sys,gzip,base64,subprocess,json,hashlib
K=os.path.dirname(os.path.abspath(__file__));SUR=open(K+"/SURUM").read().strip();W=K+"/build/web/";R=lambda p:open(p,encoding="utf-8").read()
subprocess.run([sys.executable,K+"/../uyg/yap.py"],check=True,stdout=subprocess.DEVNULL,env=dict(os.environ,MZ_SURUM=SUR,MZ_CIKTI=W))
D={f:R(W+f) for f in os.listdir(W) if f.endswith((".html",".js",".css",".txt",".svg"))}
def koy(f,a,b,n=1):
    c=D[f].count(a)
    if c!=n:raise SystemExit("yer tutucu sayisi %d (beklenen %d): %s | %s"%(c,n,f,a[:140]))
    D[f]=D[f].replace(a,b)
# ---------------------------------------------------------------- kopru
koy("mz.js",'function yolla(o){var s=JSON.stringify(o);if(MZ.android)root.MzAndroid.gonder(s);else fetch("/_gonder",{method:"POST",body:s}).catch(function(){})}','function yolla(o){root.MZW.al(o)}')
koy("mz.js",'MZ.geldi=geldi;','MZ.geldi=geldi;MZ.coz=coz;')
s=D["mz.js"];i=s.index('var cek=false,yine=false;MZ["var"]=');j=s.index("// ----",i);D["mz.js"]=s[:i]+s[j:]
koy("mz.js",'if(!MZ.android)setTimeout(MZ["var"],0);else root.addEventListener("load",function(){MZ["var"]()});\n','''// HTML surumu: dosyalar, kayit deposu, pano ve kaydetme dogrudan hizmetten
MZ.gecici=async function(b,ad){return root.MZW.bellek(b,ad)};MZ.fs=root.MZW.FS;
MZ.kaydet=async function(b,ad){root.MZW.indir(b,ad);var r={ad:ad};MZ.ver("kaydedildi",r);return r};
MZ.panoya=async function(b,ad){try{await root.MZW.panoya(b)}catch(e){throw new Error(e.message==="pano_dog"?root.MZK.t("pano_dog"):e.message)}MZ.ver("panoda",ad)};MZ.paylas=function(b,ad){return root.MZW.paylas(b,ad)};
MZ.panoOku=async function(sessiz){try{return await root.MZW.panoOku()}catch(e){if(sessiz)return"";return await root.OR.sorYaz(root.MZK.t("pano_yap"),"",root.MZK.t("tamam"),root.MZK.t("vaz"),true)||""}};
''')
koy("secici.js","parent.MZ.panoOku().then(","parent.MZ.panoOku(true).then(")
# F24: secilenlerin hepsini kaldiran Temizle
koy("secici.js",'ayirPen(b,P(),al,koyC,o)},"kc duz","kisi"))}','ayirPen(b,P(),al,koyC,o)},"kc duz","kisi"));if(L.length>1)a.appendChild(dug(T("temizle"),function(){koyC([])},"kc duz","kapat"))}')
koy("ortak.js",'if(f)b.addEventListener("click",f);return b}','if(f)b.addEventListener("click",f);if(i==="paylas"&&!(root.MZW||parent.MZW).paylasir())b.hidden=true;return b}')
# ---------------------------------------------------------------- kabuk
koy("kabuk.js",'f.src=b[2];','f.srcdoc=MZR.sayfa(b[2]);')
koy("kabuk.js",'fetch(d||"bildirim.txt").then(function(r){return r.text()}).then(function(s){x.textContent=s})','x.textContent=MZR.metin(d||"bildirim.txt")')
koy("kabuk.js",'d.src="logo.svg"','d.src=MZR.resim("logo.svg")')
s=D["kabuk.js"];i=s.index('  k=O.kart(T("pil"));');j=s.index('k=O.kart(T("hak"));d=el("img","logo")');D["kabuk.js"]=s[:i]+"  "+s[j:]
koy("kabuk.js",'if(!lg("mz_pil")){ls("mz_pil","1");MZ.iste("ui","pil").then(function(x){if(!x)O.sor(T("pil_ip")+" "+T("pil_yol"),T("pil_izin"),T("vaz")).then(function(e){if(e)MZ.iste("ui","pilIste").catch(function(){})})},function(){})}','')
s=D["kabuk.js"];i=s.index(',O.ek(el("div","sira"),dug(T("giz"),');j=s.index('g.appendChild(k);d=O.kart(T("kayit"))',i);D["kabuk.js"]=s[:i]+");"+s[j:]
koy("kabuk.js",'T("surum")+" "+SURUM+" ("+TARIH+")"','T("surum")+" "+SURUM+" HTML ("+TARIH+")"')
koy("kabuk.js",'(async function(){var d=lg("mz_dil"),s;','(async function(){await localStorage.oku();var d=lg("mz_dil"),s;')
# panel: izin, klasorden secme, surukleyip birakma
koy("kabuk.js",'async function panelYukle(s,oto){var g=++nesil,L,i;','''var IZN=null;async function panelYukle(s,oto){var iz=await MZW.izin(s,!oto),g,L,i;IZN=null;if(iz==="izin"){K.set=null;K.P=null;IZN=s;ustCiz();penCiz();return}if(iz==="yok"){if(oto){ustCiz();K.panelAc()}tost(T("panel_yen",s.prefix),"kotu");return}g=++nesil;''')
koy("kabuk.js",'if(!K.set)ek(d,el("b",null,T("panel_yok")),el("small",null,T("panel_yok2")));','if(!K.set)ek(d,el("b",null,IZN?IZN.prefix:T("panel_yok")),el("small",null,T(IZN?"panel_izin":"panel_yok2")));')
koy("kabuk.js",'$("pnl").addEventListener("click",function(){K.panelAc()});','$("pnl").addEventListener("click",function(){if(IZN)panelYukle(IZN);else K.panelAc()});')
koy("kabuk.js",'K.setSec=async function(){var L=await MZ.iste("ui","dosyaSec",{cok:true}),r;','K.setSec=async function(kl,hz){var L=hz||await MZ.iste("ui",kl===true?"klasorSet":"dosyaSec",{cok:true,id:"mz_panel"}),r;')
koy("kabuk.js",'ek(g,dug(T("panel_ac"),function(){K.setSec().then(function(x){if(x)panelYukle(x)},function(e){tost(K.hataMetni(e),"kotu")})},"ana gen","klasor"),el("p","ip",T("panel_ip")));','''function acS(kl,hz){K.setSec(kl,hz).then(function(x){if(x)panelYukle(x)},function(e){tost(K.hataMetni(e),"kotu")})}K.birakAc=function(L){acS(false,L)};var yy=el("div","sira"),y1=dug(T("panel_dos"),function(){acS(false)},"ana yay","dosya"),y2=dug(T("panel_kl"),function(){acS(true)},"ana yay","klasor");ek(g,ek(yy,y1,y2),el("p","ip",T("panel_ip")));''')
koy("kabuk.js",'K.kitAc=function(){K.panelAc("kit")};','''K.kitAc=function(){K.panelAc("kit")};
(function(){function dosyali(e){return e.dataTransfer&&Array.prototype.indexOf.call(e.dataTransfer.types||[],"Files")>=0}document.addEventListener("dragover",function(e){if(!dosyali(e))return;e.preventDefault();document.body.classList.add("birak")});document.addEventListener("dragleave",function(e){if(!e.relatedTarget)document.body.classList.remove("birak")});document.addEventListener("drop",function(e){document.body.classList.remove("birak");if(!dosyali(e))return;e.preventDefault();MZW.birakilan(e.dataTransfer).then(function(L){if(!L.length)return;K.panelAc("panel");K.birakAc(L)}).catch(function(x){tost(K.hataMetni(x),"kotu")})})})();''')
koy("kabuk.js",'// ---------------------------------------------------------------- baslangic\n','''document.addEventListener("keydown",function(e){if(e.key==="Escape"&&O.geri())e.preventDefault()});window.addEventListener("beforeunload",function(e){if(Object.keys(MZ.aktif).length){e.preventDefault();e.returnValue=""}});
// ---------------------------------------------------------------- baslangic
''')
# ---------------------------------------------------------------- qpAdm: genis ekranda form solda, sonuc sagda
koy("qpadm.js",'function sekme(k){S.sek=k;ciz();window.scrollTo(0,0)}','''var GE=self.matchMedia("(min-width:1100px)"),SK={model:1,rot:1,on:1,fs:1},SCR={};GE.addEventListener("change",function(){ciz()});
function sekme(k){if(k==="son"&&GE.matches&&SK[S.sek])k=S.sek;S.sek=k;ciz();window.scrollTo(0,0)}''')
koy("qpadm.js",'function ciz(){var h=sil($("sek")),g=sil($("gv"));','function ciz(){var h=sil($("sek")),g=$("gv"),g0=g,sg=null,es=g.querySelector(".solk");if(es)SCR[g.getAttribute("data-s")]=es.scrollTop;sil(g);g.setAttribute("data-s",S.sek);g.classList.toggle("tek",S.sek==="yar");')
koy("qpadm.js",'if(S.is){g.appendChild(isKutusu());ilCiz()}','if(GE.matches&&SK[S.sek]){g=el("div","solk");sg=el("div");ek(g0,ek(el("div","iki"),g,sg))}if(S.is){(sg||g).appendChild(isKutusu());ilCiz()}')
koy("qpadm.js",'g.appendChild(LIS.kart("qpadm"))}})[S.sek](g)}','g.appendChild(LIS.kart("qpadm"))}})[S.sek](g);if(sg){if(S.kos.length||!S.is)sonCiz(sg);g.scrollTop=SCR[S.sek]||0}}')
# ---------------------------------------------------------------- Merge Studio: yeni dosya uyarisi; TGENO'ya yerinde ekleme yok
koy("ams.js",'["ekle","m_ekle"],','')
koy("ams.js",'ekle:ekleCiz,','')
koy("ams.js",',S.bos==null?"?":O.boyut(S.bos))}','))}'.replace('))}',')}'))
koy("ams.js",'try{await MZ.iste("h","klasorDene",{t:c.kl.u})}catch(e){','if(!parent.MZW.yazar){tost(T("yaz_yok"),"kotu");return}if(!await O.sor(T("m_uyari",O.boyut(top))+(S.sek==="bir"?"\\n\\n"+T("m_uyari_kit"):"")+"\\n\\n"+T("m_kapat"),T("m_yeni"),T("vaz")))return;try{await MZ.iste("h","klasorDene",{t:c.kl.u})}catch(e){')
koy("ams.js",'sonKart(g);({bir:','g.classList.add("tek");if(!parent.MZW.yazar&&S.sek!=="yar")g.appendChild(O.kutu(T("yaz_yok"),"uyari"));sonKart(g);({bir:')
koy("ams.js",'["m_ekle",["m_y_ip"]]','["m_ekle",["m_y_html"]]')
# ---------------------------------------------------------------- DATES ve ADMIXTURE: kendi masaustu duzenleri
G=R(K+"/genis.css");DAR=R(K+"/../uyg/web/dar.css")
for f,x in(("dates.html","dts"),("admixture.html","adx")):koy(f,DAR.replace("@@",x),"@media(max-width:1099px){"+DAR.replace("@@",x)+"}\n"+G.replace("@@",x))
koy("admixture.html",'pb3.id="adx-png-share";','pb3.id="adx-png-share";if(!parent.MZW.paylasir())pb3.style.display="none";')
# telefona gore yazilmis metinler (admx_metin.js, dates_metin.js) yeniden bilgisayara gore
for f,L in json.loads(R(K+"/metin_sayfa.json")).items():
    for a,b in L:koy(f,a,b)
D["kabuk.css"]+=R(K+"/masaustu.css")
D["dil.js"]+="\n"+R(K+"/metin_html.js")
# ---------------------------------------------------------------- lisans metninin HTML karsiligi (onay 01.01.2027 14:22): LISANS_METNI.md degismez, yalniz bu sayfada surum ve dagitim bicimi HTML yazar. Ciktilardaki program adi da
LT=[("(Android sürümü)","(HTML sürümü)"),("(Android version)","(HTML version)"),("APK ile birlikte","HTML dosyasıyla birlikte"),("together with the APK","together with the HTML file")]
for f,n in(("lisans.js",(4,4,4,4)),("bildirim.txt",(4,4,1,1)),("admixture.html",(0,0,1,1))):
    for (a,b),k in zip(LT,n):koy(f,a,b,k)
koy("qpadm.js",'qpAdm Studio by mozy70 (Android)"','qpAdm Studio by mozy70 (HTML)"');koy("qpadm.js",'+k.surum+", Android)"','+k.surum+", HTML)"')
koy("qpadm.html","Android bolumu","HTML bolumu");koy("ams.html","Android bolumu","HTML bolumu")
for f in("lisans.js","bildirim.txt","admixture.html","dates.html","qpadm.js","ams.js","qpadm.html","ams.html"):
    if re.search(r"Android|\bAPK\b",D[f]):raise SystemExit("Android / APK sozu kaldi: "+f)
# ---------------------------------------------------------------- kullanilan C kitapliginin bildirimi
D["bildirim.txt"]=D["bildirim.txt"].rstrip("\n")+"\n\n"+R(K+"/bildirim_ek.txt")
# ---------------------------------------------------------------- tek dosya
LOGO=R(K+"/../uyg/web/logo.svg") if os.path.exists(K+"/../uyg/web/logo.svg") else D["logo.svg"]
T=re.search(r'TARIH="([^"]*)"',D["index.html"]).group(1)
def kac(s):return re.sub(r"<(?=/script|script|!--)","\ue000",s,flags=re.I)
def js(s):
    assert not re.search(r"</script|<!--",s,re.I);return s
def wasm(o):
    b=base64.b64encode(gzip.compress(open(K+"/build/"+o+".wasm","rb").read(),9,mtime=0)).decode();return "\n".join(b[i:i+4000] for i in range(0,len(b),4000))
KAY=[(a,D[a]) for a in("qpadm.html","ams.html","admixture.html","dates.html","kabuk.css","dil.js","ortak.js","xlsx.js","secici.js","lisans.js","grafik.js","qpadm.js","ams.js","kayit.js","plotly.js","logo.svg","bildirim.txt","gpl3.txt")]+[("isci.js",R(K+"/isci.js"))]+[(o+".wasm.gz",wasm(o)) for o in("dates","admx","qpa","ams")]
for a in("qpadm.html","ams.html","admixture.html","dates.html"):
    for x in re.findall(r'<script src="([^"]+)">',D[a]):assert x in dict(KAY),(a,x)
kay=R(K+"/kaynak.js");ONEK=R(K+"/onyuk.js")
CSP="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:; frame-src 'self' about: blob: data:; form-action 'none'; base-uri 'none'"
BAS=re.search(r"<!--(.*?)-->",D["index.html"],re.S).group(1).strip().replace(SUR,"v"+SUR+" HTML (single-page version)",1)
h='<!DOCTYPE html>\n<!--\n'+BAS+'\nThis program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License version 3 as published by the Free Software Foundation, with the additional terms shown under Settings > About.\nThis program is distributed WITHOUT ANY WARRANTY. The complete notices and the license text are embedded in this file (k:bildirim.txt, k:gpl3.txt).\nSource code: https://github.com/mozy70/mozy70-Tools\n-->\n<html lang="en" data-tema="dark"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>mozy70 Tools</title><script>'+js(ONEK)+'</script><style>'+D["kabuk.css"]+'</style></head><body>\n<div class="kb"><div id="ust"><button type="button" id="pnl"></button><button type="button" id="ayr" aria-label="Settings"></button></div><div id="isl" hidden></div><div id="gvd"></div><nav id="alt"></nav></div><div id="tst"></div>\n'
for a,s in KAY:h+='<script type="text/plain" id="k:%s">%s</script>\n'%(a,kac(s))
h+='<script>var SURUM="%s",TARIH="%s"</script>\n'%(SUR,T)
for a,s in(("kaynak.js",kay),("hizmet.js",R(K+"/hizmet.js")),("mz.js",D["mz.js"]),("dil.js",D["dil.js"]),("ortak.js",D["ortak.js"]),("adx_model.js",D["adx_model.js"]),("secici.js",D["secici.js"]),("sanal.js",D["sanal.js"]),("kabuk.js",D["kabuk.js"])):h+='<script>/* %s */\n%s\n</script>\n'%(a,js(s) if a!="kaynak.js" else s)
h+="</body></html>\n"
for f in D:open(W+f,"w",encoding="utf-8").write(D[f])
C=K+"/build/mozy70_Tools_HTML_v"+SUR+".html";open(C,"w",encoding="utf-8",newline="\n").write(h);b=h.encode();print(C,len(b),hashlib.md5(b).hexdigest())
