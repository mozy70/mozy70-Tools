# ayarlar, yardim, lisans, Ingilizce, acik gorunum, dar pencere, f istatistikleri, on tanimli model, zip / gz kit, surukle birak, disa baglanti yasagi
import sys,shutil,zipfile,gzip;sys.path.insert(0,'/home/claude/html/test')
from ortak import *
import re
re_=lambda t:re.findall(r'.{0,30}(?:elefon|\bphone|\b[Dd]okun|\b[Tt]ap(?:ping)?\b|Android).{0,30}',t)
A='/tmp/hs/s7';shutil.rmtree(A,ignore_errors=True);os.makedirs(A);ham=open('/tmp/hs/s5/kit/AncestryDNA_deneme.txt').read()
with zipfile.ZipFile(A+'/Zipli_Kit.zip','w',zipfile.ZIP_DEFLATED) as z:z.writestr('oku.txt','kisa');z.writestr('ham.txt',ham)
with gzip.open(A+'/Gz_Kit.txt.gz','wt') as f:f.write(ham)
u=Ui(A+'/ss')
try:
    u.panel('/tmp/w/p/packed');u.g.locator('#pnl').click();u.g.get_by_role('button',name='Kitlerim').click();u.dosya(lambda:u.g.get_by_role('button',name='Kit ekle').click(),[A+'/Zipli_Kit.zip',A+'/Gz_Kit.txt.gz']);u.g.wait_for_function("()=>MZ.kitler.length===2&&MZ.kitler.every(k=>k.hazir)",timeout=30000);u.W(1.2);L=u.g.evaluate("()=>MZ.kitler.map(k=>[k.iid,k.st.called])");print(L);kon('zip ve gz kit ayni',L[0][1]==L[1][1]==93329);u.ek('kitler');kon('panel 73 birey',u.g.evaluate("()=>MZK.P.nind")==73)
    u.g.locator('.seg button',has_text='Sanal').click();u.W(.3);u.ek('sanal');u.g.keyboard.press('Escape');u.W(.3);kon('Esc pencereyi kapatir',u.g.locator('.pen').count()==0)
    f=u.f('qpadm');f.evaluate("()=>{MZS.S.par.ay='kapali'}");f.get_by_role('button',name='f istatistikleri').click();u.W(.3);f.locator('select.gir').first.select_option('fst');u.W(.3);yap(u,f,0,'Hedef1, Yamnaya');yap(u,f,1,'AnatoliaN,Han,Mbuti,WHG');f.get_by_role('button',name='Çalıştır').click();f.wait_for_function("()=>MZS.S.kos.length>0&&!MZS.S.is",timeout=30000);u.W(.5);u.ek('fst')
    f.get_by_role('button',name='Ön tanımlı').click();u.W(.4);u.ek('ontanimli');f.get_by_role('button',name='Yardım').click();u.W(.4);u.ek('yardim')
    u.g.locator('#ayr').click();u.W(1.2);u.ek('ayarlar');t=u.g.locator('.pen').inner_text();kon('ayarlarda telefon sozu yok',not re_(t));print(t[-900:]);u.g.get_by_role('button',name='Lisans ve atıflar').click();u.W(.4);u.ek('lisans');lm=u.g.locator('.pen pre').last.inner_text();kon('lisans metni HTML',lm.count('(HTML sürümü)')==4 and lm.count('(HTML version)')==4 and 'HTML dosyasıyla birlikte' in lm and 'together with the HTML file' in lm and 'APK' not in lm and 'Android' not in lm);kon('musl bildirimi',u.g.locator('.pen pre').last.inner_text().count('musl')>0);u.g.keyboard.press('Escape');u.W(.2)
    u.g.get_by_role('button',name='Açık',exact=True).click();u.W(.3);u.g.get_by_role('button',name='English').click();u.W(.6);u.ek('ayar_en_acik');u.g.keyboard.press('Escape');f.evaluate("()=>MZS.sekme('model')");u.W(.5);u.ek('model_en_acik')
    a=u.bol(2,'admx');u.W(1);u.ek('admx_en');a.evaluate("()=>MZS.sekme('model')");u.W(.5);u.ek('admx_model_en');b=u.bol(1,'ams');u.W(.3);u.ek('ams_en');d=u.bol(3,'dates');u.W(1);d.locator('#dts-t-model').click();u.W(.5);u.ek('dates_model_en')
    for fr in(f,a,b,d):
        t=fr.evaluate("()=>document.body.innerText");m=re_(t);m and print('telefon sozu:',m)
    u.g.set_viewport_size(dict(width=900,height=900));u.W(.5);u.bol(0,'qpadm');u.ek('dar900');kon('dar pencerede tek sutun',f.locator('.iki').count()==0);u.g.set_viewport_size(dict(width=390,height=844));u.W(.5);u.ek('dar390');kon('390 pikselde tasma yok',f.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
    kon('disari baglanti kapali',u.g.evaluate("async()=>{try{await fetch('https://example.com/');return false}catch(e){return true}}") and u.g.evaluate("()=>new Promise(r=>{document.addEventListener('securitypolicyviolation',e=>r(e.violatedDirective),{once:true});const i=new Image();i.src='https://example.com/x.png'})")=='img-src')
except Exception as e:
    print('HATA',str(e)[:900]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.son();ozet()
