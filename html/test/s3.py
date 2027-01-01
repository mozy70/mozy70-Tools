# gercek AADR parcasi (220 birey, 2.142.271 SNP): qpAdm, DATES, ADMIXTURE; kayitlar, ciktilar, yeniden acilis
import sys,shutil,re;sys.path.insert(0,'/home/claude/html/test')
from ortak import *
src=open('/home/claude/uyg/test/ui10.py').read();g0={}
for k in('T','L','R'):
    m=re.search(r'^.*?\b%s\s*=\s*(\[.*?\]|\'[^\']*\')'%k,src,re.M);g0[k]=eval(m.group(1))
T,L,R=g0['T'],g0['L'],g0['R'];print(T,L,R)
shutil.rmtree('/tmp/hs/pr3',ignore_errors=True);u=Ui('/tmp/hs/s3',profil='/tmp/hs/pr3');IN='/tmp/hs/indir3';shutil.rmtree(IN,ignore_errors=True);os.makedirs(IN);DL=[]
def al(d):DL.append(d.suggested_filename);d.save_as(IN+'/'+d.suggested_filename)
def olcek():u.g.on('download',al)
def bek(f,k,sn=120):f.wait_for_function(k,timeout=sn*1000)
try:
    olcek();t=time.time();u.panel('/tmp/g2/g');print('panel sn',round(time.time()-t,1));f=u.f('qpadm');yap(u,f,0,T if isinstance(T,str) else '\n'.join(T));yap(u,f,1,'\n'.join(L));yap(u,f,2,'\n'.join(R));t=time.time();f.get_by_role('button',name='Çalıştır').click();bek(f,"()=>!!document.querySelector('.pen .alt')||MZS.S.kos.length>0")
    u.ek('ayni');f.locator('.pen .alt').count() and f.get_by_role('button',name='Olduğu gibi devam et').click();bek(f,"()=>MZS.S.kos.length>0&&!MZS.S.is");u.W(.5);u.ek('qpadm')
    r=f.evaluate("()=>{const k=MZS.S.kos[0],r=k.R.m0;return [r.w,r.se,r.pop[0].p,k.sure,r.snp]}");print(r);kon('qpAdm = telefon ve admixtools',[round(x,6) for x in r[0]]==[0.693280,0.179543,0.127177] and [round(x,6) for x in r[1]]==[0.068701,0.118697,0.149129] and round(r[2],5)==0.84435)
    for b in('PNG kaydet','RAW','Excel'):f.get_by_role('button',name=b).first.click();u.W(1.2)
    f.get_by_role('button',name='PNG kopyala').first.click();u.W(1.5);kon('PNG panoda',u.g.evaluate("async()=>{const c=await navigator.clipboard.read();return c[0].types.join()}")=='image/png');print('indirilen',DL)
    d=u.bol(3,'dates');bek(d,"()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok");u.ek('dates_veri');d.evaluate("()=>{const a=self.__dts;a.mAddSrc('A','Turkmen');a.mAddSrc('B','Turkey_Medieval_Byzantine');a.mAddT('Georgian');a.mChanged()}");d.locator('#dts-t-model').click();u.W(.5);u.ek('dates_model');t=time.time();d.locator('#dts-m-run').click();bek(d,"()=>self.__dts.S.m.run&&!self.__dts.S.m.busy");print('dates sn',round(time.time()-t,1));u.W(3);u.ek('dates_sonuc');dr=d.evaluate("()=>{const r=self.__dts.S.m.run;return [r.pool&&r.pool.mean,r.pool&&r.pool.se,r.ids]}");print(dr);json.dump(dr,open('/tmp/hs/dates_web.json','w'))
    d.locator('#dts-r-exraw').click();u.W(1);d.locator('#dts-r-exzip').click();u.W(4)
    a=u.bol(2,'admx');bek(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");u.ek('admx_veri');a.evaluate("()=>MZS.sekme('model')");u.W(.6)
    for l,r in(('Greek_1','H'),('Greek','R'),('Polish','R'),('Albanian','R')):
        a.locator('#adx-p-model input[type=search]').first.fill(l);u.W(.3);a.locator('#adx-p-model tr',has=a.get_by_text(l,exact=True)).first.locator('button',has_text=r).first.click();u.W(.25)
    u.ek('admx_model');t=time.time();a.get_by_role('button',name='Çalıştır').first.click();bek(a,"()=>MZS.S.runs.length>0&&!MZS.S.busy",200);print('admx sn',round(time.time()-t,1));u.W(2);a.evaluate("()=>MZS.sekme('results')");u.W(1.2);u.ek('admx_sonuc');q=a.evaluate("()=>Array.from(MZS.S.run.byK[0].Q).slice(-3)");print(q,a.evaluate("()=>MZS.S.run.pre.M"));kon('ADMIXTURE = telefon',q==[0.35025593283695,0.3110278143834104,0.3387162527796388])
    a.locator('#adx-p-results button',has_text='Excel').first.click();u.W(2);a.locator('#adx-png-down').click();u.W(2);print('indirilen',DL);rw=open([IN+'/'+x for x in DL if 'qpAdm' in x and x.endswith('_RAW.txt')][0],encoding='utf-8').read();kon('RAW ciktisinda surum HTML',', HTML)' in rw and 'Android' not in rw);u.son()
    u=Ui('/tmp/hs/s3b',profil='/tmp/hs/pr3');olcek();u.W(1);kon('girdi yoluyla secilen panel yeniden istenir',u.g.locator('.pen').count()==1);u.panel('/tmp/g2/g');d=u.bol(3,'dates');bek(d,"()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok");d.locator('#dts-t-results').click();u.W(.6);kon('DATES kaydi durur',d.locator('.mz-ka').count()==1);d.locator('.mz-ka').first.click();u.W(1.5);u.ek('dates_kayit');a=u.bol(2,'admx');bek(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");a.evaluate("()=>MZS.sekme('results')");u.W(.6);kon('ADMIXTURE kaydi durur',a.locator('.mz-ka').count()==1);a.locator('.mz-ka').first.click();u.W(1.5);u.ek('admx_kayit')
except Exception as e:
    print('HATA',str(e)[:700]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.son();ozet();print({x:os.path.getsize(IN+'/'+x) for x in os.listdir(IN)})
