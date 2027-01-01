# havuz: ayni rotasyon tek iscide ve uc iscide; sayilar ayni olmali. Iptal; kosu sirasinda ikinci is; kayitlarin kalmasi
import sys,shutil;sys.path.insert(0,'/home/claude/html/test')
from ortak import *
shutil.rmtree('/tmp/hs/pr2',ignore_errors=True);u=Ui('/tmp/hs/s2',profil='/tmp/hs/pr2')
def rot(f,c,e,as_=True):
    u.g.evaluate("([c,e])=>{MZW.cekirdek=c;MZW.esik=e}",[c,e]);f.evaluate("(a)=>{MZS.S.par.as=a}",as_);n=f.evaluate("()=>MZS.S.kos.length");t=time.time();f.get_by_role('button',name='Rotasyonu başlat').click();f.wait_for_function("(n)=>MZS.S.kos.length>n&&!MZS.S.is",arg=n,timeout=120000);return f.evaluate("()=>JSON.stringify(MZS.S.kos[0].R,Object.keys(MZS.S.kos[0].R).sort().concat(['k','w','se','rank','popdrop','rankdrop','snp','snp_min','snp_max','nblock','rcond','target','p','chisq','dof','pat','feasible','z']))"),f.evaluate("()=>MZS.S.kos[0].R"),time.time()-t
try:
    u.panel('/tmp/w/p/tgeno');f=u.f('qpadm');f.get_by_role('button',name='Rotasyon',exact=True).click();u.W(.3);yap(u,f,0,'Hedef1');yap(u,f,1,'Yamnaya,AnatoliaN,IranN,SlabGrave,WHG,CHG,EHG,Natufian');yap(u,f,2,'Mbuti,Onge,Han')
    for a in(True,False):
        _,A,t1=rot(f,1,40,a);_,B,t3=rot(f,3,10,a);kon('havuz = tek isci, allsnps %s (%d model; %.1f / %.1f sn)'%(a,len(A),t1,t3),json.dumps(A,sort_keys=True)==json.dumps(B,sort_keys=True) and len(A)>50)
    # iptal
    u.g.evaluate("()=>{MZW.cekirdek=1}");f.evaluate("(a)=>{MZS.S.rot.mx=5;MZS.S.par.as=true}");f.get_by_role('button',name='Rotasyonu başlat').click();u.W(.9);is_=f.evaluate("()=>!!MZS.S.is");f.get_by_role('button',name='İptal').click();u.W(.5);kon('iptal',is_ and not f.evaluate("()=>!!MZS.S.is"));n=f.evaluate("()=>MZS.S.kos.length");f.evaluate("()=>{MZS.S.rot.mx=2}");_,C,t=rot(f,1,40);kon('iptalden sonra kosu',len(C)>0 and f.evaluate("()=>MZS.S.kos.length")==n+1)
    u.son()
    u=Ui('/tmp/hs/s2b',profil='/tmp/hs/pr2');u.W(.5);f=u.f('qpadm');f.wait_for_function("()=>MZS.S.kos.length>0",timeout=10000);kon('sayfa kapaninca kosular kalir',f.evaluate("()=>MZS.S.kos.length")==n+1);u.ek('yeniden')
except Exception as e:
    print('HATA',str(e)[:700]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.son();ozet()
