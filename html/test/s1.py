# qpAdm: diskten acilan sayfa, model, rotasyon; yerel motorla karsilastirma
import sys;sys.path.insert(0,'/home/claude/html/test')
from ortak import *
u=Ui('/tmp/hs/s1');
try:
    kon('acilis: panel penceresi',u.g.locator('.pen').count()==1);u.ek('acilis');u.panel('/tmp/w/p/tgeno');P=u.g.evaluate("()=>({n:MZK.P.nind,s:MZK.P.nsnp,k:MZK.P.kind})");kon('panel %s'%P,P=={'n':71,'s':300000,'k':'tgeno'});f=u.f('qpadm')
    yap(u,f,0,'Hedef1');yap(u,f,1,'Yamnaya,AnatoliaN,IranN');yap(u,f,2,'Mbuti,Onge,WHG,Natufian,CHG,Han,EHG');u.ek('form');f.get_by_role('button',name='Çalıştır').click()
    f.wait_for_function("()=>MZS.S.kos.length>=1&&!MZS.S.is",timeout=60000);u.W(.4);u.ek('sonuc');kon('kosudan sonra form sekmesi acik',f.evaluate("()=>MZS.S.sek")=='model' and f.locator('.iki').count()==1);r=f.evaluate("()=>{const k=MZS.S.kos[0];return Object.values(k.R)[0]}");print(json.dumps(r)[:300])
    f.get_by_role('button',name='Rotasyon',exact=True).click();u.W(.3);yap(u,f,0,'Hedef1,Hedef2');yap(u,f,1,'Yamnaya,AnatoliaN,IranN,SlabGrave,WHG,CHG,EHG,Natufian');yap(u,f,2,'Mbuti,Onge,Han');t=time.time();f.get_by_role('button',name='Rotasyonu başlat').click();u.W(.5);u.ek('rot_suruyor');f.wait_for_function("()=>MZS.S.kos.length>=2&&!MZS.S.is",timeout=120000);print('rot sn',round(time.time()-t,1),f.evaluate("()=>({n:MZS.S.kos[0].M.length,r:Object.keys(MZS.S.kos[0].R).length,b:MZS.S.kos[0].bilgi.nmodel})"),u.g.evaluate("()=>({c:MZW.cekirdek})"));u.W(.4);u.ek('rot')
    A=f.evaluate("()=>{const k=MZS.S.kos[0];return {M:k.M,R:k.R,pops:k.pops}}");json.dump(A,open('/tmp/hs/rot.json','w'))
except Exception as e:
    print('HATA',str(e)[:600]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.son();ozet()
